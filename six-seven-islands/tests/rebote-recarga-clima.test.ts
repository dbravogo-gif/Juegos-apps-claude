// El rebote, la recarga y los climas (PLAN-ATAQUES.md, paso 3; autor, 2026-11-30): el rebote quita a
// quien ataca una parte del daño que hace; la recarga le hace perder el turno siguiente si acierta;
// los climas duran 5 turnos y tapan el del campo del gimnasio mientras duran.
import { describe, expect, it } from 'vitest';
import {
  EMPUJON,
  ESCUDO_ARENA,
  TURNOS_CLIMA,
  climaActual,
  debeRecargar,
  iniciarCombate,
  multEntorno,
  resolverTurno,
  type Campo,
  type EstadoCombate,
  type Evento,
} from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { describirMovimiento } from '../src/core/describir';
import type { Clima, DatosJuego, Movimiento } from '../src/core/modelo';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as BASE } from '../src/data/combate-prueba';

const golpe = (id: string, tipo: string, poder: number, efectos: Movimiento['efectos'] = []): Movimiento => ({ id, nombre: id, tipo, categoria: 'fisico', poder, precision: null, pp: 40, efectos });
const climaMov = (clima: Clima): Movimiento => ({ id: `mov-${clima}`, nombre: clima, tipo: 'comun', categoria: 'estado', poder: 0, precision: null, pp: 20, efectos: [{ tipo: 'clima', clima }] });
const MOVS: Movimiento[] = [
  golpe('rebote', 'comun', 120, [{ tipo: 'rebote', fraccion: 1 / 3 }]),
  { ...golpe('rebote-todos', 'comun', 120, [{ tipo: 'rebote', fraccion: 1 / 3 }]), objetivo: 'rivales', prioridad: 3 },
  golpe('recarga', 'comun', 150, [{ tipo: 'recarga' }]),
  golpe('toque', 'comun', 1),
  golpe('medio', 'comun', 30),
  golpe('chorro', 'agua', 40),
  golpe('brasa', 'infernal', 40),
  golpe('pedrada', 'roca', 40),
  { id: 'escudo', nombre: 'Escudo', tipo: 'comun', categoria: 'estado', poder: 0, precision: null, pp: 10, prioridad: 4, efectos: [{ tipo: 'proteger' }] },
  ...(['lluvia', 'sol', 'arena', 'granizo', 'desprendimiento'] as const).map(climaMov),
];
const D: DatosJuego = { ...BASE, movimientos: { ...BASE.movimientos, ...Object.fromEntries(MOVS.map((m) => [m.id, m])) } };

/** Una especie de ese tipo: de un solo tipo si la hay; si no, de dos, uno de ellos ese. */
function deTipo(t: string): string {
  const todas = Object.values(D.especies);
  const e = todas.find((x) => x.tipos.length === 1 && x.tipos[0] === t) ?? todas.find((x) => (x.tipos as readonly string[]).includes(t));
  if (!e) throw new Error(`No hay especie de tipo ${t}`);
  return e.id;
}

/** Un uno contra uno a nivel 60 (el combate no acaba enseguida), con los ataques puestos a mano. */
function combate(op: { tuyos: string[]; suyos: string[]; tuya?: string; suya?: string; campo?: Campo; ia?: boolean; semilla?: number }): EstadoCombate {
  const rng = crearRng(op.semilla ?? 7);
  const una = (especie: string, ids: string[]) => ({ ...crearCriatura(D, especie, 60, rng), movimientos: ids.map((id) => ({ id, pp: D.movimientos[id]!.pp })) });
  return iniciarCombate(
    {
      equipos: [[una(op.tuya ?? 'c043-2', op.tuyos)], [una(op.suya ?? 'c043-2', op.suyos)]],
      formato: 1,
      salvaje: false,
      control: ['jugador', op.ia ? 'ia' : 'jugador'],
      rng: crearRng((op.semilla ?? 7) + 1),
      experiencia: false,
      ...(op.campo ? { campo: op.campo } : {}),
    },
    D,
  ).estado;
}
const usar = (indice: number) => ({ tipo: 'movimiento' as const, indice, objetivo: { lado: 1 as const, hueco: 0 } });
const usarRival = (indice: number) => ({ tipo: 'movimiento' as const, indice, objetivo: { lado: 0 as const, hueco: 0 } });
const danios = (ev: Evento[], causa: string, lado?: 0 | 1) => ev.filter((x): x is Extract<Evento, { tipo: 'danio' }> => x.tipo === 'danio' && x.causa === causa && (lado === undefined || x.ref.lado === lado));

