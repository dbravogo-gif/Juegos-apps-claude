// Geometría del suelo de la isla: el terreno en terrazas por alturas, el relleno de las cumbres
// entre zonas y la decoración del suelo (hierba alta, malpaís y flores). Funciones puras de
// Three.js sin estado: el subsistema «mundo» las monta en la escena.

import {
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  Matrix4,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EDIFICIOS, TRANSITABLES, clave, deClave, type Casilla, type CasillaMundo, type DefZona, type Mundo } from '../../core/mundo';
import { BISEL, ESCALON, FONDO, SALTO_BISEL, alturaSuelo } from '../../arte/escala';
import { COLORES } from '../../arte/paleta';
import { aspectoDe, type Aspecto } from '../../data/aspecto';
import { piezaKit } from './kit';

/** Si el punto (x, y) cae dentro del polígono (regla par-impar). */
export function dentroDe(pol: readonly (readonly [number, number])[], x: number, y: number): boolean {
  let dentro = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [xi, yi] = pol[i];
    const [xj, yj] = pol[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
}

/**
 * La tierra de la silueta (autor, 2026-11-11): lo que cae dentro de la costa y no es de ninguna
 * zona. Baja junto al mar y junto a las zonas, para no tapar los caminos a la cámara, y sube hacia
 * el interior, hasta 5 escalones; los volcanes los pone «mundo» encima.
 */
function tierraDeSilueta(m: Mundo, silueta: readonly (readonly [number, number])[]): Map<number, number> {
  const tierra = new Set<number>();
  for (let y = 0; y < m.alto; y++) {
    for (let x = 0; x < m.ancho; x++) {
      const k = clave(x, y);
      if (!m.casillas.has(k) && (dentroDe(silueta, x, y) || (m.isla.islotes ?? []).some((i) => dentroDe(i, x, y)))) tierra.add(k);
    }
  }
  // Distancia a lo que no es esta tierra (el mar o una zona), por anchura.
  const dist = new Map<number, number>();
  let frente: number[] = [];
  for (const k of tierra) {
    const [x, y] = deClave(k);
    if ([clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)].some((v) => !tierra.has(v))) {
      dist.set(k, 1);
      frente.push(k);
    }
  }
  for (let d = 2; frente.length; d++) {
    const siguiente: number[] = [];
    for (const k of frente) {
      const [x, y] = deClave(k);
      for (const v of [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)]) {
        if (tierra.has(v) && !dist.has(v)) {
          dist.set(v, d);
          siguiente.push(v);
        }
      }
    }
    frente = siguiente;
  }
  const res = new Map<number, number>();
  for (const [k, d] of dist) res.set(k, Math.min(5, 1 + Math.floor((d - 1) / 2)));
  return res;
}

/**
 * Casillas que no son de ninguna zona pero quedan dentro de la isla: con silueta, toda la tierra
 * de su costa; sin ella, las cumbres del centro, entre zona y zona.
 */
export function cumbres(m: Mundo): Map<number, number> {
  if (m.isla.silueta) return tierraDeSilueta(m, m.isla.silueta);
  const res = new Map<number, number>();
  for (let y = 0; y < m.alto; y++) {
    let min = Infinity;
    let max = -Infinity;
    for (let x = 0; x < m.ancho; x++) {
      if (m.casillas.has(clave(x, y))) {
        min = Math.min(min, x);
        max = Math.max(max, x);
      }
    }
    for (let x = min + 1; x < max; x++) {
      const k = clave(x, y);
      if (!m.casillas.has(k)) res.set(k, 7 + (pseudo(k) % 3));
    }
  }
  return res;
}

/** Número estable por casilla, para variar la decoración sin azar. */
export function pseudo(k: number): number {
  let h = (k * 2654435761) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}

/** Lo que el cauce seco queda por debajo del suelo de su casilla: a altura 0, justo sobre el mar. */
export const BAJA_CAUCE = 0.15;
const SUBIDA_ENCUENTRO = 0.12;
/**
 * Las coladas de lava, que no se pisan, van claramente más altas que el camino y el malpaís, que sí
 * se pisa y es bajo: así se leen como muro y como suelo (probador, 2026-11-10). No más, para no tapar.
 */
const SUBIDA_COLADA = 0.45;
const IDENT = new Quaternion();

