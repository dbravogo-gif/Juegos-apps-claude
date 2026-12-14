// El gimnasio de Mental de Chipude (La Gomera; 2026-12-14, mecánica A de ISLA-5.md, la recomendada:
// el autor no podía elegir y se le avisó). Un tagoror de piedra seca al pie de La Fortaleza, en tres
// tramos, de la entrada (abajo) a la líder (arriba). Cada tramo se cierra con un portillo de madera:
// el silbador de su lado silba una secuencia (core/silbo.ts) y, si la repites con las flechas, el
// portillo se abre y el aprendiz del otro lado te ve. Cada tramo, más largo y más rápido.

import type { DefInterior } from '../core/mundo';
import type { DefSilbo } from '../core/silbo';

const PORTILLO = 'Un portillo de madera, atrancado. El silbador de este lado sabe cómo abrirlo.';

export const GIMNASIO_CHIPUDE: DefInterior = {
  id: 'gimnasio-chipude',
  nombre: 'Gimnasio de Chipude',
  mapa: [
    '|||||||||||||||||||',
    '|mmmmmmmmmmmmmmmmm|',
    '|m#mmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmm#m|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|========X========|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mm#mmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmm#mm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|========X========|',
    '|mmmmmmmmmmmmmmmmm|',
    '|m#mmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmm#m|',
    '|mmmmmmmmmmmmmmmmm|',
    '|========X========|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmm#mmmmmmmmm#mmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|||||||||d|||||||||',
  ],
  entrada: { x: 9, y: 19 },
  cierres: {
    '9,16': { condicion: 'silbo:chipude-1', aviso: PORTILLO },
    '9,11': { condicion: 'silbo:chipude-2', aviso: PORTILLO },
    '9,6': { condicion: 'silbo:chipude-3', aviso: PORTILLO },
  },
  personajes: [
    { id: 'vigilante-chipude', x: 8, y: 19, mira: 'e' },
    // Los silbadores, junto al portillo de su tramo, de cara a quien llega.
    { id: 'silbador-chipude-1', x: 10, y: 17, mira: 'o' },
    { id: 'silbador-chipude-2', x: 10, y: 12, mira: 'o' },
    { id: 'silbador-chipude-3', x: 10, y: 7, mira: 'o' },
    // Los aprendices, al otro lado de cada portillo: te ven nada más cruzarlo.
    { id: 'aprendiz-mental-1', x: 9, y: 13, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Has entendido el silbo. Ahora, a ver si entiendes a mis criaturas.' },
    { id: 'aprendiz-mental-2', x: 9, y: 8, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Cinco notas y ni un fallo… Mis criaturas leen la mente: sabrán lo que vas a hacer.' },
    { id: 'aprendiz-mental-3', x: 9, y: 3, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'El último silbo no lo repite casi nadie. Tú sí. Pero de aquí no pasas.' },
    { id: 'lider-mental', x: 9, y: 1, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Te he oído llegar desde abajo, tramo a tramo. Ahora escucha esto: mi equipo.' },
  ],
  objetos: [{ id: 'superpocion-tagoror', x: 16, y: 8, objeto: 'superpocion' }],
};

/** El silbo de cada portillo: cada uno, más largo y más rápido que el anterior. */
export const SILBOS_CHIPUDE: Readonly<Record<string, DefSilbo>> = {
  'chipude-1': { notas: ['n', 'o', 'e'], ritmo: 0.75, numero: 1 },
  'chipude-2': { notas: ['s', 'n', 'e', 'e', 'o'], ritmo: 0.62, numero: 2 },
  'chipude-3': { notas: ['e', 'n', 'o', 's', 'n', 'n', 'e'], ritmo: 0.52, numero: 3 },
};
