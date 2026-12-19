// La caja del refugio (autor, 2026-12-11): las criaturas que no caben en el equipo se guardan en
// ella, y se abre en el ordenador de cada refugio.
import { describe, expect, it } from 'vitest';
import { CAJAS_MINIMAS, HUECOS_POR_CAJA, MAX_EQUIPO, cajasVisibles, compactarCaja, enCaja, guardarCapturada, moverCriatura, primerHuecoLibre, puedeDejar, type Hueco } from '../src/core/caja';
import { crearCriatura } from '../src/core/criatura';
import { vidaMaxima } from '../src/core/estadisticas';
import { crearExploracion, interactuar } from '../src/core/explorar';
import { deserializar, serializar } from '../src/core/guardado';
import { alcanzables, clave, construirInterior } from '../src/core/mundo';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { ISLAS } from '../src/data/islas';
import { TIPOS } from '../src/data/tipos';
import { COLUMNAS_CAJA, FILAS_CAJA } from '../src/core/caja';
import { avisoCaja } from '../src/sistemas/combate/aviso-caja';
import { TIPOS_DE_CAJA, lugarDe, moverCursor, posicionInicial, tipoDeCaja, type Posicion } from '../src/sistemas/menu/pantalla-caja';

const rng = crearRng(7);
const una = (nivel = 10) => crearCriatura(DATOS, 'inicial-agua', nivel, rng);
const equipoDe = (n: number) => Array.from({ length: n }, (_, i) => una(10 + i));

describe('mover entre el equipo y la caja', () => {
  it('nunca deja el equipo vacío ni sin nadie en pie', () => {
    expect(puedeDejar([una()], 0)).toBe(false);
    const caida = { ...una(), vida: 0 };
    expect(puedeDejar([una(), caida], 0)).toBe(false);
    expect(puedeDejar([una(), caida], 1)).toBe(true);
    const sola = moverCriatura([una()], [], { en: 'equipo', i: 0 }, { en: 'caja', i: 3 }, DATOS);
    expect(sola.ok).toBe(false);
    const sinPie = moverCriatura([una(), caida], [], { en: 'equipo', i: 0 }, { en: 'caja', i: 0 }, DATOS);
    expect(sinPie.ok).toBe(false);
  });

  it('la que se deja se cura, en el hueco que se elige, y la que se saca va la última del equipo', () => {
    const herida = { ...una(20), vida: 1 };
    const r = moverCriatura([una(), herida], [], { en: 'equipo', i: 1 }, { en: 'caja', i: 7 }, DATOS);
    if (!r.ok) throw new Error(r.motivo);
    expect(r.equipo).toHaveLength(1);
    expect(r.caja).toHaveLength(8); // huecos libres: la criatura va al 7, no al 0
    expect(r.caja.slice(0, 7).every((h) => h === null)).toBe(true);
    expect(r.caja[7]!.vida).toBe(vidaMaxima(herida, DATOS));
    const s = moverCriatura(r.equipo, r.caja, { en: 'caja', i: 7 }, { en: 'equipo', i: 5 }, DATOS);
    if (!s.ok) throw new Error(s.motivo);
    expect(s.equipo.map((c) => c.nivel)).toEqual([10, 20]);
    expect(s.caja).toHaveLength(0); // sin huecos vacíos al final
  });

  it('no hay sitio con el equipo lleno, pero se cambian de sitio si el puesto está ocupado', () => {
    const lleno = equipoDe(MAX_EQUIPO);
    const guardada = { ...una(33), vida: 1 };
    const caja: Hueco[] = [null, guardada];
    const sin = moverCriatura(lleno, caja, { en: 'caja', i: 1 }, { en: 'equipo', i: MAX_EQUIPO }, DATOS);
    expect(sin.ok).toBe(false);
    const cambio = moverCriatura(lleno, caja, { en: 'caja', i: 1 }, { en: 'equipo', i: 2 }, DATOS);
    if (!cambio.ok) throw new Error(cambio.motivo);
    expect(cambio.equipo).toHaveLength(MAX_EQUIPO);
    expect(cambio.equipo[2]!.nivel).toBe(33);
    expect(cambio.caja[1]!.nivel).toBe(12); // la del puesto 2 quedó en el hueco de la otra, curada
    expect(cambio.caja[1]!.vida).toBe(vidaMaxima(cambio.caja[1]!, DATOS));
    expect(lleno[2]!.nivel).toBe(12); // no toca lo que recibe
    expect(caja[1]).toBe(guardada);
  });

  it('dentro de la caja se mueve o se cambia, y el mismo sitio no cambia nada', () => {
    const caja: Hueco[] = [una(5), null, una(6)];
    const m = moverCriatura([una()], caja, { en: 'caja', i: 0 }, { en: 'caja', i: 31 }, DATOS);
    if (!m.ok) throw new Error(m.motivo);
    expect(m.caja[0]).toBeNull();
    expect(m.caja[31]!.nivel).toBe(5);
    const c = moverCriatura([una()], caja, { en: 'caja', i: 0 }, { en: 'caja', i: 2 }, DATOS);
    if (!c.ok) throw new Error(c.motivo);
    expect([c.caja[0]!.nivel, c.caja[2]!.nivel]).toEqual([6, 5]);
    const igual = moverCriatura([una()], caja, { en: 'caja', i: 2 }, { en: 'caja', i: 2 }, DATOS);
    expect(igual.ok && igual.cambiadas).toBe(false);
    const nada = moverCriatura([una()], caja, { en: 'caja', i: 1 }, { en: 'caja', i: 4 }, DATOS);
    expect(nada.ok).toBe(false);
  });

  it('en el equipo se reordena, y a un puesto vacío va al final', () => {
    const eq = equipoDe(3);
    const r = moverCriatura(eq, [], { en: 'equipo', i: 0 }, { en: 'equipo', i: 4 }, DATOS);
    if (!r.ok) throw new Error(r.motivo);
    expect(r.equipo.map((c) => c.nivel)).toEqual([11, 12, 10]);
    expect(moverCriatura(eq, [], { en: 'equipo', i: 0 }, { en: 'equipo', i: MAX_EQUIPO }, DATOS).ok).toBe(false);
  });
});

