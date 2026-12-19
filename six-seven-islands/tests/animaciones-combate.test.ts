import { describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three/webgpu';
import type { Evento } from '../src/core/combate';
import { presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../src/data/presentacion-ataques';
import { Combate } from '../src/sistemas/combate/combate';
import { EfectosAtaque, TOPE_PARTICULAS } from '../src/sistemas/combate/efectos-ataque';
import { Ola } from '../src/sistemas/combate/ola';
import { resultadoVisual, tiempos, type Golpe } from '../src/sistemas/combate/secuencia';
import { Toma } from '../src/sistemas/combate/toma';

const atacante = { lado: 0, hueco: 0 } as const;
const uso: Evento = { tipo: 'usa', movimiento: 'topetazo', ref: atacante, nombre: 'Punchemo' };
const golpe = (hueco: number): Golpe => ({
  tipo: 'danio', ref: { lado: 1, hueco }, cantidad: 10, vida: 12, vidaMax: 22,
  eficacia: 1, critico: false, causa: 'golpe',
});
const inicio = new Vector3(-2, 0.6, 2);
const fin = new Vector3(2, 0.7, -2);
const ficha = (id: string) => presentacion(datos.movimientos[id], PRESENTACION_ATAQUES);

describe('presentación de los ataques', () => {
  it.each([1, 1.5, 2])('a ×%s conserva los 50 ms de impacto en las tres intensidades', (v) => {
    for (const n of [1, 2, 3]) expect(tiempos(n, v).pausa / v).toBeGreaterThanOrEqual(0.05);
  });

  it('solo toma los blancos reales de esta acción, sin incluir rebote ni el turno siguiente', () => {
    const eventos: Evento[] = [uso, golpe(1), { ...golpe(0), causa: 'retroceso', ref: atacante },
      { tipo: 'sinEfecto', ref: golpe(0).ref, nombre: 'Camwee' }, uso, golpe(0)];
    const original = structuredClone(eventos);
    const r = resultadoVisual(eventos, 0);
    expect(r.golpes).toEqual([golpe(1)]);
    expect(r.blancos).toEqual([golpe(1).ref]);
    expect(r.desenlace).toBe('acierto');
    expect(eventos).toEqual(original);
  });

  it('distingue un fallo de la protección y la inmunidad', () => {
    for (const tipo of ['falla', 'fallaCiego', 'sinEfecto', 'protegido'] as const) {
      const r = resultadoVisual([uso, { tipo, ref: golpe(1).ref, nombre: 'Pitohui' }], 0);
      expect(r.desenlace).toBe(tipo.startsWith('falla') ? 'fallo' : 'inmune');
      expect(r.golpes).toHaveLength(0);
    }
  });

  it('la vida y el sonido de impacto cambian una sola vez en el paso de contacto, también al adelantarlo', () => {
    const pintarVida = vi.fn();
    const emit = vi.fn();
    const efectos = new EfectosAtaque();
    const luchadores = Array.from({ length: 4 }, () => ({ alto: 1, extra: new Vector3(), estira: 0 }));
    const combate = Object.assign(Object.create(Combate.prototype), {
      ctx: { tiempo: { escala: 2 }, eventos: { emit } }, formato: 2, efectos, luchadores, pintarVida, cola: [],
    });
    const eventos = [uso, golpe(1)];
    const antes = structuredClone(eventos);
    combate.mostrarEventos(eventos);
    expect(combate.cola).toHaveLength(1);
    const paso = combate.cola[0];
    paso.empezar();
    paso.animar(0.18);
    expect(pintarVida).not.toHaveBeenCalled();
    paso.animar(paso.minimo / paso.duracion);
    expect(luchadores[3].extra.length()).toBeGreaterThan(0);
    expect(luchadores[2].extra.length()).toBe(0);
    paso.animar(1);
    expect(pintarVida).toHaveBeenCalledExactlyOnceWith(3, 12, 22);
    expect(emit).toHaveBeenCalledExactlyOnceWith('sonido:tocar', { nombre: 'golpe' });
    expect(luchadores.every((l) => l.extra.length() === 0 && l.estira === 0)).toBe(true);
    expect(eventos).toEqual(antes);
    efectos.dispose();
  });

  it('Pálpito concentra su energía y después llega al mismo punto de contacto que Topetazo', () => {
    const efectos = new EfectosAtaque();
    const toma = new Toma(ficha('palpito'), 'acierto', 0xbb47de, 1);
    toma.colocar(inicio, fin);
    toma.posar(toma.reloj.prepara, efectos);
    efectos.pintar(0);
    expect(efectos.malla.count).toBeGreaterThan(0);
    expect(toma.avance.x).toBeLessThan(0);
    toma.posar(toma.reloj.impacto, efectos);
    expect(inicio.clone().add(toma.avance).distanceTo(fin)).toBeLessThan(1);
    efectos.dispose();
  });

  it('los movimientos pendientes y la alternativa clásica mantienen los pasos anteriores', () => {
    for (const [movimiento, clasico] of [['enjambre', false], ['monteverde', true], ['marejada', true], ['topetazo', true]] as const) {
      const combate = Object.assign(Object.create(Combate.prototype), { clasico, cola: [] });
      combate.mostrarEventos([{ ...uso, movimiento }, golpe(0)]);
      expect(combate.cola).toHaveLength(2);
      expect(combate.cola[1].sonido).toBe('golpe');
    }
  });

  it('las chispas reutilizan geometría y material y respetan el tope incluso en una ráfaga', () => {
    const efectos = new EfectosAtaque();
    const { material, geometry } = efectos.malla;
    for (let i = 0; i < 80; i++) efectos.estallar(fin, 0xff9966);
    efectos.pintar(0.08);
    expect(efectos.malla.count).toBeGreaterThan(0);
    expect(efectos.malla.count).toBeLessThanOrEqual(TOPE_PARTICULAS);
    efectos.pintar(0.7);
    expect(efectos.malla.visible).toBe(false);
    expect(efectos.malla.material).toBe(material);
    expect(efectos.malla.geometry).toBe(geometry);
    efectos.dispose();
  });

  it('una ola viaja por el suelo y se disipa sin dejar al rival desplazado ni generar un rayo', () => {
    const efectos = new EfectosAtaque();
    const ola = new Ola();
    const posiciones = [];
    for (const resultado of ['acierto', 'inmune', 'fallo'] as const) {
      const toma = new Toma(ficha('marejada'), resultado, 0x3b82f6, 1);
      toma.colocar(inicio, fin);
      ola.colocar(inicio, fin, resultado);
      for (const t of [0, toma.reloj.prepara, toma.reloj.impacto, toma.reloj.total]) {
        const fase = toma.posar(t, efectos);
        ola.animar(fase, resultado);
        efectos.pintar(0);
        expect(efectos.malla.count).toBe(0);
        if (t === toma.reloj.impacto) {
          expect(ola.grupo.visible).toBe(true);
          expect(ola.grupo.position.y).toBe(0);
          posiciones.push(ola.grupo.position.distanceTo(fin));
          if (resultado !== 'acierto') expect(toma.rechazo.length()).toBe(0);
        }
      }
      expect(ola.grupo.visible).toBe(false);
      expect(toma.avance.length() + toma.rechazo.length()).toBe(0);
    }
    expect(posiciones[1]).toBeGreaterThan(posiciones[0] + 1);
    expect(posiciones[2]).toBeGreaterThan(posiciones[0] + 1);
    ola.dispose();
    efectos.dispose();
  });
});

it('todos los contactos vuelven a reposo desde ambos lados, también si se interrumpen', () => {
  const efectos = new EfectosAtaque();
  const contactos = Object.keys(datos.movimientos).map(ficha).filter((p) => p.forma === 'contacto');
  expect(contactos.length).toBeGreaterThan(0);
  for (const p of contactos) {
    for (const resultado of ['acierto', 'fallo', 'inmune'] as const) {
      for (const [desde, hasta] of [[inicio, fin], [fin, inicio]]) {
        const toma = new Toma(p, resultado, 0xffc241, 2);
        toma.colocar(desde, hasta);
        for (const t of [0, toma.reloj.prepara, toma.reloj.impacto * 0.8, toma.reloj.impacto, toma.reloj.total]) {
          toma.posar(t, efectos);
          efectos.pintar(0);
          expect(efectos.malla.count).toBeLessThanOrEqual(TOPE_PARTICULAS);
          if (resultado !== 'acierto') expect(toma.rechazo.length()).toBe(0);
        }
        expect(efectos.malla.count).toBe(0);
        expect(toma.avance.length() + toma.rechazo.length()).toBe(0);
      }
    }
  }
  efectos.dispose();
});

describe('acciones de recuperación y defensa', () => {
  const objetivo = { lado: 1, hueco: 0 } as const;
  const cura: Evento = { tipo: 'curacion', ref: atacante, cantidad: 8, vida: 12, vidaMax: 20 };
  it.each(['respiro', 'remanso'])('%s requiere Vida recuperada por quien lo usó', (movimiento) => {
    const accion = { ...uso, movimiento };
    expect(resultadoVisual([accion], 0).desenlace).toBe('fallo');
    expect(resultadoVisual([accion, { ...cura, ref: objetivo }], 0).desenlace).toBe('fallo');
    expect(resultadoVisual([accion, cura], 0).desenlace).toBe('acierto');
  });
  it('solo despliega Rodela si el motor confirma la protección', () => {
    const accion = { ...uso, movimiento: 'rodela' };
    expect(resultadoVisual([accion], 0).desenlace).toBe('fallo');
    expect(resultadoVisual([accion, { tipo: 'protege', ref: atacante, nombre: 'Cronti' }], 0).desenlace).toBe('acierto');
  });
  it('una bajada nula no convierte la inmunidad en un impacto', () => {
    const r = resultadoVisual([{ ...uso, movimiento: 'mirada-fija' },
      { tipo: 'etapa', ref: objetivo, nombre: 'Cronti', estadistica: 'escudo', cambio: 0 },
      { tipo: 'sinEfecto', ref: objetivo, nombre: 'Cronti' }], 0);
    expect(r.desenlace).toBe('inmune');
  });
});
