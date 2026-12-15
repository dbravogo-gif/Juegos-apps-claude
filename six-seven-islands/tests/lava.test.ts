// Las piezas de lava de Meshy (data/edificios-meshy.ts): cada una sobre casillas de lava y sin tapar el
// centro de una casilla que se pisa (si no, el jugador andaría por encima del charco o de la cascada).

import { describe, expect, it } from 'vitest';
import { TRANSITABLES } from '../src/core/mundo';
import { PIEZAS_LAVA } from '../src/data/edificios-meshy';
import { SALAS_LIGA } from '../src/data/liga';
import { SALAS_TEIDE } from '../src/data/cueva-teide';
import { ISLA_4 } from '../src/data/isla4';

const MAPAS = new Map<string, readonly string[]>([...SALAS_LIGA, ...SALAS_TEIDE, ...ISLA_4.zonas].map((d) => [d.id, d.mapa]));

describe('las piezas de lava de Meshy', () => {
  for (const p of PIEZAS_LAVA) {
    it(`${p.modelo} en ${p.donde} (${p.x}, ${p.y}) va sobre lava`, () => {
      const mapa = MAPAS.get(p.donde);
      expect(mapa, `no hay sala ni zona «${p.donde}»`).toBeDefined();
      const fondo = p.fondo ?? p.ancho;
      const debajo: string[] = [];
      for (let y = Math.ceil(p.y - fondo / 2); y <= Math.floor(p.y + fondo / 2); y++) {
        for (let x = Math.ceil(p.x - p.ancho / 2); x <= Math.floor(p.x + p.ancho / 2); x++) {
          if (Math.abs(x - p.x) < p.ancho / 2 && Math.abs(y - p.y) < fondo / 2) debajo.push(mapa![y]?.[x] ?? '?');
        }
      }
      expect(debajo.length).toBeGreaterThan(0);
      expect(debajo.filter((c) => TRANSITABLES.has(c)), 'tapa casillas que se pisan').toEqual([]);
      expect(debajo).toContain('L');
    });
  }
});
