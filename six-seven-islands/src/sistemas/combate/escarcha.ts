import { blanco, brillo, filo, halo, limita, mezcla, paleta, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [azul, mar, hielo, cristal, nieve] = paleta(0x242466, 0x1762bf, 0x4bddff, 0xb9ffff, 0xf6ffff);

// Caras de un prisma con punta larga. La arista de brillo no está en el
// centro, se desplaza al girar y hace visible el espesor de la pieza.
function aguja(m: Trazos, x: number, y: number, z: number, dx: number, dy: number,
    r: number, giro: number, alfa: number) {
  const d = 1 / Math.max(0.001, Math.hypot(dx, dy));
  const ux = dy * d, uy = -dx * d;
  const corte = Math.sin(giro) * 0.3;
  for (const t of [0, 0.13, 0.34, 1]) {
    const w = t === 0 ? 0.18 : t === 0.13 ? 1 : t === 0.34 ? 0.81 : 0;
    const px = x + dx * t, py = y + dy * t;
    const punto = (u: number, v: number, c: typeof hielo) =>
      m.punto(px + ux * u * w * r, py + uy * u * w * r, z + v * w * r, c, alfa);
    punto(-1, 0, azul);
    punto(-0.88, 0.22, nieve);
    punto(-0.64, 0.51, t === 0.34 ? mar : hielo);
    punto(corte, 1, t === 0.13 ? cristal : azul);
    punto(corte + 0.09, 1, blanco);
    punto(0.75, 0.5, t === 0.34 ? hielo : nieve);
    punto(1, 0, mar);
    if (t) m.unir(7);
  }
}

function copo(m: Trazos, x: number, y: number, z: number, r: number, ang: number, alfa: number) {
  for (let j = 0; j < 3; j++) {
    const a = ang + j * Math.PI / 3;
    filo(m, x, y, z, Math.cos(a) * r, Math.sin(a) * r, r * 0.16, cristal, blanco, alfa);
  }
}

export const carambano: Dibujo = (m, _, b, dir, f, k) => {
  const t = f.salida, v = f.reaccion;
  const nace = limita(t * 3.8);
  const cae = limita((t - 0.23) / 0.77) ** 2.4;
  const alfa = nace * (1 - v);
  const sentido = Math.sign(dir.x);
  // La plataforma del jugador está mucho más cerca de la cámara. Dejar aire por
  // encima de la corona cuando cae sobre ella, también en criaturas altas.
  const espacio = Math.max(0.9, (dir.z > 0 ? 2.55 : 3.86) - b.y);
  const largo = Math.min(k * 1.86, espacio * 0.56);
  const y = b.y + (1 - cae) * Math.min(1.65, espacio - largo);
  const x = b.x - sentido * 0.55 * (1 - cae);
  const z = b.z + k * 0.47;
  const h = largo * nace * (1 - limita(v * 2.85));
  const dx = sentido * h * 0.22;
  halo(m, b.x, 0.028, b.z, k * (0.32 + t * 0.52), k * 0.77, azul, hielo, alfa * 0.78, true);
  halo(m, x - dx * 0.65, y + h * 0.65, z, 0.76 * k, h, cristal, hielo, alfa * 0.72);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4 + t * 2, d = (0.32 + i % 4 * 0.1) * k;
    const px = x - dx * 0.72 + Math.cos(a) * d;
    const py = y + (i % 7) * 0.16 * largo + v;
    const l = h * 0.29 * cae;
    filo(m, px, py, z, -l * sentido * 0.22, l, 0.017 * k, hielo, blanco, alfa);
    copo(m, px, py, z + Math.sin(a) * d, k * (0.04 + 0.058 * (i % 2)), a, alfa);
  }
  if (h > 0) {
    // La corona se abre al formarse y sus fragmentos convergen al caer.
    for (let i = -3; i <= 3; i++) {
      if (!i) continue;
      const l = Math.abs(i), lateral = h * (0.89 - 0.14 * l);
      const offset = h * (0.17 + 0.11 * (1 - cae)) * i;
      const px = x - dx + offset, py = y + h * (0.96 - l * 0.09 + 0.06 * Math.sin(i * 5));
      aguja(m, px, py, z - 0.18 * l, dx * 0.75 - offset * 0.48, -lateral,
        h * (0.16 - l * 0.02), t * 4 + i, alfa);
      brillo(m, px, py, z - 0.1 * l, k * 0.105, blanco, alfa);
    }
    aguja(m, x - dx, y + h, z, dx, -h, 0.225 * h, t * 5, alfa);
    // Dos cintas de nieve cruzan por delante y por detrás de las facetas.
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j <= 26; j++) {
        const s = j / 26, a = s * 4.7 + i * Math.PI + t * 6;
        const radio = h * (0.36 + s * 0.44);
        const px = x - dx * s + radio * Math.cos(a), py = y + s * h;
        const pz = z + radio * Math.sin(a);
        const w = Math.sin(s * Math.PI) * k;
        m.punto(px, py - w * 0.085, pz, hielo, 0);
        m.punto(px, py, pz, blanco, alfa);
        m.punto(px, py + w * 0.034, pz, mar, alfa);
        if (j) m.unir(3);
      }
    }
    brillo(m, x - dx + h * 0.16, y + h * 0.83, z + 0.42, k * 0.21, cristal, alfa);
    brillo(m, x - dx * 0.54 - h * 0.1, y + h * 0.54, z + 0.4, k * 0.14, nieve, alfa);
  }
  if (!f.golpe) return;
  // En el golpe el prisma se parte en astillas, que después caen por su peso.
  halo(m, x, y, z, k * 1.16, k * 0.86, blanco, hielo, alfa * 0.91);
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4, d = k * (0.38 + v * (0.81 + i % 4 * 0.29));
    const px = x + d * Math.cos(a), py = y + d * Math.sin(a) * 0.7 + v * (1 - 1.53 * v);
    const l = (0.22 + i % 3 * 0.15) * k * alfa;
    if (py < 0.04) continue;
    aguja(m, px, py, z, Math.cos(a + v) * l, Math.sin(a + v) * l, l * 0.32, a, alfa);
    if (i % 3 === 0) brillo(m, px, py + 0.11, z + 0.21, 0.15 * k, nieve, alfa);
  }
};

