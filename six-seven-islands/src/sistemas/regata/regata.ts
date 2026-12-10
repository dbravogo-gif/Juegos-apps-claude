// Subsistema «regata»: juega y dibuja la regata del gimnasio de Agua (core/regata.ts) cuando el juez
// da la salida (evento regata:empezar). Una capa a pantalla completa con un lienzo 2D: el canal visto
// desde arriba, que avanza hacia arriba, con tu barquillo abajo y el del aprendiz por su ruta.
// La física va a paso fijo (pasoFijo), determinista; el dibujo, una vez por fotograma.
// Solo teclado (CLAUDE.md del proyecto): ← y → para el rumbo.

import { BARCO, ancho, casillaEn, iniciarRegata, largo, pasoRegata, rumboExperto, rutaRival, type DefRegata, type EstadoRegata } from '../../core/regata';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Entrada } from '../entrada/entrada';
import type { Partida } from '../partida/partida';
import type { Render } from '../render/render';

/** Segundos de la cuenta atrás y de la pantalla del resultado. */
const CUENTA = 3;
const RESULTADO = 1.8;

/** Lo que se ve un momento sobre el barquillo: un choque, una ola, una boya o un remolino. */
interface Destello {
  texto: string;
  color: string;
  t: number;
}
const DURA_DESTELLO = 0.9;
const ORDINAL = ['primer', 'segundo', 'tercer'];

