// Las escenas de revelación de Tenerife (core/drama.ts; autor, 2026-12-14: «especiales, épicos, y
// mejor si conseguimos dar algo de drama o incertidumbre al momento antes de ver lo que hay»). Cada
// legendaria, distinta: Quetzaón, el temblor de la cumbre; Hieltitan, las runas de hielo (después); la
// Liga, cada piso a media luz hasta que su guardián te ve, y la cima, a oscuras, con el campeón de
// espaldas: al acercarte se encienden los focos uno a uno y se da la vuelta (autor: «Sorpresa»).

import type { DefEscena, Encuadre, PasoEscena, Penumbra } from '../core/drama';
import { vista } from '../core/drama';

/** Los guardianes de la Liga: su piso, dónde están, su rótulo y el sonido con el que se encienden las luces. */
const PISOS: readonly { sala: string; guardian: string; x: number; titulo: string; tipos: string; sonido: string }[] = [
  { sala: 'liga-volcan', guardian: 'guardiana-volcan', x: 6, titulo: 'Guardiana del volcán', tipos: 'Infernal · Roca', sonido: 'retumbo' },
  { sala: 'liga-tormenta', guardian: 'guardian-tormenta', x: 7, titulo: 'Guardián de la tormenta', tipos: 'Eléctrico · Agua', sonido: 'rayo' },
  { sala: 'liga-laurisilva', guardian: 'guardiana-laurisilva', x: 6, titulo: 'Guardiana de la laurisilva', tipos: 'Planta · Veneno', sonido: 'susurro' },
  { sala: 'liga-nubes', guardian: 'guardian-nubes', x: 7, titulo: 'Guardián de las nubes', tipos: 'Aire · Hielo', sonido: 'ventolera' },
  { sala: 'liga-antiguos', guardian: 'guardiana-antiguos', x: 6, titulo: 'Guardiana de los antiguos', tipos: 'Espectral · Tierra', sonido: 'susurro' },
  { sala: 'liga-terrero', guardian: 'guardian-terrero', x: 7, titulo: 'Guardián del terrero', tipos: 'Lucha · Acero', sonido: 'redoble' },
  { sala: 'liga-estrellas', guardian: 'guardian-estrellas', x: 7, titulo: 'Guardián de las estrellas', tipos: 'Mental · Oscuridad', sonido: 'campana' },
];

/**
 * Un piso de la Liga: entras a media luz, con el guardián al fondo bajo un foco. Al dar el primer paso
 * hacia él se encienden las luces de golpe, con el sonido de su piso, y sale su rótulo; luego te ve y
 * viene a retarte, como siempre.
 */
function piso(p: (typeof PISOS)[number]): DefEscena {
  const pasos: PasoEscena[] = [
    { tipo: 'sonido', nombre: 'foco', tras: 0.35 },
    { tipo: 'sonido', nombre: 'foco', tras: 0.35 },
    { tipo: 'sonido', nombre: p.sonido },
    { tipo: 'luz', nivel: 0, segundos: 0.5, tras: 0.5 },
    { tipo: 'rotulo', titulo: p.titulo, subtitulo: p.tipos, segundos: 2.2, tras: 2.0 },
  ];
  return { id: p.sala, zona: p.sala, x: [0, 20], y: [1, 6], pasos };
}

/**
 * La cima: a oscuras, con alguien de espaldas al fondo. Al avanzar por la alfombra, los focos se
 * encienden por parejas, de la escalera al fondo; el último, sobre él. Se da la vuelta y es tu amigo.
 */
