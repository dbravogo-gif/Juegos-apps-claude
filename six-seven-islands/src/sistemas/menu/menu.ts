// Subsistema «menu»: el menú de pausa, con Z o Esc mientras se explora, y la tienda.
//
// Diseño del autor (2026-11-12):
// - Menú de pausa: un degradado oscuro de izquierda (menos transparente) a derecha (casi nada),
//   que deja ver el juego. A la derecha, las opciones en una sola columna; a la izquierda, sobre
//   lo oscuro, lo que toca: el equipo, la ficha de una criatura, la mochila, el medallero, el mapa…
// - Equipo: el menú de equipo de siempre. Una rejilla de seis huecos; al elegir una criatura,
//   Datos (su ficha completa), Mover (cambiarla de sitio) y Objeto (usarle algo de la mochila).
// - Mochila: una mochila dibujada cuyos bolsillos son sus secciones (botiquín, cubos, objetos
//   clave y técnicas); ← y → cambian de bolsillo.
// - Tienda (y los menús de su estilo, como confirmar una compra): todo transparente salvo las
//   opciones, a la izquierda.
//
// La tienda (F17) se abre al acabar de hablar con el tendero: cada compra se confirma (×1 o ×5),
// para no comprar sin querer al venir pulsando E desde el diálogo. Todo con el teclado: flechas
// para elegir, A (o E, Enter, Espacio) para confirmar y X (o Z, Esc) para volver.

import { GuiaCriaturas } from './guia-criaturas';
import { crearCriatura, curarDelTodo, nombreDe, objetoUtil, puedeAprenderTecnica, usarObjeto } from '../../core/criatura';
import { transformarCriatura } from '../../core/combate';
import { calcularEstadisticas, vidaMaxima } from '../../core/estadisticas';
import { exportarCodigo, importarCodigo, type Guardado } from '../../core/guardado';
import { cajasVisibles, moverCriatura, type Lugar } from '../../core/caja';
import { dibujarCaja, lugarDe, moverCursor, posicionInicial, type Direccion, type Posicion } from './pantalla-caja';
import { PRECIO_RECORDAR, discoParaSiempre, enVenta, enVentaEspecial, seGastaAlEnsenar } from '../../core/economia';
import { ESTADISTICAS, type Criatura, type Estadistica } from '../../core/modelo';
import { CONTROLES, POR_DEFECTO, asignar, guardarTeclas, nombreTecla, resumenControles, teclaValida, type Control } from '../entrada/controles';
import { guardarVelocidad, leerVelocidad, siguienteVelocidad, textoVelocidad } from './velocidad';
import { guardarMargen, leerMargen, siguienteMargen, textoMargen } from './tope';
import { GIMNASIOS } from '../../data/gimnasios';
import { topeDeNivel } from '../../core/tope-nivel';
import { aprenderMovimiento, evolucionesPosibles, expParaNivel, movimientosDelNivel, recordables, repartirMovimientos } from '../../core/progreso';
import { fichaAtaque } from '../../core/describir';
import { svgMochila } from '../../arte/mochila';
import { svgPintadera } from '../../arte/pintaderas';
import { rutaMiniatura } from '../../arte/miniaturas';
import { miniaturaBrillante, miniaturaBrillanteHecha } from '../../arte/brillo';
import { ALTURAS_REVISADAS, alturaDe, borrarCambiosAltura, cambiosAltura, lineaDe, ponerAltura, textoCambios } from '../../arte/alturas';
import { ESCALA_MAXIMA, ESCALA_MAXIMA_TUYA, escalaPorAltura } from '../../arte/escala-criaturas';
import { BOLSILLOS, bolsilloDe } from '../../data/bolsillos';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../../data/combate-prueba';
import { ISLAS } from '../../data/islas';
import { MEDALLAS, medallasGanadas, nombreVisible } from '../../data/medallas';
import { TIPOS } from '../../data/tipos';
import { dibujarPlano } from '../mapa/dibujo';
import { planoIsla, type Plano } from '../mapa/plano';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Entrada } from '../entrada/entrada';
import type { Partida } from '../partida/partida';
import type { Red } from '../red/red';
import { EFECTOS, sonidoActivo, type NombreEfecto } from '../sonido/sonido';
import { EFECTOS_CANDIDATOS, candidatos } from '../sonido/efectos-grabados';

type Pantalla =
  | 'cerrado'
  | 'principal'
  | 'guia'
  | 'guia-3d'
  | 'equipo'
  | 'criatura'
  | 'datos'
  | 'vitrina'
  | 'mover'
  | 'mochila'
  | 'objetivo'
  | 'medallero'
  | 'mapa'
  | 'opciones'
  // Quién juega en línea y dónde (ONLINE.md, O2).
  | 'enlinea'
  | 'exportar'
  | 'importar'
  | 'sustituir'
  | 'sonidos'
  // Las teclas de cada control (autor, 2026-12-10).
  | 'controles'
  | 'nueva'
  | 'tienda'
  | 'compra'
  | 'olvidar'
  | 'olvidar-si'
  // Los servicios de las casas (PLAN-INTERIORES.md): elegir criatura, recordar un ataque y el mote.
  | 'servicio'
  // El barco: a qué isla ya desbloqueada se va (autor, 2026-12-13).
  | 'barco'
  | 'recordar'
  | 'mote'
  // La caja del refugio, en su ordenador (autor, 2026-12-11).
  | 'caja-refugio'
  | 'salir'
  | 'desarrollador'
  | 'dev-zona'
  | 'dev-isla'
  | 'dev-criatura'
  | 'dev-evolucion'
  | 'dev-nivel'
  // El medidor de alturas y el texto de sus cambios para el chat (autor, 2026-12-11).
  | 'dev-alturas'
  | 'dev-alturas-copiar';

/** Las pantallas con el estilo de la tienda: sin fondo y con las opciones a la izquierda. */
const ESTILO_TIENDA: ReadonlySet<Pantalla> = new Set(['tienda', 'compra']);
/** Las pantallas en que se elige en la rejilla del equipo (con las cuatro flechas), no en la columna. */
const REJILLA: ReadonlySet<Pantalla> = new Set(['equipo', 'mover', 'objetivo']);
/** Las que enseñan la rejilla del equipo a la izquierda. */
const CON_REJILLA: ReadonlySet<Pantalla> = new Set(['equipo', 'criatura', 'mover', 'objetivo']);
/** A dónde vuelve Esc desde cada pantalla (las que no salen aquí cierran el menú; la mochila, aparte). */
/** Lo más largo que puede ser un mote. */
export const LARGO_MOTE = 12;

const ATRAS: Partial<Record<Pantalla, Pantalla>> = {
  recordar: 'servicio',
  mote: 'servicio',
  equipo: 'principal',
  criatura: 'equipo',
  datos: 'equipo',
  vitrina: 'datos',
  mover: 'equipo',
  objetivo: 'mochila',
  medallero: 'principal',
  mapa: 'principal',
  opciones: 'principal',
  enlinea: 'principal',
  exportar: 'opciones',
  importar: 'opciones',
  sustituir: 'opciones',
  sonidos: 'opciones',
  controles: 'opciones',
  nueva: 'opciones',
  compra: 'tienda',
  salir: 'principal',
  desarrollador: 'principal',
  'dev-zona': 'desarrollador',
  'dev-isla': 'desarrollador',
  'dev-criatura': 'desarrollador',
  'dev-evolucion': 'desarrollador',
  'dev-nivel': 'dev-criatura',
  'dev-alturas': 'desarrollador',
  'dev-alturas-copiar': 'desarrollador',
};
/** Cuántas especies se ven a la vez en «Añadir una criatura» del modo desarrollador. */
const POR_PAGINA = 9;
/** Los niveles que se ofrecen al añadir una criatura (con los de evolución de las iniciales). */
const NIVELES_DEV = [5, 10, 15, 16, 20, 30, 34, 40, 50] as const;
/** Las pantallas en las que se recuerda la opción elegida, para volver a ella al regresar. */
const CON_VUELTA: ReadonlySet<Pantalla> = new Set(['principal', 'opciones', 'tienda', 'equipo']);

/** Al abrirse el menú o la tienda, pasos fijos (0,4 s) en que Enter y E no eligen: la pulsación que cerraba el diálogo no compra. */
const ESPERA_AL_ABRIR = 24;

const TIPO = new Map<string, { nombre: string; color: number }>(TIPOS.map((t) => [t.id, t]));
const css = (color: number) => `#${color.toString(16).padStart(6, '0')}`;
const NOMBRE_ESTADISTICA: Record<Estadistica, string> = {
  vida: 'Vida',
  fuerza: 'Fuerza',
  escudo: 'Escudo',
  magia: 'Magia',
  resMagica: 'Res. mágica',
  celeridad: 'Celeridad',
};
const NOMBRE_ESTADO: Record<string, string> = { quemado: 'Quemada', dormido: 'Dormida', paralizado: 'Paralizada', envenenado: 'Envenenada', intoxicado: 'Intoxicada', colera: 'En cólera' };
const NOMBRE_CATEGORIA: Record<string, string> = { fisico: 'Física', magico: 'Mágica', estado: 'Estado' };
/** Cómo se llama cada efecto de sonido en «Probar sonidos». */
// null: una pieza que solo suena debajo de otra; no sale en «Probar sonidos».
/** Los efectos grabados candidatos (src/assets/efectos/<efecto>/<letra>.mp3). */
const CANDIDATOS = candidatos(import.meta.glob<string>('../../assets/efectos/*/*.{mp3,ogg,wav}', { eager: true, query: '?url', import: 'default' }));
const NOMBRE_EFECTO: Record<NombreEfecto, string | null> = {
  seleccion: 'Mover el cursor',
  confirmar: 'Aceptar',
  atras: 'Volver',
  hablar: 'Hablar',
  puerta: 'Puerta',
  hierba: 'Pisar hierba alta',
  malpais: 'Pisar el malpaís',
  pisada: null,
  arena: 'Pisar arena de duna',
  agua: 'Bucear en Radazul',
  objeto: 'Encontrar un objeto',
  encuentro: 'Empieza una evolución',
  exclamacion: 'Un entrenador te ve',
  salida: 'Viajar, aspas y evolución',
  ataque: 'Ataque',
  golpe: 'Golpe',
  eficaz: 'Es eficaz',
  pocoEficaz: 'Es poco eficaz',
  debilitado: 'Debilitada',
  lanzar: 'Lanzar el cubo',
  sacudida: 'El cubo se sacude',
  captura: 'Captura',
  evolucion: 'Evoluciona (grabado)',
  inicioCombate: 'Empieza un combate de entrenador (grabado)',
  escapa: 'Se escapa',
  nivel: 'Sube de nivel',
  curar: 'Curar',
  comprar: 'Comprar',
  huir: 'Huir',
  choque: 'Chocar con una pared',
  fallo: 'Fallar un ataque',
  medalla: 'Ganar una pintadera',
  metal: 'Metal contra metal (evolución de Acero)',
  chasquido: null,
  rayo: 'Rayo (evolución de Eléctrico)',
  retumbo: null,
  foco: 'Foco que se enciende (Liga)',
  zumbidoFoco: null,
  focoGrande: 'Foco grande (la cima de la Liga)',
  campeon: 'El campeón se da la vuelta',
  terremoto: 'Terremoto (Quetzaón)',
  rugido: 'Rugido de legendaria',
  'gruñido': null,
  ventolera: 'Ventolera',
  susurro: 'Susurro',
  glifo: 'Glifo que se enciende (Quetzaón)',
  glifosApagan: 'Los glifos se apagan',
  llamarada: 'Llamarada (Hieltitan)',
  crujido: 'Hielo que cruje',
  vapor: 'Vapor',
  encuentro1: 'Aparece una salvaje (rango 1)',
  encuentro2: 'Aparece una salvaje (rango 2)',
  encuentro3: 'Aparece una salvaje (rango 3)',
  encuentro4: 'Aparece una salvaje (rango 4)',
  encuentro5: 'Aparece una salvaje (rango 5)',
  encuentroLeyenda: 'Aparece una legendaria',
  salida1: 'Sale del cubo (rango 1)',
  salida2: 'Sale del cubo (rango 2)',
  salida3: 'Sale del cubo (rango 3)',
  salida4: 'Sale del cubo (rango 4)',
  salida5: 'Sale del cubo (rango 5)',
  salidaLeyenda: 'Sale una legendaria',
  lanzarCae: null,
  cuboAbsorbe: null,
  redoble: null,
  llamadaLeyenda: null,
  brillo: null,
  brilloLargo: null,
  campana: null,
  silboN: 'Silbo: arriba',
  silboS: 'Silbo: abajo',
  silboE: 'Silbo: derecha',
  silboO: 'Silbo: izquierda',
  transformar: 'Transformarse',
  engranajes: null,
  cria: 'Recibir la inicial',
  criaRecela: 'La cría recula',
  criaCarino: 'La cría se acurruca',
};

interface Opcion {
  texto: string;
  detalle?: string;
  activa: boolean;
  elegir: () => void;
  /** Lo que la opción representa: el índice de una criatura, el id de un objeto o la isla. */
  dato?: number | string;
}

