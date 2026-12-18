import { blanco, brillo, limita, mezcla, paleta, tau, type Dibujo } from './pincel';

const [aire, eco, celeste, oro] = paleta(0x256587, 0x3fbfbe, 0xbafffb, 0xffcd61);

// El silbido viaja en tres pulsos de distinta altura. La vibración se propaga
// por el borde de cada frente y se abre en dos medias lunas al disiparse.
export const silbo: Dibujo = (m, a, b, dir, f, k) => {
  const t = f.salida + 0.52 * f.reaccion;
  for (let i = 0; i < 3; i++) {
    const u = t - i * 0.143;
    if (u <= 0 || u >= 1.22) continue;
    const p = limita(u), v = limita((u - 1) / 0.22);
    const x = mezcla(a.x, b.x, p), z = mezcla(a.z, b.z, p);
    const y = mezcla(a.y, b.y, p) + 0.21 * Math.sin(p * Math.PI) + Math.sin(i * 4) * 0.13;
    const r = k * (0.094 + (0.61 - 0.079 * i) * p + v * 0.48);
    const alfa = limita(u * 7) * (1 - v) * (1 - f.reaccion);
    for (let j = 0; j <= 56; j++) {
      const ang = j * tau / 56;
      const c = Math.cos(ang), s = Math.sin(ang);
      const vibracion = 0.037 * Math.sin(ang * 7 + t * 24 + i) + 0.023 * Math.sin(ang * 12 - i - t * 16);
      const d = r * (1 + vibracion);
      const cresta = 0.5 + 0.5 * Math.cos(ang * 2 + i * 3.2 - t * 9);
      const w = Math.min(r * 0.29, k * (0.035 + cresta * 0.063));
      const op = alfa * (0.57 + 0.43 * cresta) * (1 - v * (1 - cresta));
      const punto = (q: number, color: typeof aire, fuerza: number) => {
        const radio = d + q * w;
        m.punto(x + dir.z * c * radio, y + s * radio, z - dir.x * c * radio, color, fuerza * op);
      };
      punto(-2.2, eco, 0);
      punto(-0.74, aire, 0.86);
      punto(-0.29, eco, 1);
      punto(0.08, blanco, 1);
      punto(0.55, i === 1 ? oro : celeste, 0.9);
      punto(1.37, eco, 0);
      if (j) m.unir(6);
    }
    const ang = t * 8 + i * 3;
    brillo(m, x + dir.z * r * Math.cos(ang), y + r * Math.sin(ang), z - dir.x * r * Math.cos(ang), r * 0.21, blanco, alfa);
  }
  // Dos ondas de presión a distintas frecuencias conectan los pulsos.
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j <= 56; j++) {
      const u = j / 56, p = limita(t - 0.55 * u);
      const ang = u * (i ? 18 : 13) + i * 4.1 + t * 7;
      const amp = Math.sin(Math.PI * u) * k * (0.11 + 0.19 * p);
      const x = mezcla(a.x, b.x, p), z = mezcla(a.z, b.z, p);
      const y = mezcla(a.y, b.y, p) + 0.21 * Math.sin(p * Math.PI) + amp * Math.sin(ang);
      const alfa = (1 - f.reaccion) * limita(p * 4) * Math.sin(u * Math.PI);
      const d = 0.157 * amp;
      m.punto(x, y - d, z, i ? aire : eco, alfa);
      m.punto(x, y, z, blanco, alfa);
      m.punto(x, y + d, z, i ? oro : celeste, alfa);
      if (j) m.unir(3);
    }
  }
};