const CIMA: DefEscena = {
  id: 'liga-cima',
  zona: 'liga-cima',
  x: [0, 20],
  y: [1, 6],
  antes: [{ personaje: 'amigo-liga', mira: 'n' }],
  pasos: [
    { tipo: 'esperar', segundos: 0.6 },
    { tipo: 'sonido', nombre: 'foco' },
    { tipo: 'foco', x: 2, y: 6 },
    { tipo: 'foco', x: 12, y: 6, tras: 0.9 },
    { tipo: 'sonido', nombre: 'foco' },
    { tipo: 'foco', x: 2, y: 3 },
    { tipo: 'foco', x: 12, y: 3, tras: 0.9 },
    { tipo: 'sonido', nombre: 'foco' },
    { tipo: 'foco', x: 1, y: 1 },
    { tipo: 'foco', x: 13, y: 1, tras: 1.1 },
    { tipo: 'sonido', nombre: 'focoGrande' },
    { tipo: 'foco', x: 7, y: 2 },
    { tipo: 'camara', personaje: 'amigo-liga', distancia: 11, elevacion: 30, tras: 1.4 },
    { tipo: 'girar', personaje: 'amigo-liga', mira: 's', tras: 0.9 },
    { tipo: 'sonido', nombre: 'campeon' },
    { tipo: 'rotulo', titulo: '{amigo}', subtitulo: 'Campeón de la Liga', segundos: 2.8, tras: 2.6 },
    { tipo: 'camara' },
  ],
  luego: { hablar: 'amigo-liga' },
};

/**
 * Quetzaón (autor: «otra, el temblor»): tras ganar la Liga, al acercarte al borde del cráter la
 * montaña empieza a temblar; una sombra tapa el sol y, con un temblor enorme, baja del cielo y se posa.
 */
const QUETZAON: DefEscena = {
  id: 'quetzaon',
  zona: 'cumbre',
  x: [15, 22],
  y: [3, 7],
  con: 'liga-vencida',
  pasos: [
    { tipo: 'temblor', fuerza: 0.05, segundos: 2.2 },
    { tipo: 'sonido', nombre: 'terremoto', tras: 1.6 },
    { tipo: 'luz', nivel: 0.45, segundos: 1.6 },
    { tipo: 'sonido', nombre: 'ventolera', tras: 1.0 },
    { tipo: 'camara', personaje: 'leyenda-quetzaon', distancia: 17, elevacion: 34, tras: 1.2 },
    { tipo: 'temblor', fuerza: 0.12, segundos: 2.6 },
    { tipo: 'aparecer', personaje: 'leyenda-quetzaon', como: 'bajar', segundos: 2.2 },
    { tipo: 'sonido', nombre: 'rugido', tras: 2.2 },
    { tipo: 'temblor', fuerza: 0.35, segundos: 1.0 },
    { tipo: 'sonido', nombre: 'terremoto' },
    { tipo: 'luz', nivel: 0, segundos: 0.6, tras: 0.7 },
    { tipo: 'rotulo', titulo: 'Quetzaón', subtitulo: 'Ancestral · Aire', segundos: 2.8, tras: 2.6 },
    { tipo: 'camara' },
  ],
  luego: { hablar: 'leyenda-quetzaon' },
};

export const ESCENAS_TENERIFE: readonly DefEscena[] = [...PISOS.map(piso), CIMA, QUETZAON];

/** Cada piso, a media luz hasta que se encienden las luces; la cima, casi a oscuras. */
export const PENUMBRAS_TENERIFE: readonly Penumbra[] = [
  ...PISOS.map((p) => ({ sala: p.sala, nivel: 0.72, hasta: vista(p.sala), focos: [{ x: p.x, y: 3 }] })),
  { sala: 'liga-cima', nivel: 0.93, hasta: vista('liga-cima') },
];

/** Los guardianes de cada piso (para las pruebas). */
export const GUARDIANES_DE_PISO: Readonly<Record<string, string>> = Object.fromEntries(PISOS.map((p) => [p.sala, p.guardian]));

/** Ante la torre de la Liga, la cámara se aleja y sube la vista para que quepa entera. */
export const ENCUADRES_TENERIFE: readonly Encuadre[] = [{ zona: 'cumbre', x: [6, 19], y: [9, 17], distancia: 36, elevacion: 30, subir: 5, adelantar: -3 }];
