import { Color, type Vector3 } from 'three/webgpu';
import type { gestoEn } from './secuencia';
import type { Trazos } from './trazos';
import { Llamas } from './llamas';

const sol = new Color(0xffed86), blanco = new Color(0xffffeb), lava = new Color(0xff5311);
const brasa = new Color(0xbe2515), costra = new Color(0x392239), acero = new Color(0xa6eeff);
const tau = Math.PI * 2;
const limite = (x: number) => Math.min(1, Math.max(0, x));
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
type Fase = ReturnType<typeof gestoEn>;

export class Fuego extends Llamas {
  constructor(private trazo: Trazos) {
    super();
    this.malla.renderOrder = -1;
    trazo.malla.add(this.malla);
  }

  // El reflejo se queda sobre el suelo, aunque la bola de fuego pase por encima.
  private reflejo(x: number, z: number, r: number, alfa: number) {
    const m = this.trazo;
    for (let j = 0; j <= 28; j++) {
      const a = tau * j / 28, dx = r * Math.cos(a), dz = r * Math.sin(a);
      m.punto(x, 0.026, z, sol, alfa * 0.86);
      m.punto(x + dx * 0.46, 0.025, z + dz * 0.46, lava, alfa * 0.6);
      m.punto(x + dx, 0.023, z + dz, brasa, 0);
      if (j) m.unir(3);
    }
  }

  private chispa(x: number, y: number, z: number, dx: number, dy: number, r: number, alfa: number, metal = false) {
    const m = this.trazo;
    const s = r / Math.max(0.001, Math.hypot(dx, dy));
    m.punto(x - dx, y - dy, z, metal ? acero : brasa, 0);
    m.punto(x - dx, y - dy, z, metal ? acero : lava, 0);
    m.punto(x + dy * s, y - dx * s, z, metal ? acero : lava, alfa);
    m.punto(x - dy * s, y + dx * s, z, blanco, alfa);
    m.unir();
    m.punto(x + dx * 0.24, y + dy * 0.24, z, blanco, alfa);
    m.punto(x + dx * 0.24, y + dy * 0.24, z, sol, alfa);
    m.unir();
  }

  animar(id: string, a: Vector3, b: Vector3, dir: Vector3, f: Fase, k: number) {
    this.empezar();
    const t = f.salida, v = f.reaccion;
    const reloj = t + v * 0.55;
    const alfa = limite(t * 6) * (1 - v ** 2);
    const suelo = id === 'colada' || id === 'hoguera';
    if (id === 'hoguera') this.hoguera(b, reloj, k, alfa);
    else if (id === 'colada') this.colada(a, b, dir, f, k, alfa);
    else if (id === 'lluvia-de-lava') this.lluvia(b, f, k, alfa);
    else this.proyectar(id, a, b, dir, f, k, alfa);
    if (f.golpe) this.explosion(b, suelo, id === 'fragua', k, v);
    this.terminar();
  }

