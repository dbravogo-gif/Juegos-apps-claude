// La cumbre del Teide y la Liga (TEIDE-Y-LIGA.md, 2026-12-14): el teleférico sube desde la estación vieja o
// desde Las Cañadas cuando Chano ha huido; en la cumbre, la torre; dentro, el vestíbulo con cura y tienda y un
// guardián por piso, con su escalera cerrada por una reja hasta vencerle; arriba, el campeón, tu amigo.
import { describe, expect, it } from 'vitest';
import { alcanzables, clave, construirInterior, construirMundo, deClave, transitable, vision, type Condicion, type DefInterior, type Mundo } from '../src/core/mundo';
import { SALAS_LIGA, TIPOS_GUARDIAN } from '../src/data/liga';
import { ENTRENADORES_LIGA, GUION_LIGA } from '../src/data/guion-liga';
import { GUION_TEIDE } from '../src/data/guion-teide';
import { ESTACION_VIEJA } from '../src/data/cueva-teide';
import { TENERIFE } from '../src/data/islas';
import { ISLA_4, PUERTAS_ISLA4 } from '../src/data/isla4';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const sala = (id: string): DefInterior => SALAS_LIGA.find((s) => s.id === id)!;
const mundo = (id: string): Mundo => construirInterior(sala(id), { x: 0, y: 0 });
const k = (x: number, y: number) => clave(x, y);
const PISOS = ['liga-volcan', 'liga-tormenta', 'liga-laurisilva', 'liga-nubes', 'liga-antiguos', 'liga-terrero', 'liga-estrellas'] as const;
const GUARDIANES = ['guardiana-volcan', 'guardian-tormenta', 'guardiana-laurisilva', 'guardian-nubes', 'guardiana-antiguos', 'guardian-terrero', 'guardian-estrellas'] as const;
const TIPOS = TIPOS_GUARDIAN as Record<(typeof GUARDIANES)[number], readonly [string, string]>;
const vencidos = (...ids: string[]) => ids.map((id) => `vencido:${id}` as Condicion);
const TODO = new Set<Condicion>([...vencidos(...Object.keys(ENTRENADORES_LIGA)), 'chano-huye', 'liga-vencida']);

/** Las casillas a las que se llega andando en una sala, sin pisar las prohibidas. */
function llega(m: Mundo, desde: number, condiciones: ReadonlySet<Condicion>, prohibidas: ReadonlySet<number> = new Set()): Set<number> {
  return alcanzables(m, [desde], { condiciones, prohibidas });
}
/** La escalera de subida (`e`) de una sala. */
const escalera = (s: DefInterior) => Object.keys(s.enlaces ?? {}).find((xy) => {
  const [x, y] = xy.split(',').map(Number) as [number, number];
  return s.mapa[y]![x] === 'e';
});
const alPie = (r: ReadonlySet<number>, xy: string) => {
  const [x, y] = xy.split(',').map(Number) as [number, number];
  return LADOS.some(([dx, dy]) => r.has(k(x + dx, y + dy)));
};

