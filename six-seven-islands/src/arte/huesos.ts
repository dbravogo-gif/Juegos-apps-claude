// Animación por código de las criaturas con esqueleto (prueba, autor 2026-12-11: «puedes probarlo en
// las que ya tienes el esqueleto? Si sale bien subo el resto»). Los esqueletos de Meshy no traen
// nombres en los huesos (Bone_000…) ni animaciones, así que cada hueso se reconoce por su sitio:
// - piernas: cadenas cortas que salen de la cadera (no más arriba), bajan más que se alejan y llegan
//   al suelo; con ellas, lo que las lleva sin ser tronco (la cadera de un cuadrúpedo): no se mueven;
// - tronco: los huesos de los que cuelgan la mayoría de las puntas (brazos, cabeza, orejas…);
// - sueltos: lo demás (brazos, colas, orejas, alas), que se balancea con retraso.
// Sobre su postura de partida, cada hueso gira unos grados: el tronco se inclina, lo suelto se mece.
// Delante es +Z y arriba +Y, en las coordenadas del modelo (los de Meshy miran a +Z).

import { Box3, Object3D, Quaternion, Vector3, type Bone, type Mesh, type SkinnedMesh } from 'three/webgpu';

export type Rol = 'raiz' | 'tronco' | 'pierna' | 'suelto';

export interface HuesoPlano {
  /** Índice del padre en la lista, o -1 si no tiene padre entre los huesos. */
  padre: number;
  /** Posición en las coordenadas del modelo. */
  pos: readonly [number, number, number];
}

/** El alto del modelo y la altura de sus pies, en sus coordenadas. */
export interface Medida {
  alto: number;
  suelo: number;
}

export interface Clasificacion {
  rol: Rol[];
  /** En los sueltos: cuántos huesos hay entre él y el tronco (0, el que sale del tronco). */
  hondo: number[];
  /** En los sueltos: el primer hueso de su cadena (el que sale del tronco o de una pierna). */
  inicio: number[];
}

/** Las puntas de pierna, por debajo de esta parte del alto; y su arranque, como mucho esto sobre la cadera. */
const SUELO = 0.2;
const CADERA = 0.03;
/** Una pierna, como mucho tantos huesos seguidos antes de abrirse en dedos (una cola larga tiene más). */
const LARGO_PIERNA = 6;
/** Una pierna baja al menos esta parte de lo que se aleja en planta (una cola tumbada se aleja más), y
 * al menos esta parte del alto (una punta suelta que roza el suelo no es una pierna). */
const BAJA = 0.7;
const CAIDA_PIERNA = 0.15;

/** Reconoce el papel de cada hueso por su sitio (función pura: probada en tests/huesos.test.ts). */
export function clasificar(huesos: readonly HuesoPlano[], { alto, suelo }: Medida): Clasificacion {
  const n = huesos.length;
  const hijos: number[][] = huesos.map(() => []);
  huesos.forEach((h, i) => h.padre >= 0 && hijos[h.padre].push(i));
  const raiz = huesos.findIndex((h) => h.padre < 0);
  const rol: Rol[] = huesos.map(() => 'suelto');
  rol[raiz] = 'raiz';
  const puntas = (i: number): number[] => (hijos[i].length ? hijos[i].flatMap(puntas) : [i]);
  const subarbol = (i: number): number[] => [i, ...hijos[i].flatMap(subarbol)];
  const tramo = (i: number): number => {
    let largo = 1;
    while (hijos[i].length === 1) {
      i = hijos[i][0];
      largo++;
    }
    return largo;
  };
  const yRaiz = huesos[raiz].pos[1];
  // Piernas: de arriba abajo, la primera que cumple se queda con todo lo que cuelga de ella.
  const pendientes = [...hijos[raiz]];
  while (pendientes.length) {
    const i = pendientes.shift()!;
    const ps = puntas(i);
    const bajas = ps.every((p) => huesos[p].pos[1] < suelo + SUELO * alto);
    const pie = huesos[ps.reduce((a, b) => (huesos[b].pos[1] < huesos[a].pos[1] ? b : a))].pos;
    const [x, y, z] = huesos[i].pos;
    const cae = y - pie[1] >= BAJA * Math.hypot(pie[0] - x, pie[2] - z) && y - pie[1] >= CAIDA_PIERNA * alto;
    if (bajas && cae && y <= yRaiz + CADERA * alto && tramo(i) <= LARGO_PIERNA) {
      for (const j of subarbol(i)) rol[j] = 'pierna';
      // Una pierna no empieza a media cadena: en una que arranca sobre la cadera (una cola) no se busca.
    } else if (hijos[i].length > 1 || y <= yRaiz + CADERA * alto) pendientes.push(...hijos[i]);
  }
  // Tronco: los que llevan colgando la mitad o más de las puntas que no son de pierna.
  const sinPierna = (i: number) => puntas(i).filter((p) => rol[p] !== 'pierna').length;
  const total = sinPierna(raiz);
  for (let i = 0; i < n; i++) if (rol[i] === 'suelto' && total > 0 && sinPierna(i) * 2 >= total) rol[i] = 'tronco';
  // Lo que lleva piernas sin ser tronco (la cadera trasera de un cuadrúpedo) se queda quieto con ellas.
  // (Con las piernas de antes de esta regla: si no, una cadera recién marcada arrastraría a sus padres.)
  const piernas = new Set(rol.flatMap((r, i) => (r === 'pierna' ? [i] : [])));
  for (let i = 0; i < n; i++) if (rol[i] === 'suelto' && subarbol(i).some((j) => piernas.has(j))) rol[i] = 'pierna';
  // Lo suelto: su hondura desde el tronco y el inicio de su cadena.
  const hondo = huesos.map(() => 0);
  const inicio = huesos.map((_, i) => i);
  const bajar = (i: number, h: number, ini: number) => {
    for (const c of hijos[i]) {
      if (rol[c] === 'suelto') {
        const nuevo = rol[i] === 'suelto' ? ini : c;
        hondo[c] = rol[i] === 'suelto' ? h + 1 : 0;
        inicio[c] = nuevo;
        bajar(c, hondo[c], nuevo);
      } else bajar(c, 0, c);
    }
  };
  bajar(raiz, 0, raiz);
  return { rol, hondo, inicio };
}

