// Diálogos: líneas de texto que se pasan con la tecla de interactuar, con una pregunta de sí o no
// opcional y un efecto (cumplir una condición, elegir la inicial). El texto sale letra a letra;
// interactuar mientras sale lo completa, y otra vez pasa a la línea siguiente. Cancelar salta lo
// que queda hasta la pregunta o el final. La pregunta empieza en «No»: machacar la tecla no
// elige nada sin querer (probador, 2026-11-08).
// Puro y determinista: el contenido está en los datos (src/data/guion-*.ts).

import type { Condicion } from './mundo';

/**
 * Lo que hace la compañera mientras se lee una línea, y hasta que acaba el diálogo o llega otro
 * (D8, 2026-12-05): «recelo», olfatea la mano y recula; «carino», se acurruca contra ti.
 */
export type Gesto = 'recelo' | 'carino';

export interface Linea {
  /** Quién habla; sin él, es un aviso o lo que lee el jugador. */
  quien?: string;
  texto: string;
  gesto?: Gesto;
}

export interface Efecto {
  condicion?: Condicion;
  /** El tipo de la inicial que se elige. */
  inicial?: string;
  /** Viajar en barco a esta isla (por su número), al cerrar el diálogo. */
  viaje?: number;
  /** Una regata del gimnasio de Agua (el id de su tramo): empieza al acabar el diálogo. */
  regata?: string;
  /** Un silbo del gimnasio de Chipude (su id, en `DatosIsla.silbos`): se escucha y se repite al acabar el diálogo. */
  silbo?: string;
  /** Una parada de la guagua de la isla (su id, en `DatosIsla.paradas`): se va al acabar el diálogo. */
  guagua?: string;
  /** Un objeto que se recibe (uno). El diálogo dice cuál. */
  objeto?: string;
  /** Girar las aspas de ese molino, o devolverlas a su sitio: activa o desactiva `aspas:<id>`. */
  aspas?: string;
  /** Al acabar, abre el servicio de esa casa: poner un mote, recordar un ataque (PLAN-INTERIORES.md) o elegir isla en el barco. */
  servicio?: Servicio;
  /** Al acabar, el combate con esa leyenda (el id de su personaje, que lleva `leyenda`). */
  leyenda?: string;
  /** Tocar un glifo (`<puzle>:<glifo>`; core/glifos.ts): se enciende o, fuera de orden, se apagan todos. */
  glifo?: string;
  /** Aceptar un reto en línea (el id de su combate; ONLINE.md, O3): lo recoge sistemas/red. */
  reto?: string;
}

export type Servicio = 'motes' | 'recordar' | 'barco';

export interface Dialogo {
  lineas: readonly Linea[];
  /** Pregunta de sí o no al final. El efecto solo se aplica si se dice que sí. */
  pregunta?: Linea;
  /**
   * La pregunta empieza con «Sí» marcado (por defecto, «No»). Para lo que se repite mucho y no tiene
   * riesgo, como la regata del juez (probador, 2026-12-02: había que pulsar ← en cada reintento).
   */
  siPorDefecto?: boolean;
  /** Lo que pasa al terminar, o al decir que sí si hay pregunta. */
  efecto?: Efecto;
  /** Lo que se dice después de decir que sí. */
  tras?: readonly Linea[];
}

/** Un diálogo que solo vale en cierto momento de la partida. Gana el primero que encaja. */
export interface Variante {
  /** Solo si esta condición está cumplida. */
  con?: Condicion;
  /** Solo si esta condición NO está cumplida. */
  sin?: Condicion;
  /** Solo si la inicial elegida es de este tipo. */
  inicial?: string;
  dialogo: Dialogo;
}

/** Los diálogos de cada personaje, por su id. */
export type Guion = Readonly<Record<string, readonly Variante[]>>;

/** El diálogo de un personaje según el momento de la partida, o null si no tiene ninguno que encaje. */
export function elegirDialogo(guion: Guion, id: string, condiciones: readonly Condicion[], inicial: string | null): Dialogo | null {
  for (const v of guion[id] ?? []) {
    if (v.con && !condiciones.includes(v.con)) continue;
    if (v.sin && condiciones.includes(v.sin)) continue;
    if (v.inicial && v.inicial !== inicial) continue;
    return v.dialogo;
  }
  return null;
}

/** Letras que aparecen por paso fijo: a 60 Hz, unas 120 por segundo. */
export const LETRAS_POR_PASO = 2;

