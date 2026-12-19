// Decisiones de los lados que maneja la máquina. Usa el generador del combate, así que dos
// jugadores que resuelven el mismo combate obtienen las mismas decisiones de la IA.

import { banquillo, celeridadEfectiva, climaActual, debeRecargar, etapasCero, volatilCero, criaturaEn, multEntorno, objetivoDe, refsVivas, type Accion, type EstadoCombate, type IdLado, type Ref, FALLO_CEGADO, PROB_CONFUSION, PROB_PARALISIS, PROB_ARREBATO, INMUNES_CLIMA, POTENCIA_CLIMA } from './combate';
import { calcularDanio, MULT_VARIOS_OBJETIVOS } from './danio';
import { vidaMaxima } from './estadisticas';
import type { Clima, DatosJuego, Movimiento } from './modelo';
import { elegir, entero } from './rng';
import { eficacia } from './tipos';

/** Estimación rápida, sin crítico y con la tirada media; con el campo y el clima que haya. */
function danioEstimado(e: EstadoCombate, ref: Ref, obj: Ref, mov: Movimiento, extra: number, datos: DatosJuego, tirada = 92): number {
  const at = { criatura: criaturaEn(e, ref)!, etapas: e.lados[ref.lado].etapas[ref.hueco] };
  const def = { criatura: criaturaEn(e, obj)!, etapas: e.lados[obj.lado].etapas[obj.hueco] };
  return calcularDanio(at, def, mov, datos, false, tirada, extra * multEntorno(e, obj, mov, datos)).danio;
}

/**
 * Si un clima le viene bien a quien lo pondría: sube la potencia de alguno de sus ataques, o daña a
 * los rivales y a ella no. Y que no lo haya ya.
 */
function climaConviene(e: EstadoCombate, ref: Ref, clima: Clima, datos: DatosJuego): boolean {
  if (climaActual(e) === clima) return false;
  const c = criaturaEn(e, ref)!;
  const sube = c.movimientos.some((m) => (POTENCIA_CLIMA[clima][datos.movimientos[m.id]?.tipo ?? ''] ?? 1) > 1);
  const aguanta: readonly string[] | undefined = (INMUNES_CLIMA as Partial<Record<Clima, readonly string[]>>)[clima];
  const resiste = (r: Ref) => !!aguanta && datos.especies[criaturaEn(e, r)!.especie].tipos.some((t) => aguanta.includes(t));
  const dania = !!aguanta && resiste(ref) && refsVivas(e, ref.lado === 0 ? 1 : 0).some((r) => !resiste(r));
  return sube || dania;
}

/** Puntuación de usar `mov` contra `obj`: fracción de Vida que quita, más un premio si debilita. */
function puntuar(e: EstadoCombate, ref: Ref, obj: Ref, mov: Movimiento, datos: DatosJuego): number {
  // Cegada, contra un rival, falla un 30 % más: lo que espera hacer, también (PLAN-ATAQUES.md).
  const cegada = (e.lados[ref.lado].volatil[ref.hueco]!.ceguera ?? 0) > 0 && obj.lado !== ref.lado;
  const precision = ((mov.precision ?? 100) / 100) * (cegada ? 1 - FALLO_CEGADO / 100 : 1);
  const c = criaturaEn(e, ref)!;
  const destino = objetivoDe(mov);
  if (mov.categoria !== 'estado') {
    const objetivos = destino === 'rivales' ? refsVivas(e, obj.lado) : [obj];
    const extra = objetivos.length > 1 ? MULT_VARIOS_OBJETIVOS : 1;
    let total = 0;
    let rebote = 0;
    let debilita = false;
    for (const o of objetivos) {
      const d = criaturaEn(e, o)!;
      const danio = danioEstimado(e, ref, o, mov, extra, datos);
      total += Math.min(danio, d.vida) / vidaMaxima(d, datos) + (danio >= d.vida ? 0.5 : 0);
      debilita ||= danio >= d.vida;
      for (const f of mov.efectos ?? []) if (f.tipo === 'rebote') rebote += Math.min(danio, d.vida) * f.fraccion;
    }
    // El rebote cuesta la Vida propia que se pierde (a medias: duele menos que la del rival), y la
    // recarga, el turno siguiente: si no debilita, el rival pega gratis.
    total -= (Math.min(rebote, c.vida) / vidaMaxima(c, datos)) * 0.5;
    if ((mov.efectos ?? []).some((f) => f.tipo === 'recarga')) total *= debilita ? 0.85 : 0.6;
    return total * precision;
  }
  const d = criaturaEn(e, obj)!;
  let p = 0;
  for (const f of mov.efectos ?? []) {
    if (f.tipo === 'estado' && !d.estado) p += 0.35;
    if (f.tipo === 'cegar' && !((e.lados[obj.lado].volatil[obj.hueco]!.ceguera ?? 0) > 0)) p += 0.35;
    // Subirse una estadística o bajársela al rival, solo mientras sirva: hasta +2 y −2. Antes la IA
    // repetía Mirada fija sin fin cuando sus golpes hacían poco (probador, 2026-11-24).
    if (f.tipo === 'etapa') {
      const sube = f.a === 'propio' && f.cambio > 0 && e.lados[ref.lado].etapas[ref.hueco][f.estadistica] < 2;
      const baja = f.a === 'objetivo' && f.cambio < 0 && e.lados[obj.lado].etapas[obj.hueco][f.estadistica] > -2;
      p += sube ? 0.2 : baja ? 0.15 : 0;
    }
    if (f.tipo === 'curar') p += c.vida < vidaMaxima(c, datos) / 2 ? 0.6 : 0;
    if (f.tipo === 'proteger') p += 0.1;
    if (f.tipo === 'clima' && climaConviene(e, ref, f.clima, datos)) p += 0.3;
  }
  return p * precision;
}

