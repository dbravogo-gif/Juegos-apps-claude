// El margen del tope de nivel (autor, 2026-12-13), en Opciones: sin tope o X niveles por encima de la
// segunda criatura más fuerte del líder del próximo gimnasio. Se recuerda en este navegador, como la
// velocidad. Lo que cuenta el tope está en core/tope-nivel.ts.

import { MARGENES, MARGEN_POR_DEFECTO } from '../../core/tope-nivel';

const CLAVE = 'six-seven-islands:tope-nivel';
/** Lo que se guarda para «sin tope» (no se puede guardar null). */
const SIN_TOPE = 'sin';

/** El guardado, o el margen por defecto si no hay ninguno válido. */
export function leerMargen(): number | null {
  try {
    const v = localStorage.getItem(CLAVE);
    if (v === SIN_TOPE) return null;
    const n = Number(v);
    return v !== null && MARGENES.includes(n) ? n : MARGEN_POR_DEFECTO;
  } catch {
    return MARGEN_POR_DEFECTO;
  }
}

export function guardarMargen(m: number | null): void {
  try {
    localStorage.setItem(CLAVE, m === null ? SIN_TOPE : String(m));
  } catch {
    // Sin almacenamiento (ventana privada): dura lo que la sesión.
  }
}

/** El siguiente de la lista, y del último vuelve al primero. */
export function siguienteMargen(m: number | null): number | null {
  const i = MARGENES.indexOf(m);
  return MARGENES[(i + 1) % MARGENES.length] ?? null;
}

/** «Sin tope», «+5 niveles». */
export const textoMargen = (m: number | null): string => (m === null ? 'Sin tope' : `+${m} niveles`);
