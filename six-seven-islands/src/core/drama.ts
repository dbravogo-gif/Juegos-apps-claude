// Las escenas de revelación (autor, 2026-12-14: «la liga, la cueva y los lugares de los legendarios
// deben ser especiales, épicos, y mejor si hay drama o incertidumbre antes de ver lo que hay»). Una
// escena es una lista de pasos que se suceden a ritmo fijo: luz que baja o sube, temblores, sonidos,
// la cámara que va hacia alguien, una figura que surge, focos que se encienden y un rótulo grande.
// Aquí solo está el reloj y qué escena salta dónde: puro, sin DOM ni azar. Lo que se ve lo pinta el
// subsistema «drama»; la partida bloquea al jugador mientras dura.

import type { Condicion, Direccion } from './mundo';

/** Pasos fijos por segundo (los de la partida). */
export const PASOS_POR_SEGUNDO = 60;

export type PasoEscena = (
  /** La oscuridad de la sala: 0, nada; 1, negro. Se llega a `nivel` en `segundos`. */
  | { tipo: 'luz'; nivel: number; segundos: number }
  /** Tiembla la cámara: `fuerza` en casillas, y se apaga en `segundos`. */
  | { tipo: 'temblor'; fuerza: number; segundos: number }
  | { tipo: 'sonido'; nombre: string }
  /** La cámara va a un personaje (de la zona de la escena) o, sin él, vuelve al jugador. */
  | { tipo: 'camara'; personaje?: string; distancia?: number; elevacion?: number }
  /** Surge una figura que no estaba (su condición `con` es `escena:<id>`): del suelo o creciendo. */
  | { tipo: 'aparecer'; personaje: string; como: 'surgir' | 'crecer' | 'bajar'; segundos: number }
  /** Un foco de luz que se enciende sobre una casilla de la zona (o sobre un personaje). */
  | { tipo: 'foco'; x: number; y: number }
  /** Alguien se da la vuelta (solo se ve: su vista es la de sus datos). */
  | { tipo: 'girar'; personaje: string; mira: Direccion }
  /** El rótulo grande: el nombre de quien espera y, debajo, lo que es. `{amigo}` es el nombre de tu amigo. */
  | { tipo: 'rotulo'; titulo: string; subtitulo?: string; segundos: number }
  | { tipo: 'esperar'; segundos: number }
  /** Una cosa que se deshace (el permafrost de Hieltitan, que funde el fuego): se encoge y se va. */
  | { tipo: 'fundir'; personaje: string; segundos: number }
  /** Las estelas de un puzle de glifos arden a la vez (core/glifos.ts), antes de lo que despiertan. */
  | { tipo: 'glifos'; puzle: string }
  /**
   * Tu primera criatura de un tipo (`de`) sale junto a algo (`hacia`, un personaje) y le echa su aliento
   * durante `segundos`: el fuego contra el permafrost, con vapor (probador, 2026-12-15: no se veía quién lo fundía).
   */
  | { tipo: 'aliento'; de: string; hacia: string; segundos: number }
) & {
  /** Segundos que se espera tras empezar este paso antes de seguir (0 si no se dice: van a la vez). */
  tras?: number;
};

export interface DefEscena {
  id: string;
  /** La zona (o sala) donde salta, y el rectángulo de casillas de la zona que la dispara al pisarlo. */
  zona: string;
  x: readonly [number, number];
  y: readonly [number, number];
  /** Solo salta si se cumple (la Liga ganada, para Quetzaón). */
  con?: Condicion;
  /** Cómo mira alguien mientras no se ha visto la escena (el campeón, de espaldas). Solo se ve. */
  antes?: readonly { personaje: string; mira: Direccion }[];
  pasos: readonly PasoEscena[];
  /**
   * Al acabar: hablar con alguien (la leyenda, el campeón), que lleva a su combate; o que un entrenador
   * venga a retarte aunque no te vea (el guardián de cada piso).
   */
  luego?: { hablar: string } | { reta: string };
}

