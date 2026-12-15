// La cumbre del Teide y la Liga (TEIDE-Y-LIGA.md): el teleférico, la torre, sus guardianes y el campeón.
// La historia es PROPUESTA de Claude (2026-12-14), como la del Teide (guion-teide.ts), hasta que el autor la
// cierre. Va dentro del guion de Tenerife (la isla 4).

import type { Guion } from '../core/guion';
import type { DefEntrenador } from './entrenadores-isla1';
import { INSCRIPCION_QUETZAON } from './glifos';

export const GUION_LIGA: Guion = {
  // El teleférico: abajo, en Las Cañadas, la cabina está arriba hasta que Chano sube por dentro del Teide.
  'operario-canadas': [
    {
      con: 'chano-huye',
      dialogo: {
        lineas: [{ quien: 'Operario', texto: 'La cabina vuelve a funcionar. Arriba está la cumbre, con la torre de la Liga.' }],
        pregunta: { quien: 'Operario', texto: '¿Subes a la cumbre?' },
        siPorDefecto: true,
        efecto: { guagua: 'cumbre' },
        tras: [{ quien: 'Operario', texto: 'Agárrate fuerte, que arriba sopla el viento.' }],
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: 'Operario', texto: 'La cabina está arriba: alguien la subió desde la estación vieja, la de dentro de la montaña.' },
          { quien: 'Operario', texto: 'Hasta que alguien la baje, no puedo subirte. Lo siento.' },
        ],
      },
    },
  ],
  'operario-cumbre': [
    {
      sin: 'liga-vencida',
      dialogo: {
        lineas: [
          { quien: 'Operario', texto: 'Ese señor que subió antes que tú fue derecho a la torre de la Liga.' },
          { quien: 'Operario', texto: 'Los guardianes no lo dejaron pasar del vestíbulo: nadie sube sin ganar a nadie.' },
        ],
        pregunta: { quien: 'Operario', texto: '¿Bajas a Las Cañadas?' },
        efecto: { guagua: 'canadas-teleferico' },
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Operario', texto: 'Desde que ganaste la Liga, sube gente todos los días a ver la torre.' }],
        pregunta: { quien: 'Operario', texto: '¿Bajas a Las Cañadas?' },
        efecto: { guagua: 'canadas-teleferico' },
      },
    },
  ],
  // El vestíbulo de la Liga.
  'recepcionista-liga': [
    {
      sin: 'liga-vencida',
      dialogo: {
        lineas: [
          { quien: 'Recepcionista', texto: '¡Te damos la bienvenida a la Liga de las islas! Arriba esperan siete guardianes, uno por piso y cada uno con dos tipos, y el campeón en la cima.' },
          { quien: 'Recepcionista', texto: 'Cada guardián cierra su escalera con una reja que solo se abre al vencerle. Puedes bajar a curarte cuando quieras.' },
          { quien: 'Recepcionista', texto: 'Y no le hagas caso a ese señor de ahí: quiso subir sin ganar a nadie.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Recepcionista', texto: 'Tu nombre ya está grabado en la piedra de la cima, junto a los de los elegidos de antes.' }] } },
  ],
  'enfermera-liga': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Aquí curamos a todas las criaturas que suben a la torre. Descansa antes de cada piso.' }] } },
  ],
  'tendero-liga': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: 'Lo mismo que abajo, pero a la puerta de los guardianes. Cúrate bien antes de cada piso.' }] } },
  ],
  'chano-liga': [
    {
      dialogo: {
        lineas: [
          { quien: 'Chano', texto: '¿Tú otra vez? Estos guardianes no me dejan subir: dicen que no he ganado a nadie.' },
          { quien: 'Chano', texto: 'Sube tú, si puedes. Cuando el Sello se renueve en lo alto… ya veremos de quién es Magecora.' },
        ],
      },
    },
  ],
  // El campeón es tu amigo, que llegó antes (TEIDE-Y-LIGA.md).
  'amigo-liga': [
    {
      dialogo: {
        lineas: [
          { quien: '{amigo}', texto: '¡{nombre}! Sabía que llegarías hasta aquí. Llevo semanas en la cima, esperándote.' },
          { quien: '{amigo}', texto: 'Desde Lanzarote, siempre un paso detrás de ti… pero aquí arriba el campeón soy yo.' },
          { quien: '{amigo}', texto: 'Ganar esto renueva el pacto de los seis pueblos. ¡Así que no me pidas que me deje! ¡Vamos!' },
        ],
      },
    },
  ],
  'guardiana-cima': [
    {
      dialogo: {
        lineas: [
          { quien: 'Guardiana', texto: 'Hacía cincuenta años que nadie renovaba el pacto. Las leyendas que faltaban han despertado.' },
          { quien: 'Guardiana', texto: 'Junto a la estación vieja del teleférico se abre una sima con cinco estelas de los antiguos. Quien las despierte en su orden verá bajar a Quetzaón.' },
          { quien: 'Guardiana', texto: 'Y Hieltitan respira detrás del permafrost de la Cueva del Hielo, más allá del lago. Ese hielo no lo abre ningún pico: solo el fuego de una criatura.' },
          { quien: 'Guardiana', texto: 'Tu nombre queda grabado en la piedra de la cima, junto al de los elegidos de antes.' },
        ],
        pregunta: { quien: 'Guardiana', texto: '¿Quieres que te baje a la estación del teleférico?' },
        efecto: { guagua: 'cumbre' },
      },
    },
  ],
  // Tras la Liga, en la cumbre.
  'chano-cumbre': [
    {
      dialogo: {
        lineas: [
          { quien: 'Chano', texto: 'El Sello se ha renovado y yo… ya no siento nada. Ni la rabia.' },
          { quien: 'Chano', texto: 'Hace cincuenta años me echaron por querer mandar sobre los demás. Tenían razón.' },
          { quien: 'Chano', texto: 'Tú has subido hasta aquí sin querer mandar sobre nadie. Me quedaré un tiempo mirando las islas. Gracias, elegido.' },
        ],
      },
    },
  ],
  // La inscripción de la sima: el acertijo de los glifos (data/glifos.ts).
  'inscripcion-sima': [{ dialogo: { lineas: INSCRIPCION_QUETZAON.map((texto) => ({ texto })) } }],
  'leyenda-quetzaon': [
    {
      dialogo: {
        lineas: [
          { texto: 'Una sombra enorme tapa la luz de la sima. Quetzaón, mitad ave y mitad serpiente, se posa en medio del corro.' },
          { texto: 'Sus plumas brillan con los colores de las seis pintaderas.' },
        ],
        pregunta: { texto: '¿Te acercas?' },
        siPorDefecto: true,
        efecto: { leyenda: 'leyenda-quetzaon' },
      },
    },
  ],
};

