// El silbo del gimnasio de Chipude (La Gomera; 2026-12-14, mecánica A de ISLA-5.md): un silbador
// silba una secuencia de direcciones, que se oye y se ve un momento, y hay que repetirla con las
// flechas. Si sale bien, se abre el portillo hacia su aprendiz; si falla, se vuelve a intentar con la
// misma secuencia. Puro: sin DOM ni reloj (el ritmo lo lleva el subsistema «silbo»).

import type { Direccion } from './mundo';

export interface DefSilbo {
  /** Las notas, en orden: cada dirección suena con su silbido. */
  notas: readonly Direccion[];
  /** Segundos que dura cada nota al escucharla (suena y se ve); menos, más difícil. */
  ritmo: number;
  /** El tramo del gimnasio (1, 2 o 3), para el título. */
  numero: number;
}

export type ResultadoSilbo = 'sigue' | 'bien' | 'mal';

/** Cómo va lo repetido hasta ahora: falla en cuanto una nota no es la suya; bien al completar todas. */
export function comprobarSilbo(notas: readonly Direccion[], entrada: readonly Direccion[]): ResultadoSilbo {
  for (let i = 0; i < entrada.length; i++) if (entrada[i] !== notas[i]) return 'mal';
  return entrada.length >= notas.length ? 'bien' : 'sigue';
}

/**
 * La nota que suena a los `t` segundos de empezar a escuchar, o null si es el silencio entre dos (la
 * cuarta parte final de cada una) o ya han sonado todas.
 */
export function notaEn(def: DefSilbo, t: number): number | null {
  if (t < 0) return null;
  const i = Math.floor(t / def.ritmo);
  if (i >= def.notas.length) return null;
  return t - i * def.ritmo < def.ritmo * 0.75 ? i : null;
}

/** Lo que dura escuchar el silbo entero. */
export const duracionSilbo = (def: DefSilbo): number => def.notas.length * def.ritmo;
