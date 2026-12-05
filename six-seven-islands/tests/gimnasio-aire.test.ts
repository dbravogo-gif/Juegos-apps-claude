// El gimnasio de Aire (Fuerteventura; rehecho el 2026-12-04, D5): se resuelve con el núcleo de
// verdad, recorriendo todos los estados (casilla y aspas giradas). Tiene solución y hacen falta las
// tres aspas. Las T son la trampa: hacen falta para entrar en la sala de A, pero si se baja con ellas
// giradas la cinta te echa lejos de la líder; eso tiene vuelta, y nadie se queda atrapado en ningún
// sitio. Los aprendices no se esquivan, ni andando ni llevado por el viento.
import { describe, expect, it } from 'vitest';
import { avanzar, crearExploracion, interactuar, type EstadoExplorar } from '../src/core/explorar';
import { clave, construirInterior, vision, type Condicion, type Direccion } from '../src/core/mundo';
import { GIMNASIO_AIRE } from '../src/data/gimnasio-aire';

const m = construirInterior(GIMNASIO_AIRE, { x: 0, y: 0 });
const DIRS: Direccion[] = ['n', 's', 'e', 'o'];
const TODAS = ['aire-a', 'aire-b', 'aire-t'];
const inicio = (): EstadoExplorar => ({ ...crearExploracion(m), x: 9, y: 14, desdeX: 9, desdeY: 14, zona: 'gimnasio-aire', dentro: null });
const claveEstado = (e: EstadoExplorar) => `${e.x},${e.y}|${[...e.condiciones].filter((c) => c.startsWith('aspas:')).sort().join(',')}`;
const girada = (e: EstadoExplorar, id: string) => e.condiciones.includes(`aspas:${id}`);
const delanteLider = (e: EstadoExplorar) => e.x === 9 && e.y === 2;
const enSalaA = (e: EstadoExplorar) => e.x >= 11 && e.x <= 13 && e.y >= 2 && e.y <= 4;

/** Un toque de tecla: el paso y lo que empujen las corrientes después, con las casillas pisadas. */
function mover(e: EstadoExplorar, d: Direccion): { e: EstadoExplorar; pisadas: number[] } {
  const c = structuredClone(e);
  const pisadas: number[] = [];
  avanzar(m, c, d);
  for (let i = 0; i < 500 && (c.paso > 0 || c.empuje); i++) {
    const andando = c.paso > 0;
    avanzar(m, c, null);
    if (andando && c.paso === 0) pisadas.push(clave(c.x, c.y));
  }
  return { e: c, pisadas };
}

/** Girar las aspas que se tienen delante, mirando hacia ellas, como hace «partida»; solo las permitidas. */
function girar(e: EstadoExplorar, d: Direccion, permitidas: readonly string[]): EstadoExplorar | null {
  const c = { ...structuredClone(e), mira: d };
  const ev = interactuar(m, c).find((x) => x.tipo === 'aspas');
  if (!ev || ev.tipo !== 'aspas' || !permitidas.includes(ev.id)) return null;
  const cond: Condicion = `aspas:${ev.id}`;
  c.condiciones = ev.activas ? c.condiciones.filter((x) => x !== cond) : [...c.condiciones, cond];
  return c;
}

/** Lo que se puede hacer desde un estado: andar en las cuatro direcciones y girar aspas. */
function siguientes(e: EstadoExplorar, permitidas: readonly string[], prohibidas?: ReadonlySet<number>): EstadoExplorar[] {
  const res: EstadoExplorar[] = [];
  for (const d of DIRS) {
    const r = mover(e, d);
    if (!prohibidas || !r.pisadas.some((k) => prohibidas.has(k))) res.push(r.e);
  }
  for (const d of DIRS) res.push(girar(e, d, permitidas) ?? e);
  return res;
}

