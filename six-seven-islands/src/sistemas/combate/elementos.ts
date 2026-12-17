import { Color, type Vector3 } from 'three/webgpu';
import type { gestoEn } from './secuencia';
import { Trazos } from './trazos';

const tau = Math.PI * 2;
const limite = (n: number) => Math.min(1, Math.max(0, n));
const claro = new Color(0xfffadc), oscuro = new Color(0x302336), cielo = new Color(0xa6f7ff);
const frio = new Color(0x2d75af), hoja = new Color(0x489f54), oro = new Color(0xffcb35);
const ceniza = new Color(0x5d4057), fuego = new Color(0xff6623), humo = new Color(0xcaaa81);
type Fase = ReturnType<typeof gestoEn>;

// Piezas tridimensionales de facetas planas para piedras, gotas, cristales, hojas y fragmentos.
// El punto más ancho se desplaza para distinguir una gota de un carámbano.
export class Elementos extends Trazos {
  protected pieza(x: number, y: number, z: number, r: number, h: number, giro: number,
      c: Color, brillo: Color, alfa: number, sesgo = 0, panza = 0): void {
    for (let i = 0; i < 6; i++) {
      const tono = i % 3 === 1 ? brillo : c;
      for (let j = i; j <= i + 1; j++) {
        const a = j * tau / 6 + giro;
        this.punto(x - sesgo, y - h, z, c, alfa * 0.7);
        this.punto(x + r * Math.cos(a), y + h * panza, z + r * Math.sin(a), tono, alfa);
        this.punto(x + sesgo, y + h, z, brillo, alfa);
      }
      this.unir(3);
    }
  }

  private yunque(x: number, y: number, z: number, r: number, alfa: number): void {
    // De la base a la mesa. El cuerno se prolonga solo hacia un lado.
    for (let i = 0; i < 4; i++) {
      for (let j = i; j <= i + 1; j++) {
        const derecha = j === 1 || j === 2;
        for (const [h, izq, der, fondo] of PERFIL) {
          this.punto(x + (derecha ? der : izq) * r, y + h * r,
            z + (j === 1 || j === 4 || !j ? fondo : -fondo) * r, h > 0.62 ? acero : i === 1 ? oscuro : metal, alfa);
        }
      }
      this.unir(PERFIL.length);
    }
    for (let j = 0; j < 2; j++) {
      for (let i = -1; i <= 1; i += 2) this.punto(x + (j ? 0.8 : -1.32) * r, y + r * 0.63, z + i * r * 0.39, acero, alfa);
      if (j) this.unir();
    }
  }

  private gota(x: number, y: number, z: number, r: number, c: Color, brillo: Color, alfa: number): void {
    for (let i = 0; i < 8; i++) {
      for (let m = i; m <= i + 1; m++) {
        const a = m * tau / 8;
        for (let j = 0; j <= 6; j++) {
          const b = (j / 6 - 0.5) * Math.PI, v = Math.sin(b);
          const radio = r * Math.cos(b) * (1 - 0.43 * v);
          const luz = (j === 4 && (m === 2 || m === 3)) || j === 5;
          this.punto(x + radio * Math.cos(a) - 0.32 * r * v, y + r * (v + 0.55 * Math.max(0, v) ** 4),
            z + radio * Math.sin(a), luz ? brillo : c, alfa * 0.89);
        }
      }
      this.unir(7);
    }
  }

  protected caida(id: string, p: Vector3, f: Fase, k: number): void {
    const helado = id === 'granizada' || id === 'carambano' || id === 'alud';
    const lava = id === 'lluvia-de-lava';
    const masa = id === 'caida-de-roque' || id === 'yunque';
    const n = masa || id === 'carambano' ? 1 : id === 'alud' ? 14 : 9;
    const c = helado ? frio : lava ? fuego : oscuro, luz = helado ? cielo : lava ? oro : humo;
    const radio = masa ? 0.56 : n === 1 ? 0.22 : 0.14;
    const a = f.sigue * limite(f.salida * 4);
    if (!f.reaccion) this.aro(p.x, 0.03, p.z, k * (0.25 + 0.59 * f.salida), 1.1, oscuro, a * 0.32, true);
    for (let i = 0; i < n; i++) {
      const ang = i * 2.4, u = limite(f.salida - i * 0.24 / n + f.reaccion * 0.54);
      const d = n === 1 ? 0 : k * Math.sqrt(i / n);
      const x = p.x + Math.cos(ang) * d, z = p.z + Math.sin(ang) * d;
      const y = p.y * 0.84 + (1 - u * u) * 2.7;
      const r = radio * k * (1 - f.reaccion);
      if (id === 'yunque') {
        this.yunque(x, y, z, r, a);
      } else {
        this.pieza(x, y, z, r, r * (n === 1 && helado ? 3.2 : 1.32), ang + u, c, luz, a, 0, helado ? 0.57 : 0.16);
      }
    }
    if (f.golpe) {
      for (let i = 0; i < 14; i++) {
        const ang = tau * i / 14, d = (0.35 + f.reaccion * 0.86) * k;
        const h = Math.sin(f.reaccion * Math.PI) * (0.32 + i % 4 * 0.11);
        this.pieza(p.x + d * Math.cos(ang), h + 0.15, p.z + d * Math.sin(ang), 0.07, 0.12, ang, c, luz, a * (1 - f.reaccion));
      }
    }
  }

