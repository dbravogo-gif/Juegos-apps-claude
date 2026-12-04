// Escala de las criaturas (ARTE.md, «Escala de las criaturas»): cada una se ve según su altura, con
// la diferencia comprimida para que un renacuajo y un dragón quepan los dos en el mismo combate.
// Puro y sin Three: lo prueban los tests.

/** La altura que se ve al tamaño de siempre (el que tenían todas antes de tener altura). */
export const ALTURA_REFERENCIA = 0.6;
/**
 * Ni la más pequeña baja de esto ni la más grande pasa de esto, respecto al tamaño de siempre. El
 * mínimo era 0,6 y las de 0,3 m se veían a 0,71: muy pequeñas (autor, D7, 2026-11-30: «un tamaño
 * mínimo para todo, para que se vea bien»). Con 0,85, las de 0,3 y 0,4 m se ven igual de grandes.
 */
export const ESCALA_MINIMA = 0.85;
export const ESCALA_MAXIMA = 2;

/** El alto de la compañera en el mundo con la escala de siempre: más baja que las personas (1,25). */
export const TAMANO_COMPANERA = 0.6;
/**
 * Por pequeña que sea, la compañera mide al menos esto: algo más de media persona. Las iniciales
 * medían 0,49 y apenas se veían junto al jugador (D7).
 */
export const ALTO_MINIMO_COMPANERA = 0.65;

/**
 * Por cuánto multiplicar el tamaño de siempre: con la raíz cuadrada de la altura, una de 0,3 m frente
 * a una de 3 m se ve 1 a 3 en vez de 1 a 10. Sin altura, el tamaño de siempre.
 */
export function escalaPorAltura(altura?: number): number {
  if (!altura || altura <= 0) return 1;
  return Math.min(ESCALA_MAXIMA, Math.max(ESCALA_MINIMA, Math.sqrt(altura / ALTURA_REFERENCIA)));
}

/** El alto de la compañera en el mundo: el de su altura comprimida, pero nunca menos del mínimo. */
export function altoCompanera(altura?: number): number {
  return Math.max(ALTO_MINIMO_COMPANERA, TAMANO_COMPANERA * escalaPorAltura(altura));
}
