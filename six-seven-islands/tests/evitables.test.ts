// Los entrenadores marcados como evitables (`obligatorio: false`) se pueden esquivar de verdad: sin
// pisar lo que ven, se sigue llegando a toda la gente y a todas las puertas a las que se llega sin
// esquivarlos. El buscador de Garajonay era evitable en los datos y no en el mapa: el silbador de
// al lado tapaba el otro camino (probador, 2026-12-09). Barrera para todas las islas (APRENDIDO.md).
import { describe, expect, it } from 'vitest';
import { TODAS_LAS_CONDICIONES, alcanzables, clave, construirMundo, vision, type Mundo } from '../src/core/mundo';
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
  }
});
