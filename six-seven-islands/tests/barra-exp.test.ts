// La barra de experiencia del combate (autor, 2026-12-10): cuánto se llena y por qué trozos.
import { describe, expect, it } from 'vitest';
import { avanceBarra, fraccionExp, tramosExp } from '../src/sistemas/combate/barra-exp';
import { expParaNivel, NIVEL_MAX } from '../src/core/progreso';

describe('barra de experiencia', () => {
  it('vacía al empezar un nivel, llena al acabarlo y siempre llena en el nivel máximo', () => {
    expect(fraccionExp(expParaNivel(5), 5)).toBe(0);
    expect(fraccionExp(expParaNivel(6) - 1, 5)).toBeCloseTo(1, 1);
    expect(fraccionExp((expParaNivel(5) + expParaNivel(6)) / 2, 5)).toBeCloseTo(0.5, 6);
    expect(fraccionExp(0, NIVEL_MAX)).toBe(1);
  });

  it('sin subir de nivel, un solo trozo de lo que había a lo que hay', () => {
    expect(tramosExp(130, 5, 40, [])).toEqual([{ nivel: 5, desde: 130, hasta: 170 }]);
  });

  it('al subir dos niveles: llena el 5, el 6 entero desde cero y el 7 hasta donde quede', () => {
    const exp = expParaNivel(5) + 10;
    const fin = expParaNivel(7) + 20;
    const tramos = tramosExp(exp, 5, fin - exp, [6, 7]);
    expect(tramos).toEqual([
      { nivel: 5, desde: exp, hasta: expParaNivel(6) },
      { nivel: 6, desde: expParaNivel(6), hasta: expParaNivel(7) },
      { nivel: 7, desde: expParaNivel(7), hasta: fin },
    ]);
    // Cada trozo empieza donde acaba el anterior y se ve de 0 a 1 en su nivel.
    expect(fraccionExp(tramos[1].desde, 6)).toBe(0);
    expect(fraccionExp(tramos[0].hasta, 5)).toBe(1);
  });

  it('la animación arranca en 0, llega a 1 antes de acabar el mensaje y no se pasa', () => {
    expect(avanceBarra(0)).toBe(0);
    expect(avanceBarra(0.8)).toBe(1);
    expect(avanceBarra(1)).toBe(1);
    expect(avanceBarra(0.4)).toBeGreaterThan(0.5);
  });
});