/** Todos los estados a los que se llega, y a cuántas pulsaciones del principio está cada uno. */
function explorar(permitidas: readonly string[] = TODAS, prohibidas?: ReadonlySet<number>) {
  const desde = inicio();
  const vistos = new Map([[claveEstado(desde), desde]]);
  const pulsaciones = new Map([[claveEstado(desde), 0]]);
  const cola = [desde];
  while (cola.length) {
    const e = cola.shift()!;
    for (const s of siguientes(e, permitidas, prohibidas)) {
      const k = claveEstado(s);
      if (!vistos.has(k)) {
        vistos.set(k, s);
        pulsaciones.set(k, pulsaciones.get(claveEstado(e))! + 1);
        cola.push(s);
      }
    }
  }
  return { vistos, pulsaciones };
}

describe('gimnasio de Aire', () => {
  const { vistos: todos, pulsaciones } = explorar();

  it('tiene solución, y más larga que la de antes (49 pulsaciones)', () => {
    const llegadas = [...todos.entries()].filter(([, e]) => delanteLider(e));
    expect(llegadas.length).toBeGreaterThan(0);
    // Lo mínimo, sin contar combates ni tropiezos: antes eran 49 y bastaba con girar dos aspas, una vez cada una.
    expect(Math.min(...llegadas.map(([k]) => pulsaciones.get(k)!))).toBeGreaterThanOrEqual(60);
  });

  it('hacen falta las tres aspas', () => {
    expect([...explorar([]).vistos.values()].some(delanteLider)).toBe(false);
    for (const falta of TODAS) {
      const sin = explorar(TODAS.filter((id) => id !== falta)).vistos;
      expect([...sin.values()].some(delanteLider), falta).toBe(false);
    }
  });

  it('la trampa: las T abren la sala de A, pero hay que volver a dejarlas como estaban', () => {
    // Sin girar las T no se entra en la sala de las aspas A.
    expect([...explorar(['aire-a', 'aire-b']).vistos.values()].some(enSalaA)).toBe(false);
    // Delante de la líder se llega siempre con A girada y con T como estaba.
    const llegan = [...todos.values()].filter(delanteLider);
    expect(llegan.every((e) => girada(e, 'aire-a') && !girada(e, 'aire-t'))).toBe(true);
    // Bajar desde la sala de A: con T girada, la cinta te echa al este; si no, al pie de la líder.
    const conT = [...todos.values()].find((e) => e.x === 11 && e.y === 3 && girada(e, 'aire-a') && girada(e, 'aire-t'));
    const sinT = [...todos.values()].find((e) => e.x === 11 && e.y === 3 && girada(e, 'aire-a') && !girada(e, 'aire-t'));
    expect(conT && sinT).toBeTruthy();
    const echado = mover(conT!, 'o').e;
    const bien = mover(sinT!, 'o').e;
    expect([echado.x, echado.y]).toEqual([14, 10]);
    expect([bien.x, bien.y]).toEqual([9, 10]);
  });

  it('nadie se queda atrapado: desde cualquier sitio se vuelve a la puerta', () => {
    // El grafo entero de una vez y, al revés, quién llega a la puerta.
    const haciaAtras = new Map<string, Set<string>>();
    for (const [k, e] of todos) {
      for (const t of siguientes(e, TODAS)) {
        const kt = claveEstado(t);
        if (!haciaAtras.has(kt)) haciaAtras.set(kt, new Set());
        haciaAtras.get(kt)!.add(k);
      }
    }
    const vuelven = new Set([...todos.keys()].filter((k) => k.startsWith('9,14|')));
    const cola = [...vuelven];
    while (cola.length) {
      for (const a of haciaAtras.get(cola.pop()!) ?? []) {
        if (!vuelven.has(a)) {
          vuelven.add(a);
          cola.push(a);
        }
      }
    }
    expect([...todos.keys()].filter((k) => !vuelven.has(k))).toEqual([]);
  });

  it('los tres aprendices no se esquivan, ni andando ni llevado por el viento', () => {
    for (const id of ['aprendiz-aire-1', 'aprendiz-aire-2', 'aprendiz-aire-3']) {
      const p = GIMNASIO_AIRE.personajes.find((x) => x.id === id)!;
      const ve = new Set(vision(m, 'gimnasio-aire', p));
      expect(ve.size, id).toBeGreaterThan(0);
      expect([...explorar(TODAS, ve).vistos.values()].some(delanteLider), id).toBe(false);
    }
  });
});
