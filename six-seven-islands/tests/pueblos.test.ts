// Ningún entrenador que te busque en los pueblos ni junto a una casa suelta (autor, 2026-12-15). La regla y
// sus matices, en core/pueblos.ts. Los gimnasios y la Liga están en interiores aparte.
import { describe, expect, it } from 'vitest';
import { clave, construirMundo, type Personaje } from '../src/core/mundo';
import { casillasDePueblo, reglaPueblos } from '../src/core/pueblos';
import { ISLAS } from '../src/data/islas';

describe('los pueblos', () => {
  for (const d of Object.values(ISLAS)) {
    it(`${d.nombre}: nadie te busca dentro de un pueblo ni junto a una casa suelta`, () => {
      const m = construirMundo(d.def);
      const regla = reglaPueblos(m);
      const mal = [...m.zonas.values()].flatMap((z) => z.personajes.flatMap((p) => {
        const por = regla.incumple(z.id, p);
        return por ? [`${z.id}: ${p.id} (${p.x},${p.y}) ${por}`] : [];
      }));
      expect(mal).toEqual([]);
    });
  }

  it('al que hay que hablarle y los combates de la historia sí pueden estar en el pueblo', () => {
    const m = construirMundo(ISLAS[1]!.def);
    const capital = m.zonas.get('capital')!;
    const y = capital.mapa.findIndex((f) => f.includes('CCCC'));
    const x = capital.mapa[y]!.indexOf('CCCC') - 1;
    expect(casillasDePueblo(m).has(clave(capital.origen.x + x, capital.origen.y + y))).toBe(true);
    const regla = reglaPueblos(m);
    const base: Personaje = { id: 'prueba', x, y, mira: 'n', entrenador: { vision: 3, obligatorio: false } };
    expect(regla.incumple('capital', base)).toBe('está en un pueblo');
    expect(regla.incumple('capital', { ...base, entrenador: { vision: 0, obligatorio: false } })).toBeNull();
    expect(regla.incumple('capital', { ...base, id: 'amigo-prueba' })).toBeNull();
    expect(regla.incumple('capital', { ...base, uniforme: 'perseguidor' })).toBeNull();
  });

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
