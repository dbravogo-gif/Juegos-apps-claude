import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Scene } from 'three';
import { Motor } from '../src/motor/motor';
import { Combate } from '../src/sistemas/combate/combate';

// El motor entrega el tiempo de juego ya acelerado. Usamos el combate sin montar la escena ni la red.
async function simular(fase: 'menu' | 'espera', escala: number, segundos: number, corte: 'propio' | 'rival' | null = null) {
  const motor = new Motor(new Scene(), new PerspectiveCamera(), 'bajo', 67);
  motor.ctx.tiempo.escala = escala;
  const reto = { canal: { corte: () => corte }, limite: 30, espera: 0, canon: { pendientes: [] }, lado: 1, suyas: new Map(), final: null };
  const combate: Combate = Object.assign(Object.create(Combate.prototype), {
    ctx: motor.ctx, fase, reto, reloj: 0, cola: [], texto: {}, arena: { visible: false },
    relojReto: { classList: { toggle() {} } },
    animarLuchadores() {}, animarParticulas() {},
  });
  await motor.iniciar([class {
    static readonly id = 'prueba';
    static readonly deps = [];
    init() {}
    dispose() {}
    actualizar(dt: number) { combate.actualizar(dt); }
  }]);
  for (let i = 0; i < segundos * 60; i++) motor.fotograma(1 / 60);
  return reto;
}

describe.each([1, 1.5, 2])('reloj de los retos a ×%s', (escala) => {
  it('tras diez segundos quedan veinte para elegir', async () => {
    expect((await simular('menu', escala, 10)).limite).toBeCloseTo(20);
  });

  it('durante un corte sigue el reloj de elección y se suspende la espera de jugada', async () => {
    expect((await simular('menu', escala, 10, 'propio')).limite).toBeCloseTo(20);
    expect((await simular('espera', escala, 10, 'rival')).espera).toBe(0);
  });

  it('tras un minuto sigue esperando al rival', async () => {
    const reto = await simular('espera', escala, 60);
    expect(reto.espera).toBeCloseTo(60);
    expect(reto.final).toBeNull();
  });
});
