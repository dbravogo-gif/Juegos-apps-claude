// Las criaturas brillantes (autor, 2026-12-10: «por código, sin crear el doble de imágenes ni de
// modelos»). Una salvaje de cada PROB_BRILLANTE sale con otros colores: el mismo modelo y la misma
// imagen con el tono girado, un giro distinto por línea evolutiva para que no se parezcan todas.
//
// Se decide por su `uid`, que ya es aleatorio: así no gasta tiradas del generador (las partidas y las
// pruebas siguen igual) y cada ejemplar es brillante o no para siempre, también al intercambiarlo.

import type { Criatura } from './modelo';

/** Una de cada tantas salvajes. Con unos 300-600 encuentros por partida, sale alguna, pero pocas. */
export const PROB_BRILLANTE = 400;

/** Un hash de texto pequeño y estable (FNV-1a de 32 bits). */
function hash(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** ¿Saldría brillante una salvaje con este uid? */
export function esBrillanteUid(uid: string): boolean {
  return hash(uid) % PROB_BRILLANTE === 0;
}

/**
 * Marca como brillante a una salvaje recién creada, si le toca. `siempre`: todas, para verlas sin
 * esperar (`?brillantes` en la dirección). Devuelve la misma criatura.
 */
export function marcarBrillo(c: Criatura, siempre = false): Criatura {
  if (siempre || esBrillanteUid(c.uid)) c.brillante = true;
  return c;
}

/** La línea evolutiva de una especie: «c041-2» → «c041», «inicial-agua-3» → «inicial-agua». */
export function linea(especie: string): string {
  return especie.replace(/-\d+[a-z]?$/, '');
}

/**
 * Cuánto se gira el tono, en grados (de 60 a 300, nunca casi nada): el mismo para toda la línea,
 * para que la evolución de una brillante siga pareciendo de la familia.
 */
export function giroBrillo(especie: string): number {
  return GIRO_A_MANO[linea(especie)] ?? 60 + (hash(linea(especie)) % 241);
}

/**
 * El tono elegido a mano para las líneas cuya brillante quedaba fea o igual que otra, por línea (el id
 * sin la forma, como «c041»). El autor las revisa en la Caja de criaturas (2026-12-10).
 */
export const GIRO_A_MANO: Readonly<Record<string, number>> = {};