export type Accion = 'reposo' | 'ataque' | 'golpe' | 'caer';

/** Cuánto gira cada parte en un momento, en radianes (función pura). `t`, de 0 a 1 en la acción. */
export interface Angulos {
  /** Inclinación del tronco entero hacia delante (+) o atrás (-). */
  tronco: number;
  /** Lo suelto, hacia delante (+) o atrás (-), en total a lo largo de cada cadena. */
  adelante: number;
  /** El vaivén de lo suelto (por hueso), que se propaga con retraso a lo largo de la cadena. */
  vaiven: number;
  /** Lo suelto, caído hacia el suelo (en total por cadena). */
  cae: number;
}

const GRADO = Math.PI / 180;
const suave = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function angulos(accion: Accion, t: number): Angulos {
  const a: Angulos = { tronco: 0, adelante: 0, vaiven: 1, cae: 0 };
  if (accion === 'ataque') {
    // Coge impulso hacia atrás, se lanza hacia delante y vuelve; lo suelto llega un poco después.
    const curva = (x: number) => (x < 0.3 ? -10 * suave(x / 0.3) : x < 0.55 ? -10 + 32 * suave((x - 0.3) / 0.25) : 22 * (1 - suave((x - 0.55) / 0.45)));
    a.tronco = curva(t) * GRADO;
    a.adelante = 1.8 * curva(Math.max(0, (t - 0.08) / 0.92)) * GRADO;
    a.vaiven = 0.4;
  } else if (accion === 'golpe') {
    // Echa el cuerpo atrás de golpe y lo recupera; lo suelto se sacude.
    const atras = t < 0.18 ? suave(t / 0.18) : (1 - (t - 0.18) / 0.82) ** 2;
    a.tronco = -16 * atras * GRADO;
    a.adelante = (-26 * atras + 14 * Math.sin(t * 26) * (1 - t)) * GRADO;
    a.vaiven = 0.3;
  } else if (accion === 'caer') {
    // Se viene abajo: el tronco se dobla hacia delante y lo suelto cuelga.
    const k = suave(t / 0.6);
    a.tronco = 34 * k * GRADO;
    a.cae = 40 * k * GRADO;
    a.vaiven = 1 - k;
  }
  return a;
}

interface Pieza {
  hueso: Bone;
  inicial: Quaternion;
  rol: Rol;
  hondo: number;
  /** Los ejes del modelo que necesita, ya pasados a las coordenadas del hueso. */
  ejeX: Vector3;
  ejeY: Vector3;
  adelante: Vector3;
  cae: Vector3;
  /** Vaivén: de lado (colas y cosas tumbadas) o adelante y atrás (brazos y cosas colgando). */
  vaiven: Vector3;
  fase: number;
  /** Lo que reparte cada hueso del total de su cadena. */
  parte: number;
}

/** El alto y los pies del modelo, de la caja de sus mallas en las coordenadas del modelo. */
function medida(figura: Object3D, modelo: Object3D): Medida {
  const caja = new Box3();
  const inversa = modelo.matrixWorld.clone().invert();
  figura.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.geometry.computeBoundingBox();
    caja.union(m.geometry.boundingBox!.clone().applyMatrix4(inversa.clone().multiply(m.matrixWorld)));
  });
  return caja.isEmpty() ? { alto: 1, suelo: 0 } : { alto: caja.max.y - caja.min.y, suelo: caja.min.y };
}

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const ABAJO = new Vector3(0, -1, 0);

/** Un modelo con esqueleto, listo para posar. */
export class Esqueleto {
  private piezas: Pieza[] = [];
  private q = new Quaternion();
  private suma = new Quaternion();

  /** El esqueleto del modelo (el que devuelve figuraCriatura), o null si no tiene. */
  static de(figura: Object3D): Esqueleto | null {
    let malla: SkinnedMesh | null = null;
    figura.traverse((o) => {
      if (!malla && (o as SkinnedMesh).isSkinnedMesh) malla = o as SkinnedMesh;
    });
    if (!malla) return null;
    return new Esqueleto(figura, (malla as SkinnedMesh).skeleton.bones);
  }

