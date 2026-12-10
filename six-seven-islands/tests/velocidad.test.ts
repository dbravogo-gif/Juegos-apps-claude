// La velocidad del juego (autor, 2026-12-10): ×1, ×1,5 o ×2. El motor multiplica el tiempo de juego
// sin pasarse del tope de pasos por fotograma, y la opción da la vuelta.
import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Scene } from 'three';
import { Motor, PASO_FIJO, type Subsistema } from '../src/motor/motor';
import { VELOCIDADES, siguienteVelocidad, textoVelocidad } from '../src/sistemas/menu/velocidad';

async function pasosEnUnSegundo(escala: number, fps = 60): Promise<{ pasos: number; dts: number }> {
  let pasos = 0;
  let dts = 0;
  const motor = new Motor(new Scene(), new PerspectiveCamera(), 'bajo', 67);
  await motor.iniciar([
    class implements Subsistema {
      static readonly id = 'contador';
      static readonly deps: readonly string[] = [];
      init() {}
      pasoFijo() {
        pasos++;
      }
      actualizar(dt: number) {
        dts += dt;
      }
      dispose() {}
    },
  ]);
  motor.ctx.tiempo.escala = escala;
  for (let i = 0; i < fps; i++) motor.fotograma(1 / fps);
  return { pasos, dts };
}

describe('velocidad del juego', () => {
  it('a ×1,5 y ×2 pasa 1,5 y 2 veces más tiempo de juego por segundo real', async () => {
    for (const v of VELOCIDADES) {
      const { pasos, dts } = await pasosEnUnSegundo(v);
      expect(Math.abs(pasos - 60 * v)).toBeLessThanOrEqual(1);
      expect(dts).toBeCloseTo(v, 6);
    }
  });

  it('con pocos FPS el tope va sobre el tiempo real: tras una pausa larga no se dispara', async () => {
    const { pasos } = await pasosEnUnSegundo(2, 2);
    // Dos fotogramas de medio segundo: el tope deja 5 pasos reales cada uno, por 2.
    expect(pasos).toBeLessThanOrEqual(2 * 5 * 2 + 1);
    expect(PASO_FIJO).toBeGreaterThan(0);
  });

  it('la opción va de ×1 a ×1,5, a ×2 y vuelve a ×1', () => {
    expect(VELOCIDADES).toEqual([1, 1.5, 2]);
    expect([1, 1.5, 2].map(siguienteVelocidad)).toEqual([1.5, 2, 1]);
    expect(VELOCIDADES.map(textoVelocidad)).toEqual(['×1', '×1,5', '×2']);
  });
});
