// Un reto 1 contra 1 de verdad (ONLINE.md, O3): dos navegadores contra el emulador de Firebase. Ana reta, a Bea
// le sale la pregunta y acepta, y juegan con el teclado (siempre el primer ataque) hasta que uno gana. Los dos
// llevan la misma inicial (el mismo uid: prueba que no chocan). Comprueba que acaban igual, que solo el que gana
// suma una victoria y que el combate se borra. Con fotos del combate en los dos lados.
// Necesita, abiertos: `npm run emulador` (aquí) y `npx vite --port 5179` (en el juego).
// Uso: node reto-en-linea.mjs [carpeta-de-fotos]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');

const JUEGO = 'http://localhost:5179/';
const fotos = process.argv[2] ?? '.';
const BD = 'http://127.0.0.1:9000';
const NS = 'ns=six-seven-islands-default-rtdb';

const reglas = readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8');
const r = await fetch(`${BD}/.settings/rules.json?${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: reglas });
if (!r.ok) throw new Error(`No se cargaron las reglas: ${r.status} ${await r.text()}`);

const cuantos = async () => {
  const c = await (await fetch(`${BD}/combates.json?${NS}`, { headers: { Authorization: 'Bearer owner' } })).json();
  return c === null ? 0 : Object.keys(c).length;
};
const antes = await cuantos();
const navegador = await chromium.launch();
async function jugador(nombre, x, especie) {
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => console.log(`[${nombre}] error:`, e.message));
  p.on('console', (m) => m.type() === 'warning' && /reto/.test(m.text()) && console.log(`[${nombre}]`, m.text()));
  await p.addInitScript(() => performance.setResourceTimingBufferSize(8000));
  await p.goto(`${JUEGO}?nueva&emulador`);
  await p.waitForFunction(() => window.__JUEGO__, null, { timeout: 90000 });
  // La misma inicial en los dos y una más distinta delante; la de Bea, casi sin vida (el reto cura a todas).
  await p.evaluate(([x, especie]) => {
    window.__JUEGO__.poner({ inicial: 'agua', condiciones: ['anciano'], anadir: [{ especie, nivel: 20 }], vida: especie === 'c001-1' ? 1 : undefined, zona: 'combates', x, y: 30 });
  }, [x, especie]);
  return { nombre, ctx, p };
}
const esperar = (p, f, arg, ms = 30000) => p.waitForFunction(f, arg, { timeout: ms, polling: 250 });
const texto = (p) => p.evaluate(() => document.querySelector('.combate-texto')?.textContent ?? '');
const menuVisible = (p) => p.evaluate(() => { const m = document.querySelector('.combate-menu'); return Boolean(m && !m.hidden && m.children.length); });
const modo = (p) => p.evaluate(() => window.__JUEGO__.estado().modo);

const a = await jugador('Ana', 6, 'c004-1');
const b = await jugador('Bea', 7, 'c001-1');
await esperar(a.p, () => window.__JUEGO__.enLinea()?.estado === 'conectado');
await esperar(b.p, () => window.__JUEGO__.enLinea()?.estado === 'conectado');
await esperar(a.p, () => window.__JUEGO__.enLinea().lista.length === 2);
console.log('conectados:', JSON.stringify(await a.p.evaluate(() => window.__JUEGO__.enLinea().lista.map((q) => [q.nombre, q.victorias]))));

// Ana reta y lee el aviso; a Bea le sale la pregunta.
await a.p.evaluate(() => window.__JUEGO__.retar());
await esperar(a.p, () => window.__JUEGO__.enLinea().reto?.esperando === true);
console.log('Ana ha retado:', JSON.stringify(await a.p.evaluate(() => window.__JUEGO__.enLinea().reto)));
const dialogo = (p) => p.evaluate(() => (document.querySelector('.dialogo:not([hidden]), .dialogo-caja:not([hidden])')?.textContent ?? '').trim());
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'dialogo');
console.log('aviso de Ana:', await dialogo(a.p));
for (let i = 0; i < 3 && (await modo(a.p)) === 'dialogo'; i++) { await a.p.keyboard.press('Enter'); await a.p.waitForTimeout(300); }
await esperar(b.p, () => window.__JUEGO__.estado().modo === 'dialogo');
console.log('a Bea le sale:', await dialogo(b.p));
await b.p.screenshot({ path: `${fotos}/reto-pregunta.png` });
// Completar la línea, pasar a la pregunta, completarla, elegir «Sí» y aceptar.
// La pregunta empieza en «No»: Enter hasta que sale (entera), ← elige «Sí» y Enter acepta.
const verDialogo = (p) => p.evaluate(() => [!document.querySelector('.dialogo-opciones')?.hidden, document.querySelector('.dialogo-opciones .elegida')?.textContent].join(' | '));
for (let i = 0; i < 4 && !(await verDialogo(b.p)).startsWith('true'); i++) { await b.p.keyboard.press('Enter'); await b.p.waitForTimeout(400); }
await b.p.waitForTimeout(1500);
await b.p.keyboard.press('ArrowLeft');
await b.p.waitForTimeout(300);
console.log('Bea elige:', await verDialogo(b.p));
await b.p.keyboard.press('Enter');
await b.p.waitForTimeout(2000);
console.log('Bea tras contestar:', await modo(b.p), JSON.stringify(await b.p.evaluate(() => window.__JUEGO__.enLinea().reto)), '| Ana:', await modo(a.p), JSON.stringify(await a.p.evaluate(() => window.__JUEGO__.enLinea().reto)));

await esperar(a.p, () => window.__JUEGO__.estado().modo === 'combate', null, 30000);
await esperar(b.p, () => window.__JUEGO__.estado().modo === 'combate', null, 30000);
console.log('empieza el combate en los dos');

// Dos cortes en el mismo reto. El primero con una jugada pendiente y el segundo tras recuperar el canal.
await esperar(a.p, () => !document.querySelector('.combate-menu')?.hidden, null, 60000);
const conexion = async (conectar) => a.p.evaluate(async (conectar) => {
  const recurso = (nombre) => performance.getEntriesByType('resource').find((e) => e.name.includes('/' + nombre + '.js?')).name;
  const { getApps } = await import(recurso('firebase_app'));
  const { getDatabase, ref, goOnline, goOffline } = await import(recurso('firebase_database'));
  const base = getDatabase(getApps().find((app) => app.name.startsWith('six-seven-')));
  if (!ref(base).toString().includes('127.0.0.1:9000')) throw new Error('Solo se prueba en el emulador');
  (conectar ? goOnline : goOffline)(base);
}, conectar);
for (let corte = 1; corte <= 2; corte++) {
  await conexion(false);
  await esperar(a.p, () => /Reconectando/.test(document.body.innerText), null, 10000);
  await esperar(b.p, () => /Rival sin conexión|Esperando a que vuelva/.test(document.body.innerText), null, 10000);
  if (corte === 1) {
    await a.p.keyboard.press('Enter', {delay: 150});
    await a.p.waitForTimeout(500);
    await a.p.keyboard.press('Enter', {delay: 150});
    await esperar(a.p, () => document.querySelector('.combate-texto')?.textContent.includes('Reconectando'), null, 6000);
  }
  await conexion(true);
  await esperar(a.p, () => !/Reconectando/.test(document.body.innerText), null, 10000);
  await esperar(b.p, () => !/Rival sin conexión|Esperando a que vuelva/.test(document.body.innerText), null, 10000);
  if ((await modo(a.p)) !== 'combate' || (await modo(b.p)) !== 'combate') throw new Error('Se interrumpió el reto');
  console.log('Corte', corte, 'superado en los dos navegadores');
}

// Cada uno, cuando le sale el menú: Luchar y el primer ataque (o la primera que pueda salir).
let fotoHecha = false;
const inicio = Date.now();
const fin = { Ana: null, Bea: null };
const textos = { Ana: new Set(), Bea: new Set() };
while (Date.now() - inicio < 240000 && (!fin.Ana || !fin.Bea)) {
  for (const j of [a, b]) {
    if (fin[j.nombre]) continue;
    const t = await texto(j.p);
    textos[j.nombre].add(t);
    if (/ganado el reto|gana el reto|Ganas el reto|queda en nada/.test(t)) fin[j.nombre] = t;
    if ((await modo(j.p)) !== 'combate' && textos[j.nombre].size > 3) fin[j.nombre] ??= '(fuera del combate)';
    if (await menuVisible(j.p)) {
      if (!fotoHecha && j === b) {
        await a.p.screenshot({ path: `${fotos}/reto-ana.png` });
        await b.p.screenshot({ path: `${fotos}/reto-bea.png` });
        fotoHecha = true;
      }
      await j.p.keyboard.press('Enter');
      await j.p.waitForTimeout(150);
      if (await menuVisible(j.p)) await j.p.keyboard.press('Enter');
    }
  }
  await a.p.waitForTimeout(400);
}
console.log('final de Ana:', fin.Ana);
console.log('final de Bea:', fin.Bea);
const esperando = [...textos.Ana, ...textos.Bea].some((t) => /Esperando a/.test(t));
console.log('se ha visto «Esperando a…»:', esperando);
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'explorar', null, 30000);
await esperar(b.p, () => window.__JUEGO__.estado().modo === 'explorar', null, 30000);

// Segundo reto, al revés: Bea reta (ahora es ella el lado 0), Ana acepta y se rinde en su primer menú.
const aceptar = async (j) => {
  await esperar(j.p, () => document.querySelector('.dialogo-texto')?.textContent?.includes('Te reto'), null, 30000);
  for (let i = 0; i < 4 && !(await verDialogo(j.p)).startsWith('true'); i++) { await j.p.keyboard.press('Enter'); await j.p.waitForTimeout(400); }
  await j.p.waitForTimeout(1500);
  await j.p.keyboard.press('ArrowLeft');
  await j.p.waitForTimeout(300);
  await j.p.keyboard.press('Enter');
};
const cerrarAvisos = async (j) => { for (let i = 0; i < 6 && (await modo(j.p)) === 'dialogo'; i++) { await j.p.keyboard.press('Enter'); await j.p.waitForTimeout(400); } };
await a.p.waitForTimeout(2000);
await b.p.evaluate(() => window.__JUEGO__.retar());
await esperar(b.p, () => window.__JUEGO__.estado().modo === 'dialogo');
await cerrarAvisos(b);
await aceptar(a);
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'combate', null, 30000);
await esperar(a.p, () => { const m = document.querySelector('.combate-menu'); return Boolean(m && !m.hidden && m.textContent.includes('Rendirse')); }, null, 60000);
await a.p.keyboard.press('Digit4');
await a.p.waitForTimeout(200);
if (await menuVisible(a.p)) await a.p.keyboard.press('Enter');
const tras = { Ana: new Set(), Bea: new Set() };
for (let i = 0; i < 60; i++) {
  for (const j of [a, b]) tras[j.nombre].add(await texto(j.p));
  if ([...tras.Bea].some((t) => /se rinde/.test(t)) && [...tras.Ana].some((t) => /Te rindes/.test(t))) break;
  await a.p.waitForTimeout(250);
}
console.log('rendición — Ana ve:', [...tras.Ana].filter((t) => /rind/.test(t)).join(' / '), '· Bea ve:', [...tras.Bea].filter((t) => /rind/.test(t)).join(' / '));
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'explorar', null, 30000);
await esperar(b.p, () => window.__JUEGO__.estado().modo === 'explorar', null, 30000);

// Tercero: Ana reta y Bea dice que no (la pregunta empieza en «No»). A Ana le llega el aviso y el combate se borra.
await a.p.waitForTimeout(2000);
await a.p.evaluate(() => window.__JUEGO__.retar());
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'dialogo');
await cerrarAvisos(a);
await esperar(b.p, () => document.querySelector('.dialogo-texto')?.textContent?.includes('Te reto'), null, 30000);
for (let i = 0; i < 6 && (await modo(b.p)) === 'dialogo'; i++) { await b.p.keyboard.press('Enter'); await b.p.waitForTimeout(500); }
await esperar(a.p, () => document.querySelector('.dialogo-texto')?.textContent?.includes('no acepta'), null, 30000);
console.log('a Ana le llega:', await a.p.evaluate(() => document.querySelector('.dialogo-texto').textContent));

const victorias = async (j) => j.p.evaluate(() => Number(localStorage.getItem('six-seven-victorias') || 0));
console.log('victorias: Ana', await victorias(a), '· Bea', await victorias(b), '(deben sumar 2: una por reto ganado)');
await a.p.waitForTimeout(12000);
const despues = await cuantos();
console.log('combates en la base de datos: antes', antes, '· después', despues);
const va = await victorias(a);
const vb = await victorias(b);
const lista = await esperar(a.p, ([va, vb]) => window.__JUEGO__.enLinea().lista.map((q) => q.victorias).sort().join() === [va, vb].sort().join(), [va, vb], 15000).then(() => a.p.evaluate(() => window.__JUEGO__.enLinea().lista.map((q) => [q.nombre, q.victorias]))).catch(() => 'nadie con victorias en la lista');
console.log('lista tras el reto:', JSON.stringify(lista));
// El menú «En línea» de Ana, con «Retar a…» y las victorias de cada uno.
await cerrarAvisos(a);
await a.p.waitForTimeout(500);
await a.p.keyboard.press('Escape');
await esperar(a.p, () => window.__JUEGO__.estado().modo === 'menu', null, 10000);
for (let i = 0; i < 12 && !(await a.p.evaluate(() => document.querySelector('.menu-lista .elegido')?.textContent ?? '')).startsWith('En línea'); i++) { await a.p.keyboard.press('ArrowDown'); await a.p.waitForTimeout(150); }
await a.p.keyboard.press('Enter');
await a.p.waitForTimeout(800);
await a.p.screenshot({ path: `${fotos}/reto-menu.png` });
console.log('menú «En línea»:', await a.p.evaluate(() => [...document.querySelectorAll('.menu-lista > *')].map((x) => x.textContent.trim()).join(' / ')));
await navegador.close();
const ok = fin.Ana && fin.Bea && !/queda en nada/.test(fin.Ana + fin.Bea) && despues <= antes && va + vb === 2 && Array.isArray(lista);
process.exit(ok ? 0 : 1);
