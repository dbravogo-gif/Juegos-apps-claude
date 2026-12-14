// Subsistema «silbo»: el silbo del gimnasio de Chipude (core/silbo.ts) cuando el silbador lo empieza
// (evento silbo:empezar). Una cruz de cuatro flechas sobre el juego, que sigue viéndose detrás:
// primero suena el silbo y se encienden sus flechas, una a una; después, tu turno, y cada flecha que
// pulsas suena igual. Solo teclado (CLAUDE.md del proyecto). Volver abandona (cuenta como fallo).

import { comprobarSilbo, duracionSilbo, notaEn, type DefSilbo } from '../../core/silbo';
import type { Direccion } from '../../core/mundo';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Entrada } from '../entrada/entrada';
import type { Partida } from '../partida/partida';

/** Segundos antes de que empiece a sonar, con el resultado a la vista y lo que dura encendida una flecha al pulsarla. */
const ANTES = 0.9;
const RESULTADO = 1.3;
const PULSADA = 0.22;
const ORDINAL = ['primer', 'segundo', 'tercer'];
const FLECHA: Record<Direccion, string> = { n: '↑', s: '↓', e: '→', o: '←' };
const SONIDO: Record<Direccion, string> = { n: 'silboN', s: 'silboS', e: 'silboE', o: 'silboO' };

type Fase = 'antes' | 'escucha' | 'turno' | 'resultado';

export class Silbo implements Subsistema {
  static readonly id = 'silbo';
  static readonly deps: readonly string[] = ['partida', 'entrada'];

  private partida!: Partida;
  private entrada!: Entrada;
  private ctx!: Ctx;
  private capa!: HTMLDivElement;
  private titulo!: HTMLDivElement;
  private aviso!: HTMLDivElement;
  private puntos!: HTMLDivElement;
  private flechas = new Map<Direccion, HTMLDivElement>();
  private quitar: (() => void) | null = null;

  private id: string | null = null;
  private def: DefSilbo | null = null;
  private fase: Fase = 'antes';
  private t = 0;
  private sonando: number | null = null;
  private entrada_: Direccion[] = [];
  private bien = false;
  /** La flecha pulsada que sigue encendida, y cuánto le queda. */
  private pulsada: { d: Direccion; t: number; mal: boolean } | null = null;

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    this.entrada = ctx.get<Entrada>('entrada');
    this.capa = document.createElement('div');
    this.capa.className = 'silbo';
    this.capa.hidden = true;
    this.titulo = document.createElement('div');
    this.titulo.className = 'silbo-titulo';
    const cruz = document.createElement('div');
    cruz.className = 'silbo-cruz';
    for (const d of ['n', 'o', 'e', 's'] as const) {
      const f = document.createElement('div');
      f.className = `silbo-flecha silbo-${d}`;
      f.textContent = FLECHA[d];
      cruz.append(f);
      this.flechas.set(d, f);
    }
    this.aviso = document.createElement('div');
    this.aviso.className = 'silbo-aviso';
    this.puntos = document.createElement('div');
    this.puntos.className = 'silbo-puntos';
    this.capa.append(this.titulo, cruz, this.puntos, this.aviso);
    document.body.append(this.capa);
    const fuera = ctx.eventos.on('silbo:empezar', ({ id }) => this.empezar(id));
    this.quitar = () => {
      fuera();
      this.capa.remove();
    };
  }

  private empezar(id: string): void {
    const def = this.partida.datos.silbos?.[id];
    if (!def) return;
    this.id = id;
    this.def = def;
    this.fase = 'antes';
    this.t = 0;
    this.sonando = null;
    this.entrada_ = [];
    this.bien = false;
    this.pulsada = null;
    this.titulo.textContent = `Silbo del ${ORDINAL[def.numero - 1] ?? ''} portillo · ${def.notas.length} notas`;
    this.aviso.textContent = 'Escucha…';
    this.pintarPuntos();
    this.encender(null);
    this.capa.hidden = false;
  }

  pasoFijo(h: number): void {
    const def = this.def;
    if (!def) return;
    this.t += h;
    if (this.pulsada) {
      this.pulsada.t -= h;
      if (this.pulsada.t <= 0) this.pulsada = null;
    }
    if (this.fase === 'antes') {
      this.entrada.pulsacionNueva();
      if (this.t >= ANTES) {
        this.fase = 'escucha';
        this.t = 0;
      }
    } else if (this.fase === 'escucha') {
      // Mientras suena no cuenta lo que se pulse.
      this.entrada.pulsacionNueva();
      const i = notaEn(def, this.t);
      if (i !== null && i !== this.sonando) this.ctx.eventos.emit('sonido:tocar', { nombre: SONIDO[def.notas[i]!] });
      this.sonando = i;
      this.encender(i === null ? null : def.notas[i]!);
      if (this.t >= duracionSilbo(def) + 0.2) {
        this.fase = 'turno';
        this.t = 0;
        this.encender(null);
        this.aviso.textContent = 'Tu turno';
      }
    } else if (this.fase === 'turno') {
      if (this.entrada.consumir('cancelar')) return this.acabar(false, 'Lo dejas para luego');
      const d = this.entrada.pulsacionNueva();
      if (!d) return this.encender(this.pulsada?.d ?? null, this.pulsada?.mal);
      this.entrada_.push(d);
      const r = comprobarSilbo(def.notas, this.entrada_);
      this.pulsada = { d, t: PULSADA, mal: r === 'mal' };
      this.encender(d, r === 'mal');
      this.pintarPuntos(r === 'mal');
      if (r === 'mal') {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'choque' });
        this.acabar(false, 'Esa no era');
      } else {
        this.ctx.eventos.emit('sonido:tocar', { nombre: SONIDO[d] });
        if (r === 'bien') this.acabar(true, '¡Igualito!');
      }
    } else if (this.t >= RESULTADO) {
      this.terminar();
    } else {
      this.entrada.pulsacionNueva();
    }
  }

  private acabar(bien: boolean, texto: string): void {
    this.bien = bien;
    this.fase = 'resultado';
    this.t = 0;
    this.aviso.textContent = texto;
    this.capa.classList.toggle('silbo-bien', bien);
  }

  private terminar(): void {
    const id = this.id!;
    this.capa.hidden = true;
    this.capa.classList.remove('silbo-bien');
    this.def = null;
    this.id = null;
    this.partida.terminarSilbo(id, this.bien);
  }

  /** Enciende una flecha (o ninguna); en rojo si es un fallo. */
  private encender(d: Direccion | null, mal = false): void {
    for (const [k, f] of this.flechas) {
      f.classList.toggle('silbo-encendida', k === d && !mal);
      f.classList.toggle('silbo-mal', k === d && mal);
    }
  }

  /** Un punto por nota: llenos los ya repetidos; el último, en rojo si falló. */
  private pintarPuntos(mal = false): void {
    const n = this.def?.notas.length ?? 0;
    this.puntos.replaceChildren(
      ...Array.from({ length: n }, (_, i) => {
        const p = document.createElement('span');
        const hecho = i < this.entrada_.length;
        p.className = `silbo-punto${hecho ? ' silbo-hecho' : ''}${mal && i === this.entrada_.length - 1 ? ' silbo-fallo' : ''}`;
        return p;
      }),
    );
  }

  dispose(): void {
    this.quitar?.();
  }
}
