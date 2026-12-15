// Ningún entrenador dentro de los pueblos (autor, 2026-12-15). Un pueblo, en core/pueblos.ts: tres o más
// edificios y lo que queda a cuatro casillas de ellos. Los gimnasios y la Liga están en interiores aparte.
import { describe, expect, it } from 'vitest';
import { clave, construirMundo } from '../src/core/mundo';
import { casillasDePueblo } from '../src/core/pueblos';
import { ISLAS } from '../src/data/islas';

describe('los pueblos', () => {
  for (const d of Object.values(ISLAS)) {
    it(`${d.nombre}: ningún entrenador dentro de un pueblo`, () => {
      const m = construirMundo(d.def);
      const pueblo = casillasDePueblo(m);
      const dentro = [...m.zonas.values()].flatMap((z) => z.personajes
        .filter((p) => p.entrenador && pueblo.has(clave(z.origen.x + p.x, z.origen.y + p.y)))
        .map((p) => `${z.id}: ${p.id} (${p.x},${p.y})`));
      expect(dentro).toEqual([]);
    });
  }

  it('un pueblo necesita tres edificios: el faro y las cúpulas del observatorio, solos, no lo son', () => {
    const m = construirMundo(ISLAS[6]!.def);
    const roque = m.zonas.get('roque')!;
    const cupula = roque.mapa.findIndex((f) => f.includes('@'));
    const x = roque.mapa[cupula]!.indexOf('@');
    expect(casillasDePueblo(m).has(clave(roque.origen.x + x, roque.origen.y + cupula))).toBe(false);
    // La calle de Arrecife, entre las casas, sí.
    const l = construirMundo(ISLAS[1]!.def);
    const capital = l.zonas.get('capital')!;
    const y = capital.mapa.findIndex((f) => f.includes('CCCC'));
    expect(casillasDePueblo(l).has(clave(capital.origen.x + capital.mapa[y]!.indexOf('CCCC') - 1, capital.origen.y + y))).toBe(true);
  });
});