/** Altura de la cara de arriba de una casilla. */
export function alturaCara(cm: CasillaMundo | undefined, cumbre: number | undefined): number {
  if (cumbre !== undefined) return alturaSuelo(cumbre);
  if (!cm) return FONDO;
  switch (cm.c) {
    case '~':
    case 'B':
      return -0.7;
    case 'i':
      // El agua de buceo (Radazul): a ras del agua del muelle, algo por debajo del paseo.
      return alturaSuelo(cm.h) - 0.18;
    case 'w':
      // 10 cm por encima del mar, que va bajo toda la isla: a la misma altura, el azul del mar y el
      // verde del charco se peleaban por cada píxel (autor, 2026-11-10).
      return alturaSuelo(cm.h) - 0.15;
    case '#':
      return alturaSuelo(cm.h) + 0.9;
    case '-':
      // El cauce seco del barranco, hundido: los bancales de los lados hacen de paredes (como roca
      // `#` era una meseta; probador, 2026-12-02). No más: el mar va a altura 0 bajo toda la isla y
      // taparía el cauce (salía azul).
      return alturaSuelo(cm.h) - BAJA_CAUCE;
    case 'K': // la cresta de la duna: el lomo redondo lo pone «mundo» encima (kit `duna`)
      return alturaSuelo(cm.h) + 0.1;
    case '"':
    case ';':
      return alturaSuelo(cm.h) + SUBIDA_ENCUENTRO;
    case 'L':
    case 'Q': // los conos salen de entre las coladas
      return alturaSuelo(cm.h) + SUBIDA_COLADA;
    default:
      return alturaSuelo(cm.h);
  }
}

/**
 * El suelo natural, con lo que crece o se echa sobre él (árboles, viñas, sombrillas) y las coladas y
 * crestas bajas: entre estas casillas, un desnivel pequeño se bisela (arte/escala.ts) en vez de ser un
 * escalón. Lo que ocupa casilla entera (casas, muros, roca) y el agua siguen con escalón.
 */
export const SUAVES: ReadonlySet<string> = new Set(['.', ',', ':', '_', '"', ';', 'a', 'D', 't', 'K', 'L', 'T', 'Y', 'b', 'V', 'U', 'O']);

/** Si el paso entre dos casillas vecinas va por una rampa biselada (quien anda sigue `mezclaBisel`). */
export function biselado(a: CasillaMundo | undefined, b: CasillaMundo | undefined): boolean {
  return !!a && !!b && SUAVES.has(a.c) && SUAVES.has(b.c) && Math.abs(alturaCara(a, undefined) - alturaCara(b, undefined)) <= SALTO_BISEL;
}

const COLOR_ARRIBA: Partial<Record<Casilla, string>> = {
  '.': COLORES.hierbaMenta,
  ',': COLORES.arenaCaramelo,
  ':': COLORES.tierra,
  _: COLORES.picon,
  '"': COLORES.hierbaAlta,
  ';': COLORES.malpais,
  '#': '#9C928C',
  '~': COLORES.aguaTurquesa,
  T: COLORES.hierbaHonda,
  Y: COLORES.hierbaMenta,
  b: COLORES.hierbaMenta,
  '=': COLORES.muro,
  '%': '#B8AE9C',
  '^': '#B8AE9C',
  d: COLORES.arenaCaramelo,
  X: COLORES.arenaCaramelo,
  P: COLORES.maderaTostada,
  B: COLORES.aguaTurquesa,
  V: COLORES.picon,
  U: COLORES.tierra,
  // Las coladas, negras y con lajas altas: se distinguen del malpaís rojizo, que sí se pisa.
  L: COLORES.lavaNegra,
  w: COLORES.charcoVerde,
  // Agua clara y somera, más turquesa que el mar: se ve el fondo.
  i: '#43B4C6',
  a: COLORES.arenaDorada,
  Q: COLORES.lavaNegra,
  D: COLORES.arenaDuna,
  K: COLORES.crestaDuna,
  E: COLORES.arenaDuna,
  g: COLORES.tierra,
  f: COLORES.canteria,
  // El mar de nubes, blanco azulado (las nubes las pone «mundo» encima).
  x: '#E4EAEE',
  I: '#8C7A66',
  // El cauce del barranco: grava gris parda.
  '-': '#8F857A',
};

