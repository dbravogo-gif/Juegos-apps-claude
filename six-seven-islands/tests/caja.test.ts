// La caja del refugio (autor, 2026-12-11): las criaturas que no caben en el equipo se guardan en
// ella, y se abre en el ordenador de cada refugio.
import { describe, expect, it } from 'vitest';
import { MAX_EQUIPO, dejarEnCaja, guardarCapturada, puedeDejar, sacarDeCaja } from '../src/core/caja';
import { crearCriatura } from '../src/core/criatura';
import { vidaMaxima } from '../src/core/estadisticas';
import { crearExploracion, interactuar } from '../src/core/explorar';
import { deserializar, serializar } from '../src/core/guardado';
import { alcanzables, clave, construirInterior } from '../src/core/mundo';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { ISLAS } from '../src/data/islas';

const rng = crearRng(7);
const una = (nivel = 10) => crearCriatura(DATOS, 'inicial-agua', nivel, rng);

describe('dejar y sacar', () => {
  it('nunca deja el equipo vacío ni sin nadie en pie', () => {
    expect(puedeDejar([una()], 0)).toBe(false);
    const caida = { ...una(), vida: 0 };
    expect(puedeDejar([una(), caida], 0)).toBe(false);
    expect(puedeDejar([una(), caida], 1)).toBe(true);
  });

  it('la que se deja se cura y la que se saca va la última del equipo', () => {
    const herida = { ...una(20), vida: 1 };
    const r = dejarEnCaja([una(), herida], [], 1, DATOS)!;
    expect(r.equipo).toHaveLength(1);
    expect(r.caja[0]!.vida).toBe(vidaMaxima(herida, DATOS));
    const s = sacarDeCaja(r.equipo, r.caja, 0)!;
    expect(s.equipo.map((c) => c.nivel)).toEqual([10, 20]);
    expect(s.caja).toHaveLength(0);
  });

  it('no saca con el equipo lleno, y la capturada con el equipo lleno va a la caja', () => {
    const lleno = Array.from({ length: MAX_EQUIPO }, () => una());
    expect(sacarDeCaja(lleno, [una()], 0)).toBeNull();
    const r = guardarCapturada(lleno, [], { ...una(3), vida: 1 }, DATOS);
    expect(r.aCaja).toBe(true);
    expect(r.equipo).toHaveLength(MAX_EQUIPO);
    expect(r.caja[0]!.vida).toBeGreaterThan(1);
    expect(guardarCapturada([una()], [], una(3), DATOS).aCaja).toBe(false);
  });
});

describe('el ordenador de cada refugio', () => {
  const refugios = Object.values(ISLAS).flatMap((isla) => isla.interiores.filter((d) => d.id.startsWith('refugio-')).map((d) => ({ isla: isla.numero, d })));

  it('hay refugios en las cinco islas', () => {
    expect(new Set(refugios.map((r) => r.isla)).size).toBe(5);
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
});
