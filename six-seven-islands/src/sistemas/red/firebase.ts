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
  update,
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
  /** Retos 1 contra 1 (O3; ONLINE.md, «Los datos»). */
  retos: Retos;
  cerrar(): Promise<void>;
}

/** Lo que pasa por `retos/` y `combates/` en un reto. Los valores que llegan se leen después, sin fiarse. */
export interface Retos {
  /** Quien reta: el combate (`p`), su equipo (`j`) y el aviso en `retos/<para>/<uid>`, de una vez. */
  retar(para: string, c: string, nombre: string, equipo: string, version: number): Promise<void>;
  /** Escucha los retos que te llegan; devuelve cómo dejar de escuchar. */
  escuchar(llega: (de: string, valor: unknown) => void, quita: (de: string) => void): () => void;
  /** Borra el aviso: el retado al aceptar o rechazar; quien reta, al cancelar. */
  borrarAviso(para: string, de: string): Promise<void>;
  /** El retado entra con su equipo. */
  unirse(c: string, nombre: string, equipo: string, version: number): Promise<void>;
  /** Escucha todo el combate (`p`, `j`, `t`, `f`). */
  escucharCombate(c: string, cambia: (valor: unknown) => void): () => void;
  /** La conexión real con la base, incluida una interrupción temporal del wifi. */
  conexion(cb: (conectado: boolean) => void): () => void;
  reanudar(c: string, vigente: () => boolean): Promise<void>;
  /** Tu jugada de ese paso (una vez). */
  jugar(c: string, paso: number, texto: string): Promise<void>;
  /** Cómo acabas tú: te rindes, te vas o se desincroniza. */
  acabar(c: string, como: 'rendido' | 'fuera' | 'desinc'): Promise<void>;
  /** Al acabar, quien sea borra el combate entero. */
  borrar(c: string): Promise<void>;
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
    retos: {
      async retar(para, c, nombre, equipo, version) {
        await set(ref(db, `combates/${c}/p`), { a: uid, b: para, m: 'reto' });
        await set(ref(db, `combates/${c}/j/${uid}`), { n: nombre, eq: equipo, v: version });
        // Si se cierra la pestaña, el otro lo sabe (gana él) y el aviso no se queda colgado.
        void onDisconnect(ref(db, `combates/${c}/f/${uid}`)).set('fuera');
        void onDisconnect(ref(db, `retos/${para}/${uid}`)).remove();
        await set(ref(db, `retos/${para}/${uid}`), { n: nombre, c, v: version });
      },
      escuchar(llega, quita) {
        const r = ref(db, `retos/${uid}`);
        const aviso = (s: { key: string | null; val(): unknown }) => llega(s.key!, s.val());
        const fuera = [onChildAdded(r, aviso), onChildChanged(r, aviso), onChildRemoved(r, (s) => quita(s.key!))];
        return () => fuera.forEach((f) => f());
      },
      async borrarAviso(para, de) {
        await remove(ref(db, `retos/${para}/${de}`));
      },
      async unirse(c, nombre, equipo, version) {
        void onDisconnect(ref(db, `combates/${c}/f/${uid}`)).set('fuera');
        await set(ref(db, `combates/${c}/j/${uid}`), { n: nombre, eq: equipo, v: version });
      },
      escucharCombate(c, cambia) {
        return onValue(ref(db, `combates/${c}`), (s) => cambia(s.val()), () => cambia(null));
      },
      conexion(cb) {
        return onValue(ref(db, '.info/connected'), (s) => cb(s.val() === true));
      },
      async reanudar(c, vigente) {
        const fin = ref(db, `combates/${c}/f/${uid}`);
        // onDisconnect se consume en cada corte. Hay que armarlo antes de retirar «fuera».
        await onDisconnect(fin).set('fuera');
        if (vigente()) await remove(fin);
      },
      async jugar(c, paso, texto) {
        await set(ref(db, `combates/${c}/t/${paso}/${uid}`), texto);
      },
      async acabar(c, como) {
        await update(ref(db, `combates/${c}/f`), { [uid]: como });
      },
      async borrar(c) {
        await onDisconnect(ref(db, `combates/${c}/f/${uid}`)).cancel();
        await remove(ref(db, `combates/${c}`));
      },
    },
    async cerrar() {
      quitarConectado();
      await Promise.all([remove(refQuien), remove(refPos)]).catch(() => undefined);
      goOffline(db);
    },
  };
}
