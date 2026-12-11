/**
 * Los modelos sueltos de Meshy del autor (2026-12-09), en `public/modelos/`: animales y vehículos.
 * - `medida`: el alto o el largo, en casillas; los animales, algo mayores que en la realidad para que
 *   se lean desde la cámara; la guagua, sus tres casillas, y el barco, 9 (unas seis barcas; autor,
 *   2026-12-11; antes 6, unas cuatro). mar.ts le guarda el sitio (huellaBarcos).
 * - `clip`: la animación que repite (la cabra come). Sin clip, la postura de reposo del modelo: el
 *   camello traía la de un zorro olfateando (con una pata en alto) y el buey solo la de andar, que,
 *   parada en su primer fotograma, lo dejaba a media zancada (probador, 2026-12-09).
 * - `frente`: el giro que pone su morro hacia +x, como las piezas del kit.
 */
export type Suelto = 'cabra' | 'gallotia' | 'camello' | 'buey' | 'barco' | 'guagua';
export const SUELTOS: Record<Suelto, { ruta: string; medida: number; eje: 'alto' | 'largo'; clip: string | null; frente?: number }> = {
  cabra: { ruta: 'animales/cabra.glb', medida: 0.75, eje: 'alto', clip: 'fawn_idle01' },
  gallotia: { ruta: 'animales/gallotia.glb', medida: 0.62, eje: 'largo', clip: null },
  camello: { ruta: 'animales/camello.glb', medida: 1.3, eje: 'alto', clip: null },
  // Alto como 3/4 del jugador (1,25): a 0,69 parecían terneros (probador, 2026-12-09).
  buey: { ruta: 'animales/buey.glb', medida: 0.9, eje: 'alto', clip: null, frente: Math.PI / 2 },
  barco: { ruta: 'vehiculos/barco.glb', medida: 9, eje: 'largo', clip: null, frente: Math.PI },
  // Más alta que el jugador: a 2,5 de largo se quedaba en 1,1 (probador, 2026-12-09).
  guagua: { ruta: 'vehiculos/guagua.glb', medida: 3, eje: 'largo', clip: null, frente: Math.PI },
};

/** Ancho del barco sobre su largo (el GLB mide 0,95 × 0,24). */
const ANCHO_BARCO = 0.25;

/** Dónde va el barco y si va a lo largo del eje z (norte-sur) o del x. */
export interface SitioBarco {
  x: number;
  z: number;
  aLoLargoDeZ: boolean;
  /** Lo que ocupa: medio largo y medio ancho, en x y en z. */
  medioX: number;
  medioZ: number;
}

/**
 * El barco de un grupo de `B`: paralelo al muelle que lo toca y apartado de él, sin pisarlo. Centrado
 * en un grupo de 2 × 2, sus 3 casillas montaban media sobre el muelle en cinco puertos (probador,
 * 2026-12-09). Sin muelle al lado, a lo largo del grupo y en su centro.
 */
export function sitioBarco(
  casillas: readonly (readonly [number, number])[],
  esMuelle: (x: number, y: number) => boolean,
  esAgua?: (x: number, y: number) => boolean,
): SitioBarco {
  const xs = casillas.map(([x]) => x);
  const ys = casillas.map(([, y]) => y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const largo = SUELTOS.barco.medida / 2;
  const ancho = (SUELTOS.barco.medida * ANCHO_BARCO) / 2;
  const aparte = ancho + 0.08;
  const toca = (dx: number, dy: number) => casillas.some(([x, y]) => esMuelle(x + dx, y + dy));
  const enZ = (x: number): SitioBarco => ({ x, z: (y0 + y1) / 2, aLoLargoDeZ: true, medioX: ancho, medioZ: largo });
  const enX = (z: number): SitioBarco => ({ x: (x0 + x1) / 2, z, aLoLargoDeZ: false, medioX: largo, medioZ: ancho });
  const base = toca(-1, 0) ? enZ(x0 - 0.5 + aparte)
    : toca(1, 0) ? enZ(x1 + 0.5 - aparte)
    : toca(0, -1) ? enX(y0 - 0.5 + aparte)
    : toca(0, 1) ? enX(y1 + 0.5 - aparte)
    : y1 - y0 > x1 - x0 ? enZ((x0 + x1) / 2) : enX((y0 + y1) / 2);
  if (!esAgua) return base;
  // Con 9 casillas de largo asomaba a tierra en 7 de los 9 puertos: se corre a lo largo del muelle,
  // lo menos posible, hasta que todo él queda sobre el agua (como mucho 3 casillas).
  for (const d of DESPLAZAMIENTOS) {
    const s = base.aLoLargoDeZ ? { ...base, z: base.z + d } : { ...base, x: base.x + d };
    if (casillasBarco(s).every(([x, y]) => esAgua(x, y))) return s;
  }
  return base;
}

const DESPLAZAMIENTOS = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3];

/** Las casillas que toca la caja del barco (una casilla va de x − 0,5 a x + 0,5). */
export function casillasBarco(b: SitioBarco): [number, number][] {
  const res: [number, number][] = [];
  for (let y = Math.round(b.z - b.medioZ); y <= Math.round(b.z + b.medioZ); y++) {
    for (let x = Math.round(b.x - b.medioX); x <= Math.round(b.x + b.medioX); x++) res.push([x, y]);
  }
  return res;
}

/** Agua para el barco: mar, el propio sitio del barco (`B`) o fuera del mapa. */
export const AGUA_BARCO = new Set<string | undefined>([undefined, '~', 'B']);
