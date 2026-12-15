// La presentación de los ataques (entrega 0 del combate visual, ANIMACIONES-ATAQUE.md): ninguno sin la
// suya, los retoques apuntan a ataques que existen y la tabla del documento es la de los datos. Para
// rehacer la tabla tras cambiar un ataque o un retoque: ACTUALIZAR=1 npx vitest run tests/presentacion.test.ts
import { describe, expect, it } from 'vitest';
import { FORMAS, presentacion, type Presentacion } from '../src/core/presentacion';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { PRESENTACION_ATAQUES as P } from '../src/data/presentacion-ataques';
import { TIPOS } from '../src/data/tipos';

declare const process: { env: Record<string, string | undefined> };

const ATAQUES = Object.values(DATOS.movimientos);
const DOC = 'ANIMACIONES-ATAQUE.md';
const INICIO = '<!-- tabla de ataques: la escribe tests/presentacion.test.ts -->';
const FIN = '<!-- fin de la tabla de ataques -->';

const NOMBRE_TIPO = Object.fromEntries(TIPOS.map((t) => [t.id, t.nombre]));
const CATEGORIA = { fisico: 'Físico', magico: 'Mágico', estado: 'Estado' } as const;
const FORMA = { contacto: 'contacto', proyectil: 'proyectil', chorro: 'chorro', vertical: 'vertical', aura: 'aura', campo: 'campo', interaccion: 'interacción' } as const;
const GESTO = { embestida: 'embestida', salto: 'salto', preparacion: 'preparación', sacudida: 'sacudida' } as const;
const SOBRE = { uno: 'uno', rivales: 'los rivales', propio: 'sí', campo: 'el campo' } as const;

function tabla(): string {
  const filas = ATAQUES.map((m) => ({ m, p: presentacion(m, P) }));
  const dudas = filas.filter(({ p }) => p.duda);
  const cuenta = (f: (p: Presentacion) => string) => {
    const n: Record<string, number> = {};
    for (const { p } of filas) n[f(p)] = (n[f(p)] ?? 0) + 1;
    return Object.entries(n).map(([k, v]) => `${k} ${v}`).join(', ');
  };
  return [
    INICIO,
    '',
    `**Los ${filas.length}, por forma:** ${cuenta((p) => FORMA[p.forma])}.`,
    '',
    ...(dudas.length
      ? [
          `### Los ${dudas.length} dudosos (decides tú)`,
          '',
          ...dudas.map(({ m, p }) => `- **${m.nombre}** (${NOMBRE_TIPO[m.tipo]}, ${CATEGORIA[m.categoria].toLowerCase()}): ${p.duda}`),
          '',
        ]
      : []),
    '### Todos',
    '',
    'Gesto: lo que hace quien ataca. Int.: intensidad de 1 a 3. Sobre: a quién alcanza. ⚠️: dudoso.',
    '',
    '| Ataque | Tipo | Categoría | Forma | Gesto | Int. | Sobre | Sonido |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...filas.map(({ m, p }) => `| ${p.duda ? '⚠️ ' : ''}${m.nombre} | ${NOMBRE_TIPO[m.tipo]} | ${CATEGORIA[m.categoria]} | ${FORMA[p.forma]} | ${GESTO[p.gesto]} | ${p.intensidad} | ${SOBRE[p.sobre]} | ${p.sonido} |`),
    '',
    FIN,
  ].join('\n');
}

describe('presentación de los ataques', () => {
  it('cada ataque tiene la suya, con valores válidos', () => {
    expect(ATAQUES.length).toBeGreaterThan(150);
    for (const m of ATAQUES) {
      const p = presentacion(m, P);
      expect(FORMAS, m.id).toContain(p.forma);
      expect([1, 2, 3], m.id).toContain(p.intensidad);
      expect(p.sonido, m.id).not.toBe('');
    }
  });

  it('los retoques son de ataques que existen y cambian algo', () => {
    for (const [id, r] of Object.entries(P.retoques)) {
      expect(DATOS.movimientos[id], `retoque de un ataque que no existe: ${id}`).toBeDefined();
      expect(Object.keys(r).length, id).toBeGreaterThan(0);
    }
  });

  it('todos los tipos tienen su forma mágica', () => {
    for (const t of TIPOS) expect(P.formaMagica[t.id], t.id).toBeDefined();
  });

  it('la regla: los climas son campo, los de estado no golpean y lo de contacto es físico', () => {
    for (const m of ATAQUES) {
      const p = presentacion(m, P);
      if ((m.efectos ?? []).some((e) => e.tipo === 'clima')) expect([p.forma, p.sobre], m.id).toEqual(['campo', 'campo']);
      if (m.categoria === 'estado') expect(p.forma, m.id).not.toBe('contacto');
      if (p.forma === 'contacto') {
        expect(m.categoria, m.id).toBe('fisico');
        expect(p.sonido, m.id).toBe('golpe');
      }
    }
  });

  it('los que van a todos los rivales lo dicen, para un solo efecto de área', () => {
    for (const m of ATAQUES) if (m.objetivo === 'rivales') expect(presentacion(m, P).sobre, m.id).toBe('rivales');
  });

  it('la tabla de ANIMACIONES-ATAQUE.md es la de los datos', async () => {
    const fs = (await import('node:fs' as string)) as { readFileSync(ruta: string, cod: 'utf8'): string; writeFileSync(ruta: string, texto: string): void };
    const doc = fs.readFileSync(DOC, 'utf8');
    const i = doc.indexOf(INICIO);
    const f = doc.indexOf(FIN);
    expect(i, 'falta la marca de la tabla en ANIMACIONES-ATAQUE.md').toBeGreaterThanOrEqual(0);
    const actual = doc.slice(i, f + FIN.length);
    const nueva = tabla();
    if (process.env.ACTUALIZAR && actual !== nueva) fs.writeFileSync(DOC, doc.slice(0, i) + nueva + doc.slice(f + FIN.length));
    else expect(actual, 'tabla desfasada: ACTUALIZAR=1 npx vitest run tests/presentacion.test.ts').toBe(nueva);
  });
});
