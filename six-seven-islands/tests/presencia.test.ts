// La presencia en línea (ONLINE.md, O2): lo que se envía y lo que se acepta de otro jugador.
import { describe, expect, it } from 'vitest';
import { acercar, leerPos, leerQuien, lugarDe, mismaPos, nombreLimpio, posDe, quienDe, SALTO, VERSION_PRESENCIA } from '../src/core/presencia';

describe('presencia en línea', () => {
  it('el sitio: la isla, o el edificio en el que está', () => {
    expect(lugarDe(1, null)).toBe('isla:1');
    expect(lugarDe(4, 'museo')).toBe('sala:museo');
    expect(lugarDe(1, 'museo')).toBe(lugarDe(4, 'museo'));
  });

  it('la casilla va relativa a su zona, y se reconoce si no cambió', () => {
    const p = posDe('isla:1', 'arrecife', 130, 52, { x: 120, y: 40 }, 'n');
    expect(p).toEqual({ l: 'isla:1', z: 'arrecife', x: 10, y: 12, m: 'n' });
    expect(mismaPos(p, { ...p })).toBe(true);
    expect(mismaPos(p, { ...p, m: 's' })).toBe(false);
    expect(mismaPos(null, p)).toBe(false);
  });

  it('el nombre, limpio: sin controles, sin espacios de sobra y hasta 16 letras', () => {
    expect(nombreLimpio('  Ana\u0000  María  ')).toBe('Ana María');
    expect(nombreLimpio('x'.repeat(30))).toHaveLength(16);
    expect(quienDe('   ', 'dani', 'isla:1', 'Lanzarote').n).toBe('Sin nombre');
  });

  it('lo que llega de otro jugador solo pasa si es válido', () => {
    const q = quienDe('Ana', 'dani', 'isla:1', 'Lanzarote · Arrecife');
    expect(leerQuien(q)).toEqual(q);
    expect(leerQuien({ ...q, v: VERSION_PRESENCIA + 1 })).toBeNull();
    expect(leerQuien({ ...q, n: 'x'.repeat(17) })).toBeNull();
    expect(leerQuien({ ...q, d: 5 })).toBeNull();
    expect(leerQuien(null)).toBeNull();
    expect(leerQuien('Ana')).toBeNull();

    const p = { l: 'isla:1', z: 'arrecife', x: 3, y: 4, m: 'e' };
    expect(leerPos(p)).toEqual(p);
    expect(leerPos({ ...p, m: 'arriba' })).toBeNull();
    expect(leerPos({ ...p, x: 1.5 })).toBeNull();
    expect(leerPos({ ...p, y: 99999 })).toBeNull();
    expect(leerPos({ ...p, z: '' })).toBeNull();
  });

  it('la figura anda hacia su casilla y salta si está lejos', () => {
    expect(acercar({ x: 0, y: 0 }, { x: 1, y: 0 }, 0.25)).toEqual({ x: 0.25, y: 0 });
    expect(acercar({ x: 0.9, y: 0 }, { x: 1, y: 0 }, 0.25)).toEqual({ x: 1, y: 0 });
    expect(acercar({ x: 0, y: 0 }, { x: SALTO + 1, y: 0 }, 0.25)).toEqual({ x: SALTO + 1, y: 0 });
  });
});
