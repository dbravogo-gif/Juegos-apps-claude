// Tiniebla ciega sin hacer daño. Tres velos suben por fuera del modelo, se cruzan y se disipan.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicNodeMaterial, type Vector3 } from 'three/webgpu';
import type { Desenlace, gestoEn } from './secuencia';

const TRAMOS = 40;
const VELOS = 3;
const ANCHO = 4;
const TINTAS = [0x180c38, 0x321557, 0x592297, 0xc98bff].map((c) => new Color(c));

export class Tiniebla {
  private geo = new BufferGeometry();
  private pos = new BufferAttribute(new Float32Array(VELOS * (TRAMOS + 1) * ANCHO * 3), 3).setUsage(DynamicDrawUsage);
  private color = new BufferAttribute(new Float32Array(VELOS * (TRAMOS + 1) * ANCHO * 4), 4).setUsage(DynamicDrawUsage);
  private mat = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, vertexColors: true, side: DoubleSide, toneMapped: false });
  readonly malla = new Mesh(this.geo, this.mat);

  constructor() {
    this.mat.forceSinglePass = true;
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('color', this.color);
    const indices = [];
    for (let i = 0; i < VELOS; i++) {
      for (let j = 0; j < TRAMOS; j++) {
        for (let a = 0; a < ANCHO - 1; a++) {
          const k = ((TRAMOS + 1) * i + j) * ANCHO + a;
          indices.push(k, k + ANCHO, k + 1, k + 1, k + ANCHO, k + ANCHO + 1);
        }
      }
    }
    this.geo.setIndex(indices);
    this.malla.visible = false;
    this.malla.frustumCulled = false;
  }

  colocar(destino: Vector3, resultado: Desenlace): void {
    this.malla.position.copy(destino).setY(0);
    if (resultado === 'fallo') this.malla.position.x += 1.4;
    this.malla.scale.setScalar(Math.max(0.65, destino.y / 0.62));
  }

  animar(fase: ReturnType<typeof gestoEn>, resultado: Desenlace): void {
    const { viaje, salida, reaccion, sigue } = fase;
    this.malla.visible = sigue > 0 && viaje > 0;
    if (!this.malla.visible) return;
    let k = 0;
    for (let i = 0; i < VELOS; i++) {
      for (let j = 0; j <= TRAMOS; j++) {
        const u = j / TRAMOS;
        const t = salida + reaccion * 0.55;
        const ang = 2 * Math.PI * i / VELOS + u * 4.9 - t * 5.2;
        const alto = Math.sin(u * Math.PI) * sigue * viaje;
        const y = 0.09 + (0.25 + 0.84 * u) * viaje + 0.42 * reaccion + 0.06 * Math.sin(ang * 2);
        const r = 0.84 - 0.27 * viaje + 0.35 * reaccion + 0.15 * Math.cos(ang * 2 + i);
        const abre = resultado === 'inmune' ? 0.62 * viaje : 0;
        for (let a = 0; a < ANCHO; a++) {
          const radio = r + abre + a * 0.036 * alto;
          this.pos.setXYZ(k, radio * Math.cos(ang), y + alto * (a - 1.5) * 0.085, radio * Math.sin(ang));
          const c = TINTAS[a];
          this.color.setXYZW(k++, c.r, c.g, c.b, alto * (a === 0 ? 0.13 : 0.93));
        }
      }
    }
    this.pos.needsUpdate = this.color.needsUpdate = true;
  }

  dispose(): void {
    this.malla.removeFromParent();
    this.geo.dispose();
    this.mat.dispose();
  }
}
