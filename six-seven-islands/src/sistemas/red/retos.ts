// Los retos 1 contra 1 en línea (ONLINE.md, O3): retar a quien juega, el aviso al retado (aceptar o no) y el
// canal por el que el combate manda y recibe las jugadas. Lo de Firebase va en firebase.ts; aquí, el orden de las
// cosas. Todo lo que llega del otro se lee sin fiarse (core/reto.ts).
//
// Quien reta escribe el combate (`p`), su equipo (`j`) y el aviso. El retado lo ve, contesta y, si acepta, escribe
// su equipo: con los dos equipos, empieza el combate en los dos navegadores (evento «reto:empezar»).

import type { Dialogo } from '../../core/guion';
import { nombreLimpio } from '../../core/presencia';
import { huella, leerEquipo, leerJugada, versionDatos, type Jugada } from '../../core/reto';
import type { Criatura } from '../../core/modelo';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../../data/combate-prueba';
import type { Ctx } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Retos } from './firebase';

// Una pestaña antigua daría la victoria al primer corte, sin esperar la reconexión.
export const VERSION_RETO = huella({ protocolo: 2, datos: versionDatos(DATOS) });
const MARGEN_CORTE_MS = 20_000;
const ID_COMBATE = /^[A-Za-z0-9_-]{8,40}$/;
const CLAVE_VICTORIAS = 'six-seven-victorias';
/** El id del diálogo con el que se pregunta al retado. */
export const DIALOGO_RETO = 'reto-en-linea';
/** Segundos que espera quien reta a que le contesten. */
const ESPERA_RESPUESTA = 90;

/** Las victorias en retos, en este navegador (se enseñan a los demás en «En línea»). */
export function leerVictorias(): number {
  try {
    return Math.max(0, Math.floor(Number(localStorage.getItem(CLAVE_VICTORIAS)) || 0));
  } catch {
    return 0;
  }
}

function sumarVictoria(): void {
  try {
    localStorage.setItem(CLAVE_VICTORIAS, String(leerVictorias() + 1));
  } catch {
    // Sin almacenamiento, la victoria no se recuerda.
  }
}

/** Un id de combate al azar (la base de datos lo exige así). No es la semilla de nada que haya que repetir. */
function idCombate(): string {
  const b = new Uint8Array(15);
  crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_');
}

/** Cómo acaba el rival: se rinde, se va, se desincroniza o el combate ya no está (lo cerró él). */
export type ComoAcaba = 'sin-red' | 'rendido' | 'fuera' | 'desinc' | 'cerrado';

/** Lo que el combate necesita de la red durante un reto. */
export interface CanalReto {
  /** Manda tu jugada de este paso. */
  enviar(paso: number, j: Jugada): Promise<void>;
  /** Indica si falta nuestra conexión o la del rival. */
  corte(): 'propio' | 'rival' | null;
  /** Lo que llega del rival: su jugada de cada paso y, si acaba él (se rinde, se va o se desincroniza), cómo. */
  escuchar(jugada: (paso: number, j: Jugada) => void, acaba: (como: ComoAcaba) => void): void;
  rendirse(): void;
  desincronizado(): void;
  /** El combate se ha acabado de ver: cuenta la victoria y borra el combate. */
  cerrar(gane: boolean, victoriaConfirmada?: boolean): void;
}

interface Aviso {
  nombre: string;
  c: string;
  v: number;
}

function leerAviso(x: unknown): Aviso | null {
  if (!x || typeof x !== 'object') return null;
  const a = x as Record<string, unknown>;
  const nombre = typeof a.n === 'string' ? nombreLimpio(a.n) : '';
  if (!nombre || typeof a.c !== 'string' || !ID_COMBATE.test(a.c) || typeof a.v !== 'number') return null;
  return { nombre, c: a.c, v: a.v };
}

interface EnMarcha {
  c: string;
  rol: 'a' | 'b';
  rival: string;
  nombreRival: string;
  fase: 'esperando' | 'jugando';
  dejar: () => void;
  /** Las jugadas del rival ya entregadas al combate, por paso. */
  entregadas: Set<number>;
  alJugada: ((paso: number, j: Jugada) => void) | null;
  alAcaba: ((como: ComoAcaba) => void) | null;
  /** Lo que llegó antes de que el combate escuchara. */
  guardadas: Map<number, Jugada>;
  acabo: ComoAcaba | null;
  /** Ya se avisó al combate de que el rival acabó. */
  acaboAvisado: boolean;
  cortePropio: number | null;
  corteRival: number | null;
  intento: number;
  dejarConexion: () => void;
  /** Cuándo se mandó el reto (ms), para dejarlo si no contestan. */
  desde: number;
  /** Los dos equipos ya están: el combate empieza en cuanto estés libre (no en mitad de otro o de una charla). */
  listo: { lado: 0 | 1; equipos: [Criatura[], Criatura[]] } | null;
}

