// Eficacia de los tipos. La tabla es dato (src/data/tipos.ts).

import type { DefTablaTipos } from './modelo';

/** Multiplicador de un tipo atacante contra un tipo defensor: 0, 0,5, 1 o 2. */
export function multiplicadorTipo(def: DefTablaTipos, atacante: string, defensor: string): number {
  const r = def.relaciones[atacante];
  if (!r) return 1;
  if (r.sinEfecto.includes(defensor)) return 0;
  if (r.eficaz.includes(defensor)) return 2;
  if (r.pocoEficaz.includes(defensor)) return 0.5;
  return 1;
}

/** Contra una criatura de uno o dos tipos: ×4, ×2, ×1, ×0,5, ×0,25 o ×0. */
export function eficacia(def: DefTablaTipos, tipoAtaque: string, tiposDefensor: readonly string[]): number {
  return tiposDefensor.reduce((acc, t) => acc * multiplicadorTipo(def, tipoAtaque, t), 1);
}

/**
 * Lo que recibe de media una criatura de estos tipos de un ataque de un tipo cualquiera (1 = neutro):
 * la media de su eficacia contra cada tipo de la tabla. Mide lo expuesta que la dejan sus tipos (un ×4
 * pesa como cuatro neutros; una inmunidad, como ninguno).
 */
export function recibidoMedio(def: DefTablaTipos, tiposDefensor: readonly string[]): number {
  return def.tipos.reduce((acc, t) => acc + eficacia(def, t.id, tiposDefensor), 0) / def.tipos.length;
}

/** Los tipos atacantes agrupados por lo que le hacen a una criatura: para la ayuda del combate. */
export interface GruposEficacia {
  /** ×2 o ×4. */
  mucho: string[];
  /** ×0,5 o ×0,25. */
  poco: string[];
  /** ×0. */
  nada: string[];
}

/**
 * Qué tipos le hacen mucho, poco o nada a una criatura de estos tipos (autor, 2026-11-15: que sea
 * fácil ver la tabla de tipos en pleno combate). Los de ×1 no salen.
 */
export function gruposContra(def: DefTablaTipos, tiposDefensor: readonly string[]): GruposEficacia {
  const g: GruposEficacia = { mucho: [], poco: [], nada: [] };
  for (const t of def.tipos) {
    const e = eficacia(def, t.id, tiposDefensor);
    if (e === 0) g.nada.push(t.id);
    else if (e > 1) g.mucho.push(t.id);
    else if (e < 1) g.poco.push(t.id);
  }
  return g;
}
