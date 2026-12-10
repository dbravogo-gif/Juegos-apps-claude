// Subsistema «companera»: la inicial elegida va detrás del jugador por la isla y por los
// interiores, por su mismo camino y a una casilla (autor, 2026-11-10). Es el modelo de Meshy con
// su luz pintada (src/arte/criaturas3d.ts). Lee «partida» y «personaje»; no cambia nada.
//
// Al recibirla (D8, 2026-12-05) aparece con un rebote, y las líneas de diálogo con `gesto` la hacen
// actuar: en el museo olfatea tu mano y recula; tras el anciano, se acurruca contra ti
// (`gestos.ts`). El gesto dura hasta que acaba el diálogo.

import { type Group } from 'three/webgpu';
import { figuraCriatura } from '../../arte/criaturas3d';
import { altoCompanera } from '../../arte/escala-criaturas';
import { DATOS_COMBATE_PRUEBA, ESPECIE_INICIAL, MODELO_DE } from '../../data/combate-prueba';
import { ladoPisable, sitioCompanera } from '../../core/companera';
import { lineaActual, type Gesto } from '../../core/guion';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Personaje } from '../personaje/personaje';
import { escalaAparicion, poseGesto, SONIDO_GESTO } from './gestos';
import { Rastro, type Punto } from './rastro';

/** A cuánto va detrás del jugador, en casillas. */
const DISTANCIA = 1;
/** Un salto más largo que esto (entrar en una sala, aparecer) recoloca a la compañera detrás. */
const SALTO = 2.5;

export class Companera implements Subsistema {
  static readonly id = 'companera';
  static readonly deps: readonly string[] = ['render', 'partida', 'personaje'];

