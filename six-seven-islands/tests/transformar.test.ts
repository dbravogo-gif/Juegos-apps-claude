// La línea que se transforma (autor, 2026-11-30): avión ↔ robot en la 2.ª y la 3.ª forma. En
// combate no gasta el turno, pero solo una vez cada 3 turnos; conserva el porcentaje de vida, los
// ataques y el estado; al evolucionar sigue en la forma en la que está.
import { describe, expect, it } from 'vitest';
import { ESPERA_TRANSFORMACION, esperaTransformacion, iniciarCombate, resolverTurno, transformarCriatura, type EstadoCombate } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { vidaMaxima } from '../src/core/estadisticas';
import { crearRng } from '../src/core/rng';
import { evolucionar } from '../src/core/progreso';
import { DATOS_COMBATE_PRUEBA as D } from '../src/data/combate-prueba';
import { ESPECIES_TRANSFORMABLES } from '../src/data/transformables';

const REF = { lado: 0 as const, hueco: 0 };

function combate(): EstadoCombate {
  const rng = crearRng(30);
  const avion = crearCriatura(D, 'cx1-2', 25, rng);
  // Una rival que aguanta y no pega (solo un ataque de estado): el combate no se acaba en las
  // primeras rondas, aprenda lo que aprenda (PLAN-ATAQUES, paso 4).
  const rival = { ...crearCriatura(D, 'c043-2', 40, rng), movimientos: [{ id: 'mirada-fija', pp: 30 }] };
  return iniciarCombate({ equipos: [[avion], [rival]], formato: 1, salvaje: true, control: ['jugador', 'jugador'], rng: crearRng(7), experiencia: false }, D).estado;
}

/** Una ronda: el lado 0 usa su primer ataque (transformándose antes si se pide); el 1, el suyo. */
function ronda(e: EstadoCombate, transformar = false) {
  return resolverTurno(e, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 1, hueco: 0 }, transformar }], 1: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 0, hueco: 0 } }] }, D);
}

describe('transformarse', () => {
  it('cada forma apunta a la otra, con sus modelos, y solo la 2.ª y la 3.ª se transforman', () => {
    for (const e of ESPECIES_TRANSFORMABLES) {
      if (!e.formaAlterna) continue;
      expect(D.especies[e.formaAlterna]?.formaAlterna, e.id).toBe(e.id);
      const suma = (id: string) => Object.values(D.especies[id]!.base).reduce((a, b) => a + b, 0);
      expect(suma(e.id), `${e.id}: las dos formas suman lo mismo`).toBe(suma(e.formaAlterna));
    }
    expect(D.especies['cx1-1']?.formaAlterna).toBeUndefined();
  });

  it('fuera de combate conserva el porcentaje de vida, los ataques y el estado', () => {
    const c = { ...crearCriatura(D, 'cx1-2', 30, crearRng(1)), estado: { tipo: 'paralizado' as const } };
    c.vida = Math.round(vidaMaxima(c, D) / 2);
    const r = transformarCriatura(c, D);
    expect(r.especie).toBe('cx1-2r');
    expect(r.vida / vidaMaxima(r, D)).toBeCloseTo(0.5, 1);
    expect(r.movimientos).toEqual(c.movimientos);
    expect(r.estado).toEqual(c.estado);
    expect(transformarCriatura(r, D).especie).toBe('cx1-2');
  });

  it('en combate no gasta el turno: se transforma al empezar y ataca en el mismo turno', () => {
    const r = ronda(combate(), true);
    const i = r.eventos.findIndex((x) => x.tipo === 'transforma');
    const usa = r.eventos.findIndex((x) => x.tipo === 'usa' && x.ref.lado === 0);
    expect(i).toBeGreaterThanOrEqual(0);
    expect(usa).toBeGreaterThan(i);
    expect(r.estado.lados[0].equipo[0]!.especie).toBe('cx1-2r');
  });

  it('solo una vez cada 3 turnos', () => {
    let e = ronda(combate(), true).estado;
    expect(esperaTransformacion(e, REF, D)).toBe(ESPERA_TRANSFORMACION - 1);
    // En los dos turnos siguientes, aunque lo pida, no se transforma.
    for (let i = 0; i < ESPERA_TRANSFORMACION - 1; i++) {
      const r = ronda(e, true);
      expect(r.eventos.some((x) => x.tipo === 'transforma'), `turno ${i + 2}`).toBe(false);
      e = r.estado;
    }
    expect(esperaTransformacion(e, REF, D)).toBe(0);
    const r = ronda(e, true);
    expect(r.eventos.some((x) => x.tipo === 'transforma')).toBe(true);
    expect(r.estado.lados[0].equipo[0]!.especie).toBe('cx1-2');
  });

  it('el avión es más rápido que el robot, y la que no tiene forma alterna no puede', () => {
    const avion = crearCriatura(D, 'cx1-3', 50, crearRng(2));
    const robot = transformarCriatura(avion, D);
    expect(D.especies[avion.especie]!.base.celeridad).toBeGreaterThan(D.especies[robot.especie]!.base.celeridad);
    expect(D.especies[robot.especie]!.base.escudo).toBeGreaterThan(D.especies[avion.especie]!.base.escudo);
    const e = combate();
    expect(esperaTransformacion(e, { lado: 1, hueco: 0 }, D)).toBeNull();
  });

  it('al evolucionar sigue en su forma: el robot, a robot; el avión, a avión', () => {
    const robot = crearCriatura(D, 'cx1-2r', 36, crearRng(3));
    expect(evolucionar(robot, 'cx1-3r', D).especie).toBe('cx1-3r');
    const avion = crearCriatura(D, 'cx1-2', 36, crearRng(3));
    expect(evolucionar(avion, 'cx1-3', D).especie).toBe('cx1-3');
  });
});

describe('estadísticas de la línea (autor, 2026-12-08)', () => {
  const suma = (id: string) => Object.values(ESPECIES_TRANSFORMABLES.find((e) => e.id === id)!.base).reduce((a, b) => a + b, 0);
  it('suma 300, 420 y 540, igual en avión y en robot', () => {
    expect([suma('cx1-1'), suma('cx1-2'), suma('cx1-2r'), suma('cx1-3'), suma('cx1-3r')]).toEqual([300, 420, 420, 540, 540]);
  });
  it('más magia que fuerza en todas las formas: atacante especial', () => {
    for (const e of ESPECIES_TRANSFORMABLES) expect(e.base.magia, e.id).toBeGreaterThan(e.base.fuerza);
  });
});
