// Foto de un combate de verdad con las criaturas que digas: la primera, en tu lado; la segunda, salvaje
// enfrente. Para mirar un modelo nuevo desde los dos lados antes de darlo por bueno: el mono de fuego y
// los robots se veían justo de espaldas en tu lado y nadie lo vio hasta jugar (APRENDIDO, 2026-12-11).
//
//   npx vite --port 5179 &            (en six-seven-islands)
//   node herramientas/combate.mjs inicial-infernal-3 inicial-infernal [salida.png] [--url http://localhost:5179/]
//
// Pásala dos veces, con las criaturas cambiadas, para ver cada una en los dos lados.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = process.argv.slice(2);
const iUrl = args.indexOf('--url');
const url = iUrl >= 0 ? args.splice(iUrl, 2)[1] : 'http://localhost:5179/';
const [tuya, rival, salida = `combate-${tuya}-${rival}.png`] = args;
if (!tuya || !rival) {
  console.error('Uso: node herramientas/combate.mjs <tu criatura> <la rival> [salida.png] [--url …]');
  process.exit(1);
}

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } });
const errores = [];
pagina.on('pageerror', (e) => errores.push(e.message));
await pagina.goto(`${url}${url.includes('?') ? '&' : '?'}nueva`);
await pagina.waitForFunction(() => window.__JUEGO__, null, { timeout: 60000 });
await pagina.evaluate((anadir) => window.__JUEGO__.poner({ zona: 'combates', x: 6, y: 30, inicial: 'agua', anadir }), [{ especie: tuya, nivel: 40 }]);
await pagina.waitForTimeout(3000);
await pagina.keyboard.press('Enter');
await pagina.waitForTimeout(1500);
await pagina.evaluate((r) => window.__JUEGO__.salvaje(r, 30, {}), rival);
await pagina.waitForFunction(() => document.body.innerText.includes('Adelante'), null, { timeout: 60000, polling: 500 })
  .catch(() => errores.push('no empezó el combate'));
await pagina.waitForTimeout(3500);
await pagina.screenshot({ path: salida });
await navegador.close();
console.log(`${salida} · errores: ${errores.length ? errores.join(' | ') : 'ninguno'}`);
process.exit(errores.length ? 1 : 0);