/**
 * Las dos criaturas del entrenador pueden acordar a quién intentará afectar cada una.
 * Solo cuenta una orden propia de estado. Un ataque con efecto secundario no reserva un blanco.
 */
function reservaDeEstado(e: EstadoCombate, orden: Accion | undefined, datos: DatosJuego) {
  if (orden?.tipo !== 'movimiento' || orden.objetivo?.lado !== 0) return;
  const primera = { lado: 1, hueco: 0 } as const;
  const c = criaturaEn(e, primera);
  if (!c || c.vida <= 0 || debeRecargar(e, primera)) return;
  // El núcleo descuenta un turno antes de actuar. Con uno restante ya puede realizar su acción.
  if (c.estado?.tipo === 'dormido' && c.estado.turnos > 1) return;
  const elegido = c.movimientos[orden.indice];
  if (!elegido?.pp) return;
  const mov = datos.movimientos[elegido.id];
  if (mov.categoria !== 'estado' || objetivoDe(mov) !== 'uno') return;
  const efecto = mov.efectos?.find((f) => f.tipo === 'estado' || f.tipo === 'cegar');
  if (!efecto) return;
  const cegada = (e.lados[1].volatil[0].ceguera ?? 0) > 1;
  let prob = (mov.precision ?? 100) / 100 * efecto.prob / 100 * (cegada ? 1 - FALLO_CEGADO / 100 : 1);
  if ((e.lados[1].volatil[0].confusion ?? 0) > 1) prob *= 1 - PROB_CONFUSION / 100;
  if (c.estado?.tipo === 'paralizado') prob *= 1 - PROB_PARALISIS / 100;
  if (c.estado?.tipo === 'colera' && c.movimientos.some((m, i) => i !== orden.indice && m.pp)) prob *= 1 - PROB_ARREBATO / 100;
  return { hueco: orden.objetivo.hueco, tipo: efecto.tipo, prob };
}

/**
 * Solo la llama resolverTurno, sobre su copia del estado: consume el generador del combate. Si
 * otro código la llamara sobre el estado en vivo, los jugadores online se desincronizarían.
 */
export function elegirAccionIA(e: EstadoCombate, ref: Ref, datos: DatosJuego, primeraOrden?: Accion): Accion {
  const c = criaturaEn(e, ref)!;
  const rivales = refsVivas(e, ref.lado === 0 ? 1 : 0);
  const usables = c.movimientos.map((m, indice) => ({ m, indice })).filter((x) => x.m.pp > 0);
  if (usables.length === 0) return { tipo: 'movimiento', indice: 0, objetivo: rivales[0] };
  // Las salvajes eligen al azar, pero no uno de estado que ya no hace nada (cegar a quien ya está
  // cegado, enfadar a quien ya lo está…): antes repetían Tiniebla sin fin (probador, 2026-12-04).
  if (e.salvaje && ref.lado === 1) {
    const sirve = ({ m }: { m: { id: string } }) => {
      const mov = datos.movimientos[m.id];
      return mov.categoria !== 'estado' || rivales.some((r) => puntuar(e, ref, r, mov, datos) > 0);
    };
    const utiles = usables.filter(sirve);
    return { tipo: 'movimiento', indice: elegir(e.rng, utiles.length ? utiles : usables).indice, objetivo: elegir(e.rng, rivales) };
  }
  let mejor: Accion = { tipo: 'movimiento', indice: usables[0].indice, objetivo: rivales[0] };
  let maxPuntos = -Infinity;
  for (const opcion of valorarAcciones(e, ref, datos, primeraOrden)) {
    // Conserva una tirada por opción, una vez puntuadas todas. Solo desempata alternativas próximas.
    const puntos = opcion.puntos + entero(e.rng, 0, 99) / 2000;
    if (puntos > maxPuntos) {
      maxPuntos = puntos;
      mejor = opcion.accion;
    }
  }
  return mejor;
}

