// La presencia en línea (ONLINE.md, O2): se ve a todos los que juegan y están en tu isla, o en tu mismo
// edificio (autor, 2026-12-15). Se conecta solo al empezar a jugar, salvo que en Opciones se elija jugar
// sin conexión. Envía tu casilla al cambiar (no a cada fotograma) y solo escucha las de tu sitio.
//
// La lógica de qué se envía y qué se acepta está en core/presencia.ts; Firebase, solo en firebase.ts,
// que se carga aparte.

import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Personaje } from '../personaje/personaje';
import { leerPos, leerQuien, lugarDe, mismaPos, mismoQuien, posDe, quienDe, type Pos, type Quien } from '../../core/presencia';
import type { Conexion } from './firebase';
import { GestorRetos, leerVictorias } from './retos';

const CLAVE = 'six-seven-islands:en-linea';
/** Segundos antes de volver a probar si no se pudo conectar. */
const REINTENTO = 30;

export type EstadoRed = 'apagado' | 'conectando' | 'conectado' | 'error';

/** Si se juega en línea: sí, salvo que se haya apagado en este navegador. */
export function leerEnLinea(): boolean {
  try {
    return localStorage.getItem(CLAVE) !== '0';
  } catch {
    return true;
  }
}

function guardarEnLinea(si: boolean): void {
  try {
    localStorage.setItem(CLAVE, si ? '1' : '0');
  } catch {
    // Sin almacenamiento (ventana privada): dura lo que la sesión.
  }
}

export class Red implements Subsistema {
  static readonly id = 'red';
  static readonly deps: readonly string[] = ['partida', 'personaje'];