  protected liquido(id: string, a: Vector3, b: Vector3, f: Fase, k: number, tono: Color): void {
    const charco = id === 'cienaga-toxica';
    const drena = id === 'lixiviacion' || id === 'savia-de-drago';
    const luz = id === 'remojon' ? cielo : claro;
    const alfa = f.sigue * limite(f.salida * 5);
    for (let i = 0; i < 18; i++) {
      const ang = i * 2.4, u = (i % 6) / 5;
      const vuelve = drena && f.golpe && i % 2 === 0;
      const v = vuelve ? 1 - f.reaccion : charco ? 1 : f.salida * (1 - 0.19 * u) + 0.19 * u * f.reaccion;
      const d = (charco ? 0.92 : 0.5 + f.reaccion * 0.59) * Math.sin(ang) * k;
      const x = a.x + (b.x - a.x) * v + d * Math.cos(ang);
      const z = a.z + (b.z - a.z) * v + d * Math.sin(ang);
      const y = charco ? 0.1 + (0.32 + u * 0.55) * Math.abs(Math.sin(ang + f.salida * 4))
        : a.y + (b.y - a.y) * v + (1 + u * 2.1) * v * (1 - v) + Math.cos(ang) * v * 0.34;
      const r = k * (0.064 + 0.11 * u);
      this.gota(x, y, z, r, tono, luz, alfa);
    }
    if (charco || f.golpe) {
      const radio = (charco ? f.viaje : f.reaccion) * k;
      this.aro(b.x, 0.04, b.z, radio, radio, tono, alfa * 0.58, true);
      this.aro(b.x, 0.05, b.z, 1.12 * radio, 0.045, luz, alfa * 0.68, true);
    }
  }

  protected descarga(id: string, a: Vector3, b: Vector3, f: Fase, k: number, tono: Color): void {
    const cieloAbierto = id === 'relampago' || id === 'tormenta-seca';
    const n = id === 'chispa' ? 1 : id === 'tormenta-seca' ? 5 : 3;
    const t = f.salida + 0.54 * f.reaccion;
    const pulso = Math.floor(t * 7);
    for (let i = 0; i < n; i++) {
      const azimut = i * 2.4;
      const x = cieloAbierto ? b.x + Math.cos(azimut) * 1.1 : a.x;
      const y = cieloAbierto ? b.y + 2.56 : a.y;
      const z = cieloAbierto ? b.z + Math.sin(azimut) : a.z;
      const avance = limite(t * 1.22 - i * 0.07);
      const alfa = f.sigue * (0.74 + 0.22 * Math.cos(31 * t + i)) * limite(avance * 4);
      for (let j = 0; j <= 14; j++) {
        const u = avance * j / 14;
        const ruido = Math.sin(j * 7.29 + i * 12.62 + pulso * 5.34);
        const d = (0.54 * Math.sin(azimut) + ruido * 0.35) * k * Math.sin(u * Math.PI);
        const h = Math.sin(azimut + j * 2.3 + pulso) * 0.17 * k;
        for (let m = -2; m <= 2; m++) {
          const borde = m * (0.02 + 0.026 * k);
          this.punto(x + u * (b.x - x) + (cieloAbierto ? d + borde : h), y + u * (b.y - y) + (cieloAbierto ? h : d + borde),
            z + u * (b.z - z) - d * 0.41, m === 0 ? claro : Math.abs(m) === 2 ? ceniza : tono, Math.abs(m) === 2 ? alfa * 0.21 : alfa);
        }
        if (j) this.unir(5);
      }
    }
    if (f.golpe) {
      for (let i = 0; i < 10; i++) {
        const ang = tau * i / 10 + t, r = (0.38 + f.reaccion * 0.58) * k;
        this.pieza(b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r, b.z + 0.4,
          0.036, Math.sin(ang) * 0.14, ang, oro, claro, f.sigue, Math.cos(ang) * 0.14);
      }
    }
  }