export class GestorRetos {
  /** Los retos que te han llegado y aún no has contestado, por quién reta. */
  private entrantes = new Map<string, Aviso>();
  private preguntando: { de: string; aviso: Aviso; aceptado: boolean } | null = null;
  actual: EnMarcha | null = null;
  private dejar: (() => void)[] = [];
  /** Avisos de una línea que esperan a que estés libre para leerlos. */
  private avisos: string[] = [];

  constructor(
    private readonly retos: Retos,
    private readonly uid: string,
    private readonly ctx: Ctx,
    private readonly partida: Partida,
    /** Lo que se manda como equipo: el tuyo, en JSON. */
    private readonly equipo: () => string,
  ) {
    this.dejar.push(
      retos.escuchar(
        (de, v) => this.llega(de, v),
        (de) => this.entrantes.delete(de),
      ),
      ctx.eventos.on('reto:aceptar', ({ c }) => {
        if (this.preguntando?.aviso.c === c) this.preguntando.aceptado = true;
      }),
      ctx.eventos.on('dialogo:cerrar', ({ guionId }) => {
        if (guionId === DIALOGO_RETO) void this.contestar();
      }),
    );
  }

  /** Con quién tienes un reto (esperando o jugando), para el menú. */
  get conQuien(): { uid: string; nombre: string; esperando: boolean } | null {
    return this.actual ? { uid: this.actual.rival, nombre: this.actual.nombreRival, esperando: this.actual.fase === 'esperando' } : null;
  }

  /** Cada fotograma: si hay un reto sin contestar y estás libre, se pregunta. */
  actualizar(): void {
    const a = this.actual;
    if (a?.rol === 'a' && a.fase === 'esperando' && performance.now() - a.desde > ESPERA_RESPUESTA * 1000) {
      void this.cancelar();
      this.avisar(`${a.nombreRival} no contesta al reto. Prueba más tarde.`);
      return;
    }
    if (a && !a.acabo) {
      const ahora = performance.now();
      if (a.cortePropio !== null && ahora - a.cortePropio >= MARGEN_CORTE_MS) this.fin(a, 'sin-red');
      else if (a.cortePropio === null && a.corteRival !== null && ahora - a.corteRival >= MARGEN_CORTE_MS) this.fin(a, 'fuera');
    }
    if (a?.listo && this.partida.libre()) {
      const { lado, equipos } = a.listo;
      a.listo = null;
      this.ctx.eventos.emit('reto:empezar', { lado, equipos, semilla: a.c, nombreRival: a.nombreRival, canal: this.canal(a) });
      return;
    }
    if (this.avisos.length) {
      if (this.partida.hablarDeFuera({ lineas: [{ quien: 'En línea', texto: this.avisos[0]! }] }, 'aviso-red')) this.avisos.shift();
      return;
    }
    if (this.preguntando || this.actual) return;
    for (const [de, aviso] of this.entrantes) {
      const d: Dialogo = {
        lineas: [{ quien: aviso.nombre, texto: '¡Te reto a un combate 1 contra 1! Todas al nivel 50, sin objetos y 30 segundos por turno.' }],
        pregunta: { quien: aviso.nombre, texto: '¿Aceptas el reto?' },
        efecto: { reto: aviso.c },
      };
      if (this.partida.hablarDeFuera(d, DIALOGO_RETO)) this.preguntando = { de, aviso, aceptado: false };
      return;
    }
  }

  /** Retar a otro que juega. */
  async retar(para: string, nombre: string): Promise<void> {
    if (this.actual || para === this.uid) return;
    const c = idCombate();
    const actual = this.empezarAEscuchar(c, 'a', para, nombreLimpio(nombre) || 'Tu rival');
    try {
      await this.retos.retar(para, c, this.partida.nombre, this.equipo(), VERSION_RETO);
      if (this.actual !== actual) return;
      this.avisar(`Has retado a ${nombreLimpio(nombre) || 'tu rival'}. Si acepta, el combate empieza solo.`);
    } catch (e) {
      if (this.actual !== actual) return;
      console.warn('reto:', e);
      this.soltar();
      this.avisar('No se ha podido mandar el reto. Prueba otra vez en un momento.');
    }
  }

