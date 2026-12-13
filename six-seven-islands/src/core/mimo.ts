// Acariciar a la compañera (autor, 2026-12-13): de vez en cuando te trae un objeto sencillo y, más
// raramente, se hace un poco más buena (+1 de Valía). Puro y determinista: el azar viene de un
// generador con semilla y el reloj entra como dato (`ahora`, en segundos), sin leer ninguno aquí.
//
// Reglas del autor:
// - Objeto: 5 % por caricia, flojo y más fuerte cuanto más lejos la isla; tras uno, 3 minutos sin otro.
// - Valía: 3 % por caricia, 10 minutos de espera tras subir, y como mucho +5 sobre la que tenía al
//   capturarla (y nunca más de 14).

import type { Criatura } from './modelo';
import { probabilidad, elegirPonderado, type EstadoRng } from './rng';
import { VALIA_MAX } from './estadisticas';

export const PROB_OBJETO = 5;
export const PROB_VALIA = 3;
/** Segundos sin otro objeto tras dar uno. */
export const ESPERA_OBJETO = 3 * 60;
/** Segundos sin otra subida de Valía tras una. */
export const ESPERA_VALIA = 10 * 60;
/** Lo máximo que sube la Valía acariciando, sobre la de la captura. */
export const TOPE_VALIA_GANADA = 5;
/** Pasos fijos que hay que mantener la flecha hacia la compañera para andar en vez de solo girar (unos 0,17 s). */
export const GIRO_PASOS = 10;

/** Cuándo (en segundos de reloj) fue lo último que dio, o null. No se guarda: al recargar, empieza de cero. */
export interface EstadoMimo {
  objetoEn: number | null;
  valiaEn: number | null;
}

export function nuevoMimo(): EstadoMimo {
  return { objetoEn: null, valiaEn: null };
}

/** Lo que pesa cada objeto en una isla: la lista del lugar y su peso. */
export type TablaRegalos = readonly (readonly [objeto: string, peso: number])[];

export interface ResultadoMimo {
  /** El objeto que te trae, si trae alguno. */
  objeto?: string;
  /** La nueva Valía, si ha subido. */
  valia?: number;
}

/** Si la criatura aún puede subir de Valía acariciándola. */
export function puedeSubirValia(c: Pick<Criatura, 'valia' | 'valiaGanada'>): boolean {
  return c.valia < VALIA_MAX && (c.valiaGanada ?? 0) < TOPE_VALIA_GANADA;
}

/**
 * Una caricia: sortea el objeto y la Valía por separado, respetando las esperas. Sube la Valía de `c`
 * (si la hay) y anota en ella cuánta ha ganado. `c` es la criatura que te sigue; si no está en el
 * equipo (está en la caja), solo hay objeto.
 */
export function acariciar(rng: EstadoRng, ahora: number, estado: EstadoMimo, c: Criatura | undefined, tabla: TablaRegalos): ResultadoMimo {
  const r: ResultadoMimo = {};
  const libre = (cuando: number | null, espera: number) => cuando === null || ahora - cuando >= espera;
  // Los dos sorteos se hacen siempre (aunque haya espera) para que gastar la espera no cambie la serie de azar.
  const sale = probabilidad(rng, PROB_OBJETO);
  const elegido = tabla.length ? tabla[elegirPonderado(rng, tabla.map((t) => t[1]))]![0] : undefined;
  if (sale && elegido && libre(estado.objetoEn, ESPERA_OBJETO)) {
    r.objeto = elegido;
    estado.objetoEn = ahora;
  }
  const sube = probabilidad(rng, PROB_VALIA);
  if (sube && c && puedeSubirValia(c) && libre(estado.valiaEn, ESPERA_VALIA)) {
    c.valia++;
    c.valiaGanada = (c.valiaGanada ?? 0) + 1;
    estado.valiaEn = ahora;
    r.valia = c.valia;
  }
  return r;
}

/** La criatura del equipo que te sigue: la que viene de tu inicial, en la forma que tenga ahora. */
export function quienSigue(equipo: readonly Criatura[], especieBase: string): Criatura | undefined {
  return equipo.find((c) => c.especie === especieBase || c.especie.startsWith(`${especieBase}-`));
}
