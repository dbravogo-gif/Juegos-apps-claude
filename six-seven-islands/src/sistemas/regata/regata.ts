// Subsistema «regata»: juega y dibuja la regata del gimnasio de Agua (core/regata.ts) cuando el juez
// da la salida (evento regata:empezar). Una capa a pantalla completa con un lienzo 2D: el canal visto
// desde arriba, que avanza hacia arriba, con tu barquillo abajo y el del aprendiz por su ruta.
// La física va a paso fijo (pasoFijo), determinista; el dibujo, una vez por fotograma.
// Solo teclado (CLAUDE.md del proyecto): ← y → para el rumbo.

import { ancho, casillaEn, iniciarRegata, largo, pasoRegata, rumboExperto, rutaRival, type DefRegata, type EstadoRegata } from '../../core/regata';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Entrada } from '../entrada/entrada';
import type { Partida } from '../partida/partida';
import type { Render } from '../render/render';
import { quienEs } from '../../data/entrenadores-isla1';

/** Segundos de la cuenta atrás y de la pantalla del resultado. */
const CUENTA = 3;
const RESULTADO = 1.8;

const COLOR = {
  orilla: '#2E2B29',
  orillaClara: '#45403B',
  agua: '#1F6FA6',
  aguaClara: '#2C86C2',
  espuma: 'rgba(240, 248, 255, 0.55)',
  roca: '#3B3F44',
  rocaLuz: '#646B73',
  boya: '#E24B3B',
  ola: '#F3EBDD',
  meta: '#F3EBDD',
  tuyo: '#F3EBDD',
  velaTuya: '#E24B3B',
  rival: '#F2C94C',
  velaRival: '#2F5E9E',
};

export class Regata implements Subsistema {
  static readonly id = 'regata';
  static readonly deps: readonly string[] = ['render', 'partida', 'entrada'];

  private partida!: Partida;
  private entrada!: Entrada;
  private ctx!: Ctx;
  private render!: Render;
  private capa!: HTMLDivElement;
  private lienzo!: HTMLCanvasElement;
  private titulo!: HTMLDivElement;
  private aviso!: HTMLDivElement;
  private quitar: (() => void) | null = null;

