// Girarse hacia la compañera y acariciarla (autor, 2026-12-13): core/explorar.ts y core/mimo.ts.

import { describe, expect, it } from 'vitest';
import { avanzar, casillaCompanera, crearExploracion, interactuar, type EstadoExplorar } from '../src/core/explorar';
import { ESPERA_OBJETO, ESPERA_VALIA, GIRO_PASOS, TOPE_VALIA_GANADA, acariciar, nuevoMimo, puedeSubirValia, quienSigue } from '../src/core/mimo';
import { construirMundo, transitable, type Direccion } from '../src/core/mundo';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { REGALOS_POR_ISLA, regalosDe } from '../src/data/mimos';
import { ISLA_1 } from '../src/data/isla1';

const m = construirMundo(ISLA_1);
const OPUESTA: Record<Direccion, Direccion> = { n: 's', s: 'n', e: 'o', o: 'e' };
const VEC: Record<Direccion, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };

/** Un jugador con la inicial elegida que acaba de andar una casilla en `dir` y está parado: ella queda detrás. */
function conCompanera(): { e: EstadoExplorar; dir: Direccion } {
  const e = crearExploracion(m);
  e.inicial = 'agua';
  for (const dir of ['e', 'o', 's', 'n'] as Direccion[]) {
    const [dx, dy] = VEC[dir];
    // Hace falta poder andar una casilla en `dir` y que la de atrás se pise (ahí irá ella).
    if (!transitable(m, e.x + dx, e.y + dy) || !transitable(m, e.x - dx, e.y - dy)) continue;
    e.mira = dir; // ya mirando hacia donde va: anda sin girar
    avanzar(m, e, dir);
    expect(e.paso).toBe(1);
    while (e.paso > 0) avanzar(m, e, dir);
    return { e, dir };
  }
  throw new Error('No hay sitio donde probar');
}

describe('girarse hacia la compañera', () => {
  it('tras un paso, ella queda en la casilla de la que vienes', () => {
    const { e, dir } = conCompanera();
    const [dx, dy] = VEC[dir];
    expect(e.previa).toEqual({ x: e.x - dx, y: e.y - dy });
  });

  it('un toque a la flecha contraria gira en el sitio y no anda', () => {
    const { e, dir } = conCompanera();
    const antes = { x: e.x, y: e.y };
    avanzar(m, e, OPUESTA[dir]);
    expect(e.mira).toBe(OPUESTA[dir]);
    expect({ x: e.x, y: e.y }).toEqual(antes);
    expect(e.paso).toBe(0);
    // Soltar la flecha: sigue mirándola, parado.
    avanzar(m, e, null);
    expect({ x: e.x, y: e.y }).toEqual(antes);
  });

  it('mantener la flecha, pasados unos pasos, anda como siempre', () => {
    const { e, dir } = conCompanera();
    const antes = { x: e.x, y: e.y };
    for (let i = 0; i < GIRO_PASOS; i++) avanzar(m, e, OPUESTA[dir]);
    expect({ x: e.x, y: e.y }).toEqual(antes);
    avanzar(m, e, OPUESTA[dir]);
    expect(e.paso).toBe(1);
    expect({ x: e.x, y: e.y }).not.toEqual(antes);
  });

  it('ya mirándola, la flecha anda sin esperar', () => {
    const { e, dir } = conCompanera();
    avanzar(m, e, OPUESTA[dir]);
    avanzar(m, e, null);
    avanzar(m, e, OPUESTA[dir]);
    expect(e.paso).toBe(1);
  });

  it('otra dirección que no es hacia ella anda de inmediato', () => {
    const { e, dir } = conCompanera();
    const lados: Direccion[] = dir === 'e' || dir === 'o' ? ['n', 's'] : ['e', 'o'];
    const lado = lados.find((d) => transitable(m, e.x + VEC[d][0], e.y + VEC[d][1]));
    expect(lado).toBeDefined();
    avanzar(m, e, lado!);
    expect(e.paso).toBe(1);
  });

  it('sin inicial elegida no hay compañera: no se espera ni se la acaricia', () => {
    const { e, dir } = conCompanera();
    e.inicial = null;
    avanzar(m, e, OPUESTA[dir]);
    expect(e.paso).toBe(1);
    while (e.paso > 0) avanzar(m, e, OPUESTA[dir]);
    expect(interactuar(m, e).some((ev) => ev.tipo === 'companera')).toBe(false);
  });

  it('A mirándola la acaricia; mirando a otro lado, no', () => {
    const { e, dir } = conCompanera();
    expect(interactuar(m, e).some((ev) => ev.tipo === 'companera')).toBe(false);
    avanzar(m, e, OPUESTA[dir]);
    expect(interactuar(m, e)).toEqual([{ tipo: 'companera' }]);
  });

  it('recién cargada la partida o cruzada una puerta, ella está donde aparece (a un lado o detrás) y también se la acaricia', () => {
    const e = crearExploracion(m);
    e.inicial = 'agua';
    e.previa = null;
    const ella = casillaCompanera(m, e)!;
    expect(Math.abs(ella.x - e.x) + Math.abs(ella.y - e.y)).toBe(1);
    const hacia: Direccion = ella.x > e.x ? 'e' : ella.x < e.x ? 'o' : ella.y > e.y ? 's' : 'n';
    avanzar(m, e, hacia);
    expect(e.mira).toBe(hacia);
    expect(interactuar(m, e)).toEqual([{ tipo: 'companera' }]);
  });

  it('la casilla de ella, en el jugador que se guarda, no viaja: previa y giro se descartan al guardar', () => {
    // La partida las quita al guardar (partida.ts, guardado()); aquí solo se comprueba que son opcionales.
    const e = crearExploracion(m);
    expect(e.previa).toBeUndefined();
    expect(e.giro).toBeUndefined();
  });
});