// Crecen nervios sobre una placa de hielo. El vaho sigue el frente de congelación,
// las hojas de cristal se abren a los lados y dejan libre el centro al llegar.
export const escarcha: Dibujo = (m, a, b, dir, f, k) => {
  const t = f.salida, v = f.reaccion;
  const alfa = limita(t * 7) * (1 - v ** 2);
  const ancho = (u: number) => k * (0.32 + u * 1.03 + 0.105 * Math.cos(u * 39)) * limita((t - u) * 13);
  for (let j = 0; j <= 46; j++) {
    const u = j * t / 46;
    const x = mezcla(a.x, b.x, u), z = mezcla(a.z, b.z, u);
    const r = ancho(u);
    for (let i = -4; i <= 4; i++) {
      const q = Math.abs(i), d = r * (i * 0.25 + 0.084 * Math.sin(u * 23 + i * 1.4));
      const veta = Math.cos(49 * u - q * 1.38);
      const c = q === 4 ? azul : q === 0 ? nieve : veta > 0.53 ? cristal : q === 3 ? mar : hielo;
      m.punto(x + dir.z * d, 0.038 + (4 - q) * 0.011, z - dir.x * d, c, alfa * (q === 4 ? 0 : 0.86));
    }
    if (j) m.unir(9);
  }
  for (let i = 0; i < 20; i++) {
    const u = (i + 1) / 22, crece = limita((t - u) * 10);
    if (!crece) break;
    const lado = i % 2 ? 1 : -1;
    const d = lado * ancho(u) * 0.68;
    const x = mezcla(a.x, b.x, u) + dir.z * d, z = mezcla(a.z, b.z, u) - dir.x * d;
    const h = k * (0.19 + u * (0.63 + 0.31 * Math.sin(i * 5))) * crece * (1 - v * 0.64);
    aguja(m, x, 0.04, z, h * (dir.x * 0.24 + dir.z * lado * 0.77), h, h * 0.32, i, alfa);
    // Las ramas de hielo crecen desde el nervio central hacia fuera.
    for (let j = 0; j <= 4; j++) {
      const radio = d * (j / 2);
      const avance = h * j * 0.24;
      const px = x + dir.z * (radio - d) + dir.x * avance;
      const pz = z - dir.x * (radio - d) + dir.z * avance;
      const w = h * 0.12 * (4 - j);
      m.punto(px - dir.x * w, 0.082, pz - dir.z * w, mar, alfa * 0.7);
      m.punto(px, 0.094, pz, nieve, alfa);
      m.punto(px + dir.x * w, 0.088, pz + dir.z * w, cristal, alfa * 0.45);
      if (j) m.unir(3);
    }
    brillo(m, x, h * 0.86, z, 0.1 * k * crece, cristal, alfa * (0.54 + 0.45 * Math.cos(i * 3 + t * 23)));
  }
  for (let i = 0; i < 8; i++) {
    const u = t * (1 - i * 0.044), d = k * Math.sin(i * 2.4 + t * 3) * 0.55 * u;
    const x = mezcla(a.x, b.x, u) + dir.z * d, z = mezcla(a.z, b.z, u) - dir.x * d;
    const r = (0.28 + 0.37 * u) * k;
    const y = 0.18 + (i % 3) * 0.105 + v * 0.49;
    halo(m, x, y, z, r * 1.34, r * 0.88, nieve, hielo, alfa * 0.46);
    copo(m, x, y + k * (0.22 + 0.28 * Math.sin(i * 5 + t * 4)), z, k * (0.07 + 0.055 * (i % 2)), i + t * 3, alfa);
  }
  // El frente de hielo dibuja una estrella de seis ramas sobre el suelo.
  const cristaliza = limita((t - 0.64) / 0.36);
  if (cristaliza) {
    const radio = k * (1.36 + v * 0.37) * cristaliza;
    halo(m, b.x, 0.052, b.z, radio * 1.24, radio * 1.24, hielo, azul, alfa * 0.88, true);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.19;
      const dx = Math.cos(a) * radio, dz = Math.sin(a) * radio;
      for (let j = -2; j <= 2; j++) {
        const u = j ? 0.28 + Math.abs(j) * 0.19 : 0;
        for (let l = 0; l <= 2; l++) {
          const s = l / 2, d = u + s * (j ? 0.24 : 1);
          const lateral = s * Math.sign(j) * 0.22, w = l === 1 ? (j ? 0.049 : 0.091) : 0;
          const x = b.x + dx * d - dz * lateral, z = b.z + dz * d + dx * lateral;
          m.punto(x - dz * w, 0.105, z + dx * w, mar, alfa);
          m.punto(x, 0.13, z, blanco, alfa);
          m.punto(x + dz * w, 0.105, z - dx * w, cristal, alfa);
          if (l) m.unir(3);
        }
      }
      brillo(m, b.x + dx, 0.12, b.z + dz, k * 0.14 * cristaliza, blanco, alfa);
    }
  }
  if (!f.golpe) return;
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4;
    const r = (0.77 + v * 0.54) * k;
    const x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r;
    const h = (0.96 - Math.sin(a) * 0.61) * Math.min(k, b.y * 1.37) * (0.73 + Math.sin(v * Math.PI) * 0.44);
    aguja(m, x, 0.04, z, Math.cos(a) * h * 0.43, h, h * 0.24, i, alfa);
  }
};
