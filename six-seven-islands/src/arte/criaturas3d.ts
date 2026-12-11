// Las criaturas de Meshy en el juego (ARTE.md): llevan la luz pintada en la textura y se dibujan
// sin la luz del juego, iguales en cualquier sitio (autor, 2026-11-10). La misma malla sirve de
// estatua en piedra, esta sí con la luz del juego. Los modelos se descargan una vez y se clonan.

import { Box3, Group, Mesh, MeshBasicNodeMaterial, Vector3, type Material, type Object3D, type Texture } from 'three/webgpu';
import { float, hue, pow, texture, vec3 } from 'three/tsl';
import { MaterialDiorama } from './material';
import { COLORES } from './paleta';
import { cargarModelo, rutaModelo } from './modelos';

/** El modelo de la primera forma de cada inicial, por su id (el de su tipo principal). */
export const MODELO_INICIAL: Readonly<Record<string, string>> = {
  agua: 'iniciales/inicial-agua-1.glb',
  planta: 'iniciales/inicial-planta-1.glb',
  infernal: 'iniciales/inicial-infernal-1.glb',
  roca: 'iniciales/inicial-roca-1.glb',
  tierra: 'iniciales/inicial-tierra-1.glb',
  electrico: 'iniciales/inicial-electrico-1.glb',
};

/**
 * La forma final de cada inicial, para las estatuas del museo: se elige viendo en qué se
 * convertirá (autor, 2026-11-19).
 */
export const MODELO_FINAL_INICIAL: Readonly<Record<string, string>> = {
  agua: 'iniciales/inicial-agua-3.glb',
  planta: 'iniciales/inicial-planta-3.glb',
  infernal: 'iniciales/inicial-infernal-3.glb',
  roca: 'iniciales/inicial-roca-3.glb',
  tierra: 'iniciales/inicial-tierra-3.glb',
  electrico: 'iniciales/inicial-electrico-3.glb',
};

/**
 * Las estatuas de Meshy del museo (autor, 2026-12-10): la forma final de cada inicial en arenisca, con
 * su pedestal bajo, y con el color de su textura (autor, 2026-12-11: «las prefiero del color roca que
 * tenían»). Sustituyen a la forma final pintada en piedra.
 */
export const MODELO_ESTATUA: Readonly<Record<string, string>> = {
  agua: 'estatuas/agua.glb',
  electrico: 'estatuas/electrico.glb',
  infernal: 'estatuas/infernal.glb',
  planta: 'estatuas/planta.glb',
  roca: 'estatuas/roca.glb',
  tierra: 'estatuas/tierra.glb',
};

export type Acabado = 'color' | 'piedra';

/**
 * Retoques de color por modelo, cuando la textura de Meshy sale más oscura que su dibujo. `luz`
 * aclara las sombras (una curva sobre el color lineal: 1 lo deja igual; menos, aclara más lo oscuro
 * que lo claro). La inicial de fuego salió casi negra (gris 23 sobre 255 en pantalla) cuando su
 * dibujo es gris carbón (unos 65): con 0,7 queda en unos 55 y las llamas, igual de naranjas
 * (autor, 2026-11-13).
 */
/**
 * Retoques por modelo: `luz`, la de su textura; `giro`, radianes sobre el eje vertical antes de
 * medirlo, para los que Meshy no hizo mirando al frente (+z).
 */
export const RETOQUE: Readonly<Record<string, { luz?: number; giro?: number; pies?: number }>> = {
  'iniciales/inicial-infernal-1.glb': { luz: 0.7 },
  // `pies`: la parte del alto que queda por debajo de los pies, y se hunde en el suelo. La 3.ª de Agua
  // apoya el bastón más abajo que los pies (del 0 al 12 % del alto; los pies, desde el 17 %): sin
  // esto flotaba sobre el pedestal, sujeta por el bastón (autor, 2026-12-09).
  'iniciales/inicial-agua-3.glb': { pies: 0.17 },
  // Quantum (2026-12-09): su dibujo es un espíritu que brilla y el modelo salió apagado.
  'criaturas/080.glb': { luz: 0.7 },
  // La línea que se transforma (autor, 2026-11-30): los aviones salen de Meshy con el morro hacia −x
  // (de perfil); un cuarto de vuelta y miran al frente. Los robots, un poco de lado, para que no se
  // vean tan de espaldas en tu lado del combate.
  'criaturas/x1-1.glb': { giro: Math.PI / 2 },
  'criaturas/x1-2.glb': { giro: Math.PI / 2 },
  'criaturas/x1-3.glb': { giro: Math.PI / 2 },
  'criaturas/x1-2r.glb': { giro: -0.45 },
  'criaturas/x1-3r.glb': { giro: -0.45 },
};

const materiales = new Map<string, Material>();

