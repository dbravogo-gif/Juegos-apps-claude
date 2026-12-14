// Subsistema «camara»: la cámara de diorama de ARTE.md. Alta (50°) y con lente larga (30°),
// sigue al jugador con suavidad y no gira nunca. A esa distancia el jugador mide en torno al 9 %
// del alto de la pantalla. También le dice al render dónde está la acción, para que la sombra
// del sol cubra esa parte de la isla.
//
// Dentro de un interior encuadra la sala entera, quieta, en vez de seguir al jugador. Al hablar
// con alguien se acerca y sube a 72°, entre los dos: a 50°, el jugador, que habla desde el sur,
// tapaba a quien tenía delante (probador, 2026-11-08). Cuando la compañera hace un gesto (D8, al
// recibirla), se acerca más y baja a 38°, junto al jugador: desde arriba no se lee un cabeceo.
//
// Ante una estatua del museo, el visor (autor, 2026-12-09): mientras se lee su placa, la cámara baja y
// va y viene despacio alrededor de ella, con la sala girando detrás. Es la única vez que gira, y sola:
// el jugador sigue sin girarla. No sale de la sala: el arco se acorta junto a las paredes.

import { encuadreEn, type Encuadre } from '../../core/drama';
import { Vector3 } from 'three/webgpu';
import { lineaActual } from '../../core/guion';
import { deClave } from '../../core/mundo';
import { alturaSuelo } from '../../arte/escala';
import { ALTO_ESTATUA, PEDESTAL } from '../salas/salas';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Personaje } from '../personaje/personaje';
import type { Render } from '../render/render';

const GRADO = Math.PI / 180;
const ELEVACION = 50 * GRADO;
const DISTANCIA = 20;
/** Al hablar: más alta y más cerca. */
const ELEVACION_DIALOGO = 72 * GRADO;
const DISTANCIA_DIALOGO = 14;
/** Mientras la compañera hace un gesto: más baja y más cerca. */
const ELEVACION_GESTO = 38 * GRADO;
const DISTANCIA_GESTO = 8;
/** Distancia a partir de la cual la cámara corta en vez de seguir al jugador. */
const SALTO = 12;
const CAMPO = 30;
/** El visor de las estatuas: baja, cerca, y un vaivén de ida y vuelta cada 2π / VAIVEN segundos. */
const ELEVACION_VISOR = 32 * GRADO;
const DISTANCIA_VISOR = 6;
const VAIVEN = 0.45;
export const ARCO_VISOR = 80 * GRADO;
/** Lo que se aparta la cámara de las paredes de los lados, en casillas. */
export const MARGEN_PARED = 1;

/** El vaivén del visor alrededor de una estatua: su centro, su media amplitud y su fase. */
export interface ArcoVisor {
  desde: number;
  mitad: number;
  fase: number;
}

/** Lo que se aparta la cámara del visor en el suelo, en casillas. */
export const RADIO_VISOR = DISTANCIA_VISOR * Math.cos(ELEVACION_VISOR);

/**
 * El arco que cabe alrededor de una estatua en la columna `x` de una sala cuyas paredes de los lados
 * están en las columnas `lados`, sin pasar de ARCO_VISOR a cada lado. Empieza de frente (giro 0), que
 * siempre cabe: la sala se abre hacia el sur.
 */
export function arcoVisor(x: number, lados: readonly [number, number]): ArcoVisor {
  const angulo = (d: number) => Math.asin(Math.max(-1, Math.min(1, d / RADIO_VISOR)));
  const min = Math.max(-ARCO_VISOR, angulo(lados[0] + MARGEN_PARED - x));
  const max = Math.min(ARCO_VISOR, angulo(lados[1] - MARGEN_PARED - x));
  const mitad = (max - min) / 2;
  const desde = (max + min) / 2;
  return { desde, mitad, fase: mitad > 0 ? Math.asin(Math.max(-1, Math.min(1, -desde / mitad))) : 0 };
}

/** El giro de la cámara (0 = desde el sur) a los `t` segundos de abrir el visor. */
export function giroVisor(a: ArcoVisor, t: number): number {
  return a.desde + a.mitad * Math.sin(a.fase + t * VAIVEN);
}

export class Camara implements Subsistema {
  static readonly id = 'camara';
  static readonly deps: readonly string[] = ['render', 'partida', 'personaje'];

