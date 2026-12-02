// La regata del gimnasio de Agua (Tenerife; autor, 2026-12-02: manejo por «rumbo»). El barquillo
// avanza solo y se lleva con ← y → entre rocas, boyas y remolinos; chocar frena y las olas buenas
// empujan. Contra el barquillo de un aprendiz: si llegas antes a la meta, lucháis en su roca; si no,
// vuelves al principio del tramo. Núcleo puro y determinista: sin reloj ni DOM; el tiempo entra en
// pasos fijos (`dt`) y el canal se genera con una semilla.

import type { Direccion } from './mundo';
import { crearRng, entero, probabilidad, siguiente } from './rng';

/** Lo que hay en cada casilla del canal: agua, roca, boya, remolino u ola buena. */
export type CasillaRegata = '.' | '#' | 'o' | '@' | '^';

export interface DefTramo {
  id: string;
  /** El canal, de la salida (fila 0) a la meta (la última fila), con el mismo ancho en todas. */
  canal: readonly string[];
  /** Filas por segundo del barquillo rival: va a ritmo fijo y no choca (sigue su propia ruta). */
  rival: number;
}

/** Una regata de un gimnasio: el tramo, la sala, dónde se llega al ganar y el aprendiz rival. */
export interface DefRegata {
  tramo: DefTramo;
  sala: string;
  /** En coordenadas de la sala: delante del aprendiz, que te ve y te reta. */
  llegada: { x: number; y: number; mira: Direccion };
  rival: string;
  /** Qué tramo es (1 a 3), para el letrero. */
  numero: number;
}

export interface EstadoRegata {
  /** Segundos de carrera. */
  t: number;
  /** Carril (0 a ancho − 1, continuo) y filas recorridas del jugador. */
  x: number;
  y: number;
  /** Filas por segundo. */
  v: number;
  /** Segundos que quedan del golpe de la última roca: no se acelera mientras dura. */
  golpe: number;
  /** Segundos hasta poder volver a frenarse con una boya o empujarse con una ola. */
  enfriar: number;
  choques: number;
  rivalY: number;
  fin: null | 'gana' | 'pierde';
}

/** Los números del barquillo, en carriles y filas por segundo. */
export const BARCO = {
  base: 4.2,
  maxima: 6.6,
  minima: 1.0,
  /** Lo que gana (o pierde, si va de más) por segundo hasta volver a la velocidad base. */
  recupera: 1.8,
  /** Carriles por segundo con la flecha apretada. */
  lateral: 6,
  golpe: 0.6,
  /** Lo que empuja una ola buena y lo que deja una boya. */
  ola: 2.2,
  boya: 0.6,
  /** Carriles por segundo que arrastra un remolino, y cuánto frena por segundo. */
  remolino: 2.4,
  frenoRemolino: 0.9,
} as const;

export const ancho = (def: DefTramo): number => def.canal[0]!.length;
export const largo = (def: DefTramo): number => def.canal.length;

/** La casilla de una posición: fuera del canal por los lados es roca; pasada la meta, agua. */
export function casillaEn(def: DefTramo, x: number, y: number): CasillaRegata {
  const col = Math.round(x);
  const fila = Math.floor(y);
  if (col < 0 || col >= ancho(def)) return '#';
  if (fila < 0 || fila >= largo(def)) return '.';
  return def.canal[fila]![col] as CasillaRegata;
}

export function iniciarRegata(def: DefTramo): EstadoRegata {
  // Se sale por el centro del canal, en la primera fila (que siempre es agua).
  return { t: 0, x: Math.floor(ancho(def) / 2), y: 0, v: BARCO.base, golpe: 0, enfriar: 0, choques: 0, rivalY: 0, fin: null };
}

/**
 * Un paso de `dt` segundos con el rumbo pulsado (−1 izquierda, 0 recto, 1 derecha). Devuelve el
 * estado nuevo; el de entrada no se toca.
 */