  private constructor(figura: Object3D, huesos: Bone[]) {
    // Las coordenadas del modelo: las del que cuelga directamente de la figura (lleva escala y giro).
    const modelo = figura.children[0] ?? figura;
    figura.updateMatrixWorld(true);
    const qModelo = modelo.getWorldQuaternion(new Quaternion()).invert();
    const indice = new Map(huesos.map((h, i) => [h, i]));
    const planos: HuesoPlano[] = huesos.map((h) => {
      const p = modelo.worldToLocal(h.getWorldPosition(new Vector3()));
      return { padre: indice.get(h.parent as Bone) ?? -1, pos: [p.x, p.y, p.z] };
    });
    const { rol, hondo, inicio } = clasificar(planos, medida(figura, modelo));
    // Cada cadena suelta: su dirección (del inicio a la punta más lejana) y cuántos huesos tiene.
    const largo = new Map<number, number>();
    const punta = new Map<number, number>();
    planos.forEach((_, i) => {
      if (rol[i] !== 'suelto') return;
      const ini = inicio[i];
      largo.set(ini, Math.max(largo.get(ini) ?? 0, hondo[i] + 1));
      const d = (j: number) => new Vector3(...planos[j].pos).distanceTo(new Vector3(...planos[ini].pos));
      if (!punta.has(ini) || d(i) > d(punta.get(ini)!)) punta.set(ini, i);
    });
    const troncos = rol.filter((r) => r === 'tronco').length;
    huesos.forEach((hueso, i) => {
      const qHueso = qModelo.clone().multiply(hueso.getWorldQuaternion(new Quaternion())).invert();
      const local = (v: Vector3) => v.clone().applyQuaternion(qHueso).normalize();
      const ini = inicio[i];
      const dir = rol[i] === 'suelto' ? new Vector3(...planos[punta.get(ini)!].pos).sub(new Vector3(...planos[ini].pos)) : Y.clone();
      if (dir.lengthSq() < 1e-8) dir.copy(Y);
      dir.normalize();
      const haciaDelante = dir.clone().cross(Z);
      const haciaAbajo = dir.clone().cross(ABAJO);
      const tumbada = Math.abs(dir.y) < 0.55;
      this.piezas.push({
        hueso,
        inicial: hueso.quaternion.clone(),
        rol: rol[i],
        hondo: hondo[i],
        ejeX: local(X),
        ejeY: local(Y),
        adelante: local(haciaDelante.lengthSq() > 0.09 ? haciaDelante : Y.clone()),
        cae: local(haciaAbajo.lengthSq() > 0.09 ? haciaAbajo : X.clone()),
        vaiven: local(tumbada || haciaDelante.lengthSq() <= 0.09 ? Y.clone() : haciaDelante),
        fase: (ini * 1.37) % (Math.PI * 2),
        parte: rol[i] === 'suelto' ? 1 / (largo.get(ini) ?? 1) : rol[i] === 'tronco' ? 1 / Math.max(1, troncos) : 0,
      });
    });
  }

  /** Cuántos huesos hay de cada clase (para la página de prueba). */
  get cuenta(): Record<Rol, number> {
    const c: Record<Rol, number> = { raiz: 0, tronco: 0, pierna: 0, suelto: 0 };
    for (const p of this.piezas) c[p.rol]++;
    return c;
  }

  /** Devuelve cada hueso a la pose exacta del GLB para comparar en el laboratorio. */
  restaurar(): void {
    for (const p of this.piezas) p.hueso.quaternion.copy(p.inicial);
  }

  /** Pone la postura de `accion` en el momento `t` (0 a 1); `reloj`, el tiempo para respirar y mecerse. */
  posar(accion: Accion, t: number, reloj: number, torsion = 0, flexion = 1): void {
    const a = angulos(accion, t);
    const respira = Math.sin(reloj * 2.2) * 1.5 * GRADO;
    for (const p of this.piezas) {
      this.suma.identity();
      if (p.rol === 'tronco') {
        this.suma.multiply(this.q.setFromAxisAngle(p.ejeX, (a.tronco * flexion + respira * a.vaiven) * p.parte));
        if (torsion) this.suma.multiply(this.q.setFromAxisAngle(p.ejeY, torsion * p.parte));
      } else if (p.rol === 'suelto') {
        const mece = Math.sin(reloj * 2.6 - p.hondo * 0.7 + p.fase) * 3.5 * GRADO * a.vaiven;
        this.suma.multiply(this.q.setFromAxisAngle(p.vaiven, mece));
        if (a.adelante) this.suma.multiply(this.q.setFromAxisAngle(p.adelante, a.adelante * flexion * p.parte));
        if (a.cae) this.suma.multiply(this.q.setFromAxisAngle(p.cae, a.cae * p.parte));
      }
      p.hueso.quaternion.copy(p.inicial).multiply(this.suma);
    }
  }
}
