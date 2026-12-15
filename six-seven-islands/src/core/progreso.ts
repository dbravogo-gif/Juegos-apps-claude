// Experiencia, niveles, movimientos aprendidos y evoluciones.

import { vidaMaxima } from './estadisticas';
import type { Criatura, DatosJuego, Evolucion } from './modelo';

export const NIVEL_MAX = 100;
export const MAX_MOVIMIENTOS = 4;

/** Curva de experiencia media: el nivel al cubo. */
export function expParaNivel(nivel: number): number {
  return nivel <= 1 ? 0 : nivel * nivel * nivel;
}

/**
 * Cuánto más se gana de experiencia que con la fórmula de siempre (autor, 2026-12-11: «cuesta bastante
 * subir de nivel, al menos los primeros»; primero un 20 % y, el mismo día, un 35 %, sin subir a los
 * entrenadores: «te diré qué tal»). El 2026-12-12, otro 20 % sobre eso (1,35 × 1,2): «sigue siendo
 * muy poca». Y el 2026-12-13, otro 50 % sobre eso (1,62 × 1,5): «potencia la experiencia otro 50 %
 * adicional».
 */
export const MULTIPLICADOR_EXPERIENCIA = 2.43;

export function expGanada(derrotado: Criatura, datos: DatosJuego, deEntrenador: boolean): number {
  const especie = datos.especies[derrotado.especie];
  const base = Math.floor((especie.expBase * derrotado.nivel) / 7);
  return Math.max(1, Math.floor(base * (deEntrenador ? 1.5 : 1) * MULTIPLICADOR_EXPERIENCIA));
}

/** Lo que vale un ataque de daño para quien lo usa: potencia, ×1,5 si es de su tipo y, si es de la
 * categoría que no es la suya, por lo que pesa su estadística menor frente a la mayor. */
function valorAtaque(datos: DatosJuego, especie: string, id: string): number {
  const e = datos.especies[especie];
  const m = datos.movimientos[id];
  const { fuerza, magia } = e.base;
  const suya = fuerza >= magia ? 'fisico' : 'magico';
  const categoria = m.categoria === suya ? 1 : Math.min(fuerza, magia) / Math.max(fuerza, magia);
  return (m.poder ?? 0) * (e.tipos.includes(m.tipo) ? 1.5 : 1) * categoria;
}

/**
 * Con qué movimientos sale una criatura salvaje o de un entrenador: de lo aprendido hasta ese nivel,
 * los tres de daño que más valen (no más de dos del mismo tipo) y el último de estado (cuatro de daño
 * si no sabe ninguno), con uno de daño de su tipo siempre que lo sepa. Antes eran los cuatro últimos, y un entrenador podía
 * sacar una criatura sin ataques de su tipo o con dos de estado (probador, 2026-12-04).
 */
export function movimientosIniciales(datos: DatosJuego, especie: string, nivel: number): string[] {
  const vistos: string[] = [];
  for (const a of datos.especies[especie].aprende) {
    if (a.nivel <= nivel && !vistos.includes(a.movimiento)) vistos.push(a.movimiento);
  }
  if (vistos.length <= MAX_MOVIMIENTOS) return vistos;
  const esEstado = (id: string) => datos.movimientos[id].categoria === 'estado';
  const valor = (id: string) => valorAtaque(datos, especie, id);
  // De más a menos valor; a igual valor, el aprendido después.
  const danio = vistos.filter((id) => !esEstado(id)).reverse().sort((a, b) => valor(b) - valor(a));
  const estados = vistos.filter(esEstado).reverse();
  const nEstados = Math.max(Math.min(estados.length, 1), MAX_MOVIMIENTOS - danio.length);
  // Como mucho dos de daño del mismo tipo, para que lleve algo con que cubrirse (si no hay más, vale).
  const deTipo = (lista: string[], id: string) => lista.filter((x) => datos.movimientos[x].tipo === datos.movimientos[id].tipo).length;
  const variados: string[] = [];
  for (const id of danio) if (deTipo(variados, id) < 2) variados.push(id);
  for (const id of danio) if (!variados.includes(id)) variados.push(id);
  const elegidos = [...variados.slice(0, MAX_MOVIMIENTOS - nEstados), ...estados.slice(0, nEstados)];
  const tipos = datos.especies[especie].tipos;
  const propio = (id: string) => !esEstado(id) && tipos.includes(datos.movimientos[id].tipo);
  const mejorPropio = danio.find(propio);
  if (mejorPropio && !elegidos.some(propio)) {
    // Fuera el de daño que menos vale.
    const peor = [...elegidos].filter((id) => !esEstado(id)).sort((a, b) => valor(a) - valor(b))[0];
    elegidos[elegidos.indexOf(peor)] = mejorPropio;
  }
  return vistos.filter((id) => elegidos.includes(id));
}

