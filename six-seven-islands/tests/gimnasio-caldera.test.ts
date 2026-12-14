// El gimnasio de Planta de la Caldera (La Palma, 2026-12-14): los brotes (core/brotes.ts) y la sala.
// Cada cauce se cruza solo con su puente de raíces; los rincones, con el suyo; los aprendices no se
// esquivan, y la líder da la pintadera.
import { describe, expect, it } from 'vitest';
import { crecer, crecerTodo, progresoBrote, sembrar, PASOS_BROTE } from '../src/core/brotes';
import { crearExploracion, interactuar, type EstadoExplorar } from '../src/core/explorar';
import { alcanzables, clave, construirInterior, vision, type Condicion } from '../src/core/mundo';
import { DATOS_COMBATE_PRUEBA } from '../src/data/combate-prueba';
import { ENTRENADORES_ISLA6 } from '../src/data/entrenadores-isla6';
import { GIMNASIO_CALDERA } from '../src/data/gimnasio-caldera';
import { GUION_ISLA6 } from '../src/data/guion-isla6';
import { MEDALLAS } from '../src/data/medallas';

const m = construirInterior(GIMNASIO_CALDERA, { x: 0, y: 0 });
const ZONA = 'gimnasio-caldera';
const entrada = clave(GIMNASIO_CALDERA.entrada.x, GIMNASIO_CALDERA.entrada.y);
const anteLider = clave(12, 2);
const brotes = (...ids: string[]) => new Set(ids.map((id) => `brote:${id}` as Condicion));
const CAMINO = ['caldera-1', 'caldera-2', 'caldera-3'];
const aprendices = GIMNASIO_CALDERA.personajes.filter((p) => p.id.startsWith('aprendiz-planta-'));

describe('Los brotes (núcleo)', () => {
  it('sin semilla no se planta; con ella, se gasta y a los tres pasos crece el puente', () => {
    const condiciones: Condicion[] = [];
    const brotando = new Map<string, number>();
    expect(sembrar(condiciones, brotando, 'caldera-1')).toBe(false);
    condiciones.push('semilla');
    expect(sembrar(condiciones, brotando, 'caldera-1')).toBe(true);
    expect(condiciones).not.toContain('semilla');
    expect(progresoBrote(condiciones, brotando, 'caldera-1')).toBeGreaterThan(0);
    for (let i = 1; i < PASOS_BROTE; i++) expect(crecer(condiciones, brotando)).toEqual([]);
    expect(crecer(condiciones, brotando)).toEqual(['caldera-1']);
    expect(condiciones).toContain('brote:caldera-1');
    expect(progresoBrote(condiciones, brotando, 'caldera-1')).toBe(1);
  });

  it('al recargar a medias, lo plantado ya ha crecido', () => {
    const condiciones: Condicion[] = ['sembrado:caldera-2'];
    crecerTodo(condiciones);
    expect(condiciones).toContain('brote:caldera-2');
  });

  it('mirando a la tierra negra del cauce, se planta (no se pasa)', () => {
    const e: EstadoExplorar = { ...crearExploracion(m), x: 13, y: 19, desdeX: 13, desdeY: 19, zona: ZONA, mira: 'n', dentro: null };
    expect(interactuar(m, e)).toEqual([{ tipo: 'sembrar', id: 'caldera-1', sembrado: false }]);
    e.condiciones.push('brote:caldera-1');
    expect(interactuar(m, e)).toEqual([]);
  });
});

describe('El gimnasio de la Caldera', () => {
  it('cada cauce solo se cruza con su puente; con los tres del camino, a la líder', () => {
    expect(alcanzables(m, [entrada], { condiciones: brotes() }).has(clave(13, 17))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: brotes('caldera-1') }).has(clave(13, 17))).toBe(true);
    expect(alcanzables(m, [entrada], { condiciones: brotes('caldera-1') }).has(clave(11, 12))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: brotes('caldera-1', 'caldera-2') }).has(clave(10, 6))).toBe(false);
    expect(alcanzables(m, [entrada], { condiciones: brotes(...CAMINO) }).has(anteLider)).toBe(true);
  });

  it('los puentes de los rincones llevan a su regalo, y no a la líder', () => {
    const rincones = ['rincon-1', 'rincon-2', 'rincon-3'];
    const todos = alcanzables(m, [entrada], { condiciones: brotes('rincon-1', 'caldera-1', 'rincon-2', 'caldera-2', 'rincon-3', 'caldera-3') });
    for (const o of GIMNASIO_CALDERA.objetos ?? []) expect(todos.has(clave(o.x, o.y)), o.id).toBe(true);
    // Sin el del camino, el de su rincón no sirve para seguir.
    expect(alcanzables(m, [entrada], { condiciones: brotes('rincon-1', ...rincones) }).has(clave(13, 15))).toBe(false);
    const sinRincones = alcanzables(m, [entrada], { condiciones: brotes(...CAMINO) });
    for (const o of GIMNASIO_CALDERA.objetos ?? []) expect(sinRincones.has(clave(o.x, o.y)), o.id).toBe(false);
  });

  it('los jardineros dan semilla si no llevas; cada tierra negra tiene su brote', () => {
    for (const n of [1, 2, 3]) {
      const guion = GUION_ISLA6[`jardinero-caldera-${n}`]!;
      expect(guion[0]!.con).toBe('semilla');
      expect(guion[1]!.dialogo.efecto?.condicion).toBe('semilla');
    }
    const ids = Object.values(GIMNASIO_CALDERA.cierres ?? {}).map((c) => c.condicion);
    expect(new Set(ids).size).toBe(6);
    expect(GUION_ISLA6['vigilante-caldera']).toBeDefined();
  });

  it('los aprendices no se esquivan: a la líder solo se llega pasando por la vista de cada uno', () => {
    expect(aprendices).toHaveLength(3);
    for (const p of aprendices) {
      expect(p.entrenador?.obligatorio, p.id).toBe(true);
      const prohibidas = new Set([...vision(m, ZONA, p), clave(p.x, p.y)]);
      expect(alcanzables(m, [entrada], { condiciones: brotes(...CAMINO, 'rincon-1', 'rincon-2', 'rincon-3'), prohibidas }).has(anteLider), p.id).toBe(false);
    }
  });

  it('solo criaturas de Planta, y la líder da la pintadera de La Palma', () => {
    for (const id of ['aprendiz-planta-1', 'aprendiz-planta-2', 'aprendiz-planta-3', 'lider-planta']) {
      const e = ENTRENADORES_ISLA6[id]!;
      expect(e, id).toBeDefined();
      for (const c of e.equipo) expect(DATOS_COMBATE_PRUEBA.especies[c.especie]!.tipos, `${id} ${c.especie}`).toContain('planta');
    }
    const lider = ENTRENADORES_ISLA6['lider-planta']!;
    expect(lider.medalla).toBe(6);
    expect(lider.condicion).toBe('gimnasio6-vencido');
    expect(MEDALLAS.find((x) => x.isla === 6)).toMatchObject({ gimnasio: 'Planta', condicion: 'gimnasio6-vencido' });
  });
});
