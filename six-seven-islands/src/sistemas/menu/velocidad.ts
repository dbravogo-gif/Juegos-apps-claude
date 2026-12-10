// La velocidad del juego (autor, 2026-12-10): ×1, ×1,5 o ×2, en Opciones. Acelera andar, las
// animaciones, las escenas y los combates (multiplica el tiempo del motor); la música no. Se recuerda
// en este navegador, como el sonido.

export const VELOCIDADES: readonly number[] = [1, 1.5, 2];
const CLAVE = 'six-seven-islands:velocidad';

/** La guardada, o ×1 si no hay ninguna válida. */
export function leerVelocidad(): number {
  try {
    const v = Number(localStorage.getItem(CLAVE));
    return VELOCIDADES.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

export function guardarVelocidad(v: number): void {
  try {
    localStorage.setItem(CLAVE, String(v));
  } catch {
    // Sin almacenamiento (ventana privada): dura lo que la sesión.
  }
}

/** La siguiente de la lista, y de ×2 vuelve a ×1. */
export function siguienteVelocidad(v: number): number {
  const i = VELOCIDADES.indexOf(v);
  return VELOCIDADES[(i + 1) % VELOCIDADES.length];
}

/** «×1», «×1,5», «×2». */
export const textoVelocidad = (v: number): string => `×${String(v).replace('.', ',')}`;