  private proyectar(id: string, a: Vector3, b: Vector3, dir: Vector3, f: Fase, k: number, alfa: number) {
    const soplo = id === 'soplo-de-brasas', eco = id === 'eco-de-brasas', metal = id === 'fragua';
    const t = f.salida, v = f.reaccion, reloj = t + v * 0.55;
    const signo = Math.sign(dir.x) || 1;
    const n = soplo ? 32 : metal ? 13 : 10;
    const curva = soplo ? 0.42 : metal ? 0.28 : 2.48;
    const radio = k * (soplo ? 0.62 : eco ? 0.31 : metal ? 0.45 : 0.5);
    this.reflejo(mezcla(a.x, b.x, t), mezcla(a.z, b.z, t), radio * 2.2, alfa * 0.74);
    // El eco se abre en tres trayectorias y vuelve a confluir al tocar al rival.
    for (let brazo = eco ? -1 : 0; brazo <= (eco ? 1 : 0); brazo++) {
      for (let i = n - 1; i >= 0; i--) {
        const cola = i / n, semilla = i + 37 * brazo, giro = 2.4 * i + brazo + reloj * 4;
        const u = t * (1 - cola * (soplo ? 0.81 : 0.38) * (1 - v));
        const onda = Math.sin(u * Math.PI);
        const r = radio * (1 - cola * 0.68) * limite(0.28 + t * 1.2) * (1 - v);
        const d = (soplo ? 0.53 * u : 0.18 * cola) * Math.sin(giro) * k + brazo * onda * 0.49;
        const x = mezcla(a.x, b.x, u) + dir.z * d;
        const z = mezcla(a.z, b.z, u) - dir.x * d;
        const y = mezcla(a.y, b.y, u) + curva * u * (1 - u) + 0.12 * (1 - u)
          + (soplo ? 0.43 * u : 0.19 * cola) * Math.cos(giro) * k + brazo * onda * 0.58;
        const h = soplo ? Math.sin(giro + t * 2) * 0.93 : (u - 0.44) * 3.4;
        const largo = r * (metal ? 3.9 : 3.14 + 0.7 * Math.sin(giro));
        this.pintar(x, y, z, r, -signo * largo, h * r, -dir.z * largo, reloj, semilla, alfa * (i ? 0.76 : 1), metal ? 0.32 : 0.16 - cola * 0.21);
        if (i % 3 === 1) this.pintar(x, y + 0.13, z, r * 0.54, -signo * r * 2.6, r * (1.7 + Math.sin(giro)), 0, reloj, semilla + 3, alfa * 0.78, -0.1);
        const altura = r * (1 + 0.6 * Math.sin(2.4 * i + t * 9));
        this.chispa(x, y + (i % 2 ? altura : -altura * 0.67), z, signo * r * 0.42, r * 0.22, 0.019 * k, alfa, metal);
      }
    }
    if (id === 'rescoldo') {
      this.fragmento(mezcla(a.x, b.x, t), mezcla(a.y, b.y, t) + curva * t * (1 - t), mezcla(a.z, b.z, t),
        radio * 0.42 * (1 - v), t * 13, alfa);
    }
    if (soplo) {
      // La parte más caliente enlaza los torbellinos de los bordes. Al final se
      // recoge hacia el frente del soplo en vez de quedarse prendida en el aire.
      for (let i = 0; i < 10; i++) {
        const u = (1 - (0.82 - i * 0.078) * (1 - v)) * t;
        const r = radio * (0.18 + u * 0.42) * (1 - v);
        this.pintar(mezcla(a.x, b.x, u), mezcla(a.y, b.y, u) + 0.14 + Math.cos(i * 3.3 + reloj * 8) * 0.087,
          mezcla(a.z, b.z, u) + 0.11, r, -signo * r * 4.7, r * 0.4, -dir.z * r * 4.7, reloj, i + 73, alfa * 0.92, 0.34);
      }
    }
    if (metal) {
      // Un haz abierto de limaduras incandescentes, cada una con su propia parábola.
      for (let i = 0; i < 46; i++) {
        const u = t * (1 - i / 63), an = i * 2.4;
        const h = (0.39 + 0.59 * Math.sin(an)) * Math.sin(Math.PI * u);
        this.chispa(mezcla(a.x, b.x, u), mezcla(a.y, b.y, u) + h, mezcla(a.z, b.z, u) + Math.cos(an) * u,
          signo * (0.17 + i % 4 * 0.1), (0.5 - u) * h, 0.013, alfa * (1 - v), i % 4 === 1);
      }
    }
  }

