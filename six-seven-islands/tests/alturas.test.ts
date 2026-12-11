// El medidor de alturas del modo desarrollador (autor, 2026-12-11): los cambios del autor, su texto
// para el chat y la línea que se pone en fila.
import { describe, expect, it } from 'vitest';
import { ajustarAltura, alturaDe, cambiosAltura, lineaDe, ponerAltura, textoCambios } from '../src/arte/alturas';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

describe('medidor de alturas', () => {
  it('redondea a décimas y no se sale de los topes', () => {
    expect(ajustarAltura(1.04)).toBe(1);
    expect(ajustarAltura(1.06)).toBe(1.1);
    expect(ajustarAltura(0.2 + 0.1)).toBe(0.3);
    expect(ajustarAltura(-3)).toBe(0.1);
    expect(ajustarAltura(99)).toBe(20);
  });

  it('un cambio se ve en alturaDe y, si vuelve a la del juego, deja de ser un cambio', () => {
    const original = DATOS.especies['c012-3']!.altura!;
    ponerAltura('c012-3', original + 0.5);
    expect(alturaDe('c012-3')).toBe(ajustarAltura(original + 0.5));
    expect(cambiosAltura()['c012-3']).toBe(ajustarAltura(original + 0.5));
    ponerAltura('c012-3', original);
    expect(alturaDe('c012-3')).toBe(original);
    expect(cambiosAltura()['c012-3']).toBeUndefined();
  });

  it('el texto para el chat lleva el Pok, el nombre, el id y las dos alturas, en el orden del juego', () => {
    const texto = textoCambios({ 'c012-3': 2.4, 'c031-1': 0.6 });
    const [cabeza, primera, segunda] = texto.split('\n');
    expect(cabeza).toBe('Alturas (medidor):');
    expect(primera).toMatch(/^Pok\d+ · Shimari \(c031-1\): 0,4 m → 0,6 m$/);
    expect(segunda).toContain('(c012-3)');
    expect(segunda).toContain('→ 2,4 m');
    expect(textoCambios({})).toBe('');
  });

  it('todas las criaturas de los modelos llevan su número de Pok (el avión, aún sin número: transformables.ts)', () => {
    const sin = Object.values(DATOS.especies).filter((e) => /^c\d/.test(e.id) && !e.pok);
    expect(sin.map((e) => e.id)).toEqual([]);
  });

  it('la línea va de la primera a la última forma, se empiece por la que se empiece', () => {
    const linea = lineaDe('c012-2');
    expect(linea[0]).toBe('c012-1');
    expect(linea).toContain('c012-3');
    expect(lineaDe('c012-3')).toEqual(linea);
    // Una forma sin evoluciones ni previa: ella sola.
    const sola = Object.values(DATOS.especies).find(
      (e) => !e.evoluciona?.length && !e.formaAlterna && !Object.values(DATOS.especies).some((x) => x.evoluciona?.some((ev) => ev.a === e.id) || x.formaAlterna === e.id),
    )!;
    expect(lineaDe(sola.id)).toEqual([sola.id]);
  });
});

// El cuadro de texto del menú (código de partida, cambios de alturas): poner `maxLength = -1` lanza un
// error en el navegador y la pantalla salía vacía. Pasó con «Exportar partida» desde el paso 2 de los
// interiores hasta que lo vio el medidor (2026-12-11). Para quitar el límite: removeAttribute.
describe('cuadro de texto del menú', () => {
  it('nunca pone un maxLength negativo', async () => {
    const fs = (await import('node:fs' as string)) as { readFileSync(ruta: URL, cod: 'utf8'): string };
    const menu = fs.readFileSync(new URL('../src/sistemas/menu/menu.ts', import.meta.url), 'utf8');
    expect(menu).not.toMatch(/maxLength\s*=\s*-/);
  });
});
