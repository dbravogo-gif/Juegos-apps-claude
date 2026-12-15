// El corazón del Teide (TEIDE-Y-LIGA.md; 2026-12-14): la cueva grande que sube por dentro del volcán,
// de la puerta del Sello (Las Cañadas) a la estación vieja del teleférico. Salas encadenadas por
// escaleras (`enlaces`): se entra por abajo y se sube por arriba. La mecánica nueva son las bocas del
// Sello: anillos de luz por parejas del mismo color; al pisar uno, apareces en el otro. Se enseñan sin
// riesgo en el vestíbulo (una pareja, con el camino a la vista) y se combinan con lava y soldados en las
// galerías. Las salas de las leyendas (la Cueva del Hielo) se abren al ganar la Liga.
//
// La historia es PROPUESTA (TEIDE-Y-LIGA.md, «La historia»): se cambia en guion-teide.ts.

import type { DefInterior } from '../core/mundo';

const HIELO_CERRADO = 'Un muro de hielo azul cierra la gruta. Detrás, algo enorme respira despacio. La guardiana dice que no despertará hasta que el Sello se renueve.';
const COSTRA = 'Una costra de lava recién enfriada tapa el túnel de arriba. En el centro de la cámara, alguien grita.';

export const VESTIBULO_SELLO: DefInterior = {
  id: 'teide-vestibulo',
  nombre: 'Vestíbulo del Sello',
  mapa: [
    '|||||||||e|||||||||',
    '|##mmmmmmmmmmmmm##|',
    '|#mgmmmmmmmmmmmgm#|',
    '|mmmmmmmmmmmmmmmmm|',
    '|LLLLLLLLLLLLLLLLL|',
    '|LLLLLLLLLLLLLLLLL|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmgmmmmmmmmmmmgmm|',
    '|#mmmmmmmmmmmmmmm#|',
    '|mmmmmmmmmmmmmmmmm|',
    '|##mmmmmmmmmmmmm##|',
    '|||||||||d|||||||||',
  ],
  entrada: { x: 9, y: 10 },
  // La primera pareja, sin riesgo: la boca de este lado y la del otro lado de la lava, a la vista.
  bocas: { '9,7': { pareja: 'rojo' }, '9,3': { pareja: 'rojo' } },
  letreros: {
    '3,7': 'Una pintadera grabada en la roca, como las que llevas. Al pasar a su lado, brilla un poco.\nDebajo, en letras muy gastadas: «Seis pueblos, seis piezas, un solo Sello».',
    '15,7': 'Otra pintadera grabada. Alrededor, seis manos pintadas de colores distintos, juntas por los dedos.',
    '3,2': 'Una pintadera grabada, con una grieta que la cruza de arriba abajo.\nAlguien la rompió hace mucho y alguien la volvió a unir con barro.',
    '15,2': 'La última pintadera grabada. Debajo: «Cuando falte una mano, el fuego despertará».',
  },
  enlaces: { '9,0': { sala: 'teide-galerias', x: 10, y: 15, mira: 'n' } },
  cerrada: { condicion: 'sello-abierto', aviso: 'Una puerta enorme de piedra, al pie del Teide, sellada. En el centro, trece círculos grabados:\nuno en medio, seis alrededor y seis más afuera. Algunos huecos esperan una pieza.' },
  personajes: [{ id: 'amigo2-vestibulo', x: 6, y: 9, mira: 'e', uniforme: 'amigo2' }],
};

