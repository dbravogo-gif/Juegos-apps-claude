// Qué aprende cada criatura y a qué nivel (PLAN-ATAQUES.md, paso 4; 2026-12-04). Lo genera
// herramientas/criaturas/aprendizaje.py desde la referencia de cada forma; estas son las reglas del
// plan, sobre los datos del juego. Lo de las primeras formas al nivel 1 y el primer ataque de tipo de
// las iniciales está en ataques.test.ts. La línea que se transforma queda fuera: la define el autor.
import { describe, expect, it } from 'vitest';
import type { Especie } from '../src/core/modelo';
import { ATAQUES_DE_LEYENDA, ATAQUES_ESPECIALES, ATAQUES_EXCLUSIVOS, ESCALON_ATAQUE } from '../src/data/ataques';
import { SALAS_TEIDE } from '../src/data/cueva-teide';
import { ESPECIES_CRIATURAS } from '../src/data/criaturas';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

const ids = new Set([...ESPECIES_CRIATURAS.map((e) => e.id), ...Object.keys(DATOS.especies).filter((id) => id.startsWith('inicial-'))]);
const especies = [...ids].map((id) => DATOS.especies[id]!);
const anterior = new Map<string, { de: Especie; nivel: number }>();
for (const e of especies) for (const ev of e.evoluciona ?? []) anterior.set(ev.a, { de: e, nivel: ev.nivel });
const primeras = especies.filter((e) => !anterior.has(e.id));

/** Desde qué nivel se puede aprender cada escalón (plan: nada del III antes del 18, del IV antes del 28 ni del V antes del 40). */
const DESDE: Record<string, number> = { I: 1, II: 6, III: 18, IV: 28, V: 40 };
const escalon = (id: string) => ESCALON_ATAQUE[id];
const deDanio = (id: string) => DATOS.movimientos[id]!.categoria !== 'estado';

/** Las formas de una línea, de la primera a la última (la primera evolución de cada una). */
function linea(primera: Especie): Especie[] {
  const r = [primera];
  for (let e = primera; e.evoluciona?.length; ) r.push((e = DATOS.especies[e.evoluciona[0]!.a]!));
  return r;
}

