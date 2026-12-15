// Dos jugadores de verdad (dos navegadores) contra el emulador de Firebase: se conectan, cada uno ve al
// otro en su isla y en su casilla, y al cerrar uno el otro deja de verlo. Con una foto de lo que ve el
// primero. Necesita, abiertos: `npm run emulador` (aquí) y `npx vite --port 5179` (en el juego).
// Uso: node dos-navegadores.mjs [salida.png]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

// Playwright, el que ya hay instalado en la máquina (no se añade como dependencia).
const { chromium } = createRequire(import.meta.url)('playwright');

const JUEGO = 'http://localhost:5179/';
const salida = process.argv[2] ?? 'dos-navegadores.png';

// Las reglas, al emulador (el de la base de datos de `databaseURL`).
const reglas = readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8');
const r = await fetch('http://127.0.0.1:9000/.settings/rules.json?ns=six-seven-islands-default-rtdb', {
  method: 'PUT',
  headers: { Authorization: 'Bearer owner' },
  body: reglas,
});
if (!r.ok) throw new Error(`No se cargaron las reglas: ${r.status} ${await r.text()}`);

const navegador = await chromium.launch();
async function jugador(nombre, x) {
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log(`[${nombre}] error:`, e.message));
  await p.goto(`${JUEGO}?nueva&emulador`);
  await p.waitForFunction(() => window.__JUEGO__, null, { timeout: 90000 });
  await p.evaluate(([n, x]) => {
    window.__JUEGO__.poner({ zona: 'combates', x, y: 30 });
  }, [nombre, x]);
  return { ctx, p };
}
const esperar = (p, f, arg, ms = 30000) => p.waitForFunction(f, arg, { timeout: ms, polling: 250 });

const a = await jugador('Ana', 6);
const b = await jugador('Bea', 7);
await esperar(a.p, () => window.__JUEGO__.enLinea()?.estado === 'conectado');
await esperar(b.p, () => window.__JUEGO__.enLinea()?.estado === 'conectado');
console.log('los dos, conectados');
await esperar(a.p, () => window.__JUEGO__.enLinea().vistos.length === 1);
await esperar(b.p, () => window.__JUEGO__.enLinea().vistos.length === 1);
console.log('cada uno ve al otro');
console.log('lista de Ana:', JSON.stringify(await a.p.evaluate(() => window.__JUEGO__.enLinea().lista)));
await a.p.waitForTimeout(1500);
await a.p.screenshot({ path: salida });
console.log('foto:', salida);

await b.ctx.close();
await esperar(a.p, () => window.__JUEGO__.enLinea().vistos.length === 0);
console.log('al cerrar Bea, Ana deja de verla');
await navegador.close();
