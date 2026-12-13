// El barco a cualquier isla desbloqueada (autor, 2026-12-13).

import { describe, expect, it } from 'vitest';
import { destinosBarco, islaDesbloqueada } from '../src/core/barco';
import { GUION_ISLA1 } from '../src/data/guion-isla1';
import { GUION_ISLA2 } from '../src/data/guion-isla2';
import { GUION_ISLA3 } from '../src/data/guion-isla3';
import { GUION_ISLA4 } from '../src/data/guion-isla4';
import { GUION_ISLA5 } from '../src/data/guion-isla5';
import type { Dialogo, Guion } from '../src/core/guion';

const TODAS = [1, 2, 3, 4, 5];

describe('islas desbloqueadas', () => {
  it('la primera lo está siempre; las demás, al completar la anterior', () => {
    expect(islaDesbloqueada(1, [])).toBe(true);
    expect(islaDesbloqueada(2, [])).toBe(false);
    expect(islaDesbloqueada(2, ['isla1-completada'])).toBe(true);
    expect(islaDesbloqueada(3, ['isla1-completada'])).toBe(false);
  });

  it('desde Gran Canaria con dos islas abiertas se ofrece Lanzarote sin pasar por Fuerteventura', () => {
    const destinos = destinosBarco(3, TODAS, ['isla1-completada', 'isla2-completada']);
    expect(destinos).toEqual([1, 2]);
  });

  it('no ofrece la isla donde estás ni las que no existen ni las cerradas', () => {
    expect(destinosBarco(1, TODAS, [])).toEqual([]);
    expect(destinosBarco(2, [1, 2], ['isla1-completada', 'isla2-completada'])).toEqual([1]);
    expect(destinosBarco(5, TODAS, ['isla1-completada', 'isla2-completada'])).toEqual([1, 2, 3]);
  });

  it('salen ordenadas de este a oeste', () => {
    const todas = ['isla1-completada', 'isla2-completada', 'isla3-completada', 'isla4-completada'] as const;
    expect(destinosBarco(3, [5, 4, 3, 2, 1], todas)).toEqual([1, 2, 4, 5]);
  });
});

/** Todos los diálogos de un guion. */
function dialogos(g: Guion): { id: string; condicion: string | undefined; d: Dialogo }[] {
  const r: { id: string; condicion: string | undefined; d: Dialogo }[] = [];
  for (const [id, entradas] of Object.entries(g)) {
    for (const e of entradas) r.push({ id, condicion: (e as { condicion?: string }).condicion, d: e.dialogo });
  }
  return r;
}

describe('los marineros usan la pantalla del barco', () => {
  const guiones: [string, Guion][] = [['1', GUION_ISLA1], ['2', GUION_ISLA2], ['3', GUION_ISLA3], ['4', GUION_ISLA4], ['5', GUION_ISLA5]];

  it('ningún marinero ofrece ya un viaje fijo salvo el primer embarque, que desbloquea la isla', () => {
    for (const [n, g] of guiones) {
      for (const { id, d } of dialogos(g)) {
        const v = d.efecto?.viaje;
        if (v === undefined) continue;
        expect(d.efecto?.condicion, `isla ${n}, ${id}: un viaje fijo sin condición`).toBeDefined();
      }
    }
  });

  it('cada isla tiene al menos un marinero con el servicio de barco', () => {
    for (const [n, g] of guiones) {
      const hay = dialogos(g).some(({ d }) => d.efecto?.servicio === 'barco');
      expect(hay, `isla ${n}`).toBe(true);
    }
  });

  it('el servicio de barco se ofrece con «sí» por defecto', () => {
    for (const [, g] of guiones) {
      for (const { d } of dialogos(g)) {
        if (d.efecto?.servicio === 'barco') expect(d.siPorDefecto).toBe(true);
      }
    }
  });
});