/**
 * Unlit con su textura: así se ve como en el visor de Meshy, con su luz pintada. También para las
 * personas. `giro`: grados de tono para las brillantes (core/brillo.ts); 0, sus colores de siempre.
 */
export function materialColor(mapa: Texture | null, luz = 1, giro = 0): Material {
  const clave = `color:${mapa?.uuid ?? ''}:${luz}:${giro}`;
  let m = materiales.get(clave);
  if (!m) {
    const b = new MeshBasicNodeMaterial({ map: mapa ?? undefined });
    if (mapa && (luz !== 1 || giro !== 0)) {
      const base = luz !== 1 ? pow(texture(mapa).rgb, vec3(luz)) : texture(mapa).rgb;
      b.colorNode = giro !== 0 ? hue(base, float((giro * Math.PI) / 180)) : base;
    }
    // Sin el mapeo tonal del juego, que apagaba un poco sus colores respecto al visor.
    b.toneMapped = false;
    m = b;
    materiales.set(clave, m);
  }
  return m;
}

/** Piedra con la luz del juego: el brillo de la textura da el relieve de ojos y marcas. */
function materialPiedra(mapa: Texture | null): Material {
  const clave = `piedra:${mapa?.uuid ?? ''}`;
  let m = materiales.get(clave);
  if (!m) {
    if (mapa) {
      const brillo = texture(mapa).rgb.dot(vec3(0.299, 0.587, 0.114));
      m = new MaterialDiorama({ bordes: [-0.1, 0.45], rebote: 0.12 }, vec3(0.62, 0.6, 0.57).mul(brillo.mul(0.7).add(0.55)));
    } else {
      m = new MaterialDiorama({ color: COLORES.piedraEstatua, bordes: [-0.1, 0.45] });
    }
    materiales.set(clave, m);
  }
  return m;
}

/**
 * Una criatura lista para poner en la escena: con la base en el origen, centrada y mirando al sur
 * (hacia la cámara; las de Meshy miran a +z). Se escala a `tamano`: su alto o, si es larga y baja
 * como el lagarto, tres cuartos de su largo, para que todas pesen parecido en pantalla.
 */
export async function figuraCriatura(modelo: string, acabado: Acabado, tamano: number, giro = 0): Promise<Group> {
  const gltf = await cargarModelo(rutaModelo(modelo));
  const copia = gltf.scene.clone(true);
  copia.traverse((o: Object3D) => {
    const malla = o as Mesh;
    if (!malla.isMesh) return;
    const viejo = (Array.isArray(malla.material) ? malla.material[0] : malla.material) as Material & { map?: Texture | null };
    malla.material = acabado === 'color' ? materialColor(viejo.map ?? null, RETOQUE[modelo]?.luz, giro) : materialPiedra(viejo.map ?? null);
    malla.castShadow = true;
    malla.receiveShadow = acabado === 'piedra';
  });
  copia.rotation.y = RETOQUE[modelo]?.giro ?? 0; // este «giro» es de orientación, no de tono
  copia.updateMatrixWorld(true);
  const caja = new Box3().setFromObject(copia);
  const tam = caja.getSize(new Vector3());
  const escala = tamano / Math.max(tam.y, Math.max(tam.x, tam.z) * 0.75);
  // En planta, se centra por el centro del cuerpo (la media de sus vértices) y no por la caja: con
  // una cola larga, el centro de la caja cae fuera de la barriga y se veía mal colocada (autor).
  const centro = centroDeVertices(copia) ?? caja.getCenter(new Vector3());
  copia.scale.setScalar(escala);
  const pies = caja.min.y + (RETOQUE[modelo]?.pies ?? 0) * tam.y;
  copia.position.set(-centro.x * escala, -pies * escala, -centro.z * escala);
  const raiz = new Group();
  raiz.add(copia);
  return raiz;
}

/** La media de los vértices del modelo (muestreados), en sus coordenadas: el centro del cuerpo. */
function centroDeVertices(raiz: Object3D): Vector3 | null {
  raiz.updateMatrixWorld(true);
  const suma = new Vector3();
  const v = new Vector3();
  let n = 0;
  raiz.traverse((o) => {
    const malla = o as Mesh;
    const pos = malla.isMesh ? malla.geometry.getAttribute('position') : undefined;
    if (!pos) return;
    const paso = Math.max(1, Math.floor(pos.count / 4000));
    for (let i = 0; i < pos.count; i += paso) {
      suma.add(v.fromBufferAttribute(pos, i).applyMatrix4(malla.matrixWorld));
      n++;
    }
  });
  return n ? suma.divideScalar(n) : null;
}

/** Suelta los materiales compartidos (al cerrar el juego). */
export function soltarMaterialesCriaturas(): void {
  for (const m of materiales.values()) m.dispose();
  materiales.clear();
}
