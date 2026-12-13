// Unos 40 % de entrenadores obligatorios en cada isla, sin contar los gimnasios (autor, 2026-12-10).
// Obligatorio quiere decir que su zona no se cruza sin pasar por lo que ve: con su vista tapada,
// las entradas, puertas y gente de la zona quedan partidas en dos. Y que se puede pasar: él solo, de
// pie, no tapa el camino. Los evitables, al revés: tests/evitables.test.ts.
import { describe, expect, it } from 'vitest';
import { TODAS_LAS_CONDICIONES, clave, construirMundo, transitable, vision, type Condicion, type Mundo } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';

const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** Las islas que aún no llegan, con el porqué. Se quitan según se estrechan sus caminos. */
const PENDIENTES: Readonly<Record<number, string>> = {
};

/**
 * Las entradas de una zona (junto a otra zona y donde se llega en barco), sus puertas y quien no es
 * entrenador (una casilla a su lado).
 */
function puntos(m: Mundo, zona: string, pisable: (k: number) => boolean, llegadas: readonly number[]): number[] {
  const z = m.zonas.get(zona)!;
  const res = new Set<number>(llegadas.filter((k) => m.casillas.get(k)?.zona === zona));
  for (const [k, c] of m.casillas) {
    if (c.zona !== zona || !pisable(k)) continue;
    const x = k % 4096;
    const y = Math.floor(k / 4096);
    if (c.c === 'd' || LADOS.some(([dx, dy]) => {
      const o = clave(x + dx, y + dy);
      return m.casillas.get(o) && m.casillas.get(o)!.zona !== zona && pisable(o);
    })) res.add(k);
  }
  for (const p of z.personajes) {
    if (p.entrenador) continue;
    const al = LADOS.map(([dx, dy]) => clave(z.origen.x + p.x + dx, z.origen.y + p.y + dy)).find((k) => m.casillas.get(k)?.zona === zona && pisable(k));
    if (al !== undefined) res.add(al);
  }
  return [...res];
}

/** En cuántos grupos quedan esos puntos, andando solo por la zona y sin pisar las prohibidas. */
function grupos(m: Mundo, zona: string, pisable: (k: number) => boolean, prohibidas: ReadonlySet<number>, pts: readonly number[]): number {
  const visto = new Set<number>();
  let n = 0;
  for (const s of pts) {
    if (visto.has(s) || prohibidas.has(s)) continue;
    n++;
    const cola = [s];
    visto.add(s);
    while (cola.length) {
      const k = cola.pop()!;
      for (const [dx, dy] of LADOS) {
        const o = clave((k % 4096) + dx, Math.floor(k / 4096) + dy);
        if (visto.has(o) || prohibidas.has(o) || m.casillas.get(o)?.zona !== zona || !pisable(o)) continue;
        visto.add(o);
        cola.push(o);
      }
    }
  }
  return n;
}

describe('entrenadores obligatorios', () => {
  for (const isla of Object.values(ISLAS)) {
    const m = construirMundo(isla.def);
    // Con sus pasos cerrados (X) abiertos: una X también es una entrada de su zona (el Roque de los Muchachos
    // solo se alcanza por la de la Caldera).
    const cierres = isla.def.zonas.flatMap((z) => [z.cierre, ...Object.values(z.cierres ?? {})]).flatMap((c) => (c ? [c.condicion] : []));
    const condiciones = new Set<Condicion>([...TODAS_LAS_CONDICIONES, ...cierres]);
    const entrenadores = [...m.zonas.values()].flatMap((z) => z.personajes.filter((p) => p.entrenador).map((p) => ({ zona: z.id, p })));
    const obligatorios = entrenadores.filter((e) => e.p.entrenador!.obligatorio);
    const llegadas = [isla.llegada, ...Object.values(isla.llegadas ?? {})].map((l) => clave(m.zonas.get(l.zona)!.origen.x + l.x, m.zonas.get(l.zona)!.origen.y + l.y));

    it(`${isla.nombre}: unos 40 % son obligatorios`, () => {
      const parte = obligatorios.length / entrenadores.length;
      if (PENDIENTES[isla.numero]) {
        expect(parte, PENDIENTES[isla.numero]).toBeLessThan(0.35);
        return;
      }
      expect(parte).toBeGreaterThanOrEqual(0.35);
      expect(parte).toBeLessThanOrEqual(0.47);
    });

    it(`${isla.nombre}: cada obligatorio corta su zona y no tapa el camino`, () => {
      const malos: string[] = [];
      for (const { zona, p } of obligatorios) {
        const k = clave(m.zonas.get(zona)!.origen.x + p.x, m.zonas.get(zona)!.origen.y + p.y);
        // Sin él en el mapa, para ver qué tapa él solo. Quien se va tras su escena (`sin`) no tapa.
        const pisable = (q: number) => q === k || (transitable(m, q % 4096, Math.floor(q / 4096), { condiciones }) && !(m.ocupadas.has(q) && !m.ocupadas.get(q)!.personaje.sin));
        const pts = puntos(m, zona, pisable, llegadas);
        const base = grupos(m, zona, pisable, new Set(), pts);
        if (grupos(m, zona, pisable, new Set([k, ...vision(m, zona, p)]), pts) <= base) malos.push(`${p.id} se esquiva`);
        // Los que cortan el paso hasta vencerlos y luego se van (el comandante del Nublo) sí pueden taparlo.
        if (!p.sin && grupos(m, zona, pisable, new Set([k]), pts) > base) malos.push(`${p.id} tapa el camino`);
      }
      expect(malos).toEqual([]);
    });
  }
});
