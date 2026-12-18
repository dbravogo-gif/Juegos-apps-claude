import { describe, expect, it, vi } from 'vitest';
import { Mesh, PerspectiveCamera, Vector3 } from 'three/webgpu';
import type { Esqueleto } from '../src/arte/huesos';
import { presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../src/data/presentacion-ataques';
import { EfectosAtaque } from '../src/sistemas/combate/efectos-ataque';
import { disponer, ENCAJES } from '../src/sistemas/combate/encaje';
import { FAMILIAS } from '../src/sistemas/combate/familias';
import { postura } from '../src/sistemas/combate/postura';
import { Toma } from '../src/sistemas/combate/toma';

const tomar = (id: string, resultado: 'acierto' | 'fallo' | 'inmune' = 'acierto') =>
  new Toma(presentacion(datos.movimientos[id], PRESENTACION_ATAQUES), resultado, 0xff9a26, 1, id);
const origen = new Vector3(-2, 0.6, 3), destino = new Vector3(3, 0.8, -4);
const fuegos = [...FAMILIAS.brasas, 'lluvia-de-lava'];

describe('encuadre del mordisco', () => {
  it('reserva espacio en pantalla en ambos sentidos, incluso al acercarse a cámara', () => {
    const efectos = new EfectosAtaque();
    for (const fondo of ['combate-exterior', 'gc-pinar', 'combate-gimnasio']) {
      const e = ENCAJES[fondo];
      for (const aspecto of [16 / 9, 16 / 10]) {
        const d = disponer(e.uno, e.horizonte, aspecto, 16 / 9, 30);
        const camara = new PerspectiveCamera(30, aspecto);
        camara.position.set(...d.camara);
        camara.lookAt(...d.mira);
        camara.updateMatrixWorld(true);
        const sitios = d.sitios.map((s) => new Vector3(s.x, 0.62 * s.escala, s.z));
        const x = (p: Vector3) => p.clone().project(camara).x;
        for (const lado of [0, 1]) {
          const a = sitios[lado], b = sitios[1 - lado];
          const toma = tomar('dentellada');
          toma.colocar(a, b);
          for (const t of [0.6, 0.83, 1]) {
            toma.posar(toma.reloj.prepara + t * toma.reloj.ejecuta, efectos);
            const cuerpo = a.clone().add(toma.avance);
            // El margen contempla el ancho del atacante y el del arco de los dientes.
            const ancho = (p: Vector3, r: number) => Math.abs(x(p.clone().setX(p.x + r)) - x(p));
            const minimo = ancho(cuerpo, a.y * 1.16) + ancho(b, b.y * 1.49);
            expect(Math.abs(x(cuerpo) - x(b)), fondo).toBeGreaterThan(minimo);
          }
          toma.posar(toma.reloj.total, efectos);
          expect(toma.avance.length()).toBe(0);
        }
      }
    }
    efectos.dispose();
  });

  it('si los dos puestos ya están juntos no acerca más al atacante ni muestra un golpe falso', () => {
    const efectos = new EfectosAtaque();
    for (const id of FAMILIAS.mordisco) {
      for (const resultado of ['acierto', 'inmune'] as const) {
        const toma = tomar(id, resultado);
        toma.colocar(origen, new Vector3(-1, 0.7, -2));
        toma.posar(toma.reloj.impacto, efectos);
        expect(toma.avance.length()).toBe(0);
        expect(efectos.acabado.malla.visible).toBe(resultado === 'acierto');
      }
    }
    efectos.dispose();
  });
});

describe('fuego', () => {
  it('reutiliza una sola malla de llamas y reproduce el mismo fotograma al volver atrás', () => {
    const efectos = new EfectosAtaque();
    const base = efectos.acabado.malla;
    expect(base.children).toHaveLength(0);
    for (const id of fuegos) {
      const toma = tomar(id);
      toma.colocar(origen, destino);
      const { prepara, ejecuta, impacto, pausa, reacciona, total } = toma.reloj;
      const t = prepara + ejecuta * 0.63;
      toma.posar(t, efectos);
      const malla = base.children[0] as Mesh;
      const g = malla.geometry;
      const datos = () => Array.from(g.getAttribute('position').array.slice(0, g.drawRange.count * 2));
      const antes = datos();
      for (const instante of [impacto, impacto + pausa + reacciona * 0.25, impacto + pausa + reacciona * 0.84]) {
        toma.posar(instante, efectos);
        expect(malla.visible).toBe(true);
        expect(g.drawRange.count).toBeLessThanOrEqual(g.index!.count);
        expect(datos().every(Number.isFinite)).toBe(true);
      }
      toma.posar(t, efectos);
      expect(datos()).toEqual(antes);
      toma.posar(total, efectos);
      expect(malla.visible || base.visible).toBe(false);
    }
    expect(base.children).toHaveLength(1);
    const liberar = vi.spyOn((base.children[0] as Mesh).geometry, 'dispose');
    efectos.dispose();
    expect(liberar).toHaveBeenCalledOnce();
  });

  it('conserva el dibujo del lanzamiento sin explosión ni retroceso en los fallos y bloqueos', () => {
    const efectos = new EfectosAtaque();
    for (const id of fuegos) {
      const particulas = (resultado: 'acierto' | 'fallo' | 'inmune') => {
        const toma = tomar(id, resultado);
        toma.colocar(origen, destino);
        toma.posar(toma.reloj.impacto, efectos);
        if (resultado !== 'acierto') expect(toma.rechazo.length()).toBe(0);
        return (efectos.acabado.malla.children[0] as Mesh).geometry.drawRange.count;
      };
      const fallo = particulas('fallo');
      expect(fallo).toBeGreaterThan(0);
      expect(particulas('inmune')).toBe(fallo);
      expect(particulas('acierto')).toBeGreaterThan(fallo);
    }
    efectos.dispose();
  });
});

it('el tronco llega al máximo al cerrar, se adelanta al soplar y solo reacciona a daños confirmados', () => {
  const efectos = new EfectosAtaque();
  const posar = vi.fn();
  const huesos = { posar } as unknown as Esqueleto;
  for (const id of ['dentellada', ...fuegos]) {
    const toma = tomar(id);
    toma.colocar(origen, destino);
    const { prepara, ejecuta, impacto } = toma.reloj;
    postura(huesos, id, toma.posar(prepara + 0.33 * ejecuta, efectos), true, false, 0);
    const t = posar.mock.lastCall![1];
    if (id === 'dentellada') expect(t).toBeLessThan(0.35);
    else expect(t).toBeGreaterThan(0.5);
    const fase = toma.posar(impacto, efectos);
    postura(huesos, id, fase, true, false, 0);
    if (id === 'dentellada') expect(posar.mock.lastCall![1]).toBeCloseTo(0.55);
    postura(huesos, id, fase, false, true, 0);
    expect(posar.mock.lastCall![0]).toBe('golpe');
    postura(huesos, id, fase, false, false, 0);
    expect(posar.mock.lastCall![0]).toBe('reposo');
  }
  efectos.dispose();
});
