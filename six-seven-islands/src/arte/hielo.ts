// El hielo de Meshy de la Cueva del Hielo (autor, 2026-12-15: «el hielo que está en la zona de hieltitan
// podrías hacerlo por meshy también»): el permafrost que tapa la gruta de Hieltitan (con la sombra dibujada
// dentro) y los cristales que hacen de columnas (conceptos/edificios/hielo-*.png). Brillan algo por sí mismos,
// como el hielo con luz detrás, para que no se apaguen en la cueva oscura.

import { Box3, Color, Group, Vector3, type Material, type Mesh, type Texture } from 'three/webgpu';
import { texture, uniform, uv, vec3 } from 'three/tsl';
import { MaterialDiorama } from './material';
import { cargarModelo, rutaModelo } from './modelos';

export interface PiezaHielo {
  raiz: Group;
  materiales: MaterialDiorama[];
  /** El tinte que multiplica su color (el permafrost se calienta al fundirse). */
  tinte: { value: Color };
}

/**
 * Una pieza de hielo de Meshy (public/modelos/edificios/), de `alto` y, si se da, de `ancho` (si no, con sus
 * proporciones), con la base en el suelo y centrada.
 */
export async function piezaHielo(modelo: string, alto: number, ancho?: number): Promise<PiezaHielo> {
  const gltf = await cargarModelo(rutaModelo(`edificios/${modelo}.glb`));
  const copia = gltf.scene.clone(true);
  const tinte = uniform(new Color('#FFFFFF'));
  const hechos = new Map<Material, MaterialDiorama>();
  copia.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const viejo = (Array.isArray(m.material) ? m.material[0] : m.material) as Material & { map?: Texture | null };
    let nuevo = hechos.get(viejo);
    if (!nuevo) {
      const color = (viejo.map ? texture(viejo.map, uv()).rgb : vec3(0.8, 0.9, 0.95)).mul(tinte);
      nuevo = new MaterialDiorama({ bordes: [-0.1, 0.4], especular: 0.5, dureza: 40, rebote: 0.3 }, color, color.mul(0.3));
      hechos.set(viejo, nuevo);
    }
    m.material = nuevo;
    m.castShadow = true;
    m.receiveShadow = true;
  });
  const caja = new Box3().setFromObject(copia);
  const tam = caja.getSize(new Vector3());
  const centro = caja.getCenter(new Vector3());
  const sy = alto / tam.y;
  const sx = ancho === undefined ? sy : ancho / tam.x;
  copia.scale.set(sx, sy, sx);
  copia.position.set(-centro.x * sx, -caja.min.y * sy, -centro.z * sx);
  const raiz = new Group();
  raiz.add(copia);
  return { raiz, materiales: [...hechos.values()], tinte };
}
