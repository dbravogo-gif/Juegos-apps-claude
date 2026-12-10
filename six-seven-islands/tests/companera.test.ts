// La compañera va una casilla detrás del jugador, por su mismo camino (src/sistemas/companera).

import { describe, expect, it } from 'vitest';
import { GUION_ISLA1 } from '../src/data/guion-isla1';
import { escalaAparicion, poseGesto } from '../src/sistemas/companera/gestos';
import { Rastro } from '../src/sistemas/companera/rastro';
import { ladoPisable, sitioCompanera } from '../src/core/companera';
import { construirMundo, transitable } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';

describe('rastro de la compañera', () => {
  it('en línea recta, va justo una casilla detrás', () => {
    const r = new Rastro();
    r.reiniciar({ x: -1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    for (let x = 0; x <= 3; x += 0.1) r.anadir({ x, y: 0, z: 0 });
    const q = r.atras({ x: 3, y: 0, z: 0 }, 1);
    expect(q.x).toBeCloseTo(2, 5);
    expect(q.z).toBeCloseTo(0, 5);
  });

  it('al doblar una esquina, sigue el camino y no corta por la diagonal', () => {
    const r = new Rastro();
    r.reiniciar({ x: -1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    for (let x = 0; x <= 2; x += 0.1) r.anadir({ x, y: 0, z: 0 });
    for (let z = 0; z <= 0.5; z += 0.1) r.anadir({ x: 2, y: 0, z });
    const q = r.atras({ x: 2, y: 0, z: 0.5 }, 1);
    expect(q.x).toBeCloseTo(1.5, 1);
    expect(q.z).toBeCloseTo(0, 1);
  });

  it('interpola también la altura, al subir un escalón', () => {
    const r = new Rastro();
    r.reiniciar({ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 });
    r.anadir({ x: 2, y: 0.5, z: 0 });
    const q = r.atras({ x: 2, y: 0.5, z: 0 }, 0.5);
    expect(q.y).toBeCloseTo(0.25, 5);
  });

  it('con un rastro corto, se queda en su principio', () => {
    const r = new Rastro();
    r.reiniciar({ x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 0.8 });
    expect(r.atras({ x: 0, y: 0, z: 0.8 }, 1)).toEqual({ x: 0, y: 0, z: 1 });
  });
});

// Los gestos al recibirla (D8): se leen como recelo y como cariño, y el guion los pone donde toca.
describe('gestos de la compañera', () => {
  it('recelo: se acerca a olfatear, recula más lejos de lo que estaba y se queda mirando a otro lado', () => {
    const olfatea = poseGesto('recelo', 0.9);
    const final = poseGesto('recelo', 3);
    expect(olfatea.lado).toBeLessThan(0.7);
    expect(olfatea.cabeceo).toBeGreaterThan(0.1);
    expect(final.lado).toBeGreaterThan(poseGesto('recelo', 0).lado);
    expect(final.aparta).toBeGreaterThan(0.8);
    expect(final.cabeceo).toBeCloseTo(0, 5);
    // La última pose se mantiene mientras sigue el diálogo.
    expect(poseGesto('recelo', 9)).toEqual(final);
  });

  it('cariño: se arrima más que al olfatear y sigue frotándose (no se queda quieta)', () => {
    const a = poseGesto('carino', 3);
    const b = poseGesto('carino', 3.5);
    expect(a.lado).toBeLessThan(poseGesto('recelo', 0.9).lado);
    expect(a.aparta).not.toBeCloseTo(b.aparta, 2);
    expect(Math.max(...[0.7, 0.75, 0.8, 0.9].map((t) => poseGesto('carino', t).salto))).toBeGreaterThan(0.1);
  });

  it('aparece de 0 a 1 con un rebote que se pasa un poco', () => {
    expect(escalaAparicion(0)).toBeCloseTo(0, 5);
    expect(Math.max(...[0.25, 0.3, 0.35].map(escalaAparicion))).toBeGreaterThan(1);
    expect(escalaAparicion(0.45)).toBe(1);
    expect(escalaAparicion(Infinity)).toBe(1);
  });

  it('el guion: la cría recela al elegirla (antes de que la doctora lo note) y se acurruca con el anciano', () => {
    const elegir = GUION_ISLA1['estatua-roca']![0]!.dialogo.tras!;
    const recela = elegir.findIndex((l) => l.gesto === 'recelo');
    expect(recela).toBeGreaterThan(0);
    expect(elegir[recela + 1]!.texto).toMatch(/no se fía/);
    const consejos = GUION_ISLA1.anciano!.filter((v) => v.dialogo.efecto?.condicion === 'anciano');
    expect(consejos.length).toBeGreaterThanOrEqual(5);
    for (const v of consejos) expect(v.dialogo.lineas.at(-1)!.gesto).toBe('carino');
  });
});

// Al aparecer (barco, cargar, una puerta) iba detrás o al lado sin mirar si era agua: pescando junto
// al mar se quedaba en él (autor, 2026-12-10). Ahora, el primer sitio que se pisa.
describe('dónde aparece la compañera', () => {
  const m = construirMundo(ISLAS[1].def);
  const capital = m.zonas.get('capital')!;
  // La orilla de Arrecife: en (25,16) se pisa; al este, (26,16), es mar.
  const x = capital.origen.x + 25;
  const y = capital.origen.y + 16;

  it('la orilla de la prueba es la que dice', () => {
    expect(transitable(m, x, y)).toBe(true);
    expect(transitable(m, x + 1, y)).toBe(false);
  });

  it('mirando a la cámara junto al mar, al lado de tierra; mirando al mar, detrás', () => {
    const [dx] = sitioCompanera(m, x, y, 's');
    expect(dx).toBeLessThan(0);
    expect(sitioCompanera(m, x, y, 'e')).toEqual([-1, 0]);
  });

  it('mire adonde mire, nunca cae al agua si hay tierra alrededor', () => {
    for (const mira of ['n', 's', 'e', 'o'] as const) {
      const [dx, dy] = sitioCompanera(m, x, y, mira);
      expect(transitable(m, x + Math.round(dx), y + Math.round(dy)), mira).toBe(true);
    }
  });

  it('en los gestos se pone al lado que se pisa', () => {
    expect(ladoPisable(m, x, y, 1)).toBe(-1);
    expect(ladoPisable(m, x, y, -1)).toBe(-1);
  });
});
