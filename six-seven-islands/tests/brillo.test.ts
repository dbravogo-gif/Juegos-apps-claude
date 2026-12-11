// Las brillantes (core/brillo.ts): una salvaje de cada PROB_BRILLANTE, decidido por su uid, sin gastar
// tiradas, y con sus colores por línea evolutiva (data/brillo.ts, de herramientas/brillo.py).
import { describe, expect, it } from 'vitest';
import { brilloDe } from '../src/arte/brillo';
import { PROB_BRILLANTE, TINTE_BRILLO, brilloDeTonos, brilloLinea, colorBrillo, esBrillanteUid, giroAntiguo, linea, marcarBrillo, oklab, rgbDeOklab } from '../src/core/brillo';
import { TONO_BRILLO } from '../src/data/brillo';
import { fichaDe } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

describe('criaturas brillantes', () => {
  it('sale más o menos una de cada PROB_BRILLANTE', () => {
    const rng = crearRng(67);
    const n = 200_000;
    let brillantes = 0;
    for (let i = 0; i < n; i++) if (marcarBrillo(crearCriatura(DATOS, 'c041-1', 5, rng)).brillante) brillantes++;
    const esperadas = n / PROB_BRILLANTE;
    expect(brillantes).toBeGreaterThan(esperadas * 0.8);
    expect(brillantes).toBeLessThan(esperadas * 1.2);
  });

  it('no gasta tiradas: con brillo o sin él, el generador sigue igual', () => {
    const a = crearRng(7);
    const b = crearRng(7);
    marcarBrillo(crearCriatura(DATOS, 'c041-1', 5, a));
    crearCriatura(DATOS, 'c041-1', 5, b);
    expect(a).toEqual(b);
  });

  it('el mismo uid es siempre brillante o siempre no (también al intercambiarla)', () => {
    const rng = crearRng(1);
    for (let i = 0; i < 2000; i++) {
      const c = marcarBrillo(crearCriatura(DATOS, 'c018-1', 5, rng));
      expect(Boolean(c.brillante)).toBe(esBrillanteUid(c.uid));
      expect(Boolean(marcarBrillo(structuredClone(c)).brillante)).toBe(Boolean(c.brillante));
    }
  });

  it('los colores son los mismos en toda la línea evolutiva, y cada línea tiene los suyos', () => {
    expect(linea('c041-2')).toBe('c041');
    expect(linea('x1-2r')).toBe('x1');
    expect(linea('inicial-agua')).toBe('inicial-agua');
    expect(brilloDe('c041-1')).toEqual(brilloDe('c041-2'));
    for (const id of Object.keys(DATOS.especies)) expect(TONO_BRILLO[linea(id)], `${id}: falta en data/brillo.ts (python3 herramientas/brillo.py)`).toBeDefined();
  });

  // El fallo que se arregla (autor, 2026-12-11): casi todas iban a azules o amarillos.
  it('los tonos finales se reparten por la paleta y quedan lejos del color de cada línea', () => {
    const lineas = Object.entries(TONO_BRILLO);
    const uso = new Map<number, number>();
    for (const [l, { tono, objetivo }] of lineas) {
      const d = Math.abs(tono - objetivo) % 360;
      expect(Math.min(d, 360 - d), l).toBeGreaterThanOrEqual(80);
      uso.set(objetivo, (uso.get(objetivo) ?? 0) + 1);
    }
    expect(uso.size).toBeGreaterThanOrEqual(10);
    expect(Math.max(...uso.values())).toBeLessThanOrEqual(Math.ceil(lineas.length / uso.size) + 1);
  });
});

