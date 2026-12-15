// Las escenas de revelación de Tenerife (core/drama.ts; autor, 2026-12-14: «especiales, épicos, y
// mejor si conseguimos dar algo de drama o incertidumbre al momento antes de ver lo que hay»). Cada
// legendaria, distinta: Quetzaón, los glifos de la sima; Hieltitan, las runas de hielo (después); la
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
 * hacia él se encienden las luces de golpe, con el sonido de su piso, y sale su rótulo. Luego espera a que
 * le hables (autor, 2026-12-15: los de la Liga no vienen hacia ti).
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
 * encienden por parejas, de la escalera al fondo; el último, sobre él. Se da la vuelta y es tu amigo, que
 * espera a que te acerques a hablarle.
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
};

/**
 * Quetzaón (autor, 2026-12-14: «que sean los jeroglíficos, pega más»): tras ganar la Liga, las cinco
 * estelas de la sima, junto a la estación vieja, responden (data/glifos.ts; autor, 2026-12-15: allí y no en
 * el cráter). Al encender la última en su orden, arden todas a la vez, se apaga la luz, se levanta el
 * viento y la que vuela baja por el hueco de la sima al centro del corro.
 */
const QUETZAON: DefEscena = {
  id: 'quetzaon',
  zona: 'teide-glifos',
  x: [1, 13],
  y: [1, 10],
  con: 'glifos:quetzaon',
  pasos: [
    { tipo: 'glifos', puzle: 'quetzaon' },
    { tipo: 'sonido', nombre: 'brilloLargo', tras: 0.9 },
    { tipo: 'luz', nivel: 0.5, segundos: 1.6 },
    { tipo: 'sonido', nombre: 'ventolera', tras: 1.2 },
    { tipo: 'camara', personaje: 'leyenda-quetzaon', distancia: 13, elevacion: 50, tras: 1.0 },
    { tipo: 'temblor', fuerza: 0.06, segundos: 2.4 },
    { tipo: 'aparecer', personaje: 'leyenda-quetzaon', como: 'bajar', segundos: 2.2 },
    { tipo: 'sonido', nombre: 'ventolera', tras: 2.2 },
    { tipo: 'sonido', nombre: 'rugido' },
    { tipo: 'temblor', fuerza: 0.25, segundos: 0.9 },
    { tipo: 'luz', nivel: 0, segundos: 0.6, tras: 0.7 },
    { tipo: 'rotulo', titulo: 'Quetzaón', subtitulo: 'Ancestral · Aire', segundos: 2.8, tras: 2.6 },
    { tipo: 'camara' },
  ],
  luego: { hablar: 'leyenda-quetzaon' },
};

/**
 * Hieltitan (autor, 2026-12-14: quemar el permafrost con una criatura de fuego): al decir que sí, la
 * llamarada; el hielo cruje, se calienta y se deshace en vapor, y detrás, en la gruta, algo enorme se
 * despereza.
 */
const HIELTITAN: DefEscena = {
  id: 'hieltitan',
  zona: 'teide-hielo',
  x: [1, 13],
  y: [3, 11],
  con: 'fundido:hieltitan',
  pasos: [
    { tipo: 'sonido', nombre: 'llamarada' },
    { tipo: 'luz', nivel: 0.35, segundos: 0.6, tras: 0.5 },
    { tipo: 'camara', personaje: 'leyenda-hieltitan', distancia: 13, elevacion: 58 },
    { tipo: 'aliento', de: 'infernal', hacia: 'permafrost-hieltitan', segundos: 2.8, tras: 0.7 },
    { tipo: 'fundir', personaje: 'permafrost-hieltitan', segundos: 2.6 },
    { tipo: 'temblor', fuerza: 0.04, segundos: 2.6 },
    { tipo: 'sonido', nombre: 'crujido', tras: 0.9 },
    { tipo: 'sonido', nombre: 'vapor', tras: 0.8 },
    { tipo: 'sonido', nombre: 'crujido', tras: 1.1 },
    { tipo: 'aparecer', personaje: 'leyenda-hieltitan', como: 'crecer', segundos: 1.8 },
    { tipo: 'sonido', nombre: 'retumbo', tras: 1.6 },
    { tipo: 'sonido', nombre: 'rugido' },
    { tipo: 'temblor', fuerza: 0.28, segundos: 0.9 },
    { tipo: 'luz', nivel: 0, segundos: 0.6, tras: 0.7 },
    { tipo: 'rotulo', titulo: 'Hieltitan', subtitulo: 'Hielo', segundos: 2.8, tras: 2.6 },
    { tipo: 'camara' },
  ],
  luego: { hablar: 'leyenda-hieltitan' },
};

export const ESCENAS_TENERIFE: readonly DefEscena[] = [...PISOS.map(piso), CIMA, QUETZAON, HIELTITAN];

/** Cada piso, a media luz hasta que se encienden las luces; la cima, casi a oscuras. */
export const PENUMBRAS_TENERIFE: readonly Penumbra[] = [
  ...PISOS.map((p) => ({ sala: p.sala, nivel: 0.72, hasta: vista(p.sala), focos: [{ x: p.x, y: 3 }] })),
  { sala: 'liga-cima', nivel: 0.93, hasta: vista('liga-cima') },
];

/** Los guardianes de cada piso (para las pruebas). */
export const GUARDIANES_DE_PISO: Readonly<Record<string, string>> = Object.fromEntries(PISOS.map((p) => [p.sala, p.guardian]));

/** Ante la torre de la Liga, la cámara se aleja y sube la vista para que quepa entera. */
export const ENCUADRES_TENERIFE: readonly Encuadre[] = [{ zona: 'cumbre', x: [4, 14], y: [10, 17], distancia: 36, elevacion: 30, subir: 5, adelantar: -3 }];
