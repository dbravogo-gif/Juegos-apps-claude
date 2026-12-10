// La pesca (PLAN-INTERIORES.md, paso 3; 2026-12-09): mirando al agua, A lanza la caña. Tras una
// espera al azar, pica algo y hay que tirar (A) a tiempo: si se tira antes, o se tarda, se escapa.
// Lo que pica sale de la tabla de pesca de la isla. Puro: va por pasos fijos y con el generador.

import type { Condicion } from './mundo';
import type { EntradaEncuentro } from './encuentros';
import { elegirPonderado, entero, probabilidad, type EstadoRng } from './rng';

/** Tener la caña: la da la redera de Famara al devolverle la red (vale para partidas ya hechas). */
export const CON_CANA: Condicion = 'recado:red-famara';

/** Pasos fijos (60 por segundo) que se espera a que pique: de 1 a 3 segundos. */
export const ESPERA_PESCA: readonly [number, number] = [60, 180];
/** Pasos fijos para tirar desde que pica: 0,6 s, como en el género (ni regalo ni reflejos de piloto). */
export const VENTANA_PESCA = 36;
/** Si no pica nada, cuánto se espera antes de decirlo. */
export const ESPERA_SIN_PICAR = 150;
/** Tanto por ciento de veces que pica algo. */
export const PROB_PICA = 75;
/**
 * Pasos fijos tras lanzar en que A no cuenta: se pulsaba para «pasar» el texto de la caja y salía
 * «demasiado pronto» (probador, 2026-12-10). Medio segundo, menos que la espera más corta.
 */
export const GRACIA_PESCA = 30;
/** Pasos fijos que se lee «¡Lo tienes!» antes de que empiece el combate (antes no se veía). */
export const PAUSA_PESCADO = 45;

/**
 * espera: la caña está echada; pica: hay que tirar ya. Las demás son finales: nada (no ha picado),
 * pronto (se tiró antes de que picara), tarde (picó y no se tiró a tiempo) y pescado.
 */
export type FasePesca = 'espera' | 'pica' | 'nada' | 'pronto' | 'tarde' | 'pescado';

export interface EstadoPesca {
  fase: FasePesca;
  /** Pasos fijos que lleva en la fase. */
  tics: number;
  /** Cuántos pasos dura la espera antes de picar (o de rendirse, si no va a picar). */
  espera: number;
  /** Lo que va a picar, si pica. */
  presa: { especie: string; nivel: number } | null;
}

/** Echa la caña: sortea si picará, qué y cuándo. */
export function lanzar(tabla: readonly EntradaEncuentro[], rng: EstadoRng): EstadoPesca {
  if (!tabla.length || !probabilidad(rng, PROB_PICA)) return { fase: 'espera', tics: 0, espera: ESPERA_SIN_PICAR, presa: null };
  const e = tabla[elegirPonderado(rng, tabla.map((x) => x.peso))];
  return { fase: 'espera', tics: 0, espera: entero(rng, ESPERA_PESCA[0], ESPERA_PESCA[1]), presa: { especie: e.especie, nivel: entero(rng, e.nivel[0], e.nivel[1]) } };
}

export const terminada = (p: EstadoPesca): boolean => p.fase !== 'espera' && p.fase !== 'pica';

/** Un paso fijo; `tira`: se ha pulsado A en este paso. Devuelve la fase en que queda. */
export function pasoPesca(p: EstadoPesca, tira: boolean): FasePesca {
  if (p.fase === 'espera') {
    if (tira && p.tics >= GRACIA_PESCA) return cambiar(p, 'pronto');
    if (++p.tics >= p.espera) return cambiar(p, p.presa ? 'pica' : 'nada');
  } else if (p.fase === 'pica') {
    if (tira) return cambiar(p, 'pescado');
    if (++p.tics >= VENTANA_PESCA) return cambiar(p, 'tarde');
  } else if (p.fase === 'pescado') p.tics++;
  return p.fase;
}

function cambiar(p: EstadoPesca, fase: FasePesca): FasePesca {
  p.fase = fase;
  p.tics = 0;
  return fase;
}

/** Lo que se lee en la caja mientras se pesca y al acabar. */
export function textoPesca(p: EstadoPesca): string {
  switch (p.fase) {
    case 'espera':
      // Dice qué hacer: se pulsaba A para «pasar» el texto (probador, 2026-12-10).
      return `Cuando pique, pulsa A. Esperando${'.'.repeat(1 + (Math.floor(p.tics / 30) % 3))}`;
    case 'pica':
      return '¡Ha picado algo! ¡Tira!';
    case 'nada':
      return 'No pica nada. Aquí no hay suerte… de momento.';
    case 'pronto':
      return 'Has tirado demasiado pronto. Hay que esperar a que pique.';
    case 'tarde':
      return 'Se ha escapado. Hay que tirar en cuanto pique.';
    case 'pescado':
      return '¡Lo tienes!';
  }
}
