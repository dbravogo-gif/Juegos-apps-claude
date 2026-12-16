// El recorrido de cada isla para el simulador de partida (2026-11-25): las zonas en el orden en que
// las cruza un jugador, con sus entrenadores. `forzoso`: hay que vencerlo para seguir (historia o
// gimnasio). Las zonas `opcional` solo las hace el perfil «completo». Los combates de hierba no van
// aquí: el simulador cuenta las casillas de encuentros del camino más corto con el mapa de verdad.
// Una prueba (tests/equilibrio.test.ts) exige que todo entrenador de cada isla esté en su recorrido.

export interface Tramo {
  zona: string;
  /** Una zona fuera del camino (Famara, Tindaya, Cofete…): solo el perfil «completo». */
  opcional?: boolean;
  entrenadores: readonly { id: string; forzoso?: boolean }[];
}

export interface Recorrido {
  isla: number;
  tramos: readonly Tramo[];
  /** Los combates que se miden con la probabilidad de ganar a la primera, en orden. */
  jefes: readonly string[];
}

const f = (id: string) => ({ id, forzoso: true });
const o = (id: string) => ({ id });

export const RECORRIDOS: readonly Recorrido[] = [
  {
    isla: 1,
    tramos: [
      { zona: 'inicial', entrenadores: [] },
      { zona: 'combates', entrenadores: [f('entrenador-barrera'), o('entrenador-llano')] },
      { zona: 'pueblo', entrenadores: [] },
      { zona: 'fuego', entrenadores: [o('excursionista'), o('entrenador-centro'), o('entrenador-caldera'), f('entrenador-salida-fuego')] },
      { zona: 'famara', opcional: true, entrenadores: [o('pescador-famara'), o('pulpero-famara')] },
      { zona: 'jable', entrenadores: [o('entrenador-jable')] },
      { zona: 'capital', entrenadores: [] },
      { zona: 'gimnasio', entrenadores: [f('aprendiz-roca-1'), f('aprendiz-roca-2'), f('aprendiz-roca-3'), f('lider-gimnasio'), f('amigo-muelle')] },
    ],
    jefes: ['entrenador-barrera', 'lider-gimnasio'],
  },
  {
    isla: 2,
    tramos: [
      { zona: 'corralejo', entrenadores: [] },
      { zona: 'dunas', entrenadores: [o('perdido-dunas-1'), o('perdido-dunas-2'), o('buscador-dunas'), f('soldado-dunas-1')] },
      { zona: 'tindaya', opcional: true, entrenadores: [o('montanera-tindaya'), o('peregrino-tindaya')] },
      { zona: 'puerto', entrenadores: [o('paseante-puerto')] },
      { zona: 'betancuria', entrenadores: [f('guarda-betancuria'), o('cabrero-betancuria')] },
      { zona: 'ajuy', entrenadores: [o('pescador-ajuy')] },
      { zona: 'cueva-ajuy', opcional: true, entrenadores: [o('explorador-cueva')] },
      { zona: 'sotavento', entrenadores: [o('kite-sotavento-1'), o('kite-sotavento-2'), o('corredor-sotavento')] },
      { zona: 'morro', entrenadores: [] },
      { zona: 'cofete', opcional: true, entrenadores: [o('pastor-jandia'), o('surfista-cofete')] },
      { zona: 'gimnasio-aire', entrenadores: [f('aprendiz-aire-1'), f('aprendiz-aire-2'), f('aprendiz-aire-3'), f('lider-aire')] },
    ],
    jefes: ['lider-aire'],
  },
  {
    isla: 3,
    tramos: [
      { zona: 'palmas', entrenadores: [o('surfista-canteras'), o('estudiante-triana')] },
      { zona: 'gimnasio-electrico', entrenadores: [f('aprendiz-electrico-1'), f('aprendiz-electrico-2'), f('aprendiz-electrico-3')] },
      { zona: 'isleta', entrenadores: [o('pescador-isleta'), o('excursionista-isleta'), o('buscador-isleta')] },
      { zona: 'bandama', opcional: true, entrenadores: [o('excursionista-bandama')] },
      { zona: 'guayadeque', entrenadores: [o('cabrero-guayadeque'), o('excursionista-guayadeque')] },
      { zona: 'cumbres', entrenadores: [o('montanera-cumbres'), o('corredor-cumbres')] },
      { zona: 'nublo', entrenadores: [f('comandante-nublo')] },
      { zona: 'maspalomas', opcional: true, entrenadores: [o('surfista-maspalomas'), o('buscador-maspalomas')] },
      { zona: 'tejeda', entrenadores: [o('paseante-tejeda'), o('pastor-tejeda')] },
      { zona: 'tamadaba', entrenadores: [o('excursionista-tamadaba'), o('buscador-tamadaba'), o('guarda-tamadaba')] },
      { zona: 'agaete', entrenadores: [o('pescador-agaete')] },
      // El líder Eléctrico no lucha solo: va con la de Lucha en el dos contra dos (`pareja`).
      { zona: 'gimnasio-lucha', entrenadores: [f('luchador-1'), f('luchador-2'), f('luchador-3'), f('lider-lucha')] },
    ],
    jefes: ['aprendiz-electrico-3', 'comandante-nublo', 'lider-lucha'],
  },
  // Tenerife (ISLA-4.md), fases 1 a 4, con el gimnasio de Agua (las regatas se dan por ganadas).
  {
    isla: 4,
    tramos: [
      { zona: 'santacruz', entrenadores: [o('paseante-rambla'), o('pescador-darsena')] },
      { zona: 'laguna', entrenadores: [o('paseante-laguna'), o('tuno-laguna')] },
      { zona: 'anaga', entrenadores: [o('estudiante-laguna'), o('excursionista-anaga'), o('buscador-anaga'), o('pastor-anaga'), o('guarda-anaga')] },
      { zona: 'puerto', entrenadores: [o('surfista-jardin'), o('pescador-muelle'), o('paseante-charco')] },
      { zona: 'gimnasio-agua', entrenadores: [f('aprendiz-agua-1'), f('aprendiz-agua-2'), f('aprendiz-agua-3'), f('lider-agua')] },
      { zona: 'matanza', entrenadores: [o('vendimiadora-matanza'), o('bodeguero-matanza'), o('cantador-matanza'), o('cazador-matanza')] },
      { zona: 'tegueste', entrenadores: [o('romera-tegueste'), o('tocador-tegueste'), o('mago-tegueste')] },
      { zona: 'radazul', entrenadores: [o('regatista-radazul'), o('pescadora-escollera'), o('buceador-radazul'), o('instructora-radazul')] },
      { zona: 'abades', entrenadores: [o('cofrade-abades-1'), o('cofrade-abades-2'), o('estudiosa-abades'), o('pescador-abades'), o('guardesa-abades')] },
      { zona: 'buzanada', entrenadores: [o('agricultor-buzanada'), o('cabrera-buzanada'), o('pastor-buzanada')] },
      { zona: 'cristianos', entrenadores: [o('surfista-cristianos'), o('turista-cristianos'), o('pescadora-cristianos')] },
      { zona: 'gigantes', entrenadores: [o('escaladora-gigantes'), o('pescador-gigantes'), o('montanero-gigantes')] },
      { zona: 'canadas', entrenadores: [o('geologa-canadas'), o('astronomo-canadas'), o('guarda-canadas')] },
      // Visto el Sello, de vuelta a Anaga: el 2 contra 2 de Chinamada (se puede dejar para más tarde).
      { zona: 'anaga', entrenadores: [o('soldado-chinamada-1')] },
    ],
    jefes: ['lider-agua', 'soldado-chinamada-1'],
  },
  // La Gomera (ISLA-5.md): San Sebastián, Hermigua y Agulo, Garajonay, Agando y Chipude con su gimnasio, y Valle Gran Rey.
  {
    isla: 5,
    tramos: [
      { zona: 'sansebastian', entrenadores: [o('pescador-sansebastian'), o('paseante-torre')] },
      { zona: 'hermigua', entrenadores: [o('senderista-hermigua'), o('platanero-hermigua'), o('pescadora-hermigua'), o('silbador-agulo')] },
      { zona: 'garajonay', entrenadores: [o('buscador-garajonay'), o('excursionista-garajonay'), o('guarda-garajonay'), o('soldado-garajonay-1')] },
      { zona: 'chipude', entrenadores: [o('pastor-agando'), o('geologo-agando'), o('escaladora-agando'), o('pastora-bancales'), o('alfarera-chipude')] },
      { zona: 'gimnasio-chipude', entrenadores: [f('aprendiz-mental-1'), f('aprendiz-mental-2'), f('aprendiz-mental-3'), f('lider-mental')] },
      { zona: 'vallegranrey', entrenadores: [o('guarda-barranco'), o('palmero-borbalan'), o('surfista-playa'), o('pescador-vueltas')] },
    ],
    jefes: ['soldado-garajonay-1', 'lider-mental'],
  },
  // La Palma (ISLA-6.md): Santa Cruz, Los Tilos, Garafía, Los Llanos, la Caldera, Fuencaliente, el gimnasio y el Roque.
  {
    isla: 6,
    tramos: [
      { zona: 'santacruzpalma', entrenadores: [o('estibador-santacruzpalma'), o('turista-santacruzpalma')] },
      { zona: 'tilos', entrenadores: [o('excursionista-tilos'), o('botanica-tilos'), o('entomologo-tilos'), o('guarda-tilos'), o('fotografo-tilos')] },
      { zona: 'garafia', entrenadores: [o('pastor-garafia'), o('lenador-garafia'), o('cabrero-garafia'), o('guarda-pinar')] },
      { zona: 'llanos', entrenadores: [o('platanero-plantacion'), o('agricultor-tuneras'), o('pescador-tazacorte'), o('surfista-tazacorte'), o('platanero-llanos'), o('senderista-cumbre')] },
      { zona: 'caldera', entrenadores: [o('guarda-caldera'), o('senderista-caldera'), o('botanica-caldera'), o('escaladora-caldera'), o('montanero-caldera')] },
      { zona: 'fuencaliente', entrenadores: [o('bodeguero-fuencaliente'), o('geologo-fuencaliente'), o('vendimiadora-fuencaliente'), o('salinero-fuencaliente'), o('farero-fuencaliente'), o('vulcanologa-teneguia')] },
      { zona: 'gimnasio-caldera', entrenadores: [f('aprendiz-planta-1'), f('aprendiz-planta-2'), f('aprendiz-planta-3'), f('lider-planta')] },
      { zona: 'roque', entrenadores: [o('astronomo-roque'), o('fotografo-roque'), o('excursionista-roque'), o('montanera-roque')] },
    ],
    jefes: ['vulcanologa-teneguia', 'lider-planta'],
  },
  // De vuelta en Tenerife (TEIDE-Y-LIGA.md): la puerta del Sello, el corazón del Teide, la cumbre y la Liga.
  {
    isla: 4,
    tramos: [
      { zona: 'canadas', entrenadores: [f('chano-sello')] },
      { zona: 'teide-galerias', entrenadores: [f('soldado-galerias-1'), f('soldado-galerias-2'), f('soldado-galerias-3')] },
      { zona: 'teide-lago', entrenadores: [f('soldado-lago')] },
      { zona: 'teide-camara', entrenadores: [o('soldado-camara-1'), f('soldado-camara-2')] },
      // Los aspirantes de la estación vieja; luego el teleférico a la cumbre y la Liga, un guardián por piso y el campeón arriba.
      { zona: 'teide-estacion', entrenadores: [f('aspirante-cumbre-1'), o('aspirante-cumbre-2')] },
      { zona: 'liga-volcan', entrenadores: [f('guardiana-volcan')] },
      { zona: 'liga-tormenta', entrenadores: [f('guardian-tormenta')] },
      { zona: 'liga-laurisilva', entrenadores: [f('guardiana-laurisilva')] },
      { zona: 'liga-nubes', entrenadores: [f('guardian-nubes')] },
      { zona: 'liga-antiguos', entrenadores: [f('guardiana-antiguos')] },
      { zona: 'liga-terrero', entrenadores: [f('guardian-terrero')] },
      { zona: 'liga-estrellas', entrenadores: [f('guardian-estrellas')] },
      { zona: 'liga-cima', entrenadores: [f('amigo-liga')] },
    ],
    jefes: ['chano-sello', 'guardiana-volcan', 'guardiana-antiguos', 'guardian-estrellas', 'amigo-liga'],
  },
];

/** Los entrenadores que no se luchan por separado (van con otro en un dos contra dos). */
export const SOLO_EN_PAREJA: ReadonlySet<string> = new Set(['lider-electrico', 'comandante-sello', 'soldado-chinamada-2', 'soldado-garajonay-2', 'vulcanologo-teneguia']);
