// Los gimnasios en el orden en que se juegan, con el equipo de su líder: para el tope de nivel
// (core/tope-nivel.ts). Se sacan de los entrenadores: el que da una pintadera (`medalla`) y tiene su
// condición. Un gimnasio nuevo entra solo al poner `medalla` y `condicion` a su líder.

import type { Gimnasio } from '../core/tope-nivel';
import { ENTRENADORES_ISLA1 } from './entrenadores-isla1';
import { ENTRENADORES_ISLA2 } from './entrenadores-isla2';
import { ENTRENADORES_ISLA3 } from './entrenadores-isla3';
import { ENTRENADORES_ISLA4 } from './entrenadores-isla4';
import { ENTRENADORES_ISLA5 } from './entrenadores-isla5';
import { ENTRENADORES_ISLA6 } from './entrenadores-isla6';

export const GIMNASIOS: readonly Gimnasio[] = [ENTRENADORES_ISLA1, ENTRENADORES_ISLA2, ENTRENADORES_ISLA3, ENTRENADORES_ISLA4, ENTRENADORES_ISLA5, ENTRENADORES_ISLA6]
  .flatMap((isla) => Object.values(isla))
  .filter((e) => e.medalla !== undefined && e.condicion !== undefined)
  .sort((a, b) => a.medalla! - b.medalla!)
  .map((e) => ({ condicion: e.condicion!, niveles: e.equipo.map((c) => c.nivel) }));
