// Dónde están los pueblos y dónde no puede haber entrenadores (autor, 2026-12-15: «no debe haber nunca
// entrenadores dentro de los pueblos»). Un pueblo es un grupo de tres o más edificios: todo lo que queda a
// cuatro casillas o menos de alguno de ellos (las calles, las plazas, el muelle de al lado; las playas de las
// ciudades, más lejos, no). Se mide en el mundo entero de la isla, no por zona, porque un pueblo puede quedar
// partido entre dos zonas. Puro y determinista.
//
// La regla, con los matices del autor del mismo día (`reglaPueblos`):
// - Solo vale para quien te busca (vista mayor que 0): al que hay que hablarle sabiendo que es un combate puede
//   estar en el pueblo, y los combates de la historia también (tu amigo, Chano y la rama).
// - Ni él ni lo que ve caen en un pueblo: en el pueblo no tienes que estar atento a si llevas el equipo curado.
// - Una casa suelta (uno o dos edificios en el campo), lo mismo a DISTANCIA_CASA casillas: el autor pidió 10 «o
//   menos si es mucho»; con 10, once no tenían sitio en su zona sin dejar de cortar el paso, y con 8, ninguno.
import { EDIFICIOS, clave, deClave, vision, type Mundo, type Personaje } from './mundo';

/** Los edificios que hacen pueblo: todos menos el faro y las cúpulas del observatorio, que están solos. */
const DE_PUEBLO: ReadonlySet<string> = new Set([...EDIFICIOS].filter((c) => c !== 'F' && c !== '@'));

/** Hasta dónde llega el pueblo desde sus edificios, en casillas (en las dos direcciones, como un cuadrado). */
export const RADIO_PUEBLO = 4;
/** Cuántos edificios hacen falta para que haya pueblo: una casa sola o dos en el campo no lo son. */
export const EDIFICIOS_PUEBLO = 3;

/** A cuántas casillas de una casa suelta pueden estar, como poco, quien te busca y lo que ve (en cuadrado). */
export const DISTANCIA_CASA = 8;

const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Los combates de la historia, que sí pueden estar en un pueblo: tu amigo, Chano, sus comandantes y la rama. */
export function deHistoria(p: Personaje): boolean {
  return p.uniforme === 'perseguidor' || p.uniforme === 'rama-amigo2' || /^(amigo|chano|comandante)-/.test(p.id);
}

/** Lo que hace falta para mirar la regla en una isla, calculado una vez. */
export interface ReglaPueblos {
  pueblo: ReadonlySet<number>;
  /** Por qué ese entrenador, puesto así, no cumple la regla; null si la cumple o no le toca. */
  incumple(zona: string, p: Personaje): string | null;
}

export function reglaPueblos(m: Mundo): ReglaPueblos {
  const pueblo = casillasDePueblo(m);
  const sueltas = [...m.casillas].filter(([k, c]) => DE_PUEBLO.has(c.c) && !pueblo.has(k)).map(([k]) => deClave(k));
  const cercaDeCasa = (k: number) => {
    const [x, y] = deClave(k);
    return sueltas.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) < DISTANCIA_CASA);
  };
  return {
    pueblo,
    incumple(zona, p) {
      if (!p.entrenador || p.entrenador.vision <= 0 || deHistoria(p)) return null;
      const z = m.zonas.get(zona)!;
      const k = clave(z.origen.x + p.x, z.origen.y + p.y);
      // Solo cuenta lo que ve dentro de su zona: fuera de ella no te reta (entrenadorQueVe).
      const ve = vision(m, zona, p).filter((v) => m.casillas.get(v)?.zona === zona);
      if (pueblo.has(k)) return 'está en un pueblo';
      if (ve.some((v) => pueblo.has(v))) return 've dentro de un pueblo';
      if ([k, ...ve].some(cercaDeCasa)) return `él o lo que ve, a menos de ${DISTANCIA_CASA} casillas de una casa suelta`;
      return null;
    },
  };
}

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
