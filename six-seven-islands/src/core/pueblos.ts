// Dónde están los pueblos (autor, 2026-12-15: «no debe haber nunca entrenadores dentro de los pueblos»).
// Un pueblo es un grupo de tres o más edificios: todo lo que queda a cuatro casillas o menos de alguno de
// ellos (las calles, las plazas, el muelle de al lado). Se mide en el mundo entero de la isla, no por zona,
// porque un pueblo puede quedar partido entre dos zonas. Puro y determinista.
import { EDIFICIOS, clave, deClave, type Mundo } from './mundo';

/** Los edificios que hacen pueblo: todos menos el faro y las cúpulas del observatorio, que están solos. */
const DE_PUEBLO: ReadonlySet<string> = new Set([...EDIFICIOS].filter((c) => c !== 'F' && c !== '@'));

/** Hasta dónde llega el pueblo desde sus edificios, en casillas (en las dos direcciones, como un cuadrado). */
export const RADIO_PUEBLO = 4;
/** Cuántos edificios hacen falta para que haya pueblo: una casa sola o dos en el campo no lo son. */
export const EDIFICIOS_PUEBLO = 3;

const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Las casillas que son de algún pueblo. */
export function casillasDePueblo(m: Mundo, radio = RADIO_PUEBLO, minimo = EDIFICIOS_PUEBLO): Set<number> {
  // Cada edificio: casillas de edificio iguales y contiguas.
  const edificio = new Map<number, number>();
  let n = 0;
  for (const [k, cm] of m.casillas) {
    if (!DE_PUEBLO.has(cm.c) || edificio.has(k)) continue;
    const pila = [k];
    edificio.set(k, n);
    while (pila.length) {
      const [x, y] = deClave(pila.pop()!);
      for (const [dx, dy] of VECINOS) {
        const v = clave(x + dx, y + dy);
        if (m.casillas.get(v)?.c === cm.c && !edificio.has(v)) {
          edificio.set(v, n);
          pila.push(v);
        }
      }
    }
    n++;
  }
  // Alrededor de los edificios, hasta el radio; solo casillas que existen.
  const cerca = new Set<number>();
  for (const k of edificio.keys()) {
    const [x, y] = deClave(k);
    for (let dy = -radio; dy <= radio; dy++) {
      for (let dx = -radio; dx <= radio; dx++) {
        const v = clave(x + dx, y + dy);
        if (m.casillas.has(v)) cerca.add(v);
      }
    }
  }
  // Cada mancha de «cerca» es un pueblo si toca bastantes edificios distintos.
  const pueblo = new Set<number>();
  const vista = new Set<number>();
  for (const k of cerca) {
    if (vista.has(k)) continue;
    const mancha = [k];
    vista.add(k);
    const edificios = new Set<number>();
    for (let i = 0; i < mancha.length; i++) {
      const c = mancha[i]!;
      const e = edificio.get(c);
      if (e !== undefined) edificios.add(e);
      const [x, y] = deClave(c);
      for (const [dx, dy] of VECINOS) {
        const v = clave(x + dx, y + dy);
        if (cerca.has(v) && !vista.has(v)) {
          vista.add(v);
          mancha.push(v);
        }
      }
    }
    if (edificios.size >= minimo) for (const c of mancha) pueblo.add(c);
  }
  return pueblo;
}
