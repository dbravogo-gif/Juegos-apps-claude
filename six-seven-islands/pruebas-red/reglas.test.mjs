// Las reglas de la base de datos (../database.rules.json) contra el emulador de Firebase.
// Se lanzan con `npm test` dentro de esta carpeta (necesita Java; firebase-tools baja el emulador).
// Lo que vigilan: cada uno solo escribe lo suyo, con la forma que espera el juego
// (src/core/presencia.ts), y sin sesión no se lee nada.
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { equalTo, get, orderByChild, query, ref, remove, set } from 'firebase/database';

let env;
const QUIEN = { n: 'Ana', p: 'dani', l: 'isla:1', d: 'Lanzarote · Arrecife', v: 1 };
const POS = { l: 'isla:1', z: 'arrecife', x: 10, y: 12, m: 'n' };

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-six-seven',
    database: { rules: readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8'), host: '127.0.0.1', port: 9000 },
  });
});
after(async () => {
  await env?.cleanup();
});
beforeEach(async () => {
  await env.clearDatabase();
});

const de = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).database();
const nadie = () => env.unauthenticatedContext().database();

test('cada uno escribe y borra lo suyo', async () => {
  const db = de('ana');
  await assertSucceeds(set(ref(db, 'quien/ana'), QUIEN));
  await assertSucceeds(set(ref(db, 'pos/ana'), POS));
  await assertSucceeds(remove(ref(db, 'pos/ana')));
  await assertSucceeds(remove(ref(db, 'quien/ana')));
});

test('nadie escribe lo de otro, ni sin sesión', async () => {
  await assertFails(set(ref(de('ana'), 'quien/bea'), QUIEN));
  await assertFails(set(ref(de('ana'), 'pos/bea'), POS));
  await assertFails(set(ref(nadie(), 'quien/ana'), QUIEN));
  await assertFails(set(ref(de('ana'), 'otra-cosa/ana'), { a: 1 }));
});

test('solo con la forma del juego', async () => {
  const db = de('ana');
  await assertFails(set(ref(db, 'quien/ana'), { ...QUIEN, n: 'x'.repeat(17) }));
  await assertFails(set(ref(db, 'quien/ana'), { ...QUIEN, n: '' }));
  await assertFails(set(ref(db, 'quien/ana'), { ...QUIEN, extra: 'no' }));
  await assertFails(set(ref(db, 'quien/ana'), { n: 'Ana' }));
  await assertFails(set(ref(db, 'pos/ana'), { ...POS, m: 'arriba' }));
  await assertFails(set(ref(db, 'pos/ana'), { ...POS, x: 999999 }));
  await assertFails(set(ref(db, 'pos/ana'), { ...POS, y: 'doce' }));
});

test('con sesión se lee la lista y las casillas de un sitio; sin sesión, nada', async () => {
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.database();
    await set(ref(db, 'quien/ana'), QUIEN);
    await set(ref(db, 'pos/ana'), POS);
    await set(ref(db, 'pos/bea'), { ...POS, l: 'isla:2' });
  });
  const db = de('cris');
  await assertSucceeds(get(ref(db, 'quien')));
  const aqui = await assertSucceeds(get(query(ref(db, 'pos'), orderByChild('l'), equalTo('isla:1'))));
  if (Object.keys(aqui.val() ?? {}).join() !== 'ana') throw new Error(`esperaba solo a ana: ${JSON.stringify(aqui.val())}`);
  await assertFails(get(ref(nadie(), 'quien')));
  await assertFails(get(ref(nadie(), 'pos')));
  await assertFails(get(ref(db, '/')));
});
