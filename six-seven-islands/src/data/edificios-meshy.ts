// Los edificios hechos con Meshy (EDIFICIOS.md; autor, 2026-12-07): el autor genera la imagen y el
// 3D, y el modelo, aligerado con herramientas/aligerar-glb.py, va en public/modelos/edificios/.
// Cada uno ocupa en el mapa un solar sin puerta (`M`), que sin él sería una iglesia hecha por código,
// y se busca por su zona y la esquina de arriba a la izquierda del solar, en casillas de la zona. El
// modelo se escala entero, sin deformarlo (salvo lo poco de ESTIRAR), hasta caber en el solar, y mira
// al sur, hacia la cámara.

export interface EdificioMeshy {
  /** El archivo, sin extensión, en public/modelos/edificios/. */
  modelo: string;
  nombre: string;
}

export const claveEdificio = (zona: string, x: number, y: number): string => `${zona}:${x},${y}`;

/**
 * Las tiendas (autor, 2026-12-08: «ponlas indistintamente, aleatoriamente»): cada tienda saca una de
 * las tres, siempre la misma, según su solar. Hechas a partir de supermercados de Canarias y sin sus
 * marcas (R8; herramientas/tiendas-sin-marca.py). El bar sigue siendo de código.
 */
export const TIENDAS_MESHY: readonly string[] = ['tienda-verde', 'tienda-teja', 'tienda-roja'];

/**
 * Las tiendas con modelo propio, por su sala: el centro comercial Meridiano de Santa Cruz, la única
 * tienda grande (autor, 2026-12-09: «con una gran tienda nos vale»), son unos grandes almacenes.
 */
export const TIENDAS_PROPIAS: Readonly<Record<string, string>> = { 'tienda-santacruz': 'grandes-almacenes' };

/**
 * Lo que se estira cada modelo en ancho y en alto sobre lo que da escalarlo entero. Los dos edificios
 * grandes de Santa Cruz, aun con solares mayores, no pasaban de la altura de las casas de balcones
 * (autor, 2026-12-09: «debe ser mayor. Las casas son más grandes»). Poco, para que no se note: son
 * cajas con ventanas, no caras. El ancho no se sale nunca del solar.
 */
export const ESTIRAR: Readonly<Record<string, readonly [ancho: number, alto: number]>> = {
  'grandes-almacenes': [1.2, 1.3],
  auditorio: [1, 1.2],
};

/**
 * Una azotea plana y gris encima de la de Meshy, que salió mal en dos tiendas (autor, 2026-12-08: «un
 * elemento gris plano en la parte superior»). En coordenadas del modelo tal como sale de Meshy: la
 * altura, entre la azotea (0,11 a 0,13) y el pretil (0,17), y lo que ocupa por dentro del pretil.
 */
export interface AzoteaPlana {
  alto: number;
  x: readonly [number, number];
  z: readonly [number, number];
}
export const AZOTEA_PLANA: Readonly<Record<string, AzoteaPlana>> = {
  'tienda-verde': { alto: 0.15, x: [-0.43, 0.43], z: [-0.38, 0.25] },
  'tienda-teja': { alto: 0.15, x: [-0.43, 0.43], z: [-0.38, 0.25] },
};

/** Los edificios con puerta que tienen modelo propio, por la sala a la que llevan (ninguno ahora). */
export const SALAS_MESHY: Readonly<Record<string, string>> = {};

/**
 * Un piso de la torre: su modelo, el radio de su cuerpo en lo más ancho (`radio`) y arriba del todo (`cima`), y
 * cuánto se aparta el eje del cuerpo del centro de su caja (`centro`, x y z; la entrada lleva el porche delante),
 * en unidades del modelo, medidos con herramientas/medir-glb.py.
 */
export interface PisoTorre {
  modelo: string;
  radio: number;
  cima: number;
  centro?: readonly [number, number];
}

/**
 * La torre de la Liga en la cumbre del Teide, por la sala a la que lleva su puerta (TEIDE-Y-LIGA.md; autor,
 * 2026-12-15: «debe ser enorme… un piso de cada pareja de tipos de cada entrenador… casi salirse de la
 * visión»). Abajo, la entrada de mármol; encima, un piso por guardián en el orden en que se suben, y arriba
 * una corona de oro con su faro, hecha por código. Ningún piso es más ancho que la cima del de abajo (autor,
 * 2026-12-15: «algunos que estén por encima sobresalen de los inferiores»): la torre se afila como una aguja.
 */
export const TORRES_MESHY: Readonly<Record<string, readonly PisoTorre[]>> = {
  'liga-vestibulo': [
    { modelo: 'torre-base', radio: 0.87, cima: 0.83, centro: [0, -0.08] },
    { modelo: 'torre-volcan', radio: 0.95, cima: 0.71 },
    { modelo: 'torre-tormenta', radio: 0.75, cima: 0.66 },
    { modelo: 'torre-laurisilva', radio: 0.91, cima: 0.86 },
    { modelo: 'torre-nubes', radio: 0.97, cima: 0.92 },
    { modelo: 'torre-antiguos', radio: 0.95, cima: 0.81, centro: [0, 0.03] },
    { modelo: 'torre-terrero', radio: 0.96, cima: 0.86 },
    { modelo: 'torre-estrellas', radio: 0.8, cima: 0.8 },
  ],
};
/** Lo que se estrecha, como poco, cada piso sobre el de abajo, y lo que se mete en él para que no se vea la junta. */
export const TORRE_ESTRECHA = 0.97;
export const TORRE_SOLAPE = 0.06;

