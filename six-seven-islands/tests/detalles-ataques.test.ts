import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three/webgpu';
import { presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../src/data/presentacion-ataques';
import { DETALLES } from '../src/sistemas/combate/detalles';
import { EfectosAtaque } from '../src/sistemas/combate/efectos-ataque';
import { ENCAJES, disponer } from '../src/sistemas/combate/encaje';
import { Toma } from '../src/sistemas/combate/toma';

const ids = ['terronazo', 'carambano', 'remojon', 'chispa', 'escarcha', 'silbo'];
const ficha = (id: string) => presentacion(datos.movimientos[id], PRESENTACION_ATAQUES);

// Medir lo que llega a la pantalla. Ignorar los vértices transparentes de los
// halos y los datos de fotogramas anteriores que quedan en el mismo búfer.
function encuadre(efectos: EfectosAtaque, camara: PerspectiveCamera) {
  const geo = efectos.acabado.malla.geometry;
  const pos = geo.getAttribute('position'), color = geo.getAttribute('color');
  const v = new Vector3();
  let izq = 1, der = -1, alto = -1, bajo = 1;
  for (let i = 0; i < geo.drawRange.count; i++) {
    const j = geo.index!.getX(i);
    if (color.getW(j) < 0.4) continue;
    v.fromBufferAttribute(pos, j).project(camara);
    izq = Math.min(izq, v.x);
    der = Math.max(der, v.x);
    alto = Math.max(alto, v.y);
    bajo = Math.min(bajo, v.y);
  }
  return { ancho: (der - izq) / 2, altura: (alto - bajo) / 2, cima: (1 - alto) / 2 };
}

describe('revisión visual de las variantes', () => {
  it.each(ids)('%s mantiene una silueta visible en los dos sentidos', (id) => {
    const efectos = new EfectosAtaque();
    expect(DETALLES.has(id)).toBe(true);
    for (const fondo of ['combate-exterior', 'gc-pinar']) {
      const e = ENCAJES[fondo];
      const d = disponer(e.uno, e.horizonte, 16 / 9, 16 / 9, 30);
      const camara = new PerspectiveCamera(30, 16 / 9);
      camara.position.set(...d.camara);
      camara.lookAt(...d.mira);
      camara.updateMatrixWorld(true);
      const sitios = d.sitios.map((s) => new Vector3(s.x, 0.62 * s.escala, s.z));
      for (const lado of [0, 1]) {
        const toma = new Toma(ficha(id), 'acierto', 0xeeeeff, 2, id);
        toma.colocar(sitios[lado], sitios[1 - lado]);
        const { prepara, ejecuta, impacto, pausa, reacciona } = toma.reloj;
        for (const t of [prepara + ejecuta * 0.54, prepara + ejecuta * 0.79, impacto, impacto + pausa + reacciona * 0.46]) {
          toma.posar(t, efectos);
          const vista = encuadre(efectos, camara);
          // En 960 × 540 debe apreciarse al menos una figura de unos 30 × 23 px.
          expect(vista.ancho).toBeGreaterThan(0.031);
          expect(vista.altura).toBeGreaterThan(0.042);
          if (id === 'carambano' && t <= impacto) expect(vista.cima, fondo).toBeGreaterThan(0);
        }
      }
    }
    efectos.dispose();
  });

  it.each(ids)('%s respeta el tope de geometría, los fallos y el rebobinado', (id) => {
    const efectos = new EfectosAtaque();
    const malla = efectos.acabado.malla, geo = malla.geometry;
    const pos = geo.getAttribute('position');
    const vertices = () => {
      let max = 0;
      for (let i = 0; i < geo.drawRange.count; i++) max = Math.max(max, geo.index!.getX(i));
      return pos.array.slice(0, (max + 1) * 3);
    };
    for (const resultado of ['acierto', 'fallo', 'inmune'] as const) {
      const toma = new Toma(ficha(id), resultado, 0xeeeeff, 1, id);
      toma.colocar(new Vector3(3, 0.44, -3), new Vector3(-2, 1, 2));
      const { prepara, ejecuta, impacto, pausa, reacciona, total } = toma.reloj;
      const t = prepara + ejecuta * 0.6;
      toma.posar(t, efectos);
      const antes = vertices();
      for (let i = 0; i <= 30; i++) {
        const fase = toma.posar(total * i / 30, efectos);
        expect(geo.drawRange.count).toBeLessThanOrEqual(geo.index!.count);
        if (resultado !== 'acierto') expect(fase.golpe || toma.rechazo.length() > 0).toBe(false);
      }
      toma.posar(impacto + pausa + reacciona * 0.46, efectos);
      expect(vertices().every(Number.isFinite)).toBe(true);
      toma.posar(total, efectos);
      expect(malla.visible).toBe(false);
      toma.posar(t, efectos);
      expect(vertices()).toEqual(antes);
    }
    efectos.dispose();
  });
});