  private personaje!: Personaje;
  private partida!: Partida;
  private render!: Render;
  private mira = new Vector3();
  /** El temblor en marcha y lo que se aparta este fotograma. */
  private temblor: { fuerza: number; t: number; segundos: number } | null = null;
  private sacudida = new Vector3();
  /** En una escena, a quién mira la cámara, de cerca o de lejos y con qué altura. */
  private plano: { id: string; distancia: number; elevacion: number } | null = null;
  private objetivo = new Vector3();
  private elevacion = ELEVACION;
  private distancia = DISTANCIA;
  /** Con quién se habla ahora, si tiene figura. */
  private hablante: string | null = null;
  /** Si la compañera hace un gesto en este diálogo (desde la línea que lo trae hasta que se cierra). */
  private gesto = false;
  /** Si el fondo puesto es el de las salas (para cambiarlo solo al entrar o salir). */
  private fondoDentro = false;
  /** El centro de cada sala y a qué distancia cabe entera, para encuadrarla. */
  private centros = new Map<string, Vector3>();
  private distancias = new Map<string, number>();
  /** Las columnas de las paredes de cada sala, para que el visor no se salga. */
  private lados = new Map<string, [number, number]>();
  /** La estatua que se mira, el arco que cabe y desde cuándo; y el giro actual de la cámara. */
  private visor: (ArcoVisor & { centro: Vector3; t: number }) | null = null;
  private azimut = 0;
  private quitar: (() => void)[] = [];

