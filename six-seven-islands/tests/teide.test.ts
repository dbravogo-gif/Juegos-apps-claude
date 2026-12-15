// El Teide por dentro (TEIDE-Y-LIGA.md, 2026-12-14): la puerta del Sello, las salas de la cueva unidas
// por túneles (`enlaces`) y la mecánica nueva, las bocas por parejas (al pisar una, apareces en la otra;
// algunas, apagadas hasta vencer a quien las guarda).
import { describe, expect, it } from 'vitest';
import { bocaEn, clave, construirInterior, construirMundo, deClave, transitable, vision, type Condicion, type DefInterior, type Mundo } from '../src/core/mundo';
import { SALAS_TEIDE, VESTIBULO_SELLO } from '../src/data/cueva-teide';
import { ENTRENADORES_TEIDE, GUION_TEIDE } from '../src/data/guion-teide';
import { TENERIFE } from '../src/data/islas';
import { PUERTAS_ISLA4 } from '../src/data/isla4';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const sala = (id: string): DefInterior => SALAS_TEIDE.find((s) => s.id === id)!;
const mundo = (id: string): Mundo => construirInterior(sala(id), { x: 0, y: 0 });
const k = (x: number, y: number) => clave(x, y);

/** Las casillas a las que se llega en una sala, andando y por las bocas encendidas, sin pisar las prohibidas. */
function llega(m: Mundo, desde: number, condiciones: ReadonlySet<Condicion>, prohibidas: ReadonlySet<number> = new Set()): Set<number> {
  const vistas = new Set([desde]);
  const cola = [desde];
  while (cola.length) {
    const a = cola.pop()!;
    const salto = bocaEn(m, a, condiciones);
    const siguientes = salto !== null ? [salto] : [];
    const [x, y] = deClave(a);
    for (const [dx, dy] of LADOS) siguientes.push(k(x + dx, y + dy));
    for (const o of siguientes) {
      const [ox, oy] = deClave(o);
      if (vistas.has(o) || prohibidas.has(o) || !transitable(m, ox, oy, { condiciones })) continue;
      vistas.add(o);
      cola.push(o);
    }
  }
  return vistas;
}

/** Si se llega al lado de la escalera (`e` o `z`) de esa casilla. */
const alPie = (r: ReadonlySet<number>, xy: string) => {
  const [x, y] = xy.split(',').map(Number) as [number, number];
  return LADOS.some(([dx, dy]) => r.has(k(x + dx, y + dy)));
};

const vencidos = (...ids: string[]) => ids.map((id) => `vencido:${id}` as Condicion);

describe('el Teide por dentro: las bocas', () => {
  it('una boca lleva a su pareja; apagada, es suelo sin más', () => {
    const m = mundo('teide-galerias');
    expect(bocaEn(m, k(2, 13))).toBe(k(5, 10));
    expect(bocaEn(m, k(5, 10))).toBe(k(2, 13));
    // La blanca, apagada hasta vencer al soldado que la guarda.
    expect(bocaEn(m, k(12, 5), new Set())).toBeNull();
    expect(bocaEn(m, k(12, 5), new Set(vencidos('soldado-galerias-2')))).toBe(k(3, 2));
    expect(bocaEn(m, k(1, 1))).toBeNull();
  });

  it('el mundo no admite bocas sueltas ni sobre la pared', () => {
    const base = { id: 'prueba', nombre: 'Prueba', entrada: { x: 1, y: 1 }, personajes: [], mapa: ['|||||', '|mmm|', '|mmm|', '||d||'] };
    expect(() => construirInterior({ ...base, bocas: { '1,1': { pareja: 'a' } } }, { x: 0, y: 0 })).toThrow(/tiene 1 bocas/);
    expect(() => construirInterior({ ...base, bocas: { '0,1': { pareja: 'a' }, '1,1': { pareja: 'a' } } }, { x: 0, y: 0 })).toThrow(/no está sobre suelo/);
    expect(() => construirInterior({ ...base, bocas: { '1,1': { pareja: 'a' }, '3,2': { pareja: 'a' } } }, { x: 0, y: 0 })).not.toThrow();
  });
});