describe('qué aprende cada criatura', () => {
  it('todo lo que aprende existe, sin repetir y en orden de nivel', () => {
    for (const e of especies) {
      const movs = e.aprende.map((a) => a.movimiento);
      for (const m of movs) expect(DATOS.movimientos[m], `${e.id}: ${m}`).toBeDefined();
      expect(new Set(movs).size, `${e.id}: repetidos`).toBe(movs.length);
      const niveles = e.aprende.map((a) => a.nivel);
      expect(niveles, e.id).toEqual([...niveles].sort((a, b) => a - b));
    }
  });

  it('cada escalón, desde su nivel: nada del III antes del 18, del IV antes del 28 ni del V antes del 40', () => {
    for (const e of especies) {
      for (const a of e.aprende) {
        const esc = escalon(a.movimiento);
        if (esc) expect(a.nivel, `${e.id}: ${a.movimiento} (${esc})`).toBeGreaterThanOrEqual(DESDE[esc]!);
      }
    }
  });

  it('el escalón V, solo las formas finales fuertes (quintil 4 o 5)', () => {
    for (const e of especies) {
      const v = e.aprende.filter((a) => escalon(a.movimiento) === 'V').map((a) => a.movimiento);
      if (!v.length) continue;
      expect(e.evoluciona ?? [], `${e.id}: ${v} sin ser final`).toEqual([]);
      expect(e.expBase, `${e.id}: ${v} sin ser fuerte`).toBeGreaterThanOrEqual(170);
    }
  });

  it('como mucho cuatro al nivel 1 y dos en cualquier otro nivel', () => {
    for (const e of especies) {
      const cuenta = new Map<number, number>();
      for (const a of e.aprende) cuenta.set(a.nivel, (cuenta.get(a.nivel) ?? 0) + 1);
      for (const [nivel, n] of cuenta) expect(n, `${e.id}, nivel ${nivel}`).toBeLessThanOrEqual(nivel === 1 ? 4 : 2);
    }
  });

  it('las primeras formas, sin Lucha antes del 11 ni prioridad antes del 15 (o su evolución, si es antes)', () => {
    // Autor, 2026-12-12: Kotono con Agarrón y Arrancada al 1-6 arrasaba con tanta criatura Normal y Roca.
    for (const e of primeras) {
      const tope = (n: number) => Math.min(n, e.evoluciona?.[0]?.nivel ?? 99);
      for (const a of e.aprende) {
        const m = DATOS.movimientos[a.movimiento]!;
        if (m.tipo === 'lucha') expect(a.nivel, `${e.id}: ${a.movimiento}`).toBeGreaterThanOrEqual(tope(11));
        if ((m.prioridad ?? 0) > 0) expect(a.nivel, `${e.id}: ${a.movimiento}`).toBeGreaterThanOrEqual(tope(15));
      }
    }
  });

  it('uno de daño de su tipo antes del nivel 12 (las primeras formas) o al evolucionar (las demás)', () => {
    for (const e of especies) {
      const tope = anterior.get(e.id)?.nivel ?? 11;
      const propio = e.aprende.some((a) => a.nivel <= tope && deDanio(a.movimiento) && e.tipos.includes(DATOS.movimientos[a.movimiento]!.tipo));
      expect(propio, `${e.id}: nada de ${e.tipos[0]} hasta el ${tope}`).toBe(true);
    }
  });

  it('con dos tipos, aprende ataques de daño de los dos', () => {
    for (const e of especies) {
      for (const t of e.tipos) {
        expect(e.aprende.some((a) => deDanio(a.movimiento) && DATOS.movimientos[a.movimiento]!.tipo === t), `${e.id}: nada de ${t}`).toBe(true);
      }
    }
  });

  it('la evolucionada sabe lo que la anterior aprendía hasta su evolución', () => {
    for (const [id, { de, nivel }] of anterior) {
      const suyos = new Set(DATOS.especies[id]!.aprende.map((a) => a.movimiento));
      for (const a of de.aprende) if (a.nivel <= nivel) expect(suyos.has(a.movimiento), `${id}: le falta ${a.movimiento}`).toBe(true);
    }
  });

  // Las reglas para que se jueguen bien (probador, 2026-12-04).
  it('nada flojo tarde: desde el 25, ninguno de daño del escalón I, y desde el 35, ni del II (salvo los rápidos)', () => {
    for (const e of especies) {
      for (const a of e.aprende) {
        if (!deDanio(a.movimiento) || (DATOS.movimientos[a.movimiento]!.prioridad ?? 0) > 0) continue;
        if (a.nivel >= 25) expect(escalon(a.movimiento), `${e.id}: ${a.movimiento} al ${a.nivel}`).not.toBe('I');
        if (a.nivel >= 35) expect(escalon(a.movimiento), `${e.id}: ${a.movimiento} al ${a.nivel}`).not.toBe('II');
      }
    }
  });

  it('evolucionar no hace perder ataques: la evolucionada aprende los de daño de su tipo que la anterior aprendía después', () => {
    for (const [id, { de, nivel }] of anterior) {
      const e = DATOS.especies[id]!;
      const suyos = new Set(e.aprende.map((a) => a.movimiento));
      for (const a of de.aprende) {
        if (a.nivel > nivel && deDanio(a.movimiento) && e.tipos.includes(DATOS.movimientos[a.movimiento]!.tipo)) {
          expect(suyos.has(a.movimiento), `${id}: le falta ${a.movimiento}`).toBe(true);
        }
      }
    }
  });

  it('cegar y la cólera, no antes del nivel 12; el clima, solo el de su tipo', () => {
    for (const e of especies) {
      for (const a of e.aprende) {
        const m = DATOS.movimientos[a.movimiento]!;
        if (m.categoria !== 'estado') continue;
        const efectos = m.efectos ?? [];
        if (efectos.some((f) => f.tipo === 'cegar' || (f.tipo === 'estado' && f.estado === 'colera'))) {
          expect(a.nivel, `${e.id}: ${a.movimiento}`).toBeGreaterThanOrEqual(12);
        }
        if (efectos.some((f) => f.tipo === 'clima')) expect(e.tipos, `${e.id}: ${a.movimiento}`).toContain(m.tipo);
      }
    }
  });

  it('las iniciales suben de escalón en su tipo: del II o más a los 18, el IV a los 28 y la final, el V a los 47', () => {
    const orden = ['I', 'II', 'III', 'IV', 'V'];
    const mejorA = (e: Especie, nivel: number) =>
      Math.max(-1, ...e.aprende.filter((a) => a.nivel <= nivel && deDanio(a.movimiento) && e.tipos.includes(DATOS.movimientos[a.movimiento]!.tipo)).map((a) => orden.indexOf(escalon(a.movimiento)!)));
    for (const p of primeras.filter((e) => e.id.startsWith('inicial-'))) {
      const final = linea(p).at(-1)!;
      expect(mejorA(final, 18), `${final.id} al 18`).toBeGreaterThanOrEqual(orden.indexOf('II'));
      expect(mejorA(final, 28), `${final.id} al 28`).toBeGreaterThanOrEqual(orden.indexOf('IV'));
      expect(mejorA(final, 47), `${final.id} al 47`).toBe(orden.indexOf('V'));
    }
  });

  it('los exclusivos de una inicial los aprende su línea, toda ella, y nadie más', () => {
    for (const [id, dueña] of Object.entries(ATAQUES_EXCLUSIVOS)) {
      const quien = especies.filter((e) => e.aprende.some((a) => a.movimiento === id)).map((e) => e.id);
      expect(quien.length, id).toBeGreaterThan(0);
      for (const e of quien) expect(e, `${id} lo aprende ${e}`).toMatch(new RegExp(`^inicial-${dueña}(-|$)`));
    }
  });

  it('los especiales: 80 de potencia, 10 PP y el efecto al 40 % (autor, 2026-12-15)', () => {
    expect(ATAQUES_ESPECIALES.length).toBeGreaterThanOrEqual(8);
    for (const id of ATAQUES_ESPECIALES) {
      const m = DATOS.movimientos[id]!;
      expect([m.poder, m.pp], id).toEqual([80, 10]);
      for (const f of m.efectos ?? []) if ('prob' in f) expect(f.prob, id).toBe(40);
      expect(id in ATAQUES_EXCLUSIVOS || id in ATAQUES_DE_LEYENDA, `${id} sin dueña`).toBe(true);
    }
  });

  it('cada inicial tiene su especial, y las nuevas lo aprenden solo en la forma final, al evolucionar', () => {
    for (const p of primeras.filter((e) => e.id.startsWith('inicial-'))) {
      const formas = linea(p);
      const tipo = p.id.slice('inicial-'.length);
      const suyos = ATAQUES_ESPECIALES.filter((id) => ATAQUES_EXCLUSIVOS[id] === tipo);
      expect(suyos, p.id).toHaveLength(1);
      if (tipo === 'roca' || tipo === 'electrico') continue; // ya lo tenían, con su nivel de antes
      const enFormas = formas.map((e) => e.aprende.find((a) => a.movimiento === suyos[0]));
      expect(enFormas.slice(0, -1), p.id).toEqual([undefined, undefined]);
      expect(enFormas.at(-1)?.nivel, p.id).toBe(anterior.get(formas.at(-1)!.id)!.nivel);
    }
  });

  it('el especial de una leyenda solo lo aprende ella, y lo trae al capturarla', () => {
    const captura = new Map<string, number>();
    for (const s of SALAS_TEIDE) for (const p of s.personajes ?? []) if (p.leyenda) captura.set(p.leyenda.especie, p.leyenda.nivel);
    for (const [id, dueña] of Object.entries(ATAQUES_DE_LEYENDA)) {
      const quien = especies.filter((e) => e.aprende.some((a) => a.movimiento === id)).map((e) => e.id);
      expect(quien, id).toEqual([dueña]);
      const nivel = captura.get(dueña);
      expect(nivel, `${dueña}: ¿dónde se captura?`).toBeDefined();
      // Entre los cuatro últimos que sabe a ese nivel: los que trae puestos.
      const ultimos = DATOS.especies[dueña]!.aprende.filter((a) => a.nivel <= nivel!).slice(-4).map((a) => a.movimiento);
      expect(ultimos, dueña).toContain(id);
    }
  });

  it('entre 8 y 14 ataques distintos por línea', () => {
    for (const p of primeras) {
      const distintos = new Set(linea(p).flatMap((e) => e.aprende.map((a) => a.movimiento)));
      expect(distintos.size, p.id).toBeGreaterThanOrEqual(8);
      expect(distintos.size, p.id).toBeLessThanOrEqual(14);
    }
  });
});