type ColoresIsla = Mundo['isla']['colores'];

/**
 * Ruido suave por casilla, entre 0 y 1: manchas de unas `lado` casillas, sin azar. Interpola los
 * valores de una rejilla gruesa para que las manchas tengan bordes suaves y no sean un damero.
 */
export function manchas(x: number, y: number, lado: number): number {
  const gx = Math.floor(x / lado);
  const gy = Math.floor(y / lado);
  const fx = x / lado - gx;
  const fy = y / lado - gy;
  const v = (i: number, j: number) => (pseudo(clave(gx + i + 64, gy + j + 64)) % 1000) / 1000;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const arriba = v(0, 0) + (v(1, 0) - v(0, 0)) * sx;
  const abajo = v(0, 1) + (v(1, 1) - v(0, 1)) * sx;
  return arriba + (abajo - arriba) * sy;
}

const TIMANFAYA = [new Color(COLORES.picon), new Color(COLORES.piconOxido), new Color(COLORES.piconOcre)];

/** El picón y la tierra de las zonas de volcán, con manchas negras, óxido y ocre como en Timanfaya. */
function colorTimanfaya(x: number, y: number, c: Color): Color {
  const n = Math.min(0.999, Math.max(0, (manchas(x, y, 5) - 0.25) * 1.6));
  const t = n * (TIMANFAYA.length - 1);
  const i = Math.floor(t);
  return c.copy(TIMANFAYA[i]).lerp(TIMANFAYA[i + 1], t - i);
}

/**
 * Lo que se pone encima del suelo (plantas, sombrillas, cabras): debajo, el suelo es del color del
 * de alrededor, para que no quede un cuadro de otro color (bajo las cabras de Cofete se veía uno;
 * probador, 2026-11-24).
 */
const PLANTAS: ReadonlySet<string> = new Set(['T', 'U', 'Y', 'b', 'O', 't', 'A', '$', 'Z', '&']);

/** El suelo más repetido alrededor de una planta (sin contar plantas ni edificios), si hay. */
function sueloAlrededor(m: Mundo, x: number, y: number): CasillaMundo | undefined {
  const cuenta = new Map<string, { n: number; cm: CasillaMundo }>();
  let mejor: { n: number; cm: CasillaMundo } | undefined;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const v = m.casillas.get(clave(x + dx, y + dy));
      if (!v || PLANTAS.has(v.c) || EDIFICIOS.has(v.c) || v.c === 'd' || !TRANSITABLES.has(v.c)) continue;
      const c = cuenta.get(v.c) ?? { n: 0, cm: v };
      c.n++;
      cuenta.set(v.c, c);
      if (!mejor || c.n > mejor.n) mejor = c;
    }
  }
  return mejor?.cm;
}

/**
 * Las paletas de cada aspecto de zona (src/data/aspecto.ts; autor, 2026-12-13). Mandan sobre el suelo propio
 * de la zona en las letras que traen: las ciudades eran de tierra naranja, con las puertas y los solares
 * de caramelo. `lado` es la pared de los desniveles; `ladoRoca`, la de los muros (`#`).
 */
const PALETAS: Readonly<Record<Aspecto, { arriba: Partial<Record<string, string>>; lado: string; ladoRoca?: string }>> = {
  // Aceras gris claro, calzada gris más oscura y muros de piedra gris; bajo los edificios, acera.
  ciudad: {
    arriba: {
      ':': '#BEBDB8', ',': '#94959A', d: '#AEADA9', X: '#AEADA9', '#': '#9EA0A4', '=': '#B4B3AE', U: '#BEBDB8',
      C: '#AEADA9', R: '#AEADA9', S: '#AEADA9', G: '#AEADA9', F: '#AEADA9', J: '#AEADA9', M: '#BEBDB8',
    },
    lado: '#85868B',
    ladoRoca: '#74767B',
  },
  // Mantillo oscuro y musgo bajo los laureles; las veredas, de tierra apagada.
  laurisilva: {
    arriba: { ':': '#5D6943', ',': '#7C7659', '.': '#4E7F48', '"': '#3C7347', d: '#7C7659', T: '#3E6C3D', U: '#5D6943' },
    lado: '#4C4636',
    ladoRoca: '#5A5A52',
  },
  // La pinocha: un manto rojizo de agujas, y el camino, más claro.
  pinar: {
    arriba: { ':': '#9A7A56', ',': '#B59A72', '.': '#7E9956', '"': '#6E8547', d: '#B59A72', T: '#6F8A4D', U: '#9A7A56' },
    lado: '#6B5642',
  },
};

