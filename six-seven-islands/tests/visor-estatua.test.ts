// El visor de las estatuas del museo (autor, 2026-12-09): la cámara va y viene alrededor de la
// estatua sin salir de la sala y empieza de frente.
import { describe, expect, it } from 'vitest';
import { ARCO_VISOR, MARGEN_PARED, RADIO_VISOR, arcoVisor, giroVisor } from '../src/sistemas/camara/camara';

describe('visor de las estatuas', () => {
  const lados = [200, 215] as const;
  for (const x of [202, 204, 207, 209, 212, 213]) {
    it(`no sale de la sala ni pasa por detrás de la estatua (columna ${x})`, () => {
      const a = arcoVisor(x, lados);
      expect(giroVisor(a, 0)).toBeCloseTo(0, 9);
      for (let t = 0; t < 30; t += 0.1) {
        const giro = giroVisor(a, t);
        const camara = x + Math.sin(giro) * RADIO_VISOR;
        expect(camara).toBeGreaterThanOrEqual(lados[0] + MARGEN_PARED - 1e-9);
        expect(camara).toBeLessThanOrEqual(lados[1] - MARGEN_PARED + 1e-9);
        expect(Math.abs(giro)).toBeLessThanOrEqual(ARCO_VISOR + 1e-9);
      }
    });
  }

  it('en medio de la sala, rodea la estatua de lado a lado', () => {
    const a = arcoVisor(207.5, lados);
    const giros = Array.from({ length: 300 }, (_, i) => giroVisor(a, i * 0.1));
    expect(Math.min(...giros)).toBeLessThan(-1);
    expect(Math.max(...giros)).toBeGreaterThan(1);
  });
});
