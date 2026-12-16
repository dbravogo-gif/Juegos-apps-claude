// Los objetos clave (OBJETOS-CLAVE.md; autor, 2026-12-15): cada llave sale de una condición que el
// juego cumple de verdad y su diálogo la nombra; los dos cierres nuevos (el calco de Ajuy y el
// derrumbe de Guayadeque) cortan el paso de verdad, y una partida guardada más allá no se queda atrapada.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { llavesGanadas, porMigrar, textoLlave } from '../src/core/llaves';
import { alcanzables, clave, construirMundo, type Condicion } from '../src/core/mundo';
import { LLAVES, MIGRACIONES } from '../src/data/llaves';
import { ISLA_2 } from '../src/data/isla2';
import { ISLA_3 } from '../src/data/isla3';
import { ENTRENADORES_ISLA3 } from '../src/data/entrenadores-isla3';
import { GRAN_CANARIA, ISLAS } from '../src/data/islas';

// Lo que cumplen los diálogos al acabar (las reliquias se dan en variantes por inicial, hechas con código).
const DADAS = new Set(Object.values(ISLAS).flatMap((i) => Object.values(i.guion).flatMap((vs) => vs.map((v) => v.dialogo.efecto?.condicion))));

const DATOS = readdirSync('src/data')
  .filter((f) => f.endsWith('.ts') && f !== 'llaves.ts')
  .map((f) => readFileSync(`src/data/${f}`, 'utf8'))
  .join('\n');

describe('objetos clave', () => {
  it('se ganan con su condición, en el orden de la lista, y el estuche cuenta las pintaderas', () => {
    expect(llavesGanadas(LLAVES, [])).toEqual([]);
    const ids = llavesGanadas(LLAVES, ['anciano', 'amigo-conocido', 'gimnasio-vencido']).map((l) => l.id);
    expect(ids).toEqual(['entrada-museo', 'pase-fuego', 'estuche-pintaderas']);
    const estuche = LLAVES.find((l) => l.id === 'estuche-pintaderas')!;
    expect(textoLlave(estuche, ['gimnasio-vencido', 'gimnasio2-vencido'])).toMatch(/Llevas 2 de 7\.$/);
  });

  it('cada llave sale de una condición que algún dato cumple, y quien la da la nombra', () => {
    expect(new Set(LLAVES.map((l) => l.id)).size).toBe(LLAVES.length);
    for (const l of LLAVES) {
      const recado = l.por.startsWith('recado:') ? `id: '${l.por.slice(7)}'` : null;
      expect(DADAS.has(l.por) || DATOS.includes(recado ?? `condicion: '${l.por}'`), `${l.id}: nadie cumple «${l.por}»`).toBe(true);
      // La caña la nombra la redera («Toma la caña de mi padre»); las demás, por su nombre.
      if (l.id !== 'cana-famara') expect(DATOS.toLowerCase().includes(l.nombre.toLowerCase()), `${l.id}: ningún diálogo la nombra`).toBe(true);
    }
  });

  it('Fuerteventura: sin el calco no se baja a Ajuy; con él, sí', () => {
    const m = construirMundo(ISLA_2);
    const b = m.zonas.get('betancuria')!;
    const desde = [clave(b.origen.x + 5, b.origen.y + 22)];
    const llega = (c: Condicion[]) => [...alcanzables(m, desde, { condiciones: new Set(c) })].some((k) => m.casillas.get(k)?.zona === 'ajuy');
    expect(llega([])).toBe(false);
    expect(llega(['calco-grabado'])).toBe(true);
  });

  it('Gran Canaria: sin el derrumbe abierto no se sube de Guayadeque a las cumbres; abierto, sí', () => {
    const m = construirMundo(ISLA_3);
    const z = m.zonas.get(GRAN_CANARIA.llegada.zona)!;
    const desde = [clave(z.origen.x + GRAN_CANARIA.llegada.x, z.origen.y + GRAN_CANARIA.llegada.y)];
    const zonas = (c: Condicion[]) => new Set([...alcanzables(m, desde, { condiciones: new Set(c) })].map((k) => m.casillas.get(k)?.zona));
    const sin = zonas([]);
    expect(sin.has('guayadeque')).toBe(true);
    for (const id of ['cumbres', 'nublo', 'tejeda']) expect(sin.has(id), id).toBe(false);
    expect(zonas(['derrumbe-guayadeque']).has('nublo')).toBe(true);
    // Lo abre el último aprendiz del gimnasio Eléctrico, al vencerle, y el derrumbe se ve como piedras.
    expect(ENTRENADORES_ISLA3['aprendiz-electrico-3'].condicion).toBe('derrumbe-guayadeque');
    expect(m.zonas.get('guayadeque')!.cierre).toMatchObject({ condicion: 'derrumbe-guayadeque', forma: 'derrumbe' });
  });

  it('una partida guardada más allá de un cierre nuevo recibe su condición al cargar; antes, no', () => {
    expect(porMigrar(MIGRACIONES, ['gimnasio2-vencido'])).toEqual(['calco-grabado']);
    expect(porMigrar(MIGRACIONES, [], 'sotavento')).toEqual(['calco-grabado']);
    expect(porMigrar(MIGRACIONES, ['zona:nublo', 'calco-grabado'])).toEqual(['derrumbe-guayadeque']);
    expect(porMigrar(MIGRACIONES, ['zona:betancuria', 'zona:guayadeque'], 'betancuria')).toEqual([]);
  });
});
