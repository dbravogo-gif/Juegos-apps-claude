// La pantalla de la caja del refugio (autor, 2026-12-13: «estilo Pokémon»): el equipo a un lado y, al
// otro, una caja de 6 × 5 huecos con su nombre arriba; 15 cajas, una por color, que solo adornan (la
// criatura puede ir en cualquiera). Solo teclado: las flechas mueven el cursor, y para pasar de caja se
// sube a su nombre y se va a izquierda o derecha. Lo de la lógica (qué se puede mover) vive en
// `core/caja.ts`; aquí, el cursor y el dibujo.

import { COLUMNAS_CAJA, FILAS_CAJA, HUECOS_POR_CAJA, MAX_EQUIPO, type Hueco, type Lugar } from '../../core/caja';
import type { Criatura } from '../../core/modelo';

/** Los colores de las cajas, en orden: los 17 tipos menos Oscuridad y Veneno, que se ven mal con las criaturas (autor, 2026-12-13). */
export const TIPOS_DE_CAJA = ['comun', 'agua', 'tierra', 'planta', 'aire', 'electrico', 'hielo', 'infernal', 'lucha', 'mental', 'espectral', 'acero', 'roca', 'ancestral', 'bicho'] as const;

/** Dónde está el cursor: en un puesto del equipo, en el nombre de la caja o en un hueco de la caja. */
export type Cursor = { z: 'equipo'; i: number } | { z: 'cabecera'; c: number } | { z: 'rejilla'; f: number; c: number };
export interface Posicion {
  cursor: Cursor;
  /** La caja que se ve (desde 0). */
  caja: number;
}
export type Direccion = 'n' | 's' | 'e' | 'o';

/** Empieza en el primer hueco de la primera caja. */
export function posicionInicial(): Posicion {
  return { cursor: { z: 'rejilla', f: 0, c: 0 }, caja: 0 };
}

/**
 * Mueve el cursor una casilla. Los bordes no dan la vuelta, salvo en el nombre de la caja, donde ← y →
 * pasan de caja (y de la última a la primera). Del primer hueco de una fila, ← lleva al equipo; del
 * equipo, → vuelve a la caja.
 */
export function moverCursor(p: Posicion, dir: Direccion, cajas: number): Posicion {
  const k = p.cursor;
  if (k.z === 'equipo') {
    if (dir === 's') return { ...p, cursor: { z: 'equipo', i: Math.min(MAX_EQUIPO - 1, k.i + 1) } };
    if (dir === 'n') return { ...p, cursor: { z: 'equipo', i: Math.max(0, k.i - 1) } };
    if (dir === 'e') return { ...p, cursor: { z: 'rejilla', f: Math.min(FILAS_CAJA - 1, k.i), c: 0 } };
    return p;
  }
  if (k.z === 'cabecera') {
    if (dir === 'o') return { cursor: k, caja: (p.caja - 1 + cajas) % cajas };
    if (dir === 'e') return { cursor: k, caja: (p.caja + 1) % cajas };
    if (dir === 's') return { ...p, cursor: { z: 'rejilla', f: 0, c: k.c } };
    return p;
  }
  if (dir === 'n') return { ...p, cursor: k.f > 0 ? { ...k, f: k.f - 1 } : { z: 'cabecera', c: k.c } };
  if (dir === 's') return { ...p, cursor: { ...k, f: Math.min(FILAS_CAJA - 1, k.f + 1) } };
  if (dir === 'e') return { ...p, cursor: { ...k, c: Math.min(COLUMNAS_CAJA - 1, k.c + 1) } };
  if (k.c > 0) return { ...p, cursor: { ...k, c: k.c - 1 } };
  return { ...p, cursor: { z: 'equipo', i: Math.min(MAX_EQUIPO - 1, k.f) } };
}

/** El sitio al que apunta el cursor; null en el nombre de la caja. */
export function lugarDe(p: Posicion): Lugar | null {
  const k = p.cursor;
  if (k.z === 'equipo') return { en: 'equipo', i: k.i };
  if (k.z === 'rejilla') return { en: 'caja', i: p.caja * HUECOS_POR_CAJA + k.f * COLUMNAS_CAJA + k.c };
  return null;
}

/** El color (id de tipo) de una caja; las que pasan de las 15 son neutras. */
export function tipoDeCaja(n: number): string {
  return TIPOS_DE_CAJA[n] ?? 'comun';
}