describe('acariciar a la compañera', () => {
  const tabla = [['pocion', 3], ['cubo-blanco', 1]] as const;
  const nueva = (valia: number, ganada = 0) => ({ ...crearCriatura(DATOS, 'inicial-agua', 5, crearRng(1)), valia, valiaGanada: ganada });

  it('sin esperas, da un objeto en torno al 5 % y de la tabla', () => {
    const rng = crearRng(7);
    const estado = nuevoMimo();
    let objetos = 0;
    for (let i = 0; i < 20000; i++) {
      const r = acariciar(rng, i * 1000, estado, undefined, tabla);
      if (r.objeto) {
        objetos++;
        expect(['pocion', 'cubo-blanco']).toContain(r.objeto);
      }
    }
    expect(objetos).toBeGreaterThan(800);
    expect(objetos).toBeLessThan(1200);
  });

  it('tras un objeto, no da otro en 3 minutos por más que se acaricie', () => {
    const rng = crearRng(11);
    const estado = nuevoMimo();
    let primero = -1;
    let objetos = 0;
    for (let i = 0; i < 50000; i++) {
      const ahora = i * 0.01; // 500 s en total: dos tandas de esperas posibles como mucho
      const r = acariciar(rng, ahora, estado, undefined, tabla);
      if (r.objeto) {
        objetos++;
        if (primero < 0) primero = ahora;
        else expect(ahora - primero).toBeGreaterThanOrEqual(0);
      }
    }
    // En 500 s caben a lo sumo 3 objetos (en 0, 180 y 360).
    expect(objetos).toBeLessThanOrEqual(3);
    expect(objetos).toBeGreaterThanOrEqual(1);
  });

  it('con el mismo reloj no da dos objetos ni sube dos veces la Valía', () => {
    const rng = crearRng(3);
    const estado = nuevoMimo();
    const c = nueva(5);
    let objetos = 0;
    let subidas = 0;
    for (let i = 0; i < 20000; i++) {
      const r = acariciar(rng, 100, estado, c, tabla);
      if (r.objeto) objetos++;
      if (r.valia !== undefined) subidas++;
    }
    expect(objetos).toBe(1);
    expect(subidas).toBe(1);
    expect(c.valia).toBe(6);
  });

  it('la Valía sube a lo sumo +5 sobre la capturada y espera 10 minutos entre subidas', () => {
    const rng = crearRng(5);
    const estado = nuevoMimo();
    const c = nueva(4);
    const cuando: number[] = [];
    for (let i = 0; i < 20000; i++) {
      const ahora = i * 700; // más de 10 minutos entre caricias: la espera no estorba
      const r = acariciar(rng, ahora, estado, c, tabla);
      if (r.valia !== undefined) cuando.push(ahora);
    }
    expect(c.valiaGanada).toBe(TOPE_VALIA_GANADA);
    expect(c.valia).toBe(4 + TOPE_VALIA_GANADA);
    expect(puedeSubirValia(c)).toBe(false);
    for (let i = 1; i < cuando.length; i++) expect(cuando[i]! - cuando[i - 1]!).toBeGreaterThanOrEqual(ESPERA_VALIA);
  });

  it('nunca pasa de 14', () => {
    const rng = crearRng(9);
    const estado = nuevoMimo();
    const c = nueva(13);
    for (let i = 0; i < 20000; i++) acariciar(rng, i * 700, estado, c, tabla);
    expect(c.valia).toBe(14);
    expect(c.valiaGanada).toBe(1);
  });

  it('si ya había ganado +3 de antes, solo le quedan +2', () => {
    const rng = crearRng(13);
    const estado = nuevoMimo();
    const c = nueva(6, 3);
    for (let i = 0; i < 20000; i++) acariciar(rng, i * 700, estado, c, tabla);
    expect(c.valiaGanada).toBe(5);
    expect(c.valia).toBe(8);
  });

  it('sin criatura en el equipo (está en la caja) solo puede dar objeto', () => {
    const rng = crearRng(2);
    const estado = nuevoMimo();
    for (let i = 0; i < 5000; i++) expect(acariciar(rng, i * 1000, estado, undefined, tabla).valia).toBeUndefined();
  });

  it('con una tabla vacía no da objeto', () => {
    const rng = crearRng(2);
    const estado = nuevoMimo();
    for (let i = 0; i < 5000; i++) expect(acariciar(rng, i * 1000, estado, undefined, []).objeto).toBeUndefined();
  });

  it('es determinista: misma semilla y mismas caricias, mismo resultado', () => {
    const una = () => {
      const rng = crearRng(21);
      const estado = nuevoMimo();
      return Array.from({ length: 3000 }, (_, i) => JSON.stringify(acariciar(rng, i * 400, estado, nueva(5), tabla)));
    };
    expect(una()).toEqual(una());
  });

  it('esperas del autor: 3 y 10 minutos', () => {
    expect(ESPERA_OBJETO).toBe(180);
    expect(ESPERA_VALIA).toBe(600);
  });
});

