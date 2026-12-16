// Tenerife (2026-11-30; ISLA-4.md). Fase 1: Santa Cruz, La Laguna y Anaga, con el barco desde
// Agaete. Fase 2: el Puerto de la Cruz, La Matanza y Tegueste. Desde el muelle se llega a todo; las
// zonas se tocan; los entrenadores ven por donde se pasa; en Anaga y en La Matanza, la hierba no se
// esquiva; lo de después del gimnasio de Agua no se alcanza antes de vencerlo.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, construirInterior, construirMundo, deClave, DE_ENCUENTROS, transitable, vision, type Condicion } from '../src/core/mundo';
import { ISLAS, GRAN_CANARIA, TENERIFE } from '../src/data/islas';
import { ISLA_4, PUERTAS_ISLA4 } from '../src/data/isla4';
import { GUION_ISLA3 } from '../src/data/guion-isla3';
import { GUION_ISLA4 } from '../src/data/guion-isla4';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { quienEs } from '../src/data/entrenadores-isla1';
import { objetivoActual } from '../src/core/guion';
import { GIMNASIO_AGUA } from '../src/data/gimnasio-agua';
import { MEDALLAS } from '../src/data/medallas';
import { ENTRENADORES_TEIDE } from '../src/data/guion-teide';
import { SALAS_TEIDE } from '../src/data/cueva-teide';
import { ENTRENADORES_LIGA } from '../src/data/guion-liga';

const m = construirMundo(ISLA_4);
const zona = (id: string) => m.zonas.get(id)!;
const enIsla = (z: string, x: number, y: number) => clave(zona(z).origen.x + x, zona(z).origen.y + y);
const llegada = enIsla(TENERIFE.llegada.zona, TENERIFE.llegada.x, TENERIFE.llegada.y);
/** Las paradas de la guagua: las zonas del sur no se tocan con el norte; se llega en guagua. */
const paradas = Object.values(TENERIFE.paradas ?? {}).map((p) => enIsla(p.zona, p.x, p.y));
const r = alcanzables(m, [llegada, ...paradas]);
const vecinas = (k: number) => {
  const [x, y] = deClave(k);
  return [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)];
};
/** ¿Se llega a la playa de Benijo (la arena de Anaga) sin pisar estas casillas? */
const llegaALaPlaya = (prohibidas: Set<number>) =>
  [...alcanzables(m, [llegada], { prohibidas })].some((k) => m.casillas.get(k)?.zona === 'anaga' && m.casillas.get(k)?.c === 'a');

