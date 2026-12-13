// La escala del mundo en 3D: una casilla mide 1 unidad y cada escalón de altura, media. Lo usan
// «mundo» (el terreno) y «personaje» (dónde pisa cada uno), para que coincidan.

/** Altura de un escalón, en unidades. */
export const ESCALON = 0.5;
/** El mar está a esta altura; el suelo a nivel 0 queda un poco por encima. */
export const NIVEL_MAR = 0;
/** Fondo del diorama: hasta aquí bajan los cantos de la isla. */
export const FONDO = -1.6;

/** Altura de la superficie que se pisa en una casilla de altura `h`. */
export function alturaSuelo(h: number): number {
  return NIVEL_MAR + 0.25 + h * ESCALON;
}

/**
 * El bisel entre casillas de suelo (autor, 2026-12-13: los escalones, «cuadrados feos», sin cambio
 * vertical): la mitad de la rampa que cae a cada lado del borde entre dos casillas. El centro de cada
 * casilla, a lo ancho de 1 - 2 × BISEL, queda plano a su altura, así que lo puesto en él no se mueve.
 */
export const BISEL = 0.35;
/** El mayor desnivel entre dos casillas de suelo que se bisela; más, sigue siendo un escalón o un risco. */
export const SALTO_BISEL = 0.7;

/**
 * Cuánto del desnivel entre dos casillas vecinas se ha recorrido tras `t` (0 a 1) del camino de un
 * centro al otro: nada en el plano de la primera, todo en el de la segunda y una rampa entre ambos.
 * Es el perfil del terreno por la línea de los centros; quien anda lo sigue para no flotar ni hundirse.
 */
export function mezclaBisel(t: number): number {
  return Math.min(1, Math.max(0, (t - (0.5 - BISEL)) / (2 * BISEL)));
}