describe('la Liga: la torre por dentro', () => {
  it('la puerta de la torre, en la cumbre, lleva al vestíbulo, y las salas están en Tenerife', () => {
    expect(Object.values(PUERTAS_ISLA4.cumbre ?? {})).toContain('liga-vestibulo');
    expect(TENERIFE.interiores.map((d) => d.id)).toEqual(expect.arrayContaining(SALAS_LIGA.map((s) => s.id)));
  });

  it('el vestíbulo cura y vende, y si pierdes en un piso vuelves a él', () => {
    const v = sala('liga-vestibulo');
    for (const id of ['enfermera-liga', 'tendero-liga', 'recepcionista-liga']) expect(v.personajes.some((p) => p.id === id), id).toBe(true);
    expect(TENERIFE.curanderos['enfermera-liga']).toBe('liga-vestibulo');
    expect(TENERIFE.tenderos.has('tendero-liga')).toBe(true);
  });

  it('cada escalera lleva a una sala que existe, a su casilla de suelo, y tiene vuelta al pie', () => {
    for (const s of SALAS_LIGA) {
      const m = mundo(s.id);
      for (const [xy, en] of Object.entries(s.enlaces ?? {})) {
        const [x, y] = xy.split(',').map(Number) as [number, number];
        expect(['e', 'z'], `${s.id} ${xy}`).toContain(m.casillas.get(k(x, y))?.c);
        const otra = sala(en.sala);
        expect(otra, `${s.id} → ${en.sala}`).toBeDefined();
        expect(transitable(mundo(en.sala), en.x, en.y, { condiciones: TODO }), `${en.sala} ${en.x},${en.y}`).toBe(true);
        const vuelta = Object.values(otra.enlaces ?? {}).find((v) => v.sala === s.id);
        expect(vuelta, `${en.sala} → ${s.id}`).toBeDefined();
        expect(LADOS.some(([dx, dy]) => vuelta!.x === x + dx && vuelta!.y === y + dy), `${en.sala} vuelve al pie de ${xy}`).toBe(true);
      }
    }
  });

  it('un guardián por piso, delante de su escalera: sin vencerle, la reja no deja subir', () => {
    PISOS.forEach((id, i) => {
      const s = sala(id);
      const m = mundo(id);
      const guardian = s.personajes.filter((p) => p.entrenador);
      expect(guardian.map((p) => p.id), id).toEqual([GUARDIANES[i]]);
      expect(guardian[0]!.entrenador!.obligatorio).toBe(true);
      // La reja: la única X de la sala, y se abre al vencerle.
      const rejas = Object.values(s.cierres ?? {});
      expect(rejas.map((c) => c.condicion), id).toEqual([`vencido:${GUARDIANES[i]}`]);
      const arriba = escalera(s)!;
      const desde = k(s.entrada.x, s.entrada.y);
      expect(alPie(llega(m, desde, TODO), arriba), `${id}: vencido, se sube`).toBe(true);
      const sin = new Set([...TODO].filter((c) => c !== `vencido:${GUARDIANES[i]}`));
      expect(alPie(llega(m, desde, sin), arriba), `${id}: sin vencerle, no`).toBe(false);
      // No te busca (autor, 2026-12-15): se llega a su lado sin vencerle, para hablarle.
      expect(vision(m, id, guardian[0]!), `${id}: no ve`).toEqual([]);
      expect(alPie(llega(m, desde, sin), `${guardian[0]!.x},${guardian[0]!.y}`), `${id}: se llega a hablarle`).toBe(true);
    });
  });

  it('el campeón es tu amigo, en la cima: vencerle gana la Liga y la guardiana te baja al teleférico', () => {
    const cima = sala('liga-cima');
    const campeon = cima.personajes.find((p) => p.id === 'amigo-liga')!;
    expect(campeon.entrenador?.obligatorio).toBe(true);
    expect(ENTRENADORES_LIGA['amigo-liga']!.rival?.nivel).toBe(64);
    expect(ENTRENADORES_LIGA['amigo-liga']!.condicion).toBe('liga-vencida');
    // Espera a que le hables (autor, 2026-12-15): no ve, y se llega a su lado desde la escalera.
    expect(vision(mundo('liga-cima'), 'liga-cima', campeon)).toEqual([]);
    expect(alPie(llega(mundo('liga-cima'), k(cima.entrada.x, cima.entrada.y), TODO), `${campeon.x},${campeon.y}`)).toBe(true);
    expect(cima.personajes.find((p) => p.id === 'guardiana-cima')?.con).toBe('liga-vencida');
    expect(GUION_LIGA['guardiana-cima']!.some((e) => e.dialogo.efecto?.guagua === 'cumbre')).toBe(true);
    // Chano espera en el vestíbulo hasta entonces, y después, en la cumbre.
    expect(sala('liga-vestibulo').personajes.find((p) => p.id === 'chano-liga')?.sin).toBe('liga-vencida');
  });

  it('las piedras grabadas de los antiguos se leen', () => {
    const s = sala('liga-antiguos');
    s.mapa.forEach((f, y) => [...f].forEach((c, x) => {
      if (c === 'g') expect(s.letreros?.[`${x},${y}`], `${x},${y}`).toBeDefined();
    }));
  });
});

