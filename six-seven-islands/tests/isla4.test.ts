// Tenerife (2026-11-30; ISLA-4.md), fase 1: Santa Cruz, La Laguna y Anaga, con el barco desde
// Agaete. Desde el muelle se llega a todo; las zonas se tocan; los entrenadores ven por donde se
// pasa; en Anaga, la hierba y el guarda no se esquivan camino de la playa.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, construirInterior, construirMundo, deClave, DE_ENCUENTROS, transitable, vision } from '../src/core/mundo';
import { ISLAS, GRAN_CANARIA, TENERIFE } from '../src/data/islas';
import { ISLA_4, PUERTAS_ISLA4 } from '../src/data/isla4';
import { GUION_ISLA3 } from '../src/data/guion-isla3';
import { GUION_ISLA4 } from '../src/data/guion-isla4';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { quienEs } from '../src/data/entrenadores-isla1';
import { objetivoActual } from '../src/core/guion';

const m = construirMundo(ISLA_4);
const zona = (id: string) => m.zonas.get(id)!;
const enIsla = (z: string, x: number, y: number) => clave(zona(z).origen.x + x, zona(z).origen.y + y);
const llegada = enIsla(TENERIFE.llegada.zona, TENERIFE.llegada.x, TENERIFE.llegada.y);
const r = alcanzables(m, [llegada]);
const vecinas = (k: number) => {
  const [x, y] = deClave(k);
  return [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)];
};
/** ¿Se llega a la playa de Benijo (la arena de Anaga) sin pisar estas casillas? */
const llegaALaPlaya = (prohibidas: Set<number>) =>
  [...alcanzables(m, [llegada], { prohibidas })].some((k) => m.casillas.get(k)?.zona === 'anaga' && m.casillas.get(k)?.c === 'a');