describe('el rebote', () => {
  it('quien ataca pierde un tercio del daño que hace', () => {
    for (let s = 1; s <= 10; s++) {
      const r = resolverTurno(combate({ tuyos: ['rebote'], suyos: ['toque'], semilla: s }), { 0: [usar(0)], 1: [usarRival(0)] }, D);
      const hecho = danios(r.eventos, 'golpe', 1)[0]!;
      const rebote = danios(r.eventos, 'retroceso', 0);
      expect(rebote).toHaveLength(1);
      expect(rebote[0]!.cantidad).toBe(Math.max(1, Math.floor(hecho.cantidad / 3)));
    }
  });

  it('a varios rivales, si el rebote la debilita, ya no pega al siguiente', () => {
    const rng = crearRng(11);
    const una = (ids: string[]) => ({ ...crearCriatura(D, 'c043-2', 60, rng), movimientos: ids.map((id) => ({ id, pp: 40 })) });
    const fuerte = una(['toque']);
    const debil = { ...una(['rebote-todos']), vida: 1 };
    const e = iniciarCombate({ equipos: [[debil, una(['toque'])], [fuerte, una(['toque'])]], formato: 2, salvaje: false, control: ['jugador', 'jugador'], rng: crearRng(12), experiencia: false }, D).estado;
    const r = resolverTurno(e, { 0: [usar(0), usar(0)], 1: [usarRival(0), usarRival(0)] }, D);
    const i = r.eventos.findIndex((x) => x.tipo === 'usa' && x.movimiento === 'rebote-todos');
    // Lo que pasa con ese ataque, hasta que actúa la siguiente.
    const fin = r.eventos.findIndex((x, j) => j > i && x.tipo === 'usa');
    const tras = r.eventos.slice(i + 1, fin < 0 ? undefined : fin);
    expect(tras.some((x) => x.tipo === 'debilitado' && x.ref.lado === 0)).toBe(true);
    expect(tras.filter((x) => x.tipo === 'danio' && x.causa === 'golpe' && x.ref.lado === 1)).toHaveLength(1);
  });

  it('el Empujón (sin PP) sigue devolviendo un cuarto, ahora como un rebote más', () => {
    expect(EMPUJON.efectos).toEqual([{ tipo: 'rebote', fraccion: 1 / 4 }]);
    const e = combate({ tuyos: ['toque'], suyos: ['toque'] });
    e.lados[0].equipo[0]!.movimientos[0]!.pp = 0;
    const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    const hecho = danios(r.eventos, 'golpe', 1)[0]!;
    expect(danios(r.eventos, 'retroceso', 0)[0]!.cantidad).toBe(Math.max(1, Math.floor(hecho.cantidad / 4)));
  });
});

