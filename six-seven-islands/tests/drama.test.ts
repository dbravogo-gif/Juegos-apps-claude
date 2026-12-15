// Las escenas de revelación (core/drama.ts y data/escenas.ts; autor, 2026-12-14).
import { describe, expect, it } from 'vitest';
import { avanzarEscena, duracion, empezar, encuadreEn, escenaEn, oscuridadDe, vista, type DefEscena } from '../src/core/drama';
import { ESCENAS_TENERIFE, GUARDIANES_DE_PISO, PENUMBRAS_TENERIFE, ENCUADRES_TENERIFE } from '../src/data/escenas';
import { TENERIFE } from '../src/data/islas';
import { EFECTOS } from '../src/sistemas/sonido/sonido';
import { caminoHasta, clave, construirInterior, deClave, transitable, type Personaje as DefPersonaje } from '../src/core/mundo';

const prueba: DefEscena = {
  id: 'p',
  zona: 'z',
  x: [2, 4],
  y: [1, 1],
  pasos: [
    { tipo: 'sonido', nombre: 'foco' },
    { tipo: 'luz', nivel: 0, segundos: 1, tras: 0.5 },
    { tipo: 'esperar', segundos: 1 },
    { tipo: 'sonido', nombre: 'foco' },
  ],
};

describe('el reloj de una escena', () => {
  it('lanza a la vez los pasos sin espera y para en el que la tiene', () => {
    const e = empezar(prueba);
    expect(avanzarEscena(e).empiezan.map((p) => p.tipo)).toEqual(['sonido', 'luz']);
    let tics = 1;
    let r = avanzarEscena(e);
    while (!r.empiezan.length) {
      tics++;
      r = avanzarEscena(e);
    }
    // Medio segundo (30 pasos fijos) tras la luz, empieza la espera.
    expect(tics).toBe(30);
    expect(r.empiezan[0]!.tipo).toBe('esperar');
    let fin = false;
    let n = 0;
    while (!fin) {
      const a = avanzarEscena(e);
      fin = a.fin;
      n++;
    }
    expect(n).toBe(60);
    expect(duracion(prueba)).toBe(1.5);
  });

  it('salta al pisar su rectángulo, solo con su condición y una sola vez', () => {
    expect(escenaEn([prueba], 'z', 3, 1, [])).toBe(prueba);
    expect(escenaEn([prueba], 'z', 5, 1, [])).toBeNull();
    expect(escenaEn([prueba], 'otra', 3, 1, [])).toBeNull();
    expect(escenaEn([prueba], 'z', 3, 1, [vista('p')])).toBeNull();
    const conCondicion = { ...prueba, con: 'liga-vencida' as const };
    expect(escenaEn([conCondicion], 'z', 3, 1, [])).toBeNull();
    expect(escenaEn([conCondicion], 'z', 3, 1, ['liga-vencida'])).toBe(conCondicion);
  });

  it('la penumbra se va al cumplirse su condición', () => {
    expect(oscuridadDe(PENUMBRAS_TENERIFE, 'liga-cima', [])).toBeGreaterThan(0.9);
    expect(oscuridadDe(PENUMBRAS_TENERIFE, 'liga-cima', [vista('liga-cima')])).toBe(0);
    expect(oscuridadDe(PENUMBRAS_TENERIFE, undefined, [])).toBe(0);
  });

  it('ante la torre de la Liga, la cámara se aleja', () => {
    expect(encuadreEn(ENCUADRES_TENERIFE, 'cumbre', 12, 12)?.distancia).toBeGreaterThan(30);
    expect(encuadreEn(ENCUADRES_TENERIFE, 'cumbre', 12, 2)).toBeNull();
  });
});

/** Los personajes de una zona o sala de Tenerife. */
function personajesDe(zona: string): DefPersonaje[] {
  const z = TENERIFE.def.zonas.find((q) => q.id === zona);
  if (z) return [...z.personajes];
  const s = TENERIFE.interiores.find((q) => q.id === zona);
  return [...(s?.personajes ?? [])];
}

