// Subsistema «depuracion»: los ganchos de prueba de window.__JUEGO__ y el panel de ajustes.
// El panel sale en desarrollo y, en la web publicada, con ?depurar: así el autor puede medir
// los FPS en su iPhone, que es donde valen.

import { Frustum, Matrix4, type InstancedMesh, type Mesh, type Object3D } from 'three';
import { crearCriatura } from '../../core/criatura';
import { crearRng } from '../../core/rng';
import { DATOS_COMBATE_PRUEBA } from '../../data/combate-prueba';
import type { Red } from '../red/red';
import { CALIDADES, type NivelCalidad } from '../../motor/calidad';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Contadores, Render } from '../render/render';

export interface EstadoVisible {
  fotograma: number;
  pasos: number;
  modo: string;
  zona: string | null;
  posicion: { x: number; y: number } | null;
  /** Dónde se dibuja el jugador (en casillas del mundo), para medir lo fluido que va. */
  jugador: { x: number; z: number } | null;
  condiciones: string[];
  calidad: NivelCalidad;
  backend: string;
  /** Todo lo que resume «partida» (sala, inicial, diálogo abierto…), o null en la vitrina. */
  partida: unknown;
}

export interface GanchosJuego {
  estado(): EstadoVisible;
  /** La presencia en línea (sistemas/red): cómo va la conexión, quién juega y a quién se ve. */
  enLinea(): {
    estado: string;
    fallo: string;
    lista: { uid: string; nombre: string; donde: string; yo: boolean; victorias: number }[];
    vistos: string[];
    /** El reto 1 contra 1 en marcha (O3), si lo hay. */
    reto: { uid: string; nombre: string; esperando: boolean } | null;
  } | null;
  /** Reta a otro que juega, por su nombre o al primero (como «Retar» en el menú «En línea»). */
  retar(nombre?: string): void;
  semilla(n: number | string): void;
  poner(estado: unknown): void;
  /** Viaja en barco a otra isla, como al decir que sí al marinero (recarga la página). */
  viajar(isla: number): void;
  /** Empieza un combate contra una salvaje de esa especie y nivel; `fondo`, con ese fondo pintado
   *  (de cualquier isla); `dobles`, dos contra dos contra dos de ella, con tu primera repetida de amiga;
   *  `brillante`, con sus colores de brillante. */
  salvaje(especie: string, nivel?: number, op?: { fondo?: string; dobles?: boolean; brillante?: boolean }): void;
  probarEvolucion(tipo: string): void;
  /** Que una especie enseñe un ataque a un nivel: para ver la pantalla de olvidar un ataque. */
  ensenar(especie: string, nivel: number, movimiento: string): void;
  /** La regata en curso: el piloto experto lleva el rumbo (`true`) o lo lleva quien juega. */
  pilotoRegata(experto: boolean): void;
  /** Los últimos efectos de sonido pedidos, del más viejo al más nuevo. */
  sonidos(): string[];
  contadores(): Contadores;
  /** Triángulos visibles por grupo de la escena (los hijos directos, por nombre o tipo): para buscar qué pesa. */
  triangulosPorGrupo(soloEnCamara?: boolean): Record<string, number>;
  calidad(nivel: NivelCalidad): void;
}

declare global {
  interface Window {
    __JUEGO__?: GanchosJuego;
  }
}

/** Un subsistema que sabe cargar un estado y resumir el suyo («partida»). */
interface ConPoner {
  poner(estado: unknown): void;
}
interface ConVisible {
  visible(): { modo: string; zona: string; posicion: { x: number; y: number }; condiciones: string[] };
}

export class Depuracion implements Subsistema {
  static readonly id = 'depuracion';
  static readonly deps: readonly string[] = ['render'];

  private panel: HTMLElement | null = null;
  private texto: HTMLElement | null = null;
  private render!: Render;
  private acumulado = 0;
  private fotogramas = 0;

