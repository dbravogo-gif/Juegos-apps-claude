// Dónde se pone la compañera al aparecer (al cargar, al cruzar una puerta o al llegar en barco):
// detrás del jugador, o a su lado si mira a la cámara (detrás la taparía). Junto al mar, ese sitio
// podía ser agua y allí se quedaba (autor, 2026-12-10, pescando): si no se pisa, el siguiente.
// Puro: casillas del mundo, sin escena.

import { transitable, type Condicion, type Direccion, type Mundo } from './mundo';

/** Desplazamientos (en casillas) por orden de preferencia, según hacia dónde mira el jugador. */
const PREFERENCIAS: Record<Direccion, readonly (readonly [number, number])[]> = {
  s: [[0.8, -0.4], [-0.8, -0.4], [0, -1], [0, 1]],
  n: [[0, 1], [1, 0], [-1, 0], [0, -1]],
  e: [[-1, 0], [0, 1], [0, -1], [1, 0]],
  o: [[1, 0], [0, 1], [0, -1], [-1, 0]],
};

/**
 * El desplazamiento donde aparece la compañera respecto al jugador en (x, y): el primero de su
 * preferencia que cae en una casilla pisable; si ninguno, el primero.
 */
export function sitioCompanera(m: Mundo, x: number, y: number, mira: Direccion, condiciones?: ReadonlySet<Condicion>): readonly [number, number] {
  const lista = PREFERENCIAS[mira];
  return lista.find(([dx, dy]) => transitable(m, x + Math.round(dx), y + Math.round(dy), { condiciones })) ?? lista[0];
}

/** El lado (1, derecha; -1, izquierda) para ponerse junto al jugador: el preferido si se pisa. */
export function ladoPisable(m: Mundo, x: number, y: number, preferido: 1 | -1, condiciones?: ReadonlySet<Condicion>): 1 | -1 {
  if (transitable(m, x + preferido, y, { condiciones })) return preferido;
  return transitable(m, x - preferido, y, { condiciones }) ? (-preferido as 1 | -1) : preferido;
}
