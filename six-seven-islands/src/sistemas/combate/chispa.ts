import { blanco, brillo, filo, halo, limita, mezcla, paleta, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [borde, ambar, oro, luz] = paleta(0xcc5221, 0xff9609, 0xffdd13, 0xfffe99);

// Cada tramo tiene su propia normal en pantalla. Incluso los quiebros casi
// verticales conservan el núcleo blanco y la corona ámbar sobre el jable.
function tramo(m: Trazos, x: number, y: number, z: number, px: number, py: number,
    pz: number, w: number, ancho: number, alfa: number) {
  const d = 1 / Math.max(0.001, Math.hypot(px - x, py - y));
  const ux = (py - y) * d, uy = (x - px) * d;
  for (let j = 0; j <= 1; j++) {
    const a = j ? px : x, b = j ? py : y, c = j ? pz : z;
    const r = j ? ancho : w;
    const dx = ux * r, dy = uy * r;
    m.punto(a - dx * 3.8, b - dy * 3.8, c, ambar, 0);
    m.punto(a - dx * 1.33, b - dy * 1.33, c, borde, alfa * 0.78);
    m.punto(a - dx * 0.73, b - dy * 0.73, c, oro, alfa);
    m.punto(a, b, c, blanco, alfa);
    m.punto(a + dx * 0.67, b + dy * 0.67, c, luz, alfa);
    m.punto(a + dx * 1.25, b + dy * 1.25, c, ambar, alfa);
    m.punto(a + dx * 3.8, b + dy * 3.8, c, oro, 0);
  }
  m.unir(7);
}

function descarga(m: Trazos, x: number, y: number, z: number, dx: number, dy: number,
    r: number, fase: number, alfa: number) {
  const d = 1 / Math.max(0.001, Math.hypot(dx, dy));
  const ux = dy * d, uy = -dx * d;
  let a = x, b = y;
  for (let i = 1; i <= 5; i++) {
    const t = i / 5;
    const salto = (Math.sin(i * 1.74 + fase) + 0.62 * Math.sin(i * 4.67 - fase * 0.71)) * Math.sin(t * Math.PI);
    const px = x + dx * t + ux * salto * r * 2.67;
    const py = y + dy * t + uy * salto * r * 2.67;
    const w = r * (1 - 0.88 * t);
    tramo(m, a, b, z, px, py, z, w + r * 0.18, w, alfa);
    a = px;
    b = py;
  }
}

export const chispa: Dibujo = (m, a, b, dir, f, k) => {
  const t = f.salida, v = f.reaccion, reloj = t + v * 0.55;
  const alfa = limita(t * 9) * (1 - v ** 2);
  const x = mezcla(a.x, b.x, t), y = mezcla(a.y, b.y, t) + 0.17 * Math.sin(Math.PI * t);
  const z = mezcla(a.z, b.z, t);
  const carga = k * (0.84 + 0.16 * Math.sin(reloj * 39));
  const r = carga * (0.31 + 0.09 * t) * (1 - v);
  const signo = Math.sign(dir.x);
  halo(m, x, 0.035, z, k * 0.84, k * 0.77, luz, ambar, alfa * 0.53, true);

  const largo = Math.min(t, 0.68) * (1 - v);
  let anteriorX = x, anteriorY = y, anteriorZ = z, ancho = r * 0.2;
  for (let i = 1; i <= 28; i++) {
    const u = i / 28, p = t - largo * u;
    const giro = i * 1.29 + reloj * 18;
    const ondula = Math.sin(i * 0.69 - reloj * 9) + 0.64 * Math.cos(i * 2.41 + reloj * 16);
    const h = Math.sin(Math.PI * u) * r;
    const px = mezcla(a.x, b.x, p) + Math.cos(giro) * h * 0.28;
    const py = mezcla(a.y, b.y, p) + 0.17 * Math.sin(Math.PI * p) + h * ondula * 0.85;
    const pz = mezcla(a.z, b.z, p) - h * Math.cos(giro);
    const w = r * (1 - u) * (0.17 + 0.051 * Math.sin(giro));
    tramo(m, anteriorX, anteriorY, anteriorZ, px, py, pz, ancho, w, alfa);
    if (i % 3 === 1) {
      const dx = -signo * r * (0.8 + 0.72 * Math.sin(giro));
      const dy = (i % 2 ? 1 : -1) * r * (1.33 + 0.58 * Math.cos(giro));
      descarga(m, px, py, pz, dx, dy, w * 0.76, giro, alfa);
      brillo(m, px + dx, py + dy, pz, w * 1.54, luz, alfa);
    }
    anteriorX = px;
    anteriorY = py;
    anteriorZ = pz;
    ancho = w;
  }

  // La carga se adelanta a los arcos. Al tocar al receptor se abre a su alrededor.
  const frente = z + (f.golpe ? 0.62 * k : 0.1);
  halo(m, x, y, frente, r * 2.29, r * 2.15, luz, ambar, alfa * 0.92);
  halo(m, x, y, frente, r, r, blanco, oro, alfa);
  brillo(m, x, y, frente, r * 0.87, blanco, alfa);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4 + reloj * 2, dx = Math.cos(a), dy = Math.sin(a);
    const d = f.golpe ? k * (0.17 + v * 0.71) : 0;
    const s = k * (0.23 + i % 4 * 0.11) * (f.golpe ? 1.65 : 1);
    descarga(m, x + d * dx, y + d * dy, frente, s * dx, s * dy, k * 0.044, i + reloj * 22, alfa);
    if (f.golpe) {
      const radio = d + s + 0.12;
      filo(m, x + dx * radio, y + dy * radio, frente, dx * 0.16, dy * 0.16, 0.037, ambar, blanco, alfa);
    }
  }
};