describe('Tenerife (isla 4), fases 1 y 2', () => {
  it('está registrada con su número, se llega en barco desde Agaete tras el terrero y la llegada se pisa', () => {
    expect(ISLAS[4]).toBe(TENERIFE);
    expect(transitable(m, zona('santacruz').origen.x + TENERIFE.llegada.x, zona('santacruz').origen.y + TENERIFE.llegada.y)).toBe(true);
    const barco = GUION_ISLA3['marinero-agaete']!;
    expect(barco[0]!.sin).toBe('gimnasio3-vencido');
    expect(barco.some((e) => e.dialogo.efecto?.viaje === 4 && e.dialogo.efecto.condicion === 'isla3-completada')).toBe(true);
    // Y de Santa Cruz se puede volver a Gran Canaria.
    expect(GUION_ISLA4['marinero-santacruz']!.some((e) => e.dialogo.efecto?.servicio === 'barco')).toBe(true);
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
    for (const z of ['puerto', 'matanza', 'tegueste', 'radazul', 'abades', 'buzanada', 'cristianos', 'gigantes', 'canadas']) expect([...r].some((k) => m.casillas.get(k)?.zona === z), z).toBe(true);
    // Y a nada más: no hay huecos que den fuera de las zonas.
    for (const k of r) expect(m.casillas.get(k)?.zona, `${deClave(k)}`).toMatch(/^(santacruz|laguna|anaga|puerto|matanza|tegueste|radazul|abades|buzanada|cristianos|gigantes|canadas|cumbre)$/);
    // Andando desde el muelle no se llega al sur: solo en guagua.
    expect([...alcanzables(m, [llegada])].some((k) => m.casillas.get(k)?.zona === 'radazul')).toBe(false);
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
      // Los del Teide por dentro y los de la Liga se juegan tras La Palma: sus niveles, en
      // tests/teide.test.ts y tests/liga.test.ts.
      if (id in ENTRENADORES_TEIDE || id in ENTRENADORES_LIGA) continue;
      // Los de la rama (el 2 contra 2 de Chinamada) salen tras ver el Sello, ya al final de Tenerife, con las de su pueblo.
      if (def.rama) {
        for (const n of def.rama.niveles) expect(n, id).toBeGreaterThanOrEqual(40);
        for (const n of def.rama.niveles) expect(n, id).toBeLessThanOrEqual(46);
        continue;
      }
      expect(def.equipo.length, id).toBeGreaterThan(0);
      for (const e of def.equipo) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        // Por encima de los líderes de Gran Canaria (28 a 30) y hasta el 41 en Las Cañadas (ISLA-4.md).
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(28);
        expect(e.nivel, `${id}: ${e.especie}`).toBeLessThanOrEqual(41);
        // Ninguna, evolucionada antes de tiempo.
        const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
        const a = previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0;
        expect(e.nivel, `${id}: ${e.especie}`).toBeGreaterThanOrEqual(a);
      }
    }
  });

  it('sus salvajes existen, van del nivel 26 al 40 y ninguna sale evolucionada antes de tiempo', () => {
    for (const [z, t] of Object.entries(TENERIFE.encuentros)) {
      // El Teide por dentro y la cumbre, tras La Palma (tests/teide.test.ts y tests/liga.test.ts).
      if (SALAS_TEIDE.some((s) => s.id === z) || z === 'cumbre') continue;
      expect(zona(z), z).toBeDefined();
      // Cada zona con tabla tiene hierba, y cada zona con hierba, tabla.
      expect([...m.casillas.values()].some((c) => c.zona === z && DE_ENCUENTROS.has(c.c)), z).toBe(true);
      for (const e of t) {
        expect(DATOS.especies[e.especie], e.especie).toBeDefined();
        expect(e.nivel[0]).toBeGreaterThanOrEqual(26);
        expect(e.nivel[1], z).toBeLessThanOrEqual(40);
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
      // Las salas de la cueva del Teide sin puerta salen por su escalera de bajada.
      const salida = def.id.endsWith('-arriba') || (def.enlaces && !def.mapa.some((f) => f.includes('d'))) ? 'z' : 'd';
      expect([...s.casillas.values()].filter((c) => c.c === salida), def.id).toHaveLength(1);
      if (!def.id.endsWith('-arriba')) expect(def.personajes.length + (def.objetos?.length ?? 0), def.id).toBeGreaterThan(0);
    }
    // Quien cura vive en un interior, o al aire libre como la aguadora de Anaga (2026-12-10).
    const gente = new Set([...TENERIFE.interiores, ...ISLA_4.zonas].flatMap((d) => d.personajes.map((p) => p.id)));
    for (const id of [...Object.keys(TENERIFE.curanderos), ...TENERIFE.tenderos]) expect(gente.has(id), id).toBe(true);
    expect(TENERIFE.interiores.some((d) => d.id === TENERIFE.refugio)).toBe(true);
  });

  it('en el Meridiano, la dependienta de los discos está en el suelo, se llega a ella y abre su mostrador', () => {
    const def = TENERIFE.interiores.find((d) => d.id === 'tienda-santacruz')!;
    expect(def.nombre).toBe('Centro comercial Meridiano');
    const p = def.personajes.find((x) => x.id === 'dependienta-discos')!;
    expect(def.mapa[p.y][p.x]).toBe('m');
    const s = construirInterior(def, { x: 0, y: 0 });
    const llega = alcanzables(s, [clave(def.entrada.x, def.entrada.y)]);
    expect([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => llega.has(clave(p.x + dx, p.y + dy)))).toBe(true);
    expect(TENERIFE.tiendasDiscos?.has('dependienta-discos')).toBe(true);
    expect(GUION_ISLA4['dependienta-discos']).toBeDefined();
  });

  it('el objetivo lleva a Anaga, al Puerto y, tras el gimnasio, a la romería de Tegueste', () => {
    const o = TENERIFE.objetivos;
    expect(objetivoActual(o, [])).toBe(o[0]!.texto);
    expect(objetivoActual(o, ['vencido:guarda-anaga'])).toBe(o[1]!.texto);
    expect(objetivoActual(o, ['gimnasio4-vencido'])).toBe(o[2]!.texto);
    expect(objetivoActual(o, ['gimnasio4-vencido', 'vencido:mago-tegueste'])).toBe(o[3]!.texto);
    expect(objetivoActual(o, ['gimnasio4-vencido', 'vencido:mago-tegueste', 'guagua-sur'])).toBe(o[4]!.texto);
    // Y en Gran Canaria, el último objetivo ya dice que el barco sale.
    expect(GRAN_CANARIA.objetivos.at(-1)!.texto).toMatch(/Toma el barco a Tenerife/);
  });
});