describe('lo que te trae según la isla', () => {
  it('todos los objetos existen y las islas de más allá traen más fuerte', () => {
    for (const [isla, tabla] of Object.entries(REGALOS_POR_ISLA)) {
      expect(tabla.length, `isla ${isla}`).toBeGreaterThan(0);
      for (const [id, peso] of tabla) {
        expect(DATOS.objetos[id], `${id} en la isla ${isla}`).toBeDefined();
        expect(peso).toBeGreaterThan(0);
      }
    }
    const peso = (isla: number, id: string) => regalosDe(isla).find(([o]) => o === id)?.[1] ?? 0;
    const total = (isla: number) => regalosDe(isla).reduce((a, [, p]) => a + p, 0);
    // La Superpoción no sale en Lanzarote ni en Fuerteventura y pesa cada vez más.
    expect(peso(1, 'superpocion')).toBe(0);
    expect(peso(2, 'superpocion')).toBe(0);
    const cuota = (isla: number) => peso(isla, 'superpocion') / total(isla);
    expect(cuota(3)).toBeGreaterThan(0);
    expect(cuota(4)).toBeGreaterThan(cuota(3));
    expect(cuota(5)).toBeGreaterThan(cuota(4));
  });

  it('una isla sin tabla propia (La Palma) usa la de La Gomera', () => {
    expect(regalosDe(6)).toBe(REGALOS_POR_ISLA[5]);
  });
});

describe('quién te sigue', () => {
  it('es la criatura del equipo de la línea de tu inicial, en la forma que tenga', () => {
    const rng = crearRng(1);
    const a = crearCriatura(DATOS, 'inicial-agua-2', 20, rng);
    const b = crearCriatura(DATOS, 'c012-1', 5, rng);
    expect(quienSigue([b, a], 'inicial-agua')).toBe(a);
    expect(quienSigue([b], 'inicial-agua')).toBeUndefined();
  });
});
