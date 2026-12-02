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
  'enfermera-puerto': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al Puerto de la Cruz. Antes del gimnasio de Agua, deja a tu equipo como nuevo.' }] } },
  ],
  'tendero-puerto': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Para el gimnasio, pociones: los de Agua aguantan mucho.' }] } },
  ],
  // El gimnasio de Agua: el vigilante y los jueces de cada regata (gimnasio-agua.ts).
  'vigilante-agua': [
    {
      sin: 'gimnasio4-vencido',
      dialogo: {
        lineas: [
          { quien: 'Vigilante', texto: '¡Bienvenido al gimnasio de Agua! Aquí, cada piscina se cruza en barquillo, en regata contra un aprendiz.' },
          { quien: 'Vigilante', texto: 'El barquillo va solo: tú llevas el rumbo con las flechas. Las rocas te paran en seco; las olas te empujan.' },
          { quien: 'Vigilante', texto: 'Si ganas, llegas a la roca del aprendiz y lucháis. Si pierdes, a intentarlo otra vez. A lo de Agua le hacen daño lo Eléctrico y las Plantas.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Vigilante', texto: '¡Campeón del Puerto! Las regatas ya no tienen secretos para ti.' }] } },
  ],
  'juez-agua-1': [
    {
      sin: 'vencido:aprendiz-agua-1',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'Esta es la piscina más tranquila: pocas rocas y alguna ola.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Flechas a los lados para el rumbo.' },
        efecto: { regata: 'tramo-1' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
  'juez-agua-2': [
    {
      sin: 'vencido:aprendiz-agua-2',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'En esta piscina hay boyas y remolinos: las boyas frenan y los remolinos te arrastran al centro.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Flechas a los lados para el rumbo.' },
        efecto: { regata: 'tramo-2' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
  'juez-agua-3': [
    {
      sin: 'vencido:aprendiz-agua-3',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'La última piscina: estrecha, con rocas, boyas y remolinos. El aprendiz no perdona.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Flechas a los lados para el rumbo.' },
        efecto: { regata: 'tramo-3' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
};
