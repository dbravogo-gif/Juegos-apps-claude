// Subidas y bajadas de estadísticas en las fichas del combate (autor, 2026-12-10).
import { describe, expect, it } from 'vitest';
import { chipsEtapas, sumarEtapa, type EtapasVistas } from '../src/sistemas/combate/etapas';

describe('chips de subidas y bajadas', () => {
  it('sin cambios no hay chips; con cambios, en verde o rojo y con su signo', () => {
    const et: EtapasVistas = {};
    expect(chipsEtapas(et)).toBe('');
    sumarEtapa(et, 'celeridad', -2);
    sumarEtapa(et, 'fuerza', 1);
    const html = chipsEtapas(et, 'fuerza');
    // En el orden de siempre: fuerza antes que celeridad.
    expect(html.indexOf('Fue +1')).toBeLessThan(html.indexOf('Cel −2'));
    expect(html).toContain('class="etapa sube nueva"');
    expect(html).toContain('class="etapa baja"');
  });

  it('se quedan entre −6 y +6, y si vuelven a cero desaparecen', () => {
    const et: EtapasVistas = {};
    for (let i = 0; i < 5; i++) sumarEtapa(et, 'escudo', 2);
    expect(et.escudo).toBe(6);
    sumarEtapa(et, 'escudo', -6);
    expect(et.escudo).toBeUndefined();
    expect(chipsEtapas(et)).toBe('');
  });
});