/** Lo que la pantalla necesita saber del juego. */
export interface DepsCaja {
  miniatura: (c: Criatura) => HTMLElement;
  /** Nombre del tipo (id → «Agua»). */
  nombreTipo: (id: string) => string;
  /** Color del tipo como CSS. */
  colorTipo: (id: string) => string;
  /** La línea de datos de una criatura: nombre, nivel, tipos, vida. */
  ficha: (c: Criatura) => { titulo: string; datos: string };
}

export interface EstadoCaja {
  equipo: readonly Criatura[];
  caja: readonly Hueco[];
  pos: Posicion;
  /** Lo que llevas en la mano, y de dónde viene. */
  mano: Lugar | null;
  /** Cuántas cajas hay. */
  cajas: number;
  /** Lo último que ha pasado, en una línea. */
  nota: string;
}

function crear<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase?: string, texto?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** El dibujo de la pantalla: se rehace entero tras cada cambio (son 36 miniaturas, ya en memoria). */
export function dibujarCaja(e: EstadoCaja, d: DepsCaja): HTMLElement {
  const raiz = crear('div', 'caja-pantalla');
  const tipo = tipoDeCaja(e.pos.caja);
  raiz.style.setProperty('--tipo', d.colorTipo(tipo));
  const cur = e.pos.cursor;
  const sitio = lugarDe(e.pos);
  const mismo = (a: Lugar | null, b: Lugar | null) => !!a && !!b && a.en === b.en && a.i === b.i;
  const en = (l: Lugar): Criatura | null => (l.en === 'equipo' ? (e.equipo[l.i] ?? null) : (e.caja[l.i] ?? null));
  const llevada = e.mano ? en(e.mano) : null;

  const casilla = (l: Lugar, clase: string): HTMLElement => {
    const c = en(l);
    const celda = crear('div', `caja-casilla ${clase}`);
    celda.classList.toggle('vacia', !c);
    celda.classList.toggle('cursor', mismo(l, sitio));
    celda.classList.toggle('en-mano', mismo(l, e.mano));
    if (c) celda.append(d.miniatura(c));
    // El cursor lleva la criatura de la mano, por encima, para ver dónde se va a dejar.
    if (llevada && mismo(l, sitio) && !mismo(l, e.mano)) {
      const f = crear('div', 'caja-llevada');
      f.append(d.miniatura(llevada));
      celda.append(f);
    }
    return celda;
  };

  // El equipo: seis puestos.
  const equipo = crear('div', 'caja-equipo');
  equipo.append(crear('p', 'caja-titulo', 'Equipo'));
  for (let i = 0; i < MAX_EQUIPO; i++) equipo.append(casilla({ en: 'equipo', i }, 'puesto'));

  // La caja: nombre arriba y rejilla.
  const lado = crear('div', 'caja-lado');
  const cabecera = crear('div', 'caja-cabecera');
  cabecera.classList.toggle('cursor', cur.z === 'cabecera');
  const nombre = tipo === 'comun' && e.pos.caja >= TIPOS_DE_CAJA.length ? `Caja ${e.pos.caja + 1}` : `Caja ${d.nombreTipo(tipo)}`;
  cabecera.append(crear('span', 'caja-flecha', '◀'), crear('b', undefined, nombre), crear('span', 'caja-flecha', '▶'), crear('small', undefined, `${e.pos.caja + 1} de ${e.cajas}`));
  const rejilla = crear('div', 'caja-rejilla');
  for (let f = 0; f < FILAS_CAJA; f++) {
    for (let c = 0; c < COLUMNAS_CAJA; c++) rejilla.append(casilla({ en: 'caja', i: e.pos.caja * HUECOS_POR_CAJA + f * COLUMNAS_CAJA + c }, 'hueco'));
  }
  lado.append(cabecera, rejilla);

  // Abajo: la criatura que señala el cursor (o la de la mano) y la última nota.
  const bajo = crear('div', 'caja-info');
  const señalada = sitio ? en(sitio) : null;
  const mostrada = señalada ?? llevada;
  if (mostrada) {
    const f = d.ficha(mostrada);
    bajo.append(crear('b', undefined, f.titulo), crear('span', undefined, f.datos));
  } else bajo.append(crear('span', undefined, cur.z === 'cabecera' ? 'Izquierda o derecha, para cambiar de caja.' : 'Hueco vacío.'));
  const nota = crear('p', 'caja-nota', e.nota || (llevada ? `Llevas a ${d.ficha(llevada).titulo}. Elige dónde dejarla.` : ''));

  const cuerpo = crear('div', 'caja-cuerpo');
  cuerpo.append(equipo, lado);
  raiz.append(cuerpo, bajo, nota);
  return raiz;
}
