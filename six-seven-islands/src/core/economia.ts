// El dinero: reglas puras (sin DOM ni azar), para probarlas.
import type { Objeto } from './modelo';

/** Al perder un combate se cae parte del dinero, por el camino al refugio: el 10 %. */
export const PERDIDA_DERROTA = 0.1;

/** Lo que se pierde al caer derrotado con este dinero (redondeado hacia abajo). */
export function perdidaPorDerrota(dinero: number): number {
  return Math.floor(Math.max(0, dinero) * PERDIDA_DERROTA);
}

/**
 * Lo que vende la tienda en una isla: lo que tiene precio y ya se vende allí. Así un objeto que en
 * una isla es premio (la Superpoción en Fuerteventura) no se compra antes (probador, 2026-11-24). Los
 * objetos clave no se venden nunca: el Repartidor de experiencia salía gratis (probador, 2026-12-04).
 */
export function enVenta(objetos: Readonly<Record<string, Objeto>>, isla: number): Objeto[] {
  return Object.values(objetos).filter((o) => o.precio !== undefined && o.tipo !== 'clave' && o.tipo !== 'tecnica' && (o.desdeIsla ?? 1) <= isla);
}

/** Un disco para siempre cuesta el triple que el de un uso (autor, 2026-12-07). */
export const VECES_PARA_SIEMPRE = 3;

/**
 * Lo que vende el mostrador de técnicas del centro comercial Meridiano (D4): un renglón por ataque,
 * el disco de un uso. El de para siempre se elige al comprar (`discoParaSiempre`).
 */
export function enVentaEspecial(objetos: Readonly<Record<string, Objeto>>): Objeto[] {
  return Object.values(objetos).filter((o) => o.precio !== undefined && o.tipo === 'tecnica' && !o.siempre);
}

/** El disco para siempre del mismo ataque que este. */
export function discoParaSiempre(objetos: Readonly<Record<string, Objeto>>, disco: Objeto): Objeto | undefined {
  if (disco.tipo !== 'tecnica') return undefined;
  return Object.values(objetos).find((o) => o.tipo === 'tecnica' && o.siempre && o.movimiento === disco.movimiento);
}

/** Si el disco se gasta al enseñar su ataque (los de un uso). */
export function seGastaAlEnsenar(o: Objeto): boolean {
  return o.tipo === 'tecnica' && !o.siempre;
}

/** Lo que cuesta que el recordador le vuelva a enseñar un ataque (autor, 2026-12-09: con dinero). */
export const PRECIO_RECORDAR = 500;