  protected viento(id: string, a: Vector3, b: Vector3, dir: Vector3, f: Fase, k: number): void {
    const hoz = id === 'hoz-de-viento';
    const t = f.salida + 0.56 * f.reaccion;
    const n = hoz ? 1 : id === 'alisio' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= 32; j++) {
        const u = j / 32, perfil = Math.sin(Math.PI * u);
        const avance = hoz ? f.viaje - (1 - perfil) * 0.13 : limite(t - (1 - u) * 0.4 - i * 0.057);
        const ang = i * tau / n + 4.65 * u + 6 * t;
        const r = hoz ? (u - 0.5) * 2.2 : Math.cos(ang) * k * 0.54;
        const altura = hoz ? (u - 0.5) * 1.38 : Math.sin(ang) * k * 0.53;
        const y = a.y + avance * (b.y - a.y) + altura;
        for (let m = -1; m <= 1; m++) {
          const d = m * (hoz ? 0.22 : 0.061) * k * perfil;
          this.punto(a.x + avance * (b.x - a.x) + dir.z * r + d * dir.x, y + d,
            a.z + avance * (b.z - a.z) - dir.x * r + d * dir.z,
            m === 1 ? claro : cielo, f.sigue * perfil * limite(t * 4) * (m === -1 ? 0 : 0.95));
        }
        if (j) this.unir(3);
      }
    }
    if (!hoz) for (let i = 0; i < 11; i++) {
      const v = limite(t - i / 29), ang = i * 2.4 + t * 9;
      const d = Math.cos(ang) * 0.58;
      this.pieza(a.x + (b.x - a.x) * v + dir.z * d, a.y + (b.y - a.y) * v + Math.sin(ang) * 0.54,
        a.z + (b.z - a.z) * v - dir.x * d, 0.041, 0.085 * Math.sin(ang), ang, hoja, oro,
        f.sigue * limite(v * 6), 0.13 * Math.cos(ang));
    }
  }

  protected hielo(id: string, a: Vector3, b: Vector3, dir: Vector3, f: Fase, k: number): void {
    const helada = id === 'helada-negra';
    const n = id === 'glaciacion' || id === 'permafrost' ? 26 : 15;
    for (let i = 0; i < n; i++) {
      const u = i / n, ang = i * 2.4, frente = limite(6 * (f.salida - u) + f.reaccion * 1.3);
      if (!frente) continue;
      const pos = n === 26 ? 0.36 + 0.65 * u : u;
      const d = Math.sin(ang) * (0.23 + u * 0.58) * k;
      const x = a.x + (b.x - a.x) * pos + dir.z * d;
      const z = a.z + (b.z - a.z) * pos - dir.x * d;
      const r = 0.2 * k * frente * (1 + 0.37 * Math.sin(2.46 * i));
      const h = r * (0.92 + Math.sin(i * 3.8) * 0.56 + u * 2.1) * (1 - 0.73 * f.reaccion);
      this.aro(x, 0.029, z, r * 1.83, r * 1.83, helada ? oscuro : frio, f.sigue * 0.58, true);
      this.pieza(x, h * 0.84, z, r, h, ang, helada ? oscuro : frio, cielo, f.sigue, h * dir.x * 0.38, -0.36);
    }
  }

  protected polvo(id: string, a: Vector3, b: Vector3, f: Fase, k: number, color: Color): void {
    const planta = id === 'esporas-de-hoja' || id === 'setas-del-delirio';
    const t = f.salida + f.reaccion * 0.54;
    const c = planta ? color : id === 'polvo-de-picon' ? ceniza : humo;
    for (let i = 0; i < 56; i++) {
      const ang = i * 2.4 + t * 3, v = limite(t - i * 0.006);
      const r = k * v * (0.25 + 0.61 * (i % 7) / 6);
      const x = a.x + (b.x - a.x) * v + Math.sin(ang) * r;
      const z = a.z + (b.z - a.z) * v + Math.cos(ang * 3) * r;
      const y = a.y + (b.y - a.y) * v + r * Math.cos(ang) + (planta ? 0.58 * t : 0.46 * v - f.reaccion * 0.5);
      const s = (planta ? 0.017 : 0.048) * (1 + i % 6);
      const alfa = f.sigue * limite(v * 4);
      for (let j = 0; j <= 8; j++) {
        const a = j * tau / 8, dx = s * Math.cos(a), dy = s * Math.sin(a);
        this.punto(x, y, z, planta ? oro : humo, alfa * 0.87);
        this.punto(x + dx * 0.63, y + dy * 0.63, z, c, alfa * (planta ? 0.87 : 0.42));
        this.punto(x + dx, y + dy, z, claro, 0);
        if (j) this.unir(3);
      }
    }
    if (id === 'setas-del-delirio' && f.golpe) for (let i = 0; i < 6; i++) {
      const x = b.x + Math.sin(i * 2.4) * 0.83, z = b.z + Math.cos(i * 2.4) * 0.83;
      const h = 0.24 + 0.13 * (i % 2);
      this.pieza(x, h / 2, z, 0.06, h / 2, i, humo, claro, f.sigue);
      this.pieza(x, h, z, 0.19, 0.14, i, ceniza, fuego, f.sigue, 0, -0.4);
    }
  }
}

const metal = new Color(0x44435a), acero = new Color(0xb9c4d5);
const PERFIL = [
  [-0.62, -0.74, 0.74, 0.45], [-0.44, -0.74, 0.74, 0.45], [-0.21, -0.37, 0.37, 0.28],
  [0.08, -0.36, 0.36, 0.28], [0.33, -0.76, 0.8, 0.39], [0.61, -1.32, 0.8, 0.39],
  [0.63, -1.32, 0.8, 0.39],
];