  private partida!: Partida;
  private personaje!: Personaje;
  private ctx!: Ctx;
  private conexion: Conexion | null = null;
  estado: EstadoRed = 'apagado';
  /** Por qué falló, para enseñarlo en el menú. */
  fallo = '';
  private espera = 0;
  private quien: Quien | null = null;
  private pos: Pos | null = null;
  private lugar = '';
  private dejarLugar: (() => void) | null = null;
  private dejarQuien: (() => void) | null = null;
  /** Lo último que se sabe de los demás. */
  private todos = new Map<string, Quien>();
  private posiciones = new Map<string, Pos>();
  private sucio = false;
  /** Los retos 1 contra 1 (O3), mientras hay conexión. */
  retos: GestorRetos | null = null;

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    this.personaje = ctx.get<Personaje>('personaje');
  }

  get enLinea(): boolean {
    return leerEnLinea();
  }

  /** Desde Opciones: jugar en línea o sin conexión. */
  alternar(): void {
    const si = !leerEnLinea();
    guardarEnLinea(si);
    if (!si) void this.desconectar();
    this.espera = 0;
  }

  /** Quién juega ahora, para el menú: tú primero y luego los demás por nombre. */
  lista(): { uid: string; nombre: string; donde: string; yo: boolean; victorias: number }[] {
    const yo = this.conexion?.uid;
    return [...this.todos.entries()]
      .map(([uid, q]) => ({ uid, nombre: q.n, donde: q.d, yo: uid === yo, victorias: q.g ?? 0 }))
      .sort((a, b) => Number(b.yo) - Number(a.yo) || a.nombre.localeCompare(b.nombre, 'es'));
  }

  actualizar(dt: number): void {
    const jugando = this.partida.modo !== 'titulo';
    if (!jugando || !leerEnLinea()) {
      if (this.conexion) void this.desconectar();
      return;
    }
    if (!this.conexion) {
      if (this.estado === 'conectando') return;
      this.espera -= dt;
      if (this.espera <= 0) void this.conectar();
      return;
    }
    this.publicar();
    if (this.sucio) this.colocar();
    this.retos?.actualizar();
  }

  private async conectar(): Promise<void> {
    this.estado = 'conectando';
    try {
      const { conectar } = await import('./firebase');
      const c = await conectar(new URLSearchParams(location.search).has('emulador'));
      if (!leerEnLinea() || this.partida.modo === 'titulo') {
        await c.cerrar();
        this.estado = 'apagado';
        return;
      }
      this.conexion = c;
      this.estado = 'conectado';
      this.retos = new GestorRetos(c.retos, c.uid, this.ctx, this.partida, () => JSON.stringify(this.partida.equipo));
      this.fallo = '';
      this.dejarQuien = c.escucharQuien((todos) => {
        this.todos.clear();
        for (const [uid, v] of Object.entries(todos)) {
          const q = leerQuien(v);
          if (q) this.todos.set(uid, q);
        }
        this.sucio = true;
        this.ctx.eventos.emit('red:cambio', {});
      }, (e) => {
        // Lo normal: faltan las reglas de la base de datos (en modo bloqueado no se lee nada).
        void this.desconectar().then(() => {
          this.estado = 'error';
          this.fallo = /permission/i.test(e.message) ? 'la base de datos no da permiso (¿faltan sus reglas?)' : e.message;
          this.espera = REINTENTO;
          this.ctx.eventos.emit('red:cambio', {});
        });
      });
    } catch (e) {
      this.estado = 'error';
      const texto = e instanceof Error ? e.message : String(e);
      this.fallo = /operation-not-allowed|admin-restricted/.test(texto) ? 'falta activar el acceso anónimo en Firebase' : texto;
      this.espera = REINTENTO;
      console.warn('red: no se pudo conectar', e);
    }
  }

  private async desconectar(): Promise<void> {
    const c = this.conexion;
    this.conexion = null;
    this.retos?.dispose();
    this.retos = null;
    this.dejarLugar?.();
    this.dejarQuien?.();
    this.dejarLugar = this.dejarQuien = null;
    this.lugar = '';
    this.quien = this.pos = null;
    this.todos.clear();
    this.posiciones.clear();
    for (const id of this.personaje.otrosPresentes()) this.personaje.quitarOtro(id);
    this.estado = 'apagado';
    await c?.cerrar();
  }

  /** Lo tuyo: quién eres y dónde (al cambiar de zona) y tu casilla (al cambiar). */
  private publicar(): void {
    const c = this.conexion!;
    const e = this.partida.estado;
    const lugar = lugarDe(this.partida.datos.numero, e.dentro);
    const donde = `${this.partida.datos.nombre} · ${this.partida.nombreZona(e.zona)}`;
    const q = quienDe(this.partida.nombre, this.partida.persona, lugar, donde, leerVictorias());
    if (!mismoQuien(this.quien, q)) {
      this.quien = q;
      c.publicarQuien(q);
    }
    const origen = this.partida.activo().zonas.get(e.zona)?.origen;
    if (origen) {
      const p = posDe(lugar, e.zona, e.x, e.y, origen, e.mira);
      if (!mismaPos(this.pos, p)) {
        this.pos = p;
        c.publicarPos(p);
      }
    }
    if (lugar !== this.lugar) this.cambiarLugar(lugar);
  }

  /** Has cambiado de isla o de edificio: se deja de ver a los de antes y se escucha a los de aquí. */
  private cambiarLugar(lugar: string): void {
    this.dejarLugar?.();
    this.lugar = lugar;
    this.posiciones.clear();
    for (const id of this.personaje.otrosPresentes()) this.personaje.quitarOtro(id);
    const yo = this.conexion!.uid;
    this.dejarLugar = this.conexion!.escucharLugar(
      lugar,
      (uid, v) => {
        if (uid === yo) return;
        const p = leerPos(v);
        if (p) this.posiciones.set(uid, p);
        else this.posiciones.delete(uid);
        this.sucio = true;
      },
      (uid) => {
        this.posiciones.delete(uid);
        this.sucio = true;
      },
    );
  }

  /** Pone a cada uno en su casilla, con el origen de su zona en tu mapa; quita a los que no están. */
  private colocar(): void {
    this.sucio = false;
    const zonas = this.partida.activo().zonas;
    const visibles = new Set<string>();
    for (const [uid, p] of this.posiciones) {
      const q = this.todos.get(uid);
      const z = zonas.get(p.z);
      if (!q || !z || p.l !== this.lugar) continue;
      visibles.add(uid);
      this.personaje.ponerOtro(uid, q.p, q.n, z.origen.x + p.x, z.origen.y + p.y, p.m);
    }
    for (const id of this.personaje.otrosPresentes()) if (!visibles.has(id)) this.personaje.quitarOtro(id);
  }

  dispose(): void {
    void this.desconectar();
  }
}
