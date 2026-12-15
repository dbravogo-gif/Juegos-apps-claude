// La Palma (2026-12-13; ISLA-6.md). Fase 1: Santa Cruz de La Palma (la llegada en barco desde Valle Gran Rey),
// Los Tilos y Garafía. Fase 2: Los Llanos y Tazacorte, la Caldera de Taburiente (con la sala del gimnasio) y
// Fuencaliente. Fase 3: el Roque de los Muchachos, cerrado hasta vencer al gimnasio, con la escena del señor.
// Desde el muelle se llega a todo (al Roque, con el gimnasio vencido); las zonas se tocan; los entrenadores ven por donde se pasa; en
// Los Tilos, la hierba no se esquiva y los dos guardas tampoco; y cada paso estrecho tiene su entrenador.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, type Condicion, construirInterior, construirMundo, deClave, DE_ENCUENTROS, transitable, vision } from '../src/core/mundo';
import { ISLAS, LA_GOMERA, LA_PALMA } from '../src/data/islas';
import { ISLA_6, PUERTAS_ISLA6 } from '../src/data/isla6';
import { GUION_ISLA5 } from '../src/data/guion-isla5';
import { GUION_ISLA6 } from '../src/data/guion-isla6';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { quienEs } from '../src/data/entrenadores-isla1';

const m = construirMundo(ISLA_6);
const zona = (id: string) => m.zonas.get(id)!;
const enIsla = (z: string, x: number, y: number) => clave(zona(z).origen.x + x, zona(z).origen.y + y);
const GIMNASIO: ReadonlySet<Condicion> = new Set<Condicion>(['gimnasio6-vencido']);
const ZONAS = ['santacruzpalma', 'tilos', 'garafia', 'llanos', 'caldera', 'fuencaliente', 'roque'];
const llegada = enIsla(LA_PALMA.llegada.zona, LA_PALMA.llegada.x, LA_PALMA.llegada.y);
// Con el gimnasio de la Caldera vencido, que abre el Roque de los Muchachos.
const r = alcanzables(m, [llegada], { condiciones: GIMNASIO });
const vecinas = (k: number) => {
  const [x, y] = deClave(k);
  return [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)];
};
/** ¿Se llega a la salida de Los Tilos hacia Garafía (su casilla de la izquierda) sin pisar estas casillas? */
const llegaAGarafia = (prohibidas: Set<number>) => alcanzables(m, [llegada], { prohibidas }).has(enIsla('garafia', 20, 12));