export const GALERIAS_LAVA: DefInterior = {
  id: 'teide-galerias',
  nombre: 'Galerías de lava',
  // Cuatro franjas entre ríos de lava; la de en medio, partida en tres cámaras. Solo se cruza por las
  // bocas. El camino: azul, ámbar, violeta y blanco; la roja y la verde llevan a un rincón con premio.
  mapa: [
    '||||||||||e||||||||||',
    '|#mmmmmmmmmmmmmmmmm#|',
    '|mmmmm;;;mmmmmmmmmmm|',
    '|mmmmm;;;mmmmmmmmmmm|',
    '|LLLLLLLLLLLLLLLLLLL|',
    '|mmmmm#mmmmmmm#mmmmm|',
    '|mmmmm#m;;;;;m#mmmmm|',
    '|mmmmm#mmmmmmm#mmmmm|',
    '|LLLLLLLLLLLLLLLLLLL|',
    '|mmmmmmmmm#mmmmmmmmm|',
    '|m;;;mmmmm#mmmmm;;;m|',
    '|mmmmmmmmm#mmmmmmmmm|',
    '|LLLLLLLLLLLLLLLLLLL|',
    '|mmmmmmmmmmmmmmmmmmm|',
    '|mmm;;;;mmmmm;;;;mmm|',
    '|##mmmmmmmmmmmmmmm##|',
    '||||||||||z||||||||||',
  ],
  entrada: { x: 10, y: 15 },
  bocas: {
    '2,13': { pareja: 'rojo' },
    '5,10': { pareja: 'rojo' },
    '18,13': { pareja: 'azul' },
    '14,10': { pareja: 'azul' },
    '1,11': { pareja: 'verde' },
    '3,7': { pareja: 'verde' },
    '19,11': { pareja: 'ambar' },
    '17,7': { pareja: 'ambar' },
    '17,5': { pareja: 'violeta' },
    '8,7': { pareja: 'violeta' },
    // La que sube a la última franja se enciende al vencer al soldado que la guarda.
    '12,5': { pareja: 'blanco', con: 'vencido:soldado-galerias-2' },
    '3,2': { pareja: 'blanco', con: 'vencido:soldado-galerias-2' },
  },
  enlaces: {
    '10,16': { sala: 'teide-vestibulo', x: 9, y: 1, mira: 's' },
    '10,0': { sala: 'teide-lago', x: 10, y: 15, mira: 'n' },
  },
  personajes: [
    { id: 'soldado-galerias-1', x: 16, y: 9, mira: 's', uniforme: 'perseguidor', entrenador: { vision: 2, obligatorio: true }, frase: '¡Alto! El jefe ha dicho que nadie sube detrás de él.' },
    { id: 'soldado-galerias-2', x: 10, y: 5, mira: 's', uniforme: 'perseguidor', entrenador: { vision: 2, obligatorio: true }, frase: 'Esta boca solo se enciende si yo quiero. Y no quiero.' },
    { id: 'soldado-galerias-3', x: 12, y: 1, mira: 'o', uniforme: 'perseguidor', entrenador: { vision: 7, obligatorio: true }, frase: '¿Has cruzado todas las bocas? Pues aquí se acaba el paseo.' },
  ],
  objetos: [
    { id: 'superpocion-galerias', x: 2, y: 5, objeto: 'superpocion' },
    { id: 'cubo-galerias', x: 18, y: 2, objeto: 'cubo-blanco' },
  ],
};

export const LAGO_GUARDIANA: DefInterior = {
  id: 'teide-lago',
  nombre: 'Lago de la Guardiana',
  // Un lago subterráneo con una isla en medio, donde vive la guardiana: se llega por una boca. Al
  // noroeste, la Cueva del Hielo, cerrada hasta la Liga; al noreste, la subida a la cámara.
  mapa: [
    '|||e|||||||||||||e|||',
    '|mmXmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmmmm|',
    '|mm~~~~~~~~~~~~~~~mm|',
    '|mm~~~~~~~~~~~~~~~mm|',
    '|mm~~~~~mmmmm~~~~~mm|',
    '|;;~~~~~mmmmm~~~~~;;|',
    '|;;~~~~~mmmmm~~~~~;;|',
    '|mm~~~~~~~~~~~~~~~mm|',
    '|mm~~~~~~~~~~~~~~~mm|',
    '|;;mmmmmmmmmmmmmmm;;|',
    '|;;mmmmmmmmmmmmmmm;;|',
    '|mm#mmmmmmmmmmmmm#mm|',
    '|mmmmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmmmm|',
    '|##mmmmmmmmmmmmmmm##|',
    '||||||||||z||||||||||',
  ],
  entrada: { x: 10, y: 15 },
  bocas: { '10,11': { pareja: 'cian' }, '10,7': { pareja: 'cian' } },
  cierres: { '3,1': { condicion: 'liga-vencida', aviso: HIELO_CERRADO } },
  enlaces: {
    '10,16': { sala: 'teide-galerias', x: 10, y: 1, mira: 's' },
    '3,0': { sala: 'teide-hielo', x: 7, y: 11, mira: 'n' },
    '17,0': { sala: 'teide-camara', x: 9, y: 12, mira: 'n' },
  },
  personajes: [
    { id: 'guardiana-lago', x: 10, y: 5, mira: 's' },
    { id: 'soldado-lago', x: 19, y: 1, mira: 'o', uniforme: 'perseguidor', entrenador: { vision: 3, obligatorio: true }, frase: 'Arriba está la cámara. Si quieres verla, tendrás que pasar por encima de mí.' },
  ],
  objetos: [{ id: 'superpocion-lago', x: 8, y: 6, objeto: 'superpocion' }],
};

