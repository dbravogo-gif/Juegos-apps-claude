// Los entrenadores marcados como evitables (`obligatorio: false`) se pueden esquivar de verdad: sin
// pisar lo que ven, se sigue llegando a toda la gente y a todas las puertas a las que se llega sin
// esquivarlos. El buscador de Garajonay era evitable en los datos y no en el mapa: el silbador de
// al lado tapaba el otro camino (probador, 2026-12-09). Barrera para todas las islas (APRENDIDO.md).
import { describe, expect, it } from 'vitest';
import { TODAS_LAS_CONDICIONES, alcanzables, clave, construirMundo, vision, type Condicion, type Mundo } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';

const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

/** Lo que hay que poder alcanzar: la gente que no es entrenador (al lado) y las puertas. */
function destinos(m: Mundo): Map<string, number[]> {
  const res = new Map<string, number[]>();
  for (const z of m.zonas.values()) {
    for (const p of z.personajes) {
      if (p.entrenador) continue;
      const x = z.origen.x + p.x;
      const y = z.origen.y + p.y;
      res.set(`${z.id}:${p.id}`, LADOS.map(([dx, dy]) => clave(x + dx, y + dy)));
    }
  }
  for (const [k, c] of m.casillas) if (c.c === 'd') res.set(`${c.zona}:puerta ${k % 4096},${Math.floor(k / 4096)}`, [k]);
  return res;
}

describe('entrenadores evitables', () => {
  for (const isla of Object.values(ISLAS)) {
    it(`${isla.nombre}: ninguno marcado como evitable corta el paso a nadie`, () => {
      const m = construirMundo(isla.def);
      const condiciones = new Set(TODAS_LAS_CONDICIONES);
      const salidas = [isla.llegada, ...Object.values(isla.llegadas ?? {}), ...(isla.numero === 1 ? [isla.def.inicio] : [])].map((l) => {
        const z = m.zonas.get(l.zona)!;
        return clave(z.origen.x + l.x, z.origen.y + l.y);
      });
      const libres = alcanzables(m, salidas, { condiciones });
      const objetivo = destinos(m);
      const alcanzados = (vistas: Set<number>) => new Set([...objetivo].filter(([, ks]) => ks.some((k) => vistas.has(k))).map(([n]) => n));
      const antes = alcanzados(libres);
      const malos: string[] = [];
      for (const z of m.zonas.values()) {
        for (const p of z.personajes) {
          if (!p.entrenador || p.entrenador.obligatorio) continue;
          const prohibidas = new Set([...vision(m, z.id, p), clave(z.origen.x + p.x, z.origen.y + p.y)]);
          const despues = alcanzados(alcanzables(m, salidas, { condiciones, prohibidas }));
          const cortados = [...antes].filter((n) => !despues.has(n));
          if (cortados.length) malos.push(`${p.id} corta el paso a ${cortados.slice(0, 3).join(', ')}${cortados.length > 3 ? ` y ${cortados.length - 3} más` : ''}`);
        }
      }
      expect(malos).toEqual([]);
    });

    // Barrera (2026-12-15): al recolocar entrenadores por la regla de pueblos, una pescadora en un muelle de una
    // casilla tapaba justo lo que miraba. Solo lo vigilaba la prueba de Tenerife; ahora, todas las islas.
    it(`${isla.nombre}: cada entrenador mira a casillas por las que se pasa`, () => {
      const m = construirMundo(isla.def);
      const cierres = isla.def.zonas.flatMap((z) => [z.cierre, ...Object.values(z.cierres ?? {})]).flatMap((c) => (c ? [c.condicion] : []));
      const en = (l: { zona: string; x: number; y: number }) => clave(m.zonas.get(l.zona)!.origen.x + l.x, m.zonas.get(l.zona)!.origen.y + l.y);
      const desde = [isla.llegada, ...Object.values(isla.llegadas ?? {}), ...Object.values(isla.paradas ?? {}), ...(isla.numero === 1 ? [isla.def.inicio] : [])].map(en);
      const r = alcanzables(m, desde, { condiciones: new Set<Condicion>([...TODAS_LAS_CONDICIONES, ...cierres, 'gimnasio5-vencido', 'gimnasio6-vencido']) });
      const ciegos = [...m.zonas.values()].flatMap((z) => z.personajes.filter((p) => p.entrenador && !vision(m, z.id, p).some((k) => r.has(k))).map((p) => `${z.id}: ${p.id}`));
      expect(ciegos).toEqual([]);
    });
  }
});