describe('Tenerife, fase 2: el orden de la rama del norte', () => {
  /** Desde la llegada, con estas condiciones y sin pasar por los personajes que estén. */
  const llega = (destino: string, condiciones: string[]) => {
    const hasta = alcanzables(m, [llegada], { condiciones: new Set(condiciones as Condicion[]), sinTemporales: false });
    return [...hasta].some((k) => m.casillas.get(k)?.zona === destino);
  };

  it('al Puerto se llega desde La Laguna; La Matanza y Tegueste, solo tras vencer al gimnasio de Agua', () => {
    expect(llega('puerto', [])).toBe(true);
    expect(llega('matanza', [])).toBe(false);
    expect(llega('tegueste', [])).toBe(false);
    expect(llega('matanza', ['gimnasio4-vencido'])).toBe(true);
    expect(llega('tegueste', ['gimnasio4-vencido'])).toBe(true);
  });

  it('en La Matanza, la hierba corta la bajada y la subida: no se cruza sin pisarla', () => {
    expect(zona('matanza').hierbaObligatoria).toBe(true);
    // Solo dentro de La Matanza: por fuera se da la vuelta por el Puerto y La Laguna.
    const fuera = [...m.casillas].filter(([, c]) => c.zona !== 'matanza').map(([k]) => k);
    const hierba = [...m.casillas].filter(([, c]) => c.zona === 'matanza' && DE_ENCUENTROS.has(c.c)).map(([k]) => k);
    const z = zona('matanza');
    // Desde el Puerto (la entrada de arriba) a la salida a La Laguna (la de la derecha).
    const entrada = clave(z.origen.x + 11, z.origen.y);
    const salida = clave(z.origen.x + 35, z.origen.y + 1);
    expect(alcanzables(m, [entrada], { prohibidas: new Set(fuera) }).has(salida)).toBe(true);
    expect(alcanzables(m, [entrada], { prohibidas: new Set([...fuera, ...hierba]) }).has(salida)).toBe(false);
  });

  it('el Puerto tiene refugio y tienda antes del gimnasio, y la puerta del gimnasio lleva a sus piscinas', () => {
    for (const sala of ['refugio-puerto', 'tienda-puerto', 'gimnasio-agua']) expect(Object.values(PUERTAS_ISLA4.puerto ?? {})).toContain(sala);
  });
});

describe('el gimnasio de Agua: las regatas (autor, 2026-12-02: rumbo)', () => {
  const g = construirInterior(GIMNASIO_AGUA, { x: 0, y: 0 });
  const entrada = clave(GIMNASIO_AGUA.entrada.x, GIMNASIO_AGUA.entrada.y);
  /** ¿Se llega andando a la fila `y` (o más arriba) con estos aprendices vencidos? */
  const llegaA = (y: number, vencidos: string[]) => {
    const r = alcanzables(g, [entrada], { condiciones: new Set(vencidos.map((v) => `vencido:${v}` as Condicion)) });
    return [...r].some((k) => deClave(k)[1] <= y);
  };

  it('las piscinas no se cruzan andando: cada orilla, solo ganando su regata o con su pasarela abierta', () => {
    expect(llegaA(13, [])).toBe(false);
    expect(llegaA(12, ['aprendiz-agua-1'])).toBe(true);
    expect(llegaA(8, ['aprendiz-agua-1'])).toBe(false);
    expect(llegaA(7, ['aprendiz-agua-1', 'aprendiz-agua-2'])).toBe(true);
    expect(llegaA(3, ['aprendiz-agua-1', 'aprendiz-agua-2'])).toBe(false);
    expect(llegaA(2, ['aprendiz-agua-1', 'aprendiz-agua-2', 'aprendiz-agua-3'])).toBe(true);
  });

  it('cada juez propone su regata y se le alcanza antes de ganarla; al ganar, llegas a la vista del aprendiz', () => {
    const vencidosAntes: Record<string, string[]> = { 'tramo-1': [], 'tramo-2': ['aprendiz-agua-1'], 'tramo-3': ['aprendiz-agua-1', 'aprendiz-agua-2'] };
    for (const [tramo, def] of Object.entries(TENERIFE.regatas ?? {})) {
      const juez = `juez-agua-${def.numero}`;
      expect(GUION_ISLA4[juez]!.some((e) => e.dialogo.efecto?.regata === tramo), juez).toBe(true);
      const p = GIMNASIO_AGUA.personajes.find((x) => x.id === juez)!;
      const r = alcanzables(g, [entrada], { condiciones: new Set(vencidosAntes[tramo]!.map((v) => `vencido:${v}` as Condicion)) });
      expect(vecinas(clave(p.x, p.y)).some((v) => r.has(v)), juez).toBe(true);
      // La llegada se pisa y el aprendiz la ve: te reta nada más llegar.
      expect(transitable(g, def.llegada.x, def.llegada.y), tramo).toBe(true);
      const aprendiz = GIMNASIO_AGUA.personajes.find((x) => x.id === def.rival)!;
      expect(vision(g, GIMNASIO_AGUA.id, aprendiz), tramo).toContain(clave(def.llegada.x, def.llegada.y));
      expect(def.tramo.id).toBe(tramo);
    }
    expect(Object.keys(TENERIFE.regatas ?? {})).toHaveLength(3);
  });

  it('el líder da la pintadera de Agua y abre La Matanza y Tegueste', () => {
    const l = TENERIFE.entrenadores['lider-agua']!;
    expect(l.condicion).toBe('gimnasio4-vencido');
    expect(l.medalla).toBe(4);
    expect(MEDALLAS.find((x) => x.isla === 4)?.condicion).toBe('gimnasio4-vencido');
    for (const e of l.equipo) expect(e.nivel).toBeGreaterThanOrEqual(34);
    for (const id of ['aprendiz-agua-1', 'aprendiz-agua-2', 'aprendiz-agua-3', 'lider-agua']) {
      for (const e of TENERIFE.entrenadores[id]!.equipo) expect(DATOS.especies[e.especie]!.tipos, `${id}: ${e.especie}`).toContain('agua');
    }
  });
});