describe('la Liga: niveles', () => {
  const niveles = (id: string) => ENTRENADORES_LIGA[id]!.equipo.map((e) => e.nivel);
  it('siete guardianes y el campeón: ocho combates en la torre', () => {
    const enTorre = SALAS_LIGA.flatMap((s) => s.personajes.filter((p) => p.entrenador).map((p) => p.id));
    expect(enTorre).toEqual([...GUARDIANES, 'amigo-liga']);
  });

  it('cada guardián lleva seis criaturas finales, y cada una es de uno de sus dos tipos', () => {
    for (const id of GUARDIANES) {
      const equipo = ENTRENADORES_LIGA[id]!.equipo;
      expect(equipo.length, id).toBe(6);
      const vistos = new Set<string>();
      for (const e of equipo) {
        const s = DATOS.especies[e.especie]!;
        expect(s.evoluciona?.length ?? 0, `${id}: ${e.especie} no es la forma final`).toBe(0);
        expect(s.legendaria ?? false, `${id}: ${e.especie}`).toBe(false);
        expect(s.tipos.some((t) => TIPOS[id].includes(t)), `${id}: ${e.especie} (${s.tipos.join('/')})`).toBe(true);
        s.tipos.forEach((t) => vistos.add(t));
      }
      for (const t of TIPOS[id]) expect(vistos.has(t), `${id} sin ${t}`).toBe(true);
    }
  });

  it('los guardianes suben de piso en piso, del 57 al 62; los aspirantes, 56 y 57; el campeón, hasta el 64', () => {
    let antes = 0;
    for (const id of GUARDIANES) {
      const n = niveles(id);
      expect(Math.min(...n), id).toBeGreaterThanOrEqual(57);
      expect(Math.max(...n), id).toBeLessThanOrEqual(62);
      expect(Math.min(...n), id).toBeGreaterThanOrEqual(antes);
      antes = Math.min(...n);
    }
    for (const id of ['aspirante-cumbre-1', 'aspirante-cumbre-2']) for (const n of niveles(id)) expect(n, id).toBeGreaterThanOrEqual(56), expect(n, id).toBeLessThanOrEqual(57);
    for (const e of ENTRENADORES_LIGA['amigo-liga']!.rival!.extra ?? []) expect(e.nivel).toBeGreaterThanOrEqual(62);
  });

  it('ninguna criatura existe a medias ni sale evolucionada antes de tiempo', () => {
    const todas = Object.entries(ENTRENADORES_LIGA).flatMap(([id, d]) => [...d.equipo, ...(d.rival?.extra ?? [])].map((e) => ({ id, ...e })));
    for (const e of [...todas, ...(TENERIFE.encuentros.cumbre ?? []).map((t) => ({ id: 'cumbre', especie: t.especie, nivel: t.nivel[0] }))]) {
      expect(DATOS.especies[e.especie], `${e.id}: ${e.especie}`).toBeDefined();
      const previa = Object.values(DATOS.especies).find((s) => s.evoluciona?.some((ev) => ev.a === e.especie));
      expect(e.nivel, `${e.id}: ${e.especie}`).toBeGreaterThanOrEqual(previa?.evoluciona?.find((ev) => ev.a === e.especie)?.nivel ?? 0);
    }
  });
});

