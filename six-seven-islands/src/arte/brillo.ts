// Las brillantes en pantalla (core/brillo.ts): su brillo por especie y su miniatura del Equipo con el
// mismo color que su modelo 3D, que lo pinta el shader de arte/criaturas3d.ts.

import { brilloDeTonos, brilloLinea, colorBrillo, linea, type Brillo } from '../core/brillo';
import { TONO_BRILLO } from '../data/brillo';
import { rutaMiniatura } from './miniaturas';

/** El brillo de una especie: el de su línea (data/brillo.ts). Sin entrada, un tono cualquiera de la paleta. */
export function brilloDe(especie: string): Brillo {
  const l = linea(especie);
  const t = TONO_BRILLO[l];
  return t ? brilloLinea(l, t) : brilloDeTonos(60, 265);
}

/** sRGB (0-255) a lineal, en tabla: la miniatura son 96 × 96 píxeles. */
const LINEAL = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
const SRGB = (c: number): number => Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));

/** Las miniaturas brillantes ya pintadas, por especie: la segunda vez sale al momento. */
const hechas = new Map<string, string>();
const enCurso = new Map<string, Promise<string>>();

/** La miniatura brillante ya hecha, si la hay. */
export function miniaturaBrillanteHecha(especie: string): string | undefined {
  return hechas.get(especie);
}

/** La miniatura de una brillante: la normal, pintada píxel a píxel con colorBrillo. */
export function miniaturaBrillante(especie: string): Promise<string> {
  const ya = enCurso.get(especie);
  if (ya) return ya;
  const p = new Promise<string>((resolver, fallar) => {
    const img = new Image();
    img.onload = () => {
      const lienzo = document.createElement('canvas');
      lienzo.width = img.naturalWidth;
      lienzo.height = img.naturalHeight;
      const ctx = lienzo.getContext('2d', { willReadFrequently: true });
      if (!ctx) return fallar(new Error('sin lienzo 2D'));
      ctx.drawImage(img, 0, 0);
      const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
      const px = datos.data;
      const br = brilloDe(especie);
      for (let i = 0; i < px.length; i += 4) {
        if (px[i + 3] === 0) continue;
        const [r, g, b] = colorBrillo(LINEAL[px[i]], LINEAL[px[i + 1]], LINEAL[px[i + 2]], br);
        px[i] = SRGB(r);
        px[i + 1] = SRGB(g);
        px[i + 2] = SRGB(b);
      }
      ctx.putImageData(datos, 0, 0);
      const url = lienzo.toDataURL('image/png');
      hechas.set(especie, url);
      resolver(url);
    };
    img.onerror = () => fallar(new Error(`sin miniatura de ${especie}`));
    img.src = rutaMiniatura(especie);
  });
  enCurso.set(especie, p);
  p.catch(() => enCurso.delete(especie));
  return p;
}
