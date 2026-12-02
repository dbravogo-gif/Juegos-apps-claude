// Los tres tramos de la regata del gimnasio de Agua (Puerto de la Cruz), cada uno contra un
// aprendiz, de más fácil a más difícil (core/regata.ts). Los canales salen de una semilla fija: son
// siempre los mismos. El rival va a ritmo fijo: con buen rumbo se le gana; chocando, no. Margen sobre
// un piloto perfecto: unos 4,5 s en el primero (dos choques), 3,5 s en el segundo y 3 s en el último
// (cada choque cuesta unos 2,5 s; tests/regata.test.ts).

import { generarCanal, type DefTramo } from '../core/regata';

/** El ancho del canal, en carriles. */
export const ANCHO_CANAL = 7;

export const TRAMOS_AGUA: Readonly<Record<string, DefTramo>> = {
  'tramo-1': { id: 'tramo-1', canal: generarCanal('agua-1', 70, ANCHO_CANAL, 0), rival: 3.52 },
  'tramo-2': { id: 'tramo-2', canal: generarCanal('agua-2', 85, ANCHO_CANAL, 1), rival: 3.95 },
  'tramo-3': { id: 'tramo-3', canal: generarCanal('agua-3', 100, ANCHO_CANAL, 2), rival: 4.12 },
};

/** Con quién se corre cada tramo (el aprendiz que espera en la roca de la meta). */
export const RIVAL_TRAMO: Readonly<Record<string, string>> = {
  'tramo-1': 'aprendiz-agua-1',
  'tramo-2': 'aprendiz-agua-2',
  'tramo-3': 'aprendiz-agua-3',
};