  private partida!: Partida;
  private personaje!: Personaje;
  private ctx!: Ctx;
  private figura: Group | null = null;
  private cargada: string | null = null;
  private pedida: string | null = null;
  private rastro = new Rastro();
  private anterior: Punto | null = null;
  private giro = 0;
  private reloj = 0;
  private marcha = 0;
  /** Se acaba de elegir: al cargar, aparece con un rebote. */
  private porAparecer = false;
  private tAparicion = Infinity;
  /** El gesto de este diálogo, desde cuándo y si ya ha sonado. */
  private gesto: Gesto | null = null;
  private tGesto = 0;
  private sonado = false;
  /** Cuánto manda el gesto sobre el seguir (0 a 1), para entrar y salir de él sin saltos. */
  private mezcla = 0;
  private hablante: string | null = null;
  private quitar: (() => void)[] = [];

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    this.personaje = ctx.get<Personaje>('personaje');
    this.quitar.push(
      ctx.eventos.on('inicial:elegida', () => (this.porAparecer = true)),
      ctx.eventos.on('dialogo:abrir', ({ guionId }) => (this.hablante = guionId)),
      ctx.eventos.on('dialogo:cerrar', () => (this.gesto = null)),
    );
  }

  /** El gesto que toca ahora: el de la línea que se lee, o el último de este diálogo. */
  private seguirGesto(dt: number): void {
    const d = this.partida.modo === 'dialogo' ? this.partida.dialogo : null;
    if (!d) this.gesto = null;
    const nuevo = d ? lineaActual(d).gesto : undefined;
    if (nuevo && nuevo !== this.gesto) {
      this.gesto = nuevo;
      this.tGesto = 0;
      this.sonado = false;
    }
    this.mezcla += ((this.gesto ? 1 : 0) - this.mezcla) * Math.min(1, dt * 7);
    if (!this.gesto) return;
    this.tGesto += dt;
    const s = SONIDO_GESTO[this.gesto];
    if (!this.sonado && this.tGesto >= s.en) {
      this.sonado = true;
      this.ctx.eventos.emit('sonido:tocar', { nombre: s.nombre });
    }
  }

  /**
   * La especie que te sigue: la de tu inicial tal como esté ahora (si ha evolucionado, su forma
   * nueva; autor, 2026-11-19). Solo te sigue la inicial.
   */
  private especieQueSigue(inicial: string): string {
    const base = ESPECIE_INICIAL[inicial] ?? '';
    return this.partida.equipo.find((c) => c.especie === base || c.especie.startsWith(`${base}-`))?.especie ?? base;
  }

  /** Carga el modelo si cambia (al elegirla en el museo o al evolucionar). */
  private preparar(especie: string): void {
    if (this.pedida === especie) return;
    this.pedida = especie;
    const modelo = MODELO_DE[especie];
    if (!modelo) return;
    // A su altura respecto al jugador, comprimida como en combate y con un mínimo (ARTE.md, «Escala
    // de las criaturas»).
    const altura = DATOS_COMBATE_PRUEBA.especies[especie]?.altura;
    void figuraCriatura(modelo, 'color', altoCompanera(altura)).then((f) => {
      if (this.pedida !== especie) return;
      this.figura?.removeFromParent();
      this.figura = f;
      this.cargada = especie;
      f.rotation.order = 'YXZ'; // girar y luego inclinarse hacia delante (cabeceo), no al revés
      this.rastro = new Rastro();
      if (this.porAparecer) {
        // Aparece a tu lado, donde se la ve: detrás quedaba tapada por la doctora.
        const p = this.personaje.posicion;
        this.rastro.reiniciar({ x: p.x + this.ladoLibre(p), y: p.y, z: p.z + 0.05 }, { x: p.x, y: p.y, z: p.z });
        this.porAparecer = false;
        this.tAparicion = 0;
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'cria' });
      }
      this.ctx.escena.add(f);
    });
  }

  actualizar(dt: number): void {
    const inicial = this.partida.estado.inicial;
    const especie = inicial ? this.especieQueSigue(inicial) : null;
    if (especie) this.preparar(especie);
    this.seguirGesto(dt);
    const f = this.figura;
    if (!f) return;
    f.visible = !!especie && this.cargada === especie && this.partida.modo !== 'combate';
    if (!f.visible) return;

    const p = this.personaje.posicion;
    const actual = { x: p.x, y: p.y, z: p.z };
    const u = this.rastro.ultimo();
    if (this.rastro.vacio || !u || Math.hypot(actual.x - u.x, actual.z - u.z) > SALTO) {
      // Al aparecer (al cargar, al cruzar una puerta o al llegar en barco), detrás del jugador; si
      // mira a la cámara, detrás queda tapada por él: entonces, a su lado (probador, 2026-11-13).
      // Y nunca en el agua ni en un muro: si ahí no se pisa, el siguiente sitio (core/companera.ts).
      const e = this.partida.estado;
      const [dx, dz] = sitioCompanera(this.partida.activo(), e.x, e.y, e.mira, new Set(e.condiciones));
      this.rastro.reiniciar({ x: actual.x + dx * DISTANCIA, y: actual.y, z: actual.z + dz * DISTANCIA }, actual);
      this.anterior = null;
    }
    this.rastro.anadir(actual);
    const q = this.rastro.atras(actual, DISTANCIA);

    // Mira hacia donde anda; parada, sigue mirando igual.
    const a = this.anterior;
    const movida = a ? Math.hypot(q.x - a.x, q.z - a.z) : 0;
    if (a && movida > 0.002) {
      let objetivo = Math.atan2(q.x - a.x, q.z - a.z);
      while (objetivo - this.giro > Math.PI) objetivo -= Math.PI * 2;
      while (objetivo - this.giro < -Math.PI) objetivo += Math.PI * 2;
      this.giro += (objetivo - this.giro) * Math.min(1, dt * 12);
    }
    this.anterior = q;
    // Saltitos al andar y una respiración suave parada.
    this.reloj += dt;
    this.marcha += ((movida > 0.002 ? 1 : 0) - this.marcha) * Math.min(1, dt * 10);
    const salto = Math.abs(Math.sin(this.reloj * 11)) * 0.07 * this.marcha;
    const respira = 1 + Math.sin(this.reloj * 2.2) * 0.02 * (1 - this.marcha);
    this.tAparicion += dt;
    const escala = escalaAparicion(this.tAparicion);
    f.position.set(q.x, q.y + salto, q.z);
    f.rotation.set(0, this.giro, 0);
    f.scale.set(escala, escala * respira, escala);
    if (this.mezcla > 0.001) this.posar(f, actual, escala);
  }

  /**
   * El gesto, mezclado con la pose de seguir: a un lado del jugador (el contrario a quien habla, para
   * no meterse en él) y mirándole, con lo que diga `poseGesto`.
   */
  private posar(f: Group, jugador: Punto, escala: number): void {
    const pose = poseGesto(this.gesto ?? 'carino', this.tGesto);
    const lado = this.ladoLibre(jugador);
    const x = jugador.x + lado * pose.lado;
    const z = jugador.z + 0.05;
    // Mirar al jugador y apartarse hacia la cámara (así se le ve la cara al girarse).
    const giro = Math.atan2(jugador.x - x, jugador.z - z) + lado * pose.aparta;
    const m = this.mezcla;
    let delta = giro - f.rotation.y;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    f.position.set(f.position.x + (x - f.position.x) * m, f.position.y + (jugador.y + pose.salto - f.position.y) * m, f.position.z + (z - f.position.z) * m);
    f.rotation.set(pose.cabeceo * m, f.rotation.y + delta * m, 0);
    f.scale.y = escala * (1 + (pose.alto - 1) * m);
  }

  /** El lado del jugador sin nadie: el contrario a quien habla con él (1, derecha; -1, izquierda). */
  private ladoLibre(jugador: Punto): 1 | -1 {
    const otro = this.hablante ? this.personaje.posicionDe(this.hablante) : null;
    const e = this.partida.estado;
    // Si ese lado es agua o muro, al otro (junto al mar se metía en el agua; autor, 2026-12-10).
    return ladoPisable(this.partida.activo(), e.x, e.y, otro && otro.x > jugador.x + 0.3 ? -1 : 1, new Set(e.condiciones));
  }

  dispose(): void {
    for (const q of this.quitar) q();
    this.figura?.removeFromParent();
  }
}
