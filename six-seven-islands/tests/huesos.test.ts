// La animación por esqueleto (arte/huesos.ts): con los cuatro esqueletos de Meshy de la prueba, cada
// hueso tiene que salir con su papel. Los de las iniciales no tienen nombres (Bone_000…), así que se
// comprueba por lo que se sabe de cada uno: sus piernas, su tronco y sus colas.
import { describe, expect, it } from 'vitest';
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { angulos, clasificar, type HuesoPlano, type Rol } from '../src/arte/huesos';

interface Nodo {
  name?: string;
  children?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
  matrix?: number[];
}

/** Los huesos de un GLB con su posición en las coordenadas del modelo, y su alto. */
async function huesosDe(archivo: string): Promise<{ nombres: string[]; planos: HuesoPlano[]; alto: number }> {
  const fs = (await import('node:fs' as string)) as { readFileSync(ruta: URL): Uint8Array };
  const datos = fs.readFileSync(new URL(`../public/modelos/${archivo}`, import.meta.url));
  const vista = new DataView(datos.buffer, datos.byteOffset, datos.byteLength);
  const largo = vista.getUint32(12, true);
  const g = JSON.parse(new TextDecoder().decode(datos.subarray(20, 20 + largo))) as {
    nodes: Nodo[];
    skins: { joints: number[] }[];
    accessors: { min?: number[]; max?: number[] }[];
    meshes: { primitives: { attributes: { POSITION: number } }[] }[];
  };
  const padre = new Map<number, number>();
  g.nodes.forEach((n, i) => n.children?.forEach((c) => padre.set(c, i)));
  const local = (n: Nodo) =>
    n.matrix
      ? new Matrix4().fromArray(n.matrix)
      : new Matrix4().compose(new Vector3(...(n.translation ?? [0, 0, 0])), new Quaternion(...(n.rotation ?? [0, 0, 0, 1])), new Vector3(...(n.scale ?? [1, 1, 1])));
  const mundo = (i: number): Matrix4 => {
    const m = local(g.nodes[i]);
    const p = padre.get(i);
    return p === undefined ? m : mundo(p).multiply(m);
  };
  const juntas = g.skins[0].joints;
  const indice = new Map(juntas.map((j, i) => [j, i]));
  const planos = juntas.map((j) => {
    const p = new Vector3().setFromMatrixPosition(mundo(j));
    return { padre: indice.get(padre.get(j) ?? -1) ?? -1, pos: [p.x, p.y, p.z] as const };
  });
  const pos = g.accessors[g.meshes[0].primitives[0].attributes.POSITION];
  return { nombres: juntas.map((j) => g.nodes[j].name ?? ''), planos, alto: pos.max![1] - pos.min![1] };
}

async function roles(archivo: string): Promise<Map<string, Rol>> {
  const { nombres, planos, alto } = await huesosDe(archivo);
  const { rol } = clasificar(planos, { alto, suelo: 0 });
  return new Map(nombres.map((n, i) => [n, rol[i]]));
}

describe('esqueletos: el papel de cada hueso', () => {
  it('la inicial de fuego: dos piernas, tronco hasta los hombros y las colas sueltas', async () => {
    const r = await roles('iniciales/inicial-infernal-3.glb');
    for (const h of ['Bone_005', 'Bone_004', 'Bone_002', 'Bone_009', 'Bone_006']) expect(r.get(h), h).toBe('pierna');
    for (const h of ['Bone_001', 'Bone_011', 'Bone_010']) expect(r.get(h), h).toBe('tronco');
    // Los brazos, la cabeza y las colas (que bajan hasta cerca del suelo, pero salen de la espalda).
    for (const h of ['Bone_028', 'Bone_032', 'Bone_024', 'Bone_012', 'Bone_017', 'Bone_022']) expect(r.get(h), h).toBe('suelto');
  });

  it('la inicial de planta: la cola larga que llega al suelo no es una pierna', async () => {
    const r = await roles('esqueletos/inicial-planta-3.glb');
    for (const h of ['Bone_025', 'Bone_029']) expect(r.get(h), h).toBe('pierna');
    for (const h of ['Bone_021', 'Bone_013']) expect(r.get(h), h).toBe('suelto');
    expect(r.get('Bone_001')).toBe('tronco');
  });

  it('la inicial de roca: la cola tumbada hacia atrás tampoco', async () => {
    const r = await roles('esqueletos/inicial-roca-3.glb');
    for (const h of ['Bone_005', 'Bone_008']) expect(r.get(h), h).toBe('pierna');
    for (const h of ['Bone_013', 'Bone_009']) expect(r.get(h), h).toBe('suelto');
    for (const h of ['Bone_014', 'Bone_022']) expect(r.get(h), h).toBe('tronco');
  });

  it('Kurokin, a cuatro patas: patas y caderas quietas, cabeza, alas y cola sueltas', async () => {
    const r = await roles('esqueletos/034-2.glb');
    for (const h of ['frontLeg.L_01', 'frontLeg.R_01', 'rearLeg.L_01', 'rearLeg.R_01', 'spine_03', 'spine_04']) expect(r.get(h), h).toBe('pierna');
    expect(r.get('spine_02')).toBe('tronco');
    for (const h of ['head_01', 'wing.L_01', 'wing.R_01', 'tail_01']) expect(r.get(h), h).toBe('suelto');
  });
});

describe('esqueletos: las posturas', () => {
  it('al atacar coge impulso hacia atrás, se lanza hacia delante y vuelve a su sitio', () => {
    expect(angulos('ataque', 0.25).tronco).toBeLessThan(0);
    expect(angulos('ataque', 0.55).tronco).toBeGreaterThan(0.3);
    expect(Math.abs(angulos('ataque', 1).tronco)).toBeLessThan(1e-9);
    expect(Math.abs(angulos('ataque', 1).adelante)).toBeLessThan(0.05);
  });

  it('el golpe lo echa atrás; al caer se dobla y deja de mecerse', () => {
    expect(angulos('golpe', 0.18).tronco).toBeLessThan(-0.25);
    expect(Math.abs(angulos('golpe', 1).tronco)).toBeLessThan(1e-9);
    expect(angulos('caer', 1).tronco).toBeGreaterThan(0.5);
    expect(angulos('caer', 1).vaiven).toBe(0);
  });
});