/** Crea un elemento con clase y, si se da, texto (siempre como texto, nunca como HTML). */
function el<K extends keyof HTMLElementTagNameMap>(etiqueta: K, clase?: string, texto?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** La miniatura de una criatura (D8), sobre un disco blanco con el aro del color de su tipo; en gris si está debilitada. */
function miniatura(c: Criatura): HTMLElement {
  const disco = el('span', 'menu-mini');
  disco.style.setProperty('--tipo', css(TIPO.get(DATOS.especies[c.especie].tipos[0])?.color ?? 0xa8a29e));
  disco.classList.toggle('debilitada', c.vida <= 0);
  disco.classList.toggle('brillante', Boolean(c.brillante));
  const img = document.createElement('img');
  img.alt = '';
  img.decoding = 'async';
  img.onerror = () => img.remove();
  if (c.brillante) {
    // La misma imagen pintada con los colores de su modelo brillante (arte/brillo.ts); la primera
    // vez tarda un momento, y mientras no se ve, para no enseñar antes la normal.
    const hecha = miniaturaBrillanteHecha(c.especie);
    if (hecha) img.src = hecha;
    else {
      img.style.visibility = 'hidden';
      miniaturaBrillante(c.especie).then(
        (url) => {
          img.src = url;
          img.style.visibility = '';
        },
        () => img.remove(),
      );
    }
  } else img.src = rutaMiniatura(c.especie);
  disco.append(img);
  return disco;
}

/** Una barra de vida, verde, amarilla o roja según lo que quede. */
function barraVida(vida: number, max: number): HTMLElement {
  const p = Math.max(0, Math.min(1, vida / max));
  const barra = el('span', 'menu-vida');
  const relleno = el('i');
  relleno.style.width = `${p * 100}%`;
  relleno.style.background = p > 0.5 ? '#4cc26e' : p > 0.2 ? '#f2c14e' : '#ef5b4f';
  barra.append(relleno);
  return barra;
}

/** Una etiqueta de tipo, con su color. */
function chipTipo(t: string): HTMLElement {
  const chip = el('i', 'menu-chip', TIPO.get(t)?.nombre ?? 'Común');
  chip.style.background = css(TIPO.get(t)?.color ?? 0xa8a29e);
  return chip;
}

/** Las etiquetas de los tipos, con su color. */
function chipsTipo(tipos: readonly string[]): HTMLElement {
  const fila = el('span', 'menu-tipos');
  fila.append(...tipos.map(chipTipo));
  return fila;
}

export class Menu implements Subsistema {
  static readonly id = 'menu';
  static readonly deps: readonly string[] = ['entrada', 'partida'];

  private ctx!: Ctx;
  private entrada!: Entrada;
  private partida!: Partida;
  private propuesta!: Guardado;
  private raiz!: HTMLDivElement;
  private titulo!: HTMLElement;
  private lista!: HTMLElement;
  private pie!: HTMLElement;
  private contenido!: HTMLElement;
  private nota!: HTMLElement;
  private lienzo!: HTMLCanvasElement;
  private area!: HTMLTextAreaElement;
  private pantalla: Pantalla = 'cerrado';
  private opciones: Opcion[] = [];
  /** Modo desarrollador: la especie elegida para añadir y la página de la lista. */
  private devEspecie = '';
  private devPagina = 0;
  /**
   * La criatura de muestra de la Caja de criaturas del modo desarrollador (autor, 2026-11-29: ver
   * cualquiera, con sus datos y su 3D, sin tener que dártela): con ella, Datos y la vitrina la
   * enseñan a ella en vez de una del equipo. `cajaIndice`, su sitio en la caja.
   */
  private muestra: Criatura | null = null;
  private guia!: GuiaCriaturas;
  private cajaIndice = 0;
  /** «Quitar mis cambios de alturas» pide una segunda A: así no se borran por un despiste. */
  private borrarAlturas = false;
  /** La caja enseña las brillantes (autor, 2026-12-10: revisar sus colores); se queda al pasar de una a otra. */
  private cajaBrillante = false;
  /** La caja del refugio: dónde está el cursor, lo que llevas en la mano y lo último que pasó. */
  private cajaUi: { pos: Posicion; mano: Lugar | null; nota: string } = { pos: posicionInicial(), mano: null, nota: '' };
  private eleccion = 0;
  /** La criatura con la que se está haciendo algo (Datos, Mover, Objeto), por su sitio en el equipo. */
  private elegida = 0;
  /** El bolsillo de la mochila que se ve. */
  private bolsillo = 0;
  /** Con la mochila abierta desde Equipo → Objeto: la criatura a la que se le usa lo que se elija. */
  private usarEn: number | null = null;
  /**
   * Qué ataque olvidar tras el almendrado (como en el combate; PENDIENTES 11): de quién, los ataques
   * que no le caben, el hueco elegido, lo que se va contando y qué hacer al acabar.
   */
  private olvido: { indice: number; pendientes: string[]; hueco?: number; notas: string[]; seguir: (nota: string) => void } | null = null;
  /** El objeto que se va a usar (mientras se elige sobre quién) o a comprar (mientras se confirma). */
  private objeto: string | null = null;
  /** La tienda abierta es el mostrador de discos de técnicas (D4). */
  private discos = false;
  /** El servicio de la casa abierto: poner motes o recordar ataques. */
  private servicio: 'motes' | 'recordar' | 'barco' = 'motes';
  /** Si ya se soltó la tecla que abrió el cuadro del mote (sus repeticiones no escriben). */
  private teclaSoltada = true;
  /** La opción elegida en las pantallas con vuelta, para volver a ella al regresar. */
  private vuelta: Partial<Record<Pantalla, number>> = {};
  private espera = 0;
  private plano: Plano | null = null;
  private quitar: (() => void)[] = [];
  /** El control cuya tecla nueva se espera en «Controles», o null. */
  private esperandoTecla: Control | null = null;

  init(ctx: Ctx): void {
    this.ctx = ctx;
    ctx.tiempo.escala = leerVelocidad();
    this.entrada = ctx.get<Entrada>('entrada');
    this.partida = ctx.get<Partida>('partida');
    const raiz = document.createElement('div');
    raiz.className = 'menu-juego';
    raiz.hidden = true;
    raiz.innerHTML = `
      <section class="menu-detalle" aria-live="polite">
        <div class="menu-contenido"></div>
        <canvas class="menu-mapa" hidden></canvas>
        <textarea class="menu-codigo" hidden spellcheck="false"></textarea>
        <p class="menu-nota"></p>
      </section>
      <nav class="menu-columna" role="menu">
        <p class="menu-titulo"></p>
        <div class="menu-lista"></div>
        <p class="menu-pie"></p>
      </nav>`;
    document.body.append(raiz);
    this.raiz = raiz;
    this.titulo = raiz.querySelector('.menu-titulo')!;
    this.lista = raiz.querySelector('.menu-lista')!;
    this.pie = raiz.querySelector('.menu-pie')!;
    this.contenido = raiz.querySelector('.menu-contenido')!;
    this.nota = raiz.querySelector('.menu-nota')!;
    this.lienzo = raiz.querySelector('.menu-mapa')!;
    this.area = raiz.querySelector('.menu-codigo')!;
    // Con el foco en el cuadro del código, la entrada del juego no lee las teclas: aquí Enter
    // copia (exportar y cambios de alturas) o importa, y Esc vuelve atrás.
    this.area.addEventListener('keyup', () => (this.teclaSoltada = true));
    this.area.addEventListener('keydown', (ev) => {
      if (this.pantalla === 'mote') {
        // La A que abrió el cuadro, mantenida, escribía «aaaa» (probador, 2026-12-10): hasta
        // soltar la tecla, las repeticiones no cuentan.
        if (ev.repeat && !this.teclaSoltada) {
          ev.preventDefault();
          return;
        }
        if (ev.key === 'Enter') {
          ev.preventDefault();
          this.ponerMote();
        } else if (ev.key === 'Escape') {
          ev.preventDefault();
          this.abrir('servicio');
        } else if (ev.key === 'Tab') ev.preventDefault();
        return;
      }
      if (this.pantalla !== 'importar' && this.pantalla !== 'exportar' && this.pantalla !== 'dev-alturas-copiar') return;
      if (ev.key === 'Tab') {
        // Sin ratón, salir del cuadro con Tab dejaba la pantalla sin teclas (probador).
        ev.preventDefault();
      } else if (ev.key === 'Enter' && !ev.shiftKey) {
        ev.preventDefault();
        if (this.pantalla === 'importar') this.importar();
        else this.copiar();
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        this.abrir(this.pantalla === 'dev-alturas-copiar' ? 'desarrollador' : 'opciones');
      }
    });
    const abrirDesdeFuera = (p: Pantalla) => () => {
      this.vuelta = {};
      this.usarEn = null;
      // Solo la tienda, que se abre al acabar un diálogo, no hace caso a la E durante un momento;
      // el menú se abre con Esc y responde al instante (probador, 2026-11-12).
      this.espera = p === 'tienda' ? ESPERA_AL_ABRIR : 0;
      this.abrir(p);
    };
    this.quitar.push(
      ctx.eventos.on('menu:abrir', abrirDesdeFuera('principal')),
      // La lista de quién juega cambia sola: se repinta si está a la vista, sin mover la elección.
      ctx.eventos.on('red:cambio', () => {
        if (this.pantalla !== 'enlinea' && this.pantalla !== 'principal') return;
        const e = this.eleccion;
        this.abrir(this.pantalla);
        this.eleccion = Math.min(e, this.opciones.length - 1);
        this.pintar();
      }),
      ctx.eventos.on('tienda:abrir', ({ discos }) => {
        this.discos = !!discos;
        abrirDesdeFuera('tienda')();
      }),
      ctx.eventos.on('servicio:abrir', ({ tipo }) => {
        this.servicio = tipo;
        // El barco tiene su pantalla; los motes y el recordador comparten la del equipo.
        abrirDesdeFuera(tipo === 'barco' ? 'barco' : 'servicio')();
      }),
      ctx.eventos.on('caja:abrir', () => {
        this.cajaUi = { pos: posicionInicial(), mano: null, nota: '' };
        abrirDesdeFuera('caja-refugio')();
      }),
    );
  }

  /** La criatura que enseñan Datos y la vitrina: la de muestra de la caja o una del equipo. */
  private vista(): Criatura | undefined {
    return this.muestra ?? this.partida.equipo[this.elegida];
  }

  /** Todas las especies en orden: primero las iniciales y después las demás por línea y forma. */
  private caja() {
    const clave = (id: string) => (id.startsWith('inicial-') ? `0${id}` : `1${id}`);
    return Object.values(DATOS.especies).sort((a, b) => clave(a.id).localeCompare(clave(b.id)));
  }

  /** Abre los datos de la especie que ocupa ese sitio de la caja, a nivel 50 para compararlas. */
  private verEnCaja(i: number): void {
    const e = this.caja()[i];
    if (!e) return;
    this.cajaIndice = i;
    this.muestra = crearCriatura(DATOS, e.id, 50, this.ctx.rng);
    if (this.cajaBrillante) this.muestra.brillante = true;
    this.abrir('datos');
  }

  private volverCaja(): void {
    this.muestra = null;
    this.devPagina = Math.floor(this.cajaIndice / POR_PAGINA);
    this.abrir('dev-criatura');
    this.mover(this.cajaIndice % POR_PAGINA);
  }

  /** Vuelve a la rejilla del equipo con el cursor en esa criatura. */
  private irEquipo(i: number, nota = ''): void {
    this.vuelta.equipo = i;
    this.abrir('equipo');
    if (nota) this.nota.textContent = nota;
  }

  /** La explicación del tope de nivel, con el que rige ahora según el próximo gimnasio. */
  private detalleTope(): string {
    const margen = leerMargen();
    const base = 'Ninguna criatura sube más niveles por encima de la segunda más fuerte del líder del próximo gimnasio. No vale para la liga.';
    if (margen === null) return `${base} Ahora: sin tope. Cambia: sin tope, +2, +3, +5 o +8.`;
    const tope = topeDeNivel(GIMNASIOS, this.partida.estado.condiciones, margen);
    return `${base} Ahora: ${tope === null ? 'no hay gimnasios por vencer, sin tope' : `hasta el nivel ${tope}`}. Cambia: sin tope, +2, +3, +5 o +8.`;
  }

  private abrir(p: Pantalla): void {
    if (CON_VUELTA.has(this.pantalla) && p !== this.pantalla) this.vuelta[this.pantalla] = this.eleccion;
    this.pantalla = p;
    this.raiz.hidden = p === 'cerrado';
    this.raiz.classList.toggle('estilo-tienda', ESTILO_TIENDA.has(p));
    this.raiz.classList.toggle('estilo-pausa', !ESTILO_TIENDA.has(p));
    this.lienzo.hidden = p !== 'mapa';
    this.area.hidden = p !== 'exportar' && p !== 'importar' && p !== 'mote' && p !== 'dev-alturas-copiar';
    // El mote, en una línea y con la letra del juego; el código de partida, en monoespaciada.
    this.area.classList.toggle('es-mote', p === 'mote');
    this.area.rows = p === 'mote' ? 1 : p === 'dev-alturas-copiar' ? Math.min(14, textoCambios(cambiosAltura()).split('\n').length) : 2;
    this.nota.textContent = '';
    // La vitrina 3D (subsistema «estudio»): junto a la ficha de Datos y, con →, a pantalla completa.
    this.raiz.classList.toggle('en-vitrina', p === 'vitrina' || p === 'guia-3d' || p === 'dev-alturas');
    // El mapa usa todo el panel de la izquierda: con el ancho máximo del detalle se cortaba (probador, 2026-12-09).
    this.raiz.classList.toggle('en-guia', p === 'guia');
    this.raiz.classList.toggle('en-mapa', p === 'mapa');
    // La caja usa todo el ancho: su pantalla lleva el equipo, las cajas y la ficha.
    this.raiz.classList.toggle('en-caja', p === 'caja-refugio');
    if (p !== 'datos' && p !== 'vitrina' && p !== 'dev-nivel') this.muestra = null;
    const enEstudio = this.vista();
    if (p !== 'desarrollador') this.borrarAlturas = false;
    if (p === 'dev-alturas') this.ctx.eventos.emit('estudio:alturas', { especie: this.especieAlturas() });
    else if (p === 'guia-3d' && this.guia.actual)
      this.ctx.eventos.emit('estudio:mostrar', { especie: this.guia.actual.id, modo: 'grande', brillante: false });
    else if ((p === 'datos' || p === 'vitrina') && enEstudio)
      this.ctx.eventos.emit('estudio:mostrar', { especie: enEstudio.especie, modo: p === 'datos' ? 'ficha' : 'grande', brillante: Boolean(enEstudio.brillante) });
    else this.ctx.eventos.emit('estudio:cerrar', {});
    // Sin ayudas de teclas (autor, 2026-12-10: se pueden cambiar en Controles). El pie solo lleva las
    // notas de la tienda.
    this.pie.textContent = '';
    if (p !== 'importar' && p !== 'mote') this.area.blur();
    const equipo = this.partida.equipo;
    const ganadas = medallasGanadas(this.partida.estado.condiciones).length;
    switch (p) {
      case 'cerrado':
        return;
      case 'principal':
        this.titulo.textContent = 'Menú';
        this.opciones = [
          { texto: 'Equipo', detalle: `${equipo.length} de 6 criaturas: sus datos, su orden y sus objetos.`, activa: equipo.length > 0, elegir: () => this.irEquipo(0) },
          {
            texto: 'Mochila',
            detalle: `Tus objetos, por bolsillos, y ${this.partida.dinero} de dinero.`,
            activa: true,
            elegir: () => {
              this.usarEn = null;
              this.abrir('mochila');
            },
          },
          { texto: 'Guía insular', detalle: 'Consulta las criaturas obtenidas, sus evoluciones y su modelo en 3D.', activa: true,
            elegir: () => {
              this.guia = new GuiaCriaturas(this.partida.registrarCapturadas());
              this.abrir('guia');
            } },
          { texto: 'Medallero', detalle: `${ganadas} de ${MEDALLAS.length} pintaderas. Se gana una en el gimnasio de cada isla.`, activa: true, elegir: () => this.abrir('medallero') },
          { texto: 'Mapa', detalle: `${this.partida.datos.nombre}, con tu posición.`, activa: true, elegir: () => this.abrir('mapa') },
          { texto: 'En línea', detalle: this.detalleRed(), activa: true, elegir: () => this.abrir('enlinea') },
          { texto: 'Opciones', detalle: 'Sonido, velocidad, en línea, controles, exportar o importar la partida y empezar otra.', activa: true, elegir: () => this.abrir('opciones') },
          ...(this.partida.desarrollador
            ? [{ texto: 'Desarrollador', detalle: 'Viajar a una zona, añadir criaturas, almendrados para subir de nivel…', activa: true, elegir: () => this.abrir('desarrollador') }]
            : []),
          { texto: 'Menú principal', detalle: 'Se guarda y vuelves a la portada: continuar, partida nueva o el código.', activa: true, elegir: () => this.abrir('salir') },
          { texto: 'Volver al juego', detalle: 'También con Esc.', activa: true, elegir: () => this.cerrar() },
        ];
        break;
      case 'equipo':
        this.titulo.textContent = 'Equipo';
        this.opciones = equipo.map((c, i) => ({
          texto: nombreDe(c, DATOS),
          activa: true,
          dato: i,
          elegir: () => {
            this.elegida = i;
            this.abrir('criatura');
          },
        }));
        break;
      case 'criatura': {
        const c = equipo[this.elegida];
        this.titulo.textContent = c.brillante ? `${nombreDe(c, DATOS)} ✦ brillante` : nombreDe(c, DATOS);
        this.opciones = [
          { texto: 'Datos', detalle: 'Su ficha: estadísticas, experiencia y movimientos.', activa: true, elegir: () => this.abrir('datos') },
          { texto: 'Mover', detalle: 'Cambiarla de sitio. La primera es la que sale a combatir.', activa: equipo.length > 1, elegir: () => this.abrir('mover') },
          {
            texto: 'Objeto',
            detalle: 'Usarle algo del botiquín.',
            activa: true,
            elegir: () => {
              this.usarEn = this.elegida;
              this.bolsillo = 0;
              this.abrir('mochila');
            },
          },
          // La línea que se transforma (autor, 2026-11-30): fuera del combate, cuando quieras.
          ...(DATOS.especies[c.especie]?.formaAlterna
            ? [
                {
                  texto: 'Transformar',
                  detalle: `Pasar a ${DATOS.especies[DATOS.especies[c.especie]!.formaAlterna!]?.nombre ?? 'su otra forma'}. En combate no gasta el turno, pero solo una vez cada 3 turnos.`,
                  activa: true,
                  elegir: () => {
                    equipo[this.elegida] = transformarCriatura(c, DATOS);
                    this.partida.guardar();
                    this.ctx.eventos.emit('sonido:tocar', { nombre: 'transformar' });
                    this.abrir('criatura');
                    this.nota.textContent = `${nombreDe(c, DATOS)} se transforma.`;
                  },
                },
              ]
            : []),
          { texto: 'Volver', activa: true, elegir: () => this.irEquipo(this.elegida) },
        ];
        break;
      }
      case 'datos':
        this.titulo.textContent = this.muestra ? `Caja de criaturas (${this.cajaIndice + 1} de ${this.caja().length})${this.muestra.brillante ? ' ✦ brillante' : ''}` : 'Datos';
        this.opciones = this.muestra
          ? [
              {
                texto: 'Añadir al equipo',
                detalle: equipo.length >= 6 ? 'El equipo está lleno: quita antes la última.' : 'Al nivel que elijas.',
                activa: equipo.length < 6,
                elegir: () => {
                  this.devEspecie = this.muestra!.especie;
                  this.abrir('dev-nivel');
                },
              },
              { texto: 'Volver a la caja', activa: true, elegir: () => this.volverCaja() },
            ]
          : [{ texto: 'Volver', activa: true, elegir: () => this.irEquipo(this.elegida) }];
        break;
      case 'vitrina':
      case 'dev-alturas':
        this.titulo.textContent = '';
        this.opciones = [];
        break;
      case 'dev-alturas-copiar':
        this.titulo.textContent = 'Cambios de alturas';
        this.area.removeAttribute('maxlength');
        this.opciones = [];
        this.area.readOnly = true;
        this.area.value = textoCambios(cambiosAltura());
        this.area.focus();
        this.area.select();
        this.nota.textContent = 'Pulsa Intro para copiarlos y pégalos en el chat con Claude: así valen para todos. Esc, para salir.';
        break;
      case 'mover':
        this.titulo.textContent = `Mover a ${nombreDe(equipo[this.elegida], DATOS)}`;
        this.opciones = equipo.map((c, i) => ({
          texto: nombreDe(c, DATOS),
          activa: i !== this.elegida,
          dato: i,
          elegir: () => {
            [equipo[this.elegida], equipo[i]] = [equipo[i], equipo[this.elegida]];
            const primera = equipo.find((x) => x.vida > 0);
            this.irEquipo(i, primera ? `Cambiadas de sitio. ${nombreDe(primera, DATOS)} sale primera a combatir.` : 'Cambiadas de sitio.');
          },
        }));
        break;
      case 'mochila': {
        const b = BOLSILLOS[this.bolsillo];
        const destino = this.usarEn !== null ? equipo[this.usarEn] : null;
        this.titulo.textContent = destino ? `${b.nombre} · para ${nombreDe(destino, DATOS)}` : b.nombre;
        const objetos = Object.entries(this.partida.mochila).filter(([id, n]) => n > 0 && DATOS.objetos[id] && bolsilloDe(DATOS.objetos[id]) === b.id);
        this.opciones = objetos.map(([id, n]) => {
          const o = DATOS.objetos[id];
          const curativo = o.tipo === 'curar' || o.tipo === 'remedio' || o.tipo === 'revivir' || o.tipo === 'nivel' || o.tipo === 'tecnica';
          // El repartidor se enciende y se apaga aquí (D3).
          if (id === 'repartidor' && !destino) {
            return {
              texto: `${o.nombre} · ${this.partida.repartir ? 'encendido' : 'apagado'}`,
              activa: true,
              dato: id,
              elegir: () => {
                this.partida.repartir = !this.partida.repartir;
                this.ctx.eventos.emit('sonido:tocar', { nombre: this.partida.repartir ? 'confirmar' : 'atras' });
                this.partida.guardar();
                this.abrir('mochila');
              },
            };
          }
          return {
            texto: o.tipo === 'tecnica' && o.siempre ? o.nombre : `${o.nombre} ×${n}`,
            activa: curativo && (destino ? objetoUtil(destino, id, DATOS) : equipo.some((c) => objetoUtil(c, id, DATOS))),
            dato: id,
            elegir: () => {
              if (this.usarEn !== null) return this.usar(id, this.usarEn);
              this.objeto = id;
              this.abrir('objetivo');
            },
          };
        });
        // Los objetos clave que son el espejo de una condición (core/llaves.ts): se ven y se leen.
        if (b.id === 'clave' && !destino)
          for (const l of this.partida.llaves()) this.opciones.push({ texto: l.nombre, activa: true, dato: `llave:${l.id}`, elegir: () => undefined });
        if (!this.opciones.length) this.opciones = [{ texto: 'Vacío', activa: false, elegir: () => undefined }];
        break;
      }
      case 'objetivo': {
        const id = this.objeto!;
        this.titulo.textContent = `${DATOS.objetos[id].tipo === 'tecnica' ? 'Enseñar' : 'Usar'} ${DATOS.objetos[id].nombre}`;
        this.opciones = equipo.map((c, i) => ({ texto: nombreDe(c, DATOS), activa: objetoUtil(c, id, DATOS), dato: i, elegir: () => this.usar(id, i) }));
        break;
      }
      case 'medallero':
        this.titulo.textContent = 'Medallero';
        // Las islas se recorren para ver cada pintadera; elegir no hace nada.
        this.opciones = MEDALLAS.map((m) => ({ texto: nombreVisible(m), activa: true, dato: m.isla, elegir: () => undefined }));
        break;
      case 'mapa':
        this.titulo.textContent = 'Mapa';
        this.opciones = [{ texto: 'Volver', activa: true, elegir: () => this.abrir('principal') }];
        this.pintarMapa();
        break;
      case 'enlinea': {
        this.titulo.textContent = 'En línea';
        const red = this.red();
        const quienes = red?.lista() ?? [];
        // Los retos 1 contra 1 (ONLINE.md, O3): a cualquiera que juegue, con su contador de victorias.
        const retos = red?.retos ?? null;
        const reto = retos?.conQuien ?? null;
        const victorias = (n: number) => (n === 1 ? '1 victoria en retos' : `${n} victorias en retos`);
        this.opciones = [
          ...quienes.map((q) => {
            const base = `${q.donde} · ${victorias(q.victorias)}`;
            if (q.yo) return { texto: `${q.nombre} (tú)`, detalle: base, activa: true, elegir: () => undefined };
            if (reto?.uid === q.uid)
              return {
                texto: `${q.nombre}: reto enviado`,
                detalle: `${base}. Esperando su respuesta: elígelo para cancelar el reto.`,
                activa: reto.esperando,
                elegir: () => {
                  void retos?.cancelar();
                  this.abrir('enlinea');
                },
              };
            return {
              texto: `Retar a ${q.nombre}`,
              detalle: reto ? `${base}. Ya tienes un reto con ${reto.nombre}.` : `${base}. Combate 1 contra 1: todas al nivel 50, sin objetos y 30 segundos por turno.`,
              activa: Boolean(retos) && !reto,
              elegir: () => {
                void retos?.retar(q.uid, q.nombre);
                this.cerrar();
              },
            };
          }),
          this.opcionEnLinea('enlinea'),
          { texto: 'Volver', detalle: 'Al menú.', activa: true, elegir: () => this.abrir('principal') },
        ];
        break;
      }
      case 'opciones':
        this.titulo.textContent = 'Opciones';
        this.opciones = [
          this.opcionEnLinea('opciones'),
          {
            texto: `Sonido: ${sonidoActivo() ? 'activado' : 'silenciado'}`,
            detalle: 'Actívalo o siléncialo. Se recuerda en este navegador.',
            activa: true,
            elegir: () => {
              this.ctx.eventos.emit('sonido:alternar', {});
              const e = this.eleccion;
              this.abrir('opciones');
              this.eleccion = e;
              this.pintar();
            },
          },
          {
            texto: `Velocidad: ${textoVelocidad(this.ctx.tiempo.escala)}`,
            detalle: 'Cámbiala: ×1, ×1,5 o ×2. Andar, animaciones y combates; la música no cambia. Se recuerda en este navegador.',
            activa: true,
            elegir: () => {
              const v = siguienteVelocidad(this.ctx.tiempo.escala);
              this.ctx.tiempo.escala = v;
              guardarVelocidad(v);
              const e = this.eleccion;
              this.abrir('opciones');
              this.eleccion = e;
              this.pintar();
            },
          },
          {
            texto: `Tope de nivel: ${textoMargen(leerMargen())}`,
            detalle: this.detalleTope(),
            activa: true,
            elegir: () => {
              guardarMargen(siguienteMargen(leerMargen()));
              const e = this.eleccion;
              this.abrir('opciones');
              this.eleccion = e;
              this.pintar();
            },
          },
          { texto: 'Controles', detalle: 'Cambia la tecla de cada cosa: andar, aceptar, el menú, volver y la tabla de tipos.', activa: true, elegir: () => this.abrir('controles') },
          { texto: 'Probar sonidos', detalle: 'Escucha cada efecto, uno a uno, para valorarlo.', activa: true, elegir: () => this.abrir('sonidos') },
          { texto: 'Exportar partida', detalle: 'Un código para llevarte la partida a otro navegador.', activa: true, elegir: () => this.abrir('exportar') },
          { texto: 'Importar partida', detalle: 'Pega un código exportado. Sustituye la partida actual.', activa: true, elegir: () => this.abrir('importar') },
          { texto: 'Recuperar copia', detalle: 'Revisa la partida anterior antes de recuperarla.', activa: !!this.partida.archivo.copia(), elegir: () => {
            const copia = this.partida.archivo.copia();
            if (copia) this.confirmarPartida(copia);
          } },
          { texto: 'Nueva partida', detalle: 'Conserva una copia de esta partida y vuelve a la portada.', activa: true, elegir: () => this.abrir('nueva') },
          { texto: 'Volver', detalle: 'Al menú.', activa: true, elegir: () => this.abrir('principal') },
        ];
        break;
      case 'controles': {
        const t = this.entrada.teclasActuales();
        const esperando = CONTROLES.find((c) => c.id === this.esperandoTecla);
        this.titulo.textContent = esperando ? `Pulsa la tecla nueva para «${esperando.nombre}»` : 'Controles';
        this.opciones = [
          ...CONTROLES.map((c) => ({
            texto: `${c.nombre}: ${this.esperandoTecla === c.id ? '…' : nombreTecla(t[c.id])}`,
            detalle:
              this.esperandoTecla === c.id
                ? 'Pulsa la tecla que quieras. Con Esc se queda como estaba.'
                : 'Elígelo y pulsa la tecla nueva. Si ya era de otra cosa, se intercambian. Se recuerda en este navegador.',
            activa: true,
            elegir: () => this.esperarTecla(c.id),
          })),
          {
            texto: 'Volver a las de siempre',
            detalle: resumenControles(POR_DEFECTO),
            activa: true,
            elegir: () => {
              guardarTeclas(POR_DEFECTO);
              this.entrada.cambiarTeclas(POR_DEFECTO);
              this.reabrirControles('Vuelven las de siempre.');
            },
          },
          { texto: 'Volver', detalle: 'A Opciones.', activa: true, elegir: () => this.abrir('opciones') },
        ];
        break;
      }
      case 'salir':
        this.titulo.textContent = '¿Volver a la portada?';
        this.opciones = [
          { texto: 'No, seguir jugando', activa: true, elegir: () => this.abrir('principal') },
          { texto: 'Sí, volver', detalle: 'La partida se guarda antes. Desde la portada puedes continuarla o empezar otra.', activa: true, elegir: () => this.partida.volverAlMenu() },
        ];
        break;
      case 'desarrollador': {
        this.titulo.textContent = 'Desarrollador';
        this.opciones = [
          { texto: 'Viajar a una zona', detalle: `Las zonas de ${this.partida.datos.nombre}.`, activa: true, elegir: () => this.abrir('dev-zona') },
          { texto: 'Viajar a otra isla', detalle: 'En barco, como con el marinero.', activa: true, elegir: () => this.abrir('dev-isla') },
          {
            texto: 'Caja de criaturas',
            detalle: 'Todas, en orden: sus datos y su 3D, y añadirlas al equipo si quieres.',
            activa: true,
            elegir: () => {
              this.devPagina = Math.floor(this.cajaIndice / POR_PAGINA);
              this.abrir('dev-criatura');
            },
          },
          {
            texto: `Alturas · ${ALTURAS_REVISADAS.size} de ${Object.keys(DATOS.especies).length} revisadas`,
            detalle:
              'Cada línea a tamaño real junto a ti (cada raya, un metro). ← → otra criatura, ↑ ↓ más alta o más baja, A para probarla en combate. Se guarda en este navegador y se ve al momento en tu partida.',
            activa: true,
            elegir: () => this.abrir('dev-alturas'),
          },
          {
            texto: 'Copiar cambios de alturas',
            detalle: Object.keys(cambiosAltura()).length
              ? `${Object.keys(cambiosAltura()).length} cambiadas: cópialas y pégalas en el chat con Claude.`
              : 'Aún no has cambiado ninguna.',
            activa: Object.keys(cambiosAltura()).length > 0,
            elegir: () => this.abrir('dev-alturas-copiar'),
          },
          {
            texto: 'Quitar mis cambios de alturas',
            detalle: this.borrarAlturas ? 'Pulsa A otra vez para quitarlos todos.' : 'Vuelven las alturas del juego. Pide confirmación.',
            activa: Object.keys(cambiosAltura()).length > 0,
            elegir: () => {
              if (!this.borrarAlturas) {
                this.borrarAlturas = true;
                this.nota.textContent = 'Pulsa A otra vez para quitar todos tus cambios de alturas.';
                return;
              }
              borrarCambiosAltura();
              this.abrir('desarrollador');
              this.nota.textContent = 'Cambios de alturas quitados.';
            },
          },
          {
            texto: 'Probar evolución',
            detalle: 'Elige un tipo: combate fácil con una criatura a punto de evolucionar, con el escenario de ese tipo.',
            activa: true,
            elegir: () => this.abrir('dev-evolucion'),
          },
          {
            texto: 'Diez almendrados',
            detalle: 'Cada almendrado sube un nivel (Mochila → Botiquín). Si llega al de su evolución, evoluciona en el acto.',
            activa: true,
            elegir: () => {
              this.partida.mochila.almendrado = (this.partida.mochila.almendrado ?? 0) + 10;
              this.ctx.eventos.emit('sonido:tocar', { nombre: 'objeto' });
              this.nota.textContent = `Tienes ${this.partida.mochila.almendrado} almendrados.`;
            },
          },
          {
            texto: 'Curar el equipo',
            activa: true,
            elegir: () => {
              this.partida.equipo = equipo.map((c) => curarDelTodo(c, DATOS));
              this.ctx.eventos.emit('sonido:tocar', { nombre: 'curar' });
              this.nota.textContent = 'Equipo curado.';
            },
          },
          {
            texto: 'Quitar la última del equipo',
            detalle: equipo.length > 1 ? `Sale ${nombreDe(equipo[equipo.length - 1]!, DATOS)}.` : 'Siempre queda al menos una.',
            activa: equipo.length > 1,
            elegir: () => {
              this.partida.quitarUltima();
              this.abrir('desarrollador');
            },
          },
          { texto: 'Volver', activa: true, elegir: () => this.abrir('principal') },
        ];
        break;
      }
      case 'dev-evolucion':
        this.titulo.textContent = 'Probar evolución';
        this.opciones = [
          ...TIPOS.map((t) => ({
            texto: t.nombre,
            detalle: 'Gana el combate: la criatura evoluciona con el escenario de este tipo.',
            activa: true,
            elegir: () => {
              this.cerrar();
              this.partida.probarEvolucion(t.id);
            },
          })),
          { texto: 'Volver', activa: true, elegir: () => this.abrir('desarrollador') },
        ];
        break;
      case 'dev-zona':
        this.titulo.textContent = 'Viajar a una zona';
        this.opciones = [
          ...this.partida.zonasDeLaIsla().map((z) => ({
            texto: z.nombre,
            activa: true,
            elegir: () => {
              this.cerrar();
              this.partida.teletransportar(z.id);
            },
          })),
          { texto: 'Volver', activa: true, elegir: () => this.abrir('desarrollador') },
        ];
        break;
      case 'dev-isla':
        this.titulo.textContent = 'Viajar a otra isla';
        this.opciones = [
          ...Object.entries(ISLAS).map(([n, isla]) => ({
            texto: isla.nombre,
            detalle: Number(n) === this.partida.datos.numero ? 'Estás aquí.' : undefined,
            activa: Number(n) !== this.partida.datos.numero,
            elegir: () => {
              this.cerrar();
              this.partida.viajar(Number(n));
            },
          })),
          { texto: 'Volver', activa: true, elegir: () => this.abrir('desarrollador') },
        ];
        break;
      case 'dev-criatura': {
        const todas = this.caja();
        const paginas = Math.ceil(todas.length / POR_PAGINA);
        this.devPagina = Math.min(this.devPagina, paginas - 1);
        this.titulo.textContent = `Caja de criaturas (${this.devPagina + 1} de ${paginas})`;
        this.opciones = [
          ...todas.slice(this.devPagina * POR_PAGINA, (this.devPagina + 1) * POR_PAGINA).map((e, i) => ({
            texto: `${this.devPagina * POR_PAGINA + i + 1}. ${e.nombre}`,
            detalle: `${e.tipos.map((t) => TIPOS.find((x) => x.id === t)?.nombre ?? t).join(' / ')}. Sus datos y su 3D.`,
            activa: true,
            elegir: () => this.verEnCaja(this.devPagina * POR_PAGINA + i),
          })),
          ...(this.devPagina + 1 < paginas
            ? [{ texto: 'Siguientes', activa: true, elegir: () => { this.devPagina++; this.abrir('dev-criatura'); } }]
            : []),
          ...(this.devPagina > 0 ? [{ texto: 'Anteriores', activa: true, elegir: () => { this.devPagina--; this.abrir('dev-criatura'); } }] : []),
          {
            texto: `✦ Brillantes: ${this.cajaBrillante ? 'sí' : 'no'}`,
            detalle: 'Cada una con el tono de las brillantes de su línea, en su ficha y en 3D, para revisar los colores.',
            activa: true,
            elegir: () => {
              this.cajaBrillante = !this.cajaBrillante;
              const aqui = this.eleccion;
              this.abrir('dev-criatura');
              this.mover(aqui);
            },
          },
          { texto: 'Volver', activa: true, elegir: () => this.abrir('desarrollador') },
        ];
        break;
      }
      case 'dev-nivel': {
        const especie = DATOS.especies[this.devEspecie];
        this.titulo.textContent = `${especie?.nombre ?? ''}: ¿a qué nivel?`;
        this.opciones = [
          ...NIVELES_DEV.map((n) => ({
            texto: `Nivel ${n}`,
            activa: true,
            elegir: () => {
              const ok = this.partida.anadirCriatura(this.devEspecie, n);
              this.ctx.eventos.emit('sonido:tocar', { nombre: ok ? 'captura' : 'atras' });
              this.abrir('desarrollador');
              this.nota.textContent = ok ? `${especie?.nombre} (nivel ${n}) se une al equipo.` : 'El equipo está lleno.';
            },
          })),
          { texto: 'Volver', activa: true, elegir: () => (this.muestra ? this.abrir('datos') : this.abrir('dev-criatura')) },
        ];
        break;
      }
      case 'sustituir':
        this.titulo.textContent = '¿Sustituir la partida?';
        this.opciones = [
          { texto: 'No, volver', activa: true, elegir: () => this.abrir('opciones') },
          { texto: 'Sí, cargarla', activa: true, elegir: () => this.partida.sustituirPartida(this.propuesta) },
        ];
        break;
      case 'nueva':
        this.titulo.textContent = '¿Partida nueva?';
        this.opciones = [
          { texto: 'No, seguir con esta', activa: true, elegir: () => this.abrir('opciones') },
          { texto: 'Sí, borrarla', activa: true, elegir: () => this.partida.sustituirPartida(null) },
        ];
        break;
      case 'sonidos':
        this.titulo.textContent = 'Probar sonidos';
        this.opciones = (Object.keys(EFECTOS) as NombreEfecto[]).flatMap((n) => {
          const texto = NOMBRE_EFECTO[n];
          if (texto === null) return [];
          return [{ texto, detalle: 'Escúchalo.', activa: true, elegir: () => this.ctx.eventos.emit('sonido:tocar', { nombre: n }) }];
        });
        // Los grabados candidatos, para elegir uno de cada (dime, por ejemplo, «golpe eficaz B»).
        for (const c of CANDIDATOS) {
          this.opciones.push({ texto: `${EFECTOS_CANDIDATOS[c.efecto]} · ${c.letra}`, detalle: 'Grabado, para elegir. Escúchalo.', activa: true, elegir: () => this.ctx.eventos.emit('sonido:muestra', { url: c.url }) });
        }
        break;
      case 'exportar':
        this.titulo.textContent = 'Exportar partida';
        this.area.removeAttribute('maxlength');
        this.opciones = [];
        this.area.readOnly = true;
        this.area.value = exportarCodigo(this.partida.guardado());
        this.area.focus();
        this.area.select();
        this.nota.textContent = 'Pulsa Intro para copiar el código y guárdalo en una nota: con él recuperas la partida en otro navegador. Esc, para salir sin copiar.';
        break;
      case 'guia':
      case 'guia-3d':
        this.titulo.textContent = 'Guía insular';
        this.opciones = [];
        break;
      case 'caja-refugio':
        // Toda la pantalla es la rejilla (dibujarCaja); las teclas, en teclasCaja.
        this.titulo.textContent = 'Caja del refugio';
        this.opciones = [];
        break;
      case 'barco': {
        this.titulo.textContent = '¿A dónde vas?';
        this.opciones = [
          ...this.partida.destinosBarco().map((n) => ({
            texto: ISLAS[n]!.nombre,
            detalle: MEDALLAS.find((m) => m.isla === n)?.gimnasio ? `Gimnasio de ${MEDALLAS.find((m) => m.isla === n)!.gimnasio}.` : 'Sin gimnasio por ahora.',
            activa: true,
            elegir: () => {
              this.cerrar();
              this.partida.viajar(n);
            },
          })),
          { texto: 'Quedarme aquí', detalle: 'Sigues en tierra.', activa: true, elegir: () => this.cerrar() },
        ];
        break;
      }
      case 'servicio': {
        const recordar = this.servicio === 'recordar';
        this.titulo.textContent = recordar ? `Recordar un ataque · ${this.partida.dinero} de dinero` : 'Poner un mote';
        this.opciones = equipo.map((c, i) => {
          const n = recordar ? recordables(c, DATOS).length : 0;
          return {
            // Con el nivel: dos de la misma especie salían iguales (probador, 2026-12-10).
            texto: `${nombreDe(c, DATOS)} · Nv. ${c.nivel}`,
            dato: i,
            detalle: recordar
              ? n
                ? `Puede recordar ${n === 1 ? 'un ataque' : `${n} ataques`}. Cada uno cuesta ${PRECIO_RECORDAR}.`
                : 'No ha olvidado ningún ataque de los que aprende por nivel.'
              : `Ahora se llama ${nombreDe(c, DATOS)}.${c.mote ? ` Su especie: ${DATOS.especies[c.especie].nombre}.` : ''}`,
            activa: !recordar || n > 0,
            elegir: () => {
              this.elegida = i;
              this.abrir(recordar ? 'recordar' : 'mote');
            },
          };
        });
        break;
      }
      case 'recordar': {
        const c = equipo[this.elegida];
        const dinero = this.partida.dinero;
        this.titulo.textContent = `${nombreDe(c, DATOS)} · ${dinero} de dinero`;
        this.opciones = recordables(c, DATOS).map((id) => {
          const m = DATOS.movimientos[id]!;
          return {
            texto: `${m.nombre} · ${PRECIO_RECORDAR}`,
            detalle: `${fichaAtaque(m, TIPO.get(m.tipo)?.nombre ?? m.tipo)}${dinero < PRECIO_RECORDAR ? ' No te llega el dinero.' : ''}`,
            activa: dinero >= PRECIO_RECORDAR,
            elegir: () => this.recordar(id),
          };
        });
        break;
      }
      case 'mote': {
        const c = equipo[this.elegida];
        this.titulo.textContent = `Un mote para ${nombreDe(c, DATOS)}`;
        this.opciones = [];
        this.area.readOnly = false;
        this.area.maxLength = LARGO_MOTE;
        this.area.value = c.mote ?? '';
        this.teclaSoltada = false;
        this.nota.textContent = `Escribe el mote (hasta ${LARGO_MOTE} letras) y pulsa Intro. Vacío, vuelve a llamarse ${DATOS.especies[c.especie].nombre}.`;
        this.area.focus();
        this.area.select();
        break;
      }
      case 'importar':
        this.titulo.textContent = 'Importar partida';
        this.area.removeAttribute('maxlength');
        this.opciones = [];
        this.area.readOnly = false;
        this.area.value = '';
        this.nota.textContent = 'Pega el código (empieza por SSI1:) y pulsa Intro para revisarlo. Esc, para salir sin importar.';
        this.area.focus();
        break;
      case 'tienda': {
        const dinero = this.partida.dinero;
        this.titulo.textContent = `${this.discos ? 'Discos de técnicas' : 'Tienda'} · ${dinero} de dinero`;
        if (this.discos) {
          // Un renglón por ataque, con el precio de un uso y el de para siempre (se elige al comprar).
          // Si ya lo tienes para siempre, no hace falta otro. Dice quién de tu equipo puede aprenderlo.
          this.opciones = [
            ...enVentaEspecial(DATOS.objetos).map((o) => {
              const siempre = discoParaSiempre(DATOS.objetos, o)!;
              if (siempre.tipo !== 'tecnica') throw new Error('Disco sin técnica');
              const m = DATOS.movimientos[siempre.movimiento];
              const compatibles = siempre.tipos === 'todos' ? 'todas las criaturas' : siempre.tipos.map(t => TIPO.get(t)?.nombre ?? t).join(' o ');
              const tienesSiempre = (this.partida.mochila[siempre.id] ?? 0) > 0;
              const deUnUso = this.partida.mochila[o.id] ?? 0;
              const pueden = equipo.filter((c) => puedeAprenderTecnica(c, o.id, DATOS) === 'puede').map((c) => nombreDe(c, DATOS));
              return {
                // Sin «Disco de» delante, para que quepa en un renglón.
                texto: `${m.nombre} · ${tienesSiempre ? 'lo tienes para siempre' : `${o.precio} · para siempre, ${siempre.precio}`}`,
                detalle: `${fichaAtaque(m, TIPO.get(m.tipo)?.nombre ?? m.tipo)} Compatible con ${compatibles}.${deUnUso ? ` Tienes ${deUnUso} de un uso.` : ''} ${pueden.length ? `En tu equipo puede aprenderlo: ${pueden.join(', ')}.` : 'Nadie de tu equipo puede aprenderlo ahora.'}`,
                activa: !tienesSiempre && dinero >= o.precio!,
                elegir: () => {
                  this.objeto = o.id;
                  this.abrir('compra');
                },
              };
            }),
            { texto: 'Salir', activa: true, elegir: () => this.cerrar() },
          ];
          break;
        }
        this.opciones = [
          ...enVenta(DATOS.objetos, this.partida.datos.numero)
            .map((o) => ({
              texto: `${o.nombre} · ${o.precio}`,
              detalle: `${o.descripcion} Tienes ${this.partida.mochila[o.id] ?? 0}.`,
              activa: dinero >= o.precio!,
              elegir: () => {
                this.objeto = o.id;
                this.abrir('compra');
              },
            })),
          { texto: 'Salir', activa: true, elegir: () => this.cerrar() },
        ];
        break;
      }
      case 'olvidar': {
        // Como en el combate: sus cuatro ataques y el nuevo, que es no aprenderlo.
        const o = this.olvido!;
        const c = equipo[o.indice]!;
        const nuevo = DATOS.movimientos[o.pendientes[0]!]!;
        this.titulo.textContent = `¿Qué olvida ${nombreDe(c, DATOS)} para aprender ${nuevo.nombre}?`;
        this.opciones = [
          ...c.movimientos.map((m, hueco) => ({
            texto: DATOS.movimientos[m.id]!.nombre,
            detalle: `Actual · ${textoAtaque(m.id, m.pp)}\nNuevo · ${textoAtaque(nuevo.id)}`,
            activa: true,
            elegir: () => {
              o.hueco = hueco;
              this.abrir('olvidar-si');
            },
          })),
          { texto: `No aprender ${nuevo.nombre}`, detalle: `Nuevo: ${textoAtaque(nuevo.id)}`, activa: true, elegir: () => this.acabarOlvido(null) },
        ];
        break;
      }
      case 'olvidar-si': {
        // Un «¿seguro?»: olvidar no tiene vuelta atrás.
        const o = this.olvido!;
        const viejo = DATOS.movimientos[equipo[o.indice]!.movimientos[o.hueco!]!.id]!;
        this.titulo.textContent = `¿Seguro que olvida ${viejo.nombre} para aprender ${DATOS.movimientos[o.pendientes[0]!]!.nombre}?`;
        this.opciones = [
          { texto: `Sí, olvidar ${viejo.nombre}`, detalle: 'No tiene vuelta atrás.', activa: true, elegir: () => this.acabarOlvido(o.hueco!) },
          { texto: 'No', activa: true, elegir: () => this.abrir('olvidar') },
        ];
        break;
      }
      case 'compra': {
        const o = DATOS.objetos[this.objeto!];
        const precio = o.precio!;
        const comprar = (obj: typeof o, n: number) => () => {
          this.partida.dinero -= obj.precio! * n;
          this.partida.mochila[obj.id] = (this.partida.mochila[obj.id] ?? 0) + n;
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'comprar' });
          this.abrir('tienda');
          this.avisar(`Compras ${n === 1 ? obj.nombre : `${n} × ${obj.nombre}`}. ¡Gracias!`);
        };
        this.titulo.textContent = `Comprar ${o.nombre} · tienes ${this.partida.dinero}`;
        // Un disco: de un uso, o para siempre por el triple (autor, 2026-12-07).
        const siempre = discoParaSiempre(DATOS.objetos, o);
        this.opciones = siempre
          ? [
              { texto: `De un uso · ${precio}`, detalle: 'Se gasta al enseñarlo.', activa: this.partida.dinero >= precio, elegir: comprar(o, 1) },
              {
                texto: `Para siempre · ${siempre.precio}`,
                detalle: 'No se gasta: enséñalo a todas las que quieras.',
                activa: this.partida.dinero >= siempre.precio!,
                elegir: comprar(siempre, 1),
              },
              { texto: 'Nada, gracias', activa: true, elegir: () => this.abrir('tienda') },
            ]
          : [
              { texto: `×1 · ${precio}`, activa: this.partida.dinero >= precio, elegir: comprar(o, 1) },
              { texto: `×5 · ${precio * 5}`, activa: this.partida.dinero >= precio * 5, elegir: comprar(o, 5) },
              { texto: 'Nada, gracias', activa: true, elegir: () => this.abrir('tienda') },
            ];
        break;
      }
    }
    // Se vuelve a la opción de antes (al regresar a una pantalla con vuelta), si se puede elegir;
    // si no, a la primera que se pueda. Al mover, se empieza en la de al lado.
    const antes = p === 'mover' ? (this.elegida + 1) % this.opciones.length : this.vuelta[p];
    this.eleccion = antes !== undefined && this.opciones[antes]?.activa ? antes : Math.max(0, this.opciones.findIndex((o) => o.activa));
    // Al volver del «¿seguro?», en el ataque que se iba a olvidar.
    if (p === 'olvidar' && this.olvido?.hueco !== undefined) this.eleccion = this.olvido.hueco;
    this.pintar();
  }

  /** El dibujo de la caja con lo que hay ahora. */
  private cajaPantalla(): HTMLElement {
    const u = this.cajaUi;
    return dibujarCaja(
      { equipo: this.partida.equipo, caja: this.partida.caja, pos: u.pos, mano: u.mano, cajas: cajasVisibles(this.partida.caja), nota: u.nota },
      {
        miniatura,
        nombreTipo: (id) => TIPO.get(id)?.nombre ?? id,
        colorTipo: (id) => css(TIPO.get(id)?.color ?? 0xa8a29e),
        ficha: (c) => {
          const tipos = DATOS.especies[c.especie]?.tipos.map((t) => TIPO.get(t)?.nombre ?? t).join(' / ') ?? '';
          return { titulo: `${nombreDe(c, DATOS)}${c.brillante ? ' ✦' : ''}`, datos: `Nivel ${c.nivel} · ${tipos} · Vida ${c.vida} de ${vidaMaxima(c, DATOS)}` };
        },
      },
    );
  }

  /**
   * Las teclas de la caja: flechas para el cursor; A coge la criatura que señalas y, con una en la mano,
   * la deja (si el sitio está ocupado, se cambian); X devuelve la de la mano o sale.
   */
  private teclasCaja(confirmar: boolean, cancelar: boolean, dir: Direccion | null): void {
    const u = this.cajaUi;
    const sonar = (nombre: 'seleccion' | 'confirmar' | 'atras') => this.ctx.eventos.emit('sonido:tocar', { nombre });
    if (dir) {
      const antes = JSON.stringify(u.pos);
      u.pos = moverCursor(u.pos, dir, cajasVisibles(this.partida.caja));
      if (JSON.stringify(u.pos) !== antes) sonar('seleccion');
      u.nota = '';
      return this.pintar();
    }
    if (cancelar) {
      sonar('atras');
      if (!u.mano) return this.cerrar();
      u.mano = null;
      u.nota = 'La dejas donde estaba.';
      return this.pintar();
    }
    if (!confirmar) return;
    const sitio = lugarDe(u.pos);
    const en = (l: Lugar) => (l.en === 'equipo' ? this.partida.equipo[l.i] : this.partida.caja[l.i]) ?? null;
    if (!sitio) return sonar('atras');
    if (!u.mano) {
      if (!en(sitio)) return sonar('atras');
      u.mano = sitio;
      u.nota = '';
      sonar('confirmar');
      return this.pintar();
    }
    if (u.mano.en === sitio.en && u.mano.i === sitio.i) {
      u.mano = null;
      u.nota = '';
      sonar('confirmar');
      return this.pintar();
    }
    const origen = en(u.mano)!;
    const destino = en(sitio);
    const r = moverCriatura(this.partida.equipo, this.partida.caja, u.mano, sitio, DATOS);
    if (!r.ok) {
      u.nota = r.motivo;
      sonar('atras');
      return this.pintar();
    }
    const a = nombreDe(origen, DATOS);
    const entraEnCaja = u.mano.en === 'equipo' && sitio.en === 'caja';
    u.nota = destino
      ? `${a} y ${nombreDe(destino, DATOS)} se cambian de sitio.${u.mano.en !== sitio.en ? ' La que pasa a la caja se cura.' : ''}`
      : entraEnCaja
        ? `${a} se queda en la caja y allí se cura.`
        : u.mano.en === 'caja' && sitio.en === 'equipo'
          ? `${a} vuelve a tu equipo.`
          : `${a} cambia de sitio.`;
    this.partida.equipo = r.equipo;
    this.partida.caja = r.caja;
    this.partida.guardar();
    u.mano = null;
    sonar('confirmar');
    this.pintar();
  }

  /** Usa un objeto con una criatura del equipo y vuelve a donde toque. */
  private usar(id: string, i: number): void {
    const o = DATOS.objetos[id];
    if (o.tipo === 'tecnica') return this.ensenar(id, o.movimiento, i);
    const equipo = this.partida.equipo;
    const c = equipo[i];
    equipo[i] = usarObjeto(c, id, DATOS);
    this.partida.mochila[id] = Math.max(0, (this.partida.mochila[id] ?? 0) - 1);
    const subeNivel = DATOS.objetos[id].tipo === 'nivel';
    this.ctx.eventos.emit('sonido:tocar', { nombre: subeNivel ? 'nivel' : 'curar' });
    if (subeNivel) this.partida.subidasFuera.add(c.uid);
    const notas = [
      subeNivel
        ? `${nombreDe(c, DATOS)} sube al nivel ${equipo[i].nivel}.`
        : `${nombreDe(c, DATOS)} usa ${DATOS.objetos[id].nombre}: vida ${equipo[i].vida} / ${vidaMaxima(c, DATOS)}.`,
    ];
    // Al subir, aprende lo de su nivel nuevo, como en combate (antes el almendrado no enseñaba nada).
    let pendientes: string[] = [];
    if (subeNivel) {
      const r = repartirMovimientos(equipo[i], movimientosDelNivel(equipo[i], DATOS), DATOS);
      equipo[i] = r.criatura;
      pendientes = r.pendientes;
      notas.push(...r.aprendidos.map((m) => `¡Aprende ${DATOS.movimientos[m]?.nombre ?? m}!`));
    }
    const seguir = (nota: string) => {
      // El almendrado: si ya puede evolucionar, evoluciona en el acto, fuera de combate (autor,
      // 2026-11-20). Si se para, lo intentará al subir de nivel en un combate.
      if (subeNivel && evolucionesPosibles(equipo[i], DATOS).length) {
        this.usarEn = null;
        this.cerrar();
        this.ctx.eventos.emit('evolucion:fuera', {});
        return;
      }
      // Desde Equipo → Objeto se vuelve al equipo; desde la mochila, a la mochila.
      if (this.usarEn !== null) {
        this.usarEn = null;
        this.irEquipo(i, nota);
      } else {
        this.abrir('mochila');
        this.nota.textContent = nota;
      }
    };
    if (pendientes.length) {
      this.olvido = { indice: i, pendientes, notas, seguir };
      this.abrir('olvidar');
    } else seguir(notas.join(' '));
  }

  /**
   * Enseña el ataque de un disco (D4). Si ya sabe cuatro, elige cuál olvidar, como al subir de nivel;
   * si no olvida ninguno, no lo aprende. El de un uso se gasta solo si lo aprende.
   */
  private ensenar(id: string, movimiento: string, i: number): void {
    const equipo = this.partida.equipo;
    const nombre = nombreDe(equipo[i], DATOS);
    const r = repartirMovimientos(equipo[i], [movimiento], DATOS);
    equipo[i] = r.criatura;
    const notas = r.aprendidos.map((m) => `¡${nombre} aprende ${DATOS.movimientos[m]?.nombre ?? m}!`);
    const seguir = (nota: string) => {
      const aprendido = equipo[i].movimientos.some((m) => m.id === movimiento);
      if (aprendido && seGastaAlEnsenar(DATOS.objetos[id])) this.partida.mochila[id] = Math.max(0, (this.partida.mochila[id] ?? 0) - 1);
      this.ctx.eventos.emit('sonido:tocar', { nombre: aprendido ? 'nivel' : 'atras' });
      this.partida.guardar();
      if (this.usarEn !== null) {
        this.usarEn = null;
        this.irEquipo(i, nota);
      } else {
        this.abrir('mochila');
        this.nota.textContent = nota;
      }
    };
    if (r.pendientes.length) {
      this.olvido = { indice: i, pendientes: r.pendientes, notas, seguir };
      this.abrir('olvidar');
    } else seguir(notas.join(' '));
  }

  /**
   * El recordador le vuelve a enseñar un ataque. Se paga solo si lo aprende: si no le cabe, se
   * elige cuál olvidar (como con los discos), y «No aprender» no cuesta nada.
   */
  private recordar(movimiento: string): void {
    const i = this.elegida;
    const equipo = this.partida.equipo;
    const nombre = nombreDe(equipo[i], DATOS);
    const r = repartirMovimientos(equipo[i], [movimiento], DATOS);
    equipo[i] = r.criatura;
    const notas = r.aprendidos.map((m) => `¡${nombre} recuerda ${DATOS.movimientos[m]?.nombre ?? m}!`);
    const seguir = (nota: string) => {
      const aprendido = equipo[i].movimientos.some((m) => m.id === movimiento);
      if (aprendido) this.partida.dinero -= PRECIO_RECORDAR;
      this.ctx.eventos.emit('sonido:tocar', { nombre: aprendido ? 'nivel' : 'atras' });
      this.partida.guardar();
      this.abrir(recordables(equipo[i], DATOS).length ? 'recordar' : 'servicio');
      this.nota.textContent = nota;
    };
    if (r.pendientes.length) {
      this.olvido = { indice: i, pendientes: r.pendientes, notas, seguir };
      this.abrir('olvidar');
    } else seguir(notas.join(' '));
  }

  /** Le pone el mote escrito (o le quita el que tenía, si se deja vacío). */
  private ponerMote(): void {
    const i = this.elegida;
    const c = this.partida.equipo[i];
    if (!c) return;
    const mote = this.area.value.replace(/\s+/g, ' ').trim().slice(0, LARGO_MOTE);
    const { mote: _antes, ...sinMote } = c;
    this.partida.equipo[i] = mote ? { ...c, mote } : sinMote;
    this.ctx.eventos.emit('sonido:tocar', { nombre: 'nivel' });
    this.partida.guardar();
    this.abrir('servicio');
    this.nota.textContent = mote ? `Desde ahora se llama ${mote}.` : `Vuelve a llamarse ${DATOS.especies[c.especie].nombre}.`;
  }

  /** Olvida el ataque del hueco y aprende el nuevo (con `null`, no lo aprende); luego, el siguiente o sigue. */
  private acabarOlvido(hueco: number | null): void {
    const o = this.olvido!;
    const equipo = this.partida.equipo;
    const c = equipo[o.indice]!;
    const nuevo = o.pendientes.shift()!;
    const nombreNuevo = DATOS.movimientos[nuevo]?.nombre ?? nuevo;
    if (hueco === null) o.notas.push(`No aprende ${nombreNuevo}.`);
    else {
      o.notas.push(`Olvida ${DATOS.movimientos[c.movimientos[hueco]!.id]?.nombre ?? ''} y aprende ${nombreNuevo}.`);
      equipo[o.indice] = aprenderMovimiento(c, nuevo, hueco, DATOS);
    }
    delete o.hueco;
    if (o.pendientes.length) return this.abrir('olvidar');
    this.olvido = null;
    o.seguir(o.notas.join(' '));
  }

  /**
   * Espera la tecla nueva de un control: la siguiente pulsación va aquí y no al juego. Esc la deja
   * como estaba; una que no vale (números, Tab…) se avisa; si ya era de otro control, se intercambian.
   */
  private esperarTecla(control: Control): void {
    this.esperandoTecla = control;
    this.reabrirControles();
    this.entrada.capturarTecla((code) => {
      this.esperandoTecla = null;
      const antes = this.entrada.teclasActuales();
      const nombre = CONTROLES.find((c) => c.id === control)!.nombre;
      if (code === 'Escape') return this.reabrirControles('Sin cambios.');
      if (!teclaValida(code))
        return this.reabrirControles(/^(?:Digit|Numpad)\d$/.test(code) ? `${nombreTecla(code)} no se puede usar: los números son atajos del combate.` : `${nombreTecla(code)} no se puede usar.`);
      const otro = CONTROLES.find((c) => c.id !== control && antes[c.id] === code);
      const nuevas = asignar(antes, control, code);
      guardarTeclas(nuevas);
      this.entrada.cambiarTeclas(nuevas);
      this.reabrirControles(
        otro ? `${nombreTecla(code)} era de «${otro.nombre}»: ahora «${otro.nombre}» va con ${nombreTecla(antes[control])}.` : `«${nombre}» va ahora con ${nombreTecla(code)}.`,
      );
    });
  }

  /** Vuelve a pintar Controles sin perder la opción elegida, con una nota si la hay. */
  private reabrirControles(nota = ''): void {
    const e = this.eleccion;
    this.abrir('controles');
    this.eleccion = e;
    this.pintar();
    this.nota.textContent = nota;
  }

  /** Una nota al pie: en la tienda, que no tiene panel, va bajo las opciones. */
  private avisar(texto: string): void {
    if (ESTILO_TIENDA.has(this.pantalla)) this.pie.textContent = sinCortes(texto);
    else this.nota.textContent = texto;
  }

  /** La columna de opciones y, en el menú de pausa, el panel de la izquierda. */
  private red(): Red | null {
    return this.ctx.tiene('red') ? this.ctx.get<Red>('red') : null;
  }

  /** Lo que dice «En línea» en el menú: si estás conectado y cuántos juegan. */
  private detalleRed(): string {
    const red = this.red();
    if (!red || !red.enLinea) return 'Juegas sin conexión. Actívalo aquí para ver a los demás que juegan.';
    if (red.estado === 'conectado') {
      const otros = red.lista().filter((q) => !q.yo).length;
      return otros ? `${otros === 1 ? 'Juega 1 más' : `Juegan ${otros} más`}: quién y dónde. A los de tu isla los ves andar.` : 'Conectado. Ahora no juega nadie más.';
    }
    if (red.estado === 'error') return `No se pudo conectar (se vuelve a probar solo): ${red.fallo}`;
    return 'Conectando…';
  }

  /** Jugar en línea o sin conexión: en Opciones y en «En línea». */
  private opcionEnLinea(vuelta: 'opciones' | 'enlinea'): Opcion {
    const red = this.red();
    const si = red?.enLinea ?? false;
    return {
      texto: `En línea: ${si ? 'sí' : 'no'}`,
      detalle: si
        ? 'Te ven los que juegan en tu isla, con tu nombre, y tú a ellos. Elígelo para jugar sin conexión. Se recuerda en este navegador.'
        : 'Juegas sin conexión: nadie te ve. Elígelo para volver a jugar en línea.',
      activa: Boolean(red),
      elegir: () => {
        red?.alternar();
        const e = this.eleccion;
        this.abrir(vuelta);
        this.eleccion = Math.min(e, this.opciones.length - 1);
        this.pintar();
      },
    };
  }

  private pintar(): void {
    const tienda = ESTILO_TIENDA.has(this.pantalla);
    if (REJILLA.has(this.pantalla)) {
      // Se elige en la rejilla de la izquierda: la columna solo dice qué hacer.
      const disco = this.objeto ? DATOS.objetos[this.objeto]?.tipo === 'tecnica' : false;
      const instruccion = { equipo: 'Elige una criatura.', mover: '¿Con quién la cambias de sitio?', objetivo: disco ? '¿A quién se lo enseñas?' : '¿Con quién lo usas?' }[
        this.pantalla as 'equipo' | 'mover' | 'objetivo'
      ];
      this.lista.replaceChildren(el('p', 'menu-instruccion', instruccion));
    } else {
      this.lista.replaceChildren(
        ...this.opciones.map((o, i) => {
          const fila = el('div', 'menu-op');
          fila.setAttribute('role', 'menuitem');
          fila.classList.toggle('elegido', i === this.eleccion);
          fila.classList.toggle('apagado', !o.activa);
          fila.append(el('b', undefined, o.texto));
          // En la tienda no hay panel: la descripción va en la opción elegida.
          if (tienda && o.detalle && i === this.eleccion) fila.append(el('small', undefined, o.detalle));
          return fila;
        }),
      );
      // En las listas largas (probar sonidos), la elegida siempre a la vista.
      this.lista.querySelector('.elegido')?.scrollIntoView({ block: 'nearest' });
    }
    if (!tienda) this.pintarDetalle();
  }

  /** Lo de la izquierda, según la pantalla y la opción elegida. */
  private pintarDetalle(): void {
    const o = this.opciones[this.eleccion];
    // La mochila no se rehace al subir y bajar por los objetos: solo cambia la descripción (así
    // no se repite la animación del bolsillo).
    const vista = this.pantalla === 'mochila' ? `mochila-${this.bolsillo}` : this.pantalla;
    const previa = this.contenido.dataset.vista ?? '';
    if (vista === previa && this.pantalla === 'mochila') {
      this.contenido.querySelector('.menu-bolsa-texto')?.replaceChildren(...this.textoObjeto(o));
      return;
    }
    const hijos: HTMLElement[] = [];
    if (CON_REJILLA.has(this.pantalla)) hijos.push(this.rejilla());
    switch (this.pantalla) {
      case 'principal':
        hijos.push(this.resumen());
        break;
      case 'guia':
        hijos.push(this.guia.dibujar());
        break;
      case 'guia-3d':
        hijos.push(el('h2', 'menu-encabezado', this.guia.actual?.nombre ?? ''));
        if (o?.detalle) hijos.push(el('p', 'menu-ayuda', o.detalle));
        break;
      case 'criatura':
        if (o?.detalle) hijos.push(el('p', 'menu-ayuda', o.detalle));
        break;
      case 'datos':
        if (this.vista()) hijos.push(this.datos(this.vista()!));
        break;
      case 'vitrina':
        if (this.vista()) hijos.push(this.cabeceraVitrina(this.vista()!));
        break;
      case 'dev-alturas':
        hijos.push(this.cabeceraAlturas());
        break;
      case 'mochila':
        hijos.push(this.bolsa(previa.startsWith('mochila') ? 'cambia' : 'entra', o));
        break;
      case 'medallero':
        hijos.push(this.medallero(typeof o?.dato === 'number' ? o.dato : 1));
        break;
      case 'mapa':
        hijos.push(el('h2', 'menu-encabezado', this.partida.datos.nombre));
        break;
      case 'sustituir':
        hijos.push(el('h2', 'menu-encabezado', this.propuesta.nombre ?? 'Dani'),
          el('p', 'menu-ayuda', `Isla ${this.propuesta.isla ?? 1} · ${this.propuesta.equipo.length} en el equipo. La partida actual pasará a ser la copia anterior.`));
        break;
      case 'nueva':
        hijos.push(el('h2', 'menu-encabezado', '¿Empezar de cero?'), el('p', 'menu-ayuda', 'Esta partida sustituirá la copia anterior. Puedes recuperarla desde la portada.'));
        break;
      case 'equipo':
      case 'mover':
      case 'objetivo':
        break;
      case 'caja-refugio':
        hijos.push(this.cajaPantalla());
        break;
      case 'servicio': {
        // La criatura elegida, con su miniatura, para no confundir dos de la misma especie.
        const c = typeof o?.dato === 'number' ? this.partida.equipo[o.dato] : undefined;
        hijos.push(el('h2', 'menu-encabezado', this.titulo.textContent ?? ''));
        if (c) hijos.push(miniatura(c));
        if (o?.detalle) hijos.push(el('p', 'menu-ayuda', o.detalle));
        break;
      }
      case 'olvidar':
        for (const linea of o?.detalle?.split('\n') ?? []) hijos.push(el('p', 'menu-ayuda', linea));
        break;
      default:
        hijos.push(el('h2', 'menu-encabezado', this.titulo.textContent ?? ''));
        if (o?.detalle) hijos.push(el('p', 'menu-ayuda', o.detalle));
    }
    this.contenido.replaceChildren(...hijos);
    this.contenido.dataset.vista = vista;
  }

  /** El equipo en seis huecos, el dinero y las medallas: lo que se ve al abrir el menú. */
  private resumen(): HTMLElement {
    const caja = el('div', 'menu-resumen');
    caja.append(el('h2', 'menu-encabezado', this.partida.nombre));
    const huecos = el('div', 'menu-huecos');
    for (let i = 0; i < 6; i++) {
      const c = this.partida.equipo[i];
      const hueco = el('div', c ? 'menu-hueco' : 'menu-hueco vacio');
      if (c) {
        const max = vidaMaxima(c, DATOS);
        hueco.append(miniatura(c), el('b', undefined, nombreDe(c, DATOS)), el('small', undefined, `Nv. ${c.nivel}`), barraVida(c.vida, max));
      }
      huecos.append(hueco);
    }
    const cifras = el('div', 'menu-cifras');
    cifras.append(el('span', undefined, `Dinero ${this.partida.dinero}`));
    const tira = el('span', 'menu-tira');
    const ganadas = new Set(medallasGanadas(this.partida.estado.condiciones).map((m) => m.isla));
    tira.innerHTML = MEDALLAS.map((m) => svgPintadera(m.isla, ganadas.has(m.isla))).join('');
    cifras.append(tira);
    caja.append(huecos, cifras);
    return caja;
  }

  /** El menú de equipo de siempre: seis huecos en dos columnas, con vida y estado. */
  private rejilla(): HTMLElement {
    const caja = el('div', 'menu-equipo');
    const equipo = this.partida.equipo;
    for (let i = 0; i < 6; i++) {
      const c = equipo[i];
      if (!c) {
        caja.append(el('div', 'menu-tarjeta vacio'));
        continue;
      }
      const t = el('div', 'menu-tarjeta');
      const cursor = REJILLA.has(this.pantalla) && i === this.eleccion;
      t.classList.toggle('elegido', cursor || (this.pantalla === 'criatura' && i === this.elegida));
      t.classList.toggle('origen', this.pantalla === 'mover' && i === this.elegida);
      t.classList.toggle('apagado', REJILLA.has(this.pantalla) && this.opciones[i] !== undefined && !this.opciones[i].activa && !(this.pantalla === 'mover' && i === this.elegida));
      const max = vidaMaxima(c, DATOS);
      const cabeza = el('div', 'menu-tarjeta-cabeza');
      cabeza.append(el('b', undefined, nombreDe(c, DATOS)), el('span', 'menu-nivel', `Nv. ${c.nivel}`));
      const pie = el('div', 'menu-tarjeta-pie');
      pie.append(el('small', undefined, c.vida > 0 ? `Vida ${c.vida} / ${max}` : 'Debilitada'));
      if (c.estado) pie.append(el('i', 'menu-estado', NOMBRE_ESTADO[c.estado.tipo] ?? c.estado.tipo));
      // Sale a combatir la primera que está en pie, no la primera de la lista.
      if (i === equipo.findIndex((x) => x.vida > 0)) pie.append(el('i', 'menu-primera', 'Sale primera'));
      // Al elegir con quién usar un disco: si puede aprenderlo (D4).
      const disco = this.pantalla === 'objetivo' && this.objeto ? DATOS.objetos[this.objeto] : undefined;
      if (disco?.tipo === 'tecnica') {
        const puede = puedeAprenderTecnica(c, disco.id, DATOS);
        pie.append(el('i', 'menu-chip', puede === 'puede' ? 'Puede aprenderlo' : puede === 'ya-sabe' ? 'Ya lo sabe' : 'No puede'));
      }
      const datos = el('div', 'menu-tarjeta-datos');
      datos.append(cabeza, barraVida(c.vida, max), pie);
      t.append(miniatura(c), datos);
      caja.append(t);
    }
    return caja;
  }

  /** La ficha completa de una criatura: tipos, temperamento, experiencia, estadísticas y movimientos. */
  /** En la vitrina, arriba: su nombre, su nivel, sus tipos y lo que mide de verdad. */
  private cabeceraVitrina(c: Criatura): HTMLElement {
    const esp = DATOS.especies[c.especie];
    const caja = el('div', 'menu-vitrina-cabeza');
    const cabeza = el('div', 'menu-cabeza');
    cabeza.append(el('h2', undefined, nombreDe(c, DATOS)), el('span', 'menu-nivel', `Nv. ${c.nivel}`), chipsTipo(esp.tipos));
    const altura = alturaDe(c.especie);
    const mide = altura ? `Mide ${altura.toLocaleString('es-ES')} m. Aléjate del todo para verla junto a ti.` : '';
    caja.append(cabeza);
    if (mide) caja.append(el('p', 'menu-dato', mide));
    return caja;
  }

  /** La forma que mide el medidor: la del sitio de la caja en que se esté. */
  private especieAlturas(): string {
    const caja = this.caja();
    this.cajaIndice = Math.min(Math.max(0, this.cajaIndice), caja.length - 1);
    return caja[this.cajaIndice]!.id;
  }

  /** El medidor: el nombre y la altura de la elegida, la de su línea y cuánto se ve en combate. */
  private cabeceraAlturas(): HTMLElement {
    const id = this.especieAlturas();
    const esp = DATOS.especies[id]!;
    const m = alturaDe(id);
    const metros = (x: number | undefined) => (x === undefined ? 'sin altura' : `${x.toLocaleString('es-ES')} m`);
    const veces = (x: number) => `×${x.toLocaleString('es-ES', { maximumFractionDigits: 2 })}`;
    const caja = el('div', 'menu-vitrina-cabeza');
    const cabeza = el('div', 'menu-cabeza');
    cabeza.append(el('h2', undefined, `${esp.pok ? `Pok${esp.pok} · ` : ''}${esp.nombre}`), el('span', 'menu-nivel', metros(m)), chipsTipo(esp.tipos));
    caja.append(cabeza);
    caja.append(el('p', 'menu-dato', ALTURAS_REVISADAS.has(id) ? '✓ Altura revisada' : 'Altura pendiente de revisión'));
    if (m !== esp.altura) caja.append(el('p', 'menu-dato', `Cambiada por ti: en el juego mide ${metros(esp.altura)}.`));
    const linea = el('p', 'menu-dato');
    lineaDe(id).forEach((f, i) => {
      if (i) linea.append(' · ');
      linea.append(el(f === id ? 'strong' : 'span', undefined, `${ALTURAS_REVISADAS.has(f) ? '✓ ' : ''}${DATOS.especies[f]!.nombre} ${metros(alturaDe(f))}`));
    });
    caja.append(linea);
    caja.append(
      el(
        'p',
        'menu-dato',
        `En combate, comprimida: ${veces(escalaPorAltura(m, ESCALA_MAXIMA))} el tamaño de siempre de rival y ${veces(escalaPorAltura(m, ESCALA_MAXIMA_TUYA))} de tuya. La silueta eres tú (1,70 m); cada raya, un metro.`,
      ),
    );
    return caja;
  }

  /** ← → otra forma de la caja; ↑ ↓ más alta o más baja: de 0,1 m en 0,1 m, y desde 2 m, de medio en medio. */
  private moverAlturas(dir: 'n' | 's' | 'e' | 'o'): void {
    if (dir === 'e' || dir === 'o') {
      const n = this.caja().length;
      this.cajaIndice = (this.cajaIndice + (dir === 'e' ? 1 : -1) + n) % n;
    } else {
      const id = this.especieAlturas();
      const m = alturaDe(id) ?? 0.5;
      const sube = dir === 'n';
      const paso = (sube ? m >= 2 : m > 2) ? 0.5 : 0.1;
      ponerAltura(id, m + (sube ? paso : -paso));
    }
    this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
    this.abrir('dev-alturas');
  }

  /** A en el medidor: combate contra ella, salvaje y al nivel de tu mejor criatura, para verla en su sitio. */
  private probarAltura(): void {
    const nivel = Math.max(5, ...this.partida.equipo.map((c) => c.nivel));
    const salvaje = crearCriatura(DATOS, this.especieAlturas(), nivel, this.ctx.rng);
    this.cerrar();
    this.ctx.eventos.emit('encuentro:inicio', { salvajes: [salvaje], visible: false });
  }

  private datos(c: Criatura): HTMLElement {
    const caja = el('div', 'menu-ficha menu-datos');
    const esp = DATOS.especies[c.especie];
    const cabeza = el('div', 'menu-cabeza');
    cabeza.append(el('h2', undefined, nombreDe(c, DATOS)), el('span', 'menu-nivel', `Nv. ${c.nivel}`), chipsTipo(esp.tipos));
    caja.append(cabeza);
    const temp = DATOS.temperamentos.find((t) => t.id === c.temperamento);
    const efecto = temp && temp.sube !== temp.baja ? ` (+${NOMBRE_ESTADISTICA[temp.sube]}, −${NOMBRE_ESTADISTICA[temp.baja]})` : '';
    caja.append(el('p', 'menu-dato', `Temperamento: ${temp?.nombre ?? c.temperamento}${efecto} · Valía ${c.valia} de 14`));
    // Experiencia hasta el siguiente nivel.
    const desde = expParaNivel(c.nivel);
    const hasta = expParaNivel(c.nivel + 1);
    const exp = el('div', 'menu-exp');
    const barra = el('span', 'menu-vida');
    const relleno = el('i');
    relleno.style.width = `${Math.max(0, Math.min(1, (c.exp - desde) / Math.max(1, hasta - desde))) * 100}%`;
    relleno.style.background = '#5aa9e6';
    barra.append(relleno);
    exp.append(el('small', undefined, `Experiencia: faltan ${Math.max(0, hasta - c.exp)} para el nivel ${c.nivel + 1}`), barra);
    caja.append(exp);
    // Estadísticas, con una barra cada una (la más alta llena la barra).
    const est = calcularEstadisticas(c, DATOS);
    const tope = Math.max(...ESTADISTICAS.map((e) => est[e]));
    const tabla = el('div', 'menu-estadisticas');
    for (const e of ESTADISTICAS) {
      const fila = el('div', 'menu-estadistica');
      const b = el('span', 'menu-vida');
      const r = el('i');
      // La vida, la que le queda (con 8 / 25 la barra salía llena: era la vida máxima frente a la
      // estadística más alta; probador, 2026-11-24). El resto, frente a la más alta.
      const parte = e === 'vida' ? c.vida / Math.max(1, est.vida) : est[e] / tope;
      r.style.width = `${Math.max(0, Math.min(1, parte)) * 100}%`;
      r.style.background = e !== 'vida' ? '#f2a65a' : parte > 0.5 ? '#4cc26e' : parte > 0.2 ? '#f2c14e' : '#e5534b';
      b.append(r);
      fila.append(el('span', undefined, NOMBRE_ESTADISTICA[e]), el('b', undefined, e === 'vida' ? `${c.vida} / ${est.vida}` : String(est[e])), b);
      tabla.append(fila);
    }
    caja.append(tabla);
    const movs = el('ul', 'menu-movs');
    for (const m of c.movimientos) {
      const def = DATOS.movimientos[m.id];
      const li = el('li');
      li.append(el('b', undefined, def.nombre), chipTipo(def.tipo), el('small', undefined, sinCortes(`${NOMBRE_CATEGORIA[def.categoria] ?? ''} · Poder ${def.poder || '—'} · Precisión ${def.precision ?? '—'} · PP ${m.pp}/${def.pp}`)));
      movs.append(li);
    }
    caja.append(movs);
    return caja;
  }

  /** La mochila: los bolsillos arriba, la mochila dibujada y lo que dice el objeto elegido. */
  private bolsa(animacion: 'entra' | 'cambia', o: Opcion | undefined): HTMLElement {
    const caja = el('div', `menu-bolsa ${animacion}`);
    const pestanas = el('div', 'menu-bolsillos');
    BOLSILLOS.forEach((b, i) => pestanas.append(el('span', i === this.bolsillo ? 'elegido' : undefined, b.nombre)));
    const dibujo = el('div', 'menu-bolsa-dibujo');
    dibujo.innerHTML = svgMochila(BOLSILLOS[this.bolsillo].id);
    const texto = el('div', 'menu-bolsa-texto');
    texto.append(...this.textoObjeto(o));
    const cuerpo = el('div', 'menu-bolsa-cuerpo');
    cuerpo.append(dibujo, texto);
    caja.append(pestanas, cuerpo, el('p', 'menu-dato', `Dinero: ${this.partida.dinero}`));
    return caja;
  }

  /** Lo que se cuenta del objeto elegido en la mochila (o del bolsillo vacío). */
  private textoObjeto(o: Opcion | undefined): HTMLElement[] {
    if (typeof o?.dato !== 'string') return [el('p', 'menu-ayuda', BOLSILLOS[this.bolsillo].vacio)];
    if (o.dato.startsWith('llave:')) {
      const l = this.partida.llaves().find((x) => `llave:${x.id}` === o.dato);
      return l ? [el('h2', undefined, l.nombre), el('p', 'menu-ayuda', l.texto), el('p', 'menu-dato', 'Un objeto importante: no se gasta.')] : [];
    }
    const obj = DATOS.objetos[o.dato];
    const tecnica = obj.tipo === 'tecnica';
    const uso =
      obj.tipo === 'captura'
        ? 'Se lanza en combate, contra una criatura salvaje.'
        : obj.tipo === 'clave'
          ? 'Un objeto importante: no se gasta.'
          : o.activa
            ? `${tecnica ? 'Se le puede enseñar' : 'Se puede usar'}.`
            : tecnica
              ? 'Nadie de tu equipo puede aprenderlo ahora.'
              : 'Ahora no le hace falta a nadie.';
    // Un disco para siempre no se cuenta: se tiene o no.
    if (tecnica && obj.siempre) return [el('h2', undefined, obj.nombre), el('p', 'menu-ayuda', obj.descripcion), el('p', 'menu-dato', uso)];
    if (o.dato === 'repartidor') return [el('h2', undefined, obj.nombre), el('p', 'menu-ayuda', obj.descripcion), el('p', 'menu-dato', `Está ${this.partida.repartir ? 'encendido' : 'apagado'}. A: ${this.partida.repartir ? 'apagarlo' : 'encenderlo'}.`)];
    return [el('h2', undefined, obj.nombre), el('p', 'menu-ayuda', obj.descripcion), el('p', 'menu-dato', `Tienes ${this.partida.mochila[o.dato] ?? 0}. ${uso}`)];
  }

  /** Las pintaderas de todas las islas; la elegida, más grande y con su explicación. */
  private medallero(elegida: number): HTMLElement {
    const caja = el('div', 'menu-medallero');
    const ganadas = new Set(medallasGanadas(this.partida.estado.condiciones).map((m) => m.isla));
    const rejilla = el('div', 'menu-medallas');
    for (const m of MEDALLAS) {
      const fig = el('figure', m.isla === elegida ? 'elegida' : undefined);
      fig.innerHTML = svgPintadera(m.isla, ganadas.has(m.isla));
      fig.append(el('figcaption', undefined, nombreVisible(m)));
      rejilla.append(fig);
    }
    const m = MEDALLAS.find((x) => x.isla === elegida)!;
    const estado = ganadas.has(m.isla)
      ? `Ganada al vencer al gimnasio de ${m.gimnasio}.`
      : m.condicion
        ? `Por conseguir: vence al gimnasio de ${m.gimnasio ?? 'la isla'}.`
        : m.secreta
          ? 'Una isla que no sale en ningún mapa.'
          : 'Aún no se puede llegar a esta isla.';
    caja.append(el('h2', 'menu-encabezado', `Medallero · ${ganadas.size} de ${MEDALLAS.length}`), rejilla, el('p', 'menu-ayuda', m.secreta ? estado : `Pintadera de ${m.nombre}. ${estado}`));
    return caja;
  }

  private pintarMapa(): void {
    this.plano ??= planoIsla(this.partida.mundo);
    const p = this.plano;
    // El mapa ocupa el panel de la izquierda (sin ancho máximo, `.en-mapa`), sin meterse bajo la
    // columna de opciones (340) y dentro de su margen (64 a la izquierda); de alto, quitando los
    // márgenes (80) y el nombre de la isla (unos 60). Antes se salía del panel y se cortaba.
    const ancho = Math.max(200, window.innerWidth - 340 - 64 - 32);
    const alto = Math.max(200, window.innerHeight - 80 - 60 - 24);
    // Escala en cuartos de píxel: con números enteros, a 1366×768 bajaba de 3 a 2 y salía diminuto.
    const px = Math.max(2, Math.floor(Math.min(alto / p.alto, ancho / p.ancho) * 4) / 4);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.lienzo.width = p.ancho * px * dpr;
    this.lienzo.height = p.alto * px * dpr;
    this.lienzo.style.width = `${p.ancho * px}px`;
    this.lienzo.style.height = `${p.alto * px}px`;
    const g = this.lienzo.getContext('2d')!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Dentro de un edificio, el jugador está en la puerta por la que entró.
    const e = this.partida.estado;
    const donde = e.dentro && e.fuera ? e.fuera : { x: e.x, y: e.y };
    dibujarPlano(g, p, { px, jugador: donde });
  }

  private copiar(): void {
    void navigator.clipboard?.writeText(this.area.value).then(
      () => (this.nota.textContent = 'Copiado. Guárdalo en una nota.'),
      () => (this.nota.textContent = 'No se ha podido copiar: está seleccionado, cópialo con Ctrl+C o Cmd+C.'),
    );
  }

  private importar(): void {
    const g = importarCodigo(this.area.value);
    if (!g) {
      this.nota.textContent = 'Ese código no es válido. Comprueba que esté entero.';
      return;
    }
    this.confirmarPartida(g);
  }

  private confirmarPartida(g: Guardado): void {
    this.propuesta = g;
    this.entrada.olvidar();
    this.abrir('sustituir');
  }

  private cerrar(): void {
    this.abrir('cerrado');
    this.partida.cerrarMenu();
  }

  /** Mueve el cursor a otra opción, si existe; con sonido. */
  private mover(n: number): void {
    if (n >= 0 && n < this.opciones.length && n !== this.eleccion) {
      this.eleccion = n;
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
    }
    this.pintar();
  }

  pasoFijo(): void {
    if (this.pantalla === 'cerrado') return;
    // En exportar e importar manda el cuadro del código, que tiene el foco. Si lo perdiera, Esc y
    // Enter siguen funcionando desde aquí, y el foco vuelve al cuadro.
    if (this.pantalla === 'mote') {
      // Mientras se escribe, las teclas son letras: solo Enter y Esc, desde el cuadro.
      this.entrada.consumir('confirmar');
      this.entrada.consumir('cancelar');
      this.entrada.pulsacion();
      if (document.activeElement !== this.area) this.area.focus();
      return;
    }
    if (this.pantalla === 'importar' || this.pantalla === 'exportar' || this.pantalla === 'dev-alturas-copiar') {
      const enter = this.entrada.consumir('confirmar');
      const esc = this.entrada.consumir('cancelar');
      this.entrada.pulsacion();
      if (esc) return this.abrir(this.pantalla === 'dev-alturas-copiar' ? 'desarrollador' : 'opciones');
      if (enter) {
        if (this.pantalla === 'importar') this.importar();
        else this.copiar();
      }
      if (!this.area.hidden && document.activeElement !== this.area) this.area.focus();
      return;
    }
    let confirmar = this.entrada.consumir('confirmar');
    const cancelar = this.entrada.consumir('cancelar');
    const dir = this.entrada.pulsacion();
    if (this.espera > 0) {
      this.espera--;
      confirmar = false;
    }
    if (this.pantalla === 'guia' || this.pantalla === 'guia-3d') {
      const modelo = this.pantalla === 'guia-3d';
      if (cancelar) {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
        this.abrir(modelo ? 'guia' : 'principal');
      } else if (confirmar) {
        if (modelo) this.ctx.eventos.emit('estudio:pose', {});
        else if (this.guia.enFiltro) { this.guia.enFiltro = false; this.pintar(); }
        else if (this.guia.actual) this.abrir('guia-3d');
      } else if (dir && !modelo) {
        this.guia.mover(dir);
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
        this.pintar();
      }
      return;
    }
    // En el medidor de alturas, las flechas son suyas: ← → otra criatura, ↑ ↓ su altura; A, a combatir.
    if (this.pantalla === 'dev-alturas') {
      if (cancelar) {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
        this.abrir('desarrollador');
      } else if (confirmar) this.probarAltura();
      else if (dir) this.moverAlturas(dir);
      return;
    }
    // En la vitrina, las flechas mantenidas las lee el estudio (girar y acercar); A, la pose.
    if (this.pantalla === 'vitrina') {
      if (cancelar) {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
        this.abrir('datos');
      } else if (confirmar) {
        this.ctx.eventos.emit('estudio:pose', {});
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
      }
      return;
    }
    // En la caja manda su rejilla: el cursor recorre el equipo y los huecos, y A coge y suelta.
    if (this.pantalla === 'caja-refugio') return this.teclasCaja(confirmar, cancelar, dir);
    if (dir) {
      const lado = dir === 'e' ? 1 : dir === 'o' ? -1 : 0;
      if (REJILLA.has(this.pantalla)) {
        // La rejilla del equipo tiene dos columnas.
        this.mover(this.eleccion + (lado || (dir === 's' ? 2 : -2)));
      } else if (lado && this.pantalla === 'mochila') {
        this.bolsillo = (this.bolsillo + lado + BOLSILLOS.length) % BOLSILLOS.length;
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
        this.abrir('mochila');
      } else if (lado && this.pantalla === 'medallero') {
        // El medallero se ve en rejilla: ← y → también pasan de isla.
        this.mover((this.eleccion + lado + this.opciones.length) % this.opciones.length);
      } else if (this.pantalla === 'datos') {
        // → la vitrina 3D (autor, 2026-11-25); ↑ ↓, otra criatura del equipo (antes, ← →).
        if (dir === 'e') {
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
          this.abrir('vitrina');
        } else if (!lado && this.muestra) {
          const n = this.caja().length;
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
          this.verEnCaja((this.cajaIndice + (dir === 's' ? 1 : -1) + n) % n);
        } else if (!lado && this.partida.equipo.length > 1) {
          const n = this.partida.equipo.length;
          this.elegida = (this.elegida + (dir === 's' ? 1 : -1) + n) % n;
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
          this.abrir('datos');
        }
      } else if (!lado && this.opciones.length) {
        // Las listas dan la vuelta, como en los juegos de siempre.
        const n = this.opciones.length;
        this.mover((this.eleccion + (dir === 's' ? 1 : -1) + n) % n);
      }
    }
    if (cancelar) {
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
      if (this.pantalla === 'mochila') {
        // Desde Equipo → Objeto, se vuelve a esa criatura; si no, al menú.
        if (this.usarEn !== null) {
          this.elegida = this.usarEn;
          this.usarEn = null;
          this.abrir('criatura');
        } else this.abrir('principal');
        return;
      }
      // Al olvidar, X no decide sola: lleva a «No aprender», que se acepta con A.
      if (this.pantalla === 'olvidar') return this.mover(this.opciones.length - 1);
      if (this.pantalla === 'olvidar-si') return this.abrir('olvidar');
      const atras = ATRAS[this.pantalla];
      if (this.pantalla === 'datos' && this.muestra) this.volverCaja();
      else if (this.pantalla === 'dev-nivel' && this.muestra) this.abrir('datos');
      else if (atras === 'equipo') this.irEquipo(this.elegida);
      else if (atras) this.abrir(atras);
      else this.cerrar();
      return;
    }
    if (!confirmar) return;
    const o = this.opciones[this.eleccion];
    if (!o) return;
    if (!o.activa) {
      // Una opción apagada responde con el sonido de «no».
      this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
      return;
    }
    // Al probar sonidos, solo suena el elegido; en el medallero, elegir no hace nada.
    if (this.pantalla !== 'sonidos' && this.pantalla !== 'medallero') this.ctx.eventos.emit('sonido:tocar', { nombre: 'confirmar' });
    o.elegir();
  }

  dispose(): void {
    for (const q of this.quitar) q();
    this.raiz.remove();
  }
}

/**
 * Un ataque en una línea: nombre, tipo, categoría, cifras y PP (los que le quedan, si se dan), y lo
 * que hace. Para elegir cuál olvidar.
 */
function textoAtaque(id: string, pp?: number): string {
  const m = DATOS.movimientos[id]!;
  return `${m.nombre} · ${fichaAtaque(m, TIPO.get(m.tipo || 'comun')?.nombre ?? 'Común', pp)}`;
}

/**
 * Un texto de partes separadas por «·» que solo se parte entre partes: «X: volver» o «PP 35/35» se
 * partían por la mitad en una columna estrecha (probador, 2026-11-24).
 */
function sinCortes(texto: string): string {
  return texto
    .split(' · ')
    .map((parte) => parte.replaceAll(' ', '\u00a0'))
    .join(' · ');
}
