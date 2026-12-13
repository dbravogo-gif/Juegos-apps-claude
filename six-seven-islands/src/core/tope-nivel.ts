// El tope de nivel por gimnasio (autor, 2026-12-13): con la experiencia subida, una opción para que
// ninguna criatura suba más de X niveles por encima de la segunda más fuerte del líder del próximo
// gimnasio. Solo vale mientras queden gimnasios por vencer: la liga, después, no tiene tope.
// Puro: recibe los gimnasios y las condiciones; el ajuste del jugador vive en sistemas/menu/tope.ts.

import type { Condicion } from './mundo';
import { expParaNivel } from './progreso';

export interface Gimnasio {
  /** La condición que se cumple al vencerlo. */
  condicion: Condicion;
  /** Los niveles del equipo del líder. */
  niveles: readonly number[];
}

/** Los márgenes que se pueden elegir: «sin tope» (null) o X niveles por encima del líder. */
export const MARGENES: readonly (number | null)[] = [null, 2, 3, 5, 8];

/** El margen con el que empieza quien no ha elegido nada. */
export const MARGEN_POR_DEFECTO = 5;

/** El nivel de la segunda criatura más fuerte del líder (la única, si solo lleva una). */
export function nivelDeReferencia(niveles: readonly number[]): number {
  const orden = [...niveles].sort((a, b) => b - a);
  return orden[1] ?? orden[0] ?? 0;
}

/**
 * El nivel al que puede llegar cualquier criatura por ahora: la referencia del primer gimnasio sin
 * vencer más el margen. `null`: sin tope (la opción apagada o ningún gimnasio por delante).
 * Los gimnasios van en el orden en que se juegan.
 */
export function topeDeNivel(gimnasios: readonly Gimnasio[], condiciones: readonly Condicion[], margen: number | null): number | null {
  if (margen === null) return null;
  const siguiente = gimnasios.find((g) => !condiciones.includes(g.condicion));
  if (!siguiente) return null;
  const referencia = nivelDeReferencia(siguiente.niveles);
  return referencia > 0 ? referencia + margen : null;
}

/**
 * La experiencia que de verdad se lleva una criatura: sin pasar de la del tope. Con el tope en el
 * nivel N, se queda a un punto de subir al N + 1 (la barra llena, sin subir). Por encima del tope,
 * nada: una criatura capturada o heredada a más nivel conserva el suyo, pero no sube.
 */
export function expRecortada(c: { nivel: number; exp: number }, cantidad: number, tope: number | null): number {
  if (tope === null) return cantidad;
  if (c.nivel >= tope) return 0;
  return Math.max(0, Math.min(cantidad, expParaNivel(tope + 1) - 1 - c.exp));
}
