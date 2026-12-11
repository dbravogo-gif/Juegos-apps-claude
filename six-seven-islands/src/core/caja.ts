// La caja del refugio (autor, 2026-12-11: «debe haber una caja para guardar los que no quepan en el
// equipo, y debe estar en los centros de salud»). Se abre en el ordenador de cada refugio. Puro:
// devuelve listas nuevas y no toca las que recibe.

import { curarDelTodo } from './criatura';
import type { Criatura, DatosJuego } from './modelo';

/** Cuántas criaturas caben en el equipo. */
export const MAX_EQUIPO = 6;

export interface EquipoYCaja {
  equipo: Criatura[];
  caja: Criatura[];
}

/**
 * Si la del sitio `i` del equipo puede quedarse en la caja: nunca la última, ni la última que
 * aguanta en pie (el equipo se quedaría sin nadie para luchar).
 */
export function puedeDejar(equipo: readonly Criatura[], i: number): boolean {
  return i >= 0 && i < equipo.length && equipo.some((c, j) => j !== i && c.vida > 0);
}

/** Deja en la caja la del sitio `i` del equipo, curada del todo; null si no puede. */
export function dejarEnCaja(equipo: readonly Criatura[], caja: readonly Criatura[], i: number, datos: DatosJuego): EquipoYCaja | null {
  if (!puedeDejar(equipo, i)) return null;
  return { equipo: equipo.filter((_, j) => j !== i), caja: [...caja, curarDelTodo(equipo[i]!, datos)] };
}

/** Saca de la caja la del sitio `j` y la pone la última del equipo; null si no cabe. */
export function sacarDeCaja(equipo: readonly Criatura[], caja: readonly Criatura[], j: number): EquipoYCaja | null {
  if (equipo.length >= MAX_EQUIPO || j < 0 || j >= caja.length) return null;
  return { equipo: [...equipo, caja[j]!], caja: caja.filter((_, k) => k !== j) };
}

/** Una recién capturada: al equipo si cabe; si no, a la caja, curada. */
export function guardarCapturada(equipo: readonly Criatura[], caja: readonly Criatura[], c: Criatura, datos: DatosJuego): EquipoYCaja & { aCaja: boolean } {
  if (equipo.length < MAX_EQUIPO) return { equipo: [...equipo, c], caja: [...caja], aCaja: false };
  return { equipo: [...equipo], caja: [...caja, curarDelTodo(c, datos)], aCaja: true };
}
