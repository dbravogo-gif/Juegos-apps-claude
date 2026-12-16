// La presencia en línea (ONLINE.md, O2): ver a los demás jugadores andar por tu isla. Puro: qué se
// envía, cómo se valida lo que llega y cómo se acerca la figura de otro a su casilla. Solo
// `sistemas/red/` habla con Firebase.
//
// Autor (2026-12-15): «a todo el mundo que juegue al juego se le ve en online», sin códigos de grupo,
// y se ve a los de tu misma isla (dentro de un edificio, a los del mismo). Lo de cada uno vive en dos
// sitios de la base de datos: `quien/<uid>` (nombre, persona y dónde, para la lista; cambia poco) y
// `pos/<uid>` (la casilla; cambia en cada paso y solo lo piden los del mismo sitio).
//
// Lo que llega de otro jugador no es de fiar: se lee con `leerQuien` y `leerPos`, que solo dejan
// pasar lo que piden las reglas (`database.rules.json`); el texto se pinta siempre como texto.

import type { Direccion } from './mundo';

/** Sube si cambia la forma de lo que se envía: los de otra versión no se ven, y no se lía. */
export const VERSION_PRESENCIA = 1;
export const MAX_NOMBRE = 16;
const MAX_TEXTO = 60;
const MAX_ID = 40;
/** Casillas que puede alejarse una figura de su sitio antes de saltar en vez de andar. */
export const SALTO = 4;

/** La lista: quién juega, con qué persona y dónde. */
export interface Quien {
  /** Nombre del jugador. */
  n: string;
  /** Su persona (arte/personas.ts). */
  p: string;
  /** Su sitio: la isla o el edificio (`lugarDe`). */
  l: string;
  /** Dónde, para leer: «Lanzarote · Arrecife». */
  d: string;
  v: number;
  /** Retos 1 contra 1 ganados (O3), si ha ganado alguno. */
  g?: number;
}

/** La casilla, relativa al origen de su zona: así no importa que otro tenga otra versión de los mapas. */
export interface Pos {
  l: string;
  /** Su zona. */
  z: string;
  x: number;
  y: number;
  m: Direccion;
}

/** El sitio que comparten los que se ven: la isla, o el edificio en el que está. */
export function lugarDe(isla: number, dentro: string | null): string {
  return dentro ? `sala:${dentro}` : `isla:${isla}`;
}

/** Un nombre que se puede enseñar: sin controles ni espacios de sobra, y no muy largo. */
export function nombreLimpio(nombre: string): string {
  // eslint-disable-next-line no-control-regex
  return nombre.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOMBRE);
}

export function quienDe(nombre: string, persona: string, lugar: string, donde: string, victorias = 0): Quien {
  const q: Quien = { n: nombreLimpio(nombre) || 'Sin nombre', p: persona.slice(0, MAX_ID), l: lugar.slice(0, MAX_ID), d: donde.slice(0, MAX_TEXTO), v: VERSION_PRESENCIA };
  return victorias > 0 ? { ...q, g: Math.min(100000, Math.floor(victorias)) } : q;
}

export function posDe(lugar: string, zona: string, x: number, y: number, origen: { x: number; y: number }, mira: Direccion): Pos {
  return { l: lugar, z: zona, x: x - origen.x, y: y - origen.y, m: mira };
}

export const mismaPos = (a: Pos | null, b: Pos): boolean => a !== null && a.l === b.l && a.z === b.z && a.x === b.x && a.y === b.y && a.m === b.m;
export const mismoQuien = (a: Quien | null, b: Quien): boolean => a !== null && a.n === b.n && a.p === b.p && a.l === b.l && a.d === b.d && a.g === b.g;

const texto = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
const entero = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= -1000 && v <= 5000;
const DIRECCIONES: readonly unknown[] = ['n', 's', 'e', 'o'];

/** Lo que llega en `quien/<uid>`, si es válido y de esta versión; si no, null. */
export function leerQuien(x: unknown): Quien | null {
  if (!x || typeof x !== 'object') return null;
  const q = x as Record<string, unknown>;
  if (q.v !== VERSION_PRESENCIA || !texto(q.n, MAX_NOMBRE) || !texto(q.p, MAX_ID) || !texto(q.l, MAX_ID) || !texto(q.d, MAX_TEXTO)) return null;
  const n = nombreLimpio(q.n);
  if (!n) return null;
  const g = q.g;
  return { n, p: q.p, l: q.l, d: q.d, v: q.v, ...(Number.isInteger(g) && (g as number) > 0 && (g as number) <= 100000 ? { g: g as number } : {}) };
}

/** Lo que llega en `pos/<uid>`, si es válido; si no, null. */
export function leerPos(x: unknown): Pos | null {
  if (!x || typeof x !== 'object') return null;
  const p = x as Record<string, unknown>;
  if (!texto(p.l, MAX_ID) || !texto(p.z, MAX_ID) || !entero(p.x) || !entero(p.y) || !DIRECCIONES.includes(p.m)) return null;
  return { l: p.l, z: p.z, x: p.x, y: p.y, m: p.m as Direccion };
}

/**
 * Acerca una figura a su casilla, como mucho `paso` casillas (en línea recta). Si está a más de
 * `SALTO`, llega de golpe: ha entrado por una puerta, ha viajado o se perdieron avisos.
 */
export function acercar(desde: { x: number; y: number }, hasta: { x: number; y: number }, paso: number): { x: number; y: number } {
  const dx = hasta.x - desde.x;
  const dy = hasta.y - desde.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d <= paso || d > SALTO) return { x: hasta.x, y: hasta.y };
  return { x: desde.x + (dx / d) * paso, y: desde.y + (dy / d) * paso };
}
