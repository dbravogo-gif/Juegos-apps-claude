// Las criaturas del autor que ya están en el juego (src/data/criaturas.ts, generado por
// herramientas/criaturas/juego.py) y su escala por altura (ARTE.md, «Escala de las criaturas»).
import { describe, expect, it } from 'vitest';
import { MODELO_FINAL_INICIAL, MODELO_INICIAL } from '../src/arte/criaturas3d';
import { ALTO_MINIMO_COMPANERA, ESCALA_MAXIMA, ESCALA_MAXIMA_COMPANERA, ESCALA_MAXIMA_TUYA, ESCALA_MINIMA, EXPONENTE, TAMANO_COMPANERA, altoCompanera, escalaPorAltura } from '../src/arte/escala-criaturas';
import { DATOS_COMBATE_PRUEBA as DATOS, MODELO_DE } from '../src/data/combate-prueba';
import { ESPECIES_CRIATURAS } from '../src/data/criaturas';

// Los modelos que hay en public/modelos, con import.meta.glob de Vite (sin los tipos de Node).
const MODELOS = Object.keys(import.meta.glob('../public/modelos/**/*.glb')).map((r) => r.replace('../public/modelos/', ''));

describe('criaturas del autor', () => {
  it('cada una tiene su modelo en public/modelos y está en los datos del juego', () => {
    expect(ESPECIES_CRIATURAS.length).toBeGreaterThan(0);
    for (const e of ESPECIES_CRIATURAS) {
      expect(DATOS.especies[e.id]).toBe(e);
      expect(MODELO_DE[e.id]).toBeDefined();
      expect(MODELOS).toContain(MODELO_DE[e.id]);
    }
  });

  it('las cinco iniciales tienen modelo, y las estatuas del museo, el de su forma final', () => {
    for (const t of ['agua', 'planta', 'infernal', 'roca', 'tierra', 'electrico']) expect(MODELOS).toContain(MODELO_INICIAL[t]);
    for (const m of Object.values(MODELO_FINAL_INICIAL)) expect(MODELOS).toContain(m);
  });

  it('sus tipos, ataques y evoluciones existen, y ninguna evolución encoge ni llega antes de tiempo', () => {
    for (const e of ESPECIES_CRIATURAS) {
      for (const t of e.tipos) expect(DATOS.tipos.tipos.map((x) => x.id)).toContain(t);
      for (const a of e.aprende) expect(DATOS.movimientos[a.movimiento], a.movimiento).toBeDefined();
      expect(e.altura).toBeGreaterThan(0);
      for (const ev of e.evoluciona ?? []) {
        const siguiente = DATOS.especies[ev.a]!;
        expect(siguiente, ev.a).toBeDefined();
        expect(siguiente.altura!).toBeGreaterThanOrEqual(e.altura!);
        for (const ev2 of siguiente.evoluciona ?? []) expect(ev2.nivel).toBeGreaterThan(ev.nivel);
      }
    }
  });
});

describe('escala por altura', () => {
  it('sin altura, el tamaño de siempre', () => {
    expect(escalaPorAltura(undefined)).toBe(1);
    expect(escalaPorAltura(0.6)).toBeCloseTo(1);
  });

  it('comprime la diferencia: 0,3 m frente a 3 m se ve menos de 3,5 veces, no 10', () => {
    const razon = escalaPorAltura(2.4) / escalaPorAltura(0.6);
    expect(razon).toBeCloseTo(4 ** EXPONENTE, 5);
    expect(escalaPorAltura(3) / escalaPorAltura(0.3)).toBeLessThan(3.5);
  });

  it('una rival enorme se ve enorme: Levarok (4 m) frente a Nageel (0,4 m), más de 3,5 veces', () => {
    expect(escalaPorAltura(4) / escalaPorAltura(0.4)).toBeGreaterThan(3.5);
    // La tuya, delante, con un tope menor para no tapar a la rival.
    expect(escalaPorAltura(4, ESCALA_MAXIMA_TUYA)).toBe(ESCALA_MAXIMA_TUYA);
    expect(ESCALA_MAXIMA_TUYA).toBeLessThan(ESCALA_MAXIMA);
  });

  it('D7: las pequeñas se ven al menos al 85 % y la compañera, a algo más de media persona', () => {
    expect(escalaPorAltura(0.3)).toBe(0.85);
    expect(escalaPorAltura(0.4)).toBe(0.85);
    expect(escalaPorAltura(0.5)).toBeGreaterThan(0.85);
    expect(altoCompanera(0.4)).toBe(ALTO_MINIMO_COMPANERA);
    expect(ALTO_MINIMO_COMPANERA / 1.25).toBeGreaterThan(0.5);
    // Las grandes, a su altura comprimida: más que el mínimo y menos que una persona.
    expect(altoCompanera(3)).toBeCloseTo(TAMANO_COMPANERA * ESCALA_MAXIMA_COMPANERA, 5);
    expect(altoCompanera(3)).toBeLessThan(1.25);
  });

  it('ni la más pequeña desaparece ni la más grande se sale', () => {
    expect(escalaPorAltura(0.05)).toBe(ESCALA_MINIMA);
    expect(escalaPorAltura(9)).toBe(ESCALA_MAXIMA);
  });
});

describe('decisiones del autor sobre tipos', () => {
  it('la línea del erizo de fuego no tiene nada de Tierra, ni en tipos ni en ataques (2026-11-20)', () => {
    for (const id of ['c013-1', 'c013-2', 'c013-3']) {
      const e = DATOS.especies[id];
      expect(e.tipos, id).not.toContain('tierra');
      for (const a of e.aprende) expect(DATOS.movimientos[a.movimiento].tipo, `${id}: ${a.movimiento}`).not.toBe('tierra');
    }
  });
});