  /** Quien reta se echa atrás antes de que acepten. */
  async cancelar(): Promise<void> {
    const a = this.actual;
    if (!a || a.rol !== 'a' || a.fase !== 'esperando') return;
    this.soltar();
    await this.retos.borrarAviso(a.rival, this.uid).catch(() => undefined);
    await this.retos.borrar(a.c).catch(() => undefined);
  }

  private avisar(texto: string): void {
    if (this.avisos.length < 4) this.avisos.push(texto);
  }

  dispose(): void {
    for (const f of this.dejar) f();
    this.soltar();
  }

  private llega(de: string, v: unknown): void {
    const aviso = leerAviso(v);
    if (!aviso || de === this.uid) return;
    if (aviso.v !== VERSION_RETO) {
      this.entrantes.delete(de);
      void this.rechazar(de, aviso);
      this.avisar(`${aviso.nombre} te ha retado, pero jugáis versiones distintas del juego. Recargad la página los dos.`);
      return;
    }
    this.entrantes.set(de, aviso);
  }

  private async contestar(): Promise<void> {
    const p = this.preguntando;
    this.preguntando = null;
    if (!p) return;
    // Si lo canceló o lo sustituyó con el diálogo abierto, no aceptar ni borrar otro reto.
    if (this.entrantes.get(p.de)?.c !== p.aviso.c) {
      this.avisar(`El reto de ${p.aviso.nombre} ya no está.`);
      return;
    }
    this.entrantes.delete(p.de);
    if (!p.aceptado || this.actual) return void this.rechazar(p.de, p.aviso);
    const actual = this.empezarAEscuchar(p.aviso.c, 'b', p.de, p.aviso.nombre);
    try {
      await this.retos.borrarAviso(this.uid, p.de);
      if (this.actual !== actual) return;
      await this.retos.unirse(p.aviso.c, this.partida.nombre, this.equipo(), VERSION_RETO);
    } catch (e) {
      if (this.actual !== actual) return;
      console.warn('reto:', e);
      this.soltar();
      this.avisar(`El reto de ${p.aviso.nombre} ya no está.`);
    }
  }

  private async rechazar(de: string, aviso: Aviso): Promise<void> {
    await this.retos.borrarAviso(this.uid, de).catch(() => undefined);
    await this.retos.acabar(aviso.c, 'fuera').catch(() => undefined);
  }

  private empezarAEscuchar(c: string, rol: 'a' | 'b', rival: string, nombreRival: string): EnMarcha {
    const a: EnMarcha = {
      c,
      rol,
      rival,
      nombreRival,
      fase: 'esperando',
      dejar: () => undefined,
      entregadas: new Set(),
      alJugada: null,
      alAcaba: null,
      guardadas: new Map(),
      acabo: null,
      acaboAvisado: false,
      cortePropio: null,
      corteRival: null,
      intento: 0,
      dejarConexion: () => undefined,
      listo: null,
      desde: performance.now(),
    };
    this.actual = a;
    a.dejar = this.retos.escucharCombate(c, (v) => this.cambia(a, v));
    return a;
  }

  private soltar(): void {
    this.actual?.dejarConexion();
    this.actual?.dejar();
    this.actual = null;
  }

  private fin(a: EnMarcha, como: ComoAcaba): void {
    if (this.actual !== a || a.acabo) return;
    a.acabo = como;
    if (a.alAcaba) {
      a.acaboAvisado = true;
      a.alAcaba(como);
    }
  }

  private conexion(a: EnMarcha, conectado: boolean): void {
    if (this.actual !== a || a.acabo) return;
    const intento = ++a.intento;
    if (!conectado) {
      a.cortePropio ??= performance.now();
      return;
    }
    if (a.cortePropio === null) return;
    if (performance.now() - a.cortePropio >= MARGEN_CORTE_MS) return this.fin(a, 'sin-red');
    const vigente = () => this.actual === a && !a.acabo && a.intento === intento;
    void this.retos.reanudar(a.c, vigente).then(() => {
      if (vigente()) a.cortePropio = null;
    }).catch(() => {
      if (vigente()) this.fin(a, 'sin-red');
    });
  }

