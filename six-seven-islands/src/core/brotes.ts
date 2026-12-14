// Los brotes del gimnasio de Planta de la Caldera (La Palma; 2026-12-14, mecánica A de ISLA-6.md): en
// los trozos de tierra negra del cauce (casillas X con la condición `brote:<id>`) se planta una
// semilla, y a los tres pasos crece un puente de raíces que deja cruzar. Se lleva una semilla cada
// vez (la condición `semilla`): las dan los jardineros de cada tramo. Puro: los pasos que faltan los
// guarda quien juega; si se recarga a medias, lo plantado ya ha crecido.

import type { Condicion } from './mundo';

/** Pasos que tarda en crecer el puente desde que se planta. */
export const PASOS_BROTE = 3;

/** El id del brote de una condición de cierre (`brote:<id>`), o null si no es de un brote. */
export function idBrote(condicion: string): string | null {
  return condicion.startsWith('brote:') ? condicion.slice('brote:'.length) : null;
}

/** Plantar en el brote `id`: gasta la semilla y empieza a crecer. Sin semilla o ya plantado, nada. */
export function sembrar(condiciones: Condicion[], brotando: Map<string, number>, id: string): boolean {
  if (!condiciones.includes('semilla') || condiciones.includes(`sembrado:${id}`)) return false;
  condiciones.splice(condiciones.indexOf('semilla'), 1);
  condiciones.push(`sembrado:${id}`);
  brotando.set(id, PASOS_BROTE);
  return true;
}

/** Un paso más: crecen los que llegan a cero (cumplen `brote:<id>`). Devuelve los que han crecido. */
export function crecer(condiciones: Condicion[], brotando: Map<string, number>): string[] {
  const crecidos: string[] = [];
  for (const [id, n] of brotando) {
    if (n > 1) {
      brotando.set(id, n - 1);
      continue;
    }
    brotando.delete(id);
    if (!condiciones.includes(`brote:${id}`)) condiciones.push(`brote:${id}`);
    crecidos.push(id);
  }
  return crecidos;
}

/** Al cargar una partida: lo plantado que no llegó a crecer, crece ya (los pasos no se guardan). */
export function crecerTodo(condiciones: Condicion[]): void {
  for (const c of [...condiciones]) {
    if (!c.startsWith('sembrado:')) continue;
    const id = c.slice('sembrado:'.length);
    if (!condiciones.includes(`brote:${id}`)) condiciones.push(`brote:${id}`);
  }
}

/** Cuánto ha crecido (para dibujarlo): 0 sin plantar, de 0 a 1 mientras crece, 1 hecho puente. */
export function progresoBrote(condiciones: readonly string[], brotando: ReadonlyMap<string, number>, id: string): number {
  if (condiciones.includes(`brote:${id}`)) return 1;
  if (!condiciones.includes(`sembrado:${id}`)) return 0;
  return (PASOS_BROTE - (brotando.get(id) ?? 0) + 0.5) / (PASOS_BROTE + 0.5);
}