const COLOR = {
  orilla: '#2E2B29',
  orillaClara: '#45403B',
  piedra: '#3B3734',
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
  private destellos: Destello[] = [];
  /** De 1 a 0: el destello rojo de la pantalla al chocar. */
  private golpe = 0;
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
    // Lo que hace cada cosa del canal (probador, 2026-12-02: no nombraba boyas ni remolinos). Sin
    // teclas, que se pueden cambiar (autor, 2026-12-10); se abandona con «Volver».
    ayuda.textContent = 'Izquierda y derecha: rumbo · rocas: te paran · olas: te empujan · boyas y remolinos: te frenan · Volver: abandonar';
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
    this.destellos = [];
    this.golpe = 0;
    this.titulo.textContent = `Regata · tramo ${def.numero} de 3 · contra el ${ORDINAL[def.numero - 1] ?? ''} aprendiz`;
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
    // Esc, Z o X: se abandona y se vuelve a la orilla, como si se perdiera.
    if (this.entrada.consumir('cancelar')) {
      this.estado = { ...this.estado, fin: 'pierde' };
      this.resultado = 1;
      this.aviso.textContent = 'Abandonas la regata';
      return;
    }
    const d = this.entrada.direccion();
    const rumbo = this.piloto ? rumboExperto(this.def.tramo, this.estado) : d === 'o' ? -1 : d === 'e' ? 1 : 0;
    const antes = this.estado;
    this.estado = pasoRegata(this.def.tramo, this.estado, rumbo, h);
    this.notar(antes, this.estado);
    if (this.aviso.textContent === '¡Ya!' && this.estado.t > 0.8) this.aviso.textContent = '';
    if (this.estado.fin) {
      this.resultado = RESULTADO;
      const gana = this.estado.fin === 'gana';
      this.aviso.textContent = gana ? '¡Ganas la regata!' : 'El aprendiz llega antes';
      this.ctx.eventos.emit('sonido:tocar', { nombre: gana ? 'nivel' : 'choque' });
    }
  }

  /** Lo que acaba de pasar, para que se vea y se oiga: antes, solo temblaba el barco al chocar. */
  private notar(antes: EstadoRegata, ahora: EstadoRegata): void {
    const def = this.def!.tramo;
    const poner = (texto: string, color: string) => this.destellos.push({ texto, color, t: 0 });
    if (ahora.choques > this.choques) {
      this.choques = ahora.choques;
      this.golpe = 1;
      poner('¡Choque!', '#FF8A7A');
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'choque' });
      return;
    }
    const aqui = casillaEn(def, ahora.x, ahora.y);
    const cogido = ahora.enfriar > antes.enfriar;
    if (cogido && aqui === '^') {
      poner('¡Ola!', '#FFFFFF');
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'brillo' });
    } else if (cogido && aqui === 'o') {
      poner('Boya', '#FFB199');
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'golpe' });
    } else if (aqui === '@' && casillaEn(def, antes.x, antes.y) !== '@') {
      poner('Remolino', '#BFE6FF');
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'agua' });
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
    this.golpe = Math.max(0, this.golpe - dt * 2.5);
    for (const d of this.destellos) d.t += dt;
    this.destellos = this.destellos.filter((d) => d.t < DURA_DESTELLO);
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
    // La roca de basalto de las piscinas naturales: piedras redondeadas que pasan con el agua (antes,
    // rectángulos grises sobre un gris liso; probador, 2026-12-02).
    g.fillStyle = COLOR.orilla;
    g.fillRect(0, 0, W, H);
    const avance = e.y * lado;
    for (let i = 0; i < 60; i++) {
      const izq = i % 2 === 0;
      const dentro = ((i * 37) % 100) / 100;
      const ancho0 = x0 * (izq ? 1 : 1);
      const px = izq ? x0 - 0.15 * lado - dentro * Math.min(ancho0, lado * 3.2) : x0 + lado * w + 0.15 * lado + dentro * Math.min(W - x0 - lado * w, lado * 3.2);
      const py = (((i * 131 + avance) % (H + lado * 2)) + H + lado * 2) % (H + lado * 2) - lado;
      const r = lado * (0.18 + ((i * 17) % 7) * 0.035);
      g.fillStyle = i % 3 === 0 ? COLOR.orillaClara : COLOR.piedra;
      g.beginPath();
      g.ellipse(px, py, r * 1.3, r, (i % 5) * 0.6, 0, Math.PI * 2);
      g.fill();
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
    // El rival por su ruta y tu barquillo. Si el rival queda fuera de la pantalla, una flecha en el
    // borde dice dónde va y a cuántas filas (probador, 2026-12-02: se corría solo).
    const filaRival = Math.min(e.rivalY, largo(def) + 1);
    const xr = this.ruta[Math.min(this.ruta.length - 1, Math.floor(filaRival))] ?? w / 2;
    const yRival = filaEnPantalla(filaRival) - lado * 0.1;
    const xRival = x0 + (xr + 0.5) * lado;
    if (yRival < lado * 0.6 || yRival > H - lado * 0.6) this.fueraDePantalla(g, xRival, yRival < lado ? 'arriba' : 'abajo', filaRival - e.y, lado, H);
    else this.barco(g, xRival, yRival, lado, COLOR.rival, COLOR.velaRival, 0.95);
    const temblor = e.golpe > 0 ? Math.sin(this.tiempo * 60) * lado * 0.05 : 0;
    const xTuyo = x0 + (e.x + 0.5) * lado + temblor;
    // Estela de velocidad cuando va más rápido que de costumbre (tras coger una ola).
    if (e.v > BARCO.base + 0.4) {
      g.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      g.lineWidth = Math.max(2, lado * 0.05);
      for (const dx of [-0.32, 0, 0.32]) {
        g.beginPath();
        g.moveTo(xTuyo + dx * lado, baseY + lado * 0.45);
        g.lineTo(xTuyo + dx * lado * 1.3, baseY + lado * (0.85 + (e.v - BARCO.base) * 0.15));
        g.stroke();
      }
    }
    this.barco(g, xTuyo, baseY - lado * 0.1, lado, COLOR.tuyo, COLOR.velaTuya, 1);
    // Lo que acaba de pasar, sobre el barquillo, subiendo y apagándose.
    g.textAlign = 'center';
    g.font = `800 ${Math.round(lado * 0.42)}px system-ui, sans-serif`;
    for (const d of this.destellos) {
      const u = d.t / DURA_DESTELLO;
      g.globalAlpha = 1 - u;
      g.fillStyle = d.color;
      g.fillText(d.texto, xTuyo, baseY - lado * (0.8 + u * 0.9));
    }
    g.globalAlpha = 1;
    // El choque: un destello rojo en toda la pantalla, que se apaga en medio segundo.
    if (this.golpe > 0) {
      g.fillStyle = `rgba(226, 75, 59, ${0.28 * this.golpe})`;
      g.fillRect(0, 0, W, H);
    }
    // La barra de lo que falta: tú y el rival, con su leyenda y el tiempo.
    this.progreso(g, W, H, e.y / largo(def), e.rivalY / largo(def), e.t);
  }

  /** El rival fuera de la pantalla: una flecha en el borde, en su carril, con las filas que os separan. */
  private fueraDePantalla(g: CanvasRenderingContext2D, x: number, borde: 'arriba' | 'abajo', filas: number, lado: number, H: number): void {
    const y = borde === 'arriba' ? lado * 0.55 : H - lado * 0.55;
    const s = borde === 'arriba' ? -1 : 1;
    g.fillStyle = COLOR.rival;
    g.beginPath();
    g.moveTo(x, y + s * lado * 0.3);
    g.lineTo(x - lado * 0.22, y - s * lado * 0.05);
    g.lineTo(x + lado * 0.22, y - s * lado * 0.05);
    g.closePath();
    g.fill();
    g.font = `700 ${Math.round(lado * 0.26)}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.fillText(`aprendiz ${filas > 0 ? '+' : '−'}${Math.round(Math.abs(filas))}`, x, y - s * lado * 0.3);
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

  private progreso(g: CanvasRenderingContext2D, W: number, H: number, tu: number, rival: number, t: number): void {
    const x = W * 0.82;
    const y0 = H * 0.2;
    const alto = H * 0.56;
    const letra = Math.max(13, Math.round(H * 0.024));
    g.fillStyle = 'rgba(255, 246, 234, 0.25)';
    g.fillRect(x - 3, y0, 6, alto);
    g.fillStyle = '#FFF6EA';
    g.font = `700 ${letra}px system-ui, sans-serif`;
    g.textAlign = 'center';
    g.fillText('Meta', x, y0 - letra * 0.8);
    g.fillText(`${t.toFixed(1).replace('.', ',')} s`, x, y0 + alto + letra * 1.6);
    // Cada punto, con su nombre al lado (antes, dos puntos sin leyenda).
    g.textAlign = 'left';
    const punto = (u: number, color: string, nombre: string, dy: number) => {
      const y = y0 + alto * (1 - Math.min(1, Math.max(0, u)));
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y, Math.max(6, H * 0.012), 0, Math.PI * 2);
      g.fill();
      g.fillText(nombre, x + letra, y + letra * 0.35 + dy);
    };
    // Si van casi a la par, los nombres se separan para que no se pisen.
    const juntos = Math.abs(tu - rival) * alto < letra * 1.2;
    punto(rival, COLOR.rival, 'Aprendiz', juntos ? (rival >= tu ? -letra * 0.6 : letra * 0.6) : 0);
    punto(tu, COLOR.velaTuya, 'Tú', juntos ? (tu > rival ? -letra * 0.6 : letra * 0.6) : 0);
  }

  dispose(): void {
    this.quitar?.();
  }
}