/** Color de la cara de arriba de una casilla de la isla (sin el tono que la varía). */
export function colorDeCasilla(m: Mundo, k: number, esCumbre = false, c = new Color()): Color {
  const [x, y] = deClave(k);
  let cm = m.casillas.get(k);
  if (cm && PLANTAS.has(cm.c)) cm = sueloAlrededor(m, x, y) ?? cm;
  const zona = cm ? m.zonas.get(cm.zona) : undefined;
  if (!esCumbre && zona?.flora === 'volcan' && (cm?.c === '_' || cm?.c === ':')) return colorTimanfaya(x, y, c);
  c.set(colorArriba(cm, esCumbre, m.isla.colores, zona, zona ? aspectoDe(m.isla.id, zona.id) : undefined));
  // La arena, a manchas claras y oscuras: la playa negra del Puerto era una franja lisa (probador,
  // 2026-12-02).
  if (!esCumbre && cm?.c === 'a') c.multiplyScalar(0.9 + manchas(x, y, 3) * 0.2);
  return c;
}

function colorArriba(cm: CasillaMundo | undefined, esCumbre: boolean, isla: ColoresIsla, zona?: DefZona, aspecto?: Aspecto): string {
  if (esCumbre) return isla?.cumbre ?? COLORES.cumbre;
  if (!cm) return COLORES.tierra;
  // Bajo los edificios singulares (`M`), el suelo de la zona: los de Meshy no llenan el solar y
  // asomaba el naranja de debajo de las casas (2026-12-07).
  const c = cm.c === 'M' ? ':' : cm.c;
  const paleta = aspecto ? PALETAS[aspecto].arriba : undefined;
  return paleta?.[c] ?? zona?.suelo?.[c] ?? isla?.suelo?.[c] ?? COLOR_ARRIBA[c] ?? COLORES.arenaCaramelo; // bajo los edificios, como el camino
}

function colorLado(cm: CasillaMundo | undefined, esCumbre: boolean, isla: ColoresIsla, aspecto?: Aspecto): string {
  if (esCumbre) return isla?.ladoCumbre ?? '#9196C6';
  const paleta = aspecto ? PALETAS[aspecto] : undefined;
  if (cm?.c === '#') return paleta?.ladoRoca ?? '#7E746F';
  if (cm?.c === 'a') return COLORES.ladoArena;
  if (cm?.c === 'K' || cm?.c === 'D' || cm?.c === 'E') return COLORES.ladoDuna;
  if (cm?.c === '_' || cm?.c === ';' || cm?.c === 'L' || cm?.c === 'Q') return '#4A4247';
  return paleta?.lado ?? '#8E6A4D';
}

/** El tono de cada estrato de los riscos altos, de abajo arriba. */
const ESTRATOS = [0.9, 1.04, 0.96, 1.1, 0.86, 1];

