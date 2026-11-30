// El despiece de una figura para la transformación (autor, 2026-11-30: el avión que pasa a robot
// «como en Transformers»; opción A, despiece y reensamblaje por código, porque Meshy no anima
// transformaciones mecánicas). Trocea los triángulos de la figura en piezas, por celdas de una
// rejilla sobre su caja: cada pieza es una malla con su centro como pivote, para girarla y
// llevarla y traerla. Las dos formas comparten colores y formas reconocibles, así que el
// reensamblaje se lee como una transformación.

import { BufferAttribute, BufferGeometry, Group, Matrix3, Matrix4, Mesh, Vector3, type Material } from 'three/webgpu';

export interface Pieza {
  malla: Mesh;
  /** Su sitio en la figura (el centro de sus triángulos). */
  reposo: Vector3;
  /** Hacia dónde sale al desmontarse (desde el centro de la figura, con algo de azar). */
  dir: Vector3;
  /** Eje y vueltas de su giro al salir. */
  eje: Vector3;
  giro: number;
}

/** Azar determinista para que la misma figura se despiece siempre igual. */
function azar(semilla: number): () => number {
  let s = semilla >>> 0 || 1;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    return (s >>> 8) / 0x1000000;
  };
}

/**
 * Las piezas de una figura (la `raiz` de figuraCriatura), en el espacio de esa raíz. `celdas`: la
 * rejilla en x, y, z (unas 30 piezas con las de por defecto, las que tienen triángulos).
 */
export function trocear(raiz: Group, celdas: [number, number, number] = [3, 4, 3], semilla = 7): { grupo: Group; piezas: Pieza[] } {
  raiz.updateMatrixWorld(true);
  const aRaiz = new Matrix4().copy(raiz.matrixWorld).invert();
  // Primero, la caja de toda la figura en el espacio de la raíz.
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  const mallas: { malla: Mesh; m: Matrix4 }[] = [];
  const v = new Vector3();
  raiz.traverse((o) => {
    const malla = o as Mesh;
    if (!malla.isMesh || !malla.geometry.getAttribute('position')) return;
    const m = new Matrix4().multiplyMatrices(aRaiz, malla.matrixWorld);
    mallas.push({ malla, m });
    const pos = malla.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i += 7) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      min.min(v);
      max.max(v);
    }
  });
  const tam = new Vector3().subVectors(max, min).max(new Vector3(1e-4, 1e-4, 1e-4));
  const centroFigura = new Vector3().addVectors(min, max).multiplyScalar(0.5);
  // Cada triángulo, a su celda (por su centro), con posición, normal y uv ya en la raíz.
  const cubos = new Map<string, { material: Material; pos: number[]; nor: number[]; uv: number[] }>();
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const n = new Vector3();
  for (const { malla, m } of mallas) {
    const g = malla.geometry;
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    const uv = g.getAttribute('uv');
    const indice = g.getIndex();
    const mn = new Matrix3().getNormalMatrix(m);
    const material = (Array.isArray(malla.material) ? malla.material[0] : malla.material) as Material;
    const triangulos = indice ? indice.count / 3 : pos.count / 3;
    const vert = (t: number, k: number) => (indice ? indice.getX(t * 3 + k) : t * 3 + k);
    for (let t = 0; t < triangulos; t++) {
      const i0 = vert(t, 0);
      const i1 = vert(t, 1);
      const i2 = vert(t, 2);
      a.fromBufferAttribute(pos, i0).applyMatrix4(m);
      b.fromBufferAttribute(pos, i1).applyMatrix4(m);
      c.fromBufferAttribute(pos, i2).applyMatrix4(m);
      const cx = Math.min(celdas[0] - 1, Math.floor((((a.x + b.x + c.x) / 3 - min.x) / tam.x) * celdas[0]));
      const cy = Math.min(celdas[1] - 1, Math.floor((((a.y + b.y + c.y) / 3 - min.y) / tam.y) * celdas[1]));
      const cz = Math.min(celdas[2] - 1, Math.floor((((a.z + b.z + c.z) / 3 - min.z) / tam.z) * celdas[2]));
      const clave = `${material.uuid}|${cx},${cy},${cz}`;
      let cubo = cubos.get(clave);
      if (!cubo) cubos.set(clave, (cubo = { material, pos: [], nor: [], uv: [] }));
      for (const [p, i] of [
        [a, i0],
        [b, i1],
        [c, i2],
      ] as const) {
        cubo.pos.push(p.x, p.y, p.z);
        if (nor) {
          n.fromBufferAttribute(nor, i).applyMatrix3(mn).normalize();
          cubo.nor.push(n.x, n.y, n.z);
        }
        if (uv) cubo.uv.push(uv.getX(i), uv.getY(i));
      }
    }
  }
  // Una malla por celda, con el pivote en su centro.
  const r = azar(semilla);
  const grupo = new Group();
  const piezas: Pieza[] = [];
  for (const cubo of cubos.values()) {
    if (cubo.pos.length < 9 * 4) continue; // migajas: sin ellas, nadie las echa de menos
    const g = new BufferGeometry();
    const p = new Float32Array(cubo.pos);
    const centro = new Vector3();
    for (let i = 0; i < p.length; i += 3) centro.add(v.set(p[i]!, p[i + 1]!, p[i + 2]!));
    centro.divideScalar(p.length / 3);
    for (let i = 0; i < p.length; i += 3) {
      p[i]! -= centro.x;
      p[i + 1]! -= centro.y;
      p[i + 2]! -= centro.z;
    }
    g.setAttribute('position', new BufferAttribute(p, 3));
    if (cubo.nor.length) g.setAttribute('normal', new BufferAttribute(new Float32Array(cubo.nor), 3));
    else g.computeVertexNormals();
    if (cubo.uv.length) g.setAttribute('uv', new BufferAttribute(new Float32Array(cubo.uv), 2));
    const malla = new Mesh(g, cubo.material);
    malla.position.copy(centro);
    grupo.add(malla);
    const dir = new Vector3().subVectors(centro, centroFigura);
    dir.y += tam.y * 0.15;
    dir.normalize().add(new Vector3(r() - 0.5, r() - 0.3, r() - 0.5).multiplyScalar(0.6)).normalize();
    piezas.push({
      malla,
      reposo: centro.clone(),
      dir,
      eje: new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
      giro: (0.3 + r() * 0.6) * Math.PI * (r() < 0.5 ? -1 : 1),
    });
  }
  return { grupo, piezas };
}

/** Suelta las geometrías de las piezas (los materiales son los de la figura y no se tocan). */
export function soltarPiezas(piezas: Pieza[]): void {
  for (const p of piezas) p.malla.geometry.dispose();
}

/** Coloca las piezas a `u` de 0 (montadas) a 1 (del todo fuera, a `lejos` de su sitio). */
export function separar(piezas: Pieza[], u: number, lejos: number): void {
  for (const p of piezas) {
    p.malla.position.copy(p.reposo).addScaledVector(p.dir, lejos * u);
    p.malla.quaternion.setFromAxisAngle(p.eje, p.giro * u);
  }
}
