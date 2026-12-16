// Lo que se lee de cada ataque en combate (autor, 2026-11-19).
import { describe, expect, it } from 'vitest';
import { describirMovimiento, fichaAtaque } from '../src/core/describir';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

const de = (id: string) => describirMovimiento(DATOS.movimientos[id]);

describe('describir un ataque', () => {
  it('los de daño: la potencia, y la precisión solo si no es 100; con qué pegan no se dice (autor)', () => {
    expect(de('topetazo')).toEqual({ cifras: 'Potencia 40', efecto: '' });
    expect(de('ola-de-cresta').cifras).toBe('Potencia 55 · Precisión 95');
    expect(de('soplo-de-brasas').efecto).toBe('Puede quemar al rival (10 %).');
  });

  it('los de estado: sin poder, y lo que suben o bajan', () => {
    expect(de('caparazon')).toEqual({ cifras: '', efecto: 'Sube tu Escudo.' });
    expect(de('mirada-fija').cifras).toBe('');
    expect(de('mirada-fija').efecto).toBe('Baja el Escudo del rival.');
    expect(describirMovimiento(DATOS.movimientos['mirada-fija'], { variosRivales: true }).efecto).toBe('Baja el Escudo del rival. Alcanza a todos los rivales.');
  });

  it('ningún texto sale roto, y los de estado siempre dicen lo que hacen', () => {
    for (const m of Object.values(DATOS.movimientos)) {
      const d = describirMovimiento(m);
      expect(`${d.cifras} ${d.efecto}`, m.id).not.toMatch(/undefined|NaN/);
      if (m.categoria === 'estado') expect(d.efecto.length, m.id).toBeGreaterThan(5);
    }
  });
});

describe('información al comprar o recordar un ataque', () => {
  it('distingue protegerse a tiempo de ganar prioridad', () => {
    expect(de('rodela').efecto).toContain('desde que la usas');
    for (const id of ['arrancada', 'aletazo']) expect(de(id).efecto).toContain('decide la Celeridad');
  });

  it('muestra la recarga, el coste en Vida y los PP antes de elegir', () => {
    const ficha = fichaAtaque(DATOS.movimientos.estruendo, 'Común');
    expect(ficha).toContain('Mágica · Potencia 150 · Precisión 90 · PP 5');
    expect(ficha).toContain('pierdes el turno siguiente');
    expect(fichaAtaque(DATOS.movimientos.arremetida, 'Común', 2)).toContain('PP 2/5. También recibes un tercio');
  });

  it('muestra los objetivos en dobles y evita cifras inventadas para los estados', () => {
    expect(fichaAtaque(DATOS.movimientos.temblor, 'Tierra')).toContain('todos los rivales');
    expect(fichaAtaque(DATOS.movimientos.rodela, 'Común')).not.toMatch(/Potencia|Precisión/);
  });
});
