// La cólera y la ceguera (PLAN-ATAQUES.md, reglas de Leyendas de Iberia): la cólera dura hasta que
// se cura y el 20 % de las veces usa otro ataque; la ceguera dura de 2 a 5 turnos (contando el que
// la cura), falla un 30 % más y se quita al cambiar de criatura o con el colirio.
import { describe, expect, it } from 'vitest';
import { FALLO_CEGADO, PROB_ARREBATO, iniciarCombate, objetoUtilEnCombate, resolverTurno, type EstadoCombate } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { describirMovimiento } from '../src/core/describir';
import { objetoUtil } from '../src/core/criatura';
import type { DatosJuego, Movimiento } from '../src/core/modelo';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as BASE } from '../src/data/combate-prueba';

// Ataques de prueba: uno que siempre ciega, otro que siempre enfurece y dos golpes seguros.
const CEGADOR: Movimiento = { id: 'cegador', nombre: 'Cegador', tipo: 'tierra', categoria: 'estado', poder: 0, precision: null, pp: 40, efectos: [{ tipo: 'cegar', prob: 100 }] };
const ENFURECER: Movimiento = { id: 'enfurecer', nombre: 'Enfurecer', tipo: 'oscuridad', categoria: 'estado', poder: 0, precision: null, pp: 40, efectos: [{ tipo: 'estado', estado: 'colera', prob: 100 }] };
const TOQUE: Movimiento = { id: 'toque', nombre: 'Toque', tipo: 'comun', categoria: 'fisico', poder: 1, precision: 100, pp: 99 };
const ROCE: Movimiento = { id: 'roce', nombre: 'Roce', tipo: 'comun', categoria: 'fisico', poder: 1, precision: 100, pp: 99 };
const D: DatosJuego = { ...BASE, movimientos: { ...BASE.movimientos, cegador: CEGADOR, enfurecer: ENFURECER, toque: TOQUE, roce: ROCE } };

/** Un uno contra uno con dos criaturas muy duras (el combate no acaba) y sus ataques puestos a mano. */
function combate(semilla: number, tuyos: string[], suyos: string[], banquillo = false): EstadoCombate {
  const rng = crearRng(semilla);
  const una = (ids: string[]) => ({ ...crearCriatura(D, 'c043-2', 60, rng), movimientos: ids.map((id) => ({ id, pp: D.movimientos[id]!.pp })) });
  const equipo0 = banquillo ? [una(tuyos), una(tuyos)] : [una(tuyos)];
  return iniciarCombate({ equipos: [equipo0, [una(suyos)]], formato: 1, salvaje: true, control: ['jugador', 'jugador'], rng: crearRng(semilla + 1), experiencia: false }, D).estado;
}
const usar = (indice: number) => ({ tipo: 'movimiento' as const, indice, objetivo: { lado: 1 as const, hueco: 0 } });
const usarRival = (indice: number) => ({ tipo: 'movimiento' as const, indice, objetivo: { lado: 0 as const, hueco: 0 } });

