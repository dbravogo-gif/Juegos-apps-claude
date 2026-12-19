// Marejada en el combate y en el laboratorio. La cresta se curva hacia delante, rompe y deja una lámina
// de espuma sobre el suelo. La malla y los atributos se reutilizan en cada reproducción.
import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Group,
  Mesh, MeshBasicNodeMaterial, Vector3,
} from 'three/webgpu';
import type { Desenlace, gestoEn } from './secuencia';

const tope = (n: number) => Math.min(1, Math.max(0, n));
const suave = (n: number) => { const u = tope(n); return u * u * (3 - 2 * u); };
export const OLAS = ['marejada', 'pleamar', 'mar-de-fondo', 'marea-toxica'];
const agua = [0x0865ad, 0x009de0, 0x1ee2de, 0x9ffff6, 0xf6ffff].map((c) => new Color(c));
const toxica = [0x350c5e, 0x702084, 0xca56da, 0xd3fd6d, 0xf2f9b9].map((c) => new Color(c));
const tinte = new Color();

function superficie(ancho: number, largo: number, material: MeshBasicNodeMaterial) {
  const geo = new BufferGeometry();
  const cantidad = (ancho + 1) * (largo + 1);
  const pos = new BufferAttribute(new Float32Array(3 * cantidad), 3).setUsage(DynamicDrawUsage);
  const color = new BufferAttribute(new Float32Array(4 * cantidad), 4).setUsage(DynamicDrawUsage);
  geo.setAttribute('position', pos);
  geo.setAttribute('color', color);
  const indices = [];
  for (let i = 0; i < ancho; i++) {
    for (let j = 0; j < largo; j++) {
      const a = i * (largo + 1) + j;
      const b = a + largo + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geo.setIndex(indices);
  const malla = new Mesh(geo, material);
  malla.frustumCulled = false;
  return { malla, pos, color, ancho, largo };
}

type Superficie = ReturnType<typeof superficie>;
type Fase = ReturnType<typeof gestoEn>;

function punto(s: Superficie, i: number, x: number, y: number, z: number, tono: Color, alfa: number): void {
  s.pos.setXYZ(i, x, y, z);
  s.color.setXYZW(i, tono.r, tono.g, tono.b, tope(alfa));
}

export class Ola {
  readonly grupo = new Group();
  private material = new MeshBasicNodeMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false,
  });
  private estela = superficie(48, 30, this.material);
  private ola = superficie(60, 36, this.material);
  private gotas = superficie(6, 7 * 42 - 1, this.material);
  private direccion = new Vector3();
  private inicio = new Vector3();
  private largo = 0;
  private separacion = 0;
  private paleta = agua;
  private doble = false;

  constructor() {
    this.material.forceSinglePass = true;
    // Cada gota es una pequeña punta independiente, de sección ovalada.
    [this.estela, this.ola, this.gotas].forEach((s, i) => {
      s.malla.renderOrder = i + 1;
      this.grupo.add(s.malla);
    });
    this.grupo.visible = false;
  }

  colocar(desde: Vector3, hasta: Vector3, resultado: Desenlace): void {
    this.inicio.copy(desde).setY(0);
    this.direccion.subVectors(hasta, desde).setY(0);
    if (resultado === 'fallo') {
      const { x, z } = this.direccion;
      const k = 4 / Math.max(1, this.direccion.length());
      this.direccion.x += z * k;
      this.direccion.z -= x * k;
    }
    this.largo = Math.max(0, this.direccion.length() - (resultado === 'inmune' ? 2.45 : 0.28));
    this.direccion.normalize();
    this.grupo.rotation.y = Math.atan2(-this.direccion.z, this.direccion.x);
  }

  animar(fase: Fase, resultado: Desenlace, ataque = 'marejada'): void {
    this.paleta = ataque === 'marea-toxica' ? toxica : agua;
    this.doble = ataque === 'mar-de-fondo';
    const { salida, reaccion, sigue } = fase;
    this.grupo.visible = salida > 0 && sigue > 0 && this.largo > 0;
    if (!this.grupo.visible) return;
    const faseOla = salida + reaccion * 0.42;
    const viaje = salida * (1.25 - 0.25 * salida);
    const rompe = suave(reaccion);
    const crece = suave(salida / 0.42);
    this.separacion = resultado === 'inmune' ? suave((salida - 0.55) * 2.5) : 0;
    const factor = ataque === 'pleamar' ? 1 + 0.59 * suave((salida - 0.51) * 2.4) : this.doble ? 1.17 : 1;
    const altura = factor * crece * (1 - 0.97 * rompe) * (1 - 0.4 * this.separacion);
    const anchoBase = (this.doble ? 0.85 : 0.46) + 0.64 * crece + 0.29 * viaje + 0.65 * rompe + 0.36 * this.separacion;
    // Al fallar, también la espuma del borde debe quedar fuera del cuerpo rival.
    const ancho = resultado === 'fallo' ? anchoBase * 0.72 : anchoBase;
    const frente = this.largo * viaje + (resultado === 'inmune' ? -0.5 : 0.42) * rompe;
    this.grupo.position.copy(this.inicio).addScaledVector(this.direccion, frente);
    const opacidad = suave(salida / 0.18) * sigue;
    this.lamina(ancho, faseOla, frente, opacidad, rompe);
    this.cresta(ancho, faseOla, altura, opacidad);
    this.rocio(ancho, faseOla, altura, opacidad, resultado === 'acierto' ? reaccion : 0);
    for (const s of [this.estela, this.ola, this.gotas]) {
      s.pos.needsUpdate = true;
      s.color.needsUpdate = true;
    }
  }

  private lamina(ancho: number, t: number, frente: number, alfa: number, rompe: number): void {
    const [, mar, turquesa, , espuma] = this.paleta;
    const s = this.estela;
    let k = 0;
    for (let i = 0; i <= s.ancho; i++) {
      const u = i * 2 / s.ancho - 1;
      const borde = 1 - u * u;
      const rizo = Math.sin(24 * u + 8 * t) + 0.5 * Math.sin(39 * u - 11 * t);
      for (let j = 0; j <= s.largo; j++) {
        const v = j / s.largo;
        const x = 0.46 - u * u * 0.9 - this.separacion * (1 - Math.abs(u)) - v * Math.min(3.9, frente + 0.5) * (0.6 + 0.4 * borde) + 0.09 * rizo;
        const z = u * ancho * (1.02 + 0.14 * Math.sin(v * 6 + t * 3) - v * 0.25);
        const surco = Math.sin(u * 30 + 2.6 * Math.sin(v * 5 + u * 4 + t * 7) + t * 8);
        const blanco = Math.max(suave((surco - 0.67) * 4), 1 - suave(v * 16), 1 - suave(borde * 7));
        const op = (0.65 + 0.32 * blanco) * suave((1 - v) * 2.5) * suave(borde * 10) * (1 - rompe * 0.25);
        punto(s, k++, x, 0.02 + 0.04 * blanco, z, tinte.copy(mar).lerp(turquesa, v).lerp(espuma, blanco), op * alfa * suave(1 + 6 * Math.abs(u) - 3 * this.separacion));
      }
    }
  }

  private cresta(ancho: number, t: number, altura: number, alfa: number): void {
    const [azul, mar, turquesa, hielo, espuma] = this.paleta;
    const s = this.ola;
    let k = 0;
    for (let i = 0; i <= s.ancho; i++) {
      const u = i * 2 / s.ancho - 1;
      const borde = 1 - u * u;
      const ola = Math.sin(10 * u + t * 4.5) * 0.12 + Math.sin(21 * u - t * 6) * 0.066;
      const rizo = 0.055 * Math.sin(38 * u + t * 9) + 0.025 * Math.sin(54 * u - t * 6);
      const h = (1 - this.separacion * (1 - suave(Math.abs(u) * 2.1))) * Math.pow(borde, 0.64) * (1.04 + ola + rizo + 0.24 * Math.sin(5.2 * u - t * 3)) * altura;
      const x0 = -0.68 * u * u + 0.25 * ola - this.separacion * (1 - Math.abs(u));
      for (let j = 0; j <= s.largo; j++) {
        const v = j / s.largo;
        // La cara de atrás sube, la parte superior se enrolla y la punta cae hacia dentro.
        const lomo = Math.min(1, v / 0.64);
        const angulo = Math.max(0, v - 0.64) / 0.36 * (2.65 + 0.4 * Math.sin(t * 4 + u * 6));
        const segunda = this.doble ? Math.exp(-(((v - 0.22) * 13) ** 2)) : 0;
        const x = x0 - 0.18 - (this.doble ? 3.2 : 2.1) * (1 - lomo) ** 2 + h * 0.42 * Math.sin(angulo) + lomo * (ola + rizo);
        const y = 0.035 + h * (0.58 * segunda + 0.5 - 0.5 * Math.cos(lomo * Math.PI) - 0.32 * (1 - Math.cos(angulo)));
        const z = u * ancho * (0.86 + lomo * 0.18) + lomo * 0.05 * Math.sin(t * 5 + u * 11);
        const veta = Math.sin(u * 20 + v * 4 + Math.sin(7 * u - t * 6 + v * 5) * 2.1);
        const labio = Math.max(suave((v - 0.57 + rizo + 0.06 * veta) * 14), segunda * 0.89);
        const brillo = suave((veta - 0.72) * 3.8) * (0.36 + 0.43 * Math.cos(v * 9 - t * 12 + u * 5));
        tinte.copy(azul).lerp(mar, suave(lomo * 1.4)).lerp(turquesa, suave(lomo * 1.9 - 0.75));
        tinte.lerp(hielo, tope(brillo)).lerp(espuma, labio * (0.92 + 0.08 * veta));
        punto(s, k++, x, y, z, tinte, alfa * suave(1 + 6 * Math.abs(u) - 3 * this.separacion) * suave(v * 7) * suave(borde * 7) * (0.65 + lomo * 0.31));
      }
    }
  }

  private rocio(ancho: number, t: number, altura: number, alfa: number, reaccion: number): void {
    const [, , turquesa, , espuma] = this.paleta;
    const s = this.gotas;
    for (let i = 0; i < 42; i++) {
      const u = 2 * ((i * 0.618034) % 1) - 1;
      const aire = (i * 0.417 + t * 1.32) % 1;
      const radio = (0.014 + 0.03 * ((i * 0.732) % 1)) * Math.sin(Math.PI * aire) * alfa;
      const x = -0.18 - 0.68 * u * u + aire * (0.28 + i % 4 * 0.19) + reaccion * 0.48;
      const y = altura * (1 - u * u) * 0.92 + 4 * aire * (1 - aire) * (0.13 + 0.11 * (i % 5)) * (altura + reaccion);
      const z = u * ancho * (1 + 0.4 * aire) + this.separacion * Math.sign(u) * 0.55;
      for (let j = 0; j <= 6; j++) {
        const v = j / 3 - 1;
        const r = radio * Math.sqrt(1 - v * v);
        for (let a = 0; a <= s.ancho; a++) {
          const k = a * (s.largo + 1) + i * 7 + j;
          punto(s, k, x + v * radio * 1.6, y + v * radio * (1 - 2 * aire) * 3 + r * Math.cos(a * 2 * Math.PI / s.ancho),
            z + r * Math.sin(a * 2 * Math.PI / s.ancho), i % 3 ? espuma : turquesa, j === 0 || j === 6 ? 0 : alfa);
        }
      }
    }
  }

  dispose(): void {
    this.grupo.removeFromParent();
    for (const s of [this.estela, this.ola, this.gotas]) s.malla.geometry.dispose();
    this.material.dispose();
  }
}
