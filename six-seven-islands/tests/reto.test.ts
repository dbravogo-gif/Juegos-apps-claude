// O1 del online (ONLINE.md): dos navegadores simulados que solo se pasan sus jugadas acaban cada turno con
// el mismo estado, y si uno se desincroniza o manda algo imposible, se nota.
import { describe, expect, it } from 'vitest';
import { banquillo, type EstadoCombate, type IdLado } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { elegirAccionIA } from '../src/core/ia';
import type { Criatura } from '../src/core/modelo';
import { aplicarJugadas, Desincronizado, empezarReto, espejo, falta, huella, jugadaPorTiempo, versionDatos, leerEquipo, leerJugada, problemasEquipo, REGLAS_1C1, type Jugada } from '../src/core/reto';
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

  it('con el mismo equipo en los dos lados (la misma inicial), cada criatura tiene su uid', () => {
    const mismo = equipo(5, 30);
    const e = empezarReto([mismo, structuredClone(mismo)], 's', REGLAS_1C1, D).estado;
    const uids = e.lados.flatMap((l) => l.equipo.map((c) => c.uid));
    expect(new Set(uids).size).toBe(6);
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

describe('lo que llega por la red y lo que se manda solo (O3)', () => {
  it('la versión de los datos cambia si cambia cualquier ataque', () => {
    const otra = structuredClone(D);
    const id = Object.keys(otra.movimientos)[0]!;
    otra.movimientos[id] = { ...otra.movimientos[id]!, poder: (otra.movimientos[id]!.poder ?? 0) + 5 };
    expect(versionDatos(structuredClone(D))).toBe(versionDatos(D));
    expect(versionDatos(otra)).not.toBe(versionDatos(D));
  });

  it('en un reto no se usan objetos', () => {
    const a = empezarReto([equipo(9, 40), equipo(10, 40)], 'r', REGLAS_1C1, D).estado;
    const con: Jugada = { turno: a.turno, lado: 1, huella: huella(a), acciones: [{ tipo: 'objeto', objeto: Object.keys(D.objetos)[0]! }] };
    expect(() => aplicarJugadas(a, [decidir(a, 0), con], D)).toThrow(Desincronizado);
  });

  it('si se acaba el tiempo, sale el primer ataque con PP, o la primera del banquillo', () => {
    const a = empezarReto([equipo(11, 40), equipo(12, 40)], 'r', REGLAS_1C1, D).estado;
    expect(jugadaPorTiempo(a, 0)).toEqual({ acciones: [{ tipo: 'movimiento', indice: 0 }] });
    const sinPP = structuredClone(a);
    sinPP.lados[0].equipo[sinPP.lados[0].activos[0]!]!.movimientos[0]!.pp = 0;
    expect(jugadaPorTiempo(sinPP, 0)).toEqual({ acciones: [{ tipo: 'movimiento', indice: 1 }] });
    // Lo que sale solo siempre es una jugada que se puede aplicar, también hasta el final del combate.
    let e = a;
    for (let paso = 0; paso < 400 && !e.fin; paso++) {
      const jugadas: Jugada[] = [];
      for (const lado of [0, 1] as const) if (falta(e, lado)) jugadas.push({ turno: e.turno, lado, huella: huella(e), ...jugadaPorTiempo(e, lado) });
      e = aplicarJugadas(e, jugadas, D).estado;
    }
    expect(e.fin).toBeTruthy();
  });

  it('una jugada mal formada no se lee; una buena, sí y tal cual', () => {
    const buena: Jugada = { turno: 3, lado: 1, huella: 123456, acciones: [{ tipo: 'movimiento', indice: 2, objetivo: { lado: 0, hueco: 0 }, transformar: true }] };
    expect(leerJugada(JSON.stringify(buena))).toEqual(buena);
    expect(leerJugada(JSON.stringify({ turno: 3, lado: 0, huella: 1, reemplazo: 2 }))).toEqual({ turno: 3, lado: 0, huella: 1, reemplazo: 2 });
    expect(leerJugada(JSON.stringify({ turno: 3, lado: 0, huella: 1, acciones: [null, { tipo: 'cambio', indice: 4 }] }))).not.toBeNull();
    for (const mala of [
      'no es json',
      'null',
      '[]',
      JSON.stringify({ ...buena, lado: 2 }),
      JSON.stringify({ ...buena, turno: -1 }),
      JSON.stringify({ ...buena, huella: 1.5 }),
      JSON.stringify({ ...buena, acciones: [] }),
      JSON.stringify({ ...buena, acciones: [null, null, null, null] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'movimiento', indice: 4 }] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'movimiento', indice: 0, extra: 1 }] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'movimiento', indice: 0, transformar: 'si' }] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 3, hueco: 0 } }] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'objeto', objeto: 'cura' }] }),
      JSON.stringify({ ...buena, acciones: [{ tipo: 'huir' }] }),
      JSON.stringify({ ...buena, reemplazo: 1 }),
      JSON.stringify({ turno: 1, lado: 0, huella: 1, reemplazo: 6 }),
    ]) expect(leerJugada(mala), mala).toBeNull();
  });

  it('un equipo que llega por la red se lee solo si cuadra con los datos', () => {
    const bueno = equipo(13, 40);
    expect(leerEquipo(JSON.stringify(bueno), D)).toEqual(bueno);
    expect(leerEquipo('{', D)).toBeNull();
    expect(leerEquipo('[1,2]', D)).toBeNull();
    expect(leerEquipo(JSON.stringify([{ ...bueno[0]!, especie: 'inventada' }]), D)).toBeNull();
  });
});

describe('la vista del retado (espejo)', () => {
  it('cambia los lados, cada ref y la victoria, y dos veces deja lo mismo', () => {
    let r = empezarReto([equipo(1, 30), equipo(2, 30)], 'espejo', REGLAS_1C1, D);
    for (let i = 0; i < 40 && !r.estado.fin; i++) {
      const vista = espejo(r);
      expect(espejo(vista)).toEqual(r);
      expect(vista.estado.lados[0]).toEqual(espejo(r.estado.lados[1]));
      expect(vista.estado.lados[1].equipo.map((c) => c.uid)).toEqual(r.estado.lados[0].equipo.map((c) => c.uid));
      for (const [k, ev] of r.eventos.entries()) {
        const de = (ev as { ref?: { lado: number } }).ref;
        if (de) expect((vista.eventos[k] as { ref: { lado: number } }).ref.lado).toBe(1 - de.lado);
      }
      r = aplicarJugadas(r.estado, [decidir(r.estado, 0), decidir(r.estado, 1)].filter((_, lado) => falta(r.estado, lado as IdLado) !== null), D);
    }
    expect(r.estado.fin === 'victoria' || r.estado.fin === 'derrota').toBe(true);
    expect(espejo(r.estado).fin).toBe(r.estado.fin === 'victoria' ? 'derrota' : 'victoria');
    // La acción que elige el retado sobre su vista se traduce al estado de verdad igual.
    expect(espejo({ tipo: 'movimiento', indice: 1, objetivo: { lado: 1, hueco: 0 } })).toEqual({ tipo: 'movimiento', indice: 1, objetivo: { lado: 0, hueco: 0 } });
  });
});