describe('el color de una brillante (colorBrillo, el mismo que el shader)', () => {
  const sRGB = (x: number) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4);
  const tono = (lab: number[]) => ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
  const croma = (lab: number[]) => Math.hypot(lab[1], lab[2]);
  const distancia = (a: number, b: number) => Math.min(Math.abs(a - b) % 360, 360 - (Math.abs(a - b) % 360));
  // Una línea marrón anaranjada (tono 60) que pasa a azul (265).
  const br = brilloDeTonos(60, 265);

  it('OKLab va y vuelve sin perder el color', () => {
    const colores: [number, number, number][] = [[0.8, 0.2, 0.1], [0.05, 0.5, 0.9], [0.3, 0.3, 0.3]];
    for (const c of colores) {
      const v = rgbDeOklab(...oklab(...c));
      for (let i = 0; i < 3; i++) expect(v[i]).toBeCloseTo(c[i], 5);
    }
  });

  it('su color dominante pasa al tono final', () => {
    const naranja = [sRGB(190), sRGB(120), sRGB(60)] as const;
    expect(distancia(tono(oklab(...naranja)), 60)).toBeLessThan(8);
    const final = oklab(...colorBrillo(...naranja, br));
    expect(distancia(tono(final), 265)).toBeLessThan(10);
  });

  // B a dos tonos (autor, 2026-12-11): con un solo tono para todo, la B salía de un solo color.
  it('en B, el negro y los grises también cambian, a un segundo tono distinto del de su color', () => {
    const dos = brilloDeTonos(60, 265, 'B', 140);
    const naranja = [sRGB(190), sRGB(120), sRGB(60)] as const;
    expect(distancia(tono(oklab(...colorBrillo(...naranja, dos))), 265)).toBeLessThan(10);
    for (const gris of [30, 60, 128, 200]) {
      const v = sRGB(gris);
      const antes = oklab(v, v, v);
      const despues = oklab(...colorBrillo(v, v, v, dos));
      expect(croma(despues), `gris ${gris}`).toBeGreaterThan(0.05);
      expect(distancia(tono(despues), 140), `gris ${gris}`).toBeLessThan(15);
      expect(despues[0], `gris ${gris}: no se oscurece`).toBeGreaterThanOrEqual(antes[0] - 0.02);
    }
    // El negro de un cuerpo pasa a un color profundo, más claro que antes.
    const v = sRGB(30);
    expect(oklab(...colorBrillo(v, v, v, br))[0]).toBeGreaterThan(oklab(v, v, v)[0] + 0.05);
  });

  // Estilos por línea (autor, 2026-12-11: «la inicial de fuego antes era mucho mejor»).
  it('el estilo A es el giro de antes: un tercio de vuelta lleva el rojo al verde y no toca los grises', () => {
    const a = brilloLinea('inicial-infernal', { tono: 47, objetivo: 235, estilo: 'A' });
    expect(a.giro).toBeCloseTo((giroAntiguo('inicial-infernal') * Math.PI) / 180);
    const tercio = { estilo: 'A' as const, giro: (2 * Math.PI) / 3, tono: 0 };
    const v = colorBrillo(1, 0, 0, tercio);
    expect(v[0]).toBeCloseTo(0, 5);
    expect(v[1]).toBeCloseTo(1, 5);
    expect(v[2]).toBeCloseTo(0, 5);
    for (const x of colorBrillo(0.3, 0.3, 0.3, tercio)) expect(x).toBeCloseTo(0.3, 5);
    for (const l of Object.keys(TONO_BRILLO)) {
      expect(giroAntiguo(l)).toBeGreaterThanOrEqual(60);
      expect(giroAntiguo(l)).toBeLessThanOrEqual(300);
    }
  });

  it('el estilo C cambia el color pero deja como está un cuerpo negro', () => {
    const c = brilloDeTonos(60, 265, 'C');
    const v = sRGB(55);
    const negro = colorBrillo(v, v, v, c);
    for (const x of negro) expect(x).toBeCloseTo(v, 2);
    const naranja = [sRGB(190), sRGB(120), sRGB(60)] as const;
    expect(distancia(tono(oklab(...colorBrillo(...naranja, c))), 265)).toBeLessThan(10);
  });

  it('las pupilas y contornos negros se quedan negros, y el blanco sigue claro', () => {
    expect(colorBrillo(0, 0, 0, br)).toEqual([0, 0, 0]);
    const blanco = oklab(...colorBrillo(1, 1, 1, br));
    expect(blanco[0]).toBeGreaterThan(0.9);
    expect(croma(blanco)).toBeLessThan(0.06);
  });
  it('cada línea tiene su estilo elegido, y la inicial de fuego va con el de antes (autor)', () => {
    for (const [l, d] of Object.entries(TONO_BRILLO)) {
      expect(['A', 'B', 'C'], l).toContain(d.estilo);
      // El segundo tono de la B: lejos del final para que no salga de un solo color, y sin amarillos.
      expect(d.negro, l).toBeDefined();
      const lejos = Math.min(Math.abs((d.negro ?? 0) - d.objetivo) % 360, 360 - (Math.abs((d.negro ?? 0) - d.objetivo) % 360));
      expect(lejos, l).toBeGreaterThanOrEqual(90);
      expect([85, 110], l).not.toContain(d.negro);
    }
    expect(TONO_BRILLO['inicial-infernal']?.estilo).toBe('A');
  });

  it('herramientas/brillo.py elige los estilos con los mismos umbrales que el juego', async () => {
    // El script mide con su copia de color_brillo cuáles salen monocromos: si sus umbrales se
    // desfasan de los del juego, elegiría con colores que no son los que se ven.
    const fs = (await import('node:fs' as string)) as { readFileSync(ruta: URL, cod: 'utf8'): string };
    const py = fs.readFileSync(new URL('../herramientas/brillo.py', import.meta.url), 'utf8');
    const bloque = /^TINTE = (\{[\s\S]*?\})$/m.exec(py)?.[1] ?? '';
    const json = bloque.replace(/'/g, '"').replace(/\(/g, '[').replace(/\)/g, ']');
    expect(JSON.parse(json)).toEqual(TINTE_BRILLO);
  });

  it('el combate sabe que brilla; si no brilla, la ficha no cambia', () => {
    const c = crearCriatura(DATOS, 'c041-1', 5, crearRng(3));
    expect('brillante' in fichaDe(c, DATOS)).toBe(false);
    c.brillante = true;
    expect(fichaDe(c, DATOS).brillante).toBe(true);
  });
});
