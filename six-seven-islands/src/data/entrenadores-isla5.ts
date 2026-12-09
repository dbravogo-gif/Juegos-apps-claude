// Los entrenadores de la isla 5, La Gomera (PROVISIONAL): justo por encima de los últimos de Tenerife
// (40 y 41 en Las Cañadas), del 39 al 42 en la fase 1 (ISLA-5.md). Con las criaturas que ya hay hasta
// que lleguen las de la isla.

import type { DefEntrenador } from './entrenadores-isla1';

export const ENTRENADORES_ISLA5: Readonly<Record<string, DefEntrenador>> = {
  // San Sebastián.
  'pescador-sansebastian': {
    equipo: [{ especie: 'c041-2', nivel: 39 }, { especie: 'c051-2', nivel: 39 }],
    premio: 1850,
    tras: 'El Teide sigue ahí enfrente, y yo sigo sin ganar. Sube a Hermigua, que allí empieza lo verde.',
  },
  'paseante-torre': {
    equipo: [{ especie: 'c035-2', nivel: 39 }, { especie: 'c044-2', nivel: 40 }],
    premio: 1880,
    tras: 'Daré otra vuelta a la torre para pensar en lo que he hecho mal.',
  },
  // Hermigua y Agulo.
  'platanero-hermigua': {
    equipo: [{ especie: 'c009-3', nivel: 40 }, { especie: 'c054-2', nivel: 40 }],
    premio: 1900,
    tras: 'Vuelvo a las plataneras, que estas no me ganan nunca.',
  },
  'senderista-hermigua': {
    equipo: [{ especie: 'c032-2', nivel: 40 }, { especie: 'c004-3', nivel: 40 }],
    premio: 1900,
    tras: 'Me quedaban fuerzas para el combate, pero no para ganarlo. Arriba, en Agulo, hay refugio.',
  },
  'pescadora-hermigua': {
    equipo: [{ especie: 'c037-2', nivel: 40 }, { especie: 'c018-2', nivel: 40 }],
    premio: 1900,
    tras: 'Los roques de San Pedro me han visto perder. No se lo contarán a nadie.',
  },
  'silbador-agulo': {
    equipo: [{ especie: 'c061-2', nivel: 40 }, { especie: 'c017-3', nivel: 41 }],
    premio: 1950,
    tras: 'Sabes escuchar. En el monte, si te pierdes, sigue los silbidos: siempre dicen hacia dónde ir.',
  },
  // Garajonay.
  'buscador-garajonay': {
    equipo: [{ especie: 'c007-3', nivel: 41 }, { especie: 'c029-2', nivel: 41 }],
    premio: 2000,
    tras: 'Con esta niebla no veo ni a mis criaturas. Por eso habré perdido.',
  },
  'excursionista-garajonay': {
    equipo: [{ especie: 'c061-2', nivel: 41 }, { especie: 'c032-2', nivel: 41 }],
    premio: 2000,
    tras: 'Ahora sí: si alguien silba desde el Alto, es que el Alto está por allí.',
  },
  'guarda-garajonay': {
    equipo: [{ especie: 'c013-3', nivel: 41 }, { especie: 'c012-3', nivel: 42 }],
    premio: 2100,
    tras: 'Respetas el monte. Sube al Alto: hace rato que alguien silba allí arriba, como si buscara a alguien.',
  },
};