/** El terreno entero en una malla: caras de arriba y laterales solo donde hay desnivel. */
export function geometriaTerreno(m: Mundo, cumbre: Map<number, number>): BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const c = new Color();
  const tinte = new Color();
  // `tono` varía un poco el color de cada casilla, para que el suelo no sean losas lisas.
  const quad = (a: number[], b: number[], cc: number[], d: number[], n: number[], hex: string | Color, tono = 1) => {
    if (typeof hex === 'string') c.set(hex);
    else c.copy(hex);
    c.multiplyScalar(tono);
    for (const v of [a, b, cc, a, cc, d]) {
      pos.push(v[0], v[1], v[2]);
      nor.push(n[0], n[1], n[2]);
      col.push(c.r, c.g, c.b);
    }
  };
  // Un triángulo de cara plana: la normal sale de sus vértices (las rampas del bisel).
  const tri = (a: number[], b: number[], cc: number[], hex: Color, tono: number, doble = false) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = cc[0] - a[0], vy = cc[1] - a[1], vz = cc[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    c.copy(hex).multiplyScalar(tono);
    for (const [v, s] of doble ? ([[a, 1], [b, 1], [cc, 1], [a, -1], [cc, -1], [b, -1]] as const) : ([[a, 1], [b, 1], [cc, 1]] as const)) {
      pos.push(v[0], v[1], v[2]);
      nor.push(nx * s, ny * s, nz * s);
      col.push(c.r, c.g, c.b);
    }
  };
  const casillas = new Set<number>([...m.casillas.keys(), ...cumbre.keys()]);
  const tope = (kk: number) => alturaCara(m.casillas.get(kk), cumbre.get(kk));
  const suave = (kk: number) => {
    const cv = m.casillas.get(kk);
    return !!cv && SUAVES.has(cv.c) && !cumbre.has(kk);
  };
  /**
   * Las alturas de los 16 vértices (4 × 4, de oeste a este y de norte a sur) de una casilla de suelo: su
   * centro a su altura; sobre cada borde, a media altura con la vecina si también es suelo y no hay más
   * de SALTO_BISEL; y en cada esquina, la media de las cuatro casillas que la tocan. Cada vértice se
   * calcula igual desde cualquier casilla que lo toque, así que no quedan grietas entre ellas.
   */
  const memoria = new Map<number, number[]>();
  const rejilla = (x: number, y: number): number[] => {
    const k = clave(x, y);
    const hecha = memoria.get(k);
    if (hecha) return hecha;
    const t = tope(k);
    const lado = (dx: number, dy: number) => {
      const kk = clave(x + dx, y + dy);
      return suave(kk) && Math.abs(tope(kk) - t) <= SALTO_BISEL ? (t + tope(kk)) / 2 : t;
    };
    const esquina = (sx: number, sy: number) => {
      const ks = [clave(x + sx, y), clave(x, y + sy), clave(x + sx, y + sy)];
      if (!ks.every(suave)) return t;
      const hs = [t, ...ks.map(tope)];
      return Math.max(...hs) - Math.min(...hs) <= SALTO_BISEL ? (hs[0] + hs[1] + hs[2] + hs[3]) / 4 : t;
    };
    const O = lado(-1, 0), E = lado(1, 0), N = lado(0, -1), S = lado(0, 1);
    const g = [esquina(-1, -1), N, N, esquina(1, -1), O, t, t, E, O, t, t, E, esquina(-1, 1), S, S, esquina(1, 1)];
    memoria.set(k, g);
    return g;
  };
  const U = [-0.5, -0.5 + BISEL, 0.5 - BISEL, 0.5];
  for (const k of casillas) {
    const [x, y] = deClave(k);
    const cm = m.casillas.get(k);
    const esCumbre = cumbre.has(k);
    const top = alturaCara(cm, cumbre.get(k));
    const x0 = x - 0.5;
    const x1 = x + 0.5;
    const z0 = y - 0.5;
    const z1 = y + 0.5;
    const arriba = colorDeCasilla(m, k, esCumbre, tinte);
    const tonoArriba = 0.95 + (pseudo(k) % 11) * 0.01;
    const g = suave(k) ? rejilla(x, y) : null;
    if (g && g.some((h) => h !== top)) {
      // Con bisel: la rejilla de 3 × 3 trozos, cada uno en dos triángulos.
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
          const a = [x + U[i]!, g[(j + 1) * 4 + i]!, y + U[j + 1]!];
          const b = [x + U[i + 1]!, g[(j + 1) * 4 + i + 1]!, y + U[j + 1]!];
          const cc = [x + U[i + 1]!, g[j * 4 + i + 1]!, y + U[j]!];
          const d = [x + U[i]!, g[j * 4 + i]!, y + U[j]!];
          tri(a, b, cc, arriba, tonoArriba);
          tri(a, cc, d, arriba, tonoArriba);
        }
      }
      // Lo que queda sin cerrar entre dos rejillas vecinas (en una esquina que no es de las cuatro): se une por el este y el sur.
      for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
        const kv = clave(x + dx, y + dy);
        if (!suave(kv) || Math.abs(tope(kv) - top) > SALTO_BISEL) continue;
        const h = rejilla(x + dx, y + dy);
        for (let s = 0; s < 3; s++) {
          const ia = (n: number) => (dx ? (n * 4 + 3) : (3 * 4 + n));
          const ib = (n: number) => (dx ? (n * 4) : n);
          const a0 = g[ia(s)]!, a1 = g[ia(s + 1)]!, b0 = h[ib(s)]!, b1 = h[ib(s + 1)]!;
          if (Math.abs(a0 - b0) < 1e-6 && Math.abs(a1 - b1) < 1e-6) continue;
          const p = (n: number, alt: number) => (dx ? [x + 0.5, alt, y + U[n]!] : [x + U[n]!, alt, y + 0.5]);
          tri(p(s, a0), p(s + 1, a1), p(s + 1, b1), arriba, tonoArriba, true);
          tri(p(s, a0), p(s + 1, b1), p(s, b0), arriba, tonoArriba, true);
        }
      }
    } else {
      quad([x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0], [0, 1, 0], arriba, tonoArriba);
    }
    const lado = colorLado(cm, esCumbre, m.isla.colores, cm ? aspectoDe(m.isla.id, cm.zona) : undefined);
    const vecinos: [number, number, number[], number[][]][] = [
      [x, y + 1, [0, 0, 1], [[x0, z1], [x1, z1]]],
      [x, y - 1, [0, 0, -1], [[x1, z0], [x0, z0]]],
      [x + 1, y, [1, 0, 0], [[x1, z1], [x1, z0]]],
      [x - 1, y, [-1, 0, 0], [[x0, z0], [x0, z1]]],
    ];
    for (const [vx, vy, n, [[ax, az], [bx, bz]]] of vecinos) {
      const kv = clave(vx, vy);
      const abajo = alturaCara(m.casillas.get(kv), cumbre.get(kv));
      if (abajo >= top) continue;
      // Entre casillas de suelo con poco desnivel no hay escalón: lo cubre la rampa del bisel.
      if (suave(k) && suave(kv) && top - abajo <= SALTO_BISEL) continue;
      if (cm?.c === '#' && top - abajo > 1.4) {
        // Los riscos altos, por estratos de un escalón, de tono algo distinto cada uno: lisos, los
        // acantilados de Los Gigantes parecían un bloque (probador, 2026-12-02).
        for (let y0 = abajo, i = 0; y0 < top - 0.001; y0 += ESCALON, i++) {
          const y1 = Math.min(top, y0 + ESCALON);
          quad([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], n, lado, ESTRATOS[(i + (pseudo(k) & 1)) % ESTRATOS.length]);
        }
        continue;
      }
      quad([ax, abajo, az], [bx, abajo, bz], [bx, top, bz], [ax, top, az], n, lado);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.computeBoundingSphere();
  return g;
}

