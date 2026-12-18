import { blanco, brillo, halo, limita, mezcla, paleta, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [oro, limon, ambar, violeta, frio] = paleta(0xffbf17, 0xfff89b, 0xff7110, 0x6143f4, 0xaeebff);

// Desplazamiento de punto medio en varias escalas, con semilla fija por pulso.
// Ningún número aleatorio del combate interviene en la forma de la descarga.
function ruido(n: number) {
  const x = Math.sin(n * 34.173 + 1.57) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

// La rama termina en punta. Cada bifurcación hereda la posición exacta del canal padre.
function arco(m: Trazos, x: number, y: number, z: number, bx: number, by: number, bz: number,
    ancho: number, semilla: number, nivel: number, op: number) {
  const pasos = nivel === 2 ? 64 : nivel === 1 ? 16 : 8;
  const dx = bx - x, dy = by - y, dz = bz - z;
  const longitud = Math.max(0.01, Math.hypot(dx, dy));
  const ux = -dy / longitud, uy = dx / longitud;
  const azul = nivel === 0;
  let anteriorX = x, anteriorY = y;
  let px = 0, py = 0, pz = 0;
  function localizar(u: number) {
    let lateral = 0, avance = 0;
    for (let frecuencia = 1; frecuencia < pasos; frecuencia *= 2) {
      const t = u * frecuencia;
      const peso = (1 - Math.abs(2 * (t - Math.floor(t)) - 1)) / frecuencia ** 0.79;
      const clave = semilla + frecuencia * 7.1 + Math.floor(t);
      lateral += ruido(clave) * peso;
      avance += ruido(clave + 43.27) * peso;
    }
    const radio = longitud * (nivel === 2 ? 0.14 : 0.23);
    px = x + dx * (u + avance * 0.037) + ux * lateral * radio;
    py = y + dy * (u + avance * 0.037) + uy * lateral * radio;
    pz = z + dz * u + avance * radio * 0.45;
  }
  for (let j = 0; j <= pasos; j++) {
    const u = j / pasos;
    localizar(u);
    const grosor = ancho * (1 + ruido(j + semilla) * 0.24) * (nivel === 2 ? 1 : (1 - u) ** 0.68);
    // El núcleo se orienta a la normal local y la luz se desvanece en dos bandas.
    const d = Math.max(0.001, Math.hypot(px - anteriorX, py - anteriorY));
    const nx = j ? (anteriorY - py) / d : ux, ny = j ? (px - anteriorX) / d : uy;
    const punto = (r: number, color: typeof oro, alfa: number) =>
      m.punto(px + nx * r * grosor, py + ny * r * grosor, pz, color, op * alfa);
    punto(-8, azul ? violeta : ambar, 0);
    punto(-2.2, azul ? violeta : ambar, 0.49);
    punto(-1, azul ? frio : oro, 1);
    punto(-0.43, blanco, 1);
    punto(0.43, blanco, 1);
    punto(1, azul ? frio : limon, 1);
    punto(2.2, azul ? violeta : oro, 0.54);
    punto(8, azul ? violeta : ambar, 0);
    if (j) m.unir(8);
    anteriorX = px;
    anteriorY = py;
  }
  // Segunda pasada corta para no interrumpir las tiras de la malla.
  if (!nivel) return;
  const ramas = nivel === 2 ? 6 : 1;
  for (let i = 0; i < ramas; i++) {
    const clave = semilla * 2.71 + i * 19;
    const u = Math.round(pasos * (i + 0.54 + ruido(clave) * 0.28) / ramas) / pasos;
    localizar(u);
    const l = Math.min(1.48, longitud * (nivel === 2 ? 0.26 : 0.61)) * (0.82 + ruido(clave + 2) * 0.36);
    const a = Math.atan2(dy, dx) + (i % 2 ? 1 : -1) * (0.89 + ruido(clave + 3) * 0.57);
    arco(m, px, py, pz, px + Math.cos(a) * l, Math.max(0.04, py + Math.sin(a) * l),
      pz + l * ruido(clave + 5) * 0.44, ancho * 0.59, clave, nivel - 1, op);
  }
}

export const chispa: Dibujo = (m, a, b, _, f, k) => {
  const t = f.salida, v = f.reaccion;
  const semilla = 17 + Math.floor(t * 5 + v * 3);
  const op = limita(t * 8) * (1 - v ** 2);
  const u = Math.min(1, t ** 1.29);
  const x = mezcla(a.x, b.x, u), y = mezcla(a.y, b.y, u) + 0.33 * Math.sin(u * Math.PI);
  const z = mezcla(a.z, b.z, u);
  const cola = 0.08 * u + v * 0.85;
  const pulso = 0.87 + 0.13 * Math.cos(37 * (t + v));
  const ancho = k * 0.054 * pulso * (1 - v * 0.79);
  halo(m, x, 0.04, z, k * 1.4, k * 0.87, limon, ambar, op * 0.65, true);
  halo(m, x, y, z, k * 1.05, k * 0.96, blanco, oro, op * 0.68);
  arco(m, mezcla(a.x, b.x, cola), mezcla(a.y, b.y, cola), mezcla(a.z, b.z, cola),
    x, y, z, ancho, semilla, 2, op);
  const r = k * (f.golpe ? 1.08 : 0.45) * pulso;
  for (let i = 0; i < 10; i++) {
    const ang = i * 2.4 + ruido(i + semilla) * 0.31;
    const d = r * (0.86 + ruido(i * 5) * 0.42);
    const px = x + d * Math.cos(ang), py = Math.max(0.04, y + d * Math.sin(ang));
    const h = z + (f.golpe ? 0.48 : 0.1) * k;
    arco(m, x + (px - x) * v, y + (py - y) * v, h, px, py, h + 0.14 * Math.sin(ang),
      k * 0.048, semilla + i, 0, op);
    brillo(m, px, py, h, k * (0.038 + 0.048 * (i % 3)), limon, op);
  }
  brillo(m, x, y, z + 0.32, k * 0.33 * pulso, blanco, op);
};
