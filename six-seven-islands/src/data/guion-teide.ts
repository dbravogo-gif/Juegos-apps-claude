// La historia del Teide (TEIDE-Y-LIGA.md, «La historia»): PROPUESTA de Claude (2026-12-14), hasta que
// el autor la cierre con ChatGPT (HISTORIA-DUDAS.md, dudas 7 y 12). Todo lo que se dice del Teide está
// aquí, para cambiarlo en un solo sitio. Va dentro del guion de Tenerife (la isla 4).

import type { Guion } from '../core/guion';
import type { DefEntrenador } from './entrenadores-isla1';

export const GUION_TEIDE: Guion = {
  // La puerta del Sello: Chano se descubre y lucha con su comandante, tú con tu segundo amigo.
  'chano-sello': [
    {
      sin: 'listo:chano-sello',
      dialogo: {
        lineas: [
          { quien: 'Chano', texto: '¡Por fin! Sabía que llegarías hasta aquí. Siempre lo supe, desde Corralejo.' },
          { quien: 'Chano', texto: 'Seis pintaderas en tu bolsa y la puerta del Sello delante. Gracias por juntarlas todas.' },
          { texto: 'Chano levanta la mano. Detrás de él aparece el comandante de {rama}, con sus soldados.' },
          { quien: 'Chano', texto: 'Sí: la rama que te ha seguido de isla en isla es mía. Hace cincuenta años yo también fui elegido… y me echaron.' },
          { quien: 'Chano', texto: 'Dentro del Teide duerme Magecora, la leyenda del fuego. Con el Sello la ataré a mí, y mi pueblo volverá a mandar sobre los otros cinco.' },
          { quien: '{amigo2}', texto: '¡Ni lo sueñes! Si quieres las pintaderas, tendrás que ganarnos a los dos.' },
        ],
        pregunta: { quien: 'Chano', texto: '¿Os atrevéis los dos conmigo? Si antes queréis curaros, el refugio está ahí abajo.' },
        siPorDefecto: true,
        efecto: { condicion: 'listo:chano-sello' },
        tras: [{ quien: 'Chano', texto: '¡Muy bien! Os enseñaré lo que es el fuego de verdad.' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Chano', texto: '¡Vamos, elegido! ¿A qué esperas?' }] } },
  ],
  'comandante-sello': [{ dialogo: { lineas: [{ quien: 'Comandante', texto: 'Lo que diga el jefe.' }] } }],
  'amigo2-sello': [
    {
      con: 'sello-abierto',
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: '¡Se ha metido dentro del Teide! Y la puerta se ha quedado abierta.' },
          { quien: '{amigo2}', texto: 'Ve tú delante: yo te sigo y te guardo la espalda. ¡Corre, que se escapa!' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: '{amigo2}', texto: 'Chano… ¿Ha sido él todo el tiempo? No me lo puedo creer.' }] } },
  ],
  'amigo2-vestibulo': [
    {
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: '¿Ves esos anillos de luz en el suelo? Son bocas del Sello: pisas una y sales por la otra del mismo color.' },
          { quien: '{amigo2}', texto: 'Más adentro habrá muchas. Fíjate bien en los colores, que alguna no lleva a ninguna parte.' },
          { quien: '{amigo2}', texto: 'Yo me quedo aquí, guardando la salida. ¡Que no se te escape Chano!' },
        ],
      },
    },
  ],
  'guardiana-lago': [
    {
      sin: 'liga-vencida',
      dialogo: {
        lineas: [
          { quien: 'Guardiana', texto: 'Has llegado por las bocas. Hacía cincuenta años que nadie llegaba hasta mi lago.' },
          { quien: 'Guardiana', texto: 'Entonces pasaron seis elegidos. Al volver, solo salieron cinco: el sexto se quedó dentro, gritando, y luego se fue.' },
          { quien: 'Guardiana', texto: 'Al norte duerme Hieltitan, en la Cueva del Hielo. No despertará hasta que el Sello se renueve en lo alto de la torre.' },
          { quien: 'Guardiana', texto: 'Arriba está la cámara de Magecora. Si ese hombre la despierta solo, no la podrá atar. Date prisa.' },
        ],
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: 'Guardiana', texto: 'El Sello se ha renovado: lo he sentido en el agua. El muro de hielo se ha deshecho.' },
          { quien: 'Guardiana', texto: 'Hieltitan te espera en su cueva. Ve con respeto: es tan vieja como estas islas.' },
        ],
      },
    },
  ],
  'chano-camara': [
    {
      dialogo: {
        lineas: [
          { quien: 'Chano', texto: '¡Ábrete! ¡Tengo las seis pintaderas! ¡Ábrete de una vez!' },
          { texto: 'El corazón de lava late como un tambor, pero no se abre.' },
          { quien: 'Chano', texto: '¿Qué le falta…? Las leyendas. El Sello solo se completa con las leyendas despiertas…' },
          { quien: 'Chano', texto: '¡Tú! Esto no se ha acabado. Arriba, en la torre de la cumbre, terminaré lo que empecé.' },
          { texto: 'Chano golpea el suelo con su bastón. La costra del túnel de arriba se rompe y él escapa hacia la estación del teleférico.' },
        ],
        efecto: { condicion: 'chano-huye' },
      },
    },
  ],
  'enfermera-teide': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Esta estación lleva años cerrada, pero el refugio de los operarios sigue en pie. Descansa, que arriba hace frío.' }] } },
  ],
  'tendero-teide': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: 'Los operarios dejaron provisiones para todo un invierno. Llévate lo que necesites para la cumbre.' }] } },
  ],
  'operario-teleferico': [
    // Tras la huida de Chano, la cabina vuelve: sube a la cumbre (guion-liga.ts).
    {
      con: 'chano-huye',
      dialogo: {
        lineas: [
          { quien: 'Operario', texto: 'La cabina acaba de volver. Ese señor ha subido a la cumbre: decía que lo esperaban en la torre de la Liga.' },
        ],
        pregunta: { quien: 'Operario', texto: '¿Subes a la cumbre?' },
        siPorDefecto: true,
        efecto: { guagua: 'cumbre' },
        tras: [{ quien: 'Operario', texto: 'Agárrate fuerte, que arriba sopla el viento.' }],
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: 'Operario', texto: 'Un señor con mucha prisa ha subido en la cabina hace un momento. Decía que lo esperaban en la torre.' },
          { quien: 'Operario', texto: 'La cabina todavía no ha bajado. En cuanto llegue, te subo yo mismo.' },
        ],
      },
    },
  ],
  'leyenda-hieltitan': [
    {
      dialogo: {
        lineas: [
          { texto: 'Donde estaba el hielo queda una gruta que gotea. Dentro, una criatura enorme se sacude la escarcha y abre los ojos.' },
          { texto: 'Hieltitan mira el vapor que sube y luego te mira a ti, como si te hubiera estado esperando cincuenta años.' },
        ],
        pregunta: { texto: '¿Te acercas?' },
        siPorDefecto: true,
        efecto: { leyenda: 'leyenda-hieltitan' },
      },
    },
  ],
};

