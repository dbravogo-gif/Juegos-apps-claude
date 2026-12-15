// Los glifos de la sima del Teide, junto a la estación vieja (Quetzaón; autor, 2026-12-14: «que sean los
// jeroglíficos, pega más»). Cinco estelas en corro, cada una con un glifo; la inscripción de la entrada cuenta, con
// acertijos, el orden en que despertarlos: el sol, la montaña, la serpiente, el viento y la luna. Es
// la historia de la serpiente que pidió alas al viento para subir al cielo: Quetzaón.

import type { DefGlifos } from '../core/glifos';

export const GLIFOS_QUETZAON: DefGlifos = {
  id: 'quetzaon',
  con: 'liga-vencida',
  orden: ['sol', 'montana', 'serpiente', 'viento', 'luna'],
  dibujo: {
    sol: 'un círculo con ocho rayos',
    montana: 'un triángulo con la cima partida',
    serpiente: 'una línea que ondula, con cabeza y lengua',
    viento: 'tres trazos curvos, como un soplo',
    luna: 'un círculo a medias, hueco',
  },
};

/** Lo que dice la inscripción de la sima: el acertijo de los glifos, en renglones. */
export const INSCRIPCION_QUETZAON: readonly string[] = [
  'Una piedra ancha, cubierta de signos. Algunos se entienden todavía:',
  '«Cuando el ojo de fuego abre el día, la que nunca se mueve echa su sombra.»',
  '«Sobre la sombra se arrastra la que no tiene patas, y pide alas al que nadie ve.»',
  '«El que nadie ve la sube hasta el ojo de plata, que vela la noche.»',
  '«Despiértalos así, uno tras otro, y la que vuela bajará a mirarte.»',
];