  init(ctx: Ctx): void {
    this.personaje = ctx.get<Personaje>('personaje');
    this.partida = ctx.get<Partida>('partida');
    this.render = ctx.get<Render>('render');
    for (const [id, sala] of this.partida.interiores) {
      const c = new Vector3();
      let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
      for (const k of sala.casillas.keys()) {
        const [x, y] = deClave(k);
        c.x += x;
        c.z += y;
        [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
      }
      c.divideScalar(sala.casillas.size);
      c.y = alturaSuelo(0);
      this.centros.set(id, c);
      this.lados.set(id, [x0, x1]);
      // Las salas grandes (el gimnasio, el museo) se ven de más lejos, para que quepan enteras:
      // de ancho, con el campo horizontal de una pantalla apaisada; de fondo, con el suelo
      // inclinado a 50° y las paredes.
      const ancho = x1 - x0 + 2;
      const fondo = y1 - y0 + 1;
      this.distancias.set(id, Math.max(DISTANCIA, ancho * 1.2, (fondo * Math.sin(ELEVACION) + 2.5) / (2 * Math.tan((CAMPO / 2) * GRADO))));
    }
    const c = ctx.camara;
    c.fov = CAMPO;
    c.near = 1;
    c.far = 160;
    c.updateProjectionMatrix();
    this.quitar.push(
      ctx.eventos.on('dialogo:abrir', ({ guionId }) => {
        this.hablante = this.personaje.posicionDe(guionId) ? guionId : null;
        this.visor = guionId.startsWith('estatua-') ? this.visorDe(guionId) : null;
      }),
      // Desde que se elige la inicial, de cerca: se la ve aparecer, olfatear y recular.
      ctx.eventos.on('inicial:elegida', () => (this.gesto = true)),
      ctx.eventos.on('dialogo:cerrar', () => {
        this.hablante = null;
        this.gesto = false;
        this.visor = null;
      }),
    );
    this.quitar.push(
      ctx.eventos.on('drama:paso', ({ paso }) => {
        if (paso.tipo === 'temblor') this.temblor = { fuerza: paso.fuerza, t: 0, segundos: paso.segundos };
        if (paso.tipo === 'camara') this.plano = paso.personaje ? { id: paso.personaje, distancia: paso.distancia ?? DISTANCIA_DIALOGO, elevacion: (paso.elevacion ?? 40) * GRADO } : null;
      }),
      ctx.eventos.on('drama:fin', () => (this.plano = null)),
    );
    this.apuntar();
    this.mira.copy(this.objetivo);
    this.colocar(ctx);
  }

  /** El encuadre del sitio donde está el jugador (la torre de la Liga), o null. */
  private encuadre(): Encuadre | null {
    if (this.partida.estado.dentro) return null;
    const zona = this.partida.estado.zona;
    const z = this.partida.activo().zonas.get(zona);
    return z ? encuadreEn(this.partida.datos.encuadres, zona, this.partida.estado.x - z.origen.x, this.partida.estado.y - z.origen.y) : null;
  }

  /**
   * El visor de una estatua de la sala donde se está: su centro y el arco que cabe sin salir de la
   * sala. El vaivén empieza de frente (giro 0), que siempre cabe: la sala se abre hacia el sur.
   */
  private visorDe(id: string): Camara['visor'] {
    const dentro = this.partida.estado.dentro;
    const sala = dentro ? this.partida.interiores.get(dentro) : undefined;
    const lados = dentro ? this.lados.get(dentro) : undefined;
    if (!sala || !lados) return null;
    const k = [...sala.ocupadas].find(([, o]) => o.personaje.id === id)?.[0];
    if (k === undefined) return null;
    const [x, y] = deClave(k);
    // Más abajo que su centro: la estatua queda arriba, por encima del cuadro de texto.
    const centro = new Vector3(x, alturaSuelo(0) + PEDESTAL + ALTO_ESTATUA * 0.25, y);
    return { centro, ...arcoVisor(x, lados), t: 0 };
  }

  /** A dónde mira la cámara ahora: la estatua, los dos que hablan, la sala o el jugador. */
  private apuntar(): void {
    const d = this.partida.modo === 'dialogo' ? this.partida.dialogo : null;
    if (d && lineaActual(d).gesto) this.gesto = true;
    if (this.gesto) {
      this.objetivo.copy(this.personaje.posicion);
      return;
    }
    if (this.visor) {
      this.objetivo.copy(this.visor.centro);
      return;
    }
    // En una escena, hacia quien aparece (un poco por encima de sus pies: las leyendas son grandes).
    const plano = this.plano ? this.personaje.destinoDe(this.plano.id) : null;
    if (plano) {
      this.objetivo.copy(plano).setY(plano.y + 1.2);
      return;
    }
    const quien = this.hablante ? this.personaje.posicionDe(this.hablante) : null;
    const dentro = this.partida.estado.dentro;
    const encuadre = quien ? null : this.encuadre();
    if (encuadre) {
      this.objetivo.copy(this.personaje.posicion);
      this.objetivo.y += encuadre.subir;
      this.objetivo.z += encuadre.adelantar;
      return;
    }
    if (quien) this.objetivo.copy(this.personaje.posicion).add(quien).multiplyScalar(0.5);
    else if (dentro) this.objetivo.copy(this.centros.get(dentro)!);
    else this.objetivo.copy(this.personaje.posicion);
  }

  private colocar(ctx: Ctx, dt = 0): void {
    const plano = Math.cos(this.elevacion) * this.distancia;
    ctx.camara.position.set(this.mira.x + Math.sin(this.azimut) * plano, this.mira.y + Math.sin(this.elevacion) * this.distancia, this.mira.z + Math.cos(this.azimut) * plano);
    // El temblor (core/drama.ts): la cámara y su punto de mira se sacuden juntos, sin azar (senos de
    // frecuencias que no casan), y se apaga poco a poco.
    const t = this.temblor;
    if (t) {
      t.t += dt;
      const queda = 1 - t.t / t.segundos;
      if (queda <= 0) this.temblor = null;
      else {
        const f = t.fuerza * queda;
        this.sacudida.set(Math.sin(t.t * 47) * f, Math.sin(t.t * 61 + 1.3) * f * 0.6, Math.sin(t.t * 53 + 2.1) * f);
        ctx.camara.position.add(this.sacudida);
        ctx.camara.lookAt(this.sacudida.add(this.mira));
        this.render.enfocar(this.mira.x, this.mira.y, this.mira.z);
        return;
      }
    }
    ctx.camara.lookAt(this.mira);
    this.render.enfocar(this.mira.x, this.mira.y, this.mira.z);
  }

  actualizar(dt: number, ctx: Ctx): void {
    // En combate, la cámara la coloca «combate», quieta ante la arena.
    if (this.partida.modo === 'combate') return;
    this.apuntar();
    const k = 1 - Math.exp(-dt * 8);
    // Un salto largo (entrar en un interior, que está lejos de la isla) no se recorre: se corta.
    // En una escena no se corta nunca: el viaje de la cámara hacia lo que aparece es parte del drama.
    if (!this.plano && this.mira.distanceTo(this.objetivo) > SALTO) this.mira.copy(this.objetivo);
    else this.mira.lerp(this.objetivo, this.plano ? 1 - Math.exp(-dt * 2.2) : k);
    const hablando = this.hablante !== null;
    const dentro = this.partida.estado.dentro;
    if (!!dentro !== this.fondoDentro) {
      this.fondoDentro = !!dentro;
      this.render.fondo(ctx, this.fondoDentro);
    }
    const encuadre = dentro || hablando ? null : this.encuadre();
    const lejos = dentro ? (this.distancias.get(dentro) ?? DISTANCIA) : (encuadre?.distancia ?? DISTANCIA);
    // Al elegir, la cría aparece junto al jugador: se deja la estatua.
    if (this.gesto) this.visor = null;
    const v = this.visor;
    if (v) v.t += dt;
    const azimut = v ? giroVisor(v, v.t) : 0;
    this.azimut += (azimut - this.azimut) * k;
    const p = this.plano;
    const elevacion = p ? p.elevacion : this.gesto ? ELEVACION_GESTO : v ? ELEVACION_VISOR : hablando ? ELEVACION_DIALOGO : encuadre ? encuadre.elevacion * GRADO : ELEVACION;
    const distancia = p ? p.distancia : this.gesto ? DISTANCIA_GESTO : v ? DISTANCIA_VISOR : hablando ? DISTANCIA_DIALOGO : lejos;
    // En una escena y ante la torre, la cámara va más despacio: se nota que se mueve.
    const kk = p || encuadre ? 1 - Math.exp(-dt * 2.5) : k;
    this.elevacion += (elevacion - this.elevacion) * kk;
    this.distancia += (distancia - this.distancia) * kk;
    this.colocar(ctx, dt);
  }

  dispose(): void {
    for (const q of this.quitar) q();
  }
}