describe('las escenas de Tenerife', () => {
  for (const e of ESCENAS_TENERIFE) {
    it(`${e.id}: sus personajes están en su zona, sus sonidos existen y no se hace larga`, () => {
      const ids = new Set(personajesDe(e.zona).map((p) => p.id));
      expect(ids.size, `zona ${e.zona}`).toBeGreaterThan(0);
      const nombrados = [
        ...e.pasos.flatMap((p) => (p.tipo === 'camara' && p.personaje ? [p.personaje] : p.tipo === 'aparecer' || p.tipo === 'girar' ? [p.personaje] : p.tipo === 'aliento' ? [p.hacia] : [])),
        ...(e.antes ?? []).map((a) => a.personaje),
        ...(e.luego ? ['hablar' in e.luego ? e.luego.hablar : e.luego.reta] : []),
      ];
      for (const id of nombrados) expect(ids.has(id), `${id} en ${e.zona}`).toBe(true);
      for (const p of e.pasos) if (p.tipo === 'sonido') expect(p.nombre in EFECTOS, p.nombre).toBe(true);
      // Drama sí, pero sin aburrir: ninguna pasa de 12 segundos.
      expect(duracion(e)).toBeLessThanOrEqual(12);
      // La cámara vuelve al jugador antes de acabar.
      const camaras = e.pasos.filter((p) => p.tipo === 'camara');
      if (camaras.length) expect(camaras.at(-1)).toEqual({ tipo: 'camara' });
    });
  }

  it('quien surge en una escena solo está tras verla (y no se puede ver antes de llegar a ella)', () => {
    for (const e of ESCENAS_TENERIFE) {
      for (const p of e.pasos) {
        if (p.tipo !== 'aparecer') continue;
        const def = personajesDe(e.zona).find((q) => q.id === p.personaje)!;
        expect(def.con, p.personaje).toBe(vista(e.id));
      }
    }
  });

  it('Quetzaón: su escena empieza al resolver los glifos, que solo responden tras ganar la Liga', () => {
    const q = ESCENAS_TENERIFE.find((e) => e.id === 'quetzaon')!;
    expect(q.con).toBe('glifos:quetzaon');
    expect(TENERIFE.glifos?.quetzaon?.con).toBe('liga-vencida');
    expect(q.pasos[0]).toEqual({ tipo: 'glifos', puzle: 'quetzaon' });
    expect(q.luego).toEqual({ hablar: 'leyenda-quetzaon' });
  });

  it('Quetzaón: cada glifo del orden tiene su estela y su dibujo en la sima, se toca desde el suelo y la escena salta allí mismo', () => {
    const def = TENERIFE.glifos!.quetzaon!;
    const cumbre = TENERIFE.interiores.find((z) => z.id === 'teide-glifos')!;
    expect(TENERIFE.def.zonas.find((z) => z.id === 'cumbre')!.personajes.some((p) => p.estela || p.leyenda)).toBe(false);
    const q = ESCENAS_TENERIFE.find((e) => e.id === 'quetzaon')!;
    const ocupadas = new Set(cumbre.personajes.map((p) => `${p.x},${p.y}`));
    for (const g of def.orden) {
      const e = cumbre.personajes.find((p) => p.estela?.glifo === g)!;
      expect(e, g).toBeDefined();
      expect(def.dibujo[g], g).toBeTruthy();
      const desde = [[0, -1], [1, 0], [0, 1], [-1, 0]]
        .map(([dx, dy]) => [e.x + dx!, e.y + dy!] as const)
        .filter(([x, y]) => cumbre.mapa[y]?.[x] === 'm' && !ocupadas.has(`${x},${y}`));
      expect(desde.length, g).toBeGreaterThan(0);
      expect(desde.some(([x, y]) => x >= q.x[0] && x <= q.x[1] && y >= q.y[0] && y <= q.y[1]), g).toBe(true);
    }
    expect(cumbre.personajes.some((p) => p.estela && !p.estela.glifo)).toBe(true);
  });

  it('Hieltitan: el permafrost lo funde una Infernal tras la Liga; la escena lo deshace antes de que salga él', () => {
    const h = ESCENAS_TENERIFE.find((e) => e.id === 'hieltitan')!;
    const sala = TENERIFE.interiores.find((s) => s.id === 'teide-hielo')!;
    const hielo = sala.personajes!.find((p) => p.permafrost)!;
    expect(h.con).toBe(hielo.permafrost!.funde);
    const i = h.pasos.findIndex((p) => p.tipo === 'fundir' && p.personaje === hielo.id);
    const j = h.pasos.findIndex((p) => p.tipo === 'aparecer');
    expect(i).toBeGreaterThanOrEqual(0);
    expect(j).toBeGreaterThan(i);
    expect(hielo.sin).toBe(vista('hieltitan'));
    // Tras decir que sí, se está delante del hielo: dentro del rectángulo de la escena.
    expect(escenaEn([h], 'teide-hielo', hielo.x, hielo.y + 1, [hielo.permafrost!.funde])?.id).toBe('hieltitan');
  });

  it('cada piso de la Liga: se entra a media luz (la casilla de llegada no dispara la escena) y su guardián te ve tras ella', () => {
    for (const [sala, guardian] of Object.entries(GUARDIANES_DE_PISO)) {
      const s = TENERIFE.interiores.find((q) => q.id === sala)!;
      const e = ESCENAS_TENERIFE.find((q) => q.id === sala)!;
      expect(escenaEn([e], sala, s.entrada.x, s.entrada.y, [])).toBeNull();
      expect(escenaEn([e], sala, s.entrada.x, s.entrada.y - 1, [])).toBe(e);
      expect(oscuridadDe(PENUMBRAS_TENERIFE, sala, [])).toBeGreaterThan(0);
      expect(s.personajes!.some((p) => p.id === guardian && p.entrenador)).toBe(true);
    }
  });

  it('la cima: el campeón espera de espaldas y se gira; tras la escena, reta', () => {
    const e = ESCENAS_TENERIFE.find((q) => q.id === 'liga-cima')!;
    expect(e.antes).toEqual([{ personaje: 'amigo-liga', mira: 'n' }]);
    expect(e.pasos.some((p) => p.tipo === 'girar' && p.mira === 's')).toBe(true);
    expect(e.luego).toEqual({ hablar: 'amigo-liga' });
    // Antes no se dice quién es: el rótulo lleva su nombre, que sale al darse la vuelta.
    const i = e.pasos.findIndex((p) => p.tipo === 'girar');
    expect(e.pasos.findIndex((p) => p.tipo === 'rotulo')).toBeGreaterThan(i);
  });
});

