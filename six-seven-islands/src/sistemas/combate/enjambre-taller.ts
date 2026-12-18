import { blanco, brillo, filo, halo, limita, mezcla, paleta, tau, type Dibujo } from './pincel';
import type { Trazos } from './trazos';

const perfil = [0, 0.13, 0.27, 0.35, 0.38, 0.34, 0.2, 0.32, 0.39, 0.34, 0.3, 0.26, 0];
const [negro, tinta, miel, sol, azul, ala, rojo, rubi, verde] = paleta(
  0x190f29, 0x45223b, 0xff9513, 0xffe059, 0x328495, 0xc0fbff, 0xd01842, 0xff7882, 0x8bf565,
);

// Cada insecto tiene su propio eje de vuelo. El ala del fondo bate en
// profundidad, la de delante cruza el tórax y ambas se pliegan al picar.
function insecto(m: Trazos, x: number, y: number, z: number, tam: number, sentido: number,
    ang: number, fase: number, op: number, mosca: boolean) {
  const ux = tam * Math.cos(ang) * sentido, uy = tam * Math.sin(ang);
  const vx = -uy * sentido, vy = ux * sentido;
  const punto = (u: number, v: number, h: number, color: typeof miel, alfa = 1) =>
    m.punto(x + u * ux + v * vx, y + u * uy + v * vy, z + h * tam, color, alfa * op);
  const alas = (lado: number) => {
    const giro = fase + lado * 0.54;
    const batido = 0.83 + 0.67 * Math.sin(giro);
    const largo = (mosca ? 1.38 : 1.1) + lado * 0.35;
    for (let j = 0; j <= 9; j++) {
      const t = j / 9, w = Math.sin(t * Math.PI) ** 0.65 * 0.32;
      const u = 0.22 - t * largo, v = 0.18 + t * batido;
      const h = lado * (0.25 + t * (0.91 + 0.51 * Math.cos(giro)));
      punto(u - w, v - w, h, azul, 0.8);
      punto(u - w * 0.78, v - w * 0.78, h, ala, 0.6);
      punto(u + w * 0.38, v + w * 0.38, h, blanco, 0.86);
      punto(u + w, v + w, h, azul, 0.86);
      if (j) m.unir(4);
    }
  };
  alas(-1);
  // Aguijón, abdomen anillado, cintura estrecha y cabeza con ojo compuesto.
  for (let j = 0; j <= 12; j++) {
    const u = j / 6 - 1.16;
    const radio = perfil[j];
    const c = j === 10 ? (mosca ? rojo : azul) : j === 2 || j === 3 || j === 5 || j === 8 ? (mosca ? tinta : miel) : negro;
    punto(u, -radio, 0, negro);
    punto(u, -radio * 0.58, radio, c);
    punto(u, radio * 0.45, radio, c === miel ? sol : c);
    punto(u, radio * 0.8, radio * 0.65, j === 10 ? blanco : c);
    punto(u, radio, 0, negro);
    if (j) m.unir(5);
  }
  alas(1);
  for (let i = 0; i < 3; i++) {
    const u = 0.08 + i * 0.13;
    punto(u, -0.14, 0.16, negro);
    punto(u + 0.11, -0.14, 0.16, negro);
    punto(u + i * 0.22 - 0.31, -0.46, 0.24, negro);
    punto(u + i * 0.22 - 0.24, -0.46, 0.24, negro);
    m.unir();
    punto(u + i * 0.33 - 0.56, -0.7, 0.22, negro);
    punto(u + i * 0.33 - 0.54, -0.7, 0.22, negro);
    m.unir();
  }
  if (mosca) filo(m, x + ux, y + uy, z, ux * 0.42, uy * 0.42, tam * 0.044, negro, rojo, op);
}

function vuelo(mosca: boolean): Dibujo {
  return (m, a, b, dir, f, k) => {
    const t = f.salida, v = f.reaccion, reloj = t + v * 0.58;
    const lado = Math.sign(dir.x) || 1;
    const op = limita(t * 7) * (1 - v ** 3);
    const cantidad = mosca ? 5 : 12;
    for (let i = 0; i < cantidad; i++) {
      const semilla = i * 2.4;
      const desfase = (i % 4) * 0.068;
      const u = limita((t - desfase) / (1 - desfase));
      if (!u) continue;
      const aleteo = reloj * (32 + i % 3 * 3) + semilla;
      const altura = Math.sin(Math.PI * u);
      const giro = semilla + reloj * (mosca ? 3.8 : 5.2);
      // Los primeros pasan de largo. Solo la punta del grupo llega al centro
      // en el instante de impacto, las otras siluetas enmarcan al objetivo.
      const abre = limita((u - 0.72) * 4);
      const radio = k * (0.31 + altura * 0.39 + v * 0.77 + abre * (i % 4 ? 0.46 : 0.14));
      const ox = Math.cos(giro) * radio;
      const oy = Math.sin(giro) * radio;
      const x = mezcla(a.x, b.x, u) + ox + lado * k * abre * (0.19 - desfase * 2);
      const y = Math.max(0.19, mezcla(a.y, b.y, u) + oy + altura * (mosca ? 0.74 : 0.37) + v * 0.44 + abre * 0.18);
      const z = mezcla(a.z, b.z, u) + Math.sin(semilla + reloj * 3) * radio - abre * 0.24;
      const tam = k * (1 - 0.24 * abre) * (mosca ? 0.215 : 0.148) * (1 + 0.21 * Math.sin(semilla)) * limita(u * 7);
      const ang = 0.35 * Math.cos(giro) + (mosca ? 0.57 : 0.24) * Math.cos(Math.PI * u);
      insecto(m, x, y, z, tam, lado, ang, aleteo, op, mosca);
    }
    if (!f.golpe) return;
    if (mosca) {
      // La estela de Jején vuelve hacia el usuario. En el taller se representa el drenaje.
      for (let i = 0; i < 7; i++) {
        const u = limita(v * 1.55 - i * 0.09);
        const x = mezcla(b.x, a.x, u), z = mezcla(b.z, a.z, u);
        const y = mezcla(b.y, a.y, u) + Math.sin(u * Math.PI) * (0.52 + 0.16 * Math.sin(i * 5));
        const r = k * 0.22 * Math.sin(u * Math.PI);
        halo(m, x, y, z, r, r, rubi, rojo, op);
        brillo(m, x, y, z, r * 0.53, blanco, op);
      }
    } else {
      for (let i = 0; i < 15; i++) {
        const ang = i * tau / 15 + v * 0.16;
        const r = k * (0.32 + v * 0.74 + i % 3 * 0.12);
        const dx = Math.cos(ang), dy = Math.sin(ang);
        filo(m, b.x + dx * r, b.y + dy * r, b.z + 0.27, dx * 0.15, dy * 0.15, 0.044, verde, sol, op);
      }
    }
  };
}

export const enjambre = vuelo(false);
export const jejen = vuelo(true);
