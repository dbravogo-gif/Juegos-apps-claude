// El aliento de fuego de una criatura contra algo (el permafrost de Hieltitan; probador, 2026-12-15: no
// se veía quién fundía el hielo). Un chorro de llamas que va de la boca al blanco, cada vez más ancho, y
// vapor que sube del blanco mientras se funde. Sin azar: cada partícula tiene su desfase fijo.

import { Color, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshBasicNodeMaterial, Quaternion, Vector3 } from 'three/webgpu';

const LLAMAS = 70;
const VAPOR = 36;
/** Lo que vive una llama de la boca al blanco, y una bocanada de vapor, en segundos. */
const VIDA_LLAMA = 0.5;
const VIDA_VAPOR = 1.7;

/** Un número fijo entre 0 y 1 para la partícula i (sin Math.random: siempre igual). */
const fijo = (i: number, s: number): number => {
  const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export interface Aliento {
  raiz: Group;
  /** Avanza `dt`. Echa llamas mientras `echa`; el vapor sigue un poco más. Devuelve si aún se ve algo. */
  actualizar(dt: number, boca: Vector3, blanco: Vector3, echa: boolean): boolean;
  dispose(): void;
}

export function crearAliento(): Aliento {
  const raiz = new Group();
  const geoLlama = new IcosahedronGeometry(0.16, 0);
  // Opaco y con color por llama: sumado a la luz, sobre el hielo claro se quedaba rosa.
  const matLlama = new MeshBasicNodeMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9, depthWrite: false });
  const llamas = new InstancedMesh(geoLlama, matLlama, LLAMAS);
  const boca0 = new Color('#FFE45C');
  const punta = new Color('#E8340C');
  const color = new Color();
  const geoVapor = new IcosahedronGeometry(0.3, 1);
  const matVapor = new MeshBasicNodeMaterial({ color: '#E8F2F6', transparent: true, opacity: 0.3, depthWrite: false });
  const vapor = new InstancedMesh(geoVapor, matVapor, VAPOR);
  for (const m of [llamas, vapor]) {
    m.frustumCulled = false;
    m.renderOrder = 6;
    raiz.add(m);
  }
  const mat = new Matrix4();
  const q = new Quaternion();
  const p = new Vector3();
  const e = new Vector3();
  const lado = new Vector3();
  const escala = new Vector3();
  let t = 0;
  /** Desde cuándo no echa (para apagar el vapor después). */
  let sinEchar = 0;
  let empezo = -1;

  return {
    raiz,
    actualizar(dt, boca, blanco, echa) {
      t += dt;
      if (echa && empezo < 0) empezo = t;
      sinEchar = echa ? 0 : sinEchar + dt;
      const dir = p.copy(blanco).sub(boca);
      lado.set(-dir.z, 0, dir.x).normalize();
      // Las llamas: cada una nace en la boca en su momento y llega al blanco abriéndose.
      for (let i = 0; i < LLAMAS; i++) {
        const k = (t / VIDA_LLAMA + i / LLAMAS) % 1;
        // Solo se ven las que nacieron mientras echaba.
        const viva = echa || sinEchar < VIDA_LLAMA * (1 - k);
        const abre = 0.15 + k * 0.9;
        e.copy(boca)
          .addScaledVector(dir, k)
          .addScaledVector(lado, (fijo(i, 1) - 0.5) * abre)
          .setY(boca.y + (blanco.y - boca.y) * k + (fijo(i, 2) - 0.5) * abre * 0.8 + Math.sin(k * Math.PI) * 0.25);
        const s = viva ? (0.5 + 1.6 * Math.sin(k * Math.PI)) * (0.7 + fijo(i, 3) * 0.6) : 0;
        mat.compose(e, q, escala.setScalar(Math.max(s, 1e-4)));
        llamas.setMatrixAt(i, mat);
        llamas.setColorAt(i, color.copy(boca0).lerp(punta, Math.min(1, k * 1.3)));
      }
      llamas.instanceMatrix.needsUpdate = true;
      if (llamas.instanceColor) llamas.instanceColor.needsUpdate = true;
      // El vapor: sube del blanco desde un poco después de empezar a echar.
      const hayVapor = empezo >= 0 && t - empezo > 0.4 && sinEchar < VIDA_VAPOR;
      for (let i = 0; i < VAPOR; i++) {
        const k = ((t - empezo) / VIDA_VAPOR + i / VAPOR) % 1;
        const s = hayVapor ? (0.6 + k * 2.2) * (1 - k * 0.6) : 0;
        e.copy(blanco).add(p.set((fijo(i, 4) - 0.5) * 1.6, -0.6 + k * 3.2, (fijo(i, 5) - 0.5) * 0.8));
        mat.compose(e, q, escala.setScalar(Math.max(s, 1e-4)));
        vapor.setMatrixAt(i, mat);
      }
      vapor.instanceMatrix.needsUpdate = true;
      return echa || sinEchar < VIDA_VAPOR;
    },
    dispose() {
      geoLlama.dispose();
      matLlama.dispose();
      geoVapor.dispose();
      matVapor.dispose();
    },
  };
}