/** Los soldados del corazón del Teide, Chano y su comandante (niveles en TEIDE-Y-LIGA.md). */
export const ENTRENADORES_TEIDE: Readonly<Record<string, DefEntrenador>> = {
  // Chano, en la puerta del Sello: dos contra dos, con su comandante; tú, con tu segundo amigo.
  'chano-sello': {
    equipo: [{ especie: 'c013-3', nivel: 57 }, { especie: 'c083', nivel: 58 }, { especie: 'c078', nivel: 59 }],
    premio: 6000,
    tras: '',
    condicion: 'sello-abierto',
    pregunta: true,
    pareja: { entrenador: 'comandante-sello', nombres: ['Chano', 'El comandante'], nivelAliado: 58, extraAliado: [{ especie: 'c012-3', nivel: 57 }] },
    luego: 'amigo2-sello',
    alVencer: [
      'No… ¡No puede ser! ¿Dos críos?',
      'Da igual. Las pintaderas ya han hecho su trabajo.',
      '(Las seis pintaderas brillan a la vez. La puerta del Sello cruje y se abre hacia dentro, y Chano corre al interior del Teide.)',
    ],
  },
  'comandante-sello': { equipo: [{ especie: 'c048-2', nivel: 56 }, { especie: 'c071', nivel: 57 }], premio: 0, tras: '' },
  'soldado-galerias-1': { equipo: [], rama: { niveles: [54, 55] }, premio: 1500, tras: 'Las bocas te marean, ¿eh? A mí también.' },
  'soldado-galerias-2': {
    equipo: [],
    rama: { niveles: [55, 56] },
    premio: 1500,
    tras: 'Ya está encendida la boca blanca. Total, el jefe ya está arriba.',
    alVencer: ['¡Bah! Pasa, pasa.', '(La boca blanca se enciende con un zumbido.)'],
  },
  'soldado-galerias-3': { equipo: [], rama: { niveles: [55, 56, 56] }, premio: 1600, tras: 'Más arriba está el lago. Y la vieja que lo guarda.' },
  'soldado-lago': { equipo: [], rama: { niveles: [56, 57] }, premio: 1600, tras: 'Nunca me ha gustado este lago. El agua brilla sola.' },
  'soldado-camara-1': { equipo: [], rama: { niveles: [56, 57] }, premio: 1700, tras: 'El jefe lleva un rato gritando a esa roca. No sé si es buena señal.' },
  'soldado-camara-2': { equipo: [], rama: { niveles: [56, 57, 57] }, premio: 1700, tras: 'Si Magecora despierta, yo me voy corriendo. Que conste.' },
};
