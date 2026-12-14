// La Gomera (2026-12-09; ISLA-5.md). Fase 1: San Sebastián, Hermigua y Agulo, y Garajonay, con el
// barco desde Los Cristianos. Fase 2 (2026-12-11): Agando y Chipude, tras la niebla, con el gimnasio. Desde el muelle se llega a todo; las zonas se tocan; los entrenadores
// ven por donde se pasa; en Garajonay, la hierba no se esquiva, el guarda tampoco, y en el Alto tu
// segundo amigo deja la escena del silbo hecha.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, construirInterior, construirMundo, deClave, DE_ENCUENTROS, transitable, vision, type Condicion } from '../src/core/mundo';
import { ISLAS, LA_GOMERA, TENERIFE } from '../src/data/islas';
import { ISLA_5, PUERTAS_ISLA5 } from '../src/data/isla5';
import { GUION_ISLA4 } from '../src/data/guion-isla4';
import { GUION_ISLA5 } from '../src/data/guion-isla5';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { quienEs } from '../src/data/entrenadores-isla1';

const m = construirMundo(ISLA_5);
const zona = (id: string) => m.zonas.get(id)!;
const enIsla = (z: string, x: number, y: number) => clave(zona(z).origen.x + x, zona(z).origen.y + y);
const llegada = enIsla(LA_GOMERA.llegada.zona, LA_GOMERA.llegada.x, LA_GOMERA.llegada.y);
/** Lo que se alcanza con la escena del silbo hecha (abre la niebla hacia Agando). */
const SILBO = new Set<Condicion>(['silbo-garajonay' as Condicion]);
const r = alcanzables(m, [llegada], { condiciones: SILBO });
/** Y con el gimnasio de Chipude vencido: se abre la carretera de Valle Gran Rey. */
const GIMNASIO = new Set<Condicion>(['silbo-garajonay', 'gimnasio5-vencido'] as Condicion[]);
const rv = alcanzables(m, [llegada], { condiciones: GIMNASIO });
const vecinas = (k: number) => {
  const [x, y] = deClave(k);
  return [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)];
};
/** ¿Se llega al Alto de Garajonay (su claro de tierra) sin pisar estas casillas? */
const llegaAlAlto = (prohibidas: Set<number>) =>
  [...alcanzables(m, [llegada], { prohibidas })].some((k) => m.casillas.get(k)?.zona === 'garajonay' && m.casillas.get(k)?.c === ':');

