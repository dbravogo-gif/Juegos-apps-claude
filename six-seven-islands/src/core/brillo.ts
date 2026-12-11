// Las criaturas brillantes (autor, 2026-12-10: «por código, sin crear el doble de imágenes ni de
// modelos»). Una salvaje de cada PROB_BRILLANTE sale con otros colores: el mismo modelo y la misma
// imagen con otros colores, un tono distinto por línea evolutiva para que no se parezcan todas.
//
// Se decide por su `uid`, que ya es aleatorio: así no gasta tiradas del generador (las partidas y las
// pruebas siguen igual) y cada ejemplar es brillante o no para siempre, también al intercambiarlo.

import type { Criatura } from './modelo';

/** Una de cada tantas salvajes. Con unos 300-600 encuentros por partida, sale alguna, pero pocas. */
export const PROB_BRILLANTE = 400;

/** Un hash de texto pequeño y estable (FNV-1a de 32 bits). */
function hash(texto: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** ¿Saldría brillante una salvaje con este uid? */
export function esBrillanteUid(uid: string): boolean {
  return hash(uid) % PROB_BRILLANTE === 0;
}

/**
 * Marca como brillante a una salvaje recién creada, si le toca. `siempre`: todas, para verlas sin
 * esperar (`?brillantes` en la dirección). Devuelve la misma criatura.
 */
export function marcarBrillo(c: Criatura, siempre = false): Criatura {
  if (siempre || esBrillanteUid(c.uid)) c.brillante = true;
  return c;
}

/** La línea evolutiva de una especie: «c041-2» → «c041», «inicial-agua-3» → «inicial-agua». */
export function linea(especie: string): string {
  return especie.replace(/-\d+[a-z]?$/, '');
}

/**
 * Cómo cambia de color una brillante (autor, 2026-12-11: antes casi todas salían azules o amarillas
 * y el negro no cambiaba). Se trabaja en OKLab, que reparte los tonos como los ve el ojo:
 * - `giro`: cuánto gira el tono de lo que tiene color, en radianes. Lleva el tono dominante de la
 *   línea al suyo de la paleta (data/brillo.ts, de herramientas/brillo.py), repartidos para que no
 *   se repitan.
 * - `tono`: ese tono final, en radianes; hacia él se tiñen los grises, los negros y los blancos,
 *   que con solo girar no cambiaban.
 * Es el mismo para toda la línea, para que la evolución de una brillante siga pareciendo de la familia.
 */
export interface Brillo {
  estilo: EstiloBrillo;
  /** Cuánto gira el color, en radianes. */
  giro: number;
  /** El tono, en radianes, del que se tiñe lo que no tiene color (B y C). */
  tono: number;
}

/**
 * Tres estilos, que el autor elige por línea en data/brillo.ts (2026-12-11: «hay algunas que están
 * peor que antes; la inicial de fuego antes era mucho mejor»):
 * - `A`, el de antes: gira el tono un ángulo fijo por línea (giroAntiguo) en RGB, como `hue()` de
 *   three; lo que no tiene color se queda igual.
 * - `B`: lleva su color dominante al tono final repartido y tiñe negros, grises y blancos de un
 *   segundo tono (`negro` en data/brillo.ts). Con el mismo tono para todo salía de un solo color
 *   (autor, 2026-12-11: «elimina las que parezcan monocromas, como el Ravich B»).
 * - `C`: como B, pero lo oscuro y casi sin color (un cuerpo negro) se queda como está, sin girar ni
 *   teñir; solo se tiñen, más suave, los grises claros y los blancos.
 */
export type EstiloBrillo = 'A' | 'B' | 'C';

/** El giro de antes (estilo A), en grados: de 60 a 300, por la línea. */
export function giroAntiguo(lineaId: string): number {
  return 60 + (hash(lineaId) % 241);
}

/**
 * El brillo de una línea con su tono dominante y su tono final, en grados de OKLab (estilos B y C).
 * `negro`, el tono de lo que no tiene color en B; C tiñe sus grises claros del tono final.
 */
export function brilloDeTonos(tono: number, objetivo: number, estilo: 'B' | 'C' = 'B', negro = objetivo): Brillo {
  const tinte = estilo === 'B' ? negro : objetivo;
  return { estilo, giro: ((objetivo - tono) * Math.PI) / 180, tono: (tinte * Math.PI) / 180 };
}

/** Lo que guarda data/brillo.ts de cada línea, en grados de OKLab. */
export interface TonosBrillo {
  tono: number;
  objetivo: number;
  negro?: number;
  estilo?: EstiloBrillo;
}

/** El brillo de una línea con su entrada de data/brillo.ts (B si no dice estilo). */
export function brilloLinea(lineaId: string, d: TonosBrillo): Brillo {
  if (d.estilo === 'A') return { estilo: 'A', giro: (giroAntiguo(lineaId) * Math.PI) / 180, tono: 0 };
  return brilloDeTonos(d.tono, d.objetivo, d.estilo ?? 'B', d.negro);
}

/**
 * Los umbrales del teñido, los mismos en el shader de los modelos (arte/criaturas3d.ts). En OKLab,
 * la saturación (croma) va de 0 a unos 0,3 y la luz de 0 (negro) a 1 (blanco).
 * - `gris`: por debajo de la primera saturación se tiñe del todo; por encima de la segunda, nada.
 * - `negro`: lo más oscuro (pupilas, contornos) se queda negro; desde la segunda luz, se tiñe.
 * - `blanco`: los blancos se tiñen a medias (brillos y dientes no se vuelven de colores fuertes).
 * - `tinte`: la saturación que gana un gris. `aclara`, la luz que gana lo oscuro (hasta `oscuro`),
 *   para que un negro pase a un color profundo y no a un negro con matiz.
 * - En el estilo C, `negroC` en vez de `negro`, `tinteC` en vez de `tinte` y sin aclarar.
 */
export const TINTE_BRILLO = {
  gris: [0.02, 0.06],
  negro: [0.1, 0.2],
  negroC: [0.35, 0.55],
  tinteC: 0.06,
  blanco: [0.85, 0.97],
  tinte: 0.1,
  aclara: 0.1,
  oscuro: [0.25, 0.5],
} as const;

/** RGB lineal (0-1) a OKLab [luz, a, b], con las matrices de Björn Ottosson. */
export function oklab(r: number, g: number, b: number): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab a RGB lineal, sin recortar. */
export function rgbDeOklab(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const suave = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const recorta = (x: number): number => Math.min(1, Math.max(0, x));

/** El color de un píxel de una brillante, en RGB lineal (0-1). El shader hace lo mismo. */
export function colorBrillo(r: number, g: number, b: number, br: Brillo): [number, number, number] {
  const cos = Math.cos(br.giro);
  const sen = Math.sin(br.giro);
  if (br.estilo === 'A') {
    // Giro alrededor del eje gris (1, 1, 1), como hue() de three.
    const k = 0.57735;
    const gris = k * (r + g + b) * k * (1 - cos);
    return [
      recorta(r * cos + k * (b - g) * sen + gris),
      recorta(g * cos + k * (r - b) * sen + gris),
      recorta(b * cos + k * (g - r) * sen + gris),
    ];
  }
  const T = TINTE_BRILLO;
  const c = br.estilo === 'C';
  const negro = c ? T.negroC : T.negro;
  const tinte = c ? T.tinteC : T.tinte;
  const [L, a0, b0] = oklab(r, g, b);
  const croma = Math.hypot(a0, b0);
  const neutro = 1 - suave(T.gris[0], T.gris[1], croma);
  const t = neutro * suave(negro[0], negro[1], L) * (1 - 0.5 * suave(T.blanco[0], T.blanco[1], L));
  // En C, lo oscuro y casi sin color no gira: `gira` es 0 en un negro y 1 en lo que tiene color.
  const gira = c ? 1 - neutro * (1 - suave(negro[0], negro[1], L)) : 1;
  const a = a0 + (a0 * cos - b0 * sen - a0) * gira + Math.cos(br.tono) * tinte * t;
  const bb = b0 + (a0 * sen + b0 * cos - b0) * gira + Math.sin(br.tono) * tinte * t;
  const luz = c ? L : L + t * T.aclara * (1 - suave(T.oscuro[0], T.oscuro[1], L));
  const [rr, gg, b2] = rgbDeOklab(luz, a, bb);
  return [recorta(rr), recorta(gg), recorta(b2)];
}