export interface EstadoDialogo {
  dialogo: Dialogo;
  tramo: 'lineas' | 'pregunta' | 'tras';
  /** Línea actual dentro del tramo. */
  linea: number;
  /** En la pregunta: 0 = sí, 1 = no (empieza en no). */
  opcion: 0 | 1;
  /** Letras ya visibles de la línea actual. */
  revelado: number;
}

export type Tecla = 'confirmar' | 'cancelar' | 'izquierda' | 'derecha';

export interface Resultado {
  /** El diálogo ha terminado. */
  fin: boolean;
  /** Se acaba de decidir: hay que aplicarlo ya. */
  efecto?: Efecto;
}

export function abrirDialogo(dialogo: Dialogo): EstadoDialogo {
  if (!dialogo.lineas.length && !dialogo.pregunta) throw new Error('Un diálogo necesita al menos una línea o una pregunta');
  return { dialogo, tramo: dialogo.lineas.length ? 'lineas' : 'pregunta', linea: 0, opcion: !dialogo.lineas.length && dialogo.siPorDefecto ? 0 : 1, revelado: 0 };
}

/** La línea que se ve ahora (en la pregunta, la propia pregunta). */
export function lineaActual(s: EstadoDialogo): Linea {
  if (s.tramo === 'pregunta') return s.dialogo.pregunta!;
  const lista = s.tramo === 'lineas' ? s.dialogo.lineas : s.dialogo.tras!;
  return lista[s.linea];
}

/** Un paso fijo: aparecen unas letras más. */
export function pasoDialogo(s: EstadoDialogo): void {
  s.revelado = Math.min(lineaActual(s).texto.length, s.revelado + LETRAS_POR_PASO);
}

export function completa(s: EstadoDialogo): boolean {
  return s.revelado >= lineaActual(s).texto.length;
}

/** Lo que hace una tecla en el diálogo. */
export function pulsar(s: EstadoDialogo, t: Tecla): Resultado {
  if (t === 'izquierda' || t === 'derecha') {
    if (s.tramo === 'pregunta') s.opcion = s.opcion === 0 ? 1 : 0;
    return { fin: false };
  }
  // Cualquier tecla con el texto a medias lo completa: así se lee siempre la pregunta.
  if (!completa(s)) {
    s.revelado = lineaActual(s).texto.length;
    return { fin: false };
  }
  const d = s.dialogo;
  if (s.tramo === 'pregunta') {
    if (t === 'cancelar' || s.opcion === 1) return { fin: true };
    if (d.tras?.length) siguienteTramo(s, 'tras');
    return { fin: !d.tras?.length, efecto: d.efecto };
  }
  if (t === 'cancelar') {
    // Saltar: hasta la pregunta, si la hay, o hasta el final (con su efecto).
    if (s.tramo === 'lineas' && d.pregunta) {
      siguienteTramo(s, 'pregunta');
      return { fin: false };
    }
    return { fin: true, efecto: s.tramo === 'lineas' ? d.efecto : undefined };
  }
  const lista = s.tramo === 'lineas' ? d.lineas : d.tras!;
  if (s.linea + 1 < lista.length) {
    s.linea++;
    s.revelado = 0;
    return { fin: false };
  }
  if (s.tramo === 'lineas' && d.pregunta) {
    siguienteTramo(s, 'pregunta');
    return { fin: false };
  }
  return { fin: true, efecto: s.tramo === 'lineas' ? d.efecto : undefined };
}

function siguienteTramo(s: EstadoDialogo, tramo: EstadoDialogo['tramo']): void {
  s.tramo = tramo;
  s.linea = 0;
  s.revelado = 0;
  s.opcion = tramo === 'pregunta' && s.dialogo.siPorDefecto ? 0 : 1;
}

/**
 * El objetivo que toca: el siguiente al último cumplido. Así, si te saltas uno que no hace falta
 * (el gimnasio Eléctrico de Las Palmas), no se queda atrasado (probador, 2026-11-23).
 */
export function objetivoActual(objetivos: readonly { hasta: string; texto: string }[], condiciones: readonly string[]): string | null {
  let ultimo = -1;
  objetivos.forEach((o, i) => {
    if (condiciones.includes(o.hasta)) ultimo = i;
  });
  return objetivos[ultimo + 1]?.texto ?? null;
}
