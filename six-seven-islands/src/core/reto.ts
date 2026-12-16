// El combate en red entre amigos (ONLINE.md, O1), sin red todavía. Los dos navegadores parten del mismo
// estado (los dos equipos y una semilla común) y en cada turno solo se mandan sus acciones. Cada uno
// resuelve el turno con el mismo motor y compara la huella del estado con la del otro: si no coinciden,
// el combate se ha desincronizado y se corta. El transporte (Firebase) llegará en O2 y no está aquí.

import { banquillo, debeRecargar, iniciarCombate, refsVivas, reemplazar, resolverTurno, validarDecisiones, type Accion, type EstadoCombate, type IdLado, type Resultado } from './combate';
import { curarDelTodo } from './criatura';
import type { Criatura, DatosJuego } from './modelo';
import { crearRng } from './rng';

/**
 * Un resumen de 32 bits de cualquier valor de datos (FNV-1a sobre su JSON con las claves ordenadas): el
 * mismo valor da la misma huella en cualquier navegador, se escriban sus claves en el orden que sea.
 */
export function huella(valor: unknown): number {
  let h = 0x811c9dc5;
  const texto = canonico(valor);
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function canonico(v: unknown): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v) ?? 'null';
  if (Array.isArray(v)) return `[${v.map((x) => (x === undefined ? 'null' : canonico(x))).join(',')}]`;
  const o = v as Record<string, unknown>;
  const claves = Object.keys(o).filter((k) => o[k] !== undefined).sort();
  return `{${claves.map((k) => `${JSON.stringify(k)}:${canonico(o[k])}`).join(',')}}`;
}

/** Lo que pone cada uno al retar (las reglas del reto; las decide el autor en ONLINE.md). */
export interface ReglasReto {
  /** Todas las criaturas a este nivel; sin él, cada una con el suyo. */
  nivel?: number;
}

/** Las reglas de los retos 1 contra 1 (autor, 2026-12-15): todas las criaturas al nivel 50. */
export const REGLAS_1C1: ReglasReto = { nivel: 50 };
/**
 * La versión de los datos de combate: su huella. Dos navegadores con versiones distintas del juego (uno sin recargar
 * tras publicarse otra) calcularían turnos distintos, así que solo juegan juntos si coincide.
 */
export function versionDatos(datos: DatosJuego): number {
  return huella(datos);
}

/** Lo que dura cada turno de un reto (autor, 2026-12-15). */
export const SEGUNDOS_TURNO = 30;

/** Por qué no vale un equipo que llega por la red (vacío si vale). Entre amigos basta con que cuadre con los datos. */
export function problemasEquipo(equipo: readonly Criatura[], datos: DatosJuego): string[] {
  const p: string[] = [];
  if (equipo.length < 1 || equipo.length > 6) p.push(`equipo de ${equipo.length}`);
  const uids = new Set<string>();
  for (const c of equipo) {
    if (uids.has(c.uid)) p.push(`uid repetido ${c.uid}`);
    uids.add(c.uid);
    if (!datos.especies[c.especie]) p.push(`especie desconocida ${c.especie}`);
    if (!Number.isInteger(c.nivel) || c.nivel < 1 || c.nivel > 100) p.push(`${c.uid}: nivel ${c.nivel}`);
    if (!Number.isInteger(c.valia) || c.valia < 1 || c.valia > 14 || (c.valiaGanada ?? 0) < 0 || (c.valiaGanada ?? 0) > 5) p.push(`${c.uid}: valía`);
    if (!datos.temperamentos.some((t) => t.id === c.temperamento)) p.push(`${c.uid}: temperamento ${c.temperamento}`);
    if (c.movimientos.length < 1 || c.movimientos.length > 4) p.push(`${c.uid}: ${c.movimientos.length} ataques`);
    for (const m of c.movimientos) if (!datos.movimientos[m.id]) p.push(`${c.uid}: ataque desconocido ${m.id}`);
  }
  return p;
}

/**
 * El estado de partida de un reto 1 contra 1: los dos equipos curados del todo (y al nivel de las reglas),
 * sin experiencia, con la semilla común. Lo calculan los dos navegadores por su cuenta y sale igual.
 */