describe('el Teide por dentro: las salas', () => {
  it('cada túnel lleva a una sala que existe, a su casilla de suelo, y tiene vuelta', () => {
    for (const s of SALAS_TEIDE) {
      const m = mundo(s.id);
      for (const [xy, en] of Object.entries(s.enlaces ?? {})) {
        const [x, y] = xy.split(',').map(Number) as [number, number];
        expect(['e', 'z'], `${s.id} ${xy}`).toContain(m.casillas.get(k(x, y))?.c);
        const otra = sala(en.sala);
        expect(otra, `${s.id} → ${en.sala}`).toBeDefined();
        const mo = mundo(en.sala);
        // (La vuelta de la Cueva del Hielo cae en su compuerta: solo se usa con ella ya abierta.)
        expect(transitable(mo, en.x, en.y, { condiciones: new Set<Condicion>(['liga-vencida', 'chano-huye']) }), `${en.sala} ${en.x},${en.y}`).toBe(true);
        // La vuelta: desde la otra sala, alguna de sus escaleras trae de nuevo aquí, al pie de esta.
        const vuelta = Object.values(otra.enlaces ?? {}).find((v) => v.sala === s.id);
        expect(vuelta, `${en.sala} → ${s.id}`).toBeDefined();
        expect(LADOS.some(([dx, dy]) => vuelta!.x === x + dx && vuelta!.y === y + dy), `${en.sala} vuelve al pie de ${xy}`).toBe(true);
      }
    }
  });

  it('la puerta del Sello lleva al vestíbulo y no se abre hasta vencer a Chano', () => {
    expect(PUERTAS_ISLA4.canadas!['20,12']).toBe('teide-vestibulo');
    expect(VESTIBULO_SELLO.cerrada?.condicion).toBe('sello-abierto');
    expect(ENTRENADORES_TEIDE['chano-sello']!.condicion).toBe('sello-abierto');
    // Chano y su comandante: 2 contra 2, con tu segundo amigo de aliado.
    expect(ENTRENADORES_TEIDE['chano-sello']!.pareja?.entrenador).toBe('comandante-sello');
    expect(TENERIFE.interiores.map((d) => d.id)).toEqual(expect.arrayContaining(SALAS_TEIDE.map((s) => s.id)));
  });

  it('se sube del vestíbulo a la estación vieja venciendo a los soldados y con Chano huido, y no antes', () => {
    const todo = new Set<Condicion>([...vencidos(...Object.keys(ENTRENADORES_TEIDE)), 'sello-abierto', 'chano-huye']);
    const tramos: [string, string][] = [['teide-vestibulo', '9,0'], ['teide-galerias', '10,0'], ['teide-lago', '17,0'], ['teide-camara', '9,0']];
    for (const [id, arriba] of tramos) {
      const s = sala(id);
      const m = mundo(id);
      expect(alPie(llega(m, k(s.entrada.x, s.entrada.y), todo), arriba), `${id}: se llega a ${arriba}`).toBe(true);
    }
    // Sin vencer al segundo soldado, la boca blanca está apagada y no se sube de las galerías.
    const g = sala('teide-galerias');
    const sinSoldado = new Set([...todo].filter((c) => c !== 'vencido:soldado-galerias-2'));
    expect(alPie(llega(mundo('teide-galerias'), k(g.entrada.x, g.entrada.y), sinSoldado), '10,0')).toBe(false);
    // Sin que Chano huya, la costra cierra la subida de la cámara.
    const c = sala('teide-camara');
    const sinChano = new Set([...todo].filter((x) => x !== 'chano-huye'));
    expect(alPie(llega(mundo('teide-camara'), k(c.entrada.x, c.entrada.y), sinChano), '9,0')).toBe(false);
    // Y la Cueva del Hielo, cerrada hasta vencer a la Liga.
    const l = sala('teide-lago');
    expect(alPie(llega(mundo('teide-lago'), k(l.entrada.x, l.entrada.y), todo), '3,0')).toBe(false);
    expect(alPie(llega(mundo('teide-lago'), k(l.entrada.x, l.entrada.y), new Set<Condicion>([...todo, 'liga-vencida'])), '3,0')).toBe(true);
  });

  it('cada soldado obligatorio corta su sala: sin pasar por lo que ve, no se sube', () => {
    const todo = new Set<Condicion>([...vencidos(...Object.keys(ENTRENADORES_TEIDE)), 'sello-abierto', 'chano-huye']);
    const arriba: Record<string, string> = { 'teide-galerias': '10,0', 'teide-lago': '17,0', 'teide-camara': '9,0', 'teide-estacion': '8,1' };
    let n = 0;
    for (const s of SALAS_TEIDE) {
      const m = mundo(s.id);
      for (const p of s.personajes.filter((x) => x.entrenador?.obligatorio)) {
        n++;
        const ve = new Set([k(p.x, p.y), ...vision(m, s.id, p)]);
        const r = llega(m, k(s.entrada.x, s.entrada.y), todo, ve);
        // O corta la subida, o (el segundo de las galerías) guarda la boca que lleva a ella.
        const corta = !alPie(r, arriba[s.id]!) || (p.id === 'soldado-galerias-2' && !r.has(k(12, 5)));
        expect(corta, `${p.id} se esquiva`).toBe(true);
      }
    }
    expect(n).toBe(6);
  });

  it('cada sala tiene gente u objetos, y quien cura o vende existe', () => {
    for (const s of SALAS_TEIDE) expect(s.personajes.length + (s.objetos?.length ?? 0), s.id).toBeGreaterThan(0);
    expect(TENERIFE.curanderos['enfermera-teide']).toBe('refugio-canadas');
    expect(TENERIFE.tenderos.has('tendero-teide')).toBe(true);
    for (const id of ['enfermera-teide', 'tendero-teide', 'operario-teleferico']) expect(sala('teide-estacion').personajes.some((p) => p.id === id), id).toBe(true);
  });
});

