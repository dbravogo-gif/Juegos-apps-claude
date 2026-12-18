import {
  BufferAttribute, BufferGeometry, DataTexture, DoubleSide, DynamicDrawUsage, LinearFilter,
  Mesh, MeshBasicNodeMaterial, RepeatWrapping,
} from 'three/webgpu';
import { attribute, float, mix, smoothstep, texture, uv, vec2, vec3 } from 'three/tsl';

// Un campo periódico compartido por los dos remolinos y las turbulencias finas.
// Cada canal tiene una semilla distinta. Seguimos el tiempo de la toma, incluso a cámara lenta.
function turbulencia() {
  const lado = 64;
  const datos = new Uint8Array(lado * lado * 4);
  let semilla = 1321;
  for (let i = 0; i < datos.length; i++) {
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    datos[i] = semilla >>> 24;
  }
  const mapa = new DataTexture(datos, lado, lado);
  mapa.wrapS = mapa.wrapT = RepeatWrapping;
  mapa.magFilter = mapa.minFilter = LinearFilter;
  mapa.needsUpdate = true;
  return mapa;
}

const TOPE = 96;

// Volutas distribuidas en el espacio, orientadas según la velocidad de cada una.
// La base es redonda y la parte alta se divide y arrastra el calor hacia la punta.
export class Llamas {
  private mapa = turbulencia();
  private geo = new BufferGeometry();
  private pos = new BufferAttribute(new Float32Array(TOPE * 12), 3).setUsage(DynamicDrawUsage);
  private datos = new BufferAttribute(new Float32Array(TOPE * 16), 4).setUsage(DynamicDrawUsage);
  private mat = new MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false });
  readonly malla = new Mesh(this.geo, this.mat);
  private n = 0;

  constructor() {
    this.mat.forceSinglePass = true;
    const coords = new BufferAttribute(new Float32Array(TOPE * 8), 2);
    const indices = [];
    for (let i = 0; i < TOPE; i++) {
      const o = 4 * i;
      for (let j = 0; j < 4; j++) coords.setXY(o + j, j % 2, j >> 1);
      indices.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    }
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('uv', coords);
    this.geo.setAttribute('llama', this.datos);
    this.geo.setIndex(indices);
    const datos = attribute('llama', 'vec4');
    const t = datos.x, semilla = datos.y, alfa = datos.z, calor = datos.w;
    const x = uv().x.mul(2).sub(1), y = uv().y;
    const p = vec2(x.mul(0.039).add(semilla), y.mul(0.052).sub(t.mul(0.12)));
    const pliegue = texture(this.mapa, p).rg.sub(0.5);
    const rafaga = texture(this.mapa, p.mul(2.23).add(pliegue.mul(0.039)).sub(vec2(0, t.mul(0.16)))).rg.sub(0.5);
    const grano = texture(this.mapa, p.mul(5.2).add(rafaga.mul(0.04))).b.sub(0.5);
    const lateral = x.add(pliegue.x.mul(0.9).add(rafaga.x.mul(0.27)).mul(y.add(0.22)));
    // Redondear el frente de avance antes del límite de la malla.
    const frente = float(0.32).sub(y).mul(3.21);
    const borde = vec2(lateral.mul(y.add(1.06)), frente.max(y.sub(0.32).mul(2.12))).length();
    const ruido = pliegue.y.mul(0.82).add(rafaga.y.mul(0.55)).add(grano.mul(0.19));
    const densidad = float(0.83).sub(borde).add(ruido.mul(y.add(0.45)));
    const intensidad = densidad.add(calor).sub(y.mul(0.46));
    const caliente = mix(vec3(0.85, 0.016, 0.001), vec3(1, 0.115, 0.003), smoothstep(-0.2, 0.19, intensidad));
    const oro = mix(caliente, vec3(1, 0.65, 0.012), smoothstep(0.14, 0.46, intensidad));
    const centro = mix(oro, vec3(1, 1, 0.67), smoothstep(0.43, 0.73, intensidad));
    const humo = mix(vec3(0.07, 0.024, 0.044), vec3(0.25, 0.115, 0.093), densidad.clamp(0, 1));
    this.mat.colorNode = mix(humo, centro, smoothstep(-0.8, -0.5, calor));
    const contorno = smoothstep(0, 0.1, y).mul(float(1).sub(smoothstep(0.73, 1, y)))
      .mul(float(1).sub(smoothstep(0.79, 1, x.abs())));
    const resplandor = smoothstep(-0.48, 0.24, densidad).mul(0.35);
    this.mat.opacityNode = smoothstep(-0.055, 0.14, densidad).mul(0.65).add(resplandor).mul(contorno).mul(alfa);
    this.malla.frustumCulled = false;
    this.malla.visible = false;
  }

  empezar() {
    this.n = 0;
    this.malla.visible = false;
  }

  pintar(x: number, y: number, z: number, r: number, dx: number, dy: number, dz: number,
      t: number, semilla: number, alfa: number, calor: number) {
    if (r <= 0.001 || alfa <= 0.001) return;
    if (this.n >= TOPE) throw new RangeError('Demasiadas llamas en el ataque');
    const norma = r / Math.max(0.001, Math.hypot(dx, dy));
    for (let j = 0; j < 4; j++) {
      const d = (j % 2 ? 1 : -1) * norma;
      const u = (j >> 1) - 0.27;
      const i = this.n * 4 + j;
      this.pos.setXYZ(i, x + d * dy + u * dx, y - d * dx + u * dy, z + u * dz);
      this.datos.setXYZW(i, t, semilla * 0.3721, alfa, calor);
    }
    this.n++;
  }

  terminar() {
    this.geo.setDrawRange(0, this.n * 6);
    this.malla.visible = this.n > 0;
    this.pos.needsUpdate = this.datos.needsUpdate = true;
  }

  dispose() {
    this.malla.removeFromParent();
    this.mapa.dispose();
    this.geo.dispose();
    this.mat.dispose();
  }
}
