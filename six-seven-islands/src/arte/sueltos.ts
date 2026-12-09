/**
 * Los modelos sueltos de Meshy del autor (2026-12-09), en `public/modelos/`: animales y vehículos.
 * - `medida`: el alto o el largo, en casillas; los animales, algo mayores que en la realidad para que
 *   se lean desde la cámara; la guagua, lo que ocupaba la del kit, y el barco, algo más (con dos
 *   casillas se veía menor que las barcas).
 * - `clip`: la animación que repite (la cabra y el camello comen). Con `quieto`, se queda en su
 *   primer fotograma: el buey solo trae la de andar.
 * - `frente`: el giro que pone su morro hacia +x, como las piezas del kit.
 */
export type Suelto = 'cabra' | 'gallotia' | 'camello' | 'buey' | 'barco' | 'guagua';
export const SUELTOS: Record<Suelto, { ruta: string; medida: number; eje: 'alto' | 'largo'; clip: string | null; quieto?: boolean; frente?: number }> = {
  cabra: { ruta: 'animales/cabra.glb', medida: 0.75, eje: 'alto', clip: 'fawn_idle01' },
  gallotia: { ruta: 'animales/gallotia.glb', medida: 0.62, eje: 'largo', clip: null },
  camello: { ruta: 'animales/camello.glb', medida: 1.3, eje: 'alto', clip: 'fox_mon_xiaohuli_01_xiuwen' },
  buey: { ruta: 'animales/buey.glb', medida: 1.1, eje: 'largo', clip: 'cattle_Fwalk', quieto: true, frente: Math.PI / 2 },
  barco: { ruta: 'vehiculos/barco.glb', medida: 3, eje: 'largo', clip: null, frente: Math.PI },
  guagua: { ruta: 'vehiculos/guagua.glb', medida: 2.5, eje: 'largo', clip: null, frente: Math.PI },
};