export function empezarReto(equipos: [readonly Criatura[], readonly Criatura[]], semilla: string, reglas: ReglasReto, datos: DatosJuego): Resultado {
  for (const [i, e] of equipos.entries()) {
    const p = problemasEquipo(e, datos);
    if (p.length) throw new Error(`Equipo ${i} no válido: ${p.join('; ')}`);
  }
  // Cada uid, con su lado delante: los dos equipos pueden traer el mismo (la inicial sale igual en todas las
  // partidas) y el combate y sus figuras van por uid.
  const preparar = (e: readonly Criatura[], lado: number) => e.map((c) => curarDelTodo({ ...c, uid: `${lado}-${c.uid}`, ...(reglas.nivel ? { nivel: reglas.nivel } : {}) }, datos));
  return iniciarCombate(
    { equipos: [preparar(equipos[0], 0), preparar(equipos[1], 1)], formato: 1, salvaje: false, control: ['jugador', 'jugador'], rng: crearRng(semilla), experiencia: false },
    datos,
  );
}

/** Lo que manda cada jugador en un turno: lo que hace (o, con `reemplazo`, a quién saca) y la huella con que empezó. */
export interface Jugada {
  turno: number;
  lado: IdLado;
  /** La huella del estado con que se decidió: si no es la del otro, estáis desincronizados. */
  huella: number;
  acciones?: (Accion | null)[];
  /** Tras caer su criatura, el índice de la que saca. */
  reemplazo?: number;
}

export class Desincronizado extends Error {}

/** Lo que tiene que mandar ahora un lado: acciones, un reemplazo o nada (espera al otro). */
export function falta(e: EstadoCombate, lado: IdLado): 'acciones' | 'reemplazo' | null {
  if (e.fin) return null;
  if (e.pendientes.length) return e.pendientes.some((r) => r.lado === lado) ? 'reemplazo' : null;
  return 'acciones';
}

/**
 * Aplica las jugadas de los dos lados al estado. Comprueba que las dos partan de este estado (la huella) y
 * que sean válidas; si no, lanza: el otro navegador va desincronizado o manda algo que no se puede hacer.
 */
export function aplicarJugadas(e: EstadoCombate, jugadas: readonly Jugada[], datos: DatosJuego): Resultado {
  const h = huella(e);
  for (const j of jugadas) {
    if (j.turno !== e.turno) throw new Desincronizado(`jugada del turno ${j.turno} en el ${e.turno}`);
    if (j.huella !== h) throw new Desincronizado(`el lado ${j.lado} partía de otro estado`);
  }
  if (e.pendientes.length) {
    let r: Resultado = { estado: e, eventos: [] };
    for (const ref of e.pendientes) {
      const j = jugadas.find((x) => x.lado === ref.lado && x.reemplazo !== undefined);
      if (!j) throw new Error(`falta el reemplazo del lado ${ref.lado}`);
      const sig = reemplazar(r.estado, ref, j.reemplazo!, datos);
      r = { estado: sig.estado, eventos: [...r.eventos, ...sig.eventos] };
    }
    return r;
  }
  const decisiones: Partial<Record<IdLado, (Accion | null)[]>> = {};
  for (const lado of [0, 1] as const) {
    const j = jugadas.find((x) => x.lado === lado && x.acciones);
    if (!j) throw new Error(`faltan las acciones del lado ${lado}`);
    // En un reto no se usan objetos: la mochila del otro no se ve, y entre amigos se lucha a pelo.
    if (j.acciones!.some((a) => a?.tipo === 'objeto')) throw new Desincronizado(`el lado ${lado} usa un objeto`);
    validarDecisiones(e, lado, j.acciones!, datos);
    decisiones[lado] = j.acciones!;
  }
  return resolverTurno(e, decisiones, datos);
}

/**
 * Lo que se manda solo si se acaban los 30 segundos (ONLINE.md; lo decidí yo: lo más previsible y sin azar):
 * en cada hueco, el primer ataque con PP (el empujón, si no le queda ninguno); si hay que sacar a otra, la
 * primera que pueda salir.
 */
export function jugadaPorTiempo(e: EstadoCombate, lado: IdLado): { acciones?: (Accion | null)[]; reemplazo?: number } {
  if (falta(e, lado) === 'reemplazo') return { reemplazo: banquillo(e, lado)[0] };
  const acciones: (Accion | null)[] = [];
  for (const ref of refsVivas(e, lado)) {
    if (debeRecargar(e, ref)) {
      acciones[ref.hueco] = null;
      continue;
    }
    const c = e.lados[lado].equipo[e.lados[lado].activos[ref.hueco]];
    acciones[ref.hueco] = { tipo: 'movimiento', indice: Math.max(0, c.movimientos.findIndex((m) => m.pp > 0)) };
  }
  return { acciones };
}