describe('el Teide por dentro: niveles y legendarias', () => {
  it('sus entrenadores van del 54 al 59 y ninguna criatura sale evolucionada antes de tiempo', () => {
    for (const [id, def] of Object.entries(ENTRENADORES_TEIDE)) {
      const niveles = def.rama ? def.rama.niveles : def.equipo.map((e) => e.nivel);
      for (const n of niveles) {
        expect(n, id).toBeGreaterThanOrEqual(54);
        expect(n, id).toBeLessThanOrEqual(59);
      }
      for (const e of def.equipo) {
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
  });

  it('sus salvajes existen, del 53 al 60, y cada sala con malpaís tiene tabla', () => {
    for (const s of SALAS_TEIDE) {
      const hay = s.mapa.some((f) => f.includes(';'));
      expect(Boolean(TENERIFE.encuentros[s.id]), s.id).toBe(hay);
      for (const e of TENERIFE.encuentros[s.id] ?? []) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        expect(e.nivel[0]).toBeGreaterThanOrEqual(53);
        expect(e.nivel[1]).toBeLessThanOrEqual(60);
        const previa = Object.values(DATOS.especies).find((x) => x.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel[0], e.especie).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
  });

  it('la legendaria de la Cueva del Hielo espera tras el permafrost, se combate desde su diálogo y, capturada, se va', () => {
    const p = sala('teide-hielo').personajes.find((x) => x.leyenda)!;
    // Sale en la escena del deshielo (autor, 2026-12-14): el permafrost solo lo funde una Infernal, tras la Liga.
    expect(p.con).toBe('escena:hieltitan');
    const hielo = sala('teide-hielo').personajes.find((x) => x.permafrost)!;
    expect(hielo.permafrost).toEqual({ tipo: 'infernal', funde: 'fundido:hieltitan', con: 'liga-vencida' });
    expect(hielo.sin).toBe('escena:hieltitan');
    expect(p.sin).toBe(`vencido:${p.id}`);
    expect(DATOS.especies[p.leyenda!.especie]).toBeDefined();
    expect(GUION_TEIDE[p.id]!.some((e) => e.dialogo.efecto?.leyenda === p.id)).toBe(true);
  });

  it('Chano huye por la costra de la cámara al verte, y su escena abre el paso', () => {
    const chano = sala('teide-camara').personajes.find((x) => x.id === 'chano-camara')!;
    expect(chano.con).toBe('sello-abierto');
    expect(chano.sin).toBe('chano-huye');
    expect(GUION_TEIDE['chano-camara']!.some((e) => e.dialogo.efecto?.condicion === 'chano-huye')).toBe(true);
    expect(sala('teide-camara').cierres?.['9,1']?.condicion).toBe('chano-huye');
  });

  it('el mapa de Tenerife sigue cargando con la puerta nueva', () => {
    expect(() => construirMundo(TENERIFE.def)).not.toThrow();
  });
});
