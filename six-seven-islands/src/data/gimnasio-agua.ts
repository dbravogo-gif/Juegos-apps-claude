// El gimnasio de Agua del Puerto de la Cruz (Tenerife; autor, 2026-11-26 y 2026-12-02): piscinas
// naturales de basalto, tres seguidas, de la entrada (abajo) a la plataforma del líder (arriba).
// Cada piscina se cruza en una regata contra un aprendiz (core/regata.ts): el juez de la orilla la
// propone; si ganas, llegas a la roca del aprendiz y lucháis; si pierdes, sigues en la orilla. No
// ahorra combates. Al vencer a un aprendiz se abre la pasarela de su piscina (a la derecha), para
// volver a la entrada sin regata.

import type { DefInterior } from '../core/mundo';
import type { DefRegata } from '../core/regata';
import { RIVAL_TRAMO, TRAMOS_AGUA } from './regata-agua';

const PASARELA = 'Una pasarela de madera, cerrada. Se abre al vencer al aprendiz de la otra orilla.';
const cierres: Record<string, { condicion: `vencido:${string}`; aviso: string }> = {};
for (const [filas, aprendiz] of [[[14, 15, 16], 'aprendiz-agua-1'], [[9, 10, 11], 'aprendiz-agua-2'], [[4, 5, 6], 'aprendiz-agua-3']] as const) {
  for (const y of filas) cierres[`17,${y}`] = { condicion: `vencido:${aprendiz}`, aviso: PASARELA };
}

export const GIMNASIO_AGUA: DefInterior = {
  id: 'gimnasio-agua',
  nombre: 'Gimnasio de Agua',
  mapa: [
    '|||||||||||||||||||',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|~~~~~~~~~~~~~~~~X|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|||||||||d|||||||||',
  ],
  entrada: { x: 9, y: 18 },
  cierres,
  personajes: [
    { id: 'vigilante-agua', x: 8, y: 18, mira: 'e' },
    // Los jueces, en la orilla de salida de cada piscina.
    { id: 'juez-agua-1', x: 9, y: 17, mira: 's' },
    { id: 'juez-agua-2', x: 4, y: 12, mira: 's' },
    { id: 'juez-agua-3', x: 4, y: 7, mira: 's' },
    // Los aprendices, en la orilla de llegada, de cara a la piscina.
    { id: 'aprendiz-agua-1', x: 9, y: 12, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: '¡Has llegado antes que yo! Pues ahora, a ver quién aguanta más en el agua.' },
    { id: 'aprendiz-agua-2', x: 9, y: 7, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Remas bien, ¿eh? Pero luchar en una roca mojada es otra cosa.' },
    { id: 'aprendiz-agua-3', x: 9, y: 2, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Nadie me gana la última piscina… ¡Hasta hoy! Pero el combate es mío.' },
    { id: 'lider-agua', x: 14, y: 2, mira: 'o', entrenador: { vision: 2, obligatorio: true }, frase: 'Tres regatas y tres aprendices. Ahora, el mar entero contra ti.' },
  ],
  objetos: [{ id: 'superpocion-piscinas', x: 1, y: 7, objeto: 'superpocion' }],
};

/**
 * La regata de cada piscina: el canal, a quién se corre y dónde se llega al ganarla. Se llega mirando
 * al este: así la compañera aparece detrás, en la orilla (mirando al norte quedaba sobre el agua;
 * probador, 2026-12-02).
 */
export const REGATAS_AGUA: Readonly<Record<string, DefRegata>> = {
  'tramo-1': { tramo: TRAMOS_AGUA['tramo-1']!, sala: 'gimnasio-agua', llegada: { x: 9, y: 13, mira: 'e' }, rival: RIVAL_TRAMO['tramo-1']!, numero: 1 },
  'tramo-2': { tramo: TRAMOS_AGUA['tramo-2']!, sala: 'gimnasio-agua', llegada: { x: 9, y: 8, mira: 'e' }, rival: RIVAL_TRAMO['tramo-2']!, numero: 2 },
  'tramo-3': { tramo: TRAMOS_AGUA['tramo-3']!, sala: 'gimnasio-agua', llegada: { x: 9, y: 3, mira: 'e' }, rival: RIVAL_TRAMO['tramo-3']!, numero: 3 },
};