export interface SubidaNivel {
  nivel: number;
  vida: number;
  vidaMax: number;
  aprendidos: string[];
  /** Movimientos que no caben: el jugador decide si olvida otro. */
  pendientes: string[];
}

/**
 * Suma experiencia y sube los niveles que toque. Devuelve una copia. Al subir de nivel, la Vida
 * actual crece lo mismo que la máxima.
 */
export function aplicarExperiencia(
  c: Criatura,
  cantidad: number,
  datos: DatosJuego,
): { criatura: Criatura; subidas: SubidaNivel[] } {
  const r: Criatura = structuredClone(c);
  const subidas: SubidaNivel[] = [];
  if (r.nivel >= NIVEL_MAX) return { criatura: r, subidas };
  r.exp += Math.max(0, Math.floor(cantidad));
  while (r.nivel < NIVEL_MAX && r.exp >= expParaNivel(r.nivel + 1)) {
    const maxAntes = vidaMaxima(r, datos);
    r.nivel += 1;
    const maxDespues = vidaMaxima(r, datos);
    if (r.vida > 0) r.vida += maxDespues - maxAntes;
    const { criatura, aprendidos, pendientes } = repartirMovimientos(r, movimientosDelNivel(r, datos), datos);
    r.movimientos = criatura.movimientos;
    subidas.push({ nivel: r.nivel, vida: r.vida, vidaMax: maxDespues, aprendidos, pendientes });
  }
  if (r.nivel >= NIVEL_MAX) r.exp = expParaNivel(NIVEL_MAX);
  return { criatura: r, subidas };
}

/**
 * Los movimientos que su especie enseña justo a su nivel y que aún no sabe: al subir de nivel (en
 * combate o con el almendrado) y al evolucionar, que enseña los de la forma nueva a ese nivel.
 */
export function movimientosDelNivel(c: Criatura, datos: DatosJuego): string[] {
  const r: string[] = [];
  for (const a of datos.especies[c.especie].aprende) {
    if (a.nivel === c.nivel && !r.includes(a.movimiento) && !c.movimientos.some((m) => m.id === a.movimiento)) r.push(a.movimiento);
  }
  return r;
}

/**
 * Los que su especie enseña hasta su nivel y ya no sabe (olvidados o que no le cupieron), en el
 * orden en que se aprenden: los que vuelve a enseñar el recordador de ataques (PLAN-INTERIORES.md).
 */
export function recordables(c: Criatura, datos: DatosJuego): string[] {
  const r: string[] = [];
  for (const a of datos.especies[c.especie].aprende) {
    if (a.nivel <= c.nivel && !r.includes(a.movimiento) && !c.movimientos.some((m) => m.id === a.movimiento) && datos.movimientos[a.movimiento]) r.push(a.movimiento);
  }
  return r;
}

/**
 * Aprende los movimientos mientras quepan (hasta cuatro). Los que no caben quedan pendientes: el
 * jugador elige cuál olvidar o no aprenderlo (`aprenderMovimiento`). Devuelve una copia.
 */
