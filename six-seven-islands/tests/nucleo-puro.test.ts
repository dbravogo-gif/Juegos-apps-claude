// Barrera de la regla dura 4 de ARCHITECTURE.md: src/core es puro y determinista.
// Lee el código con import.meta.glob de Vite, sin depender de los tipos de Node.
import { describe, expect, it } from 'vitest';

const FUENTES = import.meta.glob('../src/core/**/*.ts', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;
const RAIZ = '../src/core/';

/** Resuelve una ruta relativa respecto a la carpeta de un archivo, sin Node. */
function resolver(archivo: string, ruta: string): string {
  const partes = archivo.split('/').slice(0, -1);
  for (const trozo of ruta.split('/')) {
    if (trozo === '..') partes.pop();
    else if (trozo !== '.') partes.push(trozo);
  }
  return partes.join('/');
}

const PROHIBIDO: [RegExp, string][] = [
  [/Math\.random/, 'Math.random (usa el generador con semilla)'],
  [/\bDate\b|performance\.now|setTimeout|setInterval|requestAnimationFrame/, 'el reloj'],
  [/\bwindow\b|\bdocument\b|localStorage|navigator\./, 'el DOM'],
  [/from\s+['"]three/, 'Three.js'],
];

/**
 * Lo que puede dar otro resultado en otro navegador (ONLINE.md: los combates en red se resuelven en cada uno
 * y tienen que salir iguales). Sumar, restar, multiplicar, dividir y la raíz cuadrada son exactos en todos;
 * las potencias y las funciones trigonométricas o logarítmicas no lo garantiza el estándar.
 */
const INEXACTO: RegExp = /\*\*|Math\.(pow|exp|expm1|log\w*|sin|cos|tan|asin|acos|atan2?|sinh|cosh|tanh|cbrt|hypot)\b/;
/** Solo color de las brillantes: no entra en ningún combate. */
const SIN_COMBATE = new Set(['brillo.ts']);

describe('núcleo puro', () => {
  const archivos = Object.keys(FUENTES);

  it('hay archivos que comprobar', () => {
    expect(archivos.length).toBeGreaterThan(0);
  });

  for (const archivo of archivos) {
    it(`${archivo.slice(RAIZ.length)} no usa reloj, azar, DOM ni Three.js, ni importa de fuera`, () => {
      // Se quitan los comentarios: pueden nombrar lo prohibido para explicarlo.
      const codigo = FUENTES[archivo].replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      for (const [patron, que] of PROHIBIDO) expect(codigo, `usa ${que}`).not.toMatch(patron);
      if (!SIN_COMBATE.has(archivo.slice(RAIZ.length))) expect(codigo, 'usa una potencia o una función que no da igual en todos los navegadores').not.toMatch(INEXACTO);
      for (const [, ruta] of codigo.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
        expect(ruta.startsWith('.'), `importa el paquete «${ruta}»`).toBe(true);
        expect(resolver(archivo, ruta).startsWith(RAIZ), `importa «${ruta}», fuera de src/core`).toBe(true);
      }
    });
  }
});
