// Las teclas del juego y su cambio desde el menú (autor, 2026-12-10: «menú para cambiar los controles»;
// sin textos de ayuda con teclas, porque se pueden cambiar). Cada control tiene una tecla principal,
// que el jugador elige; si la nueva ya era de otro control, se intercambian. Además siguen valiendo las
// segundas de siempre (Intro y Espacio aceptan, Esc abre el menú, Retroceso vuelve), salvo que una
// principal las use. Se recuerda en este navegador.

import type { Direccion } from '../../core/mundo';

/**
 * `menu`: abre el menú al explorar; en lo demás vale como `cancelar`. `tabla`: la de tipos, en combate.
 * `estadisticas`: en combate, las fichas cambian la vida por las subidas y bajadas (autor, 2026-12-10).
 */
export type Accion = 'confirmar' | 'cancelar' | 'menu' | 'tabla' | 'estadisticas';
export type Control = 'arriba' | 'abajo' | 'izquierda' | 'derecha' | Accion;
/** La tecla de cada control, como `KeyboardEvent.code` («KeyA», «ArrowUp»). */
export type Teclas = Readonly<Record<Control, string>>;

export const CONTROLES: readonly { id: Control; nombre: string }[] = [
  { id: 'arriba', nombre: 'Arriba' },
  { id: 'abajo', nombre: 'Abajo' },
  { id: 'izquierda', nombre: 'Izquierda' },
  { id: 'derecha', nombre: 'Derecha' },
  { id: 'confirmar', nombre: 'Aceptar y hablar' },
  { id: 'menu', nombre: 'Menú' },
  { id: 'cancelar', nombre: 'Volver' },
  { id: 'tabla', nombre: 'Tabla de tipos (en combate)' },
  { id: 'estadisticas', nombre: 'Estadísticas (en combate)' },
];

export const POR_DEFECTO: Teclas = {
  arriba: 'ArrowUp',
  abajo: 'ArrowDown',
  izquierda: 'ArrowLeft',
  derecha: 'ArrowRight',
  confirmar: 'KeyA',
  menu: 'KeyZ',
  cancelar: 'KeyX',
  tabla: 'KeyT',
  estadisticas: 'KeyS',
};

/** Las de siempre que también valen, si ninguna principal las usa. */
export const SEGUNDAS: Readonly<Record<string, Control>> = {
  KeyE: 'confirmar',
  Enter: 'confirmar',
  NumpadEnter: 'confirmar',
  Space: 'confirmar',
  Escape: 'menu',
  Backspace: 'cancelar',
};

const DIRECCION: Readonly<Partial<Record<Control, Direccion>>> = { arriba: 'n', abajo: 's', izquierda: 'o', derecha: 'e' };

/** Qué hace una tecla: una dirección, una acción o nada. */
export function resolver(teclas: Teclas, code: string): { direccion?: Direccion; accion?: Accion } {
  const principal = (Object.keys(teclas) as Control[]).find((c) => teclas[c] === code);
  const control = principal ?? SEGUNDAS[code];
  if (!control) return {};
  const d = DIRECCION[control];
  return d ? { direccion: d } : { accion: control as Accion };
}

/**
 * Las teclas que no se pueden elegir: los números (atajos del combate), el tabulador, las de función y
 * las que solo modifican (Mayús, Control, Alt, Cmd).
 */
export function teclaValida(code: string): boolean {
  if (/^(?:Digit|Numpad)[0-9]$/.test(code)) return false;
  if (/^F\d+$/.test(code)) return false;
  if (/^(?:Shift|Control|Alt|Meta|OS)(?:Left|Right)?$/.test(code)) return false;
  return !['Tab', 'CapsLock', 'ContextMenu', 'NumLock', 'ScrollLock', 'Pause', 'PrintScreen', ''].includes(code);
}

