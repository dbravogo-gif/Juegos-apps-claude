// O1 del online (ONLINE.md): dos navegadores simulados que solo se pasan sus jugadas acaban cada turno con
// el mismo estado, y si uno se desincroniza o manda algo imposible, se nota.
import { describe, expect, it } from 'vitest';
import { banquillo, type EstadoCombate, type IdLado } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { elegirAccionIA } from '../src/core/ia';
import type { Criatura } from '../src/core/modelo';
import { aplicarJugadas, Desincronizado, empezarReto, falta, huella, problemasEquipo, type Jugada } from '../src/core/reto';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as D } from '../src/data/combate-prueba';

const ESPECIES = Object.keys(D.especies).filter((id) => !D.especies[id]!.legendaria);

function equipo(semilla: number, nivel: number): Criatura[] {
  const rng = crearRng(`equipo-${semilla}`);
  return [0, 1, 2].map((i) => crearCriatura(D, ESPECIES[(semilla * 7 + i * 13) % ESPECIES.length]!, nivel, rng));
}

/** Lo que decide quien maneja ese lado, sin tocar el estado compartido (aquí, con la IA sobre una copia). */
function decidir(e: EstadoCombate, lado: IdLado): Jugada {
  const base = { turno: e.turno, lado, huella: huella(e) };
  if (falta(e, lado) === 'reemplazo') return { ...base, reemplazo: banquillo(e, lado)[0]! };
  return { ...base, acciones: [elegirAccionIA(structuredClone(e), { lado, hueco: 0 }, D)] };
}

describe('huella del estado', () => {
  it('no depende del orden de las claves y cambia con cualquier valor', () => {
    expect(huella({ a: 1, b: { c: [1, 2], d: 'x' } })).toBe(huella({ b: { d: 'x', c: [1, 2] }, a: 1 }));
    expect(huella({ a: 1, b: { c: [1, 2] } })).not.toBe(huella({ a: 1, b: { c: [2, 1] } }));
    expect(huella({ a: 1, b: undefined })).toBe(huella({ a: 1 }));
    expect(huella({ a: 0.1 })).not.toBe(huella({ a: 0.10000001 }));
  });
});

describe('reto 1 contra 1 por turnos', () => {
  it('los dos empiezan igual, sin experiencia y con las reglas del reto', () => {
    const equipos: [Criatura[], Criatura[]] = [equipo(1, 30), equipo(2, 70)];
    const a = empezarReto(equipos, 'semilla-comun', { nivel: 50 }, D).estado;
    const b = empezarReto(structuredClone(equipos), 'semilla-comun', { nivel: 50 }, D).estado;
    expect(huella(a)).toBe(huella(b));
    expect(a.experiencia).toBe(false);
    expect(a.lados.flatMap((l) => l.equipo.map((c) => c.nivel))).toEqual(Array(6).fill(50));
    expect(huella(empezarReto(equipos, 'otra', { nivel: 50 }, D).estado)).not.toBe(huella(a));
  });

  it('rechaza un equipo que no cuadra con los datos', () => {
    const malo = equipo(3, 30);
    malo[0] = { ...malo[0]!, especie: 'inventada' };
    malo[1] = { ...malo[1]!, nivel: 250 };
    expect(problemasEquipo(malo, D).length).toBe(2);
    expect(() => empezarReto([malo, equipo(4, 30)], 's', {}, D)).toThrow(/no válido/);
  });

  it('dos navegadores que solo se pasan sus jugadas llevan el mismo combate hasta el final', () => {
    let acabados = 0;
    for (let s = 1; s <= 20; s++) {
      const equipos: [Criatura[], Criatura[]] = [equipo(s, 40), equipo(s + 100, 40)];
      // Cada navegador tiene su copia; nunca se mandan el estado, solo las jugadas.
      let a = empezarReto(equipos, `reto-${s}`, {}, D).estado;
      let b = empezarReto(structuredClone(equipos), `reto-${s}`, {}, D).estado;
      for (let paso = 0; paso < 400 && !a.fin; paso++) {
        const jugadas: Jugada[] = [];
        if (falta(a, 0)) jugadas.push(decidir(a, 0)); // la decide el navegador del lado 0
        if (falta(b, 1)) jugadas.push(decidir(b, 1)); // y esta, el del lado 1
        a = aplicarJugadas(a, jugadas, D).estado;
        b = aplicarJugadas(b, structuredClone(jugadas), D).estado;
        expect(huella(a), `semilla ${s}, paso ${paso}`).toBe(huella(b));
      }
      if (a.fin) acabados++;
      expect(b.fin).toEqual(a.fin);
    }
    expect(acabados).toBe(20);
  });

  it('si un navegador se desincroniza, la huella lo descubre', () => {
    const equipos: [Criatura[], Criatura[]] = [equipo(5, 40), equipo(6, 40)];
    const a = empezarReto(equipos, 'r', {}, D).estado;
    const b = structuredClone(a);
    b.lados[1].equipo[0]!.vida -= 1;
    expect(() => aplicarJugadas(a, [decidir(a, 0), decidir(b, 1)], D)).toThrow(Desincronizado);
  });

  it('una acción imposible que llega por la red no se aplica', () => {
    const a = empezarReto([equipo(7, 40), equipo(8, 40)], 'r', {}, D).estado;
    const tramposa: Jugada = { turno: a.turno, lado: 1, huella: huella(a), acciones: [{ tipo: 'movimiento', indice: 9 }] };
    expect(() => aplicarJugadas(a, [decidir(a, 0), tramposa], D)).toThrow();
  });
});