describe('La Gomera (isla 5), fases 1 a 3', () => {
  it('está registrada con su número; el barco de Los Cristianos zarpa tras ver la puerta del Sello', () => {
    expect(ISLAS[5]).toBe(LA_GOMERA);
    expect(transitable(m, zona('sansebastian').origen.x + LA_GOMERA.llegada.x, zona('sansebastian').origen.y + LA_GOMERA.llegada.y)).toBe(true);
    const barco = GUION_ISLA4['marinero-cristianos']!;
    expect(barco[0]!.sin).toBe('sello-visto');
    expect(barco.some((e) => e.dialogo.efecto?.viaje === 5 && e.dialogo.efecto.condicion === 'isla4-completada')).toBe(true);
    // Y de San Sebastián se vuelve a Tenerife.
    expect(GUION_ISLA5['marinero-sansebastian']!.some((e) => e.dialogo.efecto?.servicio === 'barco')).toBe(true);
    expect(zona('sansebastian').personajes.some((p) => p.id === 'marinero-sansebastian')).toBe(true);
  });

  it('de vuelta a Tenerife se llega al muelle de Los Cristianos, y la llegada se pisa', () => {
    const l = TENERIFE.llegadas![5]!;
    expect(l.zona).toBe('cristianos');
    const mt = construirMundo(TENERIFE.def);
    const zt = mt.zonas.get(l.zona)!;
    expect(transitable(mt, zt.origen.x + l.x, zt.origen.y + l.y)).toBe(true);
  });

  it('desde el muelle se llega a Hermigua, a Garajonay y a Chipude, a cada puerta, a cada personaje y a cada objeto', () => {
    for (const z of ['hermigua', 'garajonay', 'chipude']) expect([...r].some((k) => m.casillas.get(k)?.zona === z), z).toBe(true);
    // Sin vencer el gimnasio, el derrumbe cierra Valle Gran Rey; vencido, se llega a todo.
    expect([...r].some((k) => m.casillas.get(k)?.zona === 'vallegranrey')).toBe(false);
    expect([...rv].some((k) => m.casillas.get(k)?.zona === 'vallegranrey')).toBe(true);
    // Y a nada más: no hay huecos que den fuera de las zonas.
    for (const k of rv) expect(m.casillas.get(k)?.zona, `${deClave(k)}`).toMatch(/^(sansebastian|hermigua|garajonay|chipude|vallegranrey)$/);
    for (const [z, puertas] of Object.entries(PUERTAS_ISLA5)) {
      for (const xy of Object.keys(puertas)) {
        const [x, y] = xy.split(',').map(Number);
        expect(vecinas(enIsla(z, x!, y!)).some((v) => rv.has(v)), `${z} ${xy}`).toBe(true);
      }
    }
    for (const z of ISLA_5.zonas) {
      for (const p of z.personajes) expect(vecinas(enIsla(z.id, p.x, p.y)).some((v) => rv.has(v)), p.id).toBe(true);
      for (const o of z.objetos ?? []) expect(rv.has(enIsla(z.id, o.x, o.y)), o.id).toBe(true);
    }
  });

  it('en Garajonay, la hierba no se esquiva y el guarda tampoco, camino del Alto', () => {
    expect(zona('garajonay').hierbaObligatoria).toBe(true);
    expect(llegaAlAlto(new Set())).toBe(true);
    const hierba = new Set([...m.casillas].filter(([, c]) => c.zona === 'garajonay' && DE_ENCUENTROS.has(c.c)).map(([k]) => k));
    expect(llegaAlAlto(hierba)).toBe(false);
    const guarda = zona('garajonay').personajes.find((p) => p.id === 'guarda-garajonay')!;
    expect(llegaAlAlto(new Set([...vision(m, 'garajonay', guarda), enIsla('garajonay', guarda.x, guarda.y)]))).toBe(false);
  });

  it('en cada cruce del laberinto silba alguien, y tu segundo amigo, en el Alto, deja hecha la escena', () => {
    const silbadores = zona('garajonay').personajes.filter((p) => p.id.startsWith('silbador-garajonay'));
    expect(silbadores).toHaveLength(3);
    const amigo = zona('garajonay').personajes.find((p) => p.id === 'amigo2-garajonay')!;
    expect(m.casillas.get(enIsla('garajonay', amigo.x, amigo.y))?.c).toBe(':');
    const escena = GUION_ISLA5['amigo2-garajonay']!;
    expect(escena[0]!.sin).toBe('silbo-garajonay');
    expect(escena[0]!.dialogo.efecto?.condicion).toBe('silbo-garajonay');
    expect(LA_GOMERA.objetivos.map((o) => o.hasta)).toContain('silbo-garajonay');
  });

  it('cada entrenador ve casillas por las que se pasa, dice quién es y tiene equipo que existe', () => {
    for (const p of ISLA_5.zonas.flatMap((z) => z.personajes.filter((x) => x.entrenador).map((x) => ({ ...x, zona: z.id })))) {
      expect(vision(m, p.zona, p).some((k) => rv.has(k)), p.id).toBe(true);
      expect(LA_GOMERA.entrenadores[p.id], p.id).toBeDefined();
    }
    for (const [id, def] of Object.entries(LA_GOMERA.entrenadores)) {
      expect(quienEs(id), id).toBeDefined();
      for (const e of def.equipo) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        // Por encima de los últimos de Tenerife y hasta el líder (44 a 46; ISLA-5.md, y su Glacient, 47); Valle Gran Rey, 43 y 44.
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(38);
        expect(e.nivel, `${id}: ${e.especie}`).toBeLessThanOrEqual(id === 'lider-mental' ? 47 : 46);
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
  });

  it('la niebla cierra la bajada a Agando hasta la escena del silbo, y en Chipude no se esquivan el malpaís ni los dos de la vereda', () => {
    const sinSilbo = alcanzables(m, [llegada]);
    expect([...sinSilbo].some((k) => m.casillas.get(k)?.zona === 'chipude')).toBe(false);
    expect(zona('garajonay').cierre?.condicion).toBe('silbo-garajonay');
    const pueblo = enIsla('chipude', 20, 19);
    expect(r.has(pueblo)).toBe(true);
    expect(zona('chipude').hierbaObligatoria).toBe(true);
    const malpais = new Set([...m.casillas].filter(([, c]) => c.zona === 'chipude' && c.c === ';').map(([k]) => k));
    expect(alcanzables(m, [llegada], { condiciones: SILBO, prohibidas: malpais }).has(pueblo)).toBe(false);
    for (const id of ['pastor-agando', 'escaladora-agando']) {
      const p = zona('chipude').personajes.find((x) => x.id === id)!;
      expect(p.entrenador?.obligatorio, id).toBe(true);
      const prohibidas = new Set([...vision(m, 'chipude', p), enIsla('chipude', p.x, p.y)]);
      expect(alcanzables(m, [llegada], { condiciones: SILBO, prohibidas }).has(pueblo), id).toBe(false);
    }
    // El gimnasio, con su líder (gimnasio-chipude.test.ts).
    const gimnasio = LA_GOMERA.interiores.find((d) => d.id === 'gimnasio-chipude')!;
    expect(gimnasio.personajes.some((p) => p.id === 'lider-mental')).toBe(true);
  });

  it('Valle Gran Rey: el barco a La Palma sale de su puerto, y al puerto solo se entra por el pescador', () => {
    expect(zona('chipude').cierre?.condicion).toBe('gimnasio5-vencido');
    const barco = GUION_ISLA5['marinero-vallegranrey']!;
    expect(barco[0]!.sin).toBe('isla5-completada');
    expect(barco[0]!.dialogo.efecto).toEqual({ viaje: 6, condicion: 'isla5-completada' });
    expect(barco.some((e) => e.dialogo.efecto?.servicio === 'barco')).toBe(true);
    expect(zona('vallegranrey').personajes.some((p) => p.id === 'marinero-vallegranrey')).toBe(true);
    // De vuelta de La Palma, se llega al muelle (y se pisa).
    const l = LA_GOMERA.llegadas![6]!;
    expect(l.zona).toBe('vallegranrey');
    expect(transitable(m, zona('vallegranrey').origen.x + l.x, zona('vallegranrey').origen.y + l.y)).toBe(true);
    expect(m.casillas.get(enIsla('vallegranrey', l.x, l.y))?.c).toBe('P');
    // El puerto queda tras el pescador: su vista parte el valle del muelle.
    const pescador = zona('vallegranrey').personajes.find((p) => p.id === 'pescador-vueltas')!;
    const prohibidas = new Set([...vision(m, 'vallegranrey', pescador), enIsla('vallegranrey', pescador.x, pescador.y)]);
    expect(alcanzables(m, [llegada], { condiciones: GIMNASIO, prohibidas }).has(enIsla('vallegranrey', l.x, l.y))).toBe(false);
    expect(rv.has(enIsla('vallegranrey', l.x, l.y))).toBe(true);
    // Valle Gran Rey tiene su refugio, su tienda y su tabla de salvajes.
    expect(LA_GOMERA.curanderos['enfermera-vallegranrey']).toBe('refugio-vallegranrey');
    expect(LA_GOMERA.encuentros.vallegranrey).toBeDefined();
  });

  it('sus salvajes existen, van del nivel 38 al 45, y cada zona con hierba tiene tabla', () => {
    for (const [z, t] of Object.entries(LA_GOMERA.encuentros)) {
      expect([...m.casillas.values()].some((c) => c.zona === z && DE_ENCUENTROS.has(c.c)), z).toBe(true);
      for (const e of t) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        expect(e.nivel[0]).toBeGreaterThanOrEqual(38);
        expect(e.nivel[1], z).toBeLessThanOrEqual(45);
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel[0], e.especie).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
    for (const z of ISLA_5.zonas) {
      if ([...m.casillas.values()].some((c) => c.zona === z.id && DE_ENCUENTROS.has(c.c))) expect(LA_GOMERA.encuentros[z.id], z.id).toBeDefined();
    }
  });

  it('sus interiores tienen salida y gente, y las enfermeras y los tenderos existen', () => {
    for (const def of LA_GOMERA.interiores) {
      // Las casas de balcones tienen planta de arriba, que se sale por la escalera (`z`) y está vacía.
      const s = construirInterior(def, { x: 0, y: 0 });
      const arriba = def.id.endsWith('-arriba');
      expect([...s.casillas.values()].filter((c) => c.c === (arriba ? 'z' : 'd')), def.id).toHaveLength(1);
      if (!arriba) expect(def.personajes.length, def.id).toBeGreaterThan(0);
    }
    // Dentro de una casa o fuera (la vecina que cura en el Alto de Garajonay).
    const gente = new Set([...LA_GOMERA.interiores, ...ISLA_5.zonas].flatMap((d) => d.personajes.map((p) => p.id)));
    for (const id of [...Object.keys(LA_GOMERA.curanderos), ...LA_GOMERA.tenderos]) expect(gente.has(id), id).toBe(true);
    expect(LA_GOMERA.interiores.some((d) => d.id === LA_GOMERA.refugio)).toBe(true);
  });
});
