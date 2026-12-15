// Subsistema «drama»: lo que se ve de las escenas de revelación (core/drama.ts; autor, 2026-12-14). Un
// velo oscuro sobre el juego, por debajo de la interfaz, con agujeros de luz: uno alrededor del jugador
// y otro por cada foco encendido, que además pinta un cono de luz en la sala. Encima de todo, el rótulo
// grande con el nombre de quien espera. La penumbra de las salas (los pisos de la Liga, la cima) vive
// aquí también: se va sola al cumplirse su condición. El temblor y la cámara los lleva «camara»; quién
// aparece y cómo se gira, «personaje». Las reglas y el reloj son de «partida».

import { AdditiveBlending, CylinderGeometry, Mesh, MeshBasicNodeMaterial, Vector3, type Group } from 'three/webgpu';
import { crearAliento, type Aliento } from '../../arte/aliento';
import { alturaDe } from '../../arte/alturas';
import { figuraCriatura } from '../../arte/criaturas3d';
import { altoCompanera } from '../../arte/escala-criaturas';
import { oscuridadDe, vista, type PasoEscena } from '../../core/drama';
import { MODELO_DE } from '../../data/combate-prueba';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Personaje } from '../personaje/personaje';

/** El radio de luz del jugador y el de un foco, en píxeles a 800 de alto (se escalan con la ventana). */
const RADIO_JUGADOR = 92;
const RADIO_FOCO = 125;
/** Lo que tarda en irse la penumbra al acabar una escena (las luces de la sala que suben). */
const SUBIR_LUCES = 1.6;
/** El cono de luz de un foco: alto y opacidad cuando la sala está a oscuras. */
const ALTO_CONO = 6;
const OPACIDAD_CONO = 0.16;

export class Drama implements Subsistema {
  static readonly id = 'drama';
  static readonly deps: readonly string[] = ['render', 'partida', 'personaje'];

  private partida!: Partida;
  private personaje!: Personaje;
  private velo!: HTMLCanvasElement;
  private lienzo!: CanvasRenderingContext2D;
  private rotulo!: HTMLDivElement;
  private quitar: (() => void)[] = [];
  /** La oscuridad ahora y a la que se va, y a qué ritmo (por segundo). */
  private nivel = 0;
  private objetivo = 0;
  private ritmo = 1;
  private enEscena = false;
  /** El puzle de glifos que arde en la escena de ahora (se calma al acabar). */
  private glifos = '';
  private zona = '';
  /** Los focos encendidos (en el mundo) y sus conos. */
  private focos: Vector3[] = [];
  private conos: Mesh[] = [];
  private conoGeo = new CylinderGeometry(0.18, 1.05, ALTO_CONO, 20, 1, true).translate(0, ALTO_CONO / 2, 0);
  private conoMat = new MeshBasicNodeMaterial({ color: '#FFE2A8', transparent: true, opacity: OPACIDAD_CONO, depthWrite: false, blending: AdditiveBlending });
  private tRotulo = -1;
  private punto = new Vector3();
  /** Tu criatura que echa su aliento (Hieltitan): su figura, el efecto, de dónde a dónde y su reloj. */
  private aliento: { fig: Group | null; efecto: Aliento; boca: Vector3; blanco: Vector3; dura: number; t: number; saliendo: number } | null = null;

  init(ctx: Ctx): void {
    this.partida = ctx.get<Partida>('partida');
    this.personaje = ctx.get<Personaje>('personaje');
    this.velo = document.createElement('canvas');
    this.velo.className = 'drama-velo';
    this.velo.hidden = true;
    this.lienzo = this.velo.getContext('2d')!;
    this.rotulo = document.createElement('div');
    this.rotulo.className = 'rotulo';
    this.rotulo.innerHTML = '<div class="rotulo-titulo"></div><div class="rotulo-sub"></div>';
    document.body.append(this.velo, this.rotulo);
    this.quitar.push(
      () => this.velo.remove(),
      () => this.rotulo.remove(),
      ctx.eventos.on('drama:empieza', () => (this.enEscena = true)),
      ctx.eventos.on('drama:fin', () => {
        this.enEscena = false;
        this.personaje.arderGlifos(this.glifos, false);
        if (this.aliento) this.aliento.saliendo = 0;
        // Las luces de la sala suben despacio (en la cima, mientras habla el campeón).
        this.objetivo = this.penumbra();
        this.ritmo = Math.max(0.05, Math.abs(this.nivel - this.objetivo)) / SUBIR_LUCES;
      }),
      ctx.eventos.on('drama:paso', ({ paso, zona }) => this.paso(paso, zona, ctx)),
      // El rótulo no se queda encima de lo que se habla (probador, 2026-12-15).
      ctx.eventos.on('dialogo:abrir', () => this.quitarRotulo()),
    );
  }

