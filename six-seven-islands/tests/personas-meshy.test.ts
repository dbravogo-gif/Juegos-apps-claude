// Las personas de Meshy del autor (2026-12-09): cada oficio con la suya, y cada archivo existe.
import { describe, expect, it } from 'vitest';
import { JUGABLES, PERSONAS, personaDe } from '../src/arte/personas';

// Con import.meta.glob de Vite, sin los tipos de Node.
const MODELOS = Object.keys(import.meta.glob('../public/modelos/personas/*.{glb,webp}')).map((r) => r.replace('../public/modelos/', ''));

describe('personas de Meshy', () => {
  it('cada persona y cada foto tiene su archivo', () => {
    for (const def of Object.values(PERSONAS)) {
      expect(MODELOS).toContain(def.archivo);
      const foto = 'jugable' in def ? (def.jugable as { foto?: string }).foto : undefined;
      if (foto) expect(MODELOS).toContain(foto);
    }
  });

  it('los cinco protagonistas se pueden elegir', () => {
    expect(JUGABLES.map(([n]) => n)).toEqual(['dani', 'hector', 'jorge', 'aaron', 'oscar']);
  });

  it('los oficios por el principio del id, y los líderes por el suyo', () => {
    expect(personaDe('tendero-agaete')).toBe('tendero');
    expect(personaDe('enfermera-capital')).toBe('enfermera');
    expect(personaDe('surfista-canteras')).toBe('surfista');
    expect(personaDe('marinero')).toBe('marinero');
    expect(personaDe('lider-gimnasio')).toBe('lider-roca');
    expect(personaDe('lider-agua-teide')).toBe('lider-agua');
    expect(personaDe('camarero')).toBeUndefined();
  });

  it('los vecinos llevan los cuatro de Meshy, y las vecinas se reparten entre señora y abuela', () => {
    expect(personaDe('vecino-agulo')).toBe('senor');
    expect(personaDe('nino-palmas')).toBe('nino');
    expect(personaDe('nina-tegueste')).toBe('nino');
    expect(personaDe('anciana-betancuria')).toBe('abuela');
    expect(personaDe('madre')).toBe('senora');
    const vecinas = ['vecina-abades', 'vecina-agaete', 'vecina-buzanada', 'vecina-chinamada', 'vecina-corralejo', 'vecina-gigantes', 'vecina-guayadeque', 'vecina-hermigua', 'vecina-matanza'].map(personaDe);
    expect(new Set(vecinas)).toEqual(new Set(['senora', 'abuela']));
    // El niño, más bajo que un adulto.
    expect(PERSONAS.nino.alto).toBeLessThan(0.8);
  });
});
