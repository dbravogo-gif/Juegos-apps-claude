// Las brillantes (core/brillo.ts): una salvaje de cada PROB_BRILLANTE, decidido por su uid, sin gastar
// tiradas, y con un giro de tono por línea evolutiva.
import { describe, expect, it } from 'vitest';
import { PROB_BRILLANTE, esBrillanteUid, giroBrillo, linea, marcarBrillo } from '../src/core/brillo';
import { fichaDe } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

describe('criaturas brillantes', () => {
  it('sale más o menos una de cada PROB_BRILLANTE', () => {
    const rng = crearRng(67);
    const n = 200_000;
    let brillantes = 0;
    for (let i = 0; i < n; i++) if (marcarBrillo(crearCriatura(DATOS, 'c041-1', 5, rng)).brillante) brillantes++;
    const esperadas = n / PROB_BRILLANTE;
    expect(brillantes).toBeGreaterThan(esperadas * 0.8);
    expect(brillantes).toBeLessThan(esperadas * 1.2);
  });

  it('no gasta tiradas: con brillo o sin él, el generador sigue igual', () => {
    const a = crearRng(7);
    const b = crearRng(7);
    marcarBrillo(crearCriatura(DATOS, 'c041-1', 5, a));
    crearCriatura(DATOS, 'c041-1', 5, b);
    expect(a).toEqual(b);
  });

  it('el mismo uid es siempre brillante o siempre no (también al intercambiarla)', () => {
    const rng = crearRng(1);
    for (let i = 0; i < 2000; i++) {
      const c = marcarBrillo(crearCriatura(DATOS, 'c018-1', 5, rng));
      expect(Boolean(c.brillante)).toBe(esBrillanteUid(c.uid));
      expect(Boolean(marcarBrillo(structuredClone(c)).brillante)).toBe(Boolean(c.brillante));
    }
  });

  it('el giro es el mismo en toda la línea evolutiva y nunca casi nada', () => {
    expect(linea('c041-2')).toBe('c041');
    expect(linea('x1-2r')).toBe('x1');
    expect(linea('inicial-agua')).toBe('inicial-agua');
    expect(giroBrillo('c041-1')).toBe(giroBrillo('c041-3'));
    for (const id of Object.keys(DATOS.especies)) {
      expect(giroBrillo(id)).toBeGreaterThanOrEqual(60);
      expect(giroBrillo(id)).toBeLessThanOrEqual(300);
    }
  });

  it('el combate sabe que brilla; si no brilla, la ficha no cambia', () => {
    const c = crearCriatura(DATOS, 'c041-1', 5, crearRng(3));
    expect('brillante' in fichaDe(c, DATOS)).toBe(false);
    c.brillante = true;
    expect(fichaDe(c, DATOS).brillante).toBe(true);
  });
});
