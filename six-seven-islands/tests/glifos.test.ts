// Los glifos del cráter (core/glifos.ts; autor, 2026-12-14).
import { describe, expect, it } from 'vitest';
import { anticiparGlifo, glifoEncendido, glifosResueltos, tocarGlifo, type DefGlifos } from '../src/core/glifos';
import type { Condicion } from '../src/core/mundo';

const def: DefGlifos = { id: 'p', con: 'liga-vencida', orden: ['a', 'b', 'c'], dibujo: { a: 'A', b: 'B', c: 'C' } };

describe('glifos', () => {
  it('antes de su condición, la piedra está fría y no cambia nada', () => {
    expect(tocarGlifo(def, [], 'a')).toEqual({ resultado: 'fria', condiciones: [] });
  });

  it('en orden, se encienden uno a uno y el último resuelve el puzle', () => {
    let c: Condicion[] = ['liga-vencida'];
    for (const [g, esperado] of [['a', 'bien'], ['b', 'bien'], ['c', 'completo']] as const) {
      const r = tocarGlifo(def, c, g);
      expect(r.resultado).toBe(esperado);
      c = r.condiciones;
    }
    expect(c).toContain(glifosResueltos('p'));
    expect(anticiparGlifo(def, c, 'a')).toBe('ya');
  });

  it('uno fuera de orden apaga todos los encendidos (solo los de este puzle)', () => {
    const c: Condicion[] = ['liga-vencida', glifoEncendido('p', 'a'), glifoEncendido('otro', 'a')];
    const r = tocarGlifo(def, c, 'c');
    expect(r.resultado).toBe('mal');
    expect(r.condiciones).toEqual(['liga-vencida', glifoEncendido('otro', 'a')]);
  });

  it('tocar otra vez uno encendido no cambia nada', () => {
    const c: Condicion[] = ['liga-vencida', glifoEncendido('p', 'a')];
    expect(tocarGlifo(def, c, 'a')).toEqual({ resultado: 'ya', condiciones: c });
  });

  it('anticipar dice lo mismo que tocar, sin cambiar nada', () => {
    const c: Condicion[] = ['liga-vencida', glifoEncendido('p', 'a')];
    for (const g of ['a', 'b', 'c']) expect(anticiparGlifo(def, c, g)).toBe(tocarGlifo(def, c, g).resultado);
    expect(c).toHaveLength(2);
  });
});
