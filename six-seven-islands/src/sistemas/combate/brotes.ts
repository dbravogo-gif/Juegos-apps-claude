import { blanco, brillo, filo, halo, limita, mezcla, paleta, tau, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [sombra, jade, hoja, lima, sol, uva, rosa, miel] = paleta(
  0x073734, 0x019272, 0x50c731, 0xcaf74c, 0xfffca8, 0x620d6c, 0xff3499, 0xffb526,
);

// Dos caras separadas por un nervio curvo. El envés se estrecha al girar.
function foliolo(m: Trazos, x: number, y: number, z: number, dx: number, dy: number, op: number, oscuro: boolean) {
  for (let j = 0; j <= 5; j++) {
    const t = j / 5, h = Math.sin(t * Math.PI);
    const u = x + dx * t - dy * h * 0.13, v = y + dy * t + dx * h * 0.13;
    m.punto(u - dy * h * 0.24, v + dx * h * 0.24, z, oscuro ? jade : lima, op);
    m.punto(u, v, z, oscuro ? hoja : sol, op);
    m.punto(u + dy * h * 0.19, v - dx * h * 0.19, z, oscuro ? sombra : jade, op);
    if (j) m.unir(3);
  }
}

function curva(s: number, fila: number, boveda: boolean, v: number) {
  const arco = boveda ? Math.sin(s * (3.53 - fila * 0.2)) : Math.sin(s * 1.67);
  return 0.25 + 0.77 * arco + 0.12 * fila + 0.12 * v * s;
}

// Monteverde abre helechos desde el suelo. En Laurisilva las ramas se arquean
// hacia dentro, dejando el centro libre para que se lea la reacción del rival.
function bosque(boveda: boolean): Dibujo {
  return (m, _, p, __, f, k) => {
    const t = f.salida, v = f.reaccion, op = limita(t * 6) * (1 - v * v);
    const r = k * Math.max(0.78, Math.min(1.48, p.y / 0.62));
    const suelo = Math.max(0.04, p.y - r * 0.86);
    halo(m, p.x, suelo, p.z, r * t * 1.65, r * t * 1.2, lima, jade, op, true);
    for (let i = 0; i < (boveda ? 6 : 4); i++) {
      const lado = i % 2 ? 1 : -1, fila = Math.floor(i / 2);
      const crece = limita((t - fila * 0.105) * 1.38);
      if (!crece) continue;
      const z = p.z + r * (fila * 0.48 - 0.59);
      const alto = (boveda ? 2.37 : 1.73) - fila * 0.35 + lado * 0.06;
      for (let j = 0; j <= 12; j++) {
        const s = j / 12 * crece;
        const x = p.x + lado * r * curva(s, fila, boveda, v);
        const y = suelo + r * alto * (s + Math.sin(s * Math.PI) * 0.13 - v * s * 0.15);
        const w = r * (0.085 - 0.08 * s);
        m.punto(x - w, y, z, sombra, op);
        m.punto(x, y, z, hoja, op);
        m.punto(x + w, y, z, lima, op);
        if (j) m.unir(3);
      }
      for (let j = 1; j <= 9; j++) {
        const s = j / 10, tam = r * limita((crece - s) * 9) * (0.54 - s * 0.21);
        if (!tam) continue;
        const x = p.x + lado * r * curva(s, fila, boveda, v);
        const y = suelo + r * alto * (s + Math.sin(s * Math.PI) * 0.13 - v * s * 0.15);
        foliolo(m, x, y, z, lado * tam * (j % 2 ? 1 : -0.81), tam * (0.44 + 0.32 * Math.sin(j + v * 3 + lado) - (boveda ? s * s : 0)), op, boveda);
      }
    }
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4 + t * 2 + v, h = (i * 0.37 + t * 0.65 + v * 0.28) % 1;
      const x = p.x + r * Math.cos(a) * (0.65 + h), y = suelo + r * h * (boveda ? 3 : 2);
      const z = p.z + r * Math.sin(a), tam = r * Math.sin(h * Math.PI);
      if (i % 2) brillo(m, x, y, z, tam * 0.095, sol, op);
      else foliolo(m, x, y, z, tam * 0.24 * Math.sin(a * 3), tam * 0.15, op, false);
    }
  };
}
export const monteverde = bosque(false);
export const laurisilva = bosque(true);

// Tres púas con facetas de ámbar y veneno que convergen en abanico.
export const espina: Dibujo = (m, p, q, dir, f, k) => {
  const v = f.reaccion, op = 1 - v * v;
  for (let i = -1; i <= 1; i++) {
    const t = limita(f.salida * 1.14 - Math.abs(i) * 0.14);
    if (!t) continue;
    const arco = i < 0 ? -Math.max(0, Math.min(0.67, p.y - 0.14, q.y - 0.14)) : i * 0.67;
    const dx = q.x - p.x, dy = q.y - p.y + arco * Math.PI * Math.cos(t * Math.PI);
    const x = mezcla(p.x, q.x, t), y = mezcla(p.y, q.y, t) + arco * Math.sin(t * Math.PI);
    const z = mezcla(p.z, q.z, t);
    const l = k * limita(t * 6) * (1 - v) / Math.max(0.1, Math.hypot(dx, dy));
    const u = dx * l, w = dy * l;
    for (let j = 0; j <= 8; j++) {
      const s = j / 8, ancho = Math.sin(s * Math.PI) * 0.065;
      const cx = x - u * s * 1.38, cy = y - w * s * 1.38;
      m.punto(cx - w * ancho, cy + u * ancho, z, rosa, 0);
      m.punto(cx, cy, z, rosa, op * (1 - s));
      m.punto(cx + w * ancho, cy - u * ancho, z, uva, 0);
      if (j) m.unir(3);
    }
    filo(m, x - u * 0.32, y - w * 0.32, z, u * 0.34, w * 0.34, l * 0.1 * Math.abs(dx), uva, miel, op);
    filo(m, x - u * 0.27, y - w * 0.27, z, u * 0.29, w * 0.29, k * 0.027, rosa, blanco, op);
  }
  if (!f.golpe) return;
  const z = q.z - dir.z * 0.31;
  halo(m, q.x, q.y, z, k * 0.68, k * 0.68, sol, rosa, op);
  for (let i = 0; i < 13; i++) {
    const a = i * tau / 13, r = k * (0.19 + v * 0.73 + (i % 3) * 0.13);
    const x = Math.cos(a), y = Math.sin(a);
    filo(m, q.x + x * r, q.y + y * r - v * v * 0.38, z, x * 0.16, y * 0.16, 0.046, i % 2 ? uva : rosa, sol, op);
  }
};
