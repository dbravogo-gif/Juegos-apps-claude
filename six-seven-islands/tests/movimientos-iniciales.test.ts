// Con qué ataques sale una criatura salvaje o de un entrenador (`movimientosIniciales`). Antes eran
// los cuatro últimos aprendidos, y un entrenador sacaba a Kurokin sin ataques de Tierra, a Levarok sin
// ninguno de Agua o a Koloi sin Agarrón, con dos de estado (probador, 2026-12-04).
import { describe, expect, it } from 'vitest';
import { movimientosIniciales } from '../src/core/progreso';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

const especies = Object.values(DATOS.especies);
const niveles = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const deDanio = (id: string) => DATOS.movimientos[id]!.categoria !== 'estado';
const tipo = (id: string) => DATOS.movimientos[id]!.tipo;
const aprendidos = (especie: string, nivel: number) => [...new Set(DATOS.especies[especie]!.aprende.filter((a) => a.nivel <= nivel).map((a) => a.movimiento))];

describe('con qué ataques sale', () => {
  it('con cuatro o menos aprendidos, los lleva todos; con más, cuatro de ellos y en el orden en que los aprendió', () => {
    for (const e of especies) {
      for (const n of niveles) {
        const todos = aprendidos(e.id, n);
        const lleva = movimientosIniciales(DATOS, e.id, n);
        if (todos.length <= 4) expect(lleva, `${e.id} al ${n}`).toEqual(todos);
        else {
          expect(lleva.length, `${e.id} al ${n}`).toBe(4);
          expect(lleva, `${e.id} al ${n}`).toEqual(todos.filter((id) => lleva.includes(id)));
        }
      }
    }
  });

  it('lleva uno de daño de su tipo siempre que lo sepa', () => {
    for (const e of especies) {
      for (const n of niveles) {
        const sabe = aprendidos(e.id, n).some((id) => deDanio(id) && e.tipos.includes(tipo(id)));
        const lleva = movimientosIniciales(DATOS, e.id, n).some((id) => deDanio(id) && e.tipos.includes(tipo(id)));
        expect(lleva, `${e.id} al ${n}`).toBe(sabe);
      }
    }
  });

  it('como mucho uno de estado, salvo que no sepa bastantes de daño', () => {
    for (const e of especies) {
      for (const n of niveles) {
        const lleva = movimientosIniciales(DATOS, e.id, n);
        const danio = aprendidos(e.id, n).filter(deDanio).length;
        expect(lleva.filter((id) => !deDanio(id)).length, `${e.id} al ${n}`).toBeLessThanOrEqual(Math.max(1, lleva.length - danio));
      }
    }
  });

  it('como mucho dos de daño del mismo tipo, si sabe de otros que podría llevar', () => {
    for (const e of especies) {
      for (const n of niveles) {
        const lleva = movimientosIniciales(DATOS, e.id, n);
        const otros = aprendidos(e.id, n).filter((id) => deDanio(id) && !lleva.includes(id));
        for (const t of new Set(lleva.filter(deDanio).map(tipo))) {
          if (lleva.filter((id) => deDanio(id) && tipo(id) === t).length > 2) expect(otros.filter((id) => tipo(id) !== t), `${e.id} al ${n}: ${lleva}`).toEqual([]);
        }
      }
    }
  });

  it('los del informe: Kurokin con Tierra, Levarok con Agua y Koloi con Agarrón', () => {
    expect(movimientosIniciales(DATOS, 'c034-2', 25).some((id) => deDanio(id) && tipo(id) === 'tierra')).toBe(true);
    expect(movimientosIniciales(DATOS, 'c041-2', 28).some((id) => deDanio(id) && tipo(id) === 'agua')).toBe(true);
    expect(movimientosIniciales(DATOS, 'c043-2', 25)).toContain('agarron');
  });
});
