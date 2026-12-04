// El dinero y la primera hierba (probador, 2026-11-12): al perder se cae el 10 % del dinero, y en
// El Golfo la criatura de Planta sale poco y floja, para que la inicial de Agua pueda empezar.
import { describe, expect, it } from 'vitest';
import { enVenta, perdidaPorDerrota } from '../src/core/economia';
import { ENCUENTROS_ISLA1 } from '../src/data/encuentros-isla1';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

describe('dinero', () => {
  it('al perder se cae el 10 %, redondeado hacia abajo, y nunca más de lo que hay', () => {
    expect(perdidaPorDerrota(1000)).toBe(100);
    expect(perdidaPorDerrota(355)).toBe(35);
    expect(perdidaPorDerrota(9)).toBe(0);
    expect(perdidaPorDerrota(0)).toBe(0);
    expect(perdidaPorDerrota(-50)).toBe(0);
  });
});

describe('la primera hierba (El Golfo)', () => {
  it('lo que es eficaz contra la inicial de Agua sale como mucho 1 de cada 10 veces y a nivel 3', () => {
    const tabla = ENCUENTROS_ISLA1.combates;
    const total = tabla.reduce((s, e) => s + e.peso, 0);
    for (const e of tabla) {
      if (!DATOS.especies[e.especie].tipos.includes('planta')) continue;
      expect(e.peso / total, e.especie).toBeLessThanOrEqual(0.1);
      expect(e.nivel[1], e.especie).toBeLessThanOrEqual(3);
    }
  });
});

describe('la tienda (probador, 2026-11-24)', () => {
  it('la Superpoción es premio en Lanzarote y Fuerteventura y se vende desde Gran Canaria', () => {
    const ids = (isla: number) => enVenta(DATOS.objetos, isla).map((o) => o.id);
    expect(ids(1)).toEqual(expect.arrayContaining(['pocion', 'cubo-blanco']));
    expect(ids(1)).not.toContain('superpocion');
    expect(ids(2)).not.toContain('superpocion');
    expect(ids(3)).toContain('superpocion');
    // Lo que no tiene precio (el almendrado del modo desarrollador) no se vende nunca.
    expect(ids(9)).not.toContain('almendrado');
  });

  it('los objetos clave no se venden en ninguna isla (el Repartidor salía gratis; probador, 2026-12-04)', () => {
    for (let isla = 1; isla <= 7; isla++) expect(enVenta(DATOS.objetos, isla).filter((o) => o.tipo === 'clave')).toEqual([]);
  });
});