/** Los aspirantes de la estación vieja, los siete guardianes (dos tipos cada uno, seis criaturas finales) y el campeón. */
export const ENTRENADORES_LIGA: Readonly<Record<string, DefEntrenador>> = {
  'aspirante-cumbre-1': {
    equipo: [{ especie: 'c004-3', nivel: 56 }, { especie: 'c083', nivel: 57 }, { especie: 'c015-3', nivel: 57 }],
    premio: 2400,
    tras: 'Cuarta vez que me ganan antes de entrar. A lo mejor el problema no son los guardianes…',
  },
  'aspirante-cumbre-2': {
    equipo: [{ especie: 'c009-3', nivel: 56 }, { especie: 'c071', nivel: 57 }],
    premio: 2200,
    tras: 'El calor del volcán no me ha curtido tanto como creía.',
  },
  // Infernal y Roca.
  'guardiana-volcan': {
    equipo: [{ especie: 'c062-2', nivel: 57 }, { especie: 'c061-2', nivel: 57 }, { especie: 'c012-3', nivel: 57 }, { especie: 'c083', nivel: 58 }, { especie: 'c048-2', nivel: 58 }, { especie: 'c013-3', nivel: 58 }],
    premio: 8000,
    tras: 'Sube, que arriba truena. El guardián de la tormenta te espera.',
    alVencer: ['¡Me has apagado el volcán!', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Agua y Eléctrico.
  'guardian-tormenta': {
    equipo: [{ especie: 'c059-2', nivel: 58 }, { especie: 'c057-2', nivel: 58 }, { especie: 'c067-2', nivel: 58 }, { especie: 'c020-3', nivel: 58 }, { especie: 'c042-2', nivel: 59 }, { especie: 'c041-2', nivel: 59 }],
    premio: 8500,
    tras: 'Más arriba huele a bosque mojado. Mira bien dónde pisas.',
    alVencer: ['¡Me has dejado sin tormenta! Ni una nube en el cielo.', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Planta y Veneno.
  'guardiana-laurisilva': {
    equipo: [{ especie: 'c052-2', nivel: 58 }, { especie: 'c053-2', nivel: 58 }, { especie: 'c050-2', nivel: 58 }, { especie: 'c005-3', nivel: 59 }, { especie: 'c007-3', nivel: 59 }, { especie: 'c019-3', nivel: 59 }],
    premio: 9000,
    tras: 'Sube a las nubes, que allí arriba hace frío de verdad.',
    alVencer: ['El bosque te deja pasar. Pocos salen de él sin un rasguño.', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Aire y Hielo.
  'guardian-nubes': {
    equipo: [{ especie: 'c035-2', nivel: 59 }, { especie: 'c058-2', nivel: 59 }, { especie: 'c004-3', nivel: 59 }, { especie: 'c018-3', nivel: 60 }, { especie: 'c017-3', nivel: 60 }, { especie: 'c009-3', nivel: 60 }],
    premio: 9500,
    tras: 'Más arriba, la piedra es más vieja que las nubes. Ve con respeto.',
    alVencer: ['Has volado más alto que mis criaturas. No me lo esperaba.', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Espectral y Tierra.
  'guardiana-antiguos': {
    equipo: [{ especie: 'c037-2', nivel: 60 }, { especie: 'c046-2', nivel: 60 }, { especie: 'c014-3', nivel: 60 }, { especie: 'c065-2', nivel: 60 }, { especie: 'c010-3', nivel: 60 }, { especie: 'c080', nivel: 60 }],
    premio: 10000,
    tras: 'Lee las piedras antes de subir. Y arriba, en el terrero, agárrate fuerte.',
    alVencer: ['Los antiguos te dan paso. Hacía mucho que no lo hacían.', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Acero y Lucha.
  'guardian-terrero': {
    equipo: [{ especie: 'c033-2', nivel: 60 }, { especie: 'c077', nivel: 60 }, { especie: 'c056-2', nivel: 61 }, { especie: 'c063-2', nivel: 61 }, { especie: 'c068-2', nivel: 61 }, { especie: 'c025-3', nivel: 61 }],
    premio: 10500,
    tras: 'Te has ganado subir. Arriba, las estrellas; y después, la cima.',
    alVencer: ['¡Me has tumbado en mi propio terrero! Eso es lucha de la buena.', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // Mental y Oscuridad.
  'guardian-estrellas': {
    equipo: [{ especie: 'c047-2', nivel: 61 }, { especie: 'c082', nivel: 61 }, { especie: 'c049-2', nivel: 61 }, { especie: 'c015-3', nivel: 62 }, { especie: 'c051-2', nivel: 62 }, { especie: 'c006-3', nivel: 62 }],
    premio: 11000,
    tras: 'Las estrellas se equivocaron contigo. Arriba te espera el campeón.',
    alVencer: ['Las estrellas no me avisaron de esto…', '(La reja de la escalera se abre con un chirrido.)'],
  },
  // El campeón: tu amigo, con su inicial a 64 y cinco más de tipos variados (HISTORIA.md: la inicial, la del pueblo al
  // que ataca el tuyo). Lleva el Koloi ya evolucionado, el que sacó en el muelle de Lanzarote (amigo-muelle).
  'amigo-liga': {
    equipo: [],
    rival: { nivel: 64, extra: [{ especie: 'c078', nivel: 62 }, { especie: 'c011-3', nivel: 62 }, { especie: 'c090', nivel: 63 }, { especie: 'c043-2', nivel: 63 }, { especie: 'cx1-3', nivel: 63 }] },
    premio: 15000,
    tras: '¡Campeón! Me alegro, de verdad. Pero la ventana del barco sigue siendo mía.',
    condicion: 'liga-vencida',
    alVencer: [
      '¡No me lo puedo creer! Desde Lanzarote corriendo detrás de ti… y al final, el campeón eres tú.',
      'Me alegro. De verdad.',
      '(Las seis pintaderas salen de tu bolsa y giran en el aire, cada una con el color de su pueblo.)',
      '(En lo alto de la torre, el Sello se renueva con un estruendo suave. Lejos, en el Teide, algo despierta.)',
    ],
  },
};