describe('el guardián de cada piso', () => {
  // Probador, 2026-12-15: si entrabas de lado, la escena acababa y el guardián no venía.
  for (const e of ESCENAS_TENERIFE.filter((q) => q.luego && 'reta' in q.luego)) {
    it(`${e.id}: viene a retarte desde cualquier casilla que dispara la escena`, () => {
      const def = TENERIFE.interiores.find((q) => q.id === e.zona)!;
      const m = construirInterior(def, { x: 0, y: 0 });
      const g = def.personajes.find((p) => p.id === (e.luego as { reta: string }).reta)!;
      expect(g.entrenador, g.id).toBeTruthy();
      let probadas = 0;
      for (let y = e.y[0]; y <= e.y[1]; y++) {
        for (let x = e.x[0]; x <= e.x[1]; x++) {
          if (!transitable(m, x, y) || (x === g.x && y === g.y)) continue;
          probadas++;
          const junto = Math.abs(x - g.x) + Math.abs(y - g.y) === 1;
          const camino = caminoHasta(m, e.zona, g, x, y);
          expect(junto || camino.length > 0, `${g.id} hasta ${x},${y}`).toBe(true);
          if (camino.length) {
            // Acaba a tu lado, sin pisarte.
            const [fx, fy] = deClave(camino.at(-1)!);
            expect(Math.abs(fx - x) + Math.abs(fy - y)).toBe(1);
            expect(camino).not.toContain(clave(x, y));
          }
        }
      }
      expect(probadas).toBeGreaterThan(5);
    });
  }
});
