import { BufferAttribute, BufferGeometry, type Color, DoubleSide, DynamicDrawUsage, Mesh, MeshBasicNodeMaterial } from 'three/webgpu';

// Tiras de sección variable en una sola malla. Los índices enlazan dos secciones consecutivas.
// Un dibujo puede reutilizar la memoria del anterior porque los pasos de la cola son secuenciales.
export class Trazos {
  private geo = new BufferGeometry();
  private pos: BufferAttribute;
  private color: BufferAttribute;
  private indices: BufferAttribute;
  private mat = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, vertexColors: true, side: DoubleSide, toneMapped: false });
  readonly malla = new Mesh(this.geo, this.mat);
  private puntos = 0;
  private n = 0;

  constructor(tope = 2048) {
    this.mat.forceSinglePass = true;
    this.pos = new BufferAttribute(new Float32Array(tope * 3), 3).setUsage(DynamicDrawUsage);
    this.color = new BufferAttribute(new Float32Array(tope * 4), 4).setUsage(DynamicDrawUsage);
    this.indices = new BufferAttribute(new Uint16Array(tope * 6), 1).setUsage(DynamicDrawUsage);
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('color', this.color);
    this.geo.setIndex(this.indices);
    this.malla.visible = false;
    this.malla.frustumCulled = false;
  }

  empezar(): void {
    this.n = this.puntos = 0;
  }

  punto(x: number, y: number, z: number, c: Color, alfa: number): void {
    this.pos.setXYZ(this.puntos, x, y, z);
    this.color.setXYZW(this.puntos++, c.r, c.g, c.b, alfa);
  }

  unir(ancho = 2): void {
    const inicio = this.puntos - ancho * 2;
    for (let k = inicio; k < inicio + ancho - 1; k++) {
      this.indices.setX(this.n++, k);
      this.indices.setX(this.n++, k + ancho);
      this.indices.setX(this.n++, k + 1);
      this.indices.setX(this.n++, k + 1);
      this.indices.setX(this.n++, k + ancho);
      this.indices.setX(this.n++, k + ancho + 1);
    }
  }

  // Una vuelta incompleta permite dibujar medias lunas y reflejos en las burbujas.
  aro(x: number, y: number, z: number, r: number, grosor: number, tono: Color, alfa: number,
      suelo = false, inicio = 0, arco = 2 * Math.PI): void {
    for (let j = 0; j <= 20; j++) {
      const a = inicio + arco * j / 20;
      const ux = Math.cos(a), uy = Math.sin(a);
      for (let k = 0; k < 2; k++) {
        const d = k ? r : Math.max(0, r - grosor);
        this.punto(x + ux * d, suelo ? y : y + uy * d, suelo ? z + uy * d : z, tono, alfa);
      }
      if (j) this.unir();
    }
  }

  terminar(): void {
    if (this.puntos > this.pos.count) throw new RangeError('Demasiados vértices en el efecto de combate');
    this.geo.setDrawRange(0, this.n);
    this.malla.visible = this.n > 0;
    this.pos.needsUpdate = this.color.needsUpdate = this.indices.needsUpdate = true;
  }

  dispose(): void {
    this.malla.removeFromParent();
    this.geo.dispose();
    this.mat.dispose();
  }
}
