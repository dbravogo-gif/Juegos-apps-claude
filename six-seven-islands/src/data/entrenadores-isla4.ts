// Los entrenadores de la isla 4, Tenerife (PROVISIONAL): justo por encima de los líderes de Gran
// Canaria, del 28 al 31 en la fase 1, con las criaturas que ya hay. Se suben al llegar las de la isla.

import type { DefEntrenador } from './entrenadores-isla1';

export const ENTRENADORES_ISLA4: Readonly<Record<string, DefEntrenador>> = {
  'paseante-rambla': {
    equipo: [{ especie: 'c054-2', nivel: 28 }, { especie: 'c038-2', nivel: 28 }],
    premio: 900,
    tras: 'Bueno, el paseo me lo he ganado igual. Sube a La Laguna, que allí arriba se respira otro aire.',
  },
  'pescador-darsena': {
    equipo: [{ especie: 'c041-2', nivel: 28 }, { especie: 'c051-2', nivel: 29 }],
    premio: 920,
    tras: 'Hoy se me escapa todo: los peces y los combates.',
  },
  'estudiante-laguna': {
    equipo: [{ especie: 'c044-2', nivel: 28 }, { especie: 'c067-2', nivel: 29 }],
    premio: 940,
    tras: 'Práctica suspendida. Tendré que repetir… ¡Pero contigo aprendo más que en clase!',
  },
  'paseante-laguna': {
    equipo: [{ especie: 'c031-2', nivel: 29 }, { especie: 'c011-3', nivel: 30 }],
    premio: 980,
    tras: 'Si sigues la calle de La Carrera hacia el este, llegas al monte de Anaga.',
  },
  'tuno-laguna': {
    equipo: [{ especie: 'c035-2', nivel: 29 }, { especie: 'c009-2', nivel: 29 }],
    premio: 960,
    tras: 'Has ganado tú, pero la serenata te la canto igual. Esta va por las criaturas que pierden con gracia.',
  },
  'excursionista-anaga': {
    equipo: [{ especie: 'c007-2', nivel: 29 }, { especie: 'c029-2', nivel: 29 }],
    premio: 1000,
    tras: 'Sube al mirador antes de que cierre la niebla. Desde allí se ve el Teide.',
  },
  'buscador-anaga': {
    equipo: [{ especie: 'c061-2', nivel: 30 }, { especie: 'c005-3', nivel: 30 }],
    premio: 1040,
    tras: 'Las criaturas raras se esconden bajo los helechos. Mira bien dónde pisas.',
  },
  'pastor-anaga': {
    equipo: [{ especie: 'c043-2', nivel: 30 }, { especie: 'c034-2', nivel: 30 }],
    premio: 1040,
    tras: 'Abajo está la playa de Benijo. Pero antes te espera el guarda, y ese no se anda con bromas.',
  },
  'guarda-anaga': {
    equipo: [{ especie: 'c017-2', nivel: 30 }, { especie: 'c007-2', nivel: 31 }, { especie: 'c004-3', nivel: 31 }],
    premio: 1200,
    tras: 'Respetas el monte: puedes bajar a la playa. Desde allí, los roques parecen guardianes.',
  },
};
