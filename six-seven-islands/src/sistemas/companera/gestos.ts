// Los gestos de la compañera al recibirla (D8, 2026-12-05). Sin animaciones en los modelos de las
// iniciales (son estáticos), todo es movimiento del cuerpo entero: acercarse, cabecear, recular,
// girarse, saltar y aplastarse. Puro: la pose según el gesto y el tiempo desde que empezó.

import type { Gesto } from '../../core/guion';

export interface Pose {
  /** Distancia al jugador, de lado (en casillas, hacia la pantalla derecha o izquierda). */
  lado: number;
  /** Cuánto se aparta de mirar al jugador, en radianes (0, le mira de frente). */
  aparta: number;
  /** Inclinación hacia delante, en radianes (olfatear, acurrucarse). */
  cabeceo: number;
  /** Altura del salto, en casillas. */
  salto: number;
  /** Escala vertical (1, normal; menos, aplastada). */
  alto: number;
}

/** Cuándo suena cada gesto, en segundos desde que empieza: el respingo o el trino. */
export const SONIDO_GESTO: Record<Gesto, { en: number; nombre: string }> = {
  recelo: { en: 1.4, nombre: 'criaRecela' },
  carino: { en: 0.55, nombre: 'criaCarino' },
};

const suave = (a: number, b: number, t: number): number => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const entre = (desde: number, hasta: number, k: number): number => desde + (hasta - desde) * k;

/**
 * Recelo: se acerca a la mano (0–0,5 s), la olfatea a cabezazos cortos (0,5–1,4 s), da un respingo
 * hacia atrás (1,4–1,8 s) y se queda mirando a otro lado. La última pose se mantiene.
 */
function recelo(t: number): Pose {
  const cerca = suave(0, 0.5, t);
  const atras = suave(1.4, 1.75, t);
  const olfatea = t > 0.5 && t < 1.4 ? Math.abs(Math.sin((t - 0.5) * 14)) : 0;
  const respingo = t > 1.4 && t < 1.8 ? Math.sin(((t - 1.4) / 0.4) * Math.PI) : 0;
  return {
    lado: entre(entre(1, 0.55, cerca), 1.3, atras),
    aparta: entre(0, 0.95, suave(1.8, 2.5, t)),
    cabeceo: (0.12 + 0.2 * olfatea) * cerca * (1 - atras),
    salto: 0.14 * respingo,
    alto: 1 - 0.08 * respingo,
  };
}

/**
 * Cariño: se acerca a saltitos (0–0,6 s), da dos botes de alegría (0,6–1,2 s) y después se arrima y
 * se frota contra ti, en bucle.
 */
function carino(t: number): Pose {
  const cerca = suave(0, 0.6, t);
  const saltitos = t < 0.6 ? 0.05 * Math.abs(Math.sin(t * 16)) : 0;
  const botes = t >= 0.6 && t < 1.2 ? 0.13 * Math.abs(Math.sin(((t - 0.6) / 0.3) * Math.PI)) : 0;
  const frota = suave(1.2, 1.6, t);
  return {
    lado: entre(entre(1, 0.45, cerca), 0.36, frota),
    aparta: 0.35 * Math.sin(t * 3) * frota,
    cabeceo: 0.16 * frota,
    salto: saltitos + botes,
    alto: 1 - 0.05 * frota * (0.5 + 0.5 * Math.sin(t * 6)),
  };
}

export function poseGesto(gesto: Gesto, t: number): Pose {
  return gesto === 'recelo' ? recelo(Math.max(0, t)) : carino(Math.max(0, t));
}

/** La escala al aparecer (con un rebote que se pasa un poco): de 0 a 1 en 0,45 s. */
export function escalaAparicion(t: number): number {
  if (t >= 0.45) return 1;
  const k = Math.max(0, t) / 0.45;
  const c = 1.7;
  return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2;
}