/** Razones de cada decisión antes del desempate. Nunca se consulta la orden elegida por el jugador. */
export function valorarAcciones(e: EstadoCombate, ref: Ref, datos: DatosJuego, primeraOrden?: Accion) {
  const entrenador = ref.lado === 1 && !e.salvaje && e.lados[1].control === 'ia';
  const vista = entrenador ? vistaRival(e) : e;
  const reserva = entrenador && ref.hueco === 1 ? reservaDeEstado(vista, primeraOrden, datos) : undefined;
  const rivales = refsVivas(vista, ref.lado === 0 ? 1 : 0);
  const c = criaturaEn(vista, ref)!;
  return c.movimientos.flatMap((m, indice) => {
    if (m.pp <= 0) return [];
    const mov = datos.movimientos[m.id];
    const destino = objetivoDe(mov);
    const objetivos = destino === 'uno' ? rivales : rivales.slice(0, 1);
    return objetivos.map((obj) => {
      // En dobles ambos reciben la bajada de etapas. Se conserva una sola opción de área,
      // independientemente del orden de los blancos y sin añadir tiradas al desempate.
      const area = entrenador && destino === 'rivales' && mov.categoria === 'estado';
      const blanco = entrenador && destino === 'propio' ? ref : obj;
      let base = area ? rivales.reduce((suma, rival) => suma + puntuar(vista, ref, rival, mov, datos), 0)
        : puntuar(vista, ref, blanco, mov, datos);
      if (entrenador && destino === 'propio') {
        // La misma penalización acumulativa que aplica el motor a Rodela.
        if (mov.efectos?.some((f) => f.tipo === 'proteger')) {
          for (let i = 0; i < vista.lados[ref.lado].volatil[ref.hueco].usosProteger; i++) base /= 3;
        }
        const cura = mov.efectos?.find((f) => f.tipo === 'curar');
        if (cura?.tipo === 'curar' && base > 0) {
          const max = vidaMaxima(c, datos);
          const recupera = Math.min(max - c.vida, Math.floor(max * cura.fraccion));
          // Una cura que el golpe ya observado puede borrar apenas gana tiempo.
          // En dobles se considera el riesgo de que ambos apunten a este puesto.
          let riesgo = 0;
          for (const rival of rivales) {
            const vistos = vista.vistosIA?.[vista.lados[0].activos[rival.hueco]];
            if (debeRecargar(vista, rival) || !vistos?.some((id) => datos.movimientos[id]?.poder > 0)) continue;
            riesgo += amenaza(vista, rival, ref, datos).golpe;
          }
          base = Math.max(0, recupera - riesgo) / max * 1.2;
        }
      }
      // Si falla la primera, la segunda aún puede acertar. Ceguera y estado principal son compatibles.
      if (reserva && destino === 'uno' && mov.categoria === 'estado' && reserva.hueco === obj.hueco
          && mov.efectos?.some((f) => f.tipo === reserva.tipo)) base *= 1 - reserva.prob;
      // Se estima el remate con la tirada mínima y estadísticas públicas aproximadas.
      const remate = entrenador && !vista.lados[ref.lado].volatil[ref.hueco].ceguera && destino === 'uno' && mov.categoria !== 'estado' && (mov.precision ?? 100) === 100
        && danioEstimado(vista, ref, obj, mov, 1, datos, 85) >= criaturaEn(vista, obj)!.vida;
      const prioridad = remate && (mov.prioridad ?? 0) > 0;
      const puntos = base + (remate ? 0.18 : 0) + (prioridad ? 0.12 : 0);
      return { accion: { tipo: 'movimiento' as const, indice, objetivo: obj }, movimiento: m.id, base, remate, prioridad, puntos };
    });
  });
}

/** Informe táctico para las pruebas. No se guarda ni consume el azar de los turnos. */
export interface ValorRelevo {
  indice: number;
  peligro: number;
  respuesta: number;
  remataAntes: boolean;
  puntos: number;
}

/** Solo quedan en la vista del entrenador las criaturas que tiene delante y los datos observables. */
function vistaRival(e: EstadoCombate): EstadoCombate {
  const jugador = e.lados[0];
  const equipo: typeof jugador.equipo = [];
  for (const i of jugador.activos) {
    if (i < 0) continue;
    const { uid, especie, nivel, vida, estado } = jugador.equipo[i];
    equipo[i] = { uid, especie, nivel, vida, estado, movimientos: [], valia: 8, temperamento: 'equilibrado', exp: 0 };
  }
  return { ...e, lados: [{ ...jugador, equipo }, e.lados[1]] };
}

