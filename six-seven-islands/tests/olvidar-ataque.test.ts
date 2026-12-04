// La pantalla para olvidar un ataque (PENDIENTES 11, 2026-12-04): antes, si ya sabía cuatro, el
// quinto se perdía sin preguntar. El núcleo dice qué toca aprender y cuáles no caben; la interfaz
// pregunta cuál olvidar (`aprenderMovimiento`). También al evolucionar y con el almendrado.
import { describe, expect, it } from 'vitest';
import { crearCriatura, usarObjeto } from '../src/core/criatura';
import type { Criatura, DatosJuego } from '../src/core/modelo';
import {
  aplicarExperiencia,
  aprenderMovimiento,
  evolucionar,
  expParaNivel,
  movimientosDelNivel,
  repartirMovimientos,
} from '../src/core/progreso';
import { crearRng } from '../src/core/rng';
import { DATOS_PRUEBA } from './utiles/datos-prueba';

// La forma evolucionada enseña «onda» justo al nivel de su evolución, y hay un objeto que sube nivel.
const D: DatosJuego = structuredClone(DATOS_PRUEBA);
D.especies.agua2.aprende.push({ nivel: 16, movimiento: 'onda' });
D.objetos.almendrado = { id: 'almendrado', nombre: 'Almendrado', descripcion: '', tipo: 'nivel' };

const cr = (especie: string, nivel: number): Criatura => crearCriatura(D, especie, nivel, crearRng(`${especie}-${nivel}`), { valia: 8, temperamento: 'equilibrado' });
const ids = (c: Criatura) => c.movimientos.map((m) => m.id);

describe('olvidar un ataque', () => {
  it('dice qué enseña su especie justo a su nivel, sin lo que ya sabe', () => {
    const c = { ...cr('agua1', 11), nivel: 12 };
    expect(ids(c)).toEqual(['golpe', 'chorro', 'rugido', 'escudo']);
    expect(movimientosDelNivel(c, D)).toEqual(['onda']);
    expect(movimientosDelNivel(aprenderMovimiento(c, 'onda', 0, D), D)).toEqual([]);
    expect(movimientosDelNivel({ ...c, nivel: 13 }, D)).toEqual([]);
  });

  it('aprende mientras quepan y deja pendientes los demás, sin repetir ni tocar el original', () => {
    const c = cr('agua1', 8);
    expect(ids(c)).toEqual(['golpe', 'chorro', 'rugido']);
    const r = repartirMovimientos(c, ['escudo', 'onda', 'onda', 'golpe'], D);
    expect(r.aprendidos).toEqual(['escudo']);
    expect(r.pendientes).toEqual(['onda']);
    expect(ids(r.criatura)).toEqual(['golpe', 'chorro', 'rugido', 'escudo']);
    expect(r.criatura.movimientos[3].pp).toBe(D.movimientos.escudo.pp);
    expect(ids(c)).toEqual(['golpe', 'chorro', 'rugido']);
  });

  it('al subir de nivel en combate, lo que no cabe llega como pendiente', () => {
    const c = cr('agua1', 11);
    const { criatura, subidas } = aplicarExperiencia(c, expParaNivel(12) - c.exp, D);
    expect(subidas).toHaveLength(1);
    expect(subidas[0]).toMatchObject({ nivel: 12, aprendidos: [], pendientes: ['onda'] });
    expect(ids(criatura)).toEqual(['golpe', 'chorro', 'rugido', 'escudo']);
  });

  it('olvidar uno pone el nuevo en su hueco con todos sus PP', () => {
    const c = cr('agua1', 11);
    const gastado = { ...c, movimientos: c.movimientos.map((m) => ({ ...m, pp: 1 })) };
    const r = aprenderMovimiento(gastado, 'onda', 2, D);
    expect(ids(r)).toEqual([...ids(c).slice(0, 2), 'onda', ...ids(c).slice(3)]);
    expect(r.movimientos[2].pp).toBe(D.movimientos.onda.pp);
    expect(r.movimientos[0].pp).toBe(1);
    expect(() => aprenderMovimiento(r, 'onda', 0, D)).toThrow();
  });

  it('al evolucionar, la forma nueva enseña lo suyo de ese nivel', () => {
    const c = cr('agua1', 16);
    expect(movimientosDelNivel(c, D)).toEqual([]);
    const evo = evolucionar(c, 'agua2', D);
    expect(ids(evo)).toEqual(ids(c));
    expect(movimientosDelNivel(evo, D)).toEqual(ids(c).includes('onda') ? [] : ['onda']);
  });

  it('el almendrado sube un nivel y después toca aprender lo de ese nivel', () => {
    const c = cr('agua1', 11);
    const subida = usarObjeto(c, 'almendrado', D);
    expect(subida.nivel).toBe(12);
    expect(repartirMovimientos(subida, movimientosDelNivel(subida, D), D).pendientes).toEqual(['onda']);
  });
});
