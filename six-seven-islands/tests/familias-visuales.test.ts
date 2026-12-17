import { describe, expect, it, vi } from 'vitest';
import { Vector3 } from 'three/webgpu';
import type { Evento } from '../src/core/combate';
import { presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../src/data/presentacion-ataques';
import { Combate } from '../src/sistemas/combate/combate';
import { EfectosAtaque } from '../src/sistemas/combate/efectos-ataque';
import { FAMILIAS, familiaDe } from '../src/sistemas/combate/familias';
import { Toma } from '../src/sistemas/combate/toma';

const ids = Object.values(FAMILIAS).flat();
const a = new Vector3(-2, 0.6, 2), b = new Vector3(2, 0.75, -2);
const ficha = (id: string) => presentacion(datos.movimientos[id], PRESENTACION_ATAQUES);

describe('primera tanda de animaciones', () => {
  it('las seis familias contienen 37 ataques reales y doce conservan su avance de contacto', () => {
    expect(ids).toHaveLength(37);
    expect(new Set(ids).size).toBe(37);
    expect(ids.filter((id) => ficha(id).forma === 'contacto')).toEqual([...FAMILIAS.corte, ...FAMILIAS.mordisco]);
    for (const id of ids) expect(datos.movimientos[id]?.id).toBe(id);
  });

  it.each(Object.keys(FAMILIAS))('la familia %s se dibuja en ambos sentidos, también al rebobinar y saltar', (nombre) => {
    const efectos = new EfectosAtaque();
    const malla = efectos.acabado.malla;
    const geo = malla.geometry;
    for (const id of ids.filter((m) => familiaDe(m) === nombre)) {
      for (const resultado of ['acierto', 'fallo', 'inmune'] as const) {
        for (const [desde, hasta] of [[a, b], [b, a]]) {
          const toma = new Toma(ficha(id), resultado, 0x4ab3ee, 2, id);
          toma.colocar(desde, hasta);
          const { prepara, ejecuta, impacto, pausa, reacciona, total } = toma.reloj;
          for (const t of [prepara / 2, prepara + ejecuta * 0.65, impacto, impacto + pausa + reacciona * 0.3, total, impacto, 0]) {
            toma.posar(t, efectos);
            efectos.pintar(0);
            expect(efectos.ola.grupo.visible).toBe(false);
            if (t <= prepara || t === total || (toma.p.forma === 'contacto' && resultado !== 'acierto')) expect(malla.visible).toBe(false);
            if (t === impacto && resultado === 'acierto') expect(malla.visible).toBe(true);
            if (malla.visible) {
              expect(geo.drawRange.count).toBeGreaterThan(0);
              expect(geo.drawRange.count).toBeLessThanOrEqual(geo.index!.count);
              expect(geo.getAttribute('position').array.every(Number.isFinite)).toBe(true);
            }
          }
        }
      }
    }
    expect(malla.geometry).toBe(geo);
    efectos.dispose();
  });

  it('el laboratorio puede pasar de ola a corte y a un ataque sin acabado sin dejar residuos', () => {
    const efectos = new EfectosAtaque();
    for (const id of ['marejada', 'naife', 'topetazo']) {
      const t = new Toma(ficha(id), 'acierto', 0x64ffdd, 1, id);
      t.colocar(a, b);
      t.posar(t.reloj.impacto, efectos);
      expect(efectos.ola.grupo.visible).toBe(id === 'marejada');
      expect(efectos.acabado.malla.visible).toBe(id === 'naife');
    }
    efectos.limpiar();
    expect(efectos.acabado.malla.visible || efectos.ola.grupo.visible).toBe(false);
    efectos.dispose();
  });

  it.each(['temblor', 'marejada', 'soplo-de-brasas', 'estruendo', 'cantazo'])('%s sincroniza cada receptor real una sola vez', (id) => {
    const efectos = new EfectosAtaque();
    const pintarVida = vi.fn(), emit = vi.fn();
    const luchadores = Array.from({ length: 4 }, () => ({ alto: 1, extra: new Vector3(), estira: 0 }));
    const combate = Object.assign(Object.create(Combate.prototype), {
      ctx: { tiempo: { escala: 1 }, eventos: { emit } }, formato: 2, efectos, luchadores, pintarVida, cola: [],
    });
    const lista: Evento[] = [{ tipo: 'usa', ref: { lado: 0, hueco: 0 }, movimiento: id, nombre: 'Cronti' }];
    const blancos = ficha(id).sobre === 'rivales' ? [0, 1] : [1];
    for (const hueco of blancos) lista.push({ tipo: 'danio', ref: { lado: 1, hueco }, cantidad: 10, vida: 12, vidaMax: 22,
      eficacia: 1, critico: false, causa: 'golpe' });
    combate.mostrarEventos(lista);
    expect(combate.cola).toHaveLength(1);
    const paso = combate.cola[0];
    paso.empezar();
    paso.animar(0.1);
    expect(pintarVida).not.toHaveBeenCalled();
    paso.animar(paso.minimo / paso.duracion);
    expect(id === 'marejada' ? efectos.ola.grupo.visible : efectos.acabado.malla.visible).toBe(true);
    paso.animar(1);
    expect(pintarVida).toHaveBeenCalledTimes(blancos.length);
    for (const hueco of blancos) expect(pintarVida).toHaveBeenCalledWith(2 + hueco, 12, 22);
    expect(emit).toHaveBeenCalledTimes(1);
    expect(luchadores.every((l) => l.extra.length() === 0 && l.estira === 0)).toBe(true);
    expect(efectos.acabado.malla.visible || efectos.ola.grupo.visible).toBe(false);
    efectos.dispose();
  });
});
