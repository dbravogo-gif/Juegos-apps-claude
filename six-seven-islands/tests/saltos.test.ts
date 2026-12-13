// El seguir a saltitos de la compañera (autor, 2026-12-13).
import { describe, expect, it } from 'vitest';
import { ALTO_SALTO, RETRASO_SALTO, Saltos, T_AGACHADA, T_VUELO } from '../src/sistemas/companera/saltos';

const DT = 1 / 60;
/** El jugador anda a 5,5 casillas por segundo, como en el juego. */
const ANDA = 5.5 * DT;

function correr(s: Saltos, segundos: number, anda: number) {
  const poses = [];
  for (let i = 0; i < Math.round(segundos / DT); i++) poses.push(s.avanzar(DT, anda));
  return poses;
}

describe('saltos de la compañera', () => {
  it('parado desde el principio no se mueve ni cambia de tamaño', () => {
    const p = correr(new Saltos(), 2, 0);
    for (const x of p) expect(x).toMatchObject({ retraso: 0, alto: 0, sy: 1, fase: 'espera' });
  });

  it('andando salta una y otra vez, sin quedarse demasiado atrás ni salir de sus límites', () => {
    const p = correr(new Saltos(), 4, ANDA);
    const saltos = p.filter((x, i) => x.fase === 'vuelo' && p[i - 1]?.fase !== 'vuelo').length;
    expect(saltos).toBeGreaterThanOrEqual(6);
    expect(saltos).toBeLessThanOrEqual(12);
    // Más de una casilla de retraso, ya agachada; nunca más de dos.
    expect(Math.max(...p.map((x) => x.retraso))).toBeLessThan(RETRASO_SALTO + 5.5 * T_AGACHADA + 0.2);
    expect(Math.min(...p.map((x) => x.sy))).toBeGreaterThan(0.55);
    expect(Math.max(...p.map((x) => x.sy))).toBeLessThan(1.2);
    expect(Math.max(...p.map((x) => x.alto))).toBeLessThanOrEqual(ALTO_SALTO + 1e-9);
  });

  it('se hace más pequeña según se acerca el salto, y se agacha del todo justo antes', () => {
    const p = correr(new Saltos(), 1.5, ANDA);
    for (const x of p) {
      // Nunca mayor que lo que le toca por lo cerca que está del salto (recién caída, aún más apretada).
      if (x.fase === 'espera') expect(x.sy).toBeLessThanOrEqual(1 - 0.25 * Math.min(1, x.retraso) + 1e-9);
      else if (x.fase === 'agachada') expect(x.sy).toBeLessThan(0.8);
    }
    // Y llega a estar bastante más pequeña que al principio.
    expect(Math.min(...p.map((x) => x.sy))).toBeLessThan(0.7);
  });

  it('en el aire sube y baja, y al caer ha alcanzado el sitio de seguir', () => {
    const s = new Saltos();
    let en = false;
    let max = 0;
    let retrasoAlSalir = 0;
    for (let i = 0; i < 400; i++) {
      const x = s.avanzar(DT, ANDA);
      if (x.fase === 'vuelo') {
        if (!en) retrasoAlSalir = x.retraso;
        en = true;
        max = Math.max(max, x.alto);
      } else if (en) {
        // Al caer, lo que ya ha vuelto a alejarse el jugador en lo que queda del fotograma.
        expect(x.retraso).toBeLessThan(0.2);
        expect(max).toBeGreaterThan(ALTO_SALTO * 0.8);
        expect(retrasoAlSalir).toBeGreaterThanOrEqual(RETRASO_SALTO - 0.01);
        return;
      }
    }
    throw new Error('no llegó a saltar');
  });

  it('al parar, da un último salto si se había quedado lejos y acaba pegada y a su tamaño', () => {
    const s = new Saltos();
    correr(s, 1, ANDA);
    const p = correr(s, 1, 0);
    const ultima = p[p.length - 1]!;
    expect(ultima).toMatchObject({ retraso: 0, alto: 0, fase: 'espera' });
    expect(ultima.sy).toBeCloseTo(1, 5);
  });

  it('un paso suelto no la hace saltar: se arrima y ya', () => {
    const s = new Saltos();
    const p = [...correr(s, 0.06, ANDA), ...correr(s, 1, 0)];
    expect(p.some((x) => x.fase !== 'espera')).toBe(false);
    expect(p[p.length - 1]!.retraso).toBe(0);
  });

  it('reiniciar la deja a cero y quieta', () => {
    const s = new Saltos();
    correr(s, 0.3, ANDA);
    s.reiniciar();
    expect(s.avanzar(DT, 0)).toMatchObject({ retraso: 0, alto: 0, sy: 1, fase: 'espera' });
  });

  it('el salto entero dura lo que dicen las constantes (agachada y vuelo)', () => {
    const s = new Saltos();
    let t = 0;
    let fase = '';
    const duran: Record<string, number> = { agachada: 0, vuelo: 0 };
    for (let i = 0; i < 400 && t < 3; i++, t += DT) {
      const x = s.avanzar(DT, ANDA);
      if (x.fase !== 'espera') duran[x.fase]! += DT;
      fase = x.fase;
      if (fase === 'espera' && duran.vuelo! > 0) break;
    }
    expect(duran.agachada).toBeCloseTo(T_AGACHADA, 1);
    expect(duran.vuelo).toBeCloseTo(T_VUELO, 1);
  });
});