describe('el teleférico y la cumbre', () => {
  const m = construirMundo(ISLA_4);
  const z = m.zonas.get('cumbre')!;
  const enCumbre = (x: number, y: number) => clave(z.origen.x + x, z.origen.y + y);

  it('sube desde la estación vieja y desde Las Cañadas solo cuando Chano ha huido, y baja a Las Cañadas', () => {
    for (const g of [GUION_TEIDE['operario-teleferico']!, GUION_LIGA['operario-canadas']!]) {
      const sube = g.find((e) => e.dialogo.efecto?.guagua === 'cumbre')!;
      expect(sube.con).toBe('chano-huye');
      expect(g.at(-1)!.dialogo.efecto?.guagua).toBeUndefined();
    }
    expect(GUION_LIGA['operario-cumbre']!.every((e) => e.dialogo.efecto?.guagua === 'canadas-teleferico')).toBe(true);
    expect(TENERIFE.paradas?.cumbre?.zona).toBe('cumbre');
  });

  it('la cumbre no tiene entrenadores (autor, 2026-12-15), y de la estación de arriba se llega a la torre', () => {
    expect(z.personajes.filter((x) => x.entrenador).map((x) => x.id)).toEqual([]);
    const p = TENERIFE.paradas!.cumbre!;
    const desde = enCumbre(p.x, p.y);
    const [px, py] = Object.entries(PUERTAS_ISLA4.cumbre!).find(([, s]) => s === 'liga-vestibulo')![0].split(',').map(Number) as [number, number];
    expect(alcanzables(m, [desde]).has(enCumbre(px, py + 1))).toBe(true);
    // A la puerta solo se entra desde su casilla de delante (a los lados, dos roques).
    for (const [dx, dy] of LADOS) {
      if (dx === 0 && dy === 1) continue;
      const [x, y] = deClave(enCumbre(px + dx, py + dy));
      expect(transitable(m, x, y), `${dx},${dy}`).toBe(false);
    }
  });

  it('los aspirantes esperan en la estación vieja: al operario no se llega sin pasar por el primero, y al refugio sí', () => {
    const e = ESTACION_VIEJA;
    const me = construirInterior(e, { x: 0, y: 0 });
    const aspirante = e.personajes.find((x) => x.id === 'aspirante-cumbre-1')!;
    expect(aspirante.entrenador?.obligatorio).toBe(true);
    const ve = new Set([k(aspirante.x, aspirante.y), ...vision(me, e.id, aspirante)]);
    const r = llega(me, k(e.entrada.x, e.entrada.y), new Set(), ve);
    const pie = (id: string) => { const q = e.personajes.find((x) => x.id === id)!; return alPie(r, `${q.x},${q.y}`); };
    expect(pie('operario-teleferico')).toBe(false);
    expect(pie('enfermera-teide')).toBe(true);
    expect(pie('tendero-teide')).toBe(true);
  });

  it('el cráter tiene sus salvajes (56 a 58), y Quetzaón llega tras la Liga, en la sima, y se combate desde su diálogo', () => {
    for (const e of TENERIFE.encuentros.cumbre!) expect(e.nivel[0]).toBeGreaterThanOrEqual(56), expect(e.nivel[1]).toBeLessThanOrEqual(58);
    const sima = TENERIFE.interiores.find((s) => s.id === 'teide-glifos')!;
    const q = sima.personajes.find((x) => x.leyenda)!;
    expect(q.id).toBe('leyenda-quetzaon');
    // Aparece en su escena (los glifos; data/escenas.ts), que solo salta tras ganar la Liga.
    expect(q.con).toBe('escena:quetzaon');
    expect(q.sin).toBe(`vencido:${q.id}`);
    expect(DATOS.especies[q.leyenda!.especie]?.legendaria).toBe(true);
    expect(GUION_LIGA[q.id]!.some((e) => e.dialogo.efecto?.leyenda === q.id)).toBe(true);
    expect(z.personajes.find((x) => x.id === 'chano-cumbre')?.con).toBe('liga-vencida');
  });
});

describe('arreglos del probador (2026-12-14)', () => {
  it('perder en cualquier piso de la Liga te devuelve a su vestíbulo, hayas hablado o no con la enfermera', async () => {
    const { refugioTrasPerder } = await import('../src/core/guardado');
    const { ISLAS } = await import('../src/data/islas');
    const tf = ISLAS[4]!;
    for (const s of SALAS_LIGA) expect(refugioTrasPerder(s.id, 'refugio-santacruz', tf.refugioAlPerder), s.id).toBe('liga-vestibulo');
    expect(refugioTrasPerder('cumbre', 'refugio-canadas', tf.refugioAlPerder)).toBe('refugio-canadas');
  });

  it('en combate se dice quién saca: la guardiana, el guardián o tu amigo por su nombre', async () => {
    const { quienSaca } = await import('../src/sistemas/combate/quien-saca');
    expect(quienSaca('guardiana-volcan', {})).toBe('La guardiana');
    expect(quienSaca('guardian-estrellas', {})).toBe('El guardián');
    expect(quienSaca('amigo-liga', { amigo: 'Pepe' })).toBe('Pepe');
    expect(quienSaca('lider-agua', {})).toBe('El líder');
    expect(quienSaca('aspirante-cumbre-1', {})).toBe('El entrenador');
  });

  it('cada guardián tiene sus dos tipos apuntados (tiñen su ropa)', () => {
    for (const id of GUARDIANES) expect(TIPOS_GUARDIAN[id], id).toHaveLength(2);
  });
});