describe('todas las islas', () => {
  it('cada puerta registrada es una puerta en el mapa (un camino dibujado después la tapó en Abades)', () => {
    for (const d of Object.values(ISLAS)) {
      const mi = construirMundo(d.def);
      for (const [z, puertas] of Object.entries(d.puertas)) {
        const o = mi.zonas.get(z)!.origen;
        for (const xy of Object.keys(puertas)) {
          const [x, y] = xy.split(',').map(Number);
          expect(mi.casillas.get(clave(o.x + x!, o.y + y!))?.c, `${d.nombre}: ${z} ${xy}`).toBe('d');
        }
      }
    }
  });

  it('ningún entrenador repite id en otra isla: «vencido:<id>» lo daría por vencido en las dos', () => {
    const visto = new Map<string, string>();
    for (const d of Object.values(ISLAS)) {
      for (const id of Object.keys(d.entrenadores)) {
        expect(visto.get(id), `${id}: en ${visto.get(id)} y en ${d.nombre}`).toBeUndefined();
        visto.set(id, d.nombre);
      }
    }
  });
});

describe('Tenerife, fase 3: la guagua 111 al sur', () => {
  it('sale de Santa Cruz cuando has terminado la rama del norte, y lleva a Radazul', () => {
    const g = GUION_ISLA4['conductor-guagua']!;
    expect(g[0]!.sin).toBe('vencido:mago-tegueste');
    expect(g[0]!.dialogo.efecto?.guagua).toBeUndefined();
    expect(g.some((e) => e.dialogo.efecto?.guagua === 'radazul' && e.dialogo.efecto.condicion === 'guagua-sur')).toBe(true);
    expect(GUION_ISLA4['conductor-radazul']!.some((e) => e.dialogo.efecto?.guagua === 'santacruz')).toBe(true);
    // A Abades, solo tras vencer a la instructora; de Abades se puede volver a Radazul.
    const r = GUION_ISLA4['conductor-radazul']!;
    expect(r[0]!.sin).toBe('vencido:instructora-radazul');
    expect(r[0]!.dialogo.efecto?.guagua).not.toBe('abades');
    expect(r.some((e) => e.dialogo.efecto?.guagua === 'abades')).toBe(true);
    expect(GUION_ISLA4['conductor-abades']!.some((e) => e.dialogo.efecto?.guagua === 'radazul')).toBe(true);
    // A Buzanada, solo tras la guardesa; de Buzanada se vuelve a Abades.
    const a = GUION_ISLA4['conductor-abades']!;
    expect(a[0]!.sin).toBe('vencido:guardesa-abades');
    expect(a[0]!.dialogo.efecto?.guagua).not.toBe('buzanada');
    expect(a.some((e) => e.dialogo.efecto?.guagua === 'buzanada')).toBe(true);
    expect(GUION_ISLA4['conductor-buzanada']!.some((e) => e.dialogo.efecto?.guagua === 'abades')).toBe(true);
    // A Los Cristianos, solo tras el pastor; el barco a La Gomera, solo tras ver la puerta del Sello.
    const b = GUION_ISLA4['conductor-buzanada']!;
    expect(b[0]!.sin).toBe('vencido:pastor-buzanada');
    expect(b.some((e) => e.dialogo.efecto?.guagua === 'cristianos')).toBe(true);
    const barco = GUION_ISLA4['marinero-cristianos']!;
    expect(barco[0]!.sin).toBe('sello-visto');
    expect(barco[0]!.dialogo.efecto?.viaje).toBeUndefined();
  });

  it('cada parada se pisa y te deja mirando a su conductor, para volver a hablarle', () => {
    const conductor: Record<string, string> = { santacruz: 'conductor-guagua', radazul: 'conductor-radazul', abades: 'conductor-abades', buzanada: 'conductor-buzanada', cristianos: 'conductor-cristianos', canadas: 'conductor-canadas', 'canadas-teleferico': 'operario-canadas', cumbre: 'operario-cumbre' };
    for (const [id, p] of Object.entries(TENERIFE.paradas ?? {})) {
      const z = zona(p.zona);
      expect(transitable(m, z.origen.x + p.x, z.origen.y + p.y), id).toBe(true);
      const c = z.personajes.find((x) => x.id === conductor[id])!;
      const delante = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] }[p.mira];
      expect([p.x + delante[0]!, p.y + delante[1]!], id).toEqual([c.x, c.y]);
    }
  });

  it('en Radazul se bucea: el agua de buceo se pisa y tiene encuentros, y la instructora está al fondo', () => {
    const buceo = [...m.casillas.values()].filter((c) => c.zona === 'radazul' && c.c === 'i');
    expect(buceo.length).toBeGreaterThan(20);
    expect(DE_ENCUENTROS.has('i')).toBe(true);
    const instr = zona('radazul').personajes.find((p) => p.id === 'instructora-radazul')!;
    expect(m.casillas.get(enIsla('radazul', instr.x, instr.y))?.c).toBe('i');
    // Para llegar a ella hay que bucear.
    const sinBuceo = new Set([...m.casillas].filter(([, c]) => c.c === 'i').map(([k]) => k));
    const p = TENERIFE.paradas!.radazul!;
    const r2 = alcanzables(m, [enIsla('radazul', p.x, p.y)], { prohibidas: sinBuceo });
    expect(vecinas(enIsla('radazul', instr.x, instr.y)).some((v) => r2.has(v))).toBe(false);
  });
});

