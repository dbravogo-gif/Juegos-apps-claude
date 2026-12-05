// Las miniaturas del Equipo (D8): cada especie del juego tiene la suya. Si falta, una criatura nueva
// se ha quedado sin ella: `python3 herramientas/miniaturas.py` (y, si su ilustración no está junto
// al modelo, añadirla allí).
import { describe, expect, it } from 'vitest';
import { archivoMiniatura } from '../src/arte/miniaturas';
import { DATOS_COMBATE_PRUEBA as DATOS, MODELO_DE } from '../src/data/combate-prueba';

// Las que hay en public/miniaturas, con import.meta.glob de Vite (sin los tipos de Node).
const HAY = new Set(Object.keys(import.meta.glob('../public/miniaturas/**/*.webp')).map((r) => r.replace('../public/', '')));

describe('miniaturas', () => {
  it('cada especie tiene su modelo y su miniatura', () => {
    const especies = Object.keys(DATOS.especies);
    expect(especies.length).toBeGreaterThan(60);
    expect(especies.filter((e) => !MODELO_DE[e])).toEqual([]);
    expect(especies.filter((e) => !HAY.has(archivoMiniatura(e)))).toEqual([]);
  });
});