  /** Cambia algo del combate en la base de datos. */
  private cambia(a: EnMarcha, v: unknown): void {
    if (this.actual !== a) return;
    const x = (v && typeof v === 'object' ? v : {}) as { p?: unknown; j?: Record<string, unknown>; t?: Record<string, Record<string, unknown>>; f?: Record<string, unknown> };
    const f = x.f?.[a.rival];
    let como: ComoAcaba | null = f === 'rendido' || f === 'fuera' || f === 'desinc' ? f : null;
    // Ya jugando, si el combate desaparece es que el otro lo dio por acabado.
    if (!como && v === null && a.fase === 'jugando') como = 'cerrado';
    if (a.fase === 'esperando') {
      // Antes de empezar: si el otro se va o dice que no, se acabó. Si el combate desaparece, igual.
      if (como || (a.rol === 'b' && !('p' in x))) {
        // Quien reta lo creó: lo borra él (si no, quedaría en la base de datos).
        if (a.rol === 'a') void this.retos.borrar(a.c).catch(() => undefined);
        this.soltar();
        this.avisar(a.rol === 'a' ? `${a.nombreRival} no acepta el reto ahora.` : `${a.nombreRival} ya no está.`);
        return;
      }
      const ja = x.j?.[a.rol === 'a' ? this.uid : a.rival] as Record<string, unknown> | undefined;
      const jb = x.j?.[a.rol === 'a' ? a.rival : this.uid] as Record<string, unknown> | undefined;
      if (!ja || !jb || typeof ja.eq !== 'string' || typeof jb.eq !== 'string') return;
      if (ja.v !== VERSION_RETO || jb.v !== VERSION_RETO) {
        void this.retos.acabar(a.c, 'desinc').catch(() => undefined);
        this.soltar();
        this.avisar(`${a.nombreRival} juega otra versión del juego. Recargad la página los dos.`);
        return;
      }
      const ea = leerEquipo(ja.eq, DATOS);
      const eb = leerEquipo(jb.eq, DATOS);
      if (!ea || !eb) {
        void this.retos.acabar(a.c, 'desinc').catch(() => undefined);
        this.soltar();
        this.avisar(`El equipo de ${a.nombreRival} no se puede leer. Recargad la página los dos.`);
        return;
      }
      const equipos: [Criatura[], Criatura[]] = [ea, eb];
      a.fase = 'jugando';
      a.dejarConexion = this.retos.conexion((conectado) => this.conexion(a, conectado));
      a.listo = { lado: a.rol === 'a' ? 0 : 1, equipos };
    }
    // Jugando: las jugadas del rival, paso a paso, y si acaba.
    for (const [paso, de] of Object.entries(x.t ?? {})) {
      const n = Number(paso);
      const texto = de?.[a.rival];
      if (!Number.isInteger(n) || typeof texto !== 'string' || a.entregadas.has(n) || a.guardadas.has(n)) continue;
      const j = leerJugada(texto);
      if (!j) continue;
      if (a.alJugada) {
        a.entregadas.add(n);
        a.alJugada(n, j);
      } else a.guardadas.set(n, j);
    }
    if (como === 'fuera') a.corteRival ??= performance.now();
    else {
      a.corteRival = null;
      if (como) this.fin(a, como);
    }
  }

  private canal(a: EnMarcha): CanalReto {
    return {
      enviar: (paso, j) => this.retos.jugar(a.c, paso, JSON.stringify(j)),
      corte: () => a.cortePropio !== null ? 'propio' : a.corteRival !== null ? 'rival' : null,
      escuchar: (jugada, acaba) => {
        a.alJugada = jugada;
        a.alAcaba = acaba;
        for (const [n, j] of [...a.guardadas].sort((x, y) => x[0] - y[0])) {
          a.guardadas.delete(n);
          a.entregadas.add(n);
          jugada(n, j);
        }
        if (a.acabo && !a.acaboAvisado) {
          a.acaboAvisado = true;
          acaba(a.acabo);
        }
      },
      rendirse: () => void this.retos.acabar(a.c, 'rendido').catch(() => undefined),
      desincronizado: () => void this.retos.acabar(a.c, 'desinc').catch(() => undefined),
      cerrar: (gane, victoriaConfirmada = false) => {
        if (this.actual !== a) return;
        // Un corte durante la animación de victoria no invalida un resultado ya resuelto.
        if (gane && (victoriaConfirmada || a.cortePropio === null)) sumarVictoria();
        this.soltar();
        // Lo borra quien gana; si no, un poco después, para que al otro le llegue antes cómo acabó.
        const borrar = () => void this.retos.borrar(a.c).catch(() => undefined);
        if (gane) borrar();
        else setTimeout(borrar, 10_000);
      },
    };
  }
}