  init(ctx: Ctx): void {
    this.render = ctx.get<Render>('render');
    const cambiarCalidad = (nivel: NivelCalidad) => {
      if (!CALIDADES[nivel]) throw new Error(`Nivel de calidad desconocido: «${nivel}»`);
      ctx.config.calidad = CALIDADES[nivel];
      ctx.eventos.emit('calidad:cambio', { nivel });
    };

    window.__JUEGO__ = {
      estado: () => {
        const p = ctx.tiene('partida') ? ctx.get<Subsistema & ConVisible>('partida').visible() : null;
        return {
          fotograma: ctx.tiempo.fotograma,
          pasos: ctx.tiempo.pasos,
          modo: p?.modo ?? 'vitrina',
          zona: p?.zona ?? null,
          posicion: p?.posicion ?? null,
          jugador: ctx.tiene('personaje') ? (({ x, z }) => ({ x, z }))(ctx.get<Subsistema & { posicion: { x: number; z: number } }>('personaje').posicion) : null,
          condiciones: p?.condiciones ?? [],
          calidad: ctx.config.calidad.nivel,
          backend: this.render.backend,
          partida: p,
        };
      },
      enLinea: () => {
        if (!ctx.tiene('red')) return null;
        const red = ctx.get<Red>('red');
        const vistos = ctx.tiene('personaje') ? ctx.get<Subsistema & { otrosPresentes(): string[] }>('personaje').otrosPresentes() : [];
        return { estado: red.estado, fallo: red.fallo, lista: red.lista(), vistos, reto: red.retos?.conQuien ?? null };
      },
      retar: (nombre) => {
        const red = ctx.get<Red>('red');
        const q = red.lista().find((x) => !x.yo && (nombre === undefined || x.nombre === nombre));
        if (!q || !red.retos) throw new Error(`No hay nadie en línea llamado «${nombre}»`);
        void red.retos.retar(q.uid, q.nombre);
      },
      semilla: (n) => {
        ctx.rng.s = crearRng(n).s;
      },
      poner: (estado) => {
        if (!ctx.tiene('partida')) throw new Error('En la vitrina no hay partida');
        ctx.get<Subsistema & ConPoner>('partida').poner(estado);
      },
      viajar: (isla) => {
        if (!ctx.tiene('partida')) throw new Error('En la vitrina no hay partida');
        ctx.get<Subsistema & { viajar(n: number): void }>('partida').viajar(isla);
      },
      pilotoRegata: (experto) => {
        if (!ctx.tiene('regata')) throw new Error('No hay regata');
        ctx.get<Subsistema & { piloto: boolean }>('regata').piloto = experto;
      },
      sonidos: () => (ctx.tiene('sonido') ? [...ctx.get<Subsistema & { sonados: string[] }>('sonido').sonados] : []),
      // Combate contra una salvaje cualquiera, para ver una criatura nueva y su tamaño.
      salvaje: (especie, nivel = 5, op = {}) => {
        if (!DATOS_COMBATE_PRUEBA.especies[especie]) throw new Error(`Especie desconocida: «${especie}»`);
        const una = () => Object.assign(crearCriatura(DATOS_COMBATE_PRUEBA, especie, nivel, ctx.rng), op.brillante ? { brillante: true } : {});
        ctx.eventos.emit('encuentro:inicio', { salvajes: op.dobles ? [una(), una()] : [una()], visible: false, fondo: op.fondo, dobles: op.dobles });
      },
      // La escena de evolución de un tipo, aunque aún no haya criaturas de él (como en el menú de desarrollador).
      probarEvolucion: (tipo) => {
        if (!ctx.tiene('partida')) throw new Error('En la vitrina no hay partida');
        ctx.get<Subsistema & { probarEvolucion(t: string): void }>('partida').probarEvolucion(tipo);
      },
      ensenar: (especie, nivel, movimiento) => {
        const e = DATOS_COMBATE_PRUEBA.especies[especie];
        if (!e || !DATOS_COMBATE_PRUEBA.movimientos[movimiento]) throw new Error(`No existe «${especie}» o «${movimiento}»`);
        e.aprende.push({ nivel, movimiento });
      },
      contadores: () => this.render.contadores(),
      triangulosPorGrupo: (soloEnCamara = false) => {
        const r: Record<string, number> = {};
        const cam = ctx.camara;
        cam.updateMatrixWorld();
        const vista = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
        const visible = (o: Object3D): boolean => o.visible && (!o.parent || visible(o.parent));
        for (const hijo of ctx.escena.children) {
          let t = 0;
          hijo.traverse((o) => {
            const g = (o as Mesh).isMesh && visible(o) && (!soloEnCamara || !o.frustumCulled || vista.intersectsObject(o)) ? (o as Mesh).geometry : null;
            if (!g) return;
            const n = g.index ? g.index.count / 3 : (g.getAttribute('position')?.count ?? 0) / 3;
            t += n * ((o as InstancedMesh).isInstancedMesh ? (o as InstancedMesh).count : 1);
          });
          if (t) r[`${hijo.name || hijo.type}#${hijo.id}`] = Math.round(t);
        }
        return r;
      },
      calidad: cambiarCalidad,
    };

    const conPanel = import.meta.env.DEV || new URLSearchParams(location.search).has('depurar');
    if (conPanel) this.crearPanel(ctx, cambiarCalidad);
  }

  private crearPanel(ctx: Ctx, cambiarCalidad: (n: NivelCalidad) => void): void {
    const panel = document.createElement('div');
    panel.className = 'panel-depuracion';
    const selector = document.createElement('select');
    selector.setAttribute('aria-label', 'Calidad');
    for (const nivel of Object.keys(CALIDADES) as NivelCalidad[]) {
      const opcion = document.createElement('option');
      opcion.value = nivel;
      opcion.textContent = `Calidad ${nivel}`;
      opcion.selected = nivel === ctx.config.calidad.nivel;
      selector.append(opcion);
    }
    selector.addEventListener('change', () => cambiarCalidad(selector.value as NivelCalidad));
    const texto = document.createElement('pre');
    panel.append(selector, texto);
    document.body.append(panel);
    this.panel = panel;
    this.texto = texto;
  }

  actualizar(dt: number, ctx: Ctx): void {
    if (!this.texto) return;
    // En tiempo real: con el juego a ×2, `dt` viene doblado.
    this.acumulado += dt / ctx.tiempo.escala;
    this.fotogramas++;
    // El texto se rehace dos veces por segundo, no en cada fotograma.
    if (this.acumulado < 0.5) return;
    const c = this.render.contadores();
    const fps = Math.round(this.fotogramas / this.acumulado);
    this.texto.textContent =
      `${c.backend} · ${fps} FPS · densidad ${c.densidad}\n` +
      `llamadas ${c.llamadas} · triángulos ${c.triangulos}\n` +
      `geometrías ${c.geometrias} · texturas ${c.texturas} (${c.memoriaTexturasMB} MB)`;
    this.acumulado = 0;
    this.fotogramas = 0;
  }

  dispose(): void {
    this.panel?.remove();
    delete window.__JUEGO__;
  }
}
