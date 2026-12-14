// El gimnasio de Mental de Chipude (La Gomera, 2026-12-14): el silbo (core/silbo.ts) y la sala. Cada
// portillo se abre solo con su silbo, los aprendices no se esquivan y la líder da la pintadera.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, construirInterior, vision, type Condicion } from '../src/core/mundo';
import { comprobarSilbo, duracionSilbo, notaEn } from '../src/core/silbo';
import { DATOS_COMBATE_PRUEBA } from '../src/data/combate-prueba';
import { ENTRENADORES_ISLA5 } from '../src/data/entrenadores-isla5';
import { GIMNASIO_CHIPUDE, SILBOS_CHIPUDE } from '../src/data/gimnasio-chipude';
import { GUION_ISLA5 } from '../src/data/guion-isla5';
import { LA_GOMERA } from '../src/data/islas';
import { MEDALLAS } from '../src/data/medallas';

const m = construirInterior(GIMNASIO_CHIPUDE, { x: 0, y: 0 });
const ZONA = 'gimnasio-chipude';
const entrada = clave(GIMNASIO_CHIPUDE.entrada.x, GIMNASIO_CHIPUDE.entrada.y);
const anteLider = clave(9, 2);
const silbos = (n: number): Condicion[] => Array.from({ length: n }, (_, i) => `silbo:chipude-${i + 1}` as Condicion);
const aprendices = GIMNASIO_CHIPUDE.personajes.filter((p) => p.id.startsWith('aprendiz-mental-'));

describe('El silbo (núcleo)', () => {
  it('falla en la primera nota distinta, sigue mientras va bien y acaba al completarlo', () => {
    expect(comprobarSilbo(['n', 'e', 's'], [])).toBe('sigue');
    expect(comprobarSilbo(['n', 'e', 's'], ['n', 'e'])).toBe('sigue');
    expect(comprobarSilbo(['n', 'e', 's'], ['n', 'o'])).toBe('mal');
    expect(comprobarSilbo(['n', 'e', 's'], ['n', 'e', 's'])).toBe('bien');
  });

  it('cada nota suena su parte y deja un silencio antes de la siguiente', () => {
    const def = SILBOS_CHIPUDE['chipude-1']!;
    expect(notaEn(def, 0)).toBe(0);
    expect(notaEn(def, def.ritmo * 0.9)).toBeNull();
    expect(notaEn(def, def.ritmo * 1.1)).toBe(1);
    expect(notaEn(def, duracionSilbo(def) + 0.01)).toBeNull();
  });

  it('cada portillo, más largo y más rápido que el anterior', () => {
    const lista = ['chipude-1', 'chipude-2', 'chipude-3'].map((id) => SILBOS_CHIPUDE[id]!);
    for (let i = 1; i < lista.length; i++) {
      expect(lista[i]!.notas.length).toBeGreaterThan(lista[i - 1]!.notas.length);
      expect(lista[i]!.ritmo).toBeLessThan(lista[i - 1]!.ritmo);
    }
    expect(LA_GOMERA.silbos).toBe(SILBOS_CHIPUDE);
  });
});

describe('El gimnasio de Chipude', () => {
  it('sin silbos no se pasa del primer portillo; con cada uno, un tramo más; con los tres, a la líder', () => {
    expect(alcanzables(m, [entrada], { condiciones: new Set<Condicion>() }).has(clave(9, 15))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: new Set(silbos(1)) }).has(clave(9, 15))).toBe(true);
    expect(alcanzables(m, [entrada], { condiciones: new Set(silbos(1)) }).has(clave(9, 10))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: new Set(silbos(2)) }).has(clave(9, 5))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: new Set(silbos(3)) }).has(anteLider)).toBe(true);
  });

  it('cada silbador da su silbo, y el portillo de su tramo es el que abre', () => {
    for (const n of [1, 2, 3]) {
      const guion = GUION_ISLA5[`silbador-chipude-${n}`]!;
      expect(guion[0]!.sin).toBe(`silbo:chipude-${n}`);
      expect(guion[0]!.dialogo.efecto?.silbo).toBe(`chipude-${n}`);
      expect(Object.values(GIMNASIO_CHIPUDE.cierres ?? {}).filter((c) => c.condicion === `silbo:chipude-${n}`)).toHaveLength(1);
    }
    expect(GUION_ISLA5['vigilante-chipude']).toBeDefined();
  });

  it('los aprendices no se esquivan: a la líder solo se llega pasando por la vista de cada uno', () => {
    expect(aprendices).toHaveLength(3);
    for (const p of aprendices) {
      expect(p.entrenador?.obligatorio, p.id).toBe(true);
      const prohibidas = new Set([...vision(m, ZONA, p), clave(p.x, p.y)]);
      expect(alcanzables(m, [entrada], { condiciones: new Set(silbos(3)), prohibidas }).has(anteLider), p.id).toBe(false);
    }
  });

  it('solo criaturas de Mental, y la líder da la pintadera de La Gomera', () => {
    for (const id of ['aprendiz-mental-1', 'aprendiz-mental-2', 'aprendiz-mental-3', 'lider-mental']) {
      const e = ENTRENADORES_ISLA5[id]!;
      expect(e, id).toBeDefined();
      for (const c of e.equipo) expect(DATOS_COMBATE_PRUEBA.especies[c.especie]!.tipos, `${id} ${c.especie}`).toContain('mental');
    }
    const lider = ENTRENADORES_ISLA5['lider-mental']!;
    expect(lider.medalla).toBe(5);
    expect(lider.condicion).toBe('gimnasio5-vencido');
    expect(MEDALLAS.find((x) => x.isla === 5)).toMatchObject({ gimnasio: 'Mental', condicion: 'gimnasio5-vencido' });
  });
});
