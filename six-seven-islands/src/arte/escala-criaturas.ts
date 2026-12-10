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
/**
 * El máximo de la rival, que está al fondo y se ve más pequeña. Era 2 para las dos y una rival de
 * 4 m salía casi del alto de tu criatura de 0,4 m (autor, 2026-12-10: «Levarok no se diferencia mucho
 * en tamaño, y debería ser enorme»).
 */
export const ESCALA_MAXIMA = 3.2;
/** El de la tuya, delante y más cerca: más grande taparía a la rival. */
export const ESCALA_MAXIMA_TUYA = 2.2;
/** El de la compañera en el mundo: así ni la más grande pasa del alto de una persona (1,25). */
export const ESCALA_MAXIMA_COMPANERA = 2;
/**
 * Cuánto pesa la altura: 0,5 era la raíz cuadrada; con 0,6 se separan más las medianas de las
 * grandes (una de 2 m se ve 2,1 veces la de siempre, y una de 4 m, 3,1).
 */
export const EXPONENTE = 0.6;

/** El alto de la compañera en el mundo con la escala de siempre: más baja que las personas (1,25). */
export const TAMANO_COMPANERA = 0.6;
/**
 * Por pequeña que sea, la compañera mide al menos esto: algo más de media persona. Las iniciales
 * medían 0,49 y apenas se veían junto al jugador (D7).
 */
export const ALTO_MINIMO_COMPANERA = 0.65;

/**
 * Por cuánto multiplicar el tamaño de siempre: con la altura elevada a 0,6, una de 0,4 m frente a una
 * de 4 m se ve 1 a 3,7 en vez de 1 a 10. Sin altura, el tamaño de siempre. `maxima`: el tope del lado
 * (la rival, al fondo, puede ser más grande que la tuya).
 */
export function escalaPorAltura(altura?: number, maxima = ESCALA_MAXIMA): number {
  if (!altura || altura <= 0) return 1;
  return Math.min(maxima, Math.max(ESCALA_MINIMA, (altura / ALTURA_REFERENCIA) ** EXPONENTE));
}

/** El alto de la compañera en el mundo: el de su altura comprimida, pero nunca menos del mínimo. */
export function altoCompanera(altura?: number): number {
  return Math.max(ALTO_MINIMO_COMPANERA, TAMANO_COMPANERA * escalaPorAltura(altura, ESCALA_MAXIMA_COMPANERA));
}