export interface Decoracion {
  /** Trozo de la isla: cada trozo lleva sus propias mallas, para descartar las que no se ven. */
  zona: string;
  geometria: BufferGeometry;
  /** Color liso, o null si la geometría trae su color por vértice. */
  color: string | null;
  matrices: Matrix4[];
}

/** Lado de los trozos de decoración, en casillas: lo que no se ve se descarta trozo a trozo. */
const TROZO = 12;

/** La decoración del suelo, por trozos: matas de hierba alta, lajas del malpaís y flores. */
export function decoracion(m: Mundo): Decoracion[] {
  const res: Decoracion[] = [];
  const trozos = new Map<string, number[]>();
  for (const k of m.casillas.keys()) {
    const [x, y] = deClave(k);
    const id = `${Math.floor(x / TROZO)},${Math.floor(y / TROZO)}`;
    const lista = trozos.get(id) ?? [];
    lista.push(k);
    trozos.set(id, lista);
  }
  const geosIsla = geometriasDecoracion(m.isla.colores?.matas);
  for (const [id, claves] of trozos) {
    const listas = decoracionDe(m, claves);
    for (const [nombre, matrices] of Object.entries(listas)) {
      const g = geosIsla[nombre as NombreDeco];
      if (matrices.length) res.push({ zona: id, geometria: g.geometria, color: g.color, matrices });
    }
  }
  return res;
}

/** Variantes de las lajas del malpaís: cada casilla toma una, girada de 90 en 90 grados. */
const LAJAS = 3;

