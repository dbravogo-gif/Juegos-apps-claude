// El gimnasio de Planta de la Caldera de Taburiente (La Palma; 2026-12-14, mecánica A de ISLA-6.md, la
// recomendada: el autor no podía elegir y se le avisó). Un claro del pinar con tres cauces, de la
// entrada (abajo) a la líder (arriba). En cada cauce hay dos trozos de tierra negra: con una semilla
// (core/brotes.ts), a los tres pasos crece un puente de raíces. Uno lleva al aprendiz y al tramo
// siguiente; el otro, a un rincón cerrado con un regalo. Se lleva una semilla cada vez: las da el
// jardinero de cada orilla.

import type { DefInterior } from '../core/mundo';

const TIERRA = 'Tierra negra y húmeda en mitad del cauce. Aquí brotaría una semilla de la Caldera.';

export const GIMNASIO_CALDERA: DefInterior = {
  id: 'gimnasio-caldera',
  nombre: 'Gimnasio de la Caldera',
  mapa: [
    '|||||||||||||||||||',
    '|mmmmmm=mmmmmmmmmm|',
    '|#mmmmm=mmmmmmmmmm|',
    '|mmmmmm=mmmmmmmmmm|',
    '|mmmmmm=mmmmmmmmmm|',
    '|mmmmmm=mmmmmmmm#m|',
    '|mmmmmm=mmmmmmmmmm|',
    '|~~~X~~~~~X~~~~~~~|',
    '|mmmmmmmmmmmm=mmmm|',
    '|mmmmmmmmmmmm=mmm#|',
    '|mmmmmmmmmmmm=mmmm|',
    '|mmmmm#mmmmmm=mmmm|',
    '|mmmmmmmmmmmm=mmmm|',
    '|~~~~~~~~~~X~~~X~~|',
    '|#mmmmmmm=mmmmmmmm|',
    '|mmmmmmmm=mmmmmmmm|',
    '|mmmmmmmm=mmmmmmmm|',
    '|mmmmmmmm=mmmmmmmm|',
    '|~~~~X~~~~~~~X~~~~|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmm#m|',
    '|||||||||d|||||||||',
  ],
  entrada: { x: 9, y: 21 },
  cierres: {
    '13,18': { condicion: 'brote:caldera-1', aviso: TIERRA },
    '5,18': { condicion: 'brote:rincon-1', aviso: TIERRA },
    '11,13': { condicion: 'brote:caldera-2', aviso: TIERRA },
    '15,13': { condicion: 'brote:rincon-2', aviso: TIERRA },
    '10,7': { condicion: 'brote:caldera-3', aviso: TIERRA },
    '4,7': { condicion: 'brote:rincon-3', aviso: TIERRA },
  },
  personajes: [
    { id: 'vigilante-caldera', x: 8, y: 21, mira: 'e' },
    // Los jardineros, en la orilla de salida de cada cauce: dan las semillas.
    { id: 'jardinero-caldera-1', x: 3, y: 20, mira: 'e' },
    { id: 'jardinero-caldera-2', x: 16, y: 15, mira: 'o' },
    { id: 'jardinero-caldera-3', x: 2, y: 10, mira: 'e' },
    // Los aprendices, al otro lado de su puente: te ven al cruzarlo.
    { id: 'aprendiz-planta-1', x: 13, y: 15, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: '¡Un puente de raíces! Bien plantado. Ahora veremos si tus criaturas echan raíces igual.' },
    { id: 'aprendiz-planta-2', x: 11, y: 10, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Las semillas de la Caldera solo brotan para quien tiene paciencia. ¿La tendrás en combate?' },
    { id: 'aprendiz-planta-3', x: 10, y: 4, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Tres cauces y ni una semilla perdida… o casi. Aquí se acaba tu jardín.' },
    { id: 'lider-planta', x: 12, y: 1, mira: 's', entrenador: { vision: 2, obligatorio: true }, frase: 'La Caldera tardó miles de años en llenarse de pinos. Mi equipo, menos: ¡en guardia!' },
  ],
  // Los regalos de los rincones, al otro lado del puente que no lleva a ninguna parte.
  objetos: [
    { id: 'cubo-caldera', x: 3, y: 15, objeto: 'cubo-blanco' },
    { id: 'superpocion-caldera-1', x: 16, y: 10, objeto: 'superpocion' },
    { id: 'superpocion-caldera-2', x: 3, y: 3, objeto: 'superpocion' },
  ],
};
