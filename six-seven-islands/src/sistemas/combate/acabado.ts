import { Color, Vector3 } from 'three/webgpu';
import type { Familia } from './familias';
import type { gestoEn, Desenlace } from './secuencia';
import { Elementos } from './elementos';

const TAU = 2 * Math.PI;
const saturar = (x: number) => Math.min(1, Math.max(0, x));
const blanco = new Color(0xfff9da), negro = new Color(0x261834);
const ocre = new Color(0xba784a), tierra = new Color(0x60373c);
const lava = new Color(0xff521a), sol = new Color(0xffec78), rojo = new Color(0xc02e24);
type Fase = ReturnType<typeof gestoEn>;

// Una sola malla por escena. Los ataques usan coordenadas de la arena, con Y hacia arriba.
export class Acabado extends Elementos {
  private base = new Color();
  private luz = new Color();
  private sombra = new Color();
  private dir = new Vector3();
  private centro = new Vector3();
  private puntoMovil = new Vector3();

  animar(familia: Familia, id: string, origen: Vector3, destino: Vector3, color: number,
      intensidad: number, fase: Fase, resultado: Desenlace): void {
    this.empezar();
    if (!fase.sigue || !fase.salida) {
      this.malla.visible = false;
      return;
    }
    const acierto = resultado === 'acierto';
    const dir = this.dir.subVectors(destino, origen).setY(0).normalize();
    const centro = this.centro.copy(destino);
    if (resultado === 'inmune') centro.addScaledVector(dir, -1.6);
    this.base.setHex(color);
    this.luz.copy(this.base).lerp(blanco, 0.62);
    this.sombra.copy(this.base).lerp(negro, 0.78);
    const k = 0.74 + intensidad * 0.14;
    if (familia === 'corte' || familia === 'mordisco') {
      if (acierto) {
        const tam = Math.min(1.38, Math.max(0.76, centro.y / 0.62)) * k;
        if (familia === 'corte') this.corte(id, fase, tam);
        else this.mordisco(id, fase, tam);
      }
    } else if (familia === 'ondas') this.ondas(id, origen, fase, k);
    else if (familia === 'arco') this.arco(id, origen, fase, k, acierto);
    else if (familia === 'suelo') this.suelo(id, origen, fase, k, acierto);
    else if (familia === 'brasas') this.brasas(id, origen, fase, k, acierto);
    else if (familia === 'caída') this.caida(id, centro, fase, k);
    else if (familia === 'salpicadura') this.liquido(id, origen, centro, fase, k, this.base);
    else if (familia === 'descarga') this.descarga(id, origen, centro, fase, k, this.base);
    else if (familia === 'viento') this.viento(id, origen, centro, dir, fase, k);
    else if (familia === 'hielo') this.hielo(id, origen, centro, dir, fase, k);
    else if (familia === 'polvo') this.polvo(id, origen, centro, fase, k, this.base);
    this.terminar();
  }

  private corte(id: string, f: Fase, k: number): void {
    const n = id === 'zarpa-de-bruma' ? 3 : id === 'corte-de-ilusion' ? 2 : 1;
    const t = (f.salida - 0.68) / 0.32;
    if (t <= 0) return;
    const { x, y, z } = this.centro;
    for (let i = 0; i < n; i++) {
      const signo = (i === 1 && n === 2 ? -1 : 1) * (this.dir.x > 0 ? 1 : -1);
      const principio = f.reaccion * 0.86;
      const fin = saturar(t * 1.3 - i * 0.14);
      if (fin <= principio) continue;
      for (let j = 0; j <= 26; j++) {
        const u = j / 26, v = principio + (fin - principio) * u;
        const arco = Math.sin(v * Math.PI);
        const ancho = Math.sin(u * Math.PI) * k * (n === 1 ? 0.18 : 0.087) * (1 - 0.64 * f.reaccion);
        const cx = x + signo * k * ((v - 0.5) * 1.8 + 0.17 * arco + (i - (n - 1) * 0.5) * 0.24);
        const cy = y + k * ((0.5 - v) * (id === 'espolon-voltaico' ? 0.56 : 1.34) + 0.13 * arco);
        const cz = z + k * (0.32 + arco * 0.44);
        const alfa = f.sigue * (1 - 0.68 * f.reaccion);
        this.punto(cx - signo * ancho, cy - ancho, cz, this.sombra, alfa * 0.16);
        this.punto(cx, cy, cz, this.base, alfa);
        this.punto(cx + signo * ancho * 0.28, cy + ancho * 0.28, cz, blanco, alfa);
        this.punto(cx + signo * ancho * 0.52, cy + ancho * 0.52, cz, this.luz, alfa);
        if (j) this.unir(4);
      }
    }
  }

