// La inicial rebelde (F25): desobedece cerca de PROB_DESOBEDIENCIA (25 %) de sus turnos, nada si no
// es rebelde, y con la misma semilla pasa lo mismo.
import { describe, expect, it } from 'vitest';
import { iniciarCombate, resolverTurno, PROB_DESOBEDIENCIA, type Evento } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as D } from '../src/data/combate-prueba';

/** Un turno con la inicial atacando a una rival de su nivel: ninguna cae de un golpe y las dos actúan. */
function turno(semilla: number, rebelde: boolean): Evento[] {
  const rng = crearRng(semilla);
  const inicial = crearCriatura(D, 'inicial-agua', 5, rng);
  const rival = crearCriatura(D, 'inicial-roca', 5, rng);
  const r = iniciarCombate({ equipos: [[inicial], [rival]], formato: 1, salvaje: true, control: ['jugador', 'ia'], rng, experiencia: false, rebeldes: rebelde ? [inicial.uid] : [] }, D);
  return resolverTurno(r.estado, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 1, hueco: 0 } }] }, D).eventos;
}

describe('inicial rebelde', () => {
  it('desobedece cerca de PROB_DESOBEDIENCIA de sus turnos, a veces con otro movimiento y a veces sin hacer nada', () => {
    let no = 0;
    let otro = 0;
    const n = 3000;
    for (let i = 0; i < n; i++) {
      const d = turno(i, true).find((e) => e.tipo === 'desobedece');
      if (d) {
        no++;
        if (d.tipo === 'desobedece' && d.como === 'otro') otro++;
      }
    }
    expect(no / n).toBeGreaterThan(PROB_DESOBEDIENCIA / 100 - 0.03);
    expect(no / n).toBeLessThan(PROB_DESOBEDIENCIA / 100 + 0.03);
    expect(otro).toBeGreaterThan(no * 0.35);
    expect(otro).toBeLessThan(no * 0.65);
  });

  // Barrera (R6, 2026-12-10): el probador y luego el autor vieron combates casi enteros sin hacer
  // caso. Se mide en combates completos, turno a turno, como en el juego: la media y las rachas.
  it('en combates enteros ronda la media y casi ninguno se pasa la mayoría de turnos sin hacer caso', () => {
    let turnos = 0;
    let no = 0;
    let malos = 0;
    let combates = 0;
    for (let b = 0; b < 400; b++) {
      const rng = crearRng(`combate-salvaje-${b * 7}`);
      const inicial = crearCriatura(D, 'inicial-agua', 7, rng);
      const rival = crearCriatura(D, 'inicial-roca', 9, rng);
      let r = iniciarCombate({ equipos: [[inicial], [rival]], formato: 1, salvaje: true, control: ['jugador', 'ia'], rng, experiencia: false, rebeldes: [inicial.uid] }, D);
      let t = 0;
      let n = 0;
      for (let k = 0; k < 30 && !r.estado.fin && !r.estado.pendientes.length; k++) {
        r = resolverTurno(r.estado, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 1, hueco: 0 } }] }, D);
        const propio = (e: Evento) => (e.tipo === 'usa' || e.tipo === 'desobedece') && e.ref.lado === 0;
        if (!r.eventos.some(propio)) continue;
        t++;
        if (r.eventos.some((e) => e.tipo === 'desobedece')) n++;
      }
      turnos += t;
      no += n;
      if (t >= 3) {
        combates++;
        if (n / t > 0.6) malos++;
      }
    }
    expect(Math.abs(no / turnos - PROB_DESOBEDIENCIA / 100)).toBeLessThan(0.04);
    expect(malos / combates).toBeLessThan(0.08);
  });

  it('si no es rebelde (tras el anciano), obedece siempre', () => {
    for (let i = 0; i < 500; i++) expect(turno(i, false).some((e) => e.tipo === 'desobedece')).toBe(false);
  });

  it('con la misma semilla pasa lo mismo', () => {
    for (let i = 0; i < 50; i++) expect(turno(i, true)).toEqual(turno(i, true));
  });
});
