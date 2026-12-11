// Diálogos de la isla 5, La Gomera (2026-12-09), por id de personaje (src/core/guion.ts). Los
// personajes sin diálogo aquí dicen su `frase` del mapa.

import type { Guion } from '../core/guion';

export const GUION_ISLA5: Guion = {
  'marinero-sansebastian': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a San Sebastián de La Gomera! Este barco va y viene de Los Cristianos.' }],
        pregunta: { quien: 'Marinero', texto: '¿Vuelves a Tenerife?' },
        efecto: { viaje: 4 },
        tras: [{ quien: 'Marinero', texto: '¡Levamos anclas!' }],
      },
    },
  ],
  'enfermera-sansebastian': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Gomera. Si subes al monte, vuelve a vernos: la niebla agota a las criaturas.' }] } },
  ],
  'tendero-sansebastian': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Lo que no encuentres aquí, en Agulo tampoco. Así que llévatelo ya.' }] } },
  ],
  'enfermera-agulo': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Agulo. Desde aquí se sube a Garajonay: deja a tu equipo como nuevo antes.' }] } },
  ],
  'tendero-agulo': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! En el monte hay más criaturas que en todo el valle. Llévate cubos.' }] } },
  ],
  'enfermera-chipude': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Chipude. Después del malpaís de los Roques, todos llegan aquí con las criaturas agotadas.' }] } },
  ],
  'tendero-chipude': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Aquí arriba todo llega en guagua y tarda, pero llega. ¿Qué te pongo?' }] } },
  ],
  // Tu segundo amigo, en el Alto de Garajonay (HISTORIA.md): se perdió en la niebla y os habéis
  // encontrado siguiendo los silbidos. Su rama le pide que se una a ellos; duda y se queda.
  'amigo2-garajonay': [
    {
      sin: 'silbo-garajonay',
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: '¡Fiu-fiuuu! ¡Eras tú! Llevo una hora silbando por si alguien me oía. Con esta niebla no se ve ni el suelo.' },
          { quien: '{amigo2}', texto: 'Tengo que contarte algo. En San Sebastián se me acercaron unos soldados de {rama}.' },
          { quien: '{amigo2}', texto: 'Me dijeron que con ellos sería más fuerte, que mi inicial de {inicialAmigo2} y yo llegaríamos a la Liga antes que nadie.' },
          { quien: '{amigo2}', texto: 'Subí al monte para pensarlo, y me perdí. Y mientras silbaba, solo pensaba en que alguien me encontrara.' },
          { quien: '{amigo2}', texto: 'Y has venido tú. Ellos no habrían subido a buscarme. Ya lo tengo claro: me quedo con vosotros.' },
        ],
        efecto: { condicion: 'silbo-garajonay' },
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: 'Mira: la niebla se ha abierto hacia el sur, por donde se baja al Roque de Agando. Por ahí se llega al gimnasio de Chipude.' },
        ],
      },
    },
  ],
};
