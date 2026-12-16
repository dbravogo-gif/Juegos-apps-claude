// Las reglas de la base de datos (../database.rules.json) contra el emulador de Firebase.
// Se lanzan con `npm test` dentro de esta carpeta (necesita Java; firebase-tools baja el emulador).
// Lo que vigilan: cada uno solo escribe lo suyo, con la forma que espera el juego
// (src/core/presencia.ts y src/core/reto.ts), y sin sesión no se lee nada.
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { equalTo, get, orderByChild, query, ref, remove, set, update } from 'firebase/database';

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
  await assertSucceeds(set(ref(db, 'quien/ana'), { ...QUIEN, g: 3 }));
  await assertFails(set(ref(db, 'quien/ana'), { ...QUIEN, g: -1 }));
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

// O3: los retos. Ana reta a Bea; Cris mira desde fuera.
const C = 'reto-0123abcd';
const RETO = { n: 'Ana', c: C, v: 12345 };
const EQ = JSON.stringify([{ especie: 'x' }]);

test('un reto: lo escribe quien reta, lo lee el retado, y este solo puede borrarlo', async () => {
  await assertSucceeds(set(ref(de('ana'), 'retos/bea/ana'), RETO));
  await assertFails(set(ref(de('ana'), 'retos/bea/cris'), RETO));
  await assertSucceeds(get(ref(de('bea'), 'retos/bea')));
  await assertSucceeds(get(ref(de('ana'), 'retos/bea/ana')));
  await assertFails(get(ref(de('cris'), 'retos/bea')));
  await assertFails(get(ref(de('ana'), 'retos/bea')));
  await assertFails(set(ref(de('bea'), 'retos/bea/ana'), { ...RETO, n: 'Bea' }));
  await assertFails(set(ref(de('ana'), 'retos/bea/ana'), { ...RETO, c: 'corto' }));
  await assertFails(set(ref(de('ana'), 'retos/bea/ana'), { ...RETO, extra: 1 }));
  await assertFails(set(ref(de('ana'), 'retos/bea/ana'), { n: 'Ana', c: C }));
  await assertSucceeds(remove(ref(de('bea'), 'retos/bea/ana')));
});

test('un combate: solo escriben los dos que juegan, cada uno lo suyo y una sola vez', async () => {
  const ana = de('ana');
  const bea = de('bea');
  const cris = de('cris');
  await assertFails(update(ref(cris), { [`combates/${C}/p`]: { a: 'bea', b: 'ana', m: 'reto' } }));
  await assertFails(update(ref(ana), { [`combates/corto/p`]: { a: 'ana', b: 'bea', m: 'reto' } }));
  await assertFails(update(ref(ana), { [`combates/${C}/p`]: { a: 'ana', b: 'ana', m: 'reto' } }));
  await assertFails(update(ref(ana), { [`combates/${C}/p`]: { a: 'ana', b: 'bea', m: 'pelea' } }));
  await assertSucceeds(update(ref(ana), { [`combates/${C}/p`]: { a: 'ana', b: 'bea', m: 'reto' }, [`combates/${C}/j/ana`]: { n: 'Ana', eq: EQ, v: 12345 } }));
  await assertFails(set(ref(ana, `combates/${C}/p`), { a: 'ana', b: 'cris', m: 'reto' }));
  await assertFails(set(ref(cris, `combates/${C}/j/cris`), { n: 'Cris', eq: EQ, v: 12345 }));
  await assertFails(set(ref(bea, `combates/${C}/j/ana`), { n: 'Ana', eq: EQ, v: 12345 }));
  await assertFails(set(ref(bea, `combates/${C}/j/bea`), { n: 'Bea', eq: 'x'.repeat(8001), v: 12345 }));
  await assertSucceeds(set(ref(bea, `combates/${C}/j/bea`), { n: 'Bea', eq: EQ, v: 12345 }));
  await assertSucceeds(set(ref(ana, `combates/${C}/t/0/ana`), '{"turno":0}'));
  await assertFails(set(ref(ana, `combates/${C}/t/0/ana`), '{"turno":1}'));
  await assertFails(set(ref(ana, `combates/${C}/t/0/bea`), '{"turno":0}'));
  await assertFails(set(ref(ana, `combates/${C}/t/uno/ana`), '{"turno":0}'));
  await assertFails(set(ref(cris, `combates/${C}/t/0/cris`), '{"turno":0}'));
  await assertSucceeds(set(ref(bea, `combates/${C}/t/0/bea`), '{"turno":0}'));
  await assertSucceeds(set(ref(bea, `combates/${C}/f/bea`), 'rendido'));
  await assertFails(set(ref(bea, `combates/${C}/f/bea`), 'gano'));
  await assertFails(set(ref(ana, `combates/${C}/f/bea`), 'rendido'));
  await assertFails(set(ref(ana, `combates/${C}/otra`), 1));
  await assertSucceeds(get(ref(cris, `combates/${C}`)));
  await assertFails(get(ref(nadie(), `combates/${C}`)));
  await assertFails(remove(ref(cris, `combates/${C}`)));
  await assertSucceeds(remove(ref(bea, `combates/${C}`)));
  // Borrado el combate, nadie escribe en él (ni el «fuera» que deja la desconexión).
  await assertFails(set(ref(ana, `combates/${C}/f/ana`), 'fuera'));
});
