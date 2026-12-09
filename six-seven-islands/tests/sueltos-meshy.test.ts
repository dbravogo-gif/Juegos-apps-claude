import { describe, expect, it } from 'vitest';
import { SUELTOS } from '../src/arte/sueltos';
import { ISLA_1 } from '../src/data/isla1';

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
});