export function pasoRegata(def: DefTramo, e0: EstadoRegata, rumbo: -1 | 0 | 1, dt: number): EstadoRegata {
  if (e0.fin) return e0;
  const e = { ...e0, t: e0.t + dt };
  e.golpe = Math.max(0, e.golpe - dt);
  e.enfriar = Math.max(0, e.enfriar - dt);
  // De lado: no se entra en una roca por el costado.
  const nx = Math.min(ancho(def) - 1, Math.max(0, e.x + rumbo * BARCO.lateral * dt));
  if (casillaEn(def, nx, e.y) !== '#') e.x = nx;
  // La velocidad vuelve poco a poco a la base (si no hay golpe).
  if (e.golpe === 0) e.v += Math.sign(BARCO.base - e.v) * Math.min(Math.abs(BARCO.base - e.v), BARCO.recupera * dt);
  // Hacia delante: una roca en la casilla de delante te para en seco, frente a ella.
  const ny = e.y + e.v * dt;
  if (Math.floor(ny) > Math.floor(e.y) && casillaEn(def, e.x, ny) === '#') {
    e.y = Math.floor(ny) - 0.001;
    if (e.golpe === 0) e.choques++;
    e.v = BARCO.minima;
    e.golpe = BARCO.golpe;
  } else {
    e.y = ny;
  }
  // Lo que hay debajo.
  const c = casillaEn(def, e.x, e.y);
  if (c === '^' && e.enfriar === 0) {
    e.v = Math.min(BARCO.maxima, e.v + BARCO.ola);
    e.enfriar = 0.4;
  } else if (c === 'o' && e.enfriar === 0) {
    e.v = Math.max(BARCO.minima, e.v * BARCO.boya);
    e.enfriar = 0.4;
  } else if (c === '@') {
    // El remolino arrastra hacia el lado de su columna que da al centro del canal, y frena.
    const centro = (ancho(def) - 1) / 2;
    const hacia = Math.round(e.x) < centro ? 1 : -1;
    const ax = Math.min(ancho(def) - 1, Math.max(0, e.x + hacia * BARCO.remolino * dt));
    if (casillaEn(def, ax, e.y) !== '#') e.x = ax;
    e.v = Math.max(BARCO.minima, e.v - BARCO.frenoRemolino * dt * e.v);
  }
  e.rivalY = e0.rivalY + def.rival * dt;
  const meta = largo(def);
  if (e.y >= meta && e.rivalY >= meta) {
    // Llegan en el mismo paso: gana quien tenía menos camino por delante al empezarlo.
    e.fin = (meta - e0.y) / Math.max(e0.v, 0.01) <= (meta - e0.rivalY) / def.rival ? 'gana' : 'pierde';
  } else if (e.y >= meta) e.fin = 'gana';
  else if (e.rivalY >= meta) e.fin = 'pierde';
  return e;
}

/**
 * Un piloto que lee el canal: busca el carril libre más cercano en las próximas filas y va hacia
 * él, y si puede, coge las olas. Lo usan las pruebas (que el canal tiene camino) y la ruta que
 * dibuja el barquillo rival.
 */
export function rumboExperto(def: DefTramo, e: EstadoRegata, vista = 4): -1 | 0 | 1 {
  const w = ancho(def);
  const fila0 = Math.floor(e.y);
  // El carril objetivo: el más cercano que esté libre de rocas en las próximas `vista` filas, con
  // preferencia por el que tenga ola y sin remolinos ni boyas.
  let mejor = Math.round(e.x);
  let puntos = -Infinity;
  for (let col = 0; col < w; col++) {
    let p = -Math.abs(col - e.x) * 1.2;
    for (let f = fila0 + 1; f <= fila0 + vista; f++) {
      const c = casillaEn(def, col, f);
      const cerca = 1 + (fila0 + vista - f);
      if (c === '#') p -= 20 * cerca;
      else if (c === '@') p -= 3 * cerca;
      else if (c === 'o') p -= 2 * cerca;
      else if (c === '^') p += 1.5;
    }
    if (p > puntos) {
      puntos = p;
      mejor = col;
    }
  }
  const d = mejor - e.x;
  return Math.abs(d) < 0.15 ? 0 : d > 0 ? 1 : -1;
}

/** Juega un tramo entero con un piloto (para las pruebas). */
export function jugarTramo(def: DefTramo, piloto: (e: EstadoRegata) => -1 | 0 | 1, dt = 1 / 60, maximo = 600): EstadoRegata {
  let e = iniciarRegata(def);
  for (let t = 0; t < maximo && !e.fin; t += dt) e = pasoRegata(def, e, piloto(e), dt);
  return e;
}

/**
 * La velocidad del rival (filas por segundo) para que llegue `margen` segundos después que un piloto
 * perfecto: así el margen sigue igual aunque cambie el canal.
 */
export function rivalPorMargen(canal: readonly string[], margen: number): number {
  const sinRival: DefTramo = { id: 'medir', canal, rival: 0.0001 };
  const perfecto = jugarTramo(sinRival, (e) => rumboExperto(sinRival, e)).t;
  return canal.length / (perfecto + margen);
}

/**
 * Un jugador de carne y hueso, para medir la dificultad: decide como el piloto experto, pero con lo
 * que vio hace un rato (su tiempo de reacción, al azar entre `rmin` y `rmax` segundos, nuevo en
 * cada cambio de rumbo). Determinista con la semilla.
 */
