// La pesca (PLAN-INTERIORES.md, paso 3; 2026-12-09): la caña de la redera de Famara, tirar a tiempo
// y una tabla de pesca por isla con criaturas de agua que tienen modelo.
import { describe, expect, it } from 'vitest';
import { CON_CANA, ESPERA_PESCA, ESPERA_SIN_PICAR, GRACIA_PESCA, PAUSA_PESCADO, PROB_PICA, VENTANA_PESCA, lanzar, pasoPesca, terminada, type EstadoPesca } from '../src/core/pesca';
import { crearExploracion, interactuar } from '../src/core/explorar';
import { TODAS_LAS_CONDICIONES, clave, construirMundo, transitable } from '../src/core/mundo';
import { crearRng } from '../src/core/rng';
import { ISLAS } from '../src/data/islas';
import { RECADOS_ISLA1 } from '../src/data/recados-isla1';
import { DATOS_COMBATE_PRUEBA as DATOS, MODELO_DE } from '../src/data/combate-prueba';

const conPresa = (): EstadoPesca => ({ fase: 'espera', tics: 0, espera: 90, presa: { especie: 'c041-1', nivel: 6 } });

describe('pesca', () => {
  it('con la misma semilla pica lo mismo, de la tabla y a su nivel, unas tres de cada cuatro veces', () => {
    const tabla = ISLAS[1]!.pesca!;
    const a = crearRng(11);
    const b = crearRng(11);
    let pican = 0;
    for (let i = 0; i < 2000; i++) {
      const p = lanzar(tabla, a);
      expect(lanzar(tabla, b)).toEqual(p);
      if (!p.presa) {
        expect(p.espera).toBe(ESPERA_SIN_PICAR);
        continue;
      }
      pican++;
      const e = tabla.find((x) => x.especie === p.presa!.especie)!;
      expect(e).toBeDefined();
      expect(p.presa.nivel).toBeGreaterThanOrEqual(e.nivel[0]);
      expect(p.presa.nivel).toBeLessThanOrEqual(e.nivel[1]);
      expect(p.espera).toBeGreaterThanOrEqual(ESPERA_PESCA[0]);
      expect(p.espera).toBeLessThanOrEqual(ESPERA_PESCA[1]);
    }
    expect(pican / 2000).toBeGreaterThan(PROB_PICA / 100 - 0.04);
    expect(pican / 2000).toBeLessThan(PROB_PICA / 100 + 0.04);
  });

  it('tirar antes de que pique lo espanta; a tiempo, se pesca; tarde, se escapa', () => {
    const pronto = conPresa();
    for (let i = 0; i < 30; i++) pasoPesca(pronto, false);
    expect(pasoPesca(pronto, true)).toBe('pronto');
    expect(terminada(pronto)).toBe(true);

    const bien = conPresa();
    for (let i = 0; i < 90; i++) pasoPesca(bien, false);
    expect(bien.fase).toBe('pica');
    for (let i = 0; i < VENTANA_PESCA - 2; i++) pasoPesca(bien, false);
    expect(pasoPesca(bien, true)).toBe('pescado');

    const tarde = conPresa();
    for (let i = 0; i < 90 + VENTANA_PESCA; i++) pasoPesca(tarde, false);
    expect(tarde.fase).toBe('tarde');
    // Ya terminada, pulsar no cambia nada.
    expect(pasoPesca(tarde, true)).toBe('tarde');
  });

  it('la A de «pasar» el texto al lanzar no espanta, y «¡Lo tienes!» se lee antes del combate (probador, 2026-12-10)', () => {
    expect(GRACIA_PESCA).toBeLessThan(ESPERA_PESCA[0]);
    const p = conPresa();
    for (let i = 0; i < GRACIA_PESCA; i++) expect(pasoPesca(p, i % 5 === 0)).toBe('espera');
    expect(pasoPesca(p, true)).toBe('pronto');

    const bien = conPresa();
    while (bien.fase !== 'pica') pasoPesca(bien, false);
    pasoPesca(bien, true);
    // La partida espera PAUSA_PESCADO pasos con el texto antes del fundido: los tics avanzan.
    for (let i = 0; i < PAUSA_PESCADO; i++) pasoPesca(bien, true);
    expect(bien.fase).toBe('pescado');
    expect(bien.tics).toBe(PAUSA_PESCADO);
  });

  it('si no va a picar, al rato se dice que no pica nada', () => {
    const p: EstadoPesca = { fase: 'espera', tics: 0, espera: ESPERA_SIN_PICAR, presa: null };
    for (let i = 0; i < ESPERA_SIN_PICAR - 1; i++) expect(pasoPesca(p, false)).toBe('espera');
    expect(pasoPesca(p, false)).toBe('nada');
  });

  it('mirando al mar: con la caña se pesca; sin ella, una pista', () => {
    const m = construirMundo(ISLAS[1]!.def);
    // Una casilla que se pisa, sin nadie, con el mar justo al norte.
    const [k, v] = [...m.casillas].find(([kk, c]) => transitable(m, kk % 4096, Math.floor(kk / 4096)) && !m.ocupadas.has(kk) && c.c !== 'X' && m.casillas.get(kk - 4096)?.c === '~' && !m.ocupadas.has(kk - 4096))!;
    const sin = [...TODAS_LAS_CONDICIONES].filter((c) => c !== CON_CANA);
    const e = crearExploracion(m, sin);
    e.x = k % 4096;
    e.y = Math.floor(k / 4096);
    e.zona = v.zona;
    e.mira = 'n';
    const [pista] = interactuar(m, e);
    expect(pista?.tipo).toBe('letrero');
    e.condiciones.push(CON_CANA);
    expect(interactuar(m, e)).toEqual([{ tipo: 'pescar', zona: v.zona }]);
    expect(m.casillas.get(clave(e.x, e.y - 1))?.c).toBe('~');
  });

  it('la caña la da la redera de Famara: su recado es el que la cuenta', () => {
    const r = RECADOS_ISLA1['redera-famara']!;
    expect(`recado:${r.id}`).toBe(CON_CANA);
    expect(r.clave).toBe('la caña');
  });

  it('cada isla tiene su tabla de pesca: de agua, con modelo y a los niveles de la isla', () => {
    for (const isla of Object.values(ISLAS)) {
      const tabla = isla.pesca;
      expect(tabla?.length, isla.nombre).toBeGreaterThan(2);
      const niveles = Object.values(isla.encuentros).flat().flatMap((e) => e.nivel);
      const [min, max] = [Math.min(...niveles), Math.max(...niveles)];
      for (const e of tabla!) {
        const esp = DATOS.especies[e.especie];
        expect(esp, e.especie).toBeDefined();
        expect(MODELO_DE[e.especie], e.especie).toBeDefined();
        expect(esp!.tipos, `${isla.nombre} ${e.especie}`).toContain('agua');
        expect(e.peso).toBeGreaterThan(0);
        expect(e.nivel[0], `${isla.nombre} ${e.especie}`).toBeGreaterThanOrEqual(min - 3);
        expect(e.nivel[1], `${isla.nombre} ${e.especie}`).toBeLessThanOrEqual(max + 3);
      }
    }
  });
});
