// La agarrada de lucha canaria antes de los combates del terrero (ISLA-3.md, C): la barra de la
// captura decide quién empieza. En el verde se gana siempre; en el blanco, la mitad de las veces; en
// el gris, nunca. Quien la gana actúa antes en el primer turno, aunque el otro sea más rápido o use un
// ataque con prioridad; desde el segundo, todo vuelve a ser como siempre.
import { describe, expect, it } from 'vitest';
import { PROB_AGARRADA_BLANCA, agarrada, iniciarCombate, resolverTurno, type EstadoCombate } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import type { DatosJuego, Movimiento } from '../src/core/modelo';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as BASE } from '../src/data/combate-prueba';
import { ISLAS } from '../src/data/islas';

// Un golpe que casi no hace daño, para que el combate dure, y otro igual con prioridad.
const TOQUE: Movimiento = { id: 'toque', nombre: 'Toque', tipo: 'comun', categoria: 'fisico', poder: 1, precision: 100, pp: 99 };
const RAPIDO: Movimiento = { ...TOQUE, id: 'rapido', nombre: 'Rápido', prioridad: 1 };
const D: DatosJuego = { ...BASE, movimientos: { ...BASE.movimientos, toque: TOQUE, rapido: RAPIDO } };

/** Uno contra uno: la tuya a `tuNivel` con Toque y la rival a `suNivel` con `suAtaque`. */
function combate(semilla: number, tuNivel: number, suNivel: number, suAtaque = 'toque'): EstadoCombate {
  const rng = crearRng(semilla);
  const una = (nivel: number, ataque: string) => ({ ...crearCriatura(D, 'c043-2', nivel, rng), movimientos: [{ id: ataque, pp: 99 }] });
  return iniciarCombate({ equipos: [[una(tuNivel, 'toque')], [una(suNivel, suAtaque)]], formato: 1, salvaje: false, control: ['jugador', 'jugador'], rng: crearRng(semilla + 1), experiencia: false }, D).estado;
}
const decisiones = { 0: [{ tipo: 'movimiento' as const, indice: 0, objetivo: { lado: 1 as const, hueco: 0 } }], 1: [{ tipo: 'movimiento' as const, indice: 0, objetivo: { lado: 0 as const, hueco: 0 } }] };
/** De qué lado es el primero que ataca en un turno. */
const primero = (e: EstadoCombate) => resolverTurno(e, decisiones, D).eventos.find((x) => x.tipo === 'usa')!.ref.lado;

describe('la agarrada del terrero', () => {
  it('en el verde se gana siempre y en el gris no se gana nunca', () => {
    for (let s = 1; s <= 30; s++) {
      const verde = agarrada(combate(s, 20, 20), 'verde');
      expect(verde.gana).toBe(true);
      expect(verde.estado.iniciativa).toBe(0);
      const gris = agarrada(combate(s, 20, 20), 'gris');
      expect(gris.gana).toBe(false);
      expect(gris.estado.iniciativa).toBe(1);
    }
  });

  it('en el blanco se gana más o menos la mitad de las veces', () => {
    let ganadas = 0;
    const n = 400;
    for (let s = 1; s <= n; s++) if (agarrada(combate(s, 20, 20), 'blanca').gana) ganadas++;
    expect(ganadas / n).toBeGreaterThan((PROB_AGARRADA_BLANCA - 10) / 100);
    expect(ganadas / n).toBeLessThan((PROB_AGARRADA_BLANCA + 10) / 100);
  });

  it('quien la gana ataca antes en el primer turno, aunque el otro sea más rápido o tenga prioridad', () => {
    // La rival, mucho más rápida y con un ataque con prioridad: sin agarrada, empieza ella.
    const e = combate(7, 10, 60, 'rapido');
    expect(primero(e)).toBe(1);
    expect(primero(agarrada(e, 'verde').estado)).toBe(0);
    // Y al revés: la tuya, mucho más rápida, pierde la agarrada y empieza la rival.
    const f = combate(7, 60, 10);
    expect(primero(f)).toBe(0);
    expect(primero(agarrada(f, 'gris').estado)).toBe(1);
  });

  it('desde el segundo turno manda otra vez la celeridad', () => {
    const e = agarrada(combate(9, 10, 60, 'rapido'), 'verde').estado;
    const tras1 = resolverTurno(e, decisiones, D).estado;
    expect(primero(tras1)).toBe(1);
  });

  it('solo antes del primer turno, y no cambia el estado que recibe', () => {
    const e = combate(3, 20, 20);
    const copia = structuredClone(e);
    agarrada(e, 'verde');
    expect(e).toEqual(copia);
    const tras1 = resolverTurno(e, decisiones, D).estado;
    expect(() => agarrada(tras1, 'verde')).toThrow();
  });

  it('la llevan los tres luchadores y la líder del terrero, y nadie más', () => {
    const con = Object.values(ISLAS)
      .flatMap((isla) => Object.entries(isla.entrenadores))
      .filter(([, d]) => d.agarrada)
      .map(([id]) => id)
      .sort();
    expect(con).toEqual(['lider-lucha', 'luchador-1', 'luchador-2', 'luchador-3']);
  });
});