describe('la ceguera', () => {
  it('cegar deja a la rival cegada de 2 a 5 turnos, y no se acumula', () => {
    for (let s = 1; s <= 20; s++) {
      const r = resolverTurno(combate(s, ['cegador'], ['toque']), { 0: [usar(0)], 1: [usarRival(0)] }, D);
      const t = r.estado.lados[1].volatil[0]!.ceguera ?? 0;
      expect(r.eventos.some((x) => x.tipo === 'cegado')).toBe(true);
      // Ya ha gastado uno si ha actuado después; quedan entre 1 y 5.
      expect(t).toBeGreaterThanOrEqual(1);
      expect(t).toBeLessThanOrEqual(5);
    }
  });

  it('cegada falla en torno a un 30 % más, aunque su ataque no falle nunca', () => {
    let fallos = 0;
    let intentos = 0;
    for (let s = 1; s <= 300; s++) {
      const e = combate(s, ['toque'], ['toque']);
      e.lados[0].volatil[0]!.ceguera = 3;
      const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
      intentos++;
      if (r.eventos.some((x) => x.tipo === 'fallaCiego' && x.ref.lado === 0)) fallos++;
    }
    expect(fallos / intentos).toBeGreaterThan((FALLO_CEGADO - 10) / 100);
    expect(fallos / intentos).toBeLessThan((FALLO_CEGADO + 10) / 100);
  });

  it('se cuenta cada vez que actúa y, al acabarse, vuelve a ver', () => {
    let e = combate(5, ['toque'], ['toque']);
    e.lados[0].volatil[0]!.ceguera = 2;
    e = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D).estado;
    expect(e.lados[0].volatil[0]!.ceguera).toBe(1);
    const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    expect(r.estado.lados[0].volatil[0]!.ceguera).toBe(0);
    expect(r.eventos.some((x) => x.tipo === 'recuperaVista')).toBe(true);
    // Ese último turno ya ve: no falla por la ceguera.
    expect(r.eventos.some((x) => x.tipo === 'fallaCiego')).toBe(false);
  });

  it('se quita al cambiar de criatura, y el colirio la cura en combate (fuera no sirve)', () => {
    const e = combate(7, ['toque'], ['toque'], true);
    e.lados[0].volatil[0]!.ceguera = 4;
    const cambio = resolverTurno(e, { 0: [{ tipo: 'cambio', indice: 1 }], 1: [usarRival(0)] }, D);
    expect(cambio.estado.lados[0].volatil[0]!.ceguera ?? 0).toBe(0);
    const e2 = combate(8, ['toque'], ['toque']);
    expect(objetoUtilEnCombate(e2, 0, 0, 'colirio', D)).toBe(false);
    e2.lados[0].volatil[0]!.ceguera = 4;
    expect(objetoUtilEnCombate(e2, 0, 0, 'colirio', D)).toBe(true);
    expect(objetoUtil(e2.lados[0].equipo[0]!, 'colirio', D)).toBe(false);
    const r = resolverTurno(e2, { 0: [{ tipo: 'objeto', objeto: 'colirio', objetivo: 0 }], 1: [usarRival(0)] }, D);
    expect(r.estado.lados[0].volatil[0]!.ceguera).toBe(0);
    expect(r.eventos.some((x) => x.tipo === 'recuperaVista')).toBe(true);
  });
});

describe('la cólera', () => {
  it('enfurecer la pone en cólera, que dura hasta que se cura con la tila', () => {
    const r = resolverTurno(combate(3, ['enfurecer'], ['toque', 'roce']), { 0: [usar(0)], 1: [usarRival(0)] }, D);
    const rival = r.estado.lados[1].equipo[0]!;
    expect(rival.estado?.tipo).toBe('colera');
    expect(objetoUtil(rival, 'tila', D)).toBe(true);
  });

  it('en cólera, en torno al 20 % de las veces usa otro de sus ataques', () => {
    let arrebatos = 0;
    let turnos = 0;
    for (let s = 1; s <= 400; s++) {
      const e = combate(s, ['toque'], ['toque', 'roce']);
      e.lados[1].equipo[0]!.estado = { tipo: 'colera' };
      const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
      turnos++;
      if (r.eventos.some((x) => x.tipo === 'arrebato')) {
        arrebatos++;
        // Y el que usa es el otro.
        expect(r.eventos.some((x) => x.tipo === 'usa' && x.ref.lado === 1 && x.movimiento === 'roce')).toBe(true);
      }
    }
    expect(arrebatos / turnos).toBeGreaterThan((PROB_ARREBATO - 8) / 100);
    expect(arrebatos / turnos).toBeLessThan((PROB_ARREBATO + 8) / 100);
  });

  it('se describen en la ficha del ataque', () => {
    expect(describirMovimiento(CEGADOR).efecto).toMatch(/cegar/);
    expect(describirMovimiento(ENFURECER).efecto).toMatch(/enfurecer/);
  });
});