describe('La Palma (isla 6)', () => {
  it('está registrada con su número; el barco de Valle Gran Rey zarpa tras vencer al gimnasio de Chipude y deja en su muelle', () => {
    expect(ISLAS[6]).toBe(LA_PALMA);
    const barco = GUION_ISLA5['marinero-vallegranrey']!;
    expect(barco.some((e) => e.dialogo.efecto?.viaje === 6 && e.dialogo.efecto.condicion === 'isla5-completada')).toBe(true);
    const z = zona(LA_PALMA.llegada.zona);
    expect(transitable(m, z.origen.x + LA_PALMA.llegada.x, z.origen.y + LA_PALMA.llegada.y)).toBe(true);
    expect(m.casillas.get(llegada)?.c).toBe('P');
    // Y de Santa Cruz de La Palma se vuelve a cualquier isla abierta.
    expect(GUION_ISLA6['marinero-santacruzpalma']!.some((e) => e.dialogo.efecto?.servicio === 'barco')).toBe(true);
    expect(zona('santacruzpalma').personajes.some((p) => p.id === 'marinero-santacruzpalma')).toBe(true);
    // Desde La Palma a La Gomera se llega al muelle de Valle Gran Rey.
    expect(LA_GOMERA.llegadas![6]!.zona).toBe('vallegranrey');
  });

  it('desde el muelle se llega a todas las zonas, a cada puerta, a cada personaje y a cada objeto', () => {
    for (const z of ZONAS) expect([...r].some((k) => m.casillas.get(k)?.zona === z), z).toBe(true);
    // Y a nada más: no hay huecos que den fuera de las zonas.
    for (const k of r) expect(m.casillas.get(k)?.zona, `${deClave(k)}`).toMatch(/^(santacruzpalma|tilos|garafia|llanos|caldera|fuencaliente|roque)$/);
    for (const [z, puertas] of Object.entries(PUERTAS_ISLA6)) {
      for (const xy of Object.keys(puertas)) {
        const [x, y] = xy.split(',').map(Number);
        expect(vecinas(enIsla(z, x!, y!)).some((v) => r.has(v)), `${z} ${xy}`).toBe(true);
      }
    }
    for (const z of ISLA_6.zonas) {
      for (const p of z.personajes) expect(vecinas(enIsla(z.id, p.x, p.y)).some((v) => r.has(v)), p.id).toBe(true);
      for (const o of z.objetos ?? []) expect(r.has(enIsla(z.id, o.x, o.y)), o.id).toBe(true);
    }
  });

  it('a Los Tilos se sube por la cuesta del estibador, y en el barranco no se esquivan la hierba ni los dos guardas', () => {
    const estibador = zona('santacruzpalma').personajes.find((p) => p.id === 'estibador-santacruzpalma')!;
    expect(estibador.entrenador?.obligatorio).toBe(true);
    const vistas = new Set([...vision(m, 'santacruzpalma', estibador), enIsla('santacruzpalma', estibador.x, estibador.y)]);
    expect(alcanzables(m, [llegada], { prohibidas: vistas }).has(enIsla('tilos', 20, 12))).toBe(false);
    expect(zona('tilos').hierbaObligatoria).toBe(true);
    expect(llegaAGarafia(new Set())).toBe(true);
    const hierba = new Set([...m.casillas].filter(([, c]) => c.zona === 'tilos' && DE_ENCUENTROS.has(c.c)).map(([k]) => k));
    expect(llegaAGarafia(hierba)).toBe(false);
    for (const id of ['excursionista-tilos', 'guarda-tilos']) {
      const p = zona('tilos').personajes.find((x) => x.id === id)!;
      expect(p.entrenador?.obligatorio, id).toBe(true);
      expect(llegaAGarafia(new Set([...vision(m, 'tilos', p), enIsla('tilos', p.x, p.y)])), id).toBe(false);
    }
    // El pastor guarda la garganta de Garafía: sin pasar por él no se llega al pueblo.
    const pastor = zona('garafia').personajes.find((p) => p.id === 'pastor-garafia')!;
    expect(pastor.entrenador?.obligatorio).toBe(true);
    const pueblo = enIsla('garafia', 20, 12);
    expect(alcanzables(m, [llegada], { prohibidas: new Set([...vision(m, 'garafia', pastor), enIsla('garafia', pastor.x, pastor.y)]) }).has(pueblo)).toBe(false);
  });

  it('cada entrenador ve casillas por las que se pasa, dice quién es y tiene equipo que existe', () => {
    for (const p of ISLA_6.zonas.flatMap((z) => z.personajes.filter((x) => x.entrenador).map((x) => ({ ...x, zona: z.id })))) {
      expect(vision(m, p.zona, p).some((k) => r.has(k)), p.id).toBe(true);
      expect(LA_PALMA.entrenadores[p.id], p.id).toBeDefined();
    }
    for (const [id, def] of Object.entries(LA_PALMA.entrenadores)) {
      expect(quienEs(id), id).toBeDefined();
      for (const e of def.equipo) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        // Por encima de los de Valle Gran Rey (43 y 44) y por debajo del líder (50 y 51; ISLA-6.md), que llega al 51.
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(43);
        expect(e.nivel, `${id}: ${e.especie}`).toBeLessThanOrEqual(id === 'lider-planta' ? 51 : 49);
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
  });

  it('sus salvajes existen, van del nivel 42 al 48, y cada zona con hierba tiene tabla', () => {
    for (const [z, t] of Object.entries(LA_PALMA.encuentros)) {
      expect([...m.casillas.values()].some((c) => c.zona === z && DE_ENCUENTROS.has(c.c)), z).toBe(true);
      for (const e of t) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        expect(e.nivel[0]).toBeGreaterThanOrEqual(42);
        expect(e.nivel[1], z).toBeLessThanOrEqual(48);
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        expect(e.nivel[0], e.especie).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
      }
    }
    for (const z of ISLA_6.zonas) {
      if ([...m.casillas.values()].some((c) => c.zona === z.id && DE_ENCUENTROS.has(c.c))) expect(LA_PALMA.encuentros[z.id], z.id).toBeDefined();
    }
    for (const e of LA_PALMA.pesca ?? []) expect(DATOS.especies[e.especie], e.especie).toBeDefined();
  });

  it('sus interiores tienen salida y gente, y las enfermeras y los tenderos existen', () => {
    for (const def of LA_PALMA.interiores) {
      // Las casas de balcones tienen planta de arriba, que se sale por la escalera (`z`) y está vacía.
      const s = construirInterior(def, { x: 0, y: 0 });
      const arriba = def.id.endsWith('-arriba');
      expect([...s.casillas.values()].filter((c) => c.c === (arriba ? 'z' : 'd')), def.id).toHaveLength(1);
      if (!arriba) expect(def.personajes.length, def.id).toBeGreaterThan(0);
    }
    const gente = new Set([...LA_PALMA.interiores, ...ISLA_6.zonas].flatMap((d) => d.personajes.map((p) => p.id)));
    for (const id of [...Object.keys(LA_PALMA.curanderos), ...LA_PALMA.tenderos]) expect(gente.has(id), id).toBe(true);
    expect(LA_PALMA.interiores.some((d) => d.id === LA_PALMA.refugio)).toBe(true);
  });

  it('de Garafía se baja a Los Llanos, y de allí a la Caldera y a Fuencaliente, cada paso con su entrenador', () => {
    // [zona y entrenador obligatorio, a dónde no se llega sin pasar por él]
    const pasos: [string, string, string, number, number][] = [
      ['garafia', 'guarda-pinar', 'llanos', 20, 14],
      ['llanos', 'platanero-llanos', 'caldera', 12, 14],
      ['llanos', 'senderista-cumbre', 'fuencaliente', 15, 8],
      ['caldera', 'guarda-caldera', 'caldera', 12, 14],
      ['caldera', 'senderista-caldera', 'caldera', 29, 14],
      // El pueblo de Fuencaliente solo tiene la entrada del norte, toda dentro del pueblo: la guarda la senderista
      // de Los Llanos. El bodeguero guarda la bajada al volcán y las salinas (regla de pueblos, 2026-12-15).
      ['fuencaliente', 'bodeguero-fuencaliente', 'fuencaliente', 3, 16],
      ['fuencaliente', 'geologo-fuencaliente', 'fuencaliente', 3, 16],
      ['roque', 'astronomo-roque', 'roque', 15, 14],
      ['roque', 'montanera-roque', 'roque', 25, 20],
    ];
    for (const [z, id, destino, x, y] of pasos) {
      const p = zona(z).personajes.find((q) => q.id === id)!;
      expect(p.entrenador?.obligatorio, id).toBe(true);
      expect(r.has(enIsla(destino, x, y)), `${destino} ${x},${y}`).toBe(true);
      const vistas = new Set([...vision(m, z, p), enIsla(z, p.x, p.y)]);
      expect(alcanzables(m, [llegada], { prohibidas: vistas, condiciones: GIMNASIO }).has(enIsla(destino, x, y)), id).toBe(false);
    }
    // Tazacorte tiene barco de vuelta, como Santa Cruz.
    expect(GUION_ISLA6['marinero-llanos']!.some((e) => e.dialogo.efecto?.servicio === 'barco')).toBe(true);
    // El gimnasio de la Caldera, con su líder (gimnasio-caldera.test.ts).
    const gimnasio = LA_PALMA.interiores.find((d) => d.id === 'gimnasio-caldera')!;
    expect(gimnasio.personajes.some((p) => p.id === 'lider-planta')).toBe(true);
  });

  it('el Roque de los Muchachos está cerrado hasta vencer al gimnasio, y en su mirador el señor cuenta la leyenda', () => {
    expect(zona('caldera').cierre?.condicion).toBe('gimnasio6-vencido');
    expect([...alcanzables(m, [llegada])].some((k) => m.casillas.get(k)?.zona === 'roque')).toBe(false);
    expect(r.has(enIsla('roque', 25, 20))).toBe(true);
    const senor = zona('roque').personajes.find((p) => p.id === 'viejo-roque')!;
    expect(vecinas(enIsla('roque', senor.x, senor.y)).some((v) => r.has(v))).toBe(true);
    const escena = GUION_ISLA6['viejo-roque']!;
    expect(escena[0]!.sin).toBe('senor-roque');
    expect(escena[0]!.dialogo.efecto?.condicion).toBe('senor-roque');
    // El Hierro aún no existe: nadie te lleva todavía ni da la isla por terminada.
    expect(Object.values(GUION_ISLA6).flat().some((e) => e.dialogo.efecto?.viaje === 7 || e.dialogo.efecto?.condicion === 'isla6-completada')).toBe(false);
    // Las cúpulas del observatorio son edificios sin puerta.
    expect([...m.casillas.values()].filter((c) => c.zona === 'roque' && c.c === '@').length).toBe(4 + 9 + 4);
  });

  it('sus objetivos se cumplen en orden y acaban en la barca del señor, que espera a El Hierro', () => {
    const o = LA_PALMA.objetivos;
    expect(o.map((x) => x.hasta)).toEqual(['zona:tilos', 'zona:garafia', 'zona:llanos', 'zona:caldera', 'gimnasio6-vencido', 'senor-roque', 'sello-abierto', 'isla6-completada']);
  });
});
