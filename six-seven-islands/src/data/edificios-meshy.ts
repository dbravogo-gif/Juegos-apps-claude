// Los edificios hechos con Meshy (EDIFICIOS.md; autor, 2026-12-07): el autor genera la imagen y el
// 3D, y el modelo, aligerado con herramientas/aligerar-glb.py, va en public/modelos/edificios/.
// Cada uno ocupa en el mapa un solar sin puerta (`M`), que sin él sería una iglesia hecha por código,
// y se busca por su zona y la esquina de arriba a la izquierda del solar, en casillas de la zona. El
// modelo se escala entero, sin deformarlo, hasta caber en el solar, y mira al sur, hacia la cámara.

export interface EdificioMeshy {
  /** El archivo, sin extensión, en public/modelos/edificios/. */
  modelo: string;
  nombre: string;
}

export const claveEdificio = (zona: string, x: number, y: number): string => `${zona}:${x},${y}`;

export const EDIFICIOS_MESHY: Readonly<Record<string, EdificioMeshy>> = {
  [claveEdificio('santacruz', 18, 20)]: { modelo: 'auditorio', nombre: 'Auditorio de Tenerife' },
  [claveEdificio('laguna', 10, 2)]: { modelo: 'catedral-la-laguna', nombre: 'Catedral de La Laguna' },
  [claveEdificio('puerto', 29, 7)]: { modelo: 'castillo-san-felipe', nombre: 'Castillo de San Felipe' },
};
