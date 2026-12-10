// Subidas y bajadas de estadísticas en las fichas del combate (autor, 2026-12-10).
import { describe, expect, it } from 'vitest';
import { chipsEtapas, filaEtapas, sumarEtapa, type EtapasVistas } from '../src/sistemas/combate/etapas';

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

  it('con la tecla, las cinco en fila: las que cambian con su signo y color, las demás a 0', () => {
    const html = filaEtapas({ fuerza: 2, celeridad: -1 });
    expect(html.match(/<span/g)).toHaveLength(5);
    expect(html).toContain('<span class="sube" title="Fuerza"><b>Fue</b>+2</span>');
    expect(html).toContain('<span class="baja" title="Celeridad"><b>Cel</b>−1</span>');
    expect(html).toContain('<span class="igual" title="Escudo"><b>Esc</b>0</span>');
  });
});