  private tramo: string | null = null;
  private def: DefRegata | null = null;
  private estado: EstadoRegata | null = null;
  private ruta: number[] = [];
  private cuenta = 0;
  private resultado = 0;
  private choques = 0;
  private tiempo = 0;
  /** Solo pruebas (window.__JUEGO__.pilotoRegata): el piloto experto lleva el rumbo. */
  piloto = false;

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    this.entrada = ctx.get<Entrada>('entrada');
    this.render = ctx.get<Render>('render');
    this.capa = document.createElement('div');
    this.capa.className = 'regata';
    this.capa.hidden = true;
    this.lienzo = document.createElement('canvas');
    this.titulo = document.createElement('div');
    this.titulo.className = 'regata-titulo';
    this.aviso = document.createElement('div');
    this.aviso.className = 'regata-aviso';
    const ayuda = document.createElement('div');
    ayuda.className = 'regata-ayuda';
    ayuda.textContent = '← → rumbo · las rocas paran · las olas empujan';
    this.capa.append(this.lienzo, this.titulo, this.aviso, ayuda);
    document.body.append(this.capa);
    const fuera = ctx.eventos.on('regata:empezar', ({ tramo }) => this.empezar(tramo));
    this.quitar = () => {
      fuera();
      this.capa.remove();
    };
  }

  private empezar(tramo: string): void {
    const def = this.partida.datos.regatas?.[tramo];
    if (!def) return;
    this.tramo = tramo;
    this.def = def;
    this.estado = iniciarRegata(def.tramo);
    this.ruta = rutaRival(def.tramo);
    this.cuenta = CUENTA;
    this.resultado = 0;
    this.choques = 0;
    this.titulo.textContent = `Regata · tramo ${def.numero} de 3 · contra ${quienEs(def.rival) ?? 'el aprendiz'}`;
    this.aviso.textContent = '';
    this.capa.hidden = false;
    this.render.pausa = true;
    this.ctx.eventos.emit('sonido:tocar', { nombre: 'salida' });
  }

  pasoFijo(h: number): void {
    if (!this.def || !this.estado) return;
    if (this.cuenta > 0) {
      const antes = Math.ceil(this.cuenta);
      this.cuenta = Math.max(0, this.cuenta - h);
      this.aviso.textContent = this.cuenta > 0 ? String(Math.ceil(this.cuenta)) : '¡Ya!';
      if (Math.ceil(this.cuenta) !== antes) this.ctx.eventos.emit('sonido:tocar', { nombre: this.cuenta > 0 ? 'hablar' : 'salida' });
      // Durante la cuenta, las flechas no cuentan (que no se acumulen pulsaciones para la salida).
      this.entrada.direccion();
      return;
    }
    if (this.estado.fin) {
      this.resultado -= h;
      if (this.resultado <= 0) this.terminar();
      return;
    }
    const d = this.entrada.direccion();
    const rumbo = this.piloto ? rumboExperto(this.def.tramo, this.estado) : d === 'o' ? -1 : d === 'e' ? 1 : 0;
    this.estado = pasoRegata(this.def.tramo, this.estado, rumbo, h);
    if (this.aviso.textContent === '¡Ya!' && this.estado.t > 0.8) this.aviso.textContent = '';
    if (this.estado.choques > this.choques) {
      this.choques = this.estado.choques;
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'choque' });
    }
    if (this.estado.fin) {
      this.resultado = RESULTADO;
      const gana = this.estado.fin === 'gana';
      this.aviso.textContent = gana ? '¡Ganas la regata!' : 'El aprendiz llega antes';
      this.ctx.eventos.emit('sonido:tocar', { nombre: gana ? 'nivel' : 'choque' });
    }
  }

  private terminar(): void {
    const tramo = this.tramo!;
    const gana = this.estado?.fin === 'gana';
    this.capa.hidden = true;
    this.render.pausa = false;
    this.def = null;
    this.estado = null;
    this.tramo = null;
    this.partida.terminarRegata(tramo, gana);
  }

  actualizar(dt: number): void {
    if (!this.def || !this.estado) return;
    this.tiempo += dt;
    this.dibujarCanal();
  }

  /** El canal visto desde arriba: tu barquillo, abajo; lo que viene, arriba. */
  private dibujarCanal(): void {
    const def = this.def!.tramo;
    const e = this.estado!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.round(window.innerWidth * dpr);
    const H = Math.round(window.innerHeight * dpr);
    if (this.lienzo.width !== W || this.lienzo.height !== H) {
      this.lienzo.width = W;
      this.lienzo.height = H;
    }
    const g = this.lienzo.getContext('2d');
    if (!g) return;
    const w = ancho(def);
    // Cada carril, un cuadrado; el canal, centrado, con un 45 % del ancho de la pantalla como mucho.
    const lado = Math.min((W * 0.45) / w, H / 9);
    const x0 = (W - lado * w) / 2;
    // La fila del jugador, al 76 % del alto: se ven unas 8 filas por delante.
    const baseY = H * 0.76;
    const filaEnPantalla = (fila: number) => baseY - (fila - e.y) * lado;
    // Las orillas de basalto y el agua, con franjas de espuma que avanzan.
    g.fillStyle = COLOR.orilla;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = COLOR.orillaClara;
      const yy = ((i * 97 + e.y * lado * 0.999) % (H + 80)) - 40;
      g.fillRect(x0 - lado * (0.6 + (i % 3) * 0.2), yy, lado * 0.35, lado * 0.25);
      g.fillRect(x0 + lado * w + lado * (0.2 + (i % 2) * 0.3), (yy + 230) % H, lado * 0.3, lado * 0.22);
    }
    const grad = g.createLinearGradient(x0, 0, x0 + lado * w, 0);
    grad.addColorStop(0, COLOR.agua);
    grad.addColorStop(0.5, COLOR.aguaClara);
    grad.addColorStop(1, COLOR.agua);
    g.fillStyle = grad;
    g.fillRect(x0, 0, lado * w, H);
    g.strokeStyle = COLOR.espuma;
    g.lineWidth = Math.max(1, lado * 0.03);
    for (let f = Math.floor(e.y) - 3; f < e.y + H / lado; f++) {
      const yy = filaEnPantalla(f) + lado * 0.5;
      for (let c = 0; c < w; c++) {
        if ((f * 7 + c * 3) % 5) continue;
        g.beginPath();
        g.moveTo(x0 + (c + 0.2) * lado, yy);
        g.quadraticCurveTo(x0 + (c + 0.5) * lado, yy - lado * 0.12, x0 + (c + 0.8) * lado, yy);
        g.stroke();
      }
    }
    // Lo que hay en el canal, de las filas que se ven.
    const desde = Math.max(0, Math.floor(e.y - (H - baseY) / lado) - 1);
    const hasta = Math.min(largo(def) + 2, Math.ceil(e.y + baseY / lado) + 1);
    for (let f = desde; f < hasta; f++) {
      const yy = filaEnPantalla(f + 1);
      if (f === largo(def)) this.meta(g, x0, yy, lado, w);
      for (let c = 0; c < w; c++) {
        const cas = casillaEn(def, c, f + 0.5);
        const cx = x0 + (c + 0.5) * lado;
        const cy = yy + lado * 0.5;
        if (cas === '#') this.roca(g, cx, cy, lado, f * 31 + c);
        else if (cas === 'o') this.boya(g, cx, cy, lado);
        else if (cas === '@') this.remolino(g, cx, cy, lado);
        else if (cas === '^') this.ola(g, cx, cy, lado);
      }
    }
    // El rival por su ruta (si se ve) y tu barquillo.
    const filaRival = Math.min(e.rivalY, largo(def) + 1);
    const xr = this.ruta[Math.min(this.ruta.length - 1, Math.floor(filaRival))] ?? w / 2;
    this.barco(g, x0 + (xr + 0.5) * lado, filaEnPantalla(filaRival) - lado * 0.1, lado, COLOR.rival, COLOR.velaRival, 0.9);
    const golpe = e.golpe > 0 ? Math.sin(this.tiempo * 60) * lado * 0.05 : 0;
    this.barco(g, x0 + (e.x + 0.5) * lado + golpe, baseY - lado * 0.1, lado, COLOR.tuyo, COLOR.velaTuya, 1);
    // La barra de lo que falta: tú y el rival.
    this.progreso(g, W, H, e.y / largo(def), e.rivalY / largo(def));
  }

  private roca(g: CanvasRenderingContext2D, cx: number, cy: number, lado: number, semilla: number): void {
    const r = lado * 0.46;
    g.fillStyle = COLOR.roca;
    g.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const k = 0.78 + (((semilla * 13 + i * 7) % 5) / 5) * 0.25;
      const px = cx + Math.cos(a) * r * k;
      const py = cy + Math.sin(a) * r * k * 0.9;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
    g.fillStyle = COLOR.rocaLuz;
    g.beginPath();
    g.ellipse(cx - r * 0.25, cy - r * 0.3, r * 0.35, r * 0.2, -0.4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = COLOR.espuma;
    g.lineWidth = Math.max(1, lado * 0.04);
    g.beginPath();
    g.ellipse(cx, cy + r * 0.15, r * 1.02, r * 0.8, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }

  private boya(g: CanvasRenderingContext2D, cx: number, cy: number, lado: number): void {
    const r = lado * 0.2;
    g.fillStyle = COLOR.boya;
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = COLOR.ola;
    g.fillRect(cx - r, cy - r * 0.18, r * 2, r * 0.36);
  }

  private remolino(g: CanvasRenderingContext2D, cx: number, cy: number, lado: number): void {
    g.strokeStyle = 'rgba(220, 240, 255, 0.75)';
    g.lineWidth = Math.max(1, lado * 0.045);
    const giro = this.tiempo * 3;
    for (let i = 0; i < 3; i++) {
      const r = lado * (0.14 + i * 0.12);
      g.beginPath();
      g.arc(cx, cy, r, giro + i, giro + i + Math.PI * 1.3);
      g.stroke();
    }
  }

  private ola(g: CanvasRenderingContext2D, cx: number, cy: number, lado: number): void {
    g.strokeStyle = COLOR.ola;
    g.lineWidth = Math.max(2, lado * 0.07);
    g.lineCap = 'round';
    for (const d of [-0.18, 0.08]) {
      g.beginPath();
      g.moveTo(cx - lado * 0.28, cy + lado * (d + 0.12));
      g.lineTo(cx, cy + lado * d);
      g.lineTo(cx + lado * 0.28, cy + lado * (d + 0.12));
      g.stroke();
    }
  }

  private meta(g: CanvasRenderingContext2D, x0: number, yy: number, lado: number, w: number): void {
    const n = w * 4;
    const t = lado / 4;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < 2; j++) {
        g.fillStyle = (i + j) % 2 ? COLOR.meta : '#222';
        g.fillRect(x0 + i * t, yy + lado - t * (j + 1), t, t);
      }
    }
  }

  private barco(g: CanvasRenderingContext2D, cx: number, cy: number, lado: number, casco: string, vela: string, alfa: number): void {
    g.save();
    g.globalAlpha = alfa;
    // El casco, en punta hacia arriba, con su estela.
    g.fillStyle = 'rgba(240, 248, 255, 0.35)';
    g.beginPath();
    g.moveTo(cx - lado * 0.2, cy + lado * 0.35);
    g.lineTo(cx + lado * 0.2, cy + lado * 0.35);
    g.lineTo(cx + lado * 0.32, cy + lado * 0.8);
    g.lineTo(cx - lado * 0.32, cy + lado * 0.8);
    g.closePath();
    g.fill();
    g.fillStyle = casco;
    g.beginPath();
    g.moveTo(cx, cy - lado * 0.42);
    g.quadraticCurveTo(cx + lado * 0.26, cy - lado * 0.05, cx + lado * 0.2, cy + lado * 0.36);
    g.lineTo(cx - lado * 0.2, cy + lado * 0.36);
    g.quadraticCurveTo(cx - lado * 0.26, cy - lado * 0.05, cx, cy - lado * 0.42);
    g.fill();
    g.fillStyle = vela;
    g.beginPath();
    g.moveTo(cx, cy - lado * 0.3);
    g.lineTo(cx + lado * 0.16, cy + lado * 0.2);
    g.lineTo(cx, cy + lado * 0.2);
    g.closePath();
    g.fill();
    g.restore();
  }

  private progreso(g: CanvasRenderingContext2D, W: number, H: number, tu: number, rival: number): void {
    const x = W * 0.82;
    const y0 = H * 0.18;
    const alto = H * 0.62;
    g.fillStyle = 'rgba(255, 246, 234, 0.25)';
    g.fillRect(x - 3, y0, 6, alto);
    const punto = (u: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y0 + alto * (1 - Math.min(1, Math.max(0, u))), Math.max(6, H * 0.012), 0, Math.PI * 2);
      g.fill();
    };
    punto(rival, COLOR.rival);
    punto(tu, COLOR.velaTuya);
  }

  dispose(): void {
    this.quitar?.();
  }
}
