// La lista de ataques (PLAN-ATAQUES.md, paso 3): la escribe herramientas/criaturas/ataques.py en
// src/data/ataques.ts. Aquí se vigila que el juego la pueda usar y que no cambie lo que ya hay.
import { describe, expect, it } from 'vitest';
import { ATAQUES, ATAQUES_MT } from '../src/data/ataques';
import { DATOS_COMBATE_PRUEBA as D } from '../src/data/combate-prueba';

describe('la lista de ataques', () => {
  it('tiene ids únicos, tipos que existen y números con sentido', () => {
    const ids = ATAQUES.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const a of ATAQUES) {
      expect(D.tipos.tipos.map((t) => t.id), a.id).toContain(a.tipo);
      expect(a.pp, a.id).toBeGreaterThan(0);
      if (a.precision !== null) expect(a.precision, a.id).toBeGreaterThanOrEqual(1);
      if (a.precision !== null) expect(a.precision, a.id).toBeLessThanOrEqual(100);
      expect(a.categoria === 'estado' ? a.poder === 0 : a.poder > 0, a.id).toBe(true);
    }
  });

  it('está entera en los datos del juego', () => {
    for (const a of ATAQUES) expect(D.movimientos[a.id], a.id).toBeDefined();
  });

  it('los ataques de hoy siguen con sus números hasta el equilibrio (paso 5)', () => {
    // Chapoteo es de los que la lista cambia (30 → 40 de potencia): manda el de hoy.
    expect(D.movimientos['chapoteo']!.poder).toBe(30);
    expect(ATAQUES.find((a) => a.id === 'chapoteo')!.poder).toBe(40);
  });

  it('dos de rebote, dos de recarga y uno por cada clima, como eligió el autor', () => {
    const con = (tipo: string) => ATAQUES.filter((a) => a.efectos?.some((f) => f.tipo === tipo));
    expect(con('rebote')).toHaveLength(2);
    expect(con('recarga')).toHaveLength(2);
    const climas = con('clima').flatMap((a) => a.efectos!.flatMap((f) => (f.tipo === 'clima' ? [f.clima] : [])));
    expect(new Set(climas)).toEqual(new Set(['lluvia', 'sol', 'arena', 'granizo', 'desprendimiento']));
  });

  it('las MT son de la lista', () => {
    for (const id of ATAQUES_MT) expect(ATAQUES.map((a) => a.id)).toContain(id);
  });
});
