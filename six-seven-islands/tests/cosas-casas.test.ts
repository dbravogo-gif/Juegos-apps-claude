// Lo que hay en los muebles de las casas (PLAN-INTERIORES.md, paso 1): cada cosa está en una sala
// que existe y en un mueble al que se llega; da su objeto una vez y después se lee; las radios
// cambian con la historia; los premios son los de cada isla.
import { describe, expect, it } from 'vitest';
import { crearExploracion, interactuar } from '../src/core/explorar';
import { alcanzables, clave, construirInterior, deClave, textoMueble, type Direccion } from '../src/core/mundo';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { COSAS, LUGAR } from '../src/data/cosas-casas';
import { ISLAS } from '../src/data/islas';

const islas = Object.values(ISLAS);
const PASOS: [Direccion, number, number][] = [['n', 0, 1], ['s', 0, -1], ['e', -1, 0], ['o', 1, 0]];

describe('las cosas de las casas', () => {
  it('cada sala de COSAS existe en su isla y tiene en sus muebles todo lo que dice', () => {
    for (const [isla, salas] of Object.entries(COSAS)) {
      const datos = islas.find((d) => d.def.id === isla);
      expect(datos, isla).toBeDefined();
      for (const [sala, cosas] of Object.entries(salas)) {
        const def = datos!.interiores.find((s) => s.id === sala);
        expect(def, `${isla} ${sala}`).toBeDefined();
        expect(Object.keys(def!.muebles ?? {}).length, `${isla} ${sala}`).toBe(Object.keys(cosas).length);
      }
    }
  });

  it('a cada mueble se llega: hay una casilla al lado a la que se va andando desde la entrada', () => {
    for (const datos of islas) {
      for (const def of datos.interiores) {
        if (!def.muebles) continue;
        const m = construirInterior(def, { x: 0, y: 0 });
        const llega = alcanzables(m, [clave(def.entrada.x, def.entrada.y)]);
        for (const k of Object.keys(def.muebles)) {
          const [x, y] = k.split(',').map(Number);
          const lado = PASOS.some(([, dx, dy]) => llega.has(clave(x + dx, y + dy)));
          expect(lado, `${datos.def.id} ${def.id} ${LUGAR[def.mapa[y][x] as keyof typeof LUGAR] ?? def.mapa[y][x]} en ${k}`).toBe(true);
        }
      }
    }
  });

  it('los objetos existen, se venden en tiendas (nada clave ni discos) y la Superpoción no sale antes de Gran Canaria (salvo en Cofete)', () => {
    const ids = new Set<string>();
    let objetos = 0;
    let escondites = 0;
    for (const datos of islas) {
      for (const def of datos.interiores) {
        for (const fila of def.mapa) for (const l of fila) if (l === '*' || l === '+') escondites++;
        for (const mueble of Object.values(def.muebles ?? {})) {
          expect(ids.has(mueble.id), mueble.id).toBe(false);
          ids.add(mueble.id);
          if (!mueble.objeto) continue;
          objetos++;
          expect(DATOS.objetos[mueble.objeto], mueble.id).toBeDefined();
          expect(mueble.objeto.startsWith('disco-'), mueble.id).toBe(false);
          expect(DATOS.objetos[mueble.objeto].precio, `${mueble.id}: solo objetos de tienda`).toBeGreaterThan(0);
          if (mueble.objeto === 'superpocion' && datos.numero < 3) expect(def.id, mueble.id).toBe('casa-cofete');
        }
      }
    }
    // Solo algunos tienen algo, un 15 % de papeleras y baúles (autor, 2026-12-11: «no deben tener
    // cosas muchos, al contrario»).
    expect(objetos / escondites).toBeGreaterThan(0.12);
    expect(objetos / escondites).toBeLessThan(0.18);
  });

  it('el objeto sale una sola vez; después se lee lo que hay', () => {
    const def = ISLAS[1].interiores.find((s) => s.id === 'casa-jugador')!;
    const m = construirInterior(def, { x: 0, y: 0 });
    const [k, baul] = Object.entries(def.muebles!).find(([, d]) => d.lugar === 'el baúl')!;
    const [x, y] = k.split(',').map(Number);
    const llega = alcanzables(m, [clave(def.entrada.x, def.entrada.y)]);
    const [mira, dx, dy] = PASOS.find(([, dx, dy]) => llega.has(clave(x + dx, y + dy)))!;
    const e = crearExploracion(m);
    e.zona = def.id;
    e.x = x + dx;
    e.y = y + dy;
    e.mira = mira;
    expect(interactuar(m, e)).toEqual([{ tipo: 'objeto', id: baul.id, objeto: 'pocion', lugar: 'el baúl' }]);
    expect(interactuar(m, e)).toEqual([{ tipo: 'letrero', texto: 'Ropa de invierno y una manta de cuadros.' }]);
    expect(e.recogidos).toEqual([baul.id]);
    expect(deClave(clave(x, y))).toEqual([x, y]);
  });

  it('la radio de Arrecife cuenta lo que ha pasado', () => {
    const def = ISLAS[1].interiores.find((s) => s.id === 'casa-capital-1-arriba')!;
    const radio = Object.values(def.muebles!)[0];
    expect(textoMueble(radio, [])).toContain('calima');
    expect(textoMueble(radio, ['soldados-fuego'])).toContain('uniforme');
    expect(textoMueble(radio, ['soldados-fuego', 'gimnasio-vencido'])).toContain('líder');
  });
});