export function repartirMovimientos(
  c: Criatura,
  movimientos: readonly string[],
  datos: DatosJuego,
): { criatura: Criatura; aprendidos: string[]; pendientes: string[] } {
  const r = structuredClone(c);
  const aprendidos: string[] = [];
  const pendientes: string[] = [];
  for (const id of movimientos) {
    if (r.movimientos.some((m) => m.id === id) || aprendidos.includes(id) || pendientes.includes(id)) continue;
    if (r.movimientos.length < MAX_MOVIMIENTOS) {
      r.movimientos.push({ id, pp: datos.movimientos[id].pp });
      aprendidos.push(id);
    } else pendientes.push(id);
  }
  return { criatura: r, aprendidos, pendientes };
}

/**
 * Enseña un movimiento: sustituye el del hueco `indice` o, si hay sitio, lo añade al final
 * (`indice` igual al número de movimientos). No admite huecos ni movimientos repetidos.
 */
export function aprenderMovimiento(c: Criatura, movimiento: string, indice: number, datos: DatosJuego): Criatura {
  if (!datos.movimientos[movimiento]) throw new Error(`Movimiento desconocido: ${movimiento}`);
  const n = c.movimientos.length;
  if (!Number.isInteger(indice) || indice < 0 || indice > n || indice >= MAX_MOVIMIENTOS) {
    throw new Error(`Hueco de movimiento no válido: ${indice}`);
  }
  if (c.movimientos.some((m) => m.id === movimiento)) throw new Error(`Ya sabe ${movimiento}`);
  const r = structuredClone(c);
  r.movimientos[indice] = { id: movimiento, pp: datos.movimientos[movimiento].pp };
  return r;
}

/**
 * Evoluciones que ya puede hacer. Más de una: evolución ramificada, elige el jugador. Debilitada
 * no evoluciona, como en el género: lo hará cuando vuelva a subir de nivel en pie.
 */
export function evolucionesPosibles(c: Criatura, datos: DatosJuego): Evolucion[] {
  if (c.vida <= 0) return [];
  return (datos.especies[c.especie].evoluciona ?? []).filter((e) => c.nivel >= e.nivel);
}

/**
 * La forma que corresponde a una especie a un nivel: la primera evolución mientras se tenga su
 * nivel. Para los equipos que se hacen por nivel (los soldados de la rama, el rival): el comandante
 * llevaba primeras formas al 26 y era el combate más fácil de la isla (probador, 2026-11-24).
 */
export function formaAlNivel(datos: DatosJuego, especie: string, nivel: number): string {
  let actual = especie;
  for (let i = 0; i < 5; i++) {
    const ev = (datos.especies[actual]?.evoluciona ?? [])[0];
    if (!ev || nivel < ev.nivel) break;
    actual = ev.a;
  }
  return actual;
}

/**
 * Las que evolucionan al acabar un combate, como en el género: en pie, que hayan subido de nivel en
 * él y que ya tengan el nivel de su evolución. Si hay varias evoluciones posibles, la primera (las
 * ramificadas, más adelante). Una que no evolucionó (se paró) lo intentará al volver a subir.
 */
export function evolucionesTrasCombate(
  nivelesAntes: ReadonlyMap<string, number>,
  equipo: readonly Criatura[],
  datos: DatosJuego,
): { uid: string; a: string }[] {
  const r: { uid: string; a: string }[] = [];
  for (const c of equipo) {
    const antes = nivelesAntes.get(c.uid);
    if (antes === undefined || c.nivel <= antes) continue;
    const [e] = evolucionesPosibles(c, datos);
    if (e) r.push({ uid: c.uid, a: e.a });
  }
  return r;
}

/** Evoluciona a la especie `a`, conservando la Vida perdida. Devuelve una copia. */
export function evolucionar(c: Criatura, a: string, datos: DatosJuego): Criatura {
  if (!evolucionesPosibles(c, datos).some((e) => e.a === a)) {
    throw new Error(`${c.especie} no puede evolucionar a ${a} al nivel ${c.nivel}`);
  }
  const perdida = vidaMaxima(c, datos) - c.vida;
  const r: Criatura = { ...structuredClone(c), especie: a };
  r.vida = Math.max(1, vidaMaxima(r, datos) - perdida);
  return r;
}
