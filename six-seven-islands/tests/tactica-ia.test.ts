import { describe, expect, it } from 'vitest';
import { iniciarCombate, resolverTurno, type EstadoCombate } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { elegirAccionIA, elegirReemplazoIA, valorarAcciones, valorarRelevos } from '../src/core/ia';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';

const ref = { lado: 1, hueco: 0 } as const;

function criatura(especie: string, id: string, movimientos = ['topetazo'], nivel = 30) {
  const c = crearCriatura(datos, especie, nivel, crearRng(id), { valia: 8, temperamento: 'equilibrado' });
  c.movimientos = movimientos.map((m) => ({ id: m, pp: 10 }));
  return c;
}

function escenario() {
  const jugador = criatura('inicial-electrico', 'jugador', ['chispa', 'arrancada']);
  const rivales = [
    criatura('inicial-agua', 'primera', ['topetazo'], 1),
    criatura('inicial-agua', 'fragil'),
    criatura('inicial-tierra', 'inmune'),
  ];
  rivales[1].vida = 1;
  return iniciarCombate({
    equipos: [[jugador], rivales], formato: 1, salvaje: false, control: ['jugador', 'ia'], rng: crearRng(4), experiencia: false,
  }, datos).estado;
}

const relevo = (e: EstadoCombate) => elegirReemplazoIA(e, 1, [1, 2], datos);
const atacar = (e: EstadoCombate) => resolverTurno(e, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: ref }] }, datos);

describe('decisiones del entrenador', () => {
  it('tras una baja prefiere a quien aguanta el ataque que acaba de ver', () => {
    const e = escenario();
    const r = atacar(e);
    expect(r.estado.vistosIA).toEqual({ 0: ['chispa'] });
    expect(r.estado.lados[1].activos).toEqual([2]);
    expect(e.vistosIA).toBeUndefined();
    const [fragil, inmune] = valorarRelevos(r.estado, [1, 2], datos);
    expect(fragil.peligro).toBeGreaterThan(1);
    expect(inmune.peligro).toBe(0);
    expect(inmune.puntos).toBeGreaterThan(fragil.puntos);
  });

  it('la misma posición da el mismo informe, sin avanzar el azar ni cambiar las etapas', () => {
    const e = escenario();
    e.lados[1].etapas[0].fuerza = 4;
    const copia = structuredClone(e);
    expect(valorarRelevos(e, [1, 2], datos)).toEqual(valorarRelevos(copia, [1, 2], datos));
    expect(valorarAcciones(e, ref, datos)).toEqual(valorarAcciones(copia, ref, datos));
    expect(relevo(e)).toBe(relevo(copia));
    expect(e).toEqual(copia);
  });

  it('no lee ataques ocultos, Valía, temperamento ni el banquillo del jugador', () => {
    const e = escenario();
    const otro = structuredClone(e);
    const jugador = otro.lados[0].equipo[0];
    jugador.valia = 14;
    jugador.temperamento = 'otro';
    Object.defineProperty(jugador, 'movimientos', { get() { throw new Error('Ataques ocultos'); } });
    Object.defineProperty(otro.lados[0].equipo, 1, { get() { throw new Error('Banquillo oculto'); } });
    expect(valorarRelevos(e, [1, 2], datos)).toEqual(valorarRelevos(otro, [1, 2], datos));
    expect(valorarAcciones(e, ref, datos)).toEqual(valorarAcciones(otro, ref, datos));
  });

  it('la orden de transformar a Helivolt no se revela antes de que decida su rival', () => {
    const e = iniciarCombate({
      equipos: [[criatura('cx1-2', 'j')], [criatura('inicial-agua', 'm', ['topetazo', 'silbo'])]],
      formato: 1, salvaje: false, control: ['jugador', 'ia'], rng: crearRng(4), experiencia: false,
    }, datos).estado;
    const orden = (transformar: boolean) => resolverTurno(e, { 0: [{ tipo: 'movimiento', indice: 0, transformar }] }, datos).eventos;
    const rival = (ev: ReturnType<typeof orden>) => ev.find((x) => x.tipo === 'usa' && x.ref.lado === 1);
    const con = orden(true);
    expect(con.some((x) => x.tipo === 'transforma')).toBe(true);
    expect(rival(con)).toBeDefined();
    expect(rival(con)).toEqual(rival(orden(false)));
  });

  it('para rematar usa la prioridad disponible y descarta ataques sin PP', () => {
    const e = escenario();
    e.lados[0].equipo[0].vida = 1;
    e.lados[1].activos = [1];
    const c = e.lados[1].equipo[1];
    c.movimientos.push({ id: 'arrancada', pp: 1 });
    const opciones = valorarAcciones(e, ref, datos);
    expect(opciones[1]).toMatchObject({ remate: true, prioridad: true });
    expect(elegirAccionIA(e, ref, datos)).toMatchObject({ indice: 1 });
    c.movimientos[1].pp = 0;
    expect(elegirAccionIA(e, ref, datos)).toMatchObject({ indice: 0 });
  });

  it('una suplente dormida no se valora como si fuera a rematar en el acto', () => {
    const e = escenario();
    e.lados[0].equipo[0].vida = 1;
    const c = e.lados[1].equipo[1];
    c.movimientos = [{ id: 'arrancada', pp: 2 }];
    expect(valorarRelevos(e, [1], datos)[0].remataAntes).toBe(true);
    c.estado = { tipo: 'dormido', turnos: 2 };
    expect(valorarRelevos(e, [1], datos)[0]).toMatchObject({ remataAntes: false, respuesta: 0 });
    expect(relevo(e)).toBe(2);
  });

  it('el rival recuerda por criatura y no por hueco', () => {
    const e = escenario();
    e.vistosIA = { 0: ['chispa'] };
    e.lados[0].equipo.push(criatura('inicial-agua', 'suplente'));
    e.lados[0].activos = [1];
    expect(valorarRelevos(e, [2], datos)[0].peligro).toBeGreaterThan(0);
  });

  it('salvajes, aliados y partidas entre personas conservan su propio criterio', () => {
    const e = escenario();
    expect(elegirReemplazoIA(e, 0, [1, 2], datos)).toBe(1);
    e.salvaje = true;
    expect(relevo(e)).toBe(1);
    expect(atacar(e).estado.vistosIA).toBeUndefined();
    e.salvaje = false;
    e.lados[1].control = 'jugador';
    expect(relevo(e)).toBe(1);
    const orden = { tipo: 'movimiento' as const, indice: 0 };
    expect(resolverTurno(e, { 0: [orden], 1: [orden] }, datos).estado.vistosIA).toBeUndefined();
  });

  it('en dobles, si cae la segunda entrenadora, no usa el suplente de la primera', () => {
    const e = iniciarCombate({
      equipos: [[criatura('inicial-electrico', 'a', ['chispa'], 60), criatura('inicial-agua', 'b')],
        [criatura('inicial-agua', 'c'), criatura('inicial-tierra', 'd'), criatura('inicial-agua', 'e', ['topetazo'], 1), criatura('inicial-agua', 'f')]],
      formato: 2, salvaje: false, control: ['jugador', 'ia'], rng: crearRng(9), experiencia: false,
      segundoRivalDesde: 2, activosIniciales: [[0, 1], [0, 2]],
    }, datos).estado;
    const r = resolverTurno(e, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 1, hueco: 1 } }, { tipo: 'movimiento', indice: 0, objetivo: ref }] }, datos);
    expect(r.estado.lados[1].activos).toEqual([0, 3]);
  });
});
