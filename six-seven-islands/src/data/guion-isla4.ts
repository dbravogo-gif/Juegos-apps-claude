// Diálogos de la isla 4, Tenerife (2026-11-30), por id de personaje (src/core/guion.ts). Los
// personajes sin diálogo aquí dicen su `frase` del mapa.

import type { Guion } from '../core/guion';

export const GUION_ISLA4: Guion = {
  'marinero-santacruz': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a Santa Cruz de Tenerife! Este barco va y viene de Agaete.' }],
        pregunta: { quien: 'Marinero', texto: '¿Vuelves a Gran Canaria?' },
        efecto: { viaje: 3 },
        tras: [{ quien: 'Marinero', texto: '¡Levamos anclas!' }],
      },
    },
  ],
  'enfermera-santacruz': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al refugio de Santa Cruz. Desde aquí se ve el Teide los días claros.' }] } },
  ],
  'tendero-santacruz': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Si vas para el monte, llévate pociones: en Anaga la niebla cansa.' }] } },
  ],
  'enfermera-laguna': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Laguna. Antes de subir a Anaga, deja a tu equipo como nuevo.' }] } },
  ],
  'tendero-laguna': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Los estudiantes me lo compran todo antes de los exámenes. Aún queda algo.' }] } },
  ],
};