export function jugarComoPersona(def: DefTramo, rmin: number, rmax: number, semilla: number, dt = 1 / 60): EstadoRegata {
  const rng = crearRng(semilla);
  const reaccion = () => rmin + siguiente(rng) * (rmax - rmin);
  let e = iniciarRegata(def);
  const vistos: EstadoRegata[] = [];
  let rumbo: -1 | 0 | 1 = 0;
  let r = reaccion();
  for (let t = 0; t < 120 && !e.fin; t += dt) {
    vistos.push(e);
    const visto = vistos[Math.max(0, vistos.length - 1 - Math.round(r / dt))]!;
    const quiere = rumboExperto(def, visto, 6);
    if (quiere !== rumbo) {
      rumbo = quiere;
      r = reaccion();
    }
    e = pasoRegata(def, e, rumbo, dt);
  }
  return e;
}

/**
 * Por dónde va el rival en cada fila: la ruta del piloto experto, para dibujarlo esquivando. Sale dos
 * carriles a la derecha del tuyo: desde el mismo, se dibujaba debajo de tu barco y no se veía
 * (probador, 2026-12-02).
 */
export function rutaRival(def: DefTramo, x0 = Math.min(ancho(def) - 1, Math.floor(ancho(def) / 2) + 2)): number[] {
  const xs: number[] = [];
  let e = { ...iniciarRegata(def), x: x0, rivalY: -Infinity };
  // El rival no gana nunca aquí: solo se quiere la ruta. Se fuerza su avance a cero.
  const sinRival: DefTramo = { ...def, rival: 0 };
  for (let n = 0; n < 60 * 120 && e.y < largo(def); n++) {
    const fila = Math.floor(e.y);
    while (xs.length <= fila) xs.push(e.x);
    e = pasoRegata(sinRival, e, rumboExperto(sinRival, e), 1 / 60);
  }
  while (xs.length < largo(def)) xs.push(xs[xs.length - 1] ?? Math.floor(ancho(def) / 2));
  return xs;
}

/**
 * Genera un canal con la semilla: tandas de rocas que dejan al menos dos carriles seguidos libres,
 * con agua de por medio para cambiar de carril, y olas, boyas y remolinos según la dificultad
 * (0 a 2). Las primeras y las últimas filas son agua.
 */
export function generarCanal(semilla: string, filas: number, w: number, dificultad: 0 | 1 | 2): string[] {
  const rng = crearRng(semilla);
  const canal: string[][] = Array.from({ length: filas }, () => Array<string>(w).fill('.'));
  // Lo que puede saltar el hueco de una tanda de rocas a la siguiente: con saltos de lado a lado,
  // ni con 7 s de margen ganaba una persona con reflejos normales el último tramo (probador,
  // 2026-12-02: se le acaba el tiempo de cruzar el canal antes de ver la tanda siguiente).
  const saltoMax = dificultad === 2 ? 2 : dificultad === 1 ? 3 : 4;
  let previo = Math.floor(w / 2) - 1;
  let f = 6;
  while (f < filas - 5) {
    const fila = canal[f]!;
    // Un hueco de 2 o 3 carriles; el resto, rocas (con algún hueco más si es fácil).
    const hueco = entero(rng, 2, dificultad === 2 ? 2 : 3);
    const desde = Math.max(0, Math.min(w - hueco, previo + entero(rng, -saltoMax, saltoMax)));
    previo = desde;
    for (let c = 0; c < w; c++) {
      const libre = c >= desde && c < desde + hueco;
      if (!libre && !(dificultad === 0 && probabilidad(rng, 35))) fila[c] = '#';
    }
    // Delante del hueco, a veces una ola (premio por elegir bien) o una boya.
    if (f + 1 < filas && probabilidad(rng, 45)) canal[f + 1]![desde + entero(rng, 0, hueco - 1)] = '^';
    if (dificultad >= 1 && f - 2 > 0 && probabilidad(rng, 40)) canal[f - 2]![entero(rng, 0, w - 1)] = 'o';
    if (dificultad >= 1 && f + 2 < filas - 5 && probabilidad(rng, dificultad === 2 ? 55 : 30)) {
      const col = siguiente(rng) < 0.5 ? 0 : w - 1;
      canal[f + 2]![col] = '@';
      canal[f + 2]![col === 0 ? 1 : w - 2] = '@';
    }
    f += entero(rng, 4, dificultad === 2 ? 5 : 6);
  }
  return canal.map((r) => r.join(''));
}
