// Los entrenadores de la isla 2, Fuerteventura (PROVISIONAL): por encima de la líder de Lanzarote
// (niveles 11 y 12), con las criaturas del autor que ya hay, hasta que lleguen las de esta isla
// (PLAN-CRIATURAS.md). El gimnasio de Aire, con las tres líneas de Aire que hay (2026-11-20).

import type { DefEntrenador } from './entrenadores-isla1';

export const ENTRENADORES_ISLA2: Readonly<Record<string, DefEntrenador>> = {
  'perdido-dunas-1': {
    equipo: [{ especie: 'c012-1', nivel: 12 }, { especie: 'c013-1', nivel: 11 }],
    premio: 320,
    tras: 'Creo que Corralejo queda… ¿hacia allí? ¿O era hacia allá?',
  },
  'perdido-dunas-2': {
    equipo: [{ especie: 'c007-1', nivel: 13 }],
    premio: 340,
    tras: 'Si ves el horno de cal, ya casi has cruzado la mitad. Eso me dijeron.',
  },
  // Fase 2.
  'paseante-puerto': {
    equipo: [{ especie: 'c037-1', nivel: 13 }, { especie: 'c031-1', nivel: 13 }],
    premio: 360,
    tras: 'Mañana vuelvo a pasear. Y a retar. Me gusta perder con estilo.',
  },
  'guarda-betancuria': {
    equipo: [{ especie: 'c012-1', nivel: 14 }, { especie: 'c062-1', nivel: 15 }],
    premio: 420,
    tras: 'Pasa, pasa. El camino de Ajuy baja por el barranco hasta el mar.',
  },
  'cabrero-betancuria': {
    equipo: [{ especie: 'c031-1', nivel: 14 }],
    premio: 380,
    tras: 'Mis cabras ni se han enterado. Siguen comiendo aulagas tan tranquilas.',
  },
  'pescador-ajuy': {
    equipo: [{ especie: 'c037-1', nivel: 15 }, { especie: 'c018-1', nivel: 14 }],
    premio: 420,
    tras: 'Dentro de la cueva el mar entra con las mareas. Ten cuidado con las pozas.',
  },
  'explorador-cueva': {
    equipo: [{ especie: 'c013-1', nivel: 15 }, { especie: 'c012-2', nivel: 16 }],
    premio: 460,
    tras: 'Lo que brilla está al fondo, a la izquierda. Yo ya me he cansado de buscar.',
  },
  // Fase 3: Sotavento y el gimnasio de Aire (Morro Jable).
  'kite-sotavento-1': { equipo: [{ especie: 'c044-1', nivel: 16 }], premio: 440, tras: 'Mañana sopla más. ¡Revancha con más viento!' },
  'kite-sotavento-2': {
    equipo: [{ especie: 'c037-1', nivel: 16 }, { especie: 'c012-2', nivel: 17 }],
    premio: 460,
    tras: 'El gimnasio está en Morro Jable. Allí el viento sí que manda.',
  },
  'corredor-sotavento': { equipo: [{ especie: 'c013-1', nivel: 17 }], premio: 460, tras: 'Contra el viento corro más despacio. Contra ti, también he perdido.' },
  'aprendiz-aire-1': { equipo: [{ especie: 'c044-1', nivel: 17 }], premio: 480, tras: 'Las aspas mueven el viento desde lejos: cada molino, las corrientes de su color. Prueba con el verde.' },
  'aprendiz-aire-2': { equipo: [{ especie: 'c035-1', nivel: 18 }], premio: 500, tras: 'Aquí arriba hay aspas que te abren paso. Pero fíjate bien en los colores, que alguno se repite.' },
  'aprendiz-aire-3': {
    equipo: [{ especie: 'c032-1', nivel: 17 }, { especie: 'c044-1', nivel: 18 }],
    premio: 520,
    tras: 'Este pasillo solo sube hasta la líder con su molino girado. Si el viento te ha traído aquí, ya sabes cuál es.',
  },
  'lider-aire': {
    // Tres líneas de Aire; Azurvan, al 22, el nivel al que evoluciona Ravich.
    equipo: [{ especie: 'c035-1', nivel: 20 }, { especie: 'c044-1', nivel: 21 }, { especie: 'c032-2', nivel: 22 }],
    premio: 900,
    tras: 'El viento sopla hacia Gran Canaria. El marinero del puerto ya te espera.',
    condicion: 'gimnasio2-vencido',
    alVencer: [
      '¡Me has dejado sin aliento! Has dominado el viento de mi gimnasio.',
      'Toma: la pintadera de Fuerteventura. Ya llevas dos.',
      '({nombre} recibe la pintadera de Fuerteventura.)',
      'Ya han venido dos veces a pedírmela unos tipos de uniforme. Cuídala bien.',
      'Con ella, el barco a Gran Canaria ya puede salir: el marinero te espera en el puerto.',
    ],
    medalla: 2,
  },
  // El soldado de la rama que te persigue, en la excavación de las dunas (HISTORIA.md): lucha con
  // criaturas de su pueblo y, al vencerlo, huyen sin la estatua.
  'soldado-dunas-1': {
    equipo: [],
    rama: { niveles: [12, 13] },
    premio: 320,
    tras: 'El jefe se va a enfadar muchísimo…',
    condicion: 'estatua-defendida',
    alVencer: ['¡Otra vez tú! ¡Retirada, que el jefe se va a enfadar!', '(Los soldados de {rama} huyen por las dunas, sin la estatua.)'],
  },
  'buscador-dunas': {
    equipo: [{ especie: 'c013-1', nivel: 12 }, { especie: 'c012-1', nivel: 13 }],
    premio: 380,
    tras: 'Hoy solo he encontrado arena. Y a ti, que me has ganado.',
  },
  // Fase 4: las zonas opcionales, algo más fuertes que el camino (Tindaya, 15 y 16; Cofete, 18 y 19).
  'montanera-tindaya': {
    equipo: [{ especie: 'c034-1', nivel: 15 }, { especie: 'c012-1', nivel: 15 }],
    premio: 450,
    tras: 'Arriba, en la cima, hay pies grabados en la roca. Sube a verlos.',
  },
  'peregrino-tindaya': { equipo: [{ especie: 'c043-1', nivel: 16 }], premio: 480, tras: 'Desde aquí arriba, a veces se ve algo en el mar, hacia el oeste. Hoy no.' },
  'pastor-jandia': {
    equipo: [{ especie: 'c037-1', nivel: 18 }, { especie: 'c007-2', nivel: 18 }],
    premio: 540,
    tras: 'Abajo está Cofete. Las criaturas de esa hierba no son como las de Morro Jable.',
  },
  'surfista-cofete': {
    equipo: [{ especie: 'c012-2', nivel: 18 }, { especie: 'c062-1', nivel: 19 }],
    premio: 560,
    tras: 'Si vienes por aquí, que sea con buen equipo. Este mar no perdona.',
  },
};