describe('la recarga', () => {
  it('si acierta, pierde el turno siguiente sin elegir nada, y al otro vuelve a actuar', () => {
    let e = combate({ tuyos: ['recarga', 'toque'], suyos: ['toque'] });
    e = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D).estado;
    expect(debeRecargar(e, { lado: 0, hueco: 0 })).toBe(true);
    // Sin decisión para ella: no hace falta.
    const r = resolverTurno(e, { 0: [null], 1: [usarRival(0)] }, D);
    expect(r.eventos.some((x) => x.tipo === 'noSeMueve' && x.ref.lado === 0 && x.motivo === 'recarga')).toBe(true);
    expect(r.eventos.some((x) => x.tipo === 'usa' && x.ref.lado === 0)).toBe(false);
    expect(debeRecargar(r.estado, { lado: 0, hueco: 0 })).toBe(false);
    const r3 = resolverTurno(r.estado, { 0: [usar(1)], 1: [usarRival(0)] }, D);
    expect(r3.eventos.some((x) => x.tipo === 'usa' && x.ref.lado === 0 && x.movimiento === 'toque')).toBe(true);
  });

  it('lo que se elija en el turno de recuperarse no cuenta, y no gasta PP', () => {
    let e = combate({ tuyos: ['recarga', 'toque'], suyos: ['toque'] });
    e = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D).estado;
    const pp = e.lados[0].equipo[0]!.movimientos.map((m) => m.pp);
    const r = resolverTurno(e, { 0: [usar(1)], 1: [usarRival(0)] }, D);
    expect(r.estado.lados[0].equipo[0]!.movimientos.map((m) => m.pp)).toEqual(pp);
  });

  it('si no alcanza (el rival se protege), no hay que recuperarse', () => {
    const e = combate({ tuyos: ['recarga'], suyos: ['escudo'] });
    const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    expect(r.eventos.some((x) => x.tipo === 'protegido')).toBe(true);
    expect(debeRecargar(r.estado, { lado: 0, hueco: 0 })).toBe(false);
  });
});