  private hoguera(b: Vector3, t: number, k: number, alfa: number) {
    const sube = limite((t - 0.13) / 0.85);
    const radio = k * (0.16 + 0.68 * limite(t * 2));
    this.reflejo(b.x, b.z, radio * 1.81, alfa);
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4 + t * 2.8;
      const d = radio * (i % 3 ? 0.88 : 0.6);
      const x = b.x + d * Math.cos(a), z = b.z + d * Math.sin(a);
      // Las lenguas altas pasan por detrás. Las bajas dejan leer al receptor.
      const lejos = 1 - 0.54 * Math.sin(a);
      const h = k * (0.26 + 2.24 * sube * lejos) * (1 + 0.21 * Math.sin(i + t * 13));
      const r = radio * (0.32 + 0.22 * sube);
      this.pintar(x, h * 0.20, z, r, Math.sin(a) * r * 1.5, h, -r * Math.cos(a), t, i, alfa, 0.04);
      this.chispa(x + 0.14 * Math.sin(a), h * (0.44 + (i % 4) * 0.12), z, Math.sin(a) * 0.064, 0.15, 0.024 * k, alfa);
    }
  }

  private colada(a: Vector3, b: Vector3, dir: Vector3, f: Fase, k: number, alfa: number) {
    const m = this.trazo;
    const t = f.salida, reloj = t + f.reaccion * 0.55;
    const ancho = 20;
    this.reflejo(mezcla(a.x, b.x, t), mezcla(a.z, b.z, t), 1.56 * k, alfa);
    for (let j = 0; j <= 74; j++) {
      const u = j / 74, v = u * t;
      const x = mezcla(a.x, b.x, v), z = mezcla(a.z, b.z, v);
      const r = k * (0.22 + 0.79 * v + 0.056 * Math.cos(v * 37)) * Math.sin(Math.PI * u) ** 0.19;
      const frente = Math.exp(-(((u - 0.93) * 10) ** 2));
      for (let i = 0; i <= ancho; i++) {
        const q = i * 2 / ancho - 1;
        const paso = v * 24 - reloj * 14;
        const oleada = Math.sin(i * 0.78 + paso + 0.7 * Math.cos(i + paso * 0.93))
          + 0.54 * Math.cos(paso * 1.78 - i * 0.62) + 0.29 * Math.sin(i * 1.54 - paso * 0.49);
        const d = r * (q + oleada * 0.028 + 0.13 * Math.sin(v * 14));
        const h = 0.045 + r * (1 - q * q) * (0.16 + frente * 0.44 + oleada * 0.037);
        const calor = oleada + frente * 0.69 - Math.abs(q) ** 4 * 1.37;
        const color = calor < -0.87 ? costra : calor < -0.51 ? brasa : calor < 0.78 ? lava : sol;
        m.punto(x + dir.z * d, h, z - dir.x * d, color, alfa);
      }
      if (j) m.unir(ancho + 1);
      // No intercalar chispas en esta tira. unir() conecta las dos últimas filas.
      if (j % 2 === 0) {
        const d = r * Math.cos(j * 2.4);
        const h = k * (0.28 + 0.14 * Math.sin(j * 7 + reloj * 14) + frente * 0.91);
        this.pintar(x + dir.z * d, 0.094 + h * 0.36, z - dir.x * d, r * 0.29, -dir.x * h * 0.6, h, -dir.z * h, reloj, j, alfa, -0.04);
      }
    }
    for (let i = 0; i < 32; i++) {
      const u = t * (1 - i / 39);
      const h = 0.26 + 0.21 * Math.sin(i * 5 + reloj * 13);
      this.chispa(mezcla(a.x, b.x, u) + 0.47 * Math.cos(i * 2.4), h, mezcla(a.z, b.z, u), 0.046, 0.15, 0.017, alfa);
    }
  }

  // Núcleo de basalto incandescente: pequeñas caras separadas por grietas de lava.
  private fragmento(x: number, y: number, z: number, r: number, giro: number, alfa: number) {
    for (let i = 0; i < 8; i++) {
      for (let j = i; j <= i + 1; j++) {
        const a = giro + j * tau / 8;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
        this.trazo.punto(x, y, z + r, i % 3 ? brasa : lava, alfa);
        this.trazo.punto(x + dx * 0.74, y + dy * 0.74, z + r * 0.62, i % 3 ? costra : brasa, alfa);
        this.trazo.punto(x + dx, y + dy, z, i % 2 ? sol : lava, alfa);
      }
      this.trazo.unir(3);
    }
  }

  private lluvia(b: Vector3, f: Fase, k: number, alfa: number) {
    const t = f.salida, v = f.reaccion;
    this.reflejo(b.x, b.z, k * 1.34, alfa * t);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, u = limite(t - i * 0.023 + v * 0.61);
      const d = Math.sqrt(i / 10) * k, h = 3.1 * (1 - u ** 2);
      const x = b.x + Math.cos(a) * d + 0.32 * h, z = b.z + Math.sin(a) * d;
      const y = b.y * 0.85 + h;
      const r = k * (i ? 0.18 + i % 3 * 0.045 : 0.42) * (1 - v);
      this.pintar(x, y, z, r, r * 1.63, r * 5.2, 0, t + v * 0.55, i, alfa, 0.04);
      this.fragmento(x, y - 0.32 * r, z, r * 0.56, a + u * 5, alfa);
      this.chispa(x + r * 0.71, y + r, z, -0.12, -0.29, 0.018, alfa);
    }
  }

  private explosion(b: Vector3, suelo: boolean, metal: boolean, k: number, v: number) {
    const alfa = 1 - v;
    const y = suelo ? 0.32 : b.y;
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = k * (0.31 + v * 0.74);
      const x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r;
      const h = y + v * (1.25 + i % 3 * 0.19) - 0.84 * v * v;
      const s = 0.37 * k * alfa;
      this.pintar(x, h, z, s, Math.cos(a) * s * 2, s * (1.9 + Math.cos(i)), 0, 1 + v, i, alfa, 0.14);
      this.pintar(x, h + 0.3, z, k * (0.28 + v * 0.28), Math.cos(a) * 0.41, 0.95, 0, 1 + v, 30 + i,
        v * alfa * 0.96, -1);
    }
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4;
      const d = k * (0.44 + (0.84 + i % 6 * 0.18) * v);
      const dx = Math.cos(a), dy = Math.sin(a);
      const h = y + d * dy * 0.74 + 1.46 * v - 1.55 * v * v;
      if (h > 0) this.chispa(b.x + d * dx, h, b.z + 0.48 * Math.sin(i * 13),
        dx * 0.32 * alfa, (dy + 0.75 - v) * 0.29 * alfa, 0.023 * k, alfa, metal && i % 2 === 0);
    }
  }
}