/** Geometrías de la decoración, compartidas por todas las zonas. */
export function geometriasDecoracion(colorMatas = '#2F8A5B'): Record<NombreDeco, { geometria: BufferGeometry; color: string | null }> {
  const mata = mergeGeometries(
    [-0.25, 0, 0.25].map((a, i) => new ConeGeometry(0.08, 0.5, 4).translate(0, 0.25, 0).rotateZ(a).rotateY(i * 1.2).translate((i - 1) * 0.1, 0, 0)),
    false,
  )!;
  const flores = mergeGeometries(
    [
      [0, 0],
      [0.14, 0.08],
      [-0.1, 0.12],
    ].map(([a, b]) => new SphereGeometry(0.05, 6, 4).translate(a, 0.05, b)),
    false,
  )!;
  const guijarros = mergeGeometries(
    [
      [0, 0, 0.07],
      [0.12, -0.06, 0.05],
      [-0.08, 0.1, 0.045],
    ].map(([a, b, r]) => new SphereGeometry(r, 6, 4).scale(1.2, 0.5, 1).translate(a, r * 0.25, b)),
    false,
  )!;
  return {
    matas: { geometria: mata, color: colorMatas },
    lajas0: { geometria: piezaKit('lajas', 0), color: null },
    lajas1: { geometria: piezaKit('lajas', 1), color: null },
    lajas2: { geometria: piezaKit('lajas', 2), color: null },
    colada0: { geometria: piezaKit('colada', 0), color: null },
    colada1: { geometria: piezaKit('colada', 1), color: null },
    colada2: { geometria: piezaKit('colada', 2), color: null },
    floresBlancas: { geometria: flores, color: '#FFF8EC' },
    floresAmarillas: { geometria: flores, color: '#FFD84A' },
    guijarrosClaros: { geometria: guijarros, color: COLORES.guijarroClaro },
    guijarrosOscuros: { geometria: guijarros, color: COLORES.guijarroOscuro },
  };
}

type NombreDeco =
  | 'matas'
  | 'lajas0'
  | 'lajas1'
  | 'lajas2'
  | 'colada0'
  | 'colada1'
  | 'colada2'
  | 'floresBlancas'
  | 'floresAmarillas'
  | 'guijarrosClaros'
  | 'guijarrosOscuros';

/** Si la casilla tiene algún vecino con otra letra. */
function bordeDe(m: Mundo, x: number, y: number, letra: string): boolean {
  return [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)].some((k) => m.casillas.get(k)?.c !== letra);
}