/** La condición que se cumple al ver una escena (y que hace aparecer a quien surge en ella). */
export const vista = (id: string): Condicion => `escena:${id}`;

/** Lo que se tarda tras un paso, en pasos fijos. */
export function ticsDe(p: PasoEscena): number {
  const s = p.tipo === 'esperar' ? p.segundos : (p.tras ?? 0);
  return Math.round(s * PASOS_POR_SEGUNDO);
}

/** Lo que dura una escena entera, en segundos (sin contar lo que dura el último efecto). */
export function duracion(e: DefEscena): number {
  return e.pasos.reduce((s, p) => s + ticsDe(p), 0) / PASOS_POR_SEGUNDO;
}

/** Una escena en marcha: por qué paso va y cuántos pasos fijos quedan de espera. */
export interface EnCurso {
  escena: DefEscena;
  i: number;
  espera: number;
}

export function empezar(escena: DefEscena): EnCurso {
  return { escena, i: 0, espera: 0 };
}

/**
 * Un paso fijo de la escena: los pasos que empiezan ahora (pueden ser varios a la vez) y si ya ha
 * acabado. Cambia `e`.
 */
export function avanzarEscena(e: EnCurso): { empiezan: PasoEscena[]; fin: boolean } {
  if (e.espera > 0) {
    e.espera--;
    return { empiezan: [], fin: false };
  }
  const empiezan: PasoEscena[] = [];
  while (e.i < e.escena.pasos.length) {
    const p = e.escena.pasos[e.i++]!;
    empiezan.push(p);
    const t = ticsDe(p);
    if (t > 0) {
      e.espera = t - 1;
      return { empiezan, fin: false };
    }
  }
  return { empiezan, fin: true };
}

/** La escena que salta al pisar la casilla x, y (de la zona `zona`), o null si no hay o ya se vio. */
export function escenaEn(escenas: readonly DefEscena[], zona: string, x: number, y: number, condiciones: readonly string[]): DefEscena | null {
  for (const e of escenas) {
    if (e.zona !== zona || condiciones.includes(vista(e.id))) continue;
    if (e.con && !condiciones.includes(e.con)) continue;
    if (x >= e.x[0] && x <= e.x[1] && y >= e.y[0] && y <= e.y[1]) return e;
  }
  return null;
}

/**
 * La penumbra de una sala antes de su escena (la Liga: cada piso a media luz hasta que el guardián te
 * ve; la cima, a oscuras): cuánta oscuridad hay y hasta cuándo.
 */
export interface Penumbra {
  sala: string;
  nivel: number;
  /** Se va al cumplirse. */
  hasta: Condicion;
  /** Focos encendidos mientras tanto (el guardián, bajo el suyo), en casillas de la sala. */
  focos?: readonly { x: number; y: number }[];
}

/**
 * Un encuadre de cámara para un sitio grande (la torre de la Liga): dentro del rectángulo de casillas de
 * la zona, la cámara se aleja, baja y mira más arriba para que quepa entero (probador, 2026-12-14: desde el
 * sendero solo se veía la base).
 */
export interface Encuadre {
  zona: string;
  x: readonly [number, number];
  y: readonly [number, number];
  distancia: number;
  /** En grados. */
  elevacion: number;
  /** Cuánto más arriba mira (casillas) y cuánto más al norte. */
  subir: number;
  adelantar: number;
}

/** El encuadre de la casilla x, y de la zona, o null. */
export function encuadreEn(encuadres: readonly Encuadre[] | undefined, zona: string, x: number, y: number): Encuadre | null {
  return encuadres?.find((e) => e.zona === zona && x >= e.x[0] && x <= e.x[1] && y >= e.y[0] && y <= e.y[1]) ?? null;
}

/** La oscuridad de la sala `sala` con estas condiciones (0 si no tiene penumbra o ya pasó). */
export function oscuridadDe(penumbras: readonly Penumbra[], sala: string | undefined, condiciones: readonly string[]): number {
  const p = sala ? penumbras.find((q) => q.sala === sala) : undefined;
  return p && !condiciones.includes(p.hasta) ? p.nivel : 0;
}