describe('huecos y cajas', () => {
  it('la capturada con el equipo lleno va al primer hueco libre de la caja, curada', () => {
    const lleno = equipoDe(MAX_EQUIPO);
    const caja: Hueco[] = [una(), null, una()];
    const r = guardarCapturada(lleno, caja, { ...una(3), vida: 1 }, DATOS);
    expect(r.aCaja).toBe(true);
    expect(r.equipo).toHaveLength(MAX_EQUIPO);
    expect(r.caja[1]!.nivel).toBe(3);
    expect(r.caja[1]!.vida).toBeGreaterThan(1);
    expect(guardarCapturada([una()], [], una(3), DATOS).aCaja).toBe(false);
  });

  it('el aviso de la brillante coincide con el hueco real, incluso al abrir otra caja', () => {
    const brillante = { ...una(), brillante: true as const };
    const equipo = equipoDe(MAX_EQUIPO);
    const caja: Hueco[] = equipoDe(HUECOS_POR_CAJA * CAJAS_MINIMAS);
    expect(avisoCaja(caja, 'Cronti', true)).toContain('✦ Cronti brillante va a la caja 16 del refugio (fila 1, columna 1)');
    expect(guardarCapturada(equipo, caja, brillante, DATOS).caja[caja.length]?.brillante).toBe(true);
    caja[HUECOS_POR_CAJA + COLUMNAS_CAJA + 2] = null;
    expect(avisoCaja(caja, 'Cronti', true)).toContain('caja 2 del refugio (fila 2, columna 3)');
    expect(avisoCaja(caja, 'Cronti', false)).not.toContain('brillante');
  });

  it('el primer hueco libre y la caja compactada', () => {
    expect(primerHuecoLibre([])).toBe(0);
    expect(primerHuecoLibre([una(), una()])).toBe(2);
    expect(primerHuecoLibre([una(), null, una()])).toBe(1);
    expect(compactarCaja([una(), null, null])).toHaveLength(1);
    expect(compactarCaja([null, null])).toHaveLength(0);
    expect(enCaja([null, una(), null, una()])).toHaveLength(2);
  });

  it('hay 15 cajas, y más solo si una criatura queda más allá', () => {
    expect(cajasVisibles([])).toBe(CAJAS_MINIMAS);
    const lejos: Hueco[] = [];
    lejos[CAJAS_MINIMAS * HUECOS_POR_CAJA] = una();
    expect(cajasVisibles(Array.from(lejos, (h) => h ?? null))).toBe(CAJAS_MINIMAS + 1);
  });

  it('una partida de antes (la caja seguida) es una caja válida: ocupa los primeros huecos', () => {
    const vieja = [una(4), una(5)];
    expect(compactarCaja(vieja)).toHaveLength(2);
    expect(primerHuecoLibre(vieja)).toBe(2);
    expect(enCaja(vieja)).toEqual(vieja);
  });
});

describe('colores de las cajas', () => {
  it('son los 17 tipos menos Oscuridad y Veneno, que no se ven bien con las criaturas (autor, 2026-12-13)', () => {
    expect(TIPOS_DE_CAJA).toHaveLength(CAJAS_MINIMAS);
    const ids = TIPOS.map((t) => t.id);
    expect(new Set(TIPOS_DE_CAJA).size).toBe(15);
    for (const t of TIPOS_DE_CAJA) expect(ids).toContain(t);
    expect(TIPOS_DE_CAJA).not.toContain('oscuridad');
    expect(TIPOS_DE_CAJA).not.toContain('veneno');
    expect(ids.filter((t) => !(TIPOS_DE_CAJA as readonly string[]).includes(t)).sort()).toEqual(['oscuridad', 'veneno']);
    expect(tipoDeCaja(15)).toBe('comun');
  });
});

