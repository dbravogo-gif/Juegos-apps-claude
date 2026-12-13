// La caja del refugio (autor, 2026-12-11: «debe haber una caja para guardar los que no quepan en el
// equipo, y debe estar en los centros de salud»). Se abre en el ordenador de cada refugio. Puro:
// devuelve listas nuevas y no toca las que recibe.
//
// Desde el 2026-12-13 (autor: «estilo Pokémon») la caja tiene huecos libres: cajas de 30 huecos y
// cada criatura en el suyo, con huecos vacíos entre medias. Es una lista de `Criatura | null`; una
// partida de antes, que la guardaba seguida, ya es una caja válida (sus criaturas ocupan los primeros
// huecos) y no hace falta pasarla. La caja no se acaba: se enseñan al menos `CAJAS_MINIMAS` y, si una
// criatura quedara más allá, las que haga falta.

import { curarDelTodo } from './criatura';
import type { Criatura, DatosJuego } from './modelo';

/** Cuántas criaturas caben en el equipo. */
export const MAX_EQUIPO = 6;
/** Los huecos de cada caja: 6 columnas por 5 filas. */
export const COLUMNAS_CAJA = 6;
export const FILAS_CAJA = 5;
export const HUECOS_POR_CAJA = COLUMNAS_CAJA * FILAS_CAJA;
/** Las cajas que se enseñan siempre, una por color (autor: 15, sin Oscuridad ni Veneno). */
export const CAJAS_MINIMAS = 15;

/** Un hueco de la caja: una criatura o nada. */
export type Hueco = Criatura | null;

export interface EquipoYCaja {
  equipo: Criatura[];
  caja: Hueco[];
}

/** Un sitio donde puede haber una criatura: un puesto del equipo o un hueco de la caja (en toda la lista). */
export type Lugar = { en: 'equipo'; i: number } | { en: 'caja'; i: number };

export type ResultadoMover = ({ ok: true } & EquipoYCaja & { cambiadas: boolean }) | { ok: false; motivo: string };

/** La lista de la caja sin los huecos vacíos del final: así el guardado no lleva cientos de «null». */
export function compactarCaja(caja: readonly Hueco[]): Hueco[] {
  let n = caja.length;
  while (n > 0 && !caja[n - 1]) n--;
  return caja.slice(0, n).map((h) => h ?? null);
}

/** Las criaturas que hay en la caja, sin los huecos. */
export function enCaja(caja: readonly Hueco[]): Criatura[] {
  return caja.filter((c): c is Criatura => !!c);
}

/** Cuántas cajas se enseñan: las mínimas y las que haga falta para la última criatura. */
export function cajasVisibles(caja: readonly Hueco[]): number {
  return Math.max(CAJAS_MINIMAS, Math.ceil(compactarCaja(caja).length / HUECOS_POR_CAJA));
}

/** El primer hueco vacío de la caja (tras la última criatura si no queda ninguno entre medias). */
export function primerHuecoLibre(caja: readonly Hueco[]): number {
  const i = caja.findIndex((c) => !c);
  return i < 0 ? caja.length : i;
}

/**
 * Si la del sitio `i` del equipo puede dejar el equipo: nunca la última, ni la última que aguanta en
 * pie (el equipo se quedaría sin nadie para luchar).
 */
export function puedeDejar(equipo: readonly Criatura[], i: number): boolean {
  return i >= 0 && i < equipo.length && equipo.some((c, j) => j !== i && c.vida > 0);
}

/**
 * Pasa la criatura de `de` a `a`. Si `a` está ocupado, se cambian de sitio. Una criatura que acaba en la
 * caja se cura del todo. Sin sitio, sin criatura en `de` o con un equipo que se quedaría vacío o sin
 * nadie en pie, devuelve el motivo.
 */
export function moverCriatura(equipo: readonly Criatura[], caja: readonly Hueco[], de: Lugar, a: Lugar, datos: DatosJuego): ResultadoMover {
  if ((de.en === 'equipo' && (de.i < 0 || de.i >= MAX_EQUIPO)) || (a.en === 'equipo' && (a.i < 0 || a.i >= MAX_EQUIPO))) return { ok: false, motivo: 'No hay sitio ahí.' };
  if (de.i < 0 || a.i < 0) return { ok: false, motivo: 'No hay sitio ahí.' };
  // El equipo, en seis puestos (los libres, vacíos); la caja, con huecos hasta donde haga falta.
  const eq: Hueco[] = Array.from({ length: MAX_EQUIPO }, (_, i) => equipo[i] ?? null);
  const cj: Hueco[] = Array.from({ length: Math.max(caja.length, de.en === 'caja' ? de.i + 1 : 0, a.en === 'caja' ? a.i + 1 : 0) }, (_, i) => caja[i] ?? null);
  const lista = (l: Lugar) => (l.en === 'equipo' ? eq : cj);
  const origen = lista(de)[de.i] ?? null;
  const destino = lista(a)[a.i] ?? null;
  if (!origen) return { ok: false, motivo: 'No hay nada que mover.' };
  if (de.en === a.en && de.i === a.i) return { ok: true, equipo: [...equipo], caja: compactarCaja(caja), cambiadas: false };
  lista(de)[de.i] = destino;
  lista(a)[a.i] = origen;
  // Quien acaba en la caja viniendo del equipo se cura allí (como siempre).
  if (de.en === 'equipo' && a.en === 'caja') cj[a.i] = curarDelTodo(origen, datos);
  if (de.en === 'caja' && a.en === 'equipo' && destino) cj[de.i] = curarDelTodo(destino, datos);
  const nuevoEquipo = eq.filter((c): c is Criatura => !!c);
  if (nuevoEquipo.length === 0 || !nuevoEquipo.some((c) => c.vida > 0)) {
    return { ok: false, motivo: 'No puede quedarse en la caja: tu equipo se quedaría sin nadie que pueda luchar.' };
  }
  return { ok: true, equipo: nuevoEquipo, caja: compactarCaja(cj), cambiadas: true };
}

/** Una recién capturada: al equipo si cabe; si no, al primer hueco libre de la caja, curada. */
export function guardarCapturada(equipo: readonly Criatura[], caja: readonly Hueco[], c: Criatura, datos: DatosJuego): EquipoYCaja & { aCaja: boolean } {
  if (equipo.length < MAX_EQUIPO) return { equipo: [...equipo, c], caja: [...caja], aCaja: false };
  const cj = [...caja];
  cj[primerHuecoLibre(caja)] = curarDelTodo(c, datos);
  return { equipo: [...equipo], caja: Array.from(cj, (h) => h ?? null), aCaja: true };
}
