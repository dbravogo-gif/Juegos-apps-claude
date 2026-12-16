// Los entrenadores de la isla 6, La Palma (PROVISIONAL): del 43 al 49 (ISLA-6.md), un poco por encima de los
// de Valle Gran Rey (43 y 44). Fase 1: 43 y 44 en Santa Cruz, 44 y 45 en Los Tilos y 45 a 47 en Garafía. Fase 2:
// 45 a 47 en Los Llanos, 47 y 48 en la Caldera y 47 a 49 en Fuencaliente. Fase 3: 48 y 49 en el Roque. Con las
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
  'guarda-pinar': {
    equipo: [{ especie: 'c010-3', nivel: 46 }, { especie: 'c004-3', nivel: 46 }],
    premio: 2600,
    tras: 'Baja con cuidado: el pinar acaba en Los Llanos, y allí hace calor de verdad.',
  },
  // Los Llanos y Tazacorte.
  'platanero-llanos': {
    equipo: [{ especie: 'c044-2', nivel: 46 }, { especie: 'c054-2', nivel: 46 }, { especie: 'c038-2', nivel: 47 }],
    premio: 2650,
    tras: 'La Caldera está al este, por la calle mayor. Llévate agua: el sendero es largo.',
  },
  'senderista-cumbre': {
    equipo: [{ especie: 'c009-3', nivel: 46 }, { especie: 'c068-2', nivel: 47 }],
    premio: 2650,
    tras: 'Al sur se baja a Fuencaliente, la de los volcanes. Ahí el suelo aún está caliente.',
  },
  'platanero-plantacion': {
    equipo: [{ especie: 'c054-2', nivel: 45 }, { especie: 'c017-3', nivel: 45 }],
    premio: 2600,
    tras: 'Las plataneras dan sombra, pero no protegen de entrenadores como tú.',
  },
  'agricultor-tuneras': {
    equipo: [{ especie: 'c034-2', nivel: 45 }, { especie: 'c044-2', nivel: 46 }],
    premio: 2600,
    tras: 'Las tuneras pinchan, pero tus criaturas pinchan más.',
  },
  'pescador-tazacorte': {
    equipo: [{ especie: 'c051-2', nivel: 45 }, { especie: 'c042-2', nivel: 46 }],
    premio: 2600,
    tras: 'Hoy no pesco nada. Ni peces ni victorias.',
  },
  'surfista-tazacorte': {
    equipo: [{ especie: 'c035-2', nivel: 45 }, { especie: 'c052-2', nivel: 46 }],
    premio: 2600,
    tras: 'En Tazacorte se ponen las mejores olas del oeste. Y los mejores atardeceres.',
  },
  // La Caldera de Taburiente.
  'guarda-caldera': {
    equipo: [{ especie: 'c033-2', nivel: 47 }, { especie: 'c010-3', nivel: 47 }],
    premio: 2700,
    tras: 'Bienvenido a la Caldera. Respeta el río y los pinos, y no te pasará nada.',
  },
  'senderista-caldera': {
    equipo: [{ especie: 'c039-2', nivel: 47 }, { especie: 'c004-3', nivel: 48 }],
    premio: 2700,
    tras: 'El vado está justo detrás. Pisa las piedras, que el agua baja fría.',
  },
  'botanica-caldera': {
    equipo: [{ especie: 'c050-2', nivel: 48 }, { especie: 'c007-3', nivel: 48 }],
    premio: 2750,
    tras: 'Aquí crecen plantas que no hay en ningún otro sitio del mundo. Y criaturas también.',
  },
  'escaladora-caldera': {
    equipo: [{ especie: 'c012-3', nivel: 48 }, { especie: 'c025-3', nivel: 48 }],
    premio: 2750,
    tras: 'Desde arriba se ve toda la Caldera, como un plato gigante. Te lo recomiendo.',
  },
  'montanero-caldera': {
    equipo: [{ especie: 'c005-3', nivel: 47 }, { especie: 'c019-2', nivel: 48 }, { especie: 'c003-3', nivel: 47 }],
    premio: 2750,
    tras: 'El gimnasio está cerrado, pero el líder vuelve pronto. Eso dicen siempre.',
  },
  // Fuencaliente.
  'bodeguero-fuencaliente': {
    equipo: [{ especie: 'c013-3', nivel: 47 }, { especie: 'c083', nivel: 47 }],
    premio: 2700,
    tras: 'El vino de aquí crece en ceniza volcánica. Por eso sabe así de fuerte.',
  },
  'geologo-fuencaliente': {
    equipo: [{ especie: 'c071', nivel: 48 }, { especie: 'c048-1', nivel: 48 }],
    premio: 2750,
    tras: 'El Teneguía entró en erupción en 1971. La tierra aquí todavía es joven.',
  },
  'vendimiadora-fuencaliente': {
    equipo: [{ especie: 'c039-2', nivel: 48 }, { especie: 'c048-1', nivel: 48 }],
    premio: 2750,
    tras: 'Ni la vendimia me cansa tanto como este combate.',
  },
  'salinero-fuencaliente': {
    equipo: [{ especie: 'c090', nivel: 48 }, { especie: 'c018-3', nivel: 48 }],
    premio: 2750,
    tras: 'Sal, sol y agua de mar. No hace falta nada más. Bueno, ganar también estaría bien.',
  },
  'farero-fuencaliente': {
    equipo: [{ especie: 'c067-2', nivel: 49 }, { especie: 'c003-3', nivel: 49 }, { especie: 'c020-2', nivel: 48 }],
    premio: 2900,
    tras: 'Mi faro guía a los barcos. Tú no necesitas faro: sabes muy bien adónde vas.',
  },
  // El Roque de los Muchachos.
  'astronomo-roque': {
    equipo: [{ especie: 'c071', nivel: 48 }, { especie: 'c067-2', nivel: 49 }],
    premio: 2900,
    tras: 'Sube, sube. Arriba el cielo está tan limpio que da vértigo mirarlo.',
  },
  'montanera-roque': {
    equipo: [{ especie: 'c012-3', nivel: 48 }, { especie: 'c009-3', nivel: 49 }],
    premio: 2900,
    tras: 'Pasa al mirador. Hay alguien allí que lleva un buen rato mirando al sur.',
  },
  'excursionista-roque': {
    equipo: [{ especie: 'c004-3', nivel: 48 }, { especie: 'c044-2', nivel: 48 }],
    premio: 2850,
    tras: 'Ahora sí que no siento las piernas. Ni el orgullo.',
  },
  'fotografo-roque': {
    equipo: [{ especie: 'c003-3', nivel: 48 }, { especie: 'c035-2', nivel: 48 }],
    premio: 2850,
    tras: 'Me has tapado la foto… y encima me has ganado.',
  },
  // El gimnasio de Planta de la Caldera (gimnasio-caldera.ts): un aprendiz tras cada puente de raíces y
  // la líder. Solo criaturas de Planta, del 47 al 51 (ISLA-6.md: líder 50 a 51).
  'aprendiz-planta-1': {
    equipo: [{ especie: 'c019-2', nivel: 47 }, { especie: 'c033-2', nivel: 48 }],
    premio: 2500,
    tras: 'En el siguiente cauce hay dos tierras negras. Una lleva adelante; la otra, a un rincón. Tú eliges.',
  },
  'aprendiz-planta-2': {
    equipo: [{ especie: 'c039-2', nivel: 48 }, { especie: 'c050-2', nivel: 49 }],
    premio: 2550,
    tras: 'Si plantas donde no es, no pasa nada: el jardinero siempre tiene otra semilla.',
  },
  'aprendiz-planta-3': {
    equipo: [{ especie: 'c007-3', nivel: 49 }, { especie: 'c019-2', nivel: 49 }, { especie: 'c033-2', nivel: 49 }],
    premio: 2600,
    tras: 'La líder te espera junto a los pinos más viejos de la Caldera. Dicen que los plantó ella.',
  },
  'lider-planta': {
    equipo: [{ especie: 'c039-2', nivel: 49 }, { especie: 'c050-2', nivel: 50 }, { especie: 'c007-3', nivel: 50 }, { especie: 'c019-3', nivel: 51 }],
    premio: 3200,
    tras: 'El sendero a la cumbre ya está abierto. Sube al Roque de los Muchachos: alguien te espera en el mirador.',
    condicion: 'gimnasio6-vencido',
    medalla: 6,
    alVencer: [
      'Has hecho crecer tres puentes y has tumbado a mi equipo. La Caldera te reconoce.',
      'Toma la pintadera de La Palma, la de Planta.',
      'Y esta credencial del Observatorio: sin ella, el guarda no deja subir al Roque.',
      '({nombre} recibe la Credencial del Observatorio.)',
      'Ya puedes subir por el sendero del este al Roque de los Muchachos. Arriba, entre las nubes, alguien pregunta por ti.',
    ],
  },
  // El 2 contra 2 del Teneguía (ONLINE.md, O5; HISTORIA.md): dos vulcanólogos que solo dejan acercarse al
  // volcán por parejas. Te acompaña el farero, de la máquina y con criaturas flojas. Opcional; el premio, un disco.
  'vulcanologa-teneguia': {
    equipo: [{ especie: 'c083', nivel: 49 }, { especie: 'c048-1', nivel: 49 }],
    premio: 3200,
    tras: '',
    pregunta: true,
    pareja: {
      entrenador: 'vulcanologo-teneguia',
      nombres: ['La vulcanóloga', 'El vulcanólogo'],
      aliado: { nombre: 'El farero', equipo: [{ especie: 'c067-2', nivel: 45 }, { especie: 'c003-3', nivel: 44 }] },
    },
    luego: 'vulcanologa-teneguia',
    alVencer: ['¡Qué manera de luchar! El volcán ni se ha movido, pero nosotros hemos temblado.'],
  },
  'vulcanologo-teneguia': { equipo: [{ especie: 'c013-3', nivel: 49 }, { especie: 'c062-2', nivel: 48 }], premio: 0, tras: '' },
};
