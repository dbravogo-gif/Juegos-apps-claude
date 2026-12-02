// Los tres tramos de la regata del gimnasio de Agua (Puerto de la Cruz), cada uno contra un
// aprendiz, de más fácil a más difícil (core/regata.ts). Los canales salen de una semilla fija: son
// siempre los mismos. El rival va a ritmo fijo y llega 5, 5,5 y 6 s después que un piloto perfecto.
// Lo que manda la dificultad es el canal, cada vez más estrecho y con más boyas y remolinos. Con un
// jugador de reflejos normales (0,15 a 0,35 s), el simulador gana casi siempre el primero y unas
// tres de cada cuatro veces los otros dos (tests/regata.test.ts). Con márgenes de 3 a 4,5 s, el
// último no lo ganaba casi nadie (probador, 2026-12-02).

import { generarCanal, rivalPorMargen, type DefTramo } from '../core/regata';

/** El ancho del canal, en carriles. */
export const ANCHO_CANAL = 7;

const tramo = (id: string, semilla: string, filas: number, dificultad: 0 | 1 | 2, margen: number): DefTramo => {
  const canal = generarCanal(semilla, filas, ANCHO_CANAL, dificultad);
  return { id, canal, rival: rivalPorMargen(canal, margen) };
};

export const TRAMOS_AGUA: Readonly<Record<string, DefTramo>> = {
  'tramo-1': tramo('tramo-1', 'agua-1', 70, 0, 5),
  'tramo-2': tramo('tramo-2', 'agua-2', 85, 1, 5.5),
  'tramo-3': tramo('tramo-3', 'agua-3', 100, 2, 6),
};

/** Con quién se corre cada tramo (el aprendiz que espera en la roca de la meta). */
export const RIVAL_TRAMO: Readonly<Record<string, string>> = {
  'tramo-1': 'aprendiz-agua-1',
  'tramo-2': 'aprendiz-agua-2',
  'tramo-3': 'aprendiz-agua-3',
};