  /** La penumbra de donde está el jugador, con lo que se ha cumplido hasta ahora. */
  private penumbra(): number {
    return oscuridadDe(this.partida.datos.penumbras ?? [], this.partida.estado.dentro ?? undefined, this.partida.estado.condiciones);
  }

  /** Una casilla de la zona (o sala) `zona`, en el mundo, a la altura del suelo del jugador. */
  private enMundo(zona: string, x: number, y: number, destino: Vector3): Vector3 | null {
    const m = this.partida.interiores.get(zona) ?? this.partida.activo();
    const z = m.zonas.get(zona);
    if (!z) return null;
    return destino.set(z.origen.x + x, this.personaje.posicionJugador().y, z.origen.y + y);
  }

  private encender(zona: string, x: number, y: number, ctx: Ctx): void {
    const p = this.enMundo(zona, x, y, new Vector3());
    if (!p) return;
    this.focos.push(p);
    const cono = new Mesh(this.conoGeo, this.conoMat);
    cono.position.copy(p);
    cono.renderOrder = 5;
    ctx.escena.add(cono);
    this.conos.push(cono);
  }

  private apagarTodo(ctx: Ctx): void {
    for (const c of this.conos) ctx.escena.remove(c);
    this.conos = [];
    this.focos = [];
  }

  private paso(p: PasoEscena, zona: string, ctx: Ctx): void {
    switch (p.tipo) {
      case 'luz':
        this.objetivo = p.nivel;
        this.ritmo = p.segundos > 0 ? Math.max(0.05, Math.abs(this.nivel - p.nivel)) / p.segundos : Infinity;
        break;
      case 'foco':
        this.encender(zona, p.x, p.y, ctx);
        break;
      case 'girar':
        this.personaje.orientar(p.personaje, p.mira);
        break;
      case 'aparecer':
        this.personaje.aparecer(p.personaje, p.como, p.segundos);
        break;
      case 'fundir':
        this.personaje.fundir(p.personaje, p.segundos);
        break;
      case 'aliento':
        this.echarAliento(p.de, p.hacia, p.segundos, zona, ctx);
        break;
      case 'glifos':
        this.glifos = p.puzle;
        this.personaje.arderGlifos(p.puzle, true);
        break;
      case 'sonido':
        ctx.eventos.emit('sonido:tocar', { nombre: p.nombre });
        break;
      case 'rotulo': {
        const amigo = this.partida.amigos.amigo ?? 'Tu amigo';
        this.rotulo.querySelector('.rotulo-titulo')!.textContent = p.titulo.replace('{amigo}', amigo);
        this.rotulo.querySelector('.rotulo-sub')!.textContent = p.subtitulo ?? '';
        this.rotulo.classList.remove('saliendo');
        this.rotulo.classList.add('visible');
        this.tRotulo = p.segundos;
        break;
      }
      default:
        break;
    }
  }

