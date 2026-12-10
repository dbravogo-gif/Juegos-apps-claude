// Al cargar la partida, quien te ve te reta aunque no hayas dado un paso (autor, 2026-12-10: al cerrar la
// pestaña en un combate, se volvía a la misma casilla y el entrenador ya no te veía).
import { describe, expect, it } from 'vitest';
import { clave, construirMundo, deClave, quienRetaAlCargar, vision } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';

describe('al cargar, quien te ve te reta', () => {
  for (const [n, isla] of Object.entries(ISLAS)) {
    const m = construirMundo(isla.def);
    it(`isla ${n}: cada entrenador sin vencer te ve al cargar en su línea; vencido o sin criaturas en pie, no`, () => {
      let vistos = 0;
      for (const z of isla.def.zonas) {
        for (const p of z.personajes.filter((q) => q.entrenador && !q.escena)) {
          for (const k of vision(m, z.id, p)) {
            const [x, y] = deClave(k);
            // En una casilla puede verte más de uno; basta con que alguno te rete.
            expect(quienRetaAlCargar(m, x, y, [], undefined, true), `${p.id} en ${x},${y}`).not.toBeNull();
            expect(quienRetaAlCargar(m, x, y, [p.id], undefined, true)?.personaje).not.toBe(p.id);
            expect(quienRetaAlCargar(m, x, y, [], undefined, false)?.personaje).not.toBe(p.id);
            vistos++;
          }
        }
      }
      expect(vistos).toBeGreaterThan(0);
    });

    it(`isla ${n}: al bajar del barco no te ve ningún entrenador (te retaría nada más llegar)`, () => {
      for (const l of [isla.llegada, ...Object.values(isla.llegadas ?? {})]) {
        const z = m.zonas.get(l.zona)!;
        const [x, y] = [z.origen.x + l.x, z.origen.y + l.y];
        expect(m.casillas.has(clave(x, y)), `${l.zona} ${l.x},${l.y}`).toBe(true);
        const quien = quienRetaAlCargar(m, x, y, [], undefined, true);
        const p = quien && m.zonas.get(quien.zona)!.personajes.find((q) => q.id === quien.personaje);
        expect(p?.entrenador ? p.id : null, `${l.zona} ${l.x},${l.y}`).toBeNull();
      }
    });
  }
});
