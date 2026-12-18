import { enjambre, jejen } from '../src/sistemas/combate/enjambre-taller';
import { chispa } from '../src/sistemas/combate/chispa-taller';
import { describe, expect, it, vi } from 'vitest';
import { Mesh, Vector3 } from 'three/webgpu';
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

describe('familias de animaciones', () => {
  it('las quince familias contienen 75 ataques reales y doce conservan su avance de contacto', () => {
    expect(ids).toHaveLength(75);
    expect(new Set(ids).size).toBe(75);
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

  it.each(['monteverde', 'laurisilva', 'espina-de-tunera', 'temblor', 'marejada', 'soplo-de-brasas', 'estruendo', 'cantazo', 'remojon', 'lapillo', 'chispa', 'alisio', 'polvareda', 'alud', 'permafrost'])('%s sincroniza cada receptor real una sola vez', (id) => {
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

it.each(['marejada', 'pleamar', 'mar-de-fondo', 'marea-toxica'])('%s se adelanta, falla o se abre sin dejarse atrás la espuma', (id) => {
  const efectos = new EfectosAtaque();
  const distancias: number[] = [];
  for (const resultado of ['acierto', 'inmune', 'fallo'] as const) {
    const t = new Toma(ficha(id), resultado, 0x3b82f6, 1, id);
    t.colocar(a, b);
    t.posar(t.reloj.impacto, efectos);
    expect(efectos.ola.grupo.visible).toBe(true);
    expect(efectos.acabado.malla.visible).toBe(false);
    distancias.push(efectos.ola.grupo.position.distanceTo(b));
    t.posar(t.reloj.total, efectos);
    expect(efectos.ola.grupo.visible).toBe(false);
  }
  expect(distancias[1]).toBeGreaterThan(distancias[0] + 1);
  expect(distancias[2]).toBeGreaterThan(distancias[0] + 1);
  efectos.dispose();
});

it('al fallar, tampoco alcanza el cuerpo con la cresta ancha, el rocío ni la espuma', () => {
  const efectos = new EfectosAtaque();
  const punto = new Vector3();
  for (const id of ['marejada', 'pleamar', 'mar-de-fondo', 'marea-toxica']) {
    for (const [desde, hasta] of [[a, b], [b, a], [new Vector3(0, 0.6, 0), new Vector3(2.5, 0.5, 0)]]) {
      const t = new Toma(ficha(id), 'fallo', 0x3b82f6, 1, id);
      t.colocar(desde, hasta);
      let distancia = Infinity;
      for (let i = 1; i < 24; i++) {
        t.posar(t.reloj.total * i / 24, efectos);
        const grupo = efectos.ola.grupo;
        if (!grupo.visible) continue;
        grupo.updateMatrixWorld(true);
        for (const hijo of grupo.children) {
          if (!(hijo instanceof Mesh)) continue;
          const pos = hijo.geometry.getAttribute('position');
          const color = hijo.geometry.getAttribute('color');
          for (let j = 0; j < pos.count; j++) {
            if (color.getW(j) < 0.45) continue;
            punto.fromBufferAttribute(pos, j).applyMatrix4(hijo.matrixWorld);
            distancia = Math.min(distancia, Math.hypot(punto.x - hasta.x, punto.z - hasta.z));
          }
        }
      }
      expect(distancia, id).toBeGreaterThan(0.68);
      expect(Number.isFinite(distancia)).toBe(true);
    }
  }
  efectos.dispose();
});

it('Espina de tunera respeta el suelo y solo estalla al confirmar un acierto', () => {
  const efectos = new EfectosAtaque();
  const geo = efectos.acabado.malla.geometry;
  const id = 'espina-de-tunera';
  for (const resultado of ['acierto', 'fallo', 'inmune'] as const) {
    const toma = new Toma(ficha(id), resultado, 0x900099, 1, id);
    toma.colocar(new Vector3(-2, 0.25, 2), new Vector3(2, 0.3, -2));
    const { prepara, ejecuta, impacto } = toma.reloj;
    toma.posar(prepara + ejecuta / 2, efectos);
    const vuelo = geo.drawRange.count;
    expect(vuelo).toBeGreaterThan(0);
    for (let i = 0; i < vuelo; i++) {
      expect(geo.getAttribute('position').getY(geo.index!.getX(i))).toBeGreaterThan(0);
    }
    toma.posar(impacto - 0.001, efectos);
    expect(geo.drawRange.count).toBe(vuelo);
    toma.posar(impacto, efectos);
    if (resultado === 'acierto') expect(geo.drawRange.count).toBeGreaterThan(vuelo);
    else expect(geo.drawRange.count).toBe(vuelo);
  }
  efectos.dispose();
});

it('Rodela rodea y deja visible a quien se protege en individuales y dobles', () => {
  const efectos = new EfectosAtaque();
  const sitios = [a, new Vector3(1, 0, 2), b, new Vector3(-1, 0, -2)];
  const luchadores = sitios.map(() => ({ alto: 1.25, extra: new Vector3(), estira: 0 }));
  for (const formato of [1, 2]) for (const lado of [0, 1] as const) {
    for (const hueco of [0, 1] as const) {
      if (hueco >= formato) continue;
      const combate = Object.assign(Object.create(Combate.prototype), {
        formato, efectos, luchadores, cola: [], sitio: (i: number) => sitios[i],
        ctx: { tiempo: { escala: 1 } },
      });
      const ref = { lado, hueco };
      combate.mostrarEventos([{ tipo: 'usa', movimiento: 'rodela', nombre: 'Cronti', ref },
        { tipo: 'protege', nombre: 'Cronti', ref }]);
      const paso = combate.cola[0];
      paso.empezar();
      paso.animar(paso.minimo / paso.duracion);
      const geo = efectos.acabado.malla.geometry;
      expect(efectos.acabado.malla.visible).toBe(true);
      const origen = sitios[2 * lado + hueco], sentido = lado ? 1 : -1;
      const pos = geo.getAttribute('position');
      let cerca = Infinity, lejos = -Infinity;
      for (let j = 0; j < geo.drawRange.count; j++) {
        const d = (pos.getZ(geo.index!.getX(j)) - origen.z) * sentido;
        cerca = Math.min(cerca, d);
        lejos = Math.max(lejos, d);
      }
      expect(cerca).toBeLessThan(-0.7);
      expect(lejos).toBeGreaterThan(0.7);
      expect(cerca + lejos).toBeCloseTo(0);
      const color = geo.getAttribute('color');
      const centro = Array.from({ length: geo.drawRange.count }, (_, i) => geo.index!.getX(i))
        .filter(i => Math.abs(pos.getX(i) - origen.x) < 0.1 && Math.abs(pos.getY(i) - 0.675) < 0.1);
      expect(centro.length).toBeGreaterThan(0);
      expect(centro.every(i => color.getW(i) < 0.12)).toBe(true);
      paso.animar(1);
    }
  }
  efectos.dispose();
});

it.each(Object.entries({ chispa, enjambre, jejen }))('%s se limita al taller y permite rebobinar en ambos sentidos', (id, dibujo) => {
  const taller = new EfectosAtaque(), partida = new EfectosAtaque();
  taller.acabado.ensayos.set(id, dibujo);
  for (const resultado of ['acierto', 'fallo', 'inmune'] as const) {
    for (const [desde, hasta] of [[a, b], [b, a]]) {
      const t = new Toma(ficha(id), resultado, 0xffaa11, 1, id, true);
      t.colocar(desde, hasta);
      const geo = taller.acabado.malla.geometry;
      t.posar(t.reloj.impacto, taller);
      expect(taller.acabado.malla.visible).toBe(true);
      const original = geo.getAttribute('position').array.slice(0, 60);
      t.posar(t.reloj.impacto, partida);
      if (id !== 'chispa') expect(partida.acabado.malla.visible).toBe(false);
      expect(partida.acabado.malla.geometry.getAttribute('position').array.slice(0, 60)).not.toEqual(original);
      for (let i = 0; i <= 30; i++) {
        t.posar(t.reloj.total * i / 30, taller);
        expect(geo.drawRange.count).toBeLessThanOrEqual(geo.index!.count);
        expect(geo.getAttribute('position').array.every(Number.isFinite)).toBe(true);
      }
      expect(taller.acabado.malla.visible).toBe(false);
      t.posar(t.reloj.impacto, taller);
      expect(geo.getAttribute('position').array.slice(0, 60)).toEqual(original);
    }
  }
  taller.dispose();
  partida.dispose();
});
