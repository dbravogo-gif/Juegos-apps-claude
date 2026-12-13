// Las criaturas de Meshy en el juego (ARTE.md): llevan la luz pintada en la textura y se dibujan
// sin la luz del juego, iguales en cualquier sitio (autor, 2026-11-10). La misma malla sirve de
// estatua en piedra, esta sí con la luz del juego. Los modelos se descargan una vez y se clonan.

import { Box3, Group, Mesh, MeshBasicNodeMaterial, Vector3, type Material, type Node, type Object3D, type SkinnedMesh, type Texture } from 'three/webgpu';
import { clone as clonarConEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import { cbrt, clamp, dot, float, hue, length, pow, smoothstep, texture, vec2, vec3 } from 'three/tsl';
import { TINTE_BRILLO, type Brillo } from '../core/brillo';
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
 * tenían»). Sustituyen a la forma final pintada en piedra. La de fuego (el mono, 2026-12-11) aún no
 * tiene la suya: sale su forma final en piedra.
 */
export const MODELO_ESTATUA: Readonly<Record<string, string>> = {
  agua: 'estatuas/agua.glb',
  electrico: 'estatuas/electrico.glb',
  planta: 'estatuas/planta.glb',
  roca: 'estatuas/roca.glb',
  tierra: 'estatuas/tierra.glb',
};

export type Acabado = 'color' | 'piedra';

/**
 * Retoques de color por modelo, cuando la textura de Meshy sale más oscura que su dibujo. `luz`
 * aclara las sombras (una curva sobre el color lineal: 1 lo deja igual; menos, aclara más lo oscuro
 * que lo claro). Se usó con el elefante, la inicial de fuego de antes (autor, 2026-11-13).
 */
/**
 * Retoques por modelo: `luz`, la de su textura; `giro`, radianes sobre el eje vertical antes de
 * medirlo, para los que Meshy no hizo mirando al frente (+z).
 */
export const RETOQUE: Readonly<Record<string, { luz?: number; giro?: number; pies?: number }>> = {
  // `pies`: la parte del alto que queda por debajo de los pies, y se hunde en el suelo. La 3.ª de Agua
  // apoya el bastón más abajo que los pies (del 0 al 12 % del alto; los pies, desde el 17 %): sin
  // esto flotaba sobre el pedestal, sujeta por el bastón (autor, 2026-12-09).
  'iniciales/inicial-agua-3.glb': { pies: 0.17 },
  // Quantum (2026-12-09): su dibujo es un espíritu que brilla y el modelo salió apagado.
  'criaturas/080.glb': { luz: 0.7 },
  // El mono de fuego: en tu lado del combate se veía justo de espaldas (autor, 2026-12-11). La 3.ª
  // sale de Meshy girada unos 30° (apunta de lado) y a la 1.ª la tapan sus orejas; así se ven de
  // perfil, con la cara y apuntando al rival. La 2.ª, sin giro: con él, el arco quedaba de canto.
  'iniciales/inicial-infernal-1.glb': { giro: -0.9 },
  'iniciales/inicial-infernal-3.glb': { giro: -1.4 },
  // La línea que se transforma (autor, 2026-11-30): los aviones salen de Meshy con el morro hacia −x
  // (de perfil); un cuarto de vuelta y miran al frente. Los robots, un poco de lado, para que no se
  // vean tan de espaldas en tu lado del combate.
  'criaturas/x1-1.glb': { giro: Math.PI / 2 },
  'criaturas/x1-2.glb': { giro: Math.PI / 2 },
  'criaturas/x1-3.glb': { giro: Math.PI / 2 },
  'criaturas/x1-2r.glb': { giro: -0.45 },
  'criaturas/x1-3r.glb': { giro: -0.45 },
  // Mormentus y Malpax (2026-12-13): dos gigantes de piedra que en tu lado del combate se veían casi de
  // espaldas; un poco de lado, como los robots.
  'criaturas/046-2.glb': { giro: -1.1 },
  'criaturas/048-2.glb': { giro: -0.5 },
};

const materiales = new Map<string, Material>();

/** Un color RGB lineal del shader (lo que devuelve `texture(...).rgb`). */
type NodoColor = Node<'vec3'>;

/**
 * El color de una brillante en el shader: lo mismo que colorBrillo (core/brillo.ts), con sus
 * umbrales (TINTE_BRILLO), para que el modelo 3D y la miniatura del Equipo salgan iguales.
 */