describe('los climas', () => {
  it(`un ataque de clima lo pone ${TURNOS_CLIMA} turnos, contando el suyo; repetido mientras dura, falla`, () => {
    let e = combate({ tuyos: ['mov-lluvia', 'toque'], suyos: ['toque'] });
    let r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    expect(r.eventos.some((x) => x.tipo === 'clima' && x.clima === 'lluvia')).toBe(true);
    expect(climaActual(r.estado)).toBe('lluvia');
    e = r.estado;
    r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    expect(r.eventos.some((x) => x.tipo === 'falla' && x.ref.lado === 0)).toBe(true);
    e = r.estado;
    for (let t = 3; t <= TURNOS_CLIMA; t++) {
      r = resolverTurno(e, { 0: [usar(1)], 1: [usarRival(0)] }, D);
      e = r.estado;
    }
    expect(r.eventos.some((x) => x.tipo === 'climaAcaba' && x.clima === 'lluvia')).toBe(true);
    expect(climaActual(e)).toBeUndefined();
  });

  it('tapa el clima del campo mientras dura y, al acabar, vuelve el del campo', () => {
    let e = combate({ tuyos: ['mov-sol', 'toque'], suyos: ['toque'], campo: { clima: 'desprendimiento' } });
    expect(climaActual(e)).toBe('desprendimiento');
    let r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
    expect(climaActual(r.estado)).toBe('sol');
    e = r.estado;
    for (let t = 2; t <= TURNOS_CLIMA; t++) {
      r = resolverTurno(e, { 0: [usar(1)], 1: [usarRival(0)] }, D);
      e = r.estado;
    }
    const acaba = r.eventos.find((x): x is Extract<Evento, { tipo: 'climaAcaba' }> => x.tipo === 'climaAcaba');
    expect(acaba?.vuelve).toBe('desprendimiento');
    expect(climaActual(e)).toBe('desprendimiento');
  });

  it('la lluvia sube el Agua y baja el Infernal; el sol, al revés; el desprendimiento sube la Roca', () => {
    const e = combate({ tuyos: ['toque'], suyos: ['toque'] });
    const obj = { lado: 1 as const, hueco: 0 };
    const m = (clima: Clima, mov: string) => multEntorno({ ...e, clima: { tipo: clima, turnos: 3 } }, obj, D.movimientos[mov]!, D);
    expect([m('lluvia', 'chorro'), m('lluvia', 'brasa'), m('lluvia', 'toque')]).toEqual([1.5, 0.5, 1]);
    expect([m('sol', 'chorro'), m('sol', 'brasa')]).toEqual([0.5, 1.5]);
    expect(m('desprendimiento', 'pedrada')).toBe(1.3);
  });

  it('con lluvia, un golpe de Agua quita más que sin ella (mismo combate, misma semilla)', () => {
    const quita = (clima?: Clima) => {
      const e = combate({ tuyos: ['chorro'], suyos: ['toque'], semilla: 3 });
      if (clima) e.clima = { tipo: clima, turnos: 5 };
      return danios(resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D).eventos, 'golpe', 1)[0]!.cantidad;
    };
    expect(quita('lluvia')).toBeGreaterThan(quita());
    expect(quita('sol')).toBeLessThan(quita());
  });

  it('en la arena, el Escudo de los de Tierra aguanta más los golpes físicos', () => {
    const e = combate({ tuyos: ['toque'], suyos: ['toque'], suya: deTipo('tierra') });
    const enArena = { ...e, clima: { tipo: 'arena' as const, turnos: 3 } };
    expect(multEntorno(enArena, { lado: 1, hueco: 0 }, D.movimientos['toque']!, D)).toBeCloseTo(1 / ESCUDO_ARENA);
    expect(multEntorno(enArena, { lado: 0, hueco: 0 }, D.movimientos['toque']!, D)).toBe(1);
  });

  // Quién sufre cada clima al final del turno: 1/16 de su Vida máxima.
  const CASOS: [Clima, string, string][] = [
    ['arena', 'agua', 'tierra'],
    ['granizo', 'agua', 'hielo'],
    ['desprendimiento', 'agua', 'roca'],
  ];
  for (const [clima, sufre, aguanta] of CASOS) {
    it(`${clima}: daña 1/16 a ${sufre} y no a ${aguanta}`, () => {
      const e = combate({ tuyos: ['toque'], suyos: ['toque'], tuya: deTipo(sufre), suya: deTipo(aguanta) });
      e.clima = { tipo: clima, turnos: 5 };
      const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
      const d = danios(r.eventos, clima);
      expect(d.map((x) => x.ref.lado)).toEqual([0]);
      expect(d[0]!.cantidad).toBe(Math.floor(d[0]!.vidaMax / 16));
    });
  }

  it('la lluvia y el sol no dañan a nadie', () => {
    for (const clima of ['lluvia', 'sol'] as const) {
      const e = combate({ tuyos: ['toque'], suyos: ['toque'] });
      e.clima = { tipo: clima, turnos: 5 };
      const r = resolverTurno(e, { 0: [usar(0)], 1: [usarRival(0)] }, D);
      expect(r.eventos.filter((x) => x.tipo === 'danio' && x.causa !== 'golpe')).toHaveLength(0);
    }
  });

  it('la IA pone la lluvia si tiene un ataque de Agua y no llueve; si ya llueve, ataca', () => {
    const conLluvia = (llueve: boolean) => {
      const e = combate({ tuyos: ['toque'], suyos: ['mov-lluvia', 'medio', 'chorro'], suya: deTipo('agua'), ia: true });
      // El Chorro, sin PP: no lo puede usar, pero la lluvia le subiría su potencia. Le queda un golpe
      // medio, que vale menos que el clima y más que nada.
      e.lados[1].equipo[0]!.movimientos[2]!.pp = 0;
      if (llueve) e.clima = { tipo: 'lluvia', turnos: 5 };
      return resolverTurno(e, { 0: [usar(0)] }, D).eventos.find((x) => x.tipo === 'usa' && x.ref.lado === 1);
    };
    expect(conLluvia(false)).toMatchObject({ movimiento: 'mov-lluvia' });
    expect(conLluvia(true)).toMatchObject({ movimiento: 'medio' });
  });
});

describe('cómo se explican', () => {
  it('rebote, recarga y clima tienen su frase', () => {
    expect(describirMovimiento(D.movimientos['rebote']!).efecto).toContain('un tercio del daño');
    expect(describirMovimiento(D.movimientos['recarga']!).efecto).toContain('pierdes el turno siguiente');
    expect(describirMovimiento(D.movimientos['mov-granizo']!).efecto).toContain('granizo 5 turnos');
  });
});
