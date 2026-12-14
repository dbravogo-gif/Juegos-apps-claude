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

/**
 * Los edificios con puerta que tienen modelo propio, por la sala a la que llevan: la torre de la Liga, en
 * la cumbre del Teide (TEIDE-Y-LIGA.md; autor, 2026-12-14: «la torre debe estar bastante guapa»).
 */
export const SALAS_MESHY: Readonly<Record<string, string>> = { 'liga-vestibulo': 'torre-liga' };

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
