import { describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three/webgpu';
import type { Evento } from '../src/core/combate';
import { presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../src/data/presentacion-ataques';
import { Combate } from '../src/sistemas/combate/combate';
import { gestoEn, tiempos } from '../src/sistemas/combate/secuencia';
import { ESTILOS, SenalEstado, type Senal } from '../src/sistemas/combate/tiniebla';

const ficha = presentacion(datos.movimientos.tiniebla, PRESENTACION_ATAQUES);
const ref = { lado: 1, hueco: 1 } as const;

describe('señales de estado', () => {
  it.each(Object.keys(ESTILOS) as Senal[])('%s se puede rebobinar y ocultar sin recalcular el combate', (estado) => {
    const senal = new SenalEstado();
    const reloj = tiempos(1, 2);
    const geo = senal.malla.geometry;
    const dibujar = (t: number) => senal.animar(estado, gestoEn(ficha, reloj, t, 'acierto'));
    senal.colocar(new Vector3(3, 0.62, -2));
    dibujar(reloj.impacto);
    expect(senal.malla.position.toArray()).toEqual([3, 0, -2]);
    expect(senal.malla.visible).toBe(true);
    const posiciones = geo.getAttribute('position').array.slice();
    const n = geo.drawRange.count;
    expect(n).toBeGreaterThanOrEqual(ESTILOS[estado].velos * 40 * 3 * 6);
    expect(n).toBeLessThanOrEqual(geo.index!.count);
    expect(posiciones.every(Number.isFinite)).toBe(true);
    dibujar(reloj.total);
    expect(senal.malla.visible).toBe(false);
    dibujar(reloj.prepara + 0.025);
    dibujar(reloj.impacto);
    expect(geo.getAttribute('position').array).toEqual(posiciones);
    expect(senal.malla.geometry).toBe(geo);
    dibujar(0);
    expect(senal.malla.visible).toBe(false);
    senal.dispose();
  });

  it.each([false, true])('la cola respeta el receptor del evento, su chip y el modo clásico %s', (clasico) => {
    const senal = new SenalEstado();
    const dibujar = vi.spyOn(senal, 'animar');
    const pintarChips = vi.fn();
    const combate = Object.assign(Object.create(Combate.prototype), {
      clasico, cola: [], senal, pintarChips, estadoVisto: [null, null, null, null],
      ctx: { tiempo: { escala: 1 } }, luchadores: [], sitio: (i: number) => new Vector3(i, 0, 0),
    });
    const eventos: Evento[] = [
      { tipo: 'sinEfecto', ref, nombre: 'Camwee' },
      { tipo: 'estado', ref, estado: 'quemado', nombre: 'Camwee' },
      { tipo: 'cegado', ref: { lado: 0, hueco: 1 }, nombre: 'Punchemo' },
      { tipo: 'estado', ref: { lado: 0, hueco: 0 }, estado: 'colera', nombre: 'Pitohui' },
    ];
    combate.mostrarEventos(eventos);
    expect(combate.cola).toHaveLength(4);
    expect(combate.cola[0].animar).toBeUndefined();
    for (const [j, puesto] of [3, 1, 0].entries()) {
      const paso = combate.cola[j + 1];
      paso.empezar();
      paso.animar(0.55);
      expect(senal.malla.visible).toBe(!clasico);
      if (!clasico) {
        expect(senal.malla.position.x).toBe(puesto);
        expect(dibujar).toHaveBeenLastCalledWith(['quemado', 'ceguera', 'colera'][j], expect.anything());
      }
      paso.animar(1);
      expect(senal.malla.visible).toBe(false);
    }
    expect(pintarChips).toHaveBeenCalledExactlyOnceWith(3);
    expect(combate.estadoVisto).toEqual([null, null, null, 'quemado']);
    senal.dispose();
  });
});
