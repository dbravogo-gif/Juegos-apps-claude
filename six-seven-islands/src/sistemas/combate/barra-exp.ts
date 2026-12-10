// La barra de experiencia del combate (autor, 2026-12-10): bajo la vida de tus criaturas, se llena
// poco a poco al ganar puntos. Si sube de nivel, se llena, destella, vuelve a cero y sigue. Aquí, las
// cuentas (puras); el combate las anima con sus mensajes.

import { expParaNivel, NIVEL_MAX } from '../../core/progreso';

/** Lo lleno de la barra, de 0 a 1, con `exp` puntos en total y en ese nivel. */
export function fraccionExp(exp: number, nivel: number): number {
  if (nivel >= NIVEL_MAX) return 1;
  const base = expParaNivel(nivel);
  const tramo = expParaNivel(nivel + 1) - base;
  return Math.max(0, Math.min(1, (exp - base) / tramo));
}

/** Un trozo del llenado, dentro de un nivel: de `desde` a `hasta` puntos en total. */
export interface TramoExp {
  nivel: number;
  desde: number;
  hasta: number;
}

/**
 * Los trozos al ganar `cantidad` puntos: el primero va con el mensaje «gana N puntos» y cada uno de los
 * siguientes, con su «¡sube al nivel N!», que empieza con la barra vacía.
 */
export function tramosExp(exp: number, nivel: number, cantidad: number, subidas: readonly number[]): TramoExp[] {
  const fin = exp + cantidad;
  const tramos: TramoExp[] = [];
  let n = nivel;
  let desde = exp;
  for (const s of subidas) {
    tramos.push({ nivel: n, desde, hasta: expParaNivel(n + 1) });
    n = s;
    desde = expParaNivel(s);
  }
  tramos.push({ nivel: n, desde, hasta: n >= NIVEL_MAX ? desde : Math.max(desde, fin) });
  return tramos;
}

/** Arranca rápido y frena al final; llena en el 80 % primero del mensaje y espera lleno el resto. */
export function avanceBarra(t: number): number {
  const u = Math.min(1, t / 0.8);
  return 1 - (1 - u) ** 3;
}
