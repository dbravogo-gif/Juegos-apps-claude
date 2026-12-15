// La única pieza que habla con Firebase (ONLINE.md). Se carga aparte (import dinámico desde red.ts),
// así el juego arranca sin esperarla. Sesión anónima; lo de cada jugador, en `quien/<uid>` y `pos/<uid>`,
// y se borra solo al cerrar la pestaña o perder la conexión (onDisconnect).
//
// Con `?emulador` en la dirección se usa el emulador local de Firebase (pruebas-red/), no el de verdad.

import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth';
import {
  connectDatabaseEmulator,
  equalTo,
  getDatabase,
  goOffline,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  onDisconnect,
  onValue,
  orderByChild,
  query,
  ref,
  remove,
  set,
  type DatabaseReference,
} from 'firebase/database';
import { CONFIG_FIREBASE } from './config';
import type { Pos, Quien } from '../../core/presencia';

export interface Conexion {
  uid: string;
  publicarQuien(q: Quien): void;
  publicarPos(p: Pos): void;
  /** Escucha las posiciones de los que están en `lugar`; devuelve cómo dejar de escuchar. */
  escucharLugar(lugar: string, cambia: (uid: string, valor: unknown) => void, quita: (uid: string) => void): () => void;
  /** Escucha la lista entera de quién juega (cambia poco). `fallo`, si la base de datos no deja leer. */
  escucharQuien(cb: (todos: Record<string, unknown>) => void, fallo: (e: Error) => void): () => void;
  cerrar(): Promise<void>;
}

export async function conectar(emulador: boolean): Promise<Conexion> {
  const app = initializeApp(CONFIG_FIREBASE, `six-seven-${Date.now()}`);
  const auth = getAuth(app);
  const db = getDatabase(app);
  if (emulador) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectDatabaseEmulator(db, '127.0.0.1', 9000);
  }
  const { user } = await signInAnonymously(auth);
  const uid = user.uid;
  const refQuien = ref(db, `quien/${uid}`);
  const refPos = ref(db, `pos/${uid}`);
  let quien: Quien | null = null;
  let pos: Pos | null = null;
  const escribir = (r: DatabaseReference, v: unknown) => set(r, v).catch((e: unknown) => console.warn('red:', e));

  // Cada vez que se (re)conecta: lo que se borra al irse se vuelve a pedir, y se publica lo último.
  const quitarConectado = onValue(ref(db, '.info/connected'), (s) => {
    if (s.val() !== true) return;
    void onDisconnect(refQuien).remove();
    void onDisconnect(refPos).remove();
    if (quien) void escribir(refQuien, quien);
    if (pos) void escribir(refPos, pos);
  });

  return {
    uid,
    publicarQuien(q) {
      quien = q;
      void escribir(refQuien, q);
    },
    publicarPos(p) {
      pos = p;
      void escribir(refPos, p);
    },
    escucharLugar(lugar, cambia, quita) {
      const q = query(ref(db, 'pos'), orderByChild('l'), equalTo(lugar));
      const fuera = [
        onChildAdded(q, (s) => cambia(s.key!, s.val())),
        onChildChanged(q, (s) => cambia(s.key!, s.val())),
        onChildRemoved(q, (s) => quita(s.key!)),
      ];
      return () => fuera.forEach((f) => f());
    },
    escucharQuien(cb, fallo) {
      return onValue(ref(db, 'quien'), (s) => cb((s.val() as Record<string, unknown> | null) ?? {}), fallo);
    },
    async cerrar() {
      quitarConectado();
      await Promise.all([remove(refQuien), remove(refPos)]).catch(() => undefined);
      goOffline(db);
    },
  };
}
