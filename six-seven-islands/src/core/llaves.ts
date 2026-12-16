// Los objetos clave (OBJETOS-CLAVE.md; autor, 2026-12-15): cada llave es el espejo visible de una
// condición. La condición sigue mandando en las rejas y los diálogos; la llave se ve en la mochila,
// con lo que abre, y se gana al cumplirse. Así una partida guardada tiene ya las que se ganó.
// Puro: sin DOM ni reloj.

import type { Condicion } from './mundo';

export interface DefLlave {
  id: string;
  nombre: string;
  /** Qué es y qué abre. */
  descripcion: string;
  /** La condición que la da. */
  por: Condicion;
  /** Las que cuenta (el estuche de pintaderas): se añade «Llevas N de `de`». */
  cuenta?: readonly Condicion[];
  de?: number;
}

/**
 * Un paso que se cerró después de que hubiera partidas guardadas más allá (el calco de Ajuy, el
 * derrumbe de Guayadeque): quien ya cumplió alguna de `si` recibe `da` al cargar, y no se queda
 * atrapado al otro lado.
 */
export interface Migracion {
  da: Condicion;
  si: readonly string[];
}

const tiene = (condiciones: ReadonlySet<string> | readonly string[], c: string) =>
  'has' in condiciones ? condiciones.has(c) : condiciones.includes(c);

/** Las llaves ganadas con estas condiciones, en el orden de la lista. */
export function llavesGanadas(llaves: readonly DefLlave[], condiciones: ReadonlySet<string> | readonly string[]): DefLlave[] {
  return llaves.filter((l) => tiene(condiciones, l.por));
}

/** Lo que se cuenta de una llave: su descripción y, si cuenta algo, cuántos llevas. */
export function textoLlave(l: DefLlave, condiciones: ReadonlySet<string> | readonly string[]): string {
  if (!l.cuenta) return l.descripcion;
  const n = l.cuenta.filter((c) => tiene(condiciones, c)).length;
  return `${l.descripcion} Llevas ${n} de ${l.de ?? l.cuenta.length}.`;
}

/**
 * Las condiciones que faltan por las migraciones: las que hay que cumplir al cargar. `zona` es la
 * zona donde está el jugador, que cuenta como pisada.
 */
export function porMigrar(migraciones: readonly Migracion[], condiciones: readonly string[], zona?: string): Condicion[] {
  const hechas = new Set(condiciones);
  if (zona) hechas.add(`zona:${zona}`);
  return migraciones.filter((m) => !hechas.has(m.da) && m.si.some((c) => hechas.has(c))).map((m) => m.da);
}
