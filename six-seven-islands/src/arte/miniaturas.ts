// Las miniaturas del Equipo (D8, 2026-12-04): la ilustración de cada criatura sin fondo, en 96 × 96,
// hecha con herramientas/miniaturas.py. Van en public/miniaturas/, con la misma ruta que su modelo.
import { MODELO_DE } from '../data/combate-prueba';

/** El archivo de la miniatura de una especie, dentro de public/. */
export const archivoMiniatura = (especie: string): string => `miniaturas/${(MODELO_DE[especie] ?? MODELO_DE['inicial-roca']!).replace(/\.glb$/, '.webp')}`;

/** Su ruta para el navegador. */
export const rutaMiniatura = (especie: string): string => `${import.meta.env.BASE_URL}${archivoMiniatura(especie)}`;
