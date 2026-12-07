// Los edificios de Meshy (EDIFICIOS.md): cada uno tiene en el mapa su solar sin puerta, con la esquina
// donde dice, y su modelo en public/modelos/edificios/ (aligerado con herramientas/aligerar-glb.py).
import { describe, expect, it } from 'vitest';
import { construirMundo, deClave, edificios } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';
import { EDIFICIOS_MESHY, claveEdificio } from '../src/data/edificios-meshy';

// Los modelos que hay, con import.meta.glob de Vite (sin los tipos de Node).
const MODELOS = new Set(Object.keys(import.meta.glob('../public/modelos/edificios/*.glb')));

describe('edificios de Meshy', () => {
  it('cada uno está en un solar sin puerta de su zona, con la esquina de arriba a la izquierda donde dice', () => {
    const encontrados = new Set<string>();
    for (const isla of Object.values(ISLAS)) {
      const m = construirMundo(isla.def);
      for (const [id, z] of m.zonas) {
        for (const e of edificios(m, id)) {
          const xs = e.casillas.map((k) => deClave(k)[0]);
          const ys = e.casillas.map((k) => deClave(k)[1]);
          const k = claveEdificio(id, Math.min(...xs) - z.origen.x, Math.min(...ys) - z.origen.y);
          if (!EDIFICIOS_MESHY[k]) continue;
          expect(e.tipo, k).toBe('M');
          expect(e.puertas, k).toEqual([]);
          encontrados.add(k);
        }
      }
    }
    expect([...encontrados].sort()).toEqual(Object.keys(EDIFICIOS_MESHY).sort());
  });

  it('cada modelo existe en public/modelos/edificios/', () => {
    for (const { modelo } of Object.values(EDIFICIOS_MESHY)) expect(MODELOS.has(`../public/modelos/edificios/${modelo}.glb`), modelo).toBe(true);
  });
});
