import { IcosahedronGeometry, Vector3 } from 'three/webgpu';
import { filo, halo, limita, mezcla, paleta, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const [sombra, grieta, suelo, tierra, barro, arcilla, arena, polvo] = paleta(
  0x351b34, 0x562330, 0x80362a, 0xa54e29, 0xc36a36, 0xe99649, 0xffc674, 0xffdfa1,
);

// Tallar una vez la superficie del terrón. El relieve depende de la posición, así
// los vértices compartidos por caras contiguas siguen coincidiendo al girar.
function relieve() {
  const geo = new IcosahedronGeometry(1, 2);
  const pos = geo.getAttribute('position');
  const caras: Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    const p = new Vector3().fromBufferAttribute(pos, i);
    p.multiplyScalar(1 + 0.143 * Math.sin(13 * p.x + 21 * p.y - 7 * p.z));
    p.y *= 0.83;
    p.x += 0.078 * Math.cos(p.y * 12 + p.z * 7);
    caras.push(p);
  }
  geo.dispose();
  return caras;
}

const caras = relieve();
const a = new Vector3(), b = new Vector3(), c = new Vector3(), normal = new Vector3(), arista = new Vector3();
const eje = new Vector3(0.44, 0.72, -0.58).normalize();
const luz = new Vector3(-0.49, 0.84, 0.24).normalize();

function terron(m: Trazos, x: number, y: number, z: number, r: number, giro: number, alfa: number) {
  if (r <= 0) return;
  for (let i = 0; i < caras.length; i += 3) {
    a.copy(caras[i]).applyAxisAngle(eje, giro);
    b.copy(caras[i + 1]).applyAxisAngle(eje, giro);
    c.copy(caras[i + 2]).applyAxisAngle(eje, giro);
    normal.subVectors(b, a).cross(arista.subVectors(c, a)).normalize();
    if (normal.z < -0.12) continue;
    const l = normal.dot(luz) + Math.sin(i * 4.93) * 0.18;
    const color = l > 0.73 ? arcilla : l > 0.37 ? barro : l > 0.05 ? tierra : l > -0.4 ? suelo : grieta;
    const h = i % 4 === 1 ? 0.24 : 0.055;
    // Un lado hundido y otro iluminado, con placas de distinto tamaño.
    for (const p of [a, b]) {
      m.punto(x + p.x * r, y + p.y * r, z + p.z * r, l < 0 ? sombra : suelo, alfa);
      m.punto(x + mezcla(p.x, c.x, h) * r, y + mezcla(p.y, c.y, h) * r,
        z + mezcla(p.z, c.z, h) * r, l > 0.63 ? arena : color, alfa);
      m.punto(x + c.x * r, y + c.y * r, z + c.z * r, color, alfa);
    }
    m.unir(3);
    if (i % 15 === 0 && normal.z > 0.15) {
      grava(m, x + a.x * r, y + a.y * r, z + a.z * r, r * 0.14, giro + i, alfa);
    }
  }
}

function grava(m: Trazos, x: number, y: number, z: number, r: number, angulo: number, alfa: number) {
  const dx = r * Math.cos(angulo), dy = r * Math.sin(angulo);
  for (let j = 0; j <= 5; j++) {
    const a = j * Math.PI * 0.4, u = Math.cos(a), v = Math.sin(a) * 0.76;
    m.punto(x + dx * u - dy * v, y + dy * u + dx * v, z, j % 3 ? suelo : sombra, alfa);
    m.punto(x - r * 0.18, y + r * 0.29, z + r, j % 2 ? arena : barro, alfa);
    if (j) m.unir();
  }
}

export const terronazo: Dibujo = (m, desde, hasta, dir, f, k) => {
  const t = f.salida, v = f.reaccion;
  const alfa = limita(t * 6) * (1 - v ** 2);
  const x = mezcla(desde.x, hasta.x, t), z = mezcla(desde.z, hasta.z, t);
  const y = mezcla(desde.y, hasta.y, t) + 4.76 * t * (1 - t);
  const signo = Math.sign(dir.x);
  const r = k * (0.32 + t * 0.135) * limita(t * 6);
  halo(m, x, 0.03, z, r * 1.56, r * 1.55, sombra, suelo, alfa * 0.48, true);
  // El polvo queda suspendido mientras las migas se separan de la parábola y caen.
  for (let i = 0; i < 16; i++) {
    const u = (i + 1) / 17, p = t * (1 - u * 0.46);
    const px = mezcla(desde.x, hasta.x, p), pz = mezcla(desde.z, hasta.z, p);
    const py = mezcla(desde.y, hasta.y, p) + 4.76 * p * (1 - p);
    const d = r * (0.78 + 0.39 * Math.sin(7 * i + t * 5));
    const op = alfa * (1 - u) * (1 - v);
    halo(m, px, py + Math.cos(i * 2.4) * r * 0.38, pz, d * 1.53, d, arena, tierra, op * 0.96);
    grava(m, px + 0.25 * Math.cos(i * 5), py + r * Math.sin(i * 2.4) - 0.85 * u * u, pz,
      r * (0.27 - 0.14 * u), i + t * 13, alfa * (1 - u * 0.62));
  }
  terron(m, x, y, z, r * (1 - limita(v * 2.7)), -signo * t * 6.7, alfa);
  if (!f.golpe) return;
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, d = k * (0.24 + v * (0.69 + i % 3 * 0.29));
    const dx = Math.cos(a), dz = Math.sin(a);
    const h = Math.max(0.05, y + 0.16 * Math.sin(i * 5) + v * (0.6 + i % 5 * 0.51) - 2.64 * v * v);
    const s = k * (0.19 + v * 0.41);
    halo(m, x + d * dx, h * 0.73, z + d * dz, s * 1.3, s, polvo, barro, alfa * 0.82);
    grava(m, x + d * dx, h, z + d * dz, k * (0.073 + 0.045 * (i % 3)) * alfa, a + 8 * v, alfa);
    filo(m, x + d * dx, h, z + d * dz, dx * 0.15, (h - y) * 0.24, 0.027 * k, barro, polvo, alfa);
  }
};
