// Lo que te trae la compañera al acariciarla, según la isla (autor, 2026-12-13: sencillo y más
// fuerte cuanto más lejos vayas: no es lo mismo Lanzarote que La Gomera). Pesos relativos; los
// objetos son los que ya existen en `combate-prueba.ts`. Reglas y esperas en `core/mimo.ts`.

import type { TablaRegalos } from '../core/mimo';

export const REGALOS_POR_ISLA: Readonly<Record<number, TablaRegalos>> = {
  // Lanzarote y Fuerteventura: lo más corriente.
  1: [['pocion', 50], ['cubo-blanco', 30], ['tila', 10], ['colirio', 10]],
  2: [['pocion', 50], ['cubo-blanco', 30], ['tila', 10], ['colirio', 10]],
  // Gran Canaria y Tenerife: ya aparece la Superpoción.
  3: [['pocion', 35], ['superpocion', 25], ['cubo-blanco', 20], ['tila', 10], ['colirio', 10]],
  4: [['pocion', 30], ['superpocion', 30], ['cubo-blanco', 20], ['tila', 10], ['colirio', 10]],
  // La Gomera: sobre todo Superpociones.
  5: [['superpocion', 50], ['pocion', 15], ['cubo-blanco', 20], ['tila', 7], ['colirio', 8]],
};

/** La tabla de una isla; las que aún no tienen la suya (La Palma) usan la de la última. */
export function regalosDe(isla: number): TablaRegalos {
  return REGALOS_POR_ISLA[isla] ?? REGALOS_POR_ISLA[5]!;
}
