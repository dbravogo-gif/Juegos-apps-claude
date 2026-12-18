import { blanco, brillo, halo, limita, mezcla, paleta, tau, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [fondo, azul, agua, claro, espuma] = paleta(0x074591, 0x0086db, 0x00d3e8, 0x77faff, 0xeeffff);

// Las gotas giran con la dirección de salida y se alargan al separarse.
function gota(m: Trazos, x: number, y: number, z: number, dx: number, dy: number, r: number, alfa: number) {
  const d = r / Math.max(0.001, Math.hypot(dx, dy));
  for (let j = 0; j <= 5; j++) {
    const t = j / 5;
    const px = x + dx * (t - 0.53), py = y + dy * (t - 0.53);
    const w = 2 * Math.sqrt(t * (1 - t)) * d * (0.44 + t);
    m.punto(px - dy * w, py + dx * w, z, azul, alfa);
    m.punto(px, py, z + r, t > 0.7 ? claro : agua, alfa);
    m.punto(px + dy * w * 0.62, py - dx * w * 0.62, z, espuma, alfa);
    if (j) m.unir(3);
  }
}

// La lámina que sale del golpe se abre en copa. Las puntas lanzan el rocío y
// el borde se desploma antes de que desaparezca el reflejo del charco.
function salpicar(m: Trazos, x: number, y: number, z: number, k: number, v: number) {
  const alfa = 1 - v ** 2;
  const r = k * (0.24 + 0.82 * v);
  const cae = y * (1 - limita(v * 1.8));
  halo(m, x, 0.031, z, r * 1.47, r * 1.3, claro, azul, alfa * 0.82, true);
  m.aro(x, 0.045, z, r * 1.18, 0.055, espuma, alfa * 0.8, true);
  for (let i = 0; i <= 76; i++) {
    const a = i * tau / 76;
    const dx = Math.cos(a), dz = Math.sin(a);
    const ola = 0.5 + 0.5 * Math.cos(9 * a + Math.cos(a * 3) * 1.8);
    const h = (0.41 + 0.62 * ola ** 3) * (1 - 0.38 * dz) * k * (0.5 + 0.64 * Math.sin(v * Math.PI)) * alfa;
    for (const u of [0, 0.23, 0.63, 0.91, 1]) {
      const radio = r * (0.34 + 0.53 * Math.sqrt(u)) + k * (0.15 + ola * 0.19) * u ** 3;
      const c = u === 1 ? blanco : u > 0.88 ? claro : u > 0.4 ? agua : azul;
      m.punto(x + dx * radio, 0.057 + cae + u * h, z + dz * radio, c, alfa * (u === 1 ? 1 : 0.76));
    }
    if (i) m.unir(5);
  }
  for (let i = 0; i < 29; i++) {
    const a = i * 2.4, dx = Math.cos(a);
    const d = k * (0.27 + v * (0.88 + i % 4 * 0.26));
    const alto = 1.12 + i % 6 * 0.44;
    const h = y + v * alto - 3.28 * v * v;
    if (h < 0.042) continue;
    const s = k * (0.027 + 0.017 * (i % 4)) * alfa;
    gota(m, x + d * dx, h, z + d * Math.sin(a), s * dx * 2.7, s * (alto - 6.56 * v), s, alfa);
  }
}

export const remojon: Dibujo = (m, a, b, dir, f, k) => {
  const t = f.salida, v = f.reaccion;
  const alfa = limita(t * 7) * (1 - limita(v * 1.76));
  const largo = Math.min(t, 0.365) * (1 - v);
  const altura = (u: number) => mezcla(a.y, b.y, u) + 2.44 * u * (1 - u);
  const x = mezcla(a.x, b.x, t), y = altura(t), z = mezcla(a.z, b.z, t);
  const signo = Math.sign(dir.x);
  const r = k * (0.29 + 0.225 * t) * alfa;
  if (alfa > 0) {
    halo(m, x, 0.024, z, 0.78 * k, 0.55 * k, azul, agua, alfa * 0.28, true);
    // La cabeza redondeada rompe en dos crestas irregulares sobre la cola.
    // Los reflejos se deslizan en sentido opuesto al avance del agua.
    for (let i = 0; i <= 48; i++) {
      const s = i / 48, u = t - largo * s;
      const oleaje = Math.sin(22 * s - 8 * t);
      const h = Math.sqrt(1 - (1 - s) ** 16) * (1 - s) ** 0.76 * (1 + 0.116 * oleaje + 0.048 * Math.sin(66 * s + t * 17));
      const w = r * h;
      const px = mezcla(a.x, b.x, u) + signo * r * (1 - s) ** 4;
      const py = altura(u) + s * r * Math.cos(13 * s - t * 9) * 0.36;
      const pz = mezcla(a.z, b.z, u);
      const linea = (q: number, d: number, c: typeof agua, op: number) =>
        m.punto(px, py + w * q, pz + w * d, c, alfa * op);
      linea(-1, 0, fondo, 0.9);
      linea(-0.88, 0.32, claro, 1);
      linea(-0.68, 0.68, azul, 0.94);
      linea(-0.22, 0.88, agua, 0.81);
      linea(0.14 + oleaje * 0.22, 0.95, claro, 0.96);
      linea(0.37 + oleaje * 0.21, 0.88, azul, 0.79);
      linea(0.7, 0.66, agua, 0.94);
      linea(0.85, 0.42, espuma, 1);
      linea(1, 0, claro, 0.87);
      if (i) m.unir(9);
    }
    for (const lado of [-1, 1]) {
      for (let i = 0; i <= 42; i++) {
        const s = i / 42, u = t - largo * s;
        const ola = Math.sin(s * 21 - t * 11) + 0.45 * Math.sin(s * 41 - lado * t * 6);
        const espuma = 0.51 + 0.24 * Math.sin(14 * s + 8 * t) + 0.22 * Math.sin(67 * s + t * 18);
        const px = mezcla(a.x, b.x, u);
        const py = altura(u) + s * r * Math.cos(13 * s - t * 9) * 0.36;
        const pz = mezcla(a.z, b.z, u);
        const w = r * (1 - s) ** 0.58 * lado;
        const cresta = 0.86 + s * (0.12 + ola * 0.52);
        m.punto(px, py + w * 0.29, pz, agua, 0);
        m.punto(px, py + w * (cresta - 0.17), pz, agua, alfa);
        m.punto(px, py + w * cresta, pz, claro, alfa);
        m.punto(px, py + w * (cresta + 0.18 * espuma), pz, blanco, alfa);
        if (i) m.unir(4);
      }
    }
    for (let i = 0; i < 38; i++) {
      const u = t - largo * i / 38, ang = i * 2.4 + t * 4.7;
      const d = r * (0.93 + 0.55 * Math.sin(i * 4.27));
      const px = mezcla(a.x, b.x, u) + dir.z * Math.sin(ang) * d;
      const py = altura(u) + d * Math.cos(ang), pz = mezcla(a.z, b.z, u) - dir.x * Math.sin(ang) * d;
      const s = r * (0.028 + 0.032 * (i % 4));
      gota(m, px, py, pz, signo * s * 2.7, s * (0.5 - u) * 3.5, s, alfa);
      if (i % 5 === 0) brillo(m, px, py, pz + s, s * 1.6, blanco, alfa);
    }
    brillo(m, x, y + r * 0.77, z + r, r * 0.31, espuma, alfa);
  }
  if (f.golpe) salpicar(m, b.x, b.y, b.z, k, v);
};
