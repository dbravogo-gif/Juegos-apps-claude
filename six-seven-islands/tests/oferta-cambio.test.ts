// Cambiar tras caer la criatura del rival (autor, 2026-12-13): como en el género, se puede cambiar la
// tuya sin gastar turno, pero solo se dice el tipo de la que sale, no cuál es. Solo en uno contra uno
// contra la IA y solo si se pide (`ofrecerCambio`); el simulador y los demás combates no cambian.
import { describe, expect, it } from 'vitest';
import { crearCriatura } from '../src/core/criatura';
import { iniciarCombate, resolverTurno, responderOferta, type EstadoCombate } from '../src/core/combate';
import type { Criatura } from '../src/core/modelo';
import { crearRng } from '../src/core/rng';
import { DATOS_PRUEBA as D } from './utiles/datos-prueba';

let n = 0;
const cr = (especie: string, nivel: number): Criatura => crearCriatura(D, especie, nivel, crearRng(`of-${n++}`), { valia: 8, temperamento: 'equilibrado' });
/** Una rival débil y dormida (no actúa): al golpearla, cae. */
const rival = (especie = 'rama'): Criatura => ({ ...cr(especie, 3), vida: 1, estado: { tipo: 'dormido', turnos: 5 } });
const golpe = { 0: [{ tipo: 'movimiento' as const, indice: 0, objetivo: { lado: 1 as const, hueco: 0 } }] };

function empezar(mias: Criatura[], suyas: Criatura[], ofrecer = true): EstadoCombate {
  return iniciarCombate(
    { equipos: [mias, suyas], formato: 1, salvaje: false, control: ['jugador', 'ia'], rng: crearRng(67), experiencia: true, ...(ofrecer ? { ofrecerCambio: true } : {}) },
    D,
  ).estado;
}

describe('la oferta de cambio tras caer una del rival', () => {
  it('sin pedirla, la siguiente del rival sale al momento (como siempre)', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), cr('rama', 5)], false), golpe, D);
    expect(r.estado.oferta).toBeUndefined();
    expect(r.eventos.some((x) => x.tipo === 'entrada' && x.ref.lado === 1)).toBe(true);
  });

  it('al caer, se ofrece: el evento dice solo el tipo y la del rival aún no sale', () => {
    const siguiente = cr('planta1', 5);
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), siguiente]), golpe, D);
    const oferta = r.eventos.find((x) => x.tipo === 'ofreceCambio');
    expect(oferta).toEqual({ tipo: 'ofreceCambio', tipoRival: D.especies[siguiente.especie].tipos[0] });
    expect(JSON.stringify(oferta)).not.toContain(siguiente.especie);
    expect(r.eventos.some((x) => x.tipo === 'entrada' && x.ref.lado === 1)).toBe(false);
    expect(r.estado.oferta).toMatchObject({ ref: { lado: 1, hueco: 0 }, indice: 1 });
    expect(r.estado.fin).toBeNull();
  });

  it('hasta responder, no se puede jugar otro turno', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), cr('rama', 5)]), golpe, D);
    expect(() => resolverTurno(r.estado, golpe, D)).toThrow(/oferta/);
  });

  it('seguir con la tuya: sale la del rival y nada más', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), cr('rama', 5)]), golpe, D);
    const s = responderOferta(r.estado, null, D);
    expect(s.estado.oferta).toBeUndefined();
    expect(s.eventos.map((x) => x.tipo)).toEqual(['entrada']);
    expect(s.estado.lados[0].activos).toEqual(r.estado.lados[0].activos);
    expect(s.estado.lados[1].activos).toEqual([1]);
    // Y el combate sigue: un turno más se puede resolver.
    expect(() => resolverTurno(s.estado, golpe, D)).not.toThrow();
  });

  it('cambiar: sale la tuya (sin gastar turno ni recibir golpe) y después la del rival', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), cr('rama', 5)]), golpe, D);
    const turno = r.estado.turno;
    const s = responderOferta(r.estado, 1, D);
    expect(s.eventos.map((x) => x.tipo)).toEqual(['retirada', 'entrada', 'entrada']);
    expect(s.estado.lados[0].activos).toEqual([1]);
    expect(s.estado.lados[1].activos).toEqual([1]);
    expect(s.estado.turno).toBe(turno);
    expect(s.estado.lados[0].equipo.map((c) => c.vida)).toEqual(r.estado.lados[0].equipo.map((c) => c.vida));
  });

  it('no se puede cambiar a la que ya está ni a una caída', () => {
    const caida = { ...cr('planta1', 30), vida: 0 };
    const r = resolverTurno(empezar([cr('agua1', 30), caida, cr('rama', 30)], [rival(), cr('rama', 5)]), golpe, D);
    expect(() => responderOferta(r.estado, 0, D)).toThrow();
    expect(() => responderOferta(r.estado, 1, D)).toThrow();
    expect(() => responderOferta(r.estado, 2, D)).not.toThrow();
  });

  it('sin suplente tuyo, no hay oferta: nada que cambiar', () => {
    const r = resolverTurno(empezar([cr('agua1', 30)], [rival(), cr('rama', 5)]), golpe, D);
    expect(r.estado.oferta).toBeUndefined();
    expect(r.eventos.some((x) => x.tipo === 'entrada' && x.ref.lado === 1)).toBe(true);
  });

  it('si cae la última del rival, no hay oferta: gana', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival()]), golpe, D);
    expect(r.estado.oferta).toBeUndefined();
    expect(r.estado.fin).toBe('victoria');
  });

  it('el estado con la oferta sobrevive a JSON y da el mismo resultado', () => {
    const r = resolverTurno(empezar([cr('agua1', 30), cr('planta1', 30)], [rival(), cr('rama', 5)]), golpe, D);
    const copia = JSON.parse(JSON.stringify(r.estado)) as EstadoCombate;
    expect(JSON.stringify(responderOferta(copia, 1, D).estado)).toBe(JSON.stringify(responderOferta(r.estado, 1, D).estado));
  });
});