/** El radio (en casillas) de lo más ancho de cada piso, ya escalado: la entrada mide `radioBase`. */
export function radiosTorre(pisos: readonly PisoTorre[], radioBase: number): number[] {
  const radios = [radioBase];
  let cima = (radioBase * pisos[0].cima) / pisos[0].radio;
  for (let i = 1; i < pisos.length; i++) {
    const r = Math.min(radios[i - 1] * TORRE_ESTRECHA, cima);
    radios.push(r);
    cima = (r * pisos[i].cima) / pisos[i].radio;
  }
  return radios;
}

/** El refugio de todas las islas: el centro de salud del autor (2026-12-08). */
export const REFUGIO_MESHY = 'centro-salud';

/**
 * El gimnasio de cada tipo, de Meshy (autor, 2026-12-08: el modelo vale; lo que falta es el interior).
 * El de Lucha (Agaete) llegó el 2026-12-09.
 */
export const GIMNASIOS_MESHY: Readonly<Record<string, string>> = {
  roca: 'gimnasio-lanzarote',
  aire: 'gimnasio-fuerteventura',
  electrico: 'gimnasio-las-palmas',
  lucha: 'gimnasio-agaete',
  agua: 'gimnasio-tenerife',
};

export const EDIFICIOS_MESHY: Readonly<Record<string, EdificioMeshy>> = {
  [claveEdificio('santacruz', 18, 20)]: { modelo: 'auditorio', nombre: 'Auditorio de Tenerife' },
  [claveEdificio('laguna', 10, 2)]: { modelo: 'catedral-la-laguna', nombre: 'Catedral de La Laguna' },
  [claveEdificio('puerto', 29, 7)]: { modelo: 'castillo-san-felipe', nombre: 'Castillo de San Felipe' },
  // Las dos estaciones del teleférico del Teide (TEIDE-Y-LIGA.md): la de Las Cañadas y la de la cumbre.
  // Sin los cables de Meshy, que subían hacia la cámara (herramientas/recortar-glb.py).
  [claveEdificio('canadas', 31, 8)]: { modelo: 'teleferico', nombre: 'Estación del teleférico' },
  [claveEdificio('cumbre', 4, 12)]: { modelo: 'teleferico', nombre: 'Estación de la cumbre' },
};

/**
 * Una pieza de lava de Meshy: en qué sala o zona, dónde va su centro (en casillas de la zona), cuánto mide de
 * ancho y de fondo (sin fondo, guarda sus proporciones) y girada. Se pone sobre casillas de lava (`L`), que no
 * se pisan, y sin tapar el centro de las casillas de al lado.
 */
export interface PiezaLava {
  donde: string;
  modelo: 'lava-charco' | 'lava-cascada';
  x: number;
  y: number;
  ancho: number;
  fondo?: number;
  giro?: number;
}

/**
 * Las piezas de lava (autor, 2026-12-15: «para las salas de la liga, las zonas de legendarios y… los
 * gimnasios, haz alguna imagen de lava 3D con Meshy»): el corazón de la cámara de Magecora y el lago del
 * cráter de la cumbre, charcos con costra; las cascadas, al fondo del piso del volcán y de la cámara.
 */
export const PIEZAS_LAVA: readonly PiezaLava[] = [
  { donde: 'teide-camara', modelo: 'lava-charco', x: 9, y: 5.5, ancho: 2.9, fondo: 2.1 },
  { donde: 'teide-camara', modelo: 'lava-cascada', x: 3.5, y: 0.95, ancho: 1.7, fondo: 1.3 },
  { donde: 'teide-camara', modelo: 'lava-cascada', x: 14.5, y: 0.95, ancho: 1.7, fondo: 1.3 },
  { donde: 'liga-volcan', modelo: 'lava-cascada', x: 1.5, y: 1.4, ancho: 1.9, fondo: 1.9 },
  { donde: 'liga-volcan', modelo: 'lava-cascada', x: 10.5, y: 1.4, ancho: 1.9, fondo: 1.9 },
  { donde: 'cumbre', modelo: 'lava-charco', x: 18.5, y: 5.5, ancho: 2.1, fondo: 2.1 },
];

/**
 * El hielo de Meshy de la Cueva del Hielo (autor, 2026-12-15: «el hielo que está en la zona de hieltitan podrías
 * hacerlo por meshy también»): el permafrost de Hieltitan (arte/estelas.ts) y los cristales que hacen de columnas
 * (`#`) en las salas de `CRISTALES_HIELO` (sistemas/salas).
 */
export const HIELO_MESHY = { permafrost: 'hielo-permafrost', cristales: 'hielo-cristales' } as const;
export const CRISTALES_HIELO: readonly string[] = ['teide-hielo'];
