// Los nombres de las criaturas son los de los archivos del autor (`conceptos/criaturas/meshy/Pok N. Nombre.*`).
// Barrera (2026-12-15): el plan llamaba «Magecora» a la que el autor ya había llamado Guayota en su archivo, y el
// nombre viejo llegó a los textos del juego. Si el autor cambia un nombre subiendo otro archivo, esta prueba avisa.
import { describe, expect, it } from 'vitest';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

/** Archivos del autor de criaturas que aún no están en el juego, con su nombre. */
const SIN_DATOS: Record<number, string> = { 44: 'Guayota' };

const normal = (s: string) => s.normalize('NFC').trim().toLowerCase();

async function archivos(): Promise<Map<number, Set<string>>> {
  const fs = (await import('node:fs' as string)) as { readdirSync(ruta: URL): string[] };
  const porPok = new Map<number, Set<string>>();
  for (const f of fs.readdirSync(new URL('../conceptos/criaturas/meshy/', import.meta.url))) {
    const m = f.normalize('NFC').match(/^Pok ?(\d+)\.\s*(.+?)\.(glb|webp|png|jpe?g)$/i);
    if (!m) continue;
    const n = Number(m[1]);
    if (!porPok.has(n)) porPok.set(n, new Set());
    porPok.get(n)!.add(normal(m[2]));
  }
  return porPok;
}

describe('nombres de las criaturas', () => {
  const especies = Object.values(DATOS.especies);

  it('cada criatura con número de lámina se llama como el archivo del autor', async () => {
    const porPok = await archivos();
    const mal = especies
      .filter((e) => e.pok !== undefined)
      .filter((e) => !porPok.get(e.pok!)?.has(normal(e.nombre)))
      .map((e) => `Pok ${e.pok}: el juego dice «${e.nombre}», el archivo «${[...(porPok.get(e.pok!) ?? [])].join(' / ') || 'no existe'}»`);
    expect(mal).toEqual([]);
  });

  it('cada archivo del autor tiene su criatura en el juego o está apuntado como pendiente', async () => {
    const porPok = await archivos();
    const conPok = new Set(especies.map((e) => e.pok));
    const nombres = new Set(especies.map((e) => normal(e.nombre)));
    const sueltos = [...porPok]
      .filter(([n, s]) => !conPok.has(n) && ![...s].some((x) => nombres.has(x)))
      .filter(([n, s]) => !(SIN_DATOS[n] && s.has(normal(SIN_DATOS[n]))))
      .map(([n, s]) => `Pok ${n}. ${[...s].join(' / ')}`);
    expect(sueltos).toEqual([]);
  });

  it('un archivo, un nombre', async () => {
    const dobles = [...(await archivos())].filter(([, s]) => s.size > 1).map(([n, s]) => `Pok ${n}: ${[...s].join(' / ')}`);
    expect(dobles).toEqual([]);
  });
});
