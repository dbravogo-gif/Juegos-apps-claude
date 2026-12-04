// Decisiones de los lados que maneja la máquina. Usa el generador del combate, así que dos
// jugadores que resuelven el mismo combate obtienen las mismas decisiones de la IA.

import { banquillo, climaActual, criaturaEn, multEntorno, objetivoDe, refsVivas, type Accion, type EstadoCombate, type IdLado, type Ref, FALLO_CEGADO, INMUNES_CLIMA, POTENCIA_CLIMA } from './combate';
import { calcularDanio, MULT_VARIOS_OBJETIVOS } from './danio';
import { vidaMaxima } from './estadisticas';
import type { Clima, DatosJuego, Movimiento } from './modelo';
import { elegir, entero } from './rng';

/** Estimación rápida, sin crítico y con la tirada media; con el campo y el clima que haya. */
function danioEstimado(e: EstadoCombate, ref: Ref, obj: Ref, mov: Movimiento, extra: number, datos: DatosJuego): number {
  const at = { criatura: criaturaEn(e, ref)!, etapas: e.lados[ref.lado].etapas[ref.hueco] };
  const def = { criatura: criaturaEn(e, obj)!, etapas: e.lados[obj.lado].etapas[obj.hueco] };
  return calcularDanio(at, def, mov, datos, false, 92, extra * multEntorno(e, obj, mov, datos)).danio;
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
 * Solo la llama resolverTurno, sobre su copia del estado: consume el generador del combate. Si
 * otro código la llamara sobre el estado en vivo, los jugadores online se desincronizarían.
 */
export function elegirAccionIA(e: EstadoCombate, ref: Ref, datos: DatosJuego): Accion {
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
  for (const { m, indice } of usables) {
    const mov = datos.movimientos[m.id];
    const objetivos = objetivoDe(mov) === 'uno' ? rivales : rivales.slice(0, 1);
    for (const obj of objetivos) {
      // Un poco de ruido para no ser previsible; sale del generador, así que es reproducible.
      const puntos = puntuar(e, ref, obj, mov, datos) + entero(e.rng, 0, 99) / 2000;
      if (puntos > maxPuntos) {
        maxPuntos = puntos;
        mejor = { tipo: 'movimiento', indice, objetivo: obj };
      }
    }
  }
  return mejor;
}

/** La primera criatura disponible del banquillo. */
export function elegirReemplazoIA(e: EstadoCombate, lado: IdLado, libres: number[], _datos: DatosJuego): number {
  return libres[0] ?? banquillo(e, lado)[0];
}
