// Un solo lote de instancias para las trayectorias y las chispas. El material y la geometría
// duran lo que la escena, incluso al encadenar capturas, ataques de área y transformaciones.
import { Color, DynamicDrawUsage, InstancedMesh, MeshBasicNodeMaterial, Object3D, SphereGeometry, Vector3 } from 'three/webgpu';
import { Acabado } from './acabado';
import { Ola } from './ola';
import type { Presentacion } from '../../core/presentacion';
import type { Desenlace, gestoEn } from './secuencia';

export const TOPE_PARTICULAS = 128;
const EJE = new Vector3(0, 0, 1);
const BLANCO = new Color(0xfffcf4);
const TAU = Math.PI * 2;

export class EfectosAtaque {
  readonly acabado = new Acabado(3072);
  readonly ola = new Ola();
  private material = new MeshBasicNodeMaterial();
  readonly malla = new InstancedMesh(new SphereGeometry(1, 10, 7), this.material, TOPE_PARTICULAS);
  private pieza = new Object3D();
  private color = new Color();
  private punto = new Vector3();
  private direccion = new Vector3();
  private n = 0;
  private siguiente = 0;
  private chispas = Array.from({ length: 56 }, () => ({
    posicion: new Vector3(), velocidad: new Vector3(), vida: 0, color: 0, radio: 0,
  }));

  constructor() {
    this.material.toneMapped = false;
    this.malla.frustumCulled = false;
    this.malla.setColorAt(0, BLANCO);
    this.malla.instanceMatrix.setUsage(DynamicDrawUsage);
    this.malla.instanceColor!.setUsage(DynamicDrawUsage);
    this.malla.count = 0;
    this.malla.visible = false;
  }

  private gota(pos: Vector3, radio: number, tono: number, luz: number, largo = radio, direccion?: Vector3): void {
    if (this.n >= TOPE_PARTICULAS || radio < 0.001) return;
    this.pieza.position.copy(pos);
    this.pieza.scale.set(radio, radio, largo);
    if (direccion) this.pieza.quaternion.setFromUnitVectors(EJE, direccion);
    else this.pieza.quaternion.identity();
    this.pieza.updateMatrix();
    this.malla.setMatrixAt(this.n, this.pieza.matrix);
    this.malla.setColorAt(this.n++, this.color.setHex(tono).lerp(BLANCO, luz));
  }

  estallar(centro: Vector3, color: number, sube = 0): void {
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      const p = this.chispas[this.siguiente];
      this.siguiente = (this.siguiente + 1) % this.chispas.length;
      p.posicion.copy(centro);
      if (sube) p.velocidad.set(Math.cos(a) * 0.4, sube * (1.2 + i % 4 * 0.2), Math.sin(a) * 0.4);
      else p.velocidad.set(Math.cos(a) * 2.2, 0.8 + Math.sin(a * 3) * 1.2, Math.sin(a) * 2.2);
      p.vida = 0.6;
      p.radio = 0.06 + i % 3 * 0.02;
      p.color = color;
    }
  }

  /** Origen y destino en coordenadas locales de la arena, a la altura de cada modelo. */
  trazar(p: Presentacion, fase: ReturnType<typeof gestoEn>, origen: Vector3, destino: Vector3, avance: Vector3, tono: number, resultado: Desenlace): void {
    const { carga, viaje, salida, sigue, reaccion } = fase;
    if (sigue <= 0 || !carga || p.forma === 'chorro') return;
    const k = (0.72 + p.intensidad * 0.23) * sigue;
    const dir = this.direccion.subVectors(destino, origen).normalize();
    const pos = this.punto;
    // Las motas convergen en el punto de salida durante la preparación.
    if (viaje < 0.4 && p.gesto === 'preparacion') {
      for (let i = 0; i < 10; i++) {
        const a = TAU * i / 10 + carga;
        const r = 0.5 - 0.35 * carga;
        pos.copy(origen).addScaledVector(dir, 0.3);
        pos.x += Math.cos(a) * r;
        pos.y += Math.sin(a) * r;
        this.gota(pos, 0.05 * k * carga * (1 - viaje / 0.4), tono, i % 2 * 0.7);
      }
    }
    if (!salida || p.forma !== 'contacto') return;
    if (salida < 1) {
      // La estela va detrás del cuerpo, también cuando ataca el lado de enfrente.
      const fuerza = Math.sin(salida * Math.PI) * k;
      for (let i = 0; i < 7; i++) {
        pos.copy(origen).add(avance).addScaledVector(dir, -0.5 - (i % 3) * 0.27);
        pos.y += (i - 3) * 0.115;
        pos.z += i % 2 ? 0.18 : -0.18;
        this.gota(pos, 0.012 * fuerza, tono, 0.75, (0.32 + i % 3 * 0.1) * fuerza, dir);
      }
    } else if (resultado === 'inmune' && reaccion < 1) {
      // Arco de bloqueo, separado del cuerpo. Un fallo sin bloqueo no produce destello.
      for (let i = 0; i < 21; i++) {
        const a = i * Math.PI / 20;
        pos.copy(destino).addScaledVector(dir, -0.65 - Math.sin(a) * 0.32);
        pos.y += Math.cos(a) * 0.52;
        this.gota(pos, 0.042 * (1 - reaccion), 0x84edff, 0.36);
      }
    } else if (fase.golpe && reaccion < 1) {
      // Estallido breve en la cara del modelo que mira a cámara. Un solo centro para un golpe de área.
      const r = (0.8 + reaccion * 0.6) * k;
      for (let i = 0; i < 13; i++) {
        const a = i * TAU / 13 + 0.17;
        dir.set(Math.cos(a), Math.sin(a), 0);
        const largo = (i % 3 ? 0.13 : 0.22) * r;
        pos.copy(destino).addScaledVector(dir, (0.22 + largo) * (1 + reaccion));
        pos.z += 0.32;
        this.gota(pos, 0.023 * (1 - reaccion), tono === 0xa8a29e ? 0xffb93f : tono, i % 2 ? 0.95 : 0.12, largo * (1 - reaccion), dir);
      }
    }
  }

  pintar(dt: number): void {
    for (const p of this.chispas) {
      if (p.vida <= 0) continue;
      p.vida -= dt;
      p.posicion.addScaledVector(p.velocidad, dt);
      p.velocidad.y -= dt * 2;
      this.gota(p.posicion, p.radio * (p.vida / 0.6), p.color, 0.15);
    }
    this.malla.count = this.n;
    this.malla.visible = this.n > 0;
    if (this.n) {
      this.malla.instanceMatrix.needsUpdate = true;
      this.malla.instanceColor!.needsUpdate = true;
    }
    this.n = 0;
  }

  limpiar(): void {
    this.acabado.malla.visible = this.ola.grupo.visible = false;
    this.n = 0;
    for (const p of this.chispas) p.vida = 0;
    this.pintar(0);
  }

  dispose(): void {
    this.acabado.dispose();
    this.ola.dispose();
    this.malla.removeFromParent();
    this.malla.dispose();
    this.malla.geometry.dispose();
    this.material.dispose();
  }
}
