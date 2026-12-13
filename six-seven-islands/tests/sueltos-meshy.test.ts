import { describe, expect, it } from 'vitest';
import { AGUA_BARCO, SUELTOS, sitioBarco } from '../src/arte/sueltos';
import { ISLA_1 } from '../src/data/isla1';
import { ISLA_2 } from '../src/data/isla2';
import { ISLA_3 } from '../src/data/isla3';
import { ISLA_4 } from '../src/data/isla4';
import { ISLA_5 } from '../src/data/isla5';
import { ISLA_6 } from '../src/data/isla6';

// Con import.meta.glob de Vite, sin los tipos de Node.
const MODELOS = Object.keys(import.meta.glob('../public/modelos/{animales,vehiculos}/*.glb')).map((r) => r.replace('../public/modelos/', ''));

describe('Modelos sueltos de Meshy (animales y vehículos)', () => {
  it('cada uno tiene su GLB', () => {
    for (const def of Object.values(SUELTOS)) expect(MODELOS).toContain(def.ruta);
  });

  it('los camellos están en el mirador de las Montañas del Fuego', () => {
    const fuego = ISLA_1.zonas.find((z) => z.id === 'fuego')!;
    const camellos = fuego.mapa.flatMap((fila, y) => [...fila].flatMap((c, x) => (c === '$' ? [[x, y]] : [])));
    expect(camellos).toEqual([[12, 8], [13, 10]]);
  });

  it('cada barco flota en el mar, sin pisar el muelle ni la tierra', () => {
    let barcos = 0;
    const malos: string[] = [];
    for (const isla of [ISLA_1, ISLA_2, ISLA_3, ISLA_4, ISLA_5, ISLA_6]) {
      for (const zona of isla.zonas) {
        const c = (x: number, y: number) => zona.mapa[y]?.[x];
        const bes = zona.mapa.flatMap((fila, y) => [...fila].flatMap((l, x) => (l === 'B' ? [[x, y] as const] : [])));
        // Los grupos de B de cada zona: en todas hay uno como mucho.
        if (!bes.length) continue;
        barcos++;
        const b = sitioBarco(bes, (x, y) => c(x, y) === 'P', (x, y) => AGUA_BARCO.has(c(x, y)));
        // Las casillas que toca su caja (una casilla va de x - 0,5 a x + 0,5).
        for (let y = Math.round(b.z - b.medioZ); y <= Math.round(b.z + b.medioZ); y++) {
          for (let x = Math.round(b.x - b.medioX); x <= Math.round(b.x + b.medioX); x++) {
            const l = c(x, y);
            if (l !== undefined && l !== '~' && l !== 'B') malos.push(`${isla.id}/${zona.id} (${x},${y}) = ${l}`);
          }
        }
      }
    }
    expect(malos).toEqual([]);
    expect(barcos).toBe(11);
  });
});
