// El barco a cualquier isla desbloqueada (autor, 2026-12-13): de Las Palmas a Lanzarote sin tener que
// ir a Fuerteventura y cruzarla entera. Una isla está desbloqueada desde que se zarpa hacia ella por
// primera vez: la primera, desde el principio, y las demás cuando se cumple `isla<N-1>-completada`.
// Puro: recibe las condiciones y qué islas existen.

import type { Condicion } from './mundo';

/** Si ya se puede ir a la isla `n`. */
export function islaDesbloqueada(n: number, condiciones: readonly Condicion[]): boolean {
  return n === 1 || (condiciones as readonly string[]).includes(`isla${n - 1}-completada`);
}

/** Las islas a las que se puede ir desde `actual`: las desbloqueadas que existen, menos esa, de este a oeste. */
export function destinosBarco(actual: number, existentes: readonly number[], condiciones: readonly Condicion[]): number[] {
  return [...existentes].filter((n) => n !== actual && islaDesbloqueada(n, condiciones)).sort((a, b) => a - b);
}