function nodoBrillo(rgb: NodoColor, br: Brillo): NodoColor {
  // El estilo de antes: el mismo giro alrededor del eje gris.
  if (br.estilo === 'A') return clamp(hue(rgb, float(br.giro)), 0, 1);
  const T = TINTE_BRILLO;
  const c = br.estilo === 'C';
  const negro = c ? T.negroC : T.negro;
  const tinte = c ? T.tinteC : T.tinte;
  const lms = vec3(
    cbrt(dot(rgb, vec3(0.4122214708, 0.5363325363, 0.0514459929))),
    cbrt(dot(rgb, vec3(0.2119034982, 0.6806995451, 0.1073969566))),
    cbrt(dot(rgb, vec3(0.0883024619, 0.2817188376, 0.6299787005))),
  );
  const L = dot(lms, vec3(0.2104542553, 0.793617785, -0.0040720468));
  const A = dot(lms, vec3(1.9779984951, -2.428592205, 0.4505937099));
  const B = dot(lms, vec3(0.0259040371, 0.7827717662, -0.808675766));
  const neutro = float(1).sub(smoothstep(T.gris[0], T.gris[1], length(vec2(A, B))));
  const oscuro = smoothstep(negro[0], negro[1], L);
  const t = neutro.mul(oscuro).mul(float(1).sub(smoothstep(T.blanco[0], T.blanco[1], L).mul(0.5)));
  // En C, lo oscuro y casi sin color no gira.
  const gira = c ? float(1).sub(neutro.mul(float(1).sub(oscuro))) : float(1);
  const cos = Math.cos(br.giro);
  const sen = Math.sin(br.giro);
  const a = A.add(A.mul(cos).sub(B.mul(sen)).sub(A).mul(gira)).add(t.mul(Math.cos(br.tono) * tinte));
  const b = B.add(A.mul(sen).add(B.mul(cos)).sub(B).mul(gira)).add(t.mul(Math.sin(br.tono) * tinte));
  const luz = c ? L : L.add(t.mul(T.aclara).mul(float(1).sub(smoothstep(T.oscuro[0], T.oscuro[1], L))));
  const cubo = (x: Node<'float'>) => x.mul(x).mul(x);
  const l = cubo(luz.add(a.mul(0.3963377774)).add(b.mul(0.2158037573)));
  const m = cubo(luz.sub(a.mul(0.1055613458)).sub(b.mul(0.0638541728)));
  const s = cubo(luz.sub(a.mul(0.0894841775)).sub(b.mul(1.291485548)));
  const lms2 = vec3(l, m, s);
  return clamp(
    vec3(
      dot(lms2, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
      dot(lms2, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
      dot(lms2, vec3(-0.0041960863, -0.7034186147, 1.707614701)),
    ),
    0,
    1,
  );
}

/**
 * Unlit con su textura: así se ve como en el visor de Meshy, con su luz pintada. También para las
 * personas. `brillo`: el color de las brillantes (core/brillo.ts); sin él, sus colores de siempre.
 */
export function materialColor(mapa: Texture | null, luz = 1, brillo: Brillo | null = null): Material {
  const clave = `color:${mapa?.uuid ?? ''}:${luz}:${brillo ? `${brillo.estilo}:${brillo.giro}:${brillo.tono}` : ''}`;
  let m = materiales.get(clave);
  if (!m) {
    const b = new MeshBasicNodeMaterial({ map: mapa ?? undefined });
    if (mapa && (luz !== 1 || brillo)) {
      const base = luz !== 1 ? pow(texture(mapa).rgb, vec3(luz)) : texture(mapa).rgb;
      b.colorNode = brillo ? nodoBrillo(base, brillo) : base;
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
export async function figuraCriatura(modelo: string, acabado: Acabado, tamano: number, brillo: Brillo | null = null): Promise<Group> {
  const gltf = await cargarModelo(rutaModelo(modelo));
  // Con esqueleto (la prueba de animación), la copia necesita sus propios huesos: `clone` los compartiría.
  let conHuesos = false;
  gltf.scene.traverse((o) => (conHuesos ||= (o as SkinnedMesh).isSkinnedMesh === true));
  const copia = conHuesos ? clonarConEsqueleto(gltf.scene) : gltf.scene.clone(true);
  copia.traverse((o: Object3D) => {
    const malla = o as Mesh;
    if (!malla.isMesh) return;
    const viejo = (Array.isArray(malla.material) ? malla.material[0] : malla.material) as Material & { map?: Texture | null };
    malla.material = acabado === 'color' ? materialColor(viejo.map ?? null, RETOQUE[modelo]?.luz, brillo) : materialPiedra(viejo.map ?? null);
    malla.castShadow = true;
    malla.receiveShadow = acabado === 'piedra';
  });
  copia.rotation.y = RETOQUE[modelo]?.giro ?? 0;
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