const entero = (x: unknown, min: number, max: number): x is number => Number.isInteger(x) && (x as number) >= min && (x as number) <= max;

/** Una acción que llega por la red, si tiene una forma que se pueda mandar en un reto (sin objetos ni huida). */
function leerAccion(x: unknown): Accion | null | undefined {
  if (x === null) return null;
  if (typeof x !== 'object') return undefined;
  const a = x as Record<string, unknown>;
  if (a.tipo === 'cambio' && entero(a.indice, 0, 5) && Object.keys(a).length === 2) return { tipo: 'cambio', indice: a.indice };
  if (a.tipo !== 'movimiento' || !entero(a.indice, 0, 3)) return undefined;
  const m: Accion = { tipo: 'movimiento', indice: a.indice };
  for (const k of Object.keys(a)) if (!['tipo', 'indice', 'objetivo', 'transformar'].includes(k)) return undefined;
  if (a.objetivo !== undefined) {
    const o = a.objetivo as Record<string, unknown> | null;
    if (!o || typeof o !== 'object' || !entero(o.lado, 0, 1) || !entero(o.hueco, 0, 2)) return undefined;
    m.objetivo = { lado: o.lado as IdLado, hueco: o.hueco };
  }
  if (a.transformar !== undefined) {
    if (a.transformar !== true) return undefined;
    m.transformar = true;
  }
  return m;
}

/**
 * Una jugada que llega por la red, leída sin fiarse: null si no tiene la forma de una jugada. Si vale en el
 * estado del combate lo dice después `aplicarJugadas`.
 */
export function leerJugada(texto: string): Jugada | null {
  let x: unknown;
  try {
    x = JSON.parse(texto);
  } catch {
    return null;
  }
  if (!x || typeof x !== 'object') return null;
  const j = x as Record<string, unknown>;
  if (!entero(j.turno, 0, 9999) || !entero(j.lado, 0, 1) || !entero(j.huella, 0, 0xffffffff)) return null;
  const base = { turno: j.turno, lado: j.lado as IdLado, huella: j.huella };
  if (j.reemplazo !== undefined) return entero(j.reemplazo, 0, 5) && j.acciones === undefined ? { ...base, reemplazo: j.reemplazo } : null;
  if (!Array.isArray(j.acciones) || j.acciones.length < 1 || j.acciones.length > 3) return null;
  const acciones = j.acciones.map(leerAccion);
  return acciones.some((a) => a === undefined) ? null : { ...base, acciones: acciones as (Accion | null)[] };
}

/** Un equipo que llega por la red (el JSON de sus criaturas), o null si no cuadra con los datos del juego. */
export function leerEquipo(texto: string, datos: DatosJuego): Criatura[] | null {
  try {
    const e = JSON.parse(texto) as unknown;
    if (!Array.isArray(e) || e.some((c) => !c || typeof c !== 'object' || !Array.isArray((c as Criatura).movimientos))) return null;
    return problemasEquipo(e as Criatura[], datos).length ? null : (e as Criatura[]);
  } catch {
    return null;
  }
}

/** Los nombres de campo que guardan un lado (0 o 1) en el estado, los eventos y las acciones. */
const CAMPOS_LADO = new Set(['lado', 'ultimaCaida', 'iniciativa']);
const RESULTADO_ESPEJO: Readonly<Record<string, string>> = { victoria: 'derrota', derrota: 'victoria' };

/**
 * El combate visto desde el otro lado (ONLINE.md, O3: «tu lado siempre abajo»). El estado de verdad es el
 * mismo en los dos navegadores (quien reta es el lado 0); el retado lo pinta con los lados cambiados. Vale
 * para el estado, los eventos y las acciones: cambia de sitio los dos lados, da la vuelta a cada `lado` y a
 * la victoria. Hacerlo dos veces deja lo mismo. Solo para enseñar: el turno se resuelve con el de verdad.
 */
export function espejo<T>(x: T): T {
  if (Array.isArray(x)) return x.map(espejo) as T;
  if (!x || typeof x !== 'object') return x;
  const r: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    if (CAMPOS_LADO.has(k) && (v === 0 || v === 1)) r[k] = 1 - v;
    else if (k === 'lados' && Array.isArray(v) && v.length === 2) r[k] = [espejo(v[1]), espejo(v[0])];
    else if ((k === 'fin' || k === 'resultado') && typeof v === 'string') r[k] = RESULTADO_ESPEJO[v] ?? v;
    else r[k] = espejo(v);
  }
  return r as T;
}