/** Ante qué ataque debe prepararse. Se considera lo ya anunciado por esa criatura, incluso si falló. */
function amenaza(e: EstadoCombate, de: Ref, hacia: Ref, datos: DatosJuego) {
  const c = criaturaEn(e, de)!;
  const def = criaturaEn(e, hacia)!;
  let golpe = 0;
  let prioridad = 0;
  let conocido = false;
  for (const id of e.vistosIA?.[e.lados[0].activos[de.hueco]] ?? []) {
    const mov = datos.movimientos[id];
    if (!mov || mov.categoria === 'estado') continue;
    conocido = true;
    const extra = objetivoDe(mov) === 'rivales' && refsVivas(e, 1).length > 1 ? MULT_VARIOS_OBJETIVOS : 1;
    const danio = danioEstimado(e, de, hacia, mov, extra, datos);
    golpe = Math.max(golpe, danio * (mov.precision ?? 100) / 100);
    if (danio >= def.vida) prioridad = Math.max(prioridad, mov.prioridad ?? 0);
  }
  if (!conocido) {
    // Con el repertorio oculto solo orienta el cruce de tipos, sin inventar un ataque concreto.
    const cruce = Math.max(...datos.especies[c.especie].tipos.map((tipo) => eficacia(datos.tipos, tipo, datos.especies[def.especie].tipos)));
    golpe = vidaMaxima(def, datos) * 0.25 * cruce;
  }
  return { golpe, prioridad };
}

/** Prueba cada relevo legal en el hueco vacante, con etapas limpias y sin tocar el combate. */
export function valorarRelevos(e: EstadoCombate, libres: number[], datos: DatosJuego, hueco = 0): ValorRelevo[] {
  const vista = vistaRival(e);
  const rivales = refsVivas(vista, 0);
  const ref = { lado: 1, hueco } as const;
  const l = vista.lados[1];
  return libres.map((indice) => {
    const lado = { ...l, activos: [...l.activos], etapas: [...l.etapas], volatil: [...l.volatil] };
    lado.activos[hueco] = indice;
    lado.etapas[hueco] = etapasCero();
    lado.volatil[hueco] = volatilCero();
    const prueba: EstadoCombate = { ...vista, lados: [vista.lados[0], lado] };
    const c = lado.equipo[indice];
    const vida = c.vida / vidaMaxima(c, datos);
    const dormida = c.estado?.tipo === 'dormido' && c.estado.turnos > 1;
    let peligro = 0;
    let respuesta = 0;
    let remataAntes = false;
    for (const obj of rivales) {
      const d = criaturaEn(prueba, obj)!;
      const { golpe, prioridad } = amenaza(prueba, obj, ref, datos);
      if (!debeRecargar(prueba, obj)) peligro += golpe / c.vida;
      const veloz = celeridadEfectiva(prueba, ref, datos) > celeridadEfectiva(prueba, obj, datos);
      if (dormida) continue;
      for (const m of c.movimientos) {
        if (m.pp <= 0) continue;
        const mov = datos.movimientos[m.id];
        respuesta = Math.max(respuesta, puntuar(prueba, ref, obj, mov, datos));
        const p = mov.prioridad ?? 0;
        if (p < prioridad || (p === prioridad && !veloz) || (mov.precision ?? 100) < 100) continue;
        const extra = objetivoDe(mov) === 'rivales' && rivales.length > 1 ? MULT_VARIOS_OBJETIVOS : 1;
        if (danioEstimado(prueba, ref, obj, mov, extra, datos, 85) >= d.vida) remataAntes = true;
      }
    }
    // Es preferible poder actuar. En dobles un remate no evita la respuesta del segundo rival.
    const evita = remataAntes && rivales.length === 1;
    const riesgo = evita ? 0 : Math.min(1, peligro) + (peligro >= 1 ? 1 : 0);
    const puntos = respuesta + vida * 0.25 + (remataAntes ? 0.65 : 0) - riesgo - (dormida ? 1 : 0);
    return { indice, peligro, respuesta, remataAntes, puntos };
  });
}

/** Conserva el orden en empates, en salvajes, en aliados y si no hay un objetivo en pie. */
export function elegirReemplazoIA(e: EstadoCombate, lado: IdLado, libres: number[], datos: DatosJuego, hueco = 0): number {
  if (libres.length < 2 || lado === 0 || e.salvaje || e.lados[1].control !== 'ia' || !refsVivas(e, 0).length) {
    return libres[0] ?? banquillo(e, lado)[0];
  }
  return valorarRelevos(e, libres, datos, hueco).reduce((a, b) => b.puntos > a.puntos ? b : a).indice;
}
