// El tope de nivel por gimnasio (autor, 2026-12-13): la cuenta del tope, el recorte de la experiencia
// y que el combate lo respeta. Solo vale mientras quedan gimnasios; la liga no tiene tope.
import { describe, expect, it } from 'vitest';
import { crearCriatura } from '../src/core/criatura';
import { iniciarCombate, resolverTurno } from '../src/core/combate';
import { crearRng } from '../src/core/rng';
import { expParaNivel } from '../src/core/progreso';
import { expRecortada, MARGENES, nivelDeReferencia, topeDeNivel } from '../src/core/tope-nivel';
import { GIMNASIOS } from '../src/data/gimnasios';
import { DATOS_PRUEBA as D } from './utiles/datos-prueba';

const G = [
  { condicion: 'gimnasio-vencido', niveles: [11, 11, 12] },
  { condicion: 'gimnasio2-vencido', niveles: [20, 21, 22] },
] as const;

describe('el tope de nivel', () => {
  it('la referencia es la segunda más fuerte del líder (la única, si lleva una)', () => {
    expect(nivelDeReferencia([11, 11, 12])).toBe(11);
    expect(nivelDeReferencia([20, 22, 21])).toBe(21);
    expect(nivelDeReferencia([29, 28, 29])).toBe(29);
    expect(nivelDeReferencia([15])).toBe(15);
    expect(nivelDeReferencia([])).toBe(0);
  });

  it('el tope es la referencia del primer gimnasio sin vencer, más el margen', () => {
    expect(topeDeNivel(G, [], 5)).toBe(16);
    expect(topeDeNivel(G, ['gimnasio-vencido'], 5)).toBe(26);
    expect(topeDeNivel(G, ['gimnasio-vencido'], 2)).toBe(23);
  });

  it('sin tope si la opción está apagada o ya no queda ningún gimnasio (la liga no tiene tope)', () => {
    expect(topeDeNivel(G, [], null)).toBeNull();
    expect(topeDeNivel(G, ['gimnasio-vencido', 'gimnasio2-vencido'], 5)).toBeNull();
    expect(topeDeNivel([], [], 5)).toBeNull();
  });

  it('los gimnasios del juego van en orden, con su condición y un equipo', () => {
    expect(GIMNASIOS.length).toBeGreaterThanOrEqual(4);
    const niveles = GIMNASIOS.map((g) => nivelDeReferencia(g.niveles));
    expect(niveles.every((n) => n > 0)).toBe(true);
    expect([...niveles].sort((a, b) => a - b)).toEqual(niveles);
    expect(GIMNASIOS[0].condicion).toBe('gimnasio-vencido');
  });

  it('los márgenes elegibles incluyen «sin tope» y suben', () => {
    expect(MARGENES[0]).toBeNull();
    const n = MARGENES.filter((m): m is number => m !== null);
    expect([...n].sort((a, b) => a - b)).toEqual(n);
  });
});

describe('la experiencia recortada', () => {
  it('sin tope, igual; por encima del tope, nada', () => {
    expect(expRecortada({ nivel: 10, exp: 1000 }, 500, null)).toBe(500);
    expect(expRecortada({ nivel: 16, exp: expParaNivel(16) }, 500, 16)).toBe(0);
    expect(expRecortada({ nivel: 20, exp: expParaNivel(20) }, 500, 16)).toBe(0);
  });

  it('llega al tope sin pasarse: se queda a un punto de subir al siguiente', () => {
    const c = { nivel: 15, exp: expParaNivel(15) };
    expect(expRecortada(c, 10 ** 6, 16)).toBe(expParaNivel(17) - 1 - c.exp);
    expect(expRecortada(c, 10, 16)).toBe(10);
  });
});

describe('el combate respeta el tope', () => {
  const jugar = (nivel: number, tope: number | undefined) => {
    const rival = crearCriatura(D, 'rama', 40, crearRng('rival'), { valia: 8, temperamento: 'equilibrado' });
    rival.vida = 1;
    rival.estado = { tipo: 'dormido', turnos: 3 }; // quieto: el golpe de la mía llega seguro
    const mia = crearCriatura(D, 'agua1', nivel, crearRng('mia'), { valia: 8, temperamento: 'equilibrado' });
    const { estado } = iniciarCombate(
      { equipos: [[mia], [rival]], formato: 1, salvaje: false, control: ['jugador', 'ia'], rng: crearRng(67), experiencia: true, ...(tope !== undefined ? { tope } : {}) },
      D,
    );
    const r = resolverTurno(estado, { 0: [{ tipo: 'movimiento', indice: 0, objetivo: { lado: 1, hueco: 0 } }] }, D);
    return { exp: r.eventos.find((x) => x.tipo === 'experiencia'), final: r.estado.lados[0].equipo[0] };
  };

  it('sin tope, un rival fuerte hace subir varios niveles', () => {
    const { final } = jugar(10, undefined);
    expect(final.nivel).toBeGreaterThan(12);
  });

  it('con tope, la criatura se queda en él y el evento avisa del tope', () => {
    const { exp, final } = jugar(10, 12);
    expect(final.nivel).toBe(12);
    expect(final.exp).toBe(expParaNivel(13) - 1);
    expect(exp).toMatchObject({ tipo: 'experiencia', tope: 12 });
  });

  it('en el tope, no gana nada y el evento lo dice', () => {
    const { exp, final } = jugar(12, 12);
    expect(final.nivel).toBe(12);
    expect(exp).toMatchObject({ tipo: 'experiencia', cantidad: 0, tope: 12 });
  });

  it('por debajo del tope y sin pasarse, no hay aviso', () => {
    const { exp } = jugar(10, 60);
    expect(exp).toBeDefined();
    expect((exp as { tope?: number }).tope).toBeUndefined();
  });
});
