// Experiencia, niveles, movimientos aprendidos y evoluciones.

import { vidaMaxima } from './estadisticas';
import type { Criatura, DatosJuego, Evolucion } from './modelo';

export const NIVEL_MAX = 100;
export const MAX_MOVIMIENTOS = 4;

/** Curva de experiencia media: el nivel al cubo. */
export function expParaNivel(nivel: number): number {
  return nivel <= 1 ? 0 : nivel ** 3;
}

export function expGanada(derrotado: Criatura, datos: DatosJuego, deEntrenador: boolean): number {
  const especie = datos.especies[derrotado.especie];
  const base = Math.floor((especie.expBase * derrotado.nivel) / 7);
  return Math.max(1, Math.floor(base * (deEntrenador ? 1.5 : 1)));
}

/** Los cuatro últimos movimientos aprendidos hasta ese nivel, como las criaturas salvajes. */
export function movimientosIniciales(datos: DatosJuego, especie: string, nivel: number): string[] {
  const vistos: string[] = [];
  for (const a of datos.especies[especie].aprende) {
    if (a.nivel <= nivel && !vistos.includes(a.movimiento)) vistos.push(a.movimiento);
  }
  return vistos.slice(-MAX_MOVIMIENTOS);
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