  private mordisco(id: string, f: Fase, k: number): void {
    const t = saturar((f.salida - 0.57) / 0.43);
    if (!t) return;
    const pinza = id === 'tenaza-de-quitina' || id === 'mandibula-de-escarabajo';
    const ancho = (0.22 + 0.6 * (1 - t * t) + 0.36 * f.reaccion) * k;
    const alfa = Math.min(1, t * 3) * f.sigue * (1 - f.reaccion * 0.74);
    const { x, y, z } = this.centro;
    for (let lado = -1; lado <= 1; lado += 2) {
      for (let j = 0; j <= 32; j++) {
        const a = j * Math.PI / 32;
        const seno = Math.sin(a);
        const u = Math.cos(a) * k * 0.68;
        const v = ancho * (pinza ? seno : 0.36 + 0.64 * seno);
        const d = z + (0.22 + 0.54 * seno) * k;
        for (let h = 0; h < 3; h++) {
          const b = lado * (v + (h - 1) * seno * 0.09 * k);
          this.punto(x + (pinza ? b : u), y + (pinza ? u : b), d, h === 0 ? this.luz : h === 1 ? this.base : this.sombra, alfa);
        }
        if (j) this.unir(3);
      }
      const n = pinza ? 3 : 6;
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) / n - 0.5) * 1.08;
        const arco = Math.sqrt(1 - (u / 0.68) ** 2);
        const v = ancho * (pinza ? arco : 0.36 + 0.64 * arco);
        const d = z + (0.23 + 0.54 * arco) * k;
        const largo = k * (pinza ? 0.13 : (i === 1 || i === 4) ? 0.34 : 0.16);
        for (let fila = 0; fila < 2; fila++) {
          for (let h = -1; h <= 1; h++) {
            const j = k * (u + (fila ? -lado * 0.045 : h * 0.085));
            const b = lado * (v - fila * largo);
            this.punto(x + (pinza ? b : j), y + (pinza ? j : b), d + fila * 0.04, h === 1 ? this.base : h ? this.luz : blanco, alfa);
          }
          if (fila) this.unir(3);
        }
      }
    }
  }

  private ondas(id: string, inicio: Vector3, f: Fase, k: number): void {
    const tenue = id === 'silbo' || id === 'chirrido-de-elitros';
    const n = tenue ? 3 : id === 'estruendo' ? 5 : 4;
    for (let onda = 0; onda < n; onda++) {
      const t = f.salida - onda * 0.135 + f.reaccion * 0.62;
      if (t <= 0 || t >= 1.28) continue;
      const p = this.puntoMovil.lerpVectors(inicio, this.centro, Math.min(1, t));
      const r = (0.1 + (tenue ? 0.48 : 0.89) * t) * k;
      const alfa = saturar(t * 6) * saturar((1.28 - t) / 0.37) * f.sigue;
      for (let j = 0; j <= 48; j++) {
        const a = j * TAU / 48;
        const h = Math.sin(a), w = Math.cos(a);
        const latido = Math.sin(8 * a + t * 12) * (tenue ? 0.012 : 0.032);
        const grosor = (0.05 + 0.065 * (0.5 + 0.5 * Math.cos(3 * a + onda + t * 4))) * k * (tenue ? 0.65 : 1);
        for (let m = 0; m < 4; m++) {
          const radio = r * (1 + latido) + grosor * (m / 3 - 0.5);
          this.punto(p.x + this.dir.z * w * radio, p.y + h * radio, p.z - this.dir.x * w * radio,
            m === 1 ? this.sombra : m === 2 ? this.luz : this.base, m === 0 || m === 3 ? 0 : alfa);
        }
        if (j) this.unir(4);
      }
    }
  }

  // Sólido facetado de dos coronas, con orientación y luz diferentes en cada cara.
  private roca(x: number, y: number, z: number, r: number, alto: number, giro: number, alfa: number, caliente = false): void {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j <= 1; j++) {
        const a = (i + j) * TAU / 7 + giro;
        const dx = Math.cos(a) * r, dz = Math.sin(a) * r;
        const c = caliente ? (i % 3 === 0 ? lava : rojo) : (i % 3 === 0 ? tierra : i % 2 ? ocre : this.sombra);
        this.punto(x, y - alto, z, negro, alfa);
        this.punto(x + dx, y - alto * 0.4, z + dz, c, alfa);
        this.punto(x + dx * 0.85, y + alto * (0.65 + 0.15 * Math.sin(3 * a)), z + dz * 0.85, c, alfa);
        this.punto(x, y + alto, z, caliente ? sol : this.luz, alfa);
      }
      this.unir(4);
    }
  }

  private arco(id: string, inicio: Vector3, f: Fase, k: number, acierto: boolean): void {
    const arde = id === 'lapillo' || id === 'bomba-volcanica';
    const t = f.salida;
    const r = k * (id === 'bomba-volcanica' ? 0.44 : id === 'lapillo' ? 0.18 : 0.29);
    for (let i = 0; i < 7; i++) {
      const u = t - i * 0.037;
      if (u < 0 || (i && f.reaccion > 0)) continue;
      const p = this.puntoMovil.lerpVectors(inicio, this.centro, u);
      const alto = 4 * u * (1 - u) * (0.87 + r * 1.15);
      const radio = r * (i ? 0.31 - i * 0.036 : 1) * (1 - f.reaccion);
      this.roca(p.x, p.y + alto + Math.sin(i * 5) * 0.12, p.z + Math.sin(i * 4) * 0.16,
        radio, radio * 1.1, u * 7 + i, f.sigue, arde);
    }
    if (f.golpe && acierto) {
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9;
        const v = f.reaccion, d = (0.23 + v * (0.52 + r)) * k;
        const s = r * (0.18 + i % 3 * 0.11) * (1 - v);
        this.roca(this.centro.x + d * Math.cos(a), this.centro.y + v * (0.45 + i % 3 * 0.42) - v * v,
          this.centro.z + d * Math.sin(a), s, s, a + 6 * v, f.sigue, arde);
      }
    }
  }

  private suelo(id: string, inicio: Vector3, f: Fase, k: number, acierto: boolean): void {
    const { x, z } = this.centro;
    const columna = id === 'columna-de-basalto';
    const n = id === 'temblor' ? 8 : 5;
    // La grieta central avanza. Las ramas nacen en vértices que ya se han abierto.
    for (let rama = 0; rama < n; rama++) {
      const arranque = rama ? (3 + rama * 2) / 18 : 0;
      if (arranque >= f.viaje) continue;
      const longitud = rama ? 0.09 + 0.11 * Math.abs(Math.sin(rama * 5)) : 1;
      const pasos = rama ? 5 : 18;
      const tramos = Math.min(1, (f.viaje - arranque) / longitud) * pasos;
      const sesgo = 0.16 * Math.sin(arranque * 18 * 7.98);
      for (let j = 0; j <= Math.ceil(tramos); j++) {
        const u = Math.min(j, tramos) / pasos;
        const p = this.puntoMovil.lerpVectors(inicio, this.centro, arranque + u * longitud);
        const lateral = rama ? sesgo + (rama % 2 ? 1 : -1) * (u * (0.53 + 0.1 * rama) + 0.13 * Math.sin(u * 15 + rama) * u)
          : 0.16 * Math.sin(u * 18 * 7.98);
        const ancho = k * (rama ? 0.084 * (1 - u) : 0.065 + 0.08 * u);
        for (let b = -2; b <= 2; b++) {
          const d = lateral + b * ancho;
          this.punto(p.x + this.dir.z * d, 0.033, p.z - this.dir.x * d, b ? ocre : negro, f.sigue * (Math.abs(b) === 2 ? 0 : 1));
        }
        if (j) this.unir(5);
      }
    }
    const sube = saturar((f.salida - 0.69) / 0.31);
    if (!acierto || !sube) return;
    const altura = sube * (1 - f.reaccion * f.reaccion);
    const radio = (0.36 + sube * 0.47 + f.reaccion * 0.42) * k;
    this.aro(x, 0.043, z, radio, 0.085, ocre, f.sigue * sube, true);
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10;
      const d = radio * (i % 2 ? 1.03 : 0.76);
      const h = altura * k * (columna && Math.sin(a) > 0.4 ? 0.27 : columna ? (i % 3 ? 0.58 : 0.95) : 0.16 + 0.07 * (i % 4));
      const ancho = k * (columna ? 0.27 : 0.115 + 0.04 * (i % 3)) * altura;
      this.roca(x + d * Math.cos(a), h * (id === 'socavon' ? 0.14 : 0.74), z + d * Math.sin(a),
        ancho, h, a, f.sigue);
    }
  }

  // Cada lengua se estrecha en dirección opuesta al movimiento, con un núcleo y dos bordes cálidos.
  private llama(x: number, y: number, z: number, r: number, largo: number, vertical: number, a: number, alfa: number): void {
    for (let j = 0; j <= 7; j++) {
      const u = j / 7, v = Math.sin(Math.PI * u);
      const sesgo = Math.sin(6 * u + a) * r * 0.7 * u;
      const ancho = r * v * (1.45 - u);
      for (let m = -2; m <= 2; m++) {
        const d = m * ancho / 2;
        const dx = (sesgo + d * vertical) * Math.cos(a);
        const dz = (sesgo + d * vertical) * Math.sin(a);
        const c = m === 0 ? (u < 0.5 ? blanco : sol) : Math.abs(m) === 1 ? lava : rojo;
        this.punto(x - this.dir.x * largo * u + dx, y + u * vertical * r * 3.9 + d * (1 - vertical), z - this.dir.z * largo * u + dz,
          c, alfa * (Math.abs(m) === 2 ? 0.16 : (1 - u * 0.65)));
      }
      if (j) this.unir(5);
    }
  }

  private brasas(id: string, inicio: Vector3, f: Fase, k: number, acierto: boolean): void {
    const suelo = id === 'colada';
    const hoguera = id === 'hoguera';
    const carbon = id === 'rescoldo' || id === 'eco-de-brasas';
    const t = f.salida;
    const n = carbon ? 8 : suelo ? 12 : 15;
    if (suelo) {
      // La lava se ensancha sobre el suelo. Bordes de roca enfriada y filamentos calientes.
      for (let j = 0; j <= 38; j++) {
        const u = j / 38;
        const p = this.puntoMovil.lerpVectors(inicio, this.centro, u * t);
        const radio = (0.19 + u * 0.41 + 0.08 * Math.cos(u * 27)) * k * Math.sin(Math.PI * u) ** 0.38;
        for (let b = -4; b <= 4; b++) {
          const d = (b * 0.25 + 0.15 * Math.sin(19 * u + b + t * 9)) * radio;
          const c = Math.abs(b) === 4 ? tierra : Math.abs(b) === 3 ? rojo : Math.sin(u * 32 - t * 7 + b * 3) > 0.2 ? sol : lava;
          this.punto(p.x + this.dir.z * d, 0.035 + (4 - Math.abs(b)) * 0.018, p.z - this.dir.x * d, c, f.sigue);
        }
        if (j) this.unir(9);
      }
    }
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const u = t * (1 - i * (suelo ? 0.051 : carbon ? 0.031 : 0.025));
      const p = this.puntoMovil.lerpVectors(inicio, this.centro, hoguera ? 1 : u);
      const d = (hoguera ? 0.55 : carbon || suelo ? 0.2 : 0.61) * Math.sin(a) * u * k;
      const x = p.x + this.dir.z * d, z = p.z - this.dir.x * d;
      const y = suelo || hoguera ? 0.06 : p.y + u * Math.cos(a) * (carbon ? 0.17 : 0.4) + (carbon ? 2 * u * (1 - u) : 0);
      const s = k * (0.095 + 0.033 * (i % 4)) * saturar(u * 5);
      const alfa = f.sigue * (1 - 0.8 * f.reaccion);
      this.llama(x, y, z + (hoguera ? 0.52 * Math.cos(a) : 0), s * (hoguera ? 1.7 : suelo ? 0.69 : 1),
        hoguera ? 0.04 : suelo ? 0.23 : 0.42 + s * 2.1, hoguera || suelo ? 1 : 0.16, a + 8 * t, alfa);
    }
    if (carbon) {
      const p = this.puntoMovil.lerpVectors(inicio, this.centro, t);
      this.roca(p.x, p.y + 2 * t * (1 - t), p.z, k * 0.16, k * 0.18, t * 9, f.sigue, true);
    }
    if (acierto && f.golpe) {
      for (let i = 0; i < 12; i++) {
        const a = TAU * i / 12;
        const d = (0.26 + 0.58 * f.reaccion) * k;
        const y = (suelo || hoguera ? 0.19 : this.centro.y) + d * (0.36 + Math.sin(a * 3) * 0.73);
        this.llama(this.centro.x + d * Math.cos(a), y, this.centro.z + d * Math.sin(a),
          0.086 * k * (1 - f.reaccion), 0.09, 1, a, f.sigue);
      }
    }
  }
}
