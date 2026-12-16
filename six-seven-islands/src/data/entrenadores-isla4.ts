// Los entrenadores de la isla 4, Tenerife (PROVISIONAL): justo por encima de los líderes de Gran
// Canaria, del 28 al 31 en la fase 1; del 31 al 33 en el Puerto, antes del gimnasio de Agua, y del 35
// al 38 en La Matanza y Tegueste, después. Con las criaturas que ya hay hasta que lleguen las de la isla.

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
  // Fase 2: el Puerto de la Cruz, antes del gimnasio de Agua.
  'surfista-jardin': {
    equipo: [{ especie: 'c035-2', nivel: 32 }, { especie: 'c041-2', nivel: 32 }],
    premio: 1240,
    tras: 'Me has revolcado como una ola de las grandes. ¡Qué gozada!',
  },
  'pescador-muelle': {
    equipo: [{ especie: 'c051-2', nivel: 32 }, { especie: 'c018-2', nivel: 33 }],
    premio: 1280,
    tras: 'El líder del gimnasio era pescador como yo. Dicen que nadie le gana en el agua.',
  },
  'paseante-charco': {
    equipo: [{ especie: 'c044-2', nivel: 31 }, { especie: 'c054-2', nivel: 32 }],
    premio: 1220,
    tras: 'Siéntate un rato en la plaza, anda. Con lo que has luchado, te lo mereces.',
  },
  // El gimnasio de Agua (gimnasio-agua.ts): un aprendiz al final de cada regata y el líder. Solo
  // criaturas de Agua. El plan decía 36 a 38 (ISLA-4.md), pero el simulador llega con la inicial a 33
  // y con eso casi nadie le ganaba ni con la inicial por delante: 34 a 36, como pedía el de Lucha.
  'aprendiz-agua-1': {
    equipo: [{ especie: 'c041-2', nivel: 32 }, { especie: 'c035-2', nivel: 32 }],
    premio: 1300,
    tras: 'La siguiente piscina tiene remolinos. Si te pillan, te frenan y te llevan al centro.',
  },
  'aprendiz-agua-2': {
    equipo: [{ especie: 'c052-2', nivel: 33 }, { especie: 'c067-2', nivel: 33 }],
    premio: 1360,
    tras: 'La última regata es la más estrecha. Busca las olas: empujan más que cualquier remo.',
  },
  'aprendiz-agua-3': {
    equipo: [{ especie: 'c051-2', nivel: 34 }, { especie: 'c018-2', nivel: 34 }],
    premio: 1420,
    tras: 'El líder te espera en la plataforma. Fue pescador antes que entrenador: conoce el mar mejor que nadie.',
  },
  'lider-agua': {
    equipo: [{ especie: 'c052-2', nivel: 34 }, { especie: 'c051-2', nivel: 35 }, { especie: 'c037-2', nivel: 35 }, { especie: 'c018-2', nivel: 36 }],
    premio: 2800,
    tras: 'El mar no se gana: se respeta. Y tú lo has respetado. Sube a La Matanza y a la romería de Tegueste.',
    condicion: 'gimnasio4-vencido',
    medalla: 4,
    alVencer: [
      'Me has ganado en mi propia agua. Hacía años que no pasaba.',
      'Toma la pintadera de Tenerife, la del Agua. Con ella ya puedes subir a La Matanza: los vendimiadores te dejarán pasar.',
      'Y esta tarde es la romería de Tegueste, al norte de La Laguna. ¡No te la pierdas!',
    ],
  },
  // Después del gimnasio: La Matanza y la romería de Tegueste.
  'vendimiadora-matanza': {
    equipo: [{ especie: 'c054-2', nivel: 35 }, { especie: 'c007-3', nivel: 35 }],
    premio: 1400,
    tras: 'Vuelvo a las uvas. Si bajas a los guachinches, di que vas de mi parte.',
  },
  'bodeguero-matanza': {
    equipo: [{ especie: 'c017-3', nivel: 35 }, { especie: 'c038-2', nivel: 36 }],
    premio: 1440,
    tras: 'Tienes buena mano. Para el vino no sé, pero para luchar, sí.',
  },
  'cantador-matanza': {
    equipo: [{ especie: 'c009-3', nivel: 35 }, { especie: 'c031-2', nivel: 36 }],
    premio: 1440,
    tras: 'Te voy a sacar una copla: la del forastero que ganó en La Matanza.',
  },
  'cazador-matanza': {
    equipo: [{ especie: 'c034-2', nivel: 36 }, { especie: 'c004-3', nivel: 36 }],
    premio: 1480,
    tras: 'Sube, sube. Arriba, en la vega, ya se oyen los tambores de la romería.',
  },
  'romera-tegueste': {
    equipo: [{ especie: 'c062-2', nivel: 36 }, { especie: 'c043-2', nivel: 36 }],
    premio: 1500,
    tras: 'Mi abuela habría ganado. ¡Pero no se lo digas, que se enfada!',
  },
  'tocador-tegueste': {
    equipo: [{ especie: 'c011-3', nivel: 36 }, { especie: 'c067-2', nivel: 37 }],
    premio: 1520,
    tras: 'Se me ha desafinado el timple de tanto combate. Ahora te toco una de victoria.',
  },
  'mago-tegueste': {
    equipo: [{ especie: 'c012-3', nivel: 37 }, { especie: 'c007-3', nivel: 37 }, { especie: 'c037-2', nivel: 38 }],
    premio: 1900,
    // El desprendimiento de la autopista (OBJETOS-CLAVE.md, #8): al vencerle, lo despejan sus criaturas.
    tras: '¡Eres de los nuestros! Mis criaturas ya están apartando las piedras de la autopista del sur. Baja a Santa Cruz: la guagua vuelve a salir.',
  },
  // Fase 3: Radazul, la primera parada de la guagua 111 al sur.
  'regatista-radazul': {
    equipo: [{ especie: 'c041-2', nivel: 36 }, { especie: 'c035-2', nivel: 37 }],
    premio: 1560,
    tras: 'En el mar abierto hay olas de verdad, no como en las piscinas. ¡Pero tú también las manejas!',
  },
  'pescadora-escollera': {
    equipo: [{ especie: 'c044-2', nivel: 37 }, { especie: 'c018-2', nivel: 37 }],
    premio: 1580,
    tras: 'Si bajas a bucear, ve despacio: las criaturas del fondo se asustan con nada.',
  },
  'buceador-radazul': {
    equipo: [{ especie: 'c051-2', nivel: 37 }, { especie: 'c052-2', nivel: 37 }],
    premio: 1580,
    tras: 'La instructora está al fondo, junto a la escollera. Es la que mejor bucea de toda la isla.',
  },
  'instructora-radazul': {
    equipo: [{ especie: 'c067-2', nivel: 37 }, { especie: 'c037-2', nivel: 38 }, { especie: 'c018-2', nivel: 38 }],
    premio: 1950,
    tras: 'Sabes tratar a las criaturas del fondo. La guagua sigue hacia el sur: en Abades, cuidado, que dicen que pasan cosas raras.',
  },
  // Abades, la segunda parada: la zona de misterio, tratada con respeto.
  'cofrade-abades-1': {
    equipo: [{ especie: 'c038-2', nivel: 37 }, { especie: 'c082', nivel: 37 }],
    premio: 1600,
    tras: 'Has luchado con respeto. Eso es lo que pedimos a quien entra aquí.',
  },
  'cofrade-abades-2': {
    equipo: [{ especie: 'c051-2', nivel: 37 }, { especie: 'c079', nivel: 38 }],
    premio: 1620,
    tras: 'Los pasos que se oyen… seguramente son de las cabras. Seguramente.',
  },
  'estudiosa-abades': {
    equipo: [{ especie: 'c062-2', nivel: 37 }, { especie: 'c038-2', nivel: 38 }],
    premio: 1620,
    tras: 'Apuntado: «Y llegó alguien que luchó junto a la iglesia, y no pasó nada raro». Bueno, casi nada.',
  },
  'pescador-abades': {
    equipo: [{ especie: 'c018-2', nivel: 37 }, { especie: 'c041-2', nivel: 38 }],
    premio: 1600,
    tras: 'Mejor vuelvo a casa antes de que se haga de noche. Por si acaso.',
  },
  'guardesa-abades': {
    equipo: [{ especie: 'c082', nivel: 38 }, { especie: 'c051-2', nivel: 38 }, { especie: 'c012-3', nivel: 39 }],
    premio: 2000,
    tras: 'Has venido con respeto. La guagua sigue hacia Buzanada, en el interior. Allí hay refugio.',
  },
  // Buzanada, la tercera parada.
  'agricultor-buzanada': {
    equipo: [{ especie: 'c034-2', nivel: 38 }, { especie: 'c007-3', nivel: 38 }],
    premio: 1640,
    tras: 'Te regalaría unos tomates, pero este año la cosecha ha sido corta.',
  },
  'cabrera-buzanada': {
    equipo: [{ especie: 'c043-2', nivel: 38 }, { especie: 'c009-3', nivel: 38 }],
    premio: 1640,
    tras: 'Vuelvo con las cabras, que si no se me escapan al barranco.',
  },
  'pastor-buzanada': {
    equipo: [{ especie: 'c062-2', nivel: 38 }, { especie: 'c044-2', nivel: 39 }, { especie: 'c013-3', nivel: 39 }],
    premio: 2050,
    tras: 'Bien luchado. Abajo, en Los Cristianos, sale el barco a la siguiente isla. Y arriba espera el Teide.',
  },
  // Fase 4: Los Cristianos, el puerto del sur.
  'surfista-cristianos': {
    equipo: [{ especie: 'c035-2', nivel: 38 }, { especie: 'c018-2', nivel: 39 }],
    premio: 1680,
    tras: 'Mañana vuelvo a por la revancha. Y pasado. Y al otro.',
  },
  'turista-cristianos': {
    equipo: [{ especie: 'c054-2', nivel: 38 }, { especie: 'c011-3', nivel: 39 }],
    premio: 1700,
    tras: 'Me llevo el mejor recuerdo del viaje: una derrota contra alguien de aquí.',
  },
  'pescadora-cristianos': {
    equipo: [{ especie: 'c051-2', nivel: 38 }, { especie: 'c052-2', nivel: 39 }],
    premio: 1680,
    tras: 'El barco a La Gomera no sale hasta que el capitán lo diga. Y el capitán es muy suyo.',
  },
  // Los Gigantes.
  'escaladora-gigantes': {
    equipo: [{ especie: 'c004-3', nivel: 39 }, { especie: 'c061-2', nivel: 39 }],
    premio: 1720,
    tras: 'Mañana subo por la pared norte. Hoy ya he tenido bastante con tu equipo.',
  },
  'pescador-gigantes': {
    equipo: [{ especie: 'c018-2', nivel: 39 }, { especie: 'c037-2', nivel: 39 }],
    premio: 1720,
    tras: 'Sube con cuidado. En Las Cañadas no hay ni una sombra donde descansar.',
  },
  'montanero-gigantes': {
    equipo: [{ especie: 'c032-2', nivel: 39 }, { especie: 'c034-2', nivel: 40 }],
    premio: 1760,
    tras: 'Estás preparado. Arriba verás la caldera y, al fondo, el Teide. No hay nada igual.',
  },
  // Las Cañadas del Teide: los últimos entrenadores de la isla.
  'geologa-canadas': {
    equipo: [{ especie: 'c062-2', nivel: 40 }, { especie: 'c082', nivel: 40 }],
    premio: 1800,
    tras: 'Apuntado: «criaturas de piedra, derrotadas por alguien de fuera». Para mi tesis.',
  },
  'astronomo-canadas': {
    equipo: [{ especie: 'c009-3', nivel: 40 }, { especie: 'c067-2', nivel: 40 }],
    premio: 1800,
    tras: 'Esta noche miraré las estrellas pensando en este combate.',
  },
  'guarda-canadas': {
    equipo: [{ especie: 'c013-3', nivel: 40 }, { especie: 'c012-3', nivel: 41 }],
    premio: 1900,
    tras: 'La puerta del Teide está al pie del volcán, sube por el camino. Pero no la vas a poder abrir: nadie puede.',
  },
  // El 2 contra 2 de Chinamada (ONLINE.md, O5; HISTORIA.md): dos de tu rama desentierran la reliquia de su pueblo
  // en las casas-cueva, desde que has visto el Sello. Te acompaña la vecina, de la máquina y con criaturas flojas
  // (cuando haya O5 en línea, podrá ser un amigo). Al vencer, la vecina te da la reliquia (guion-isla4.ts).
  'soldado-chinamada-1': {
    equipo: [],
    rama: { niveles: [44, 45] },
    premio: 3000,
    tras: '',
    pregunta: true,
    pareja: {
      entrenador: 'soldado-chinamada-2',
      nombres: ['La soldado', 'El soldado'],
      aliado: { nombre: 'La vecina de Chinamada', equipo: [{ especie: 'c004-3', nivel: 40 }, { especie: 'c017-2', nivel: 39 }] },
    },
    luego: 'vecina-chinamada',
    alVencer: ['¡Vale, vale! Nos vamos. Pero el jefe se va a enterar de esto.', '(Los dos soldados de {rama} huyen monte arriba y dejan el agujero abierto en la roca.)'],
  },
  'soldado-chinamada-2': { equipo: [], rama: { niveles: [44, 46] }, premio: 0, tras: '' },
};