  /**
   * Tu criatura de ese tipo sale junto al blanco, a tu lado, y le echa su aliento: primero
   * aparece con un saltito y luego el chorro dura `segundos`.
   */
  private echarAliento(tipo: string, hacia: string, segundos: number, zona: string, ctx: Ctx): void {
    const c = this.partida.criaturaDeTipo(tipo);
    const m = this.partida.interiores.get(zona) ?? this.partida.activo();
    const def = m.zonas.get(zona)?.personajes.find((q) => q.id === hacia);
    const modelo = c && MODELO_DE[c.especie];
    const blanco = def && this.enMundo(zona, def.x, def.y, new Vector3());
    if (!c || !modelo || !blanco) return;
    const jugador = this.personaje.posicionJugador();
    const dx = jugador.x - blanco.x;
    const dz = jugador.z - blanco.z;
    const [ux, uz] = Math.abs(dx) >= Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1];
    // En diagonal delante del blanco, a tu lado: justo delante quedaba detrás de ti o encima.
    const sitio = new Vector3(blanco.x + ux + Math.abs(uz), jugador.y, blanco.z + uz + Math.abs(ux));
    const alto = altoCompanera(alturaDe(c.especie));
    const efecto = crearAliento();
    ctx.escena.add(efecto.raiz);
    const haciaBlanco = new Vector3(blanco.x - sitio.x, 0, blanco.z - sitio.z).normalize();
    const boca = sitio.clone().addScaledVector(haciaBlanco, 0.45).setY(sitio.y + alto * 0.55);
    blanco.y += 1.1;
    const a = { fig: null as Group | null, efecto, boca, blanco, dura: segundos, t: 0, saliendo: -1 };
    this.aliento = a;
    void figuraCriatura(modelo, 'color', alto).then((f) => {
      if (this.aliento !== a) return;
      f.position.copy(sitio);
      f.rotation.y = Math.atan2(haciaBlanco.x, haciaBlanco.z);
      f.scale.setScalar(0.01);
      ctx.escena.add(f);
      a.fig = f;
    });
  }

  /** El aliento avanza: la criatura aparece, echa el chorro, y al acabar la escena se encoge y se va. */
  private avanzarAliento(dt: number, ctx: Ctx): void {
    const a = this.aliento!;
    a.t += dt;
    const APARECE = 0.35;
    const echa = a.saliendo < 0 && a.t > APARECE && a.t < APARECE + a.dura;
    a.efecto.actualizar(dt, a.boca, a.blanco, echa);
    if (a.fig) {
      const k = Math.min(1, a.t / APARECE);
      let s = Math.max(0.01, 1 - (1 - k) ** 3 + 0.15 * Math.sin(k * Math.PI));
      if (a.saliendo >= 0) {
        a.saliendo += dt;
        s *= Math.max(0, 1 - a.saliendo / 0.3);
      }
      a.fig.scale.setScalar(Math.max(0.01, s));
    }
    if (a.saliendo >= 0.3) {
      a.fig?.removeFromParent();
      ctx.escena.remove(a.efecto.raiz);
      a.efecto.dispose();
      this.aliento = null;
    }
  }

  actualizar(dt: number, ctx: Ctx): void {
    if (this.aliento) this.avanzarAliento(dt, ctx);
    const zona = this.partida.estado.zona;
    if (zona !== this.zona) {
      // En otra zona, sin focos ni escena: la penumbra de la nueva, de golpe (se entra a oscuras).
      this.zona = zona;
      this.apagarTodo(ctx);
      this.objetivo = this.nivel = this.penumbra();
      const pen = (this.partida.datos.penumbras ?? []).find((q) => q.sala === zona);
      if (pen && this.nivel > 0) for (const f of pen.focos ?? []) this.encender(zona, f.x, f.y, ctx);
    }
    if (!this.enEscena && this.objetivo !== this.penumbra() && this.nivel === this.objetivo) this.objetivo = this.penumbra();
    // Quien espera de otra manera antes de su escena (el campeón, de espaldas).
    for (const e of this.partida.datos.escenas ?? []) {
      if (e.zona !== zona || !e.antes || this.partida.estado.condiciones.includes(vista(e.id))) continue;
      if (this.enEscena) continue;
      for (const a of e.antes) this.personaje.orientar(a.personaje, a.mira);
    }
    // La oscuridad va hacia su objetivo a su ritmo.
    const d = this.objetivo - this.nivel;
    const paso = this.ritmo * dt;
    this.nivel = Math.abs(d) <= paso ? this.objetivo : this.nivel + Math.sign(d) * paso;
    // El rótulo: dura lo suyo y se va.
    if (this.tRotulo >= 0) {
      this.tRotulo -= dt;
      if (this.tRotulo < 0) this.quitarRotulo();
    }
    const modo = this.partida.modo;
    const visible = this.nivel > 0.01 && modo !== 'combate' && modo !== 'titulo';
    this.velo.hidden = !visible;
    // Los conos se apagan a la vez que sube la luz de la sala.
    this.conoMat.opacity = OPACIDAD_CONO * Math.min(1, this.nivel / 0.5);
    for (const c of this.conos) c.visible = visible;
    if (visible) this.pintar(ctx);
  }

  private quitarRotulo(): void {
    if (!this.rotulo.classList.contains('visible')) return;
    this.tRotulo = -1;
    this.rotulo.classList.remove('visible');
    this.rotulo.classList.add('saliendo');
  }

  /** El velo: negro con agujeros suaves alrededor del jugador y de cada foco, que además da algo de calor. */
  private pintar(ctx: Ctx): void {
    const w = innerWidth;
    const h = innerHeight;
    if (this.velo.width !== w || this.velo.height !== h) {
      this.velo.width = w;
      this.velo.height = h;
    }
    const g = this.lienzo;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, w, h);
    g.fillStyle = `rgba(6, 7, 16, ${this.nivel.toFixed(3)})`;
    g.fillRect(0, 0, w, h);
    const escala = h / 800;
    const agujeros: [Vector3, number][] = [[this.punto.copy(this.personaje.posicionJugador()).setY(this.punto.y + 0.5), RADIO_JUGADOR * escala]];
    for (const f of this.focos) agujeros.push([f.clone().setY(f.y + 0.6), RADIO_FOCO * escala]);
    g.globalCompositeOperation = 'destination-out';
    for (const [p, r] of agujeros) {
      p.project(ctx.camara);
      if (p.z > 1) continue;
      const x = (p.x * 0.5 + 0.5) * w;
      const y = (-p.y * 0.5 + 0.5) * h;
      const grad = g.createRadialGradient(x, y, r * 0.3, x, y, r);
      grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  dispose(): void {
    for (const q of this.quitar) q();
    this.conoGeo.dispose();
    this.conoMat.dispose();
  }
}
