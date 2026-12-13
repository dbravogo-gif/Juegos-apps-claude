// Diálogos de la isla 6, La Palma (2026-12-13), por id de personaje (src/core/guion.ts). Los personajes sin
// diálogo aquí dicen su `frase` del mapa.

import type { Guion } from '../core/guion';

export const GUION_ISLA6: Guion = {
  // El barco: a cualquier isla que ya hayas abierto (Valle Gran Rey incluida).
  'marinero-santacruzpalma': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a Santa Cruz de La Palma! Este barco te lleva a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'enfermera-santacruzpalma': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Palma, la isla bonita. Si subes a Los Tilos, vuelve a vernos: el bosque cansa a las criaturas.' }] } },
  ],
  'tendero-santacruzpalma': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Lo que no encuentres aquí, en Garafía tampoco. Así que llévatelo ya.' }] } },
  ],
  'enfermera-tilos': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al centro de visitantes de Los Tilos. Descansa: queda mucho bosque hasta Garafía.' }] } },
  ],
  'enfermera-garafia': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Garafía. Después de Los Tilos, todo el mundo llega aquí con las criaturas dormidas.' }] } },
  ],
  'tendero-garafia': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Aquí arriba todo llega en guagua y tarda, pero llega. ¿Qué te pongo?' }] } },
  ],
};