describe('Tenerife (isla 4), fase 1', () => {
  it('está registrada con su número, se llega en barco desde Agaete tras el terrero y la llegada se pisa', () => {
    expect(ISLAS[4]).toBe(TENERIFE);
    expect(transitable(m, zona('santacruz').origen.x + TENERIFE.llegada.x, zona('santacruz').origen.y + TENERIFE.llegada.y)).toBe(true);
    const barco = GUION_ISLA3['marinero-agaete']!;
    expect(barco[0]!.sin).toBe('gimnasio3-vencido');
    expect(barco.some((e) => e.dialogo.efecto?.viaje === 4 && e.dialogo.efecto.condicion === 'isla3-completada')).toBe(true);
    // Y de Santa Cruz se puede volver a Gran Canaria.
    expect(GUION_ISLA4['marinero-santacruz']!.some((e) => e.dialogo.efecto?.viaje === 3)).toBe(true);
    expect(zona('santacruz').personajes.some((p) => p.id === 'marinero-santacruz')).toBe(true);
  });

  it('de vuelta a Gran Canaria se llega al muelle de Agaete, y la llegada se pisa', () => {
    const l = GRAN_CANARIA.llegadas![4]!;
    expect(l.zona).toBe('agaete');
    const mg = construirMundo(GRAN_CANARIA.def);
    const zg = mg.zonas.get(l.zona)!;
    expect(transitable(mg, zg.origen.x + l.x, zg.origen.y + l.y)).toBe(true);
  });

  it('desde el muelle se llega a La Laguna y a Anaga, a cada puerta, a cada personaje y a cada objeto', () => {
    for (const z of ['laguna', 'anaga']) expect([...r].some((k) => m.casillas.get(k)?.zona === z), z).toBe(true);
    // Y a nada más: la carretera del Puerto de la Cruz (fase 2) no lleva a ningún sitio todavía.
    for (const k of r) expect(m.casillas.get(k)?.zona, `${deClave(k)}`).toMatch(/^(santacruz|laguna|anaga)$/);
    for (const [z, puertas] of Object.entries(PUERTAS_ISLA4)) {
      for (const xy of Object.keys(puertas)) {
        const [x, y] = xy.split(',').map(Number);
        expect(vecinas(enIsla(z, x!, y!)).some((v) => r.has(v)), `${z} ${xy}`).toBe(true);
      }
    }
    for (const z of ISLA_4.zonas) {
      for (const p of z.personajes) expect(vecinas(enIsla(z.id, p.x, p.y)).some((v) => r.has(v)), p.id).toBe(true);
      for (const o of z.objetos ?? []) expect(r.has(enIsla(z.id, o.x, o.y)), o.id).toBe(true);
    }
  });

  it('en Anaga, la hierba corta la senda y el guarda no se esquiva camino de la playa', () => {
    expect(zona('anaga').hierbaObligatoria).toBe(true);
    expect(llegaALaPlaya(new Set())).toBe(true);
    const hierba = new Set([...m.casillas].filter(([, c]) => c.zona === 'anaga' && DE_ENCUENTROS.has(c.c)).map(([k]) => k));
    expect(llegaALaPlaya(hierba)).toBe(false);
    const guarda = zona('anaga').personajes.find((p) => p.id === 'guarda-anaga')!;
    expect(llegaALaPlaya(new Set(vision(m, 'anaga', guarda)))).toBe(false);
  });

  it('cada entrenador ve casillas por las que se pasa, dice quién es y tiene equipo que existe', () => {
    for (const p of ISLA_4.zonas.flatMap((z) => z.personajes.filter((x) => x.entrenador).map((x) => ({ ...x, zona: z.id })))) {
      expect(vision(m, p.zona, p).some((k) => r.has(k)), p.id).toBe(true);
      expect(TENERIFE.entrenadores[p.id], p.id).toBeDefined();
    }
    for (const [id, def] of Object.entries(TENERIFE.entrenadores)) {
      expect(quienEs(id), id).toBeDefined();
      expect(def.equipo.length, id).toBeGreaterThan(0);
      for (const e of def.equipo) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        // Por encima de los líderes de Gran Canaria (28 a 30) y del 28 al 31 en esta fase.
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(28);
        expect(e.nivel, `${id}: ${e.especie}`).toBeLessThanOrEqual(31);
        // Ninguna, evolucionada antes de tiempo.
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        const a = previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0;
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(a);
      }
    }
  });

  it('sus salvajes existen, van del nivel 26 al 30 y ninguna sale evolucionada antes de tiempo', () => {
    for (const [z, t] of Object.entries(TENERIFE.encuentros)) {
      expect(zona(z), z).toBeDefined();
      // Cada zona con tabla tiene hierba, y cada zona con hierba, tabla.
      expect([...m.casillas.values()].some((c) => c.zona === z && DE_ENCUENTROS.has(c.c)), z).toBe(true);
      for (const e of t) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        expect(e.nivel[0]).toBeGreaterThanOrEqual(26);
        expect(e.nivel[1], z).toBeLessThanOrEqual(30);
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel[0], e.especie).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
    for (const z of ISLA_4.zonas) {
      if ([...m.casillas.values()].some((c) => c.zona === z.id && DE_ENCUENTROS.has(c.c))) expect(TENERIFE.encuentros[z.id], z.id).toBeDefined();
    }
  });

  it('sus interiores tienen salida y gente, y las enfermeras y los tenderos existen', () => {
    for (const def of TENERIFE.interiores) {
      const s = construirInterior(def, { x: 0, y: 0 });
      const salida = def.id.endsWith('-arriba') ? 'z' : 'd';
      expect([...s.casillas.values()].filter((c) => c.c === salida), def.id).toHaveLength(1);
      if (!def.id.endsWith('-arriba')) expect(def.personajes.length, def.id).toBeGreaterThan(0);
    }
    const gente = new Set(TENERIFE.interiores.flatMap((d) => d.personajes.map((p) => p.id)));
    for (const id of [...Object.keys(TENERIFE.curanderos), ...TENERIFE.tenderos]) expect(gente.has(id), id).toBe(true);
    expect(TENERIFE.interiores.some((d) => d.id === TENERIFE.refugio)).toBe(true);
  });

  it('el objetivo lleva a Anaga y, tras el guarda, avisa de que el resto llega pronto', () => {
    const o = TENERIFE.objetivos;
    expect(objetivoActual(o, [])).toBe(o[0]!.texto);
    expect(objetivoActual(o, ['vencido:guarda-anaga'])).toBe(o[1]!.texto);
    // Y en Gran Canaria, el último objetivo ya dice que el barco sale.
    expect(GRAN_CANARIA.objetivos.at(-1)!.texto).toMatch(/Toma el barco a Tenerife/);
  });
});
