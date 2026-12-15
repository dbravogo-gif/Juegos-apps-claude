// Los glifos de la sima del Teide (Quetzaón; autor, 2026-12-14: «que sean los jeroglíficos, pega más»). Unas
// estelas con un glifo cada una y una inscripción que cuenta, con acertijos, en qué orden tocarlos.
// Cada glifo bien tocado se enciende; uno fuera de orden apaga todos. Con todos encendidos, el puzle
// queda resuelto (`glifos:<puzle>`) y empieza la escena. Puro: devuelve las condiciones nuevas.

import type { Condicion } from './mundo';

export interface DefGlifos {
  id: string;
  /** Desde cuándo responden las estelas; antes, la piedra está fría. */
  con?: Condicion;
  /** Los glifos, en el orden en que hay que tocarlos. */
  orden: readonly string[];
  /** Lo que se ve tallado en cada estela (el acertijo de la inscripción dice cuál es cuál). */
  dibujo: Readonly<Record<string, string>>;
}

/** El glifo encendido de un puzle. */
export const glifoEncendido = (puzle: string, glifo: string): Condicion => `glifo:${puzle}:${glifo}`;
/** El puzle resuelto: todos los glifos encendidos a la vez. */
export const glifosResueltos = (puzle: string): Condicion => `glifos:${puzle}`;

export type ResultadoGlifo = 'fria' | 'ya' | 'bien' | 'mal' | 'completo';

/** Qué pasaría al tocar ese glifo ahora, sin cambiar nada (para decirlo en el diálogo). */
export function anticiparGlifo(def: DefGlifos, condiciones: readonly string[], glifo: string): ResultadoGlifo {
  if (def.con && !condiciones.includes(def.con)) return 'fria';
  if (condiciones.includes(glifosResueltos(def.id)) || condiciones.includes(glifoEncendido(def.id, glifo))) return 'ya';
  const encendidos = def.orden.filter((g) => condiciones.includes(glifoEncendido(def.id, g))).length;
  if (def.orden[encendidos] !== glifo) return 'mal';
  return encendidos + 1 === def.orden.length ? 'completo' : 'bien';
}

/** Toca el glifo: lo enciende, apaga todos (fuera de orden) o resuelve el puzle. */
export function tocarGlifo(def: DefGlifos, condiciones: readonly Condicion[], glifo: string): { resultado: ResultadoGlifo; condiciones: Condicion[] } {
  const resultado = anticiparGlifo(def, condiciones, glifo);
  const prefijo = `glifo:${def.id}:`;
  switch (resultado) {
    case 'mal':
      return { resultado, condiciones: condiciones.filter((c) => !c.startsWith(prefijo)) };
    case 'bien':
      return { resultado, condiciones: [...condiciones, glifoEncendido(def.id, glifo)] };
    case 'completo':
      return { resultado, condiciones: [...condiciones, glifoEncendido(def.id, glifo), glifosResueltos(def.id)] };
    default:
      return { resultado, condiciones: [...condiciones] };
  }
}