describe('Tenerife, fase 4: el Teide y la puerta del Sello', () => {
  it('a Los Gigantes se va andando desde Los Cristianos, y a Las Cañadas desde Los Gigantes', () => {
    const p = TENERIFE.paradas!.cristianos!;
    const r2 = alcanzables(m, [enIsla('cristianos', p.x, p.y)]);
    for (const z of ['gigantes', 'canadas']) expect([...r2].some((k) => m.casillas.get(k)?.zona === z), z).toBe(true);
  });

  it('la puerta del Sello se lee, y quien llega a ella ve al líder y a la silueta, que la deja vista', () => {
    const z = zona('canadas');
    const puerta = Object.keys(z.letreros ?? {}).find((xy) => {
      const [x, y] = xy.split(',').map(Number);
      return m.casillas.get(enIsla('canadas', x!, y!))?.c === 's';
    });
    expect(puerta).toBeDefined();
    const [px, py] = puerta!.split(',').map(Number);
    const delante = enIsla('canadas', px!, py! + 1);
    expect(r.has(delante)).toBe(true);
    const silueta = z.personajes.find((p) => p.id === 'silueta-teide')!;
    expect(silueta.silueta).toBe(true);
    expect(vision(m, 'canadas', silueta)).toContain(delante);
    expect(GUION_ISLA4['silueta-teide']![0]!.dialogo.efecto?.condicion).toBe('sello-visto');
    const lider = z.personajes.find((p) => p.id === 'lider-agua-teide')!;
    expect(vecinas(enIsla('canadas', lider.x, lider.y))).toContain(delante);
    // Y desde entonces zarpa el barco a La Gomera, y lleva a la isla 5.
    expect(GUION_ISLA4['marinero-cristianos']!.some((e) => e.dialogo.efecto?.viaje === 5 && e.dialogo.efecto.condicion === 'isla4-completada')).toBe(true);
  });

  it('el Teide se ve enorme: su cumbre está mucho más alta que la caldera', () => {
    const alturas = [...m.casillas.values()].filter((c) => c.zona === 'canadas').map((c) => c.h);
    expect(Math.max(...alturas) - Math.min(...alturas)).toBeGreaterThanOrEqual(5);
  });
});
