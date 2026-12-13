// Los entrenadores de la isla 6, La Palma (PROVISIONAL): del 43 al 49 (ISLA-6.md), un poco por encima de los
// de Valle Gran Rey (43 y 44). Fase 1: 43 y 44 en Santa Cruz, 44 y 45 en Los Tilos y 45 a 47 en Garafía. Con las
// criaturas que ya hay hasta que lleguen las de la isla.

import type { DefEntrenador } from './entrenadores-isla1';

export const ENTRENADORES_ISLA6: Readonly<Record<string, DefEntrenador>> = {
  // Santa Cruz de La Palma.
  'estibador-santacruzpalma': {
    equipo: [{ especie: 'c011-3', nivel: 43 }, { especie: 'c043-2', nivel: 44 }],
    premio: 2400,
    tras: 'Pasa, pasa. Arriba, en Los Tilos, el bosque te va a dejar sin aliento.',
  },
  'turista-santacruzpalma': {
    equipo: [{ especie: 'c035-2', nivel: 43 }, { especie: 'c054-2', nivel: 43 }],
    premio: 2400,
    tras: 'Vaya foto me llevo: tú ganando y yo perdiendo.',
  },
  // Los Tilos.
  'excursionista-tilos': {
    equipo: [{ especie: 'c032-2', nivel: 44 }, { especie: 'c039-2', nivel: 44 }],
    premio: 2450,
    tras: 'Anda, sigue: la cascada está al fondo, pero antes tendrás que cruzar el barranco.',
  },
  'guarda-tilos': {
    equipo: [{ especie: 'c050-2', nivel: 44 }, { especie: 'c019-2', nivel: 45 }],
    premio: 2500,
    tras: 'Cuidas el bosque como yo. Hay un refugio al oeste, en el centro de visitantes.',
  },
  'botanica-tilos': {
    equipo: [{ especie: 'c039-2', nivel: 44 }, { especie: 'c007-3', nivel: 44 }],
    premio: 2450,
    tras: 'Apuntaré en mi libreta: «las criaturas de aquí muerden más que las plantas».',
  },
  'entomologo-tilos': {
    equipo: [{ especie: 'c001-3', nivel: 44 }, { especie: 'c005-3', nivel: 45 }],
    premio: 2450,
    tras: 'Las mariposas se han ido a esconder. Yo también me escondería.',
  },
  'fotografo-tilos': {
    equipo: [{ especie: 'c032-2', nivel: 44 }, { especie: 'c046-1', nivel: 43 }],
    premio: 2450,
    tras: 'Con esta niebla no se ve ni el flash. Menos mal que te vi venir.',
  },
  // Garafía.
  'pastor-garafia': {
    equipo: [{ especie: 'c010-3', nivel: 45 }, { especie: 'c044-2', nivel: 45 }],
    premio: 2550,
    tras: 'Pasa a Garafía. El pueblo está arriba, y los pinares, a la izquierda.',
  },
  'lenador-garafia': {
    equipo: [{ especie: 'c025-3', nivel: 46 }, { especie: 'c010-3', nivel: 46 }],
    premio: 2600,
    tras: 'Los pinos aguantan mejor que mis criaturas. Habrá que cortar menos y entrenar más.',
  },
  'cabrero-garafia': {
    equipo: [{ especie: 'c003-3', nivel: 45 }, { especie: 'c044-2', nivel: 46 }, { especie: 'c009-3', nivel: 45 }],
    premio: 2600,
    tras: 'Mis cabras ya sabían que perdería. No me dijeron nada, pero lo sabían.',
  },
};
