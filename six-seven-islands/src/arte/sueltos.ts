/**
 * Los modelos sueltos de Meshy del autor (2026-12-09), en `public/modelos/`: animales y vehículos.
 * - `medida`: el alto o el largo, en casillas; los animales, algo mayores que en la realidad para que
 *   se lean desde la cámara; la guagua, sus tres casillas, y el barco, 6 (unas cuatro barcas: con 3,4
 *   parecía poco más que una; autor, 2026-12-09). mar.ts le guarda el sitio (huellaBarcos).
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
  barco: { ruta: 'vehiculos/barco.glb', medida: 6, eje: 'largo', clip: null, frente: Math.PI },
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
export function sitioBarco(casillas: readonly (readonly [number, number])[], esMuelle: (x: number, y: number) => boolean): SitioBarco {
  const xs = casillas.map(([x]) => x);
  const ys = casillas.map(([, y]) => y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const largo = SUELTOS.barco.medida / 2;
  const ancho = (SUELTOS.barco.medida * ANCHO_BARCO) / 2;
  const aparte = ancho + 0.08;
  const toca = (dx: number, dy: number) => casillas.some(([x, y]) => esMuelle(x + dx, y + dy));
  const enZ = (x: number): SitioBarco => ({ x, z: (y0 + y1) / 2, aLoLargoDeZ: true, medioX: ancho, medioZ: largo });
  const enX = (z: number): SitioBarco => ({ x: (x0 + x1) / 2, z, aLoLargoDeZ: false, medioX: largo, medioZ: ancho });
  if (toca(-1, 0)) return enZ(x0 - 0.5 + aparte);
  if (toca(1, 0)) return enZ(x1 + 0.5 - aparte);
  if (toca(0, -1)) return enX(y0 - 0.5 + aparte);
  if (toca(0, 1)) return enX(y1 + 0.5 - aparte);
  return y1 - y0 > x1 - x0 ? enZ((x0 + x1) / 2) : enX((y0 + y1) / 2);
}
