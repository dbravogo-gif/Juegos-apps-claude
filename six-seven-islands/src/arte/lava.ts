// La lava viva (autor, 2026-12-15: «haz alguna imagen de lava 3D con Meshy… así queda mejor»): la textura de
// Meshy (conceptos/edificios/lava-textura-1.png, aligerada en src/assets/texturas/lava.jpg), sin luz, en dos
// capas que se deslizan despacio en sentidos distintos para que la lava parezca correr entre las costras, y
// un latido suave del brillo. Se pega al mundo (no a cada casilla): las coladas seguidas no muestran juntas.

import { Box3, Group, MeshBasicNodeMaterial, RepeatWrapping, SRGBColorSpace, TextureLoader, Vector3, type Material, type Mesh, type Texture } from 'three/webgpu';
import { float, positionWorld, sin, smoothstep, texture, time, uv, vec2 } from 'three/tsl';
import urlLava from '../assets/texturas/lava.jpg';
import { MaterialDiorama } from './material';
import { cargarModelo, rutaModelo } from './modelos';

let textura: Texture | null = null;

function texturaLava(): Texture {
  if (textura) return textura;
  textura = new TextureLoader().load(urlLava);
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.colorSpace = SRGBColorSpace;
  return textura;
}

/** El material de la lava: `escala` es cuántas veces se repite la textura por casilla (0,5 = cada dos). */
export function materialLava(escala = 0.5): MeshBasicNodeMaterial {
  const t = texturaLava();
  const p = positionWorld.xz.mul(escala);
  const a = texture(t, p.add(vec2(time.mul(0.035), time.mul(0.014))));
  const b = texture(t, p.mul(0.63).add(vec2(time.mul(-0.02), time.mul(0.028))).add(0.37));
  // Lo brillante de cualquiera de las dos capas se ve; las costras, solo donde coinciden.
  const late = float(1.08).add(sin(time.mul(1.7).add(p.x.mul(2.1)).add(p.y.mul(1.3))).mul(0.12));
  const mat = new MeshBasicNodeMaterial();
  mat.colorNode = a.rgb.max(b.rgb.mul(0.9)).mul(late);
  return mat;
}

/**
 * Una pieza de lava de Meshy (`lava-charco`, `lava-cascada`; public/modelos/edificios/): de `ancho` casillas
 * (y `fondo`, si se da: entonces se estira a lo alto como el mayor de los dos), con la base en el suelo y centrada. Lo naranja de su textura brilla solo (late como la lava de las casillas):
 * con el material del juego sin más, en las salas oscuras se veía apagada.
 */
export async function piezaLava(modelo: string, ancho: number, fondo?: number, giro = 0): Promise<{ raiz: Group; materiales: Material[] }> {
  const gltf = await cargarModelo(rutaModelo(`edificios/${modelo}.glb`));
  const copia = gltf.scene.clone(true);
  const hechos = new Map<Material, Material>();
  copia.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    const viejo = (Array.isArray(m.material) ? m.material[0] : m.material) as Material & { map?: Texture | null };
    let nuevo = hechos.get(viejo);
    if (!nuevo) {
      const mapa = viejo.map;
      if (mapa) {
        const t = texture(mapa, uv());
        // Lo caliente: mucho rojo y poco azul.
        const calor = smoothstep(0.25, 0.55, t.r.sub(t.b));
        const late = float(1).add(sin(time.mul(1.7)).mul(0.15));
        nuevo = new MaterialDiorama({ bordes: [-0.1, 0.4], rebote: 0.15 }, t.rgb, t.rgb.mul(calor).mul(late).mul(0.85));
      } else nuevo = new MaterialDiorama({ color: '#2A2422' });
      hechos.set(viejo, nuevo);
    }
    m.material = nuevo;
    m.castShadow = true;
    m.receiveShadow = true;
  });
  const caja = new Box3().setFromObject(copia);
  const tam = caja.getSize(new Vector3());
  const centro = caja.getCenter(new Vector3());
  const sx = fondo === undefined ? ancho / Math.max(tam.x, tam.z) : ancho / tam.x;
  const sz = fondo === undefined ? sx : fondo / tam.z;
  const sy = Math.max(sx, sz);
  copia.scale.set(sx, sy, sz);
  copia.position.set(-centro.x * sx, -caja.min.y * sy, -centro.z * sz);
  const raiz = new Group();
  raiz.add(copia);
  raiz.rotation.y = giro;
  return { raiz, materiales: [...hechos.values()] };
}