export const CUEVA_HIELO: DefInterior = {
  id: 'teide-hielo',
  nombre: 'Cueva del Hielo',
  // Al fondo, una pared de permafrost (autor, 2026-12-14: «que haya que llevar un pokemon tipo fuego y
  // usarlo para quemar un permafrost») tapa una gruta pequeña. Dentro duerme Hieltitan: tras la Liga,
  // una criatura Infernal del equipo funde el hielo y se abre la gruta (data/escenas.ts).
  mapa: [
    '|||||||||||||||',
    '|||||mmmmm|||||',
    '||||#mmmmm#||||',
    '|||||||m|||||||',
    '|#mmmmmmmmmmm#|',
    '|mmmmmmmmmmmmm|',
    '|mm#mmmmmmm#mm|',
    '|mmmmmmmmmmmmm|',
    '|m;;;mmmmm;;;m|',
    '|m;;;mmmmm;;;m|',
    '|mmmmmmmmmmmmm|',
    '|##mmmmmmmmm##|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 11 },
  enlaces: { '7,12': { sala: 'teide-lago', x: 3, y: 1, mira: 's' } },
  personajes: [
    { id: 'permafrost-hieltitan', x: 7, y: 3, mira: 's', permafrost: { tipo: 'infernal', funde: 'fundido:hieltitan', con: 'liga-vencida' }, sin: 'escena:hieltitan' },
    { id: 'leyenda-hieltitan', x: 7, y: 1, mira: 's', leyenda: { especie: 'c099', nivel: 65 }, con: 'escena:hieltitan', sin: 'vencido:leyenda-hieltitan' },
  ],
};

export const CAMARA_MAGECORA: DefInterior = {
  id: 'teide-camara',
  nombre: 'Cámara de Magecora',
  // En medio, el corazón de lava (`LLL`, con el charco de Meshy) dentro de un anillo de lava con una sola
  // entrada; al fondo, dos cascadas de lava de Meshy que caen de la pared. Ahí está
  // Chano. La salida de arriba, un paso estrecho, la tapa una costra hasta que él huye; la guarda un
  // soldado que ve todo el pasillo de delante (el del anillo, a la izquierda, se puede rodear).
  mapa: [
    '|||||||||e|||||||||',
    '|##LL###mXm###LL##|',
    '|#mmmmmmmmmmmmmmm#|',
    '|mmmmmLLLLLLLmmmmm|',
    '|mmmmLLmmmmmLLmmmm|',
    '|mmmmLmmLLLmmLmmmm|',
    '|mmmmLmmLLLmmLmmmm|',
    '|mmmmLLmmmmmLLmmmm|',
    '|mmmmmLLLmLLLmmmmm|',
    '|m;;;mmmmmmmmm;;;m|',
    '|m;;;mmmmmmmmm;;;m|',
    '|mmmmmmmmmmmmmmmmm|',
    '|##mmmmmmmmmmmmm##|',
    '|||||||||z|||||||||',
  ],
  entrada: { x: 9, y: 12 },
  cierres: { '9,1': { condicion: 'chano-huye', aviso: COSTRA } },
  enlaces: {
    '9,13': { sala: 'teide-lago', x: 17, y: 1, mira: 's' },
    '9,0': { sala: 'teide-estacion', x: 8, y: 8, mira: 'n' },
  },
  personajes: [
    { id: 'chano-camara', x: 9, y: 7, mira: 's', uniforme: 'tuyo', escena: { vision: 4 }, con: 'sello-abierto', sin: 'chano-huye' },
    { id: 'soldado-camara-1', x: 1, y: 8, mira: 'e', uniforme: 'perseguidor', entrenador: { vision: 4, obligatorio: false }, frase: 'El jefe está hablando con la leyenda. No se le molesta.' },
    { id: 'soldado-camara-2', x: 2, y: 2, mira: 'e', uniforme: 'perseguidor', entrenador: { vision: 8, obligatorio: true }, frase: '¿Oyes cómo retumba? Es Magecora. Cuando despierte, se acabó tu viaje.' },
  ],
};

export const ESTACION_VIEJA: DefInterior = {
  id: 'teide-estacion',
  nombre: 'Estación vieja del teleférico',
  // El túnel de servicio del teleférico, con un refugio y una tienda de los operarios, antes de subir. Por
  // la puerta del fondo, a la izquierda, se sube a la sima de los glifos (Quetzaón). Los aspirantes a la Liga
  // esperan aquí la cabina (autor, 2026-12-15: ningún entrenador en la cumbre). El primero vigila el paso
  // entre las columnas (fila 2), por encima del refugio y la tienda: te curas antes y no se sube sin pasar
  // por él.
  mapa: [
    '|||||e|||||||||||',
    '|mmmmmmmmmmmmmmm|',
    '|####mmmmmmm####|',
    '|hhmmmmmmmmmmmhh|',
    '|mmmmmmmmmmmmmmm|',
    '|mccmmmmmmmmmccm|',
    '|mmmmmmmmmmmmmmm|',
    '|#mmmmmmmmmmmmm#|',
    '|##mmmmmmmmmmm##|',
    '||||||||z||||||||',
  ],
  entrada: { x: 8, y: 8 },
  enlaces: {
    '8,9': { sala: 'teide-camara', x: 9, y: 1, mira: 's' },
    '5,0': { sala: 'teide-glifos', x: 7, y: 10, mira: 'n' },
  },
  personajes: [
    { id: 'enfermera-teide', x: 2, y: 4, mira: 's' },
    { id: 'tendero-teide', x: 13, y: 4, mira: 's' },
    { id: 'operario-teleferico', x: 8, y: 1, mira: 's' },
    { id: 'aspirante-cumbre-1', x: 5, y: 2, mira: 'e', entrenador: { vision: 6, obligatorio: true }, frase: 'Tres veces he subido a la torre y tres veces me han bajado. ¡Antes de coger la cabina, pasa por mí!' },
    { id: 'aspirante-cumbre-2', x: 2, y: 7, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Aquí abajo el calor del volcán curte a cualquiera. ¿Te atreves?' },
  ],
};

/** Las salas del corazón del Teide, en orden de subida. */
export const SIMA_GLIFOS: DefInterior = {
  id: 'teide-glifos',
  nombre: 'Sima de los glifos',
  // Quetzaón (autor, 2026-12-15: «la zona de quetzaon debe estar en otro lado, a lo mejor en la zona de cueva
  // previa al teleférico»): una sima abierta al cielo junto a la estación vieja. Cinco estelas en corro y,
  // a la entrada, la inscripción con el acertijo (data/glifos.ts). Antes de la Liga, las estelas callan; después,
  // al despertarlas en su orden, la que vuela baja por el hueco de luz al centro del corro (data/escenas.ts).
  mapa: [
    '|||||||||||||||',
    '|||||mmmmm|||||',
    '|||mmmmmmmmm|||',
    '||mmmmmmmmmmm||',
    '||mmmmmmmmmmm||',
    '|mmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmm|',
    '||mmmmmmmmmmm||',
    '|mmmmmmmmmmmmm|',
    '|||mmmmmmmmm|||',
    '|mmmmmmmmmmmmm|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 10 },
  enlaces: { '7,11': { sala: 'teide-estacion', x: 5, y: 1, mira: 's' } },
  personajes: [
    { id: 'inscripcion-sima', x: 7, y: 8, mira: 's', estela: { puzle: 'quetzaon' } },
    { id: 'estela-sol', x: 7, y: 2, mira: 's', estela: { puzle: 'quetzaon', glifo: 'sol' } },
    { id: 'estela-montana', x: 10, y: 4, mira: 'o', estela: { puzle: 'quetzaon', glifo: 'montana' } },
    { id: 'estela-serpiente', x: 9, y: 7, mira: 'n', estela: { puzle: 'quetzaon', glifo: 'serpiente' } },
    { id: 'estela-viento', x: 5, y: 7, mira: 'n', estela: { puzle: 'quetzaon', glifo: 'viento' } },
    { id: 'estela-luna', x: 4, y: 4, mira: 'e', estela: { puzle: 'quetzaon', glifo: 'luna' } },
    { id: 'leyenda-quetzaon', x: 7, y: 5, mira: 's', leyenda: { especie: 'c101', nivel: 65 }, con: 'escena:quetzaon', sin: 'vencido:leyenda-quetzaon' },
  ],
};

export const SALAS_TEIDE: readonly DefInterior[] = [VESTIBULO_SELLO, GALERIAS_LAVA, LAGO_GUARDIANA, CUEVA_HIELO, CAMARA_MAGECORA, ESTACION_VIEJA, SIMA_GLIFOS];
