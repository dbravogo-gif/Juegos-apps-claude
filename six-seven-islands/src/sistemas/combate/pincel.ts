import { Color, type Vector3 } from 'three/webgpu';
import type { gestoEn } from './secuencia';
import type { Trazos } from './trazos';

export type Dibujo = (m: Trazos, origen: Vector3, destino: Vector3, dir: Vector3, fase: ReturnType<typeof gestoEn>, escala: number) => void;
export const tau = 2 * Math.PI;
export const limita = (u: number) => Math.min(1, Math.max(0, u));
export const mezcla = (a: number, b: number, u: number) => a + (b - a) * u;
export const paleta = (...tintas: number[]) => tintas.map((c) => new Color(c));
export const blanco = new Color(0xfffef3);

// Mancha de luz, polvo o sombra. Centrar en la superficie que recibe el reflejo.
export function halo(m: Trazos, x: number, y: number, z: number, rx: number, ry: number,
    centro: Color, borde: Color, alfa: number, suelo = false) {
  if (alfa <= 0 || rx <= 0) return;
  for (let j = 0; j <= 16; j++) {
    const a = j * tau / 16;
    const dx = rx * Math.cos(a), dy = ry * Math.sin(a);
    m.punto(x, y, z, centro, alfa);
    m.punto(x + dx * 0.56, suelo ? y : y + dy * 0.56, suelo ? z + dy * 0.56 : z, borde, alfa * 0.51);
    m.punto(x + dx, suelo ? y : y + dy, suelo ? z + dy : z, borde, 0);
    if (j) m.unir(3);
  }
}

// Trazo afilado de perfil romboidal en el plano de cámara.
export function filo(m: Trazos, x: number, y: number, z: number, dx: number, dy: number,
    ancho: number, c: Color, luz: Color, alfa: number) {
  const d = ancho / Math.max(0.001, Math.hypot(dx, dy));
  for (let j = -1; j <= 1; j++) {
    const r = j ? 0 : d;
    m.punto(x + j * dx - dy * r, y + j * dy + dx * r, z, c, alfa);
    m.punto(x + j * dx + dy * r, y + j * dy - dx * r, z, luz, alfa);
    if (j > -1) m.unir();
  }
}

export function brillo(m: Trazos, x: number, y: number, z: number, r: number, c: Color, alfa: number) {
  filo(m, x, y, z, r * 0.81, -r * 0.1, r * 0.19, c, blanco, alfa);
  filo(m, x, y, z, r * 0.16, r * 1.24, r * 0.16, blanco, c, alfa);
}
