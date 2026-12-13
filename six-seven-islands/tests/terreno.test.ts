// El terreno de Lanzarote: lo que se pisa y lo que no se distingue por su altura, las plantas no
// dejan cuadros de otro color y las manchas de Timanfaya son suaves (probador, 2026-11-10).

import { describe, expect, it } from 'vitest';
import { Color } from 'three/webgpu';
import { clave, construirMundo, type Casilla } from '../src/core/mundo';
import { ISLA_1 } from '../src/data/isla1';
import { ISLAS } from '../src/data/islas';
import { alturaCara, biselado, colorDeCasilla, geometriaTerreno, cumbres, manchas, SUAVES } from '../src/sistemas/mundo/terreno';
import { BISEL, NIVEL_MAR, SALTO_BISEL, mezclaBisel } from '../src/arte/escala';

const m = construirMundo(ISLA_1);
const cara = (c: Casilla, h = 0) => alturaCara({ c, zona: 'x', h }, undefined);

describe('terreno de Lanzarote', () => {
  it('la colada (no se pisa) va claramente más alta que el malpaís y el camino (sí se pisan)', () => {
    expect(cara('L') - cara(';')).toBeGreaterThanOrEqual(0.3);
    expect(cara(';')).toBeGreaterThan(cara('_'));
    expect(cara('Q')).toBe(cara('L'));
  });

  it('el charco verde queda por encima del mar, también en la playa (si no, titila en azul)', () => {
    for (const h of [0, 1, 2]) expect(cara('w', h)).toBeGreaterThan(NIVEL_MAR + 0.05);
  });

  it('bajo una planta, el suelo es del color del de alrededor', () => {
    let vistas = 0;
    for (const [k, cm] of m.casillas) {
      if (cm.c !== 'T' && cm.c !== 'U') continue;
      const [x, y] = [k % 4096, Math.floor(k / 4096)];
      const vecinos = [clave(x - 1, y), clave(x + 1, y), clave(x, y - 1), clave(x, y + 1)].filter((v) => m.casillas.get(v)?.c === '.');
      if (vecinos.length < 3) continue;
      expect(colorDeCasilla(m, k).getHex(), `${cm.c} en ${cm.zona} ${x},${y}`).toBe(colorDeCasilla(m, vecinos[0]).getHex());
      vistas++;
    }
    expect(vistas).toBeGreaterThan(3);
  });

  it('la playa dorada no se confunde con el jable', () => {
    const playa = [...m.casillas].find(([, v]) => v.c === 'a')!;
    const jable = [...m.casillas].find(([, v]) => v.c === '.' && v.zona === 'inicial')!;
    const a = colorDeCasilla(m, playa[0]);
    const b = colorDeCasilla(m, jable[0]);
    const hsl = (c: Color) => c.getHSL({ h: 0, s: 0, l: 0 });
    expect(hsl(a).s - hsl(b).s).toBeGreaterThan(0.2);
  });

  it('La Geria tiene suelo de picón negro, más oscuro que el jable del resto', () => {
    const geria = [...m.casillas].find(([, v]) => v.c === '.' && v.zona === 'pueblo')!;
    const jable = [...m.casillas].find(([, v]) => v.c === '.' && v.zona === 'inicial')!;
    const l = (k: number) => colorDeCasilla(m, k).getHSL({ h: 0, s: 0, l: 0 }).l;
    expect(l(jable[0]) - l(geria[0])).toBeGreaterThan(0.3);
  });

  it('las manchas de Timanfaya van de 0 a 1 y cambian poco de una casilla a la vecina', () => {
    let min = 1;
    let max = 0;
    for (let y = 0; y < 40; y++) {
      for (let x = 0; x < 40; x++) {
        const n = manchas(x, y, 5);
        min = Math.min(min, n);
        max = Math.max(max, n);
        expect(Math.abs(manchas(x + 1, y, 5) - n)).toBeLessThan(0.35);
      }
    }
    expect(min).toBeGreaterThanOrEqual(0);
    expect(max).toBeLessThan(1);
    expect(max - min).toBeGreaterThan(0.5);
  });
});

describe('terreno de todas las islas', () => {
  it('nada de tierra queda bajo el mar, que va a altura 0 bajo toda la isla y lo taparía (el cauce de La Matanza salía azul)', () => {
    const AGUA = new Set(['~', 'B']);
    for (const datos of Object.values(ISLAS)) {
      const mundo = construirMundo(datos.def);
      for (const [k, cm] of mundo.casillas) {
        if (AGUA.has(cm.c)) continue;
        expect(alturaCara(cm, undefined), `${datos.def.id} ${cm.zona} ${cm.c} ${k}`).toBeGreaterThan(NIVEL_MAR + 0.05);
      }
    }
  });
});

describe('bisel entre casillas de suelo (autor, 2026-12-13)', () => {
  const casilla = (c: Casilla, h = 0) => ({ c, zona: 'x', h });

  it('mezclaBisel va de 0 a 1, sube sin saltos y deja plano el centro de cada casilla', () => {
    expect(mezclaBisel(0)).toBe(0);
    expect(mezclaBisel(1)).toBe(1);
    expect(mezclaBisel(0.5)).toBeCloseTo(0.5, 10);
    // Plano a lo ancho de 1 - 2 × BISEL: lo puesto en el centro de la casilla no se mueve.
    expect(mezclaBisel(0.5 - BISEL)).toBe(0);
    expect(mezclaBisel(0.5 + BISEL)).toBe(1);
    let antes = 0;
    for (let i = 1; i <= 100; i++) {
      const v = mezclaBisel(i / 100);
      expect(v).toBeGreaterThanOrEqual(antes);
      expect(v - antes).toBeLessThan(0.05);
      antes = v;
    }
  });

  it('solo se bisela entre suelo natural y con desnivel pequeño; casas, muros y agua siguen con escalón', () => {
    expect(biselado(casilla('.', 0), casilla('.', 1))).toBe(true); // el escalón de media casilla
    expect(biselado(casilla('.', 0), casilla('.', 3))).toBe(false); // más de SALTO_BISEL: risco
    expect(biselado(casilla('.'), casilla('~'))).toBe(false); // agua
    expect(biselado(casilla('.'), casilla('#'))).toBe(false); // roca
    expect(biselado(casilla('.'), casilla('='))).toBe(false); // muro bajo
    expect(biselado(casilla('.'), undefined)).toBe(false);
    for (const c of SUAVES) expect(alturaCara(casilla(c as Casilla, 0), undefined)).toBeGreaterThan(NIVEL_MAR);
    expect(SALTO_BISEL).toBeLessThan(1);
  });

  it('la geometría de cada isla es finita y la rampa no se sale de la altura de las casillas que une', () => {
    for (const datos of Object.values(ISLAS)) {
      const mundo = construirMundo(datos.def);
      const pos = geometriaTerreno(mundo, cumbres(mundo)).getAttribute('position');
      let alto = -Infinity;
      for (const cm of mundo.casillas.values()) alto = Math.max(alto, alturaCara(cm, undefined));
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        expect(Number.isFinite(pos.getX(i) + y + pos.getZ(i)), `${datos.def.id} vértice ${i}`).toBe(true);
        expect(y, `${datos.def.id} vértice ${i}`).toBeLessThanOrEqual(alto + 1e-6);
      }
    }
  }, 30000);
});