function decoracionDe(m: Mundo, claves: number[]): Record<NombreDeco, Matrix4[]> {
  const floresBlancas: Matrix4[] = [];
  const floresAmarillas: Matrix4[] = [];
  const guijarrosClaros: Matrix4[] = [];
  const guijarrosOscuros: Matrix4[] = [];
  const matas: Matrix4[] = [];
  const lajas: Matrix4[][] = Array.from({ length: LAJAS }, () => []);
  const coladas: Matrix4[][] = Array.from({ length: LAJAS }, () => []);
  const giro = new Quaternion();
  const arriba = new Vector3(0, 1, 0);
  const v = new Vector3();
  for (const k of claves) {
    const cm = m.casillas.get(k)!;
    const [x, y] = deClave(k);
    const base = alturaSuelo(cm.h);
    const r = pseudo(k);
    const j = (n: number) => (((r >>> n) & 255) / 255 - 0.5) * 0.3;
    if (cm.c === '.' && r % 5 === 0) {
      // Florecillas sueltas en la hierba corta: puntos de color, no matas (las matas avisan de
      // zona de encuentros).
      (r & 32 ? floresBlancas : floresAmarillas).push(new Matrix4().compose(v.set(x + j(2) * 2, base + 0.02, y + j(9) * 2), IDENT, new Vector3(1, 1, 1)));
    } else if (cm.c === '"') {
      for (let i = 0; i < 3; i++) {
        matas.push(new Matrix4().compose(v.set(x + j(i * 5) * 2, base + 0.12, y + j(i * 5 + 3) * 2), IDENT, new Vector3(1, 0.8 + ((r >>> i) & 3) * 0.15, 1)));
      }
      // En el borde de la hierba alta, una mata más que asoma hacia fuera (sin salir de la casilla
      // más que un poco): la hierba eran alfombras de bordes rectos (probador, 2026-11-24).
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        if (m.casillas.get(clave(x + dx, y + dz))?.c === '"') continue;
        const lado = j(dx * 7 + dz * 13 + 20) * 2.6;
        const sale = 0.42 + j(dx * 3 + dz * 5 + 24) * 0.3;
        giro.setFromAxisAngle(arriba, ((r >>> (dx + 2 + (dz + 2) * 3)) & 15) * 0.4);
        matas.push(new Matrix4().compose(v.set(x + dx * sale + (dz ? lado : 0), base + 0.1, y + dz * sale + (dx ? lado : 0)), giro, new Vector3(0.7, 0.55 + ((r >>> (dx + dz + 9)) & 3) * 0.1, 0.7)));
      }
    } else if (cm.c === 'D') {
      // La arena de duna, que es de encuentros, lleva una mata seca y baja por casilla: así se
      // distingue de la tierra dura, como la hierba alta del resto (probador, 2026-11-13). Cada una
      // girada, de su tamaño y más suelta, y en una de cada tres casillas otra más pequeña: en
      // rejilla y todas iguales se leía como un estampado (probador, 2026-11-24).
      const tam = 0.6 + ((r >>> 3) & 7) * 0.05;
      giro.setFromAxisAngle(arriba, ((r >>> 9) & 63) * 0.1);
      matas.push(new Matrix4().compose(v.set(x + j(4) * 2.5, base + 0.04, y + j(12) * 2.5), giro, new Vector3(tam, 0.45 + ((r >>> 15) & 3) * 0.1, tam)));
      if (r % 3 === 0) {
        giro.setFromAxisAngle(arriba, ((r >>> 18) & 63) * 0.1);
        matas.push(new Matrix4().compose(v.set(x - j(4) * 2.2 + 0.25, base + 0.03, y - j(12) * 2.2 - 0.2), giro, new Vector3(0.45, 0.35, 0.45)));
      }
    } else if (cm.c === 'L' && m.zonas.get(cm.zona)?.lava === 'viva') {
      // La lava viva no lleva lajas: la pinta «mundo» con su material (arte/lava.ts).
    } else if (cm.c === ';' || cm.c === 'L' || (cm.c === 'Q' && bordeDe(m, x, y, 'Q'))) {
      // El malpaís (se pisa) y las coladas (no) llevan las mismas lajas de lava; también el borde
      // de los conos, que asoman por su falda como lava a su pie.
      giro.setFromAxisAngle(arriba, ((r >>> 4) % 4) * (Math.PI / 2));
      const colada = cm.c !== ';';
      const sube = colada ? SUBIDA_COLADA : SUBIDA_ENCUENTRO;
      const alto = colada ? 1.7 + ((r >>> 7) & 3) * 0.12 : 0.55 + ((r >>> 7) & 3) * 0.08;
      (colada ? coladas : lajas)[r % LAJAS].push(new Matrix4().compose(v.set(x, base + sube, y), giro, new Vector3(1, alto, 1)));
    } else if (cm.c === '-') {
      // El cauce seco: cantos rodados, claros y oscuros, por toda la grava.
      for (let i = 0; i < 2; i++) {
        giro.setFromAxisAngle(arriba, (r >>> (6 + i)) % 7);
        (i ? guijarrosOscuros : guijarrosClaros).push(new Matrix4().compose(v.set(x + j(3 + i * 8) * 2.4, base - BAJA_CAUCE, y + j(11 + i * 8) * 2.4), giro, new Vector3(1.6, 1.6, 1.6)));
      }
    } else if ((cm.c === 'a' || cm.c === ':' || cm.c === '_') && r % 4 === 1) {
      // Guijarros sueltos en la arena, la tierra y el picón: el suelo liso parecía sin trabajar.
      giro.setFromAxisAngle(arriba, (r >>> 6) % 7);
      const lista = cm.c === '_' ? guijarrosOscuros : guijarrosClaros;
      lista.push(new Matrix4().compose(v.set(x + j(3) * 2, base, y + j(11) * 2), giro, new Vector3(1, 1, 1)));
    }
  }
  const [lajas0, lajas1, lajas2] = lajas;
  const [colada0, colada1, colada2] = coladas;
  return { matas, lajas0, lajas1, lajas2, colada0, colada1, colada2, floresBlancas, floresAmarillas, guijarrosClaros, guijarrosOscuros };
}

