// El aspecto de cada zona (autor, 2026-12-13: «las casillas de suelo y paredes de Santa Cruz o Los Cristianos
// deben ser grises, parecer de ciudad y no ser todas marrones; lo mismo con las zonas de bosque»).
import { describe, expect, it } from 'vitest';
import { Color } from 'three';
import { construirMundo } from '../src/core/mundo';
import { ISLAS } from '../src/data/islas';
import { ASPECTO_ZONAS } from '../src/data/aspecto';
import { COLORES } from '../src/arte/paleta';
import { colorDeCasilla } from '../src/sistemas/mundo/terreno';

const islas = new Map(Object.values(ISLAS).map((i) => [i.def.id, i.def]));
const hsl = { h: 0, s: 0, l: 0 };

describe('el aspecto de las zonas', () => {
  it('cada zona de la tabla existe en su isla', () => {
    for (const [isla, zonas] of Object.entries(ASPECTO_ZONAS)) {
      expect(islas.has(isla), isla).toBe(true);
      for (const z of Object.keys(zonas)) expect(islas.get(isla)!.zonas.some((d) => d.id === z), `${isla}/${z}`).toBe(true);
    }
  });

  it('las ciudades son grises: aceras, calzadas, muros, puertas y bajo los edificios', () => {
    for (const [isla, zonas] of Object.entries(ASPECTO_ZONAS)) {
      const m = construirMundo(islas.get(isla)!);
      for (const [k, c] of m.casillas) {
        if (zonas[c.zona] !== 'ciudad' || !':,d#XCRSGFJM'.includes(c.c)) continue;
        colorDeCasilla(m, k).getHSL(hsl);
        expect(hsl.s, `${isla}/${c.zona} «${c.c}»`).toBeLessThan(0.1);
      }
    }
  });

  it('los bosques no tienen el suelo de tierra de siempre', () => {
    const tierra = new Color(COLORES.tierra);
    for (const [isla, zonas] of Object.entries(ASPECTO_ZONAS)) {
      const m = construirMundo(islas.get(isla)!);
      for (const [k, c] of m.casillas) {
        if (zonas[c.zona] === 'ciudad' || !zonas[c.zona] || c.c !== ':') continue;
        expect(colorDeCasilla(m, k).equals(tierra), `${isla}/${c.zona}`).toBe(false);
      }
    }
  });
});