/** Pone `code` a un control; si ya era de otro, ese otro se queda con la que tenía este. */
export function asignar(teclas: Teclas, control: Control, code: string): Teclas {
  const r: Record<Control, string> = { ...teclas };
  const otro = (Object.keys(r) as Control[]).find((c) => c !== control && r[c] === code);
  if (otro) r[otro] = teclas[control];
  r[control] = code;
  return r;
}

const NOMBRES: Readonly<Record<string, string>> = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Space: 'Espacio',
  Enter: 'Intro',
  NumpadEnter: 'Intro',
  Escape: 'Esc',
  Backspace: 'Retroceso',
  Delete: 'Supr',
  Insert: 'Insert',
  Home: 'Inicio',
  End: 'Fin',
  PageUp: 'Re Pág',
  PageDown: 'Av Pág',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Semicolon: 'Ñ',
  Quote: '´',
  Backquote: 'º',
  Backslash: 'Ç',
  IntlBackslash: '<',
  Comma: ',',
  Period: '.',
  Slash: '-',
};

/** Cómo se llama una tecla en pantalla: «A», «↑», «Espacio». En teclado español (Ñ, Ç…). */
export function nombreTecla(code: string): string {
  const letra = /^Key([A-Z])$/.exec(code);
  if (letra) return letra[1];
  const numero = /^Numpad(.+)$/.exec(code);
  if (numero && !NOMBRES[code]) return `${numero[1]} (num.)`;
  return NOMBRES[code] ?? code;
}

const CLAVE = 'six-seven-islands:controles';

/**
 * Las guardadas. Un control que no estaba (uno nuevo del juego) toma la suya de siempre si está libre;
 * si alguna no vale o se repite, todas las de siempre.
 */
export function leerTeclas(): Teclas {
  try {
    const t = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Record<string, unknown> | null;
    if (!t) return POR_DEFECTO;
    for (const c of CONTROLES) if (t[c.id] === undefined) t[c.id] = POR_DEFECTO[c.id];
    const valores = CONTROLES.map((c) => t[c.id]);
    if (!valores.every((v) => typeof v === 'string' && teclaValida(v)) || new Set(valores).size !== valores.length) return POR_DEFECTO;
    return Object.fromEntries(CONTROLES.map((c) => [c.id, t[c.id]])) as unknown as Teclas;
  } catch {
    return POR_DEFECTO;
  }
}

export function guardarTeclas(t: Teclas): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(t));
  } catch {
    // Sin almacenamiento: duran lo que la sesión.
  }
}

/** El texto de los controles para el aviso del principio. */
export function resumenControles(t: Teclas): string {
  const flechas = [t.arriba, t.abajo, t.izquierda, t.derecha].map(nombreTecla).join(' ');
  return (
    `${flechas}: andar y elegir · ${nombreTecla(t.confirmar)}: hablar y aceptar · ${nombreTecla(t.menu)}: menú · ` +
    `${nombreTecla(t.cancelar)}: volver · en combate, ${nombreTecla(t.tabla)}: tabla de tipos y ${nombreTecla(t.estadisticas)}: estadísticas`
  );
}

/**
 * El aviso de los controles al salir al mundo (autor, 2026-12-10: «un texto nada más salir en el
 * mundo que ponga los controles, y ya»). Se ve al empezar cada partida nueva, y una vez en cada
 * navegador que aún no lo haya visto, durante estos segundos de exploración libre.
 */
export const SEGUNDOS_AVISO_CONTROLES = 20;
const CLAVE_AVISO = 'six-seven-islands:controles-vistos';

export function avisoControlesVisto(): boolean {
  try {
    return localStorage.getItem(CLAVE_AVISO) === '1';
  } catch {
    return false;
  }
}

export function marcarAvisoControles(): void {
  try {
    localStorage.setItem(CLAVE_AVISO, '1');
  } catch {
    // Sin almacenamiento: se volverá a ver en la próxima visita.
  }
}

/** El texto del aviso: los controles de ahora y dónde se cambian. */
export function textoAvisoControles(t: Teclas): string {
  return `${resumenControles(t)} · Se cambian en Menú › Opciones › Controles`;
}
