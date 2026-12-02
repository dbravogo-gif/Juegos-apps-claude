// La regata del gimnasio de Agua (autor, 2026-12-02: «rumbo»): el barquillo avanza solo y se lleva
// con ← y →; las rocas paran en seco, las boyas y los remolinos frenan y las olas empujan. Contra un
// rival a ritmo fijo, con un margen que perdona pocos choques y menos en cada tramo.
import { describe, expect, it } from 'vitest';
import { BARCO, casillaEn, generarCanal, iniciarRegata, jugarComoPersona, jugarTramo, largo, pasoRegata, rumboExperto, rutaRival, type DefTramo } from '../src/core/regata';
import { RIVAL_TRAMO, TRAMOS_AGUA } from '../src/data/regata-agua';

const DT = 1 / 60;
const tramos = Object.values(TRAMOS_AGUA);
/** Un tramo de prueba con un canal escrito a mano y el rival parado. */
const aMano = (canal: string[]): DefTramo => ({ id: 'prueba', canal, rival: 0.0001 });
const sinRival = (d: DefTramo): DefTramo => ({ ...d, rival: 0.0001 });

describe('la regata', () => {
  it('es determinista: el mismo canal con la misma semilla, y un paso no toca el estado de entrada', () => {
    expect(generarCanal('agua-1', 70, 7, 0)).toEqual(generarCanal('agua-1', 70, 7, 0));
    expect(generarCanal('agua-1', 70, 7, 0)).not.toEqual(generarCanal('agua-2', 70, 7, 0));
    const d = tramos[0]!;
    const e = iniciarRegata(d);
    const copia = { ...e };
    pasoRegata(d, e, 1, DT);
    expect(e).toEqual(copia);
  });

  it('cada tramo tiene camino: un piloto que lee el canal gana sin chocar y con margen', () => {
    for (const d of tramos) {
      const r = jugarTramo(d, (e) => rumboExperto(d, e));
      expect(r.fin, d.id).toBe('gana');
      expect(r.choques, d.id).toBe(0);
      expect(largo(d) / d.rival - jugarTramo(sinRival(d), (e) => rumboExperto(d, e)).t, d.id).toBeGreaterThan(2.5);
    }
  });

  it('sin llevar el rumbo se pierde: el barquillo se queda clavado delante de una roca', () => {
    for (const d of tramos) {
      const r = jugarTramo(d, () => 0);
      expect(r.fin, d.id).toBe('pierde');
      expect(r.choques, d.id).toBeGreaterThan(0);
    }
  });

  // El probador (2026-12-02) jugó con teclado y simuló reflejos humanos: con el canal y los márgenes de
  // antes, el último tramo no lo ganaba casi nadie. Ahora se mide con un jugador de carne y hueso.
  it('una persona de reflejos normales gana casi siempre el primero y la mayoría de las veces los otros', () => {
    const gana = (d: DefTramo, rmin: number, rmax: number) => {
      let n = 0;
      for (let i = 0; i < 120; i++) if (jugarComoPersona(d, rmin, rmax, 1000 + i * 7).fin === 'gana') n++;
      return n / 120;
    };
    const [t1, t2, t3] = tramos;
    expect(gana(t1!, 0.15, 0.35)).toBeGreaterThan(0.9);
    expect(gana(t2!, 0.15, 0.35)).toBeGreaterThan(0.55);
    expect(gana(t3!, 0.15, 0.35)).toBeGreaterThan(0.55);
    // Quien tiene buenos reflejos gana casi siempre; y el último sigue siendo el más difícil para
    // quien va lento.
    for (const t of tramos) expect(gana(t, 0.1, 0.2), t.id).toBeGreaterThan(0.85);
    expect(gana(t3!, 0.25, 0.45)).toBeLessThan(gana(t1!, 0.25, 0.45));
  });

  it('una roca delante para en seco y cuenta un choque; de lado no se entra en ella', () => {
    const d = aMano(['...', '...', '.#.', '...', '...']);
    let e = iniciarRegata(d);
    expect(e.x).toBe(1);
    for (let i = 0; i < 60; i++) e = pasoRegata(d, e, 0, DT);
    expect(e.choques).toBe(1);
    expect(e.y).toBeLessThan(2);
    expect(e.v).toBe(BARCO.minima);
    // Un barquillo en la fila de la roca no puede meterse en ella de lado.
    const alLado = { ...iniciarRegata(d), x: 0, y: 2.5 };
    expect(pasoRegata(d, alLado, 1, 0.2).x).toBe(0);
  });

  it('una ola buena empuja por encima de la base; un remolino arrastra al centro y frena', () => {
    const ola = aMano(['...', '.^.', '...', '...']);
    let e = iniciarRegata(ola);
    while (e.y < 1.2) e = pasoRegata(ola, e, 0, DT);
    expect(e.v).toBeGreaterThan(BARCO.base + 1);
    const rem = aMano(['.....', '@@...', '@@...', '@@...', '.....', '.....']);
    let r = { ...iniciarRegata(rem), x: 0 };
    const v0 = r.v;
    while (r.y < 3) r = pasoRegata(rem, r, 0, DT);
    expect(r.x).toBeGreaterThan(0.5);
    expect(r.v).toBeLessThan(v0);
  });

  it('el rival sigue una ruta que nunca pasa por una roca', () => {
    for (const d of tramos) {
      const ruta = rutaRival(d);
      expect(ruta).toHaveLength(largo(d));
      ruta.forEach((x, fila) => expect(casillaEn(d, x, fila + 0.5), `${d.id} fila ${fila}`).not.toBe('#'));
    }
  });

  it('cada tramo tiene su aprendiz', () => {
    for (const d of tramos) expect(RIVAL_TRAMO[d.id], d.id).toMatch(/^aprendiz-agua-/);
  });
});
