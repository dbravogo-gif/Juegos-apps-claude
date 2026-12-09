// Cada edificio se apoya en la altura de su primera casilla (mundo.ts, colocarEdificios). Si su
// solar pisa dos alturas, sale enterrado o flotando: el refugio y la tienda de Agulo empezaban en
// la fila de la playa (altura 0) y el resto en la meseta (altura 2), y solo asomaban los tejados
// (autor, 2026-12-09). Barrera: todas las casillas de un edificio, a la misma altura.
import { describe, expect, it } from 'vitest';
import { construirMundo, deClave, edificios } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';

describe('edificios sobre el suelo', () => {
  it('todas las casillas de cada edificio tienen la misma altura', () => {
    const malos: string[] = [];
    for (const isla of Object.values(ISLAS)) {
      const m = construirMundo(isla.def);
      for (const [zona, z] of m.zonas) {
        for (const e of edificios(m, zona)) {
          const alturas = new Set(e.casillas.map((k) => m.casillas.get(k)!.h));
          if (alturas.size === 1) continue;
          const [x, y] = deClave(e.casillas[0]);
          malos.push(`${isla.def.id} ${zona} ${e.tipo} (${x - z.origen.x},${y - z.origen.y}) alturas ${[...alturas]}`);
        }
      }
    }
    expect(malos).toEqual([]);
  });
});
