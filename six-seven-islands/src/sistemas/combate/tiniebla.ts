// Los ajustes del taller controlan los velos. El remate identifica el estado incluso en escala de grises.
import { Color, type Vector3 } from 'three/webgpu';
import type { EstadoAlterado } from '../../core/modelo';
import type { gestoEn } from './secuencia';
import { Trazos } from './trazos';

export type Senal = EstadoAlterado | 'ceguera' | 'ahogamiento';
const tintas = (...colores: number[]) => colores.map((c) => new Color(c));
export const ESTILOS = {
  ceguera: { velos: 3, giro: -5.1, apertura: 0.1, tintas: tintas(0x180c38, 0x333333, 0x474747, 0x858585) },
  quemado: { velos: 3, giro: -4.5, apertura: 0.42, tintas: tintas(0x731026, 0xc53217, 0xff751d, 0xfff287) },
  paralizado: { velos: 2, giro: -6.8, apertura: 0.51, tintas: tintas(0xd38301, 0xdc9100, 0xffe23d, 0xfefb41) },
  colera: { velos: 2, giro: 3.4, apertura: 0.54, tintas: tintas(0x570f28, 0xb31031, 0xf83845, 0xffb19d) },
  intoxicado: { velos: 5, giro: 4.2, apertura: 0.28, tintas: tintas(0x26063e, 0x7a219e, 0xbe38f3, 0xc4fc64) },
  ahogamiento: { velos: 5, giro: 8, apertura: 0.35, tintas: tintas(0x053168, 0x1a0a52, 0x01c7fc, 0xc1fffa) },
  envenenado: { velos: 2, giro: 3.6, apertura: 0.31, tintas: tintas(0x351055, 0x7920a4, 0xc25ced, 0x982abc) },
  dormido: { velos: 1, giro: 8, apertura: 0.3, tintas: tintas(0x283069, 0x525dbe, 0xa498f9, 0xfce6ff) },
} satisfies Record<Senal, { velos: number; giro: number; apertura: number; tintas: Color[] }>;

const TAU = Math.PI * 2;
const TRAMOS = 40;
const CANTIDAD = { ahogamiento: 15, quemado: 22, envenenado: 7, intoxicado: 12, dormido: 4, paralizado: 5, colera: 4, ceguera: 0 };

export class SenalEstado extends Trazos {
  // También caben cinco velos y las doce burbujas con anillo doble.
  constructor() { super(3072); }

  colocar(destino: Vector3): void {
    this.malla.position.copy(destino).setY(0);
    this.malla.scale.setScalar(Math.max(0.65, destino.y / 0.62));
  }

  animar(estado: Senal, fase: ReturnType<typeof gestoEn>): void {
    const { viaje, salida, reaccion, sigue } = fase;
    const fuerza = sigue * viaje;
    if (fuerza <= 0) {
      this.malla.visible = false;
      return;
    }
    const { velos, giro, apertura, tintas: c } = ESTILOS[estado];
    this.empezar();
    for (let i = 0; i < velos; i++) {
      for (let j = 0; j <= TRAMOS; j++) {
        const u = j / TRAMOS;
        const ang = TAU * i / velos + u * 4.9 - (salida + reaccion * 0.55) * giro;
        const alto = Math.sin(u * Math.PI) * fuerza;
        const y = 0.09 + (0.25 + 0.84 * u) * viaje + 0.42 * reaccion + 0.06 * Math.sin(ang * 2);
        const r = 0.84 - 0.27 * viaje + apertura * reaccion + 0.15 * Math.cos(ang * 2 + i);
        for (let a = 0; a < 4; a++) {
          const radio = r + a * 0.036 * alto;
          this.punto(radio * Math.cos(ang), y + alto * (a - 1.5) * 0.085, radio * Math.sin(ang),
            c[a], alto * (a === 0 ? 0.13 : 0.93));
        }
        if (j) this.unir(4);
      }
    }

    const t = salida + reaccion * 0.62;
    if (estado === 'ahogamiento') {
      for (let j = 0; j < 2; j++) {
        const v = (t * 0.92 + j * 0.49) % 1;
        this.aro(0, 0.045, 0, 0.52 + 0.77 * v, 0.035, c[2], (1 - v) * fuerza, true);
      }
    }
    for (let i = 0; i < CANTIDAD[estado]; i++) {
      const u = (i * 0.618 + t * 0.74) % 1;
      const a = i * 2.4 + t * 0.45;
      const r = 0.83 + 0.25 * Math.sin(i * 31.7);
      const x = r * Math.cos(a), z = r * Math.sin(a);
      const y = 0.08 + 1.58 * u;
      const f = fuerza * Math.sin(Math.PI * u);
      const s = 0.036 + 0.054 * (0.5 + 0.5 * Math.cos(i * 4.3));
      if (estado === 'quemado') {
        this.punto(x, y, z, c[3], f);
        this.punto(x, y, z, c[3], f);
        this.punto(x - s * 0.54, y + s * 0.74, z, c[1], f);
        this.punto(x + s * 0.62, y + s * 0.61, z, c[3], f);
        this.unir();
        this.punto(x + s * 0.2, y + 2.6 * s, z, c[2], f);
        this.punto(x + s * 0.2, y + 2.6 * s, z, c[2], f);
        this.unir();
      } else if (estado === 'paralizado' || estado === 'colera') {
        this.picos(i, t, fuerza, c, estado === 'paralizado');
      } else if (estado === 'dormido') {
        this.aro(x, y, z, s * 1.5, 0.042, c[2], f, false, 1, 4.7);
      } else {
        const agua = estado === 'ahogamiento';
        const radio = agua ? s : s * 1.33, h = agua ? y : 0.7 * y;
        this.aro(x, h, z, radio, radio, c[2], f * 0.34);
        this.aro(x, h, z, radio, 0.016, c[1], f);
        this.aro(x, h, z, radio * 0.69, 0.018, c[3], f, false, 1.55, estado === 'intoxicado' ? TAU : 1.32);
      }
    }
    this.terminar();
  }

  private picos(i: number, t: number, fuerza: number, c: Color[], electrico: boolean): void {
    const a = electrico ? i * TAU / 5 + 0.67 : 0;
    const x = electrico ? 0.75 + 0.13 * Math.cos(t * 17 + i) : (i - 1.5) * 0.33;
    const h = electrico ? 0 : 1.24 + 0.13 * fuerza - 0.09 * Math.abs(x);
    const puntos = electrico ? RAYO : IRA;
    for (let j = 0; j < puntos.length; j++) {
      const [dx, dy] = puntos[j];
      for (let k = 0; k < 3; k++) {
        const u = x + dx, v = dy + (k - 1) * 0.048;
        this.punto(u * Math.cos(a) - v * Math.sin(a), h + (electrico ? 0.68 : 0) + u * Math.sin(a) + v * Math.cos(a),
          0.4, k === 1 ? c[3] : c[1], fuerza);
      }
      if (j) this.unir(3);
    }
  }
}

const RAYO = [[-0.14, 0], [0.07, 0.11], [0.03, -0.05], [0.36, 0.08]];
const IRA = [[-0.15, 0], [-0.045, -0.05], [0, 0.14], [0.055, -0.04], [0.15, 0.05]];