describe('el cursor de la caja', () => {
  const rejilla = (f: number, c: number, caja = 0): Posicion => ({ cursor: { z: 'rejilla', f, c }, caja });

  it('empieza en el primer hueco y apunta a su sitio en la lista', () => {
    expect(lugarDe(posicionInicial())).toEqual({ en: 'caja', i: 0 });
    expect(lugarDe(rejilla(2, 3, 1))).toEqual({ en: 'caja', i: HUECOS_POR_CAJA + 2 * COLUMNAS_CAJA + 3 });
    expect(lugarDe({ cursor: { z: 'cabecera', c: 0 }, caja: 0 })).toBeNull();
    expect(lugarDe({ cursor: { z: 'equipo', i: 4 }, caja: 0 })).toEqual({ en: 'equipo', i: 4 });
  });

  it('los bordes de la rejilla no dan la vuelta; del primer hueco de una fila se pasa al equipo y se vuelve', () => {
    expect(moverCursor(rejilla(FILAS_CAJA - 1, COLUMNAS_CAJA - 1), 's', 15).cursor).toEqual({ z: 'rejilla', f: FILAS_CAJA - 1, c: COLUMNAS_CAJA - 1 });
    expect(moverCursor(rejilla(0, COLUMNAS_CAJA - 1), 'e', 15).cursor).toEqual({ z: 'rejilla', f: 0, c: COLUMNAS_CAJA - 1 });
    const alEquipo = moverCursor(rejilla(3, 0), 'o', 15);
    expect(alEquipo.cursor).toEqual({ z: 'equipo', i: 3 });
    expect(moverCursor(alEquipo, 'e', 15).cursor).toEqual({ z: 'rejilla', f: 3, c: 0 });
    expect(moverCursor({ cursor: { z: 'equipo', i: 5 }, caja: 0 }, 'e', 15).cursor).toEqual({ z: 'rejilla', f: FILAS_CAJA - 1, c: 0 });
    expect(moverCursor({ cursor: { z: 'equipo', i: 5 }, caja: 0 }, 's', 15).cursor).toEqual({ z: 'equipo', i: 5 });
  });

  it('se pasa de caja desde su nombre, dando la vuelta, y se baja a la misma columna', () => {
    const arriba = moverCursor(rejilla(0, 4), 'n', 15);
    expect(arriba.cursor).toEqual({ z: 'cabecera', c: 4 });
    expect(moverCursor(arriba, 'e', 15).caja).toBe(1);
    expect(moverCursor(arriba, 'o', 15).caja).toBe(14);
    expect(moverCursor({ cursor: arriba.cursor, caja: 14 }, 'e', 15).caja).toBe(0);
    expect(moverCursor(arriba, 's', 15).cursor).toEqual({ z: 'rejilla', f: 0, c: 4 });
  });
});

describe('el ordenador de cada refugio', () => {
  const refugios = Object.values(ISLAS).flatMap((isla) => isla.interiores.filter((d) => d.id.startsWith('refugio-')).map((d) => ({ isla: isla.numero, d })));

  it('hay refugios en las seis islas', () => {
    expect(new Set(refugios.map((r) => r.isla)).size).toBe(6);
  });

  it.each(refugios.map((r) => [`${r.isla} · ${r.d.id}`, r.d] as const))('%s: abre la caja desde una casilla a la que se llega', (_, d) => {
    const m = construirInterior(d, { x: 0, y: 0 });
    const [k] = Object.entries(d.muebles ?? {}).find(([, v]) => v.caja) ?? [];
    expect(k).toBeDefined();
    const [x, y] = k!.split(',').map(Number) as [number, number];
    const e = crearExploracion(m);
    const llega = alcanzables(m, [clave(e.x, e.y)]);
    // Desde alguna casilla de al lado, mirando al ordenador.
    const lados = [
      [x + 1, y, 'o'],
      [x - 1, y, 'e'],
      [x, y + 1, 'n'],
      [x, y - 1, 's'],
    ] as const;
    const abre = lados.some(([ax, ay, mira]) => {
      if (!llega.has(clave(ax, ay))) return false;
      const s = { ...crearExploracion(m), x: ax, y: ay, desdeX: ax, desdeY: ay, mira };
      return interactuar(m, s).some((ev) => ev.tipo === 'caja');
    });
    expect(abre).toBe(true);
  });
});

describe('el guardado', () => {
  it('guarda la caja y las partidas de antes la cargan vacía', () => {
    const base = { version: 1 as const, explorar: { x: 1, y: 1, zona: 'z' } as never, equipo: [una()], mochila: {}, ultimoRefugio: 'r', vencidos: [], rng: crearRng(1) };
    const g = deserializar(serializar({ ...base, caja: [una(33)] }))!;
    expect(g.caja?.[0]?.nivel).toBe(33);
    expect(deserializar(serializar(base))!.caja ?? []).toEqual([]);
  });

  it('los huecos vacíos se guardan como null y se leen igual', () => {
    const base = { version: 1 as const, explorar: { x: 1, y: 1, zona: 'z' } as never, equipo: [una()], mochila: {}, ultimoRefugio: 'r', vencidos: [], rng: crearRng(1) };
    const g = deserializar(serializar({ ...base, caja: compactarCaja([null, una(33), null]) }))!;
    expect(g.caja).toHaveLength(2);
    expect(g.caja?.[0]).toBeNull();
    expect(g.caja?.[1]?.nivel).toBe(33);
  });
});
