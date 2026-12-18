import { OLAS } from './ola';
// Subsistema «combate»: el combate por turnos, visto como en los juegos del género: en diagonal,
// tu criatura delante a la izquierda, de espaldas, y la rival al fondo a la derecha, mirándote
// (autor, 2026-11-10). Es una arena aparte, lejos de la isla, con un fondo pintado detrás y las
// criaturas de Meshy, cada una con su sombra suave. Las reglas son las del núcleo (src/core/combate.ts); los
// datos son provisionales (src/data/combate-prueba.ts). Lo lanzan los encuentros en la hierba y el
// primer entrenador. Lucha el equipo de «partida», y al acabar se le devuelve con su vida y su
// experiencia. Con teclado: flechas para elegir, E, Enter o Espacio para confirmar y Esc para volver.

import { EfectosAtaque } from './efectos-ataque';
import { SenalEstado, type Senal } from './tiniebla';
import { gestoEn, tiempos, resultadoVisual, type Golpe } from './secuencia';
import { familiaDe } from './familias';
import { Toma } from './toma';
import { presentacion } from '../../core/presentacion';
import { PRESENTACION_ATAQUES } from '../../data/presentacion-ataques';
import { brilloDe } from '../../arte/brillo';
import { avisoCaja } from './aviso-caja';
import { quienSaca } from './quien-saca';
import type { Brillo } from '../../core/brillo';
import {
  AdditiveBlending,
  Box3,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LineBasicNodeMaterial,
  LineSegments,
  Mesh,
  MeshBasicNodeMaterial,
  SRGBColorSpace,
  SphereGeometry,
  TextureLoader,
  Vector3,
  RingGeometry,
  type Fog,
  type Object3D,
  type Material,
  type Texture,
} from 'three/webgpu';
import { CLIMAS, describirMovimiento } from '../../core/describir';
import { agarrada, climaActual, debeRecargar, delAliado, esperaTransformacion, hayBrillanteSalvaje, iniciarCombate, objetivoDe, objetoUtilEnCombate, refsVivas, reemplazar, resolverTurno, type Accion, type EstadoCombate, type Evento, type FichaCombate, type Ref, type Resultado, responderOferta } from '../../core/combate';
import { separar, soltarPiezas, trocear } from '../../arte/despiece';
import { nombreDe } from '../../core/criatura';
import { guardarCapturada, MAX_EQUIPO } from '../../core/caja';
import type { Clima, Criatura, EstadisticaCombate } from '../../core/modelo';
import { CALIDAD_ZONA, MEDIA_BLANCA, MEDIA_VERDE, zonaBarra } from '../../core/captura';
import { crearRng } from '../../core/rng';
import { aprenderMovimiento, evolucionar, evolucionesPosibles, evolucionesTrasCombate, MAX_MOVIMIENTOS, movimientosDelNivel, repartirMovimientos, type SubidaNivel } from '../../core/progreso';
import { perdidaPorDerrota } from '../../core/economia';
import { BOLSILLOS, bolsilloDe, type IdBolsillo } from '../../data/bolsillos';
import { vidaMaxima } from '../../core/estadisticas';
import { gruposContra } from '../../core/tipos';
import { deQuien, type TipoInicial } from '../../data/pueblos';
import { MaterialDiorama } from '../../arte/material';
import { figuraCriatura } from '../../arte/criaturas3d';
import { crearEscenarioEvolucion, type EscenarioEvolucion } from './escenario-evolucion';
import { cargarModelo, rutaModelo } from '../../arte/modelos';
import { ESCALA_MAXIMA, ESCALA_MAXIMA_TUYA, escalaPorAltura } from '../../arte/escala-criaturas';
import { alturaDe } from '../../arte/alturas';
import { CUBOS, RADIO_CUBO, figuraCubo, girarCubo } from '../../arte/cubos';
import { SALA_INICIAL } from '../../data/interiores-isla1';
import { attribute, dot, float, mix, normalView, positionViewDirection, pow, smoothstep, uv, vec3 } from 'three/tsl';
import { avanceBarra, fraccionExp, tramosExp } from './barra-exp';
import { chipsEtapas, filaEtapas, sumarEtapa, type EtapasVistas } from './etapas';
import { DATOS_COMBATE_PRUEBA, ESPECIE_INICIAL, MODELO_DE } from '../../data/combate-prueba';
import { equipoDeEntrenador } from '../../data/equipos';
import { GIMNASIOS } from '../../data/gimnasios';
import { topeDeNivel } from '../../core/tope-nivel';
import { leerMargen } from '../menu/tope';
import { TIPOS } from '../../data/tipos';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Entrada } from '../entrada/entrada';
import type { Partida } from '../partida/partida';
import type { Render } from '../render/render';
import { sonidoDe, type NombreEfecto } from '../sonido/sonido';
import { aplicarJugadas, empezarReto, espejo, falta, huella, jugadaPorTiempo, REGLAS_1C1, SEGUNDOS_TURNO, type Jugada } from '../../core/reto';
import type { IdLado } from '../../core/combate';
import type { CanalReto, ComoAcaba } from '../red/retos';
import { ENCAJES, disponer, sitioEvolucion, sitiosDobles, type Encaje, type Sitio } from './encaje';

const DATOS = DATOS_COMBATE_PRUEBA;
const mayuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** La arena, lejos de la isla y de los interiores. */
const ARENA = new Vector3(600, 0, 600);
/** Dónde va cada criatura, respecto a la arena: la tuya delante a la izquierda, la rival al fondo. */
// La tuya, más adentro y atrás que al principio: su círculo se salía de la vista (autor, 2026-11-19).
const SITIO: [Vector3, Vector3] = [new Vector3(-1.6, 0, 1.1), new Vector3(2.35, 0, -1.85)];
/**
 * En el dos contra dos (el terrero de Agaete), por posición (lado × 2 + hueco): las dos tuyas
 * delante, la tuya a la izquierda y la del amigo a su lado; las dos rivales al fondo.
 */
// Las rivales, más al centro: a la derecha las tapaban tus fichas (2026-11-23).
const SITIO2: readonly Vector3[] = [new Vector3(-2.15, 0, 0.9), new Vector3(-0.35, 0, 1.65), new Vector3(0.35, 0, -2.55), new Vector3(2.15, 0, -2.3)];
/** En el dos contra dos, la cámara algo más atrás y más alta: caben las cuatro. */
const CAMARA2 = new Vector3(0.1, 3.4, 10.9);
/** El tamaño de siempre en cada lado; cada criatura lo multiplica según su altura (escalaPorAltura). */
const TAMANO: [number, number] = [1.0, 0.95];
/** El tope de la escala por altura en cada lado: la rival, al fondo, puede crecer más (escala-criaturas). */
const TOPE: [number, number] = [ESCALA_MAXIMA_TUYA, ESCALA_MAXIMA];
/**
 * Hacia dónde miran: la una a la otra, sobre la diagonal, con la tuya un poco más de espaldas y la
 * rival un poco más de frente para que se le vea la cara (autor, 2026-11-10: más en las esquinas y
 * más giradas).
 */
const GIRO: [number, number] = [2.4, -0.75];
const CAMARA = new Vector3(0.1, 2.7, 8.6);
/**
 * Dónde evoluciona una criatura: en el centro, un poco hacia la cámara, mirándola, y algo alta: la
 * isla flota y su peñón no debe quedar tapado por el cuadro de texto.
 */
const CENTRO_EVOLUCION = new Vector3(0.15, 0.6, 0.2);
/** El fondo de la evolución: blanco roto (autor, 2026-11-19). */
const FONDO_EVOLUCION = new Color('#f2ede4');

/**
 * Los trece círculos del Sello (HISTORIA.md: el cubo de Metatrón), en el suelo bajo la criatura que
 * evoluciona: uno en el centro, seis alrededor y seis más fuera.
 */
const CIRCULOS_SELLO: readonly [number, number][] = [
  [0, 0],
  ...Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 3) * 0.55, Math.sin((i * Math.PI) / 3) * 0.55]),
  ...Array.from({ length: 6 }, (_, i): [number, number] => [Math.cos((i * Math.PI) / 3) * 1.1, Math.sin((i * Math.PI) / 3) * 1.1]),
];
/**
 * El Sello, a este tamaño: entero llegaba a 1,39 del centro y el relieve de la isla se comía los
 * círculos de fuera (probador, 2026-11-19). Así llega a 1,08, dentro del suelo liso.
 */
const ESCALA_SELLO = 0.78;
const MIRA = new Vector3(0.15, 0.4, 0);
/** El cubo de captura con que sale cada criatura (por ahora, el blanco, el básico). */
const CUBO: [number, number] = [0, 0];
/** Desde qué altura cae el cubo y cuánto sube al rebotar. */
const CAIDA = 2.6;
const REBOTE = 0.5;
/** Segundos de cada fundido, al entrar y al salir. */
/** Los fondos de combate que hay en src/assets/fondos/, por nombre sin extensión (solo los que existen). */
const URL_FONDOS = new Map(
  Object.entries(import.meta.glob<string>('../../assets/fondos/*.{webp,jpg,jpeg,png}', { eager: true, query: '?url', import: 'default' })).map(([ruta, url]) => [ruta.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url]),
);
const FUNDIDO = 0.55;
/** Lo más que se mueve la cámara al sacudirse, en unidades del mundo. */
const SACUDIDA_MAXIMA = 0.12;

/** Los bolsillos que se abren en combate: lo que cura y los cubos (objetos clave y técnicas, no). */
const BOLSILLOS_COMBATE: readonly IdBolsillo[] = ['botiquin', 'cubos'];
/** Segundos que tarda la flecha de la barra de captura en cruzarla de lado a lado. */
const BARRIDO = 1.1;

const NOMBRE_TIPO = new Map<string, string>(TIPOS.map((t) => [t.id, t.nombre]));
const COLOR_TIPO = new Map<string, number>(TIPOS.map((t) => [t.id, t.color]));
/**
 * El icono de la categoría de un ataque, en un cuadradito (autor, 2026-11-19), dibujo propio:
 * una pesa para los físicos (Fuerza), un destello para los mágicos (Magia) y dos flechas, sube y
 * baja, para los de estado.
 */
const ICONO_CATEGORIA: Record<string, { color: string; dibujo: string; nombre: string }> = {
  // La pesa, en diagonal y con discos redondos: recta, a su tamaño, parecía una «H» (probador).
  fisico: { color: '#C9542A', nombre: 'Físico (Fuerza)', dibujo: '<g transform="rotate(-40 12 12)"><rect x="6" y="10.6" width="12" height="2.8" rx="1"/><circle cx="5.2" cy="12" r="3.6"/><circle cx="18.8" cy="12" r="3.6"/></g>' },
  magico: { color: '#4766CC', nombre: 'Mágico (Magia)', dibujo: '<path d="M12 3 L14 10 L21 12 L14 14 L12 21 L10 14 L3 12 L10 10 Z"/>' },
  estado: { color: '#8A847E', nombre: 'De estado', dibujo: '<path d="M8 4 L12 9 H9.5 V20 H6.5 V9 H4 Z"/><path d="M16 20 L20 15 H17.5 V4 H14.5 V15 H12 Z"/>' },
};
const iconoCategoria = (categoria: string) => {
  const i = ICONO_CATEGORIA[categoria] ?? ICONO_CATEGORIA.estado;
  return `<svg class="combate-categoria" viewBox="0 0 24 24" role="img" aria-label="${i.nombre}"><title>${i.nombre}</title><rect width="24" height="24" rx="5" fill="${i.color}"/><g fill="#fff">${i.dibujo}</g></svg>`;
};
/**
 * La etiqueta de un tipo, en su color. Con letra oscura en los tipos claros: blanca sobre Hielo,
 * Aire o Eléctrico no se leía (probador, 2026-11-19).
 */
function chipTipo(t: string): string {
  const color = COLOR_TIPO.get(t) ?? 0xa8a29e;
  const c = new Color(color);
  const luz = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return `<i style="background:#${color.toString(16).padStart(6, '0')};color:${luz > 0.42 ? '#2B2320' : '#FFFFFF'}">${NOMBRE_TIPO.get(t) ?? t}</i>`;
}
/** Los tipos de una criatura, en sus colores, para ponerlos bajo su nombre (autor, 2026-11-19). */
const chipsTipos = (tipos: readonly string[]) => tipos.map(chipTipo).join('');
/**
 * El estado alterado, junto a los tipos (autor, 2026-12-12: «puedes quemar a alguien pero no lo
 * ves»). En sustantivo, para no dar género a la criatura.
 */
const CHIP_ESTADO: Record<string, { texto: string; fondo: string; letra: string }> = {
  quemado: { texto: 'Quemadura', fondo: '#E2552B', letra: '#FFFFFF' },
  dormido: { texto: 'Sueño', fondo: '#8C8FA8', letra: '#FFFFFF' },
  paralizado: { texto: 'Parálisis', fondo: '#E8C21A', letra: '#2B2320' },
  envenenado: { texto: 'Veneno', fondo: '#9B4FB0', letra: '#FFFFFF' },
  intoxicado: { texto: 'Veneno grave', fondo: '#6E2C86', letra: '#FFFFFF' },
};
/** El cubo de la salvaje que ya tienes: un cubo pequeño en perspectiva, dibujo propio. */
const CUBO_CAPTURADA =
  '<svg class="combate-capturada" viewBox="0 0 20 20" role="img" aria-label="Ya la tienes"><title>Ya la tienes</title>' +
  '<path d="M10 2 L17 6 L10 10 L3 6 Z" fill="#FFF6E0"/><path d="M3 6 L10 10 L10 18 L3 14 Z" fill="#F2B544"/><path d="M17 6 L10 10 L10 18 L17 14 Z" fill="#C9822B"/>' +
  '<path d="M10 2 L17 6 L17 14 L10 18 L3 14 L3 6 Z M3 6 L10 10 L17 6 M10 10 L10 18" fill="none" stroke="#2B2320" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const chipEstado = (estado: string | null | undefined) => {
  const e = estado ? CHIP_ESTADO[estado] : undefined;
  return e ? `<i class="combate-estado" style="background:${e.fondo};color:${e.letra}">${e.texto}</i>` : '';
};
const ESTADISTICA: Record<string, string> = { fuerza: 'la fuerza', escudo: 'el escudo', magia: 'la magia', resMagica: 'la resistencia mágica', celeridad: 'la celeridad' };

/** `espera`: en un reto en línea, tu jugada ya ha salido y falta la del rival. */
type Fase = 'fuera' | 'entrando' | 'mensajes' | 'menu' | 'barra' | 'saliendo' | 'espera';

/** Segundos sin jugada del rival (tras mandar la tuya) para darle el reto por abandonado. */
const ESPERA_RIVAL = 120;

/** Lo que se dice cuando el rival acaba el reto por su cuenta. */
function textoFinRival(como: ComoAcaba, nombre: string): { texto: string; gane: boolean } {
  if (como === 'sin-red') return { texto: 'Se perdió la conexión. No se ha podido continuar el reto.', gane: false };
  if (como === 'rendido') return { texto: `${nombre} se rinde. ¡Ganas el reto!`, gane: true };
  if (como === 'fuera') return { texto: `${nombre} se ha ido del combate. ¡Ganas el reto!`, gane: true };
  if (como === 'cerrado') return { texto: `${nombre} ha cerrado el reto. Queda en nada.`, gane: false };
  return { texto: 'Los dos combates ya no van iguales (se han desincronizado). El reto queda en nada.', gane: false };
}

/**
 * Un reto 1 contra 1 en línea (ONLINE.md, O3). El estado de verdad (`canon`) es el mismo en los dos navegadores,
 * con quien reta en el lado 0; el que se pinta (`estado` de Combate) es el de tu lado abajo (`espejo`). Cada
 * paso, cada uno manda su jugada y, con las dos, los dos navegadores resuelven igual.
 */
interface RetoEnCurso {
  canal: CanalReto;
  lado: IdLado;
  nombre: string;
  canon: EstadoCombate;
  /** El paso que se está decidiendo: cuenta los turnos y los reemplazos. */
  paso: number;
  mia: Jugada | null;
  enviando: boolean;
  suyas: Map<number, Jugada>;
  /** Segundos que te quedan para decidir. */
  limite: number;
  /** Segundos esperando la jugada del rival. */
  espera: number;
  /** Si el reto acaba fuera del combate (te rindes, el rival se va…): qué se dice y si ganas. */
  final: { texto: string; gane: boolean } | null;
}
/**
 * Qué menú está abierto: el principal, los ataques, la mochila, el equipo, el cambio obligado, la
 * rival a la que atacar, o qué ataque olvidar para aprender uno nuevo (y su «¿seguro?»).
 */
type Menu = 'raiz' | 'confirmar-huida' | 'ataques' | 'mochila' | 'equipo' | 'forzado' | 'objetivo' | 'olvidar' | 'olvidar-si' | 'oferta' | 'oferta-equipo';

interface Opcion {
  html: string;
  activa: boolean;
  elegir: () => void;
}

/** Un paso de la función: un mensaje, una animación o las dos cosas a la vez. */
interface Paso {
  texto?: string;
  /** El efecto que suena al empezar el paso (tabla EFECTOS de «sonido»). */
  sonido?: NombreEfecto;
  duracion: number;
  /** Se puede adelantar pulsando. */
  saltable: boolean;
  /** Segundos antes de poder adelantarlo (0,25 si no se dice). */
  minimo?: number;
  empezar?: () => void;
  /** t de 0 a 1 a lo largo del paso. */
  animar?: (t: number) => void;
  /** Si se dice, el paso no acaba hasta que devuelva true (o pasen `maximo` segundos). */
  listo?: () => boolean;
  maximo?: number;
}

interface Luchador {
  raiz: Group;
  giro: number;
  /** Desplazamiento de la animación actual (embestida, temblor, caída), sobre su sitio. */
  extra: Vector3;
  estira: number;
  escala: number;
  visible: boolean;
  /** Su alto en la arena, según su altura: para poner a su medida el destello y las chispas. */
  alto: number;
  /** Cuánto se aparta de su sitio por ser grande: la tuya, hacia el centro, para no salirse por la izquierda. */
  ajuste: Vector3;
}

export class Combate implements Subsistema {
  static readonly id = 'combate';
  static readonly deps: readonly string[] = ['render', 'entrada', 'partida'];

  private quienSaca(): string {
    if (this.reto) return this.reto.nombre;
    return quienSaca(this.entrenador, this.partida.amigos);
  }

  private ctx!: Ctx;
  /** El reto en línea de ahora, o null. */
  private reto: RetoEnCurso | null = null;
  private relojReto!: HTMLParagraphElement;
  private partida!: Partida;
  private entrada!: Entrada;
  private render!: Render;
  private arena = new Group();
  private materiales: Material[] = [];
  private materialCubo!: MaterialDiorama;
  /** Si ya se ha dicho lo que gana el resto del equipo con el repartidor, en esta tanda de experiencia. */
  private repartoContado = false;
  /** Las criaturas a las que ya se avisó, en este combate, de que el tope de nivel las frena. */
  private avisadasTope = new Set<string>();
  /** El cubo de captura lanzado, desde que sale hasta que se abre o acaba el combate. */
  private cuboCaptura: Group | null = null;
  private materialDestello!: MeshBasicNodeMaterial;
  private esferaDestello = new SphereGeometry(0.5, 20, 14);
  private fondoProvisional!: Texture;
  /** Las salas pintadas por código de los gimnasios sin fondo propio, por tipo. */
  private salas = new Map<string, Texture>();
  /** Los fondos pintados que ya se han cargado, por nombre (sin extensión). */
  private fondos = new Map<string, Texture>();
  /** El fondo pintado de los gimnasios (un interior con su volcán; probador, 2026-11-13). */
  private guardado: { fondo: Color | Texture | null; niebla: Fog | null } | null = null;

  private fase: Fase = 'fuera';
  private reloj = 0;
  private estado: EstadoCombate | null = null;
  /** Por posición: lado × 2 + hueco (en el 1 contra 1, la 0 y la 2). */
  private luchadores: (Luchador | null)[] = [null, null, null, null];
  private cola: Paso[] = [];
  private paso: Paso | null = null;
  private tPaso = 0;
  private eleccion = 0;
  private menuActual: Menu = 'raiz';
  /** El bolsillo de la mochila que se ve en combate (solo los que se usan luchando). */
  private bolsillo = 0;
  private opciones: Opcion[] = [];
  /** La figura de cada criatura del combate, por su uid: se cargan todas al empezar. */
  private figuras = new Map<string, Group>();
  /** La figura de la otra forma de las tuyas que se transforman (y su alto), cargada al empezar. */
  private figurasAlternas = new Map<string, Group>();
  private altosAlternos = new Map<string, number>();
  /** Elegido «Transformar»: el ataque que se elija irá con la transformación delante. */
  private transformarPendiente = false;
  /** El alto de cada figura en la arena, por uid. */
  private altos = new Map<string, number>();
  /** Nivel de cada criatura tuya al empezar: las que suben y ya pueden, evolucionan al ganar. */
  private nivelesAntes = new Map<string, number>();
  /** La figura de la forma siguiente de cada criatura tuya, por «uid>especie», cargada de antemano. */
  private figurasEvolucion = new Map<string, { figura: Group; alto: number }>();
  /** La evolución en curso: hasta el destello, Esc la para. */
  private evolucion: { parable: boolean; cancelada: boolean } | null = null;
  /**
   * La pregunta de qué ataque olvidar: de quién (su índice en tu equipo), el ataque nuevo, el hueco
   * que se ha elegido para olvidar y el aviso de que ya se ha decidido (el paso de la cola espera).
   */
  private olvido: { indice: number; nuevo: string; hueco?: number; hecho: { listo: boolean } } | null = null;
  /** Desde que empieza la escena de la evolución hasta que se cierra la arena: su cámara es la de siempre. */
  private escenaEvolucion = false;
  /** Solo los ganchos de prueba: el fondo de este combate, de cualquier isla. */
  private fondoForzado: string | null = null;
  /** El encaje del fondo de este combate (encaje.ts), o null: la cámara y los sitios de siempre. */
  private encaje: Encaje | null = null;
  /** La cámara, los sitios y las escalas que salen del encaje, para la pantalla de ahora. */
  private disp: { camara: Vector3; mira: Vector3; sitios: Vector3[]; escalas: number[] } | null = null;
  /** En la evolución con fondo pintado (encaje.ts, EVOLUCIONES): su encaje y lo que sale de él. */
  private encajeEvolucion: { horizonte: number; sitio: Sitio } | null = null;
  private dispEvolucion: { camara: Vector3; mira: Vector3; sitio: Vector3; escala: number } | null = null;
  /** El grupo de la evolución en curso, para recolocarlo si cambia el tamaño de la ventana. */
  private grupoEvolucion: Group | null = null;
  /**
   * Las sombras suaves bajo las criaturas, en todos los fondos. Las plataformas de jable 3D se
   * quitaron (autor, 2026-12-04: «si a un fondo le cascas el pedazo círculo ese para cada pokemon
   * pierde mucho»).
   */
  private sombras: Mesh[] = [];
  /** Lo que la evolución apaga de la arena (las sombras): se vuelve a encender al abrirla otra vez. */
  private apagadasEvolucion: Object3D[] = [];
  /** Lo que queda de cada evolución hasta que se cierra la arena: su grupo y lo que hay que soltar. */
  private restosEvolucion: { grupo: Group; nuevos: { dispose(): void }[] }[] = [];
  /** El escenario de evolución a la fuerza («Probar evolución», modo desarrollador), o null: el de su tipo. */
  private tipoEvolucion: string | null = null;
  /** Contra quién se lucha: el id del entrenador, o null si es salvaje. */
  private entrenador: string | null = null;
  /** La barra de captura (F08): qué cubo se lanza y cuánto lleva la flecha moviéndose. */
  private barra!: HTMLDivElement;
  private flecha!: HTMLElement;
  private lanzamiento: { objeto: string; t: number } | null = null;
  /** La agarrada del terrero (su campo, `agarre`): pendiente hasta el primer menú, y su barra. */
  private agarradaPendiente = false;
  private agarre: { t: number } | null = null;
  private efectos = new EfectosAtaque();
  private senal = new SenalEstado();
  private clasico = new URLSearchParams(location.search).has('combate-clasico');
  private trauma = 0;
  private vidaVista = [0, 0, 0, 0];
  /** El dos contra dos: formato, cuántas del lado 0 son tuyas (el resto, del amigo) y quién saca a cada rival. */
  private formato: 1 | 2 = 1;
  private nPropias = 0;
  private nombresRival: string[] = [];
  private nombreAliado = '';
  /** En el dos contra dos, desde qué índice del equipo rival las criaturas son del segundo rival. */
  private corteRival = Infinity;
  private movElegido = 0;

  // Interfaz.
  private raiz!: HTMLDivElement;
  private texto!: HTMLParagraphElement;
  private menu!: HTMLDivElement;
  private botones: HTMLSpanElement[] = [];
  /** El estado alterado que se ve en cada hueco, al ritmo de los mensajes (no el del final del turno). */
  private estadoVisto: (string | null)[] = [null, null, null, null];
  private fichas: { dueno: HTMLElement; nombre: HTMLElement; nivel: HTMLElement; chips: HTMLElement; etapas: HTMLElement; relleno: HTMLElement; numeros: HTMLElement | null; exp: HTMLElement | null; expCaja: HTMLElement | null }[] = [];
  /**
   * La experiencia que enseña la barra de cada criatura tuya (por uid). Va con los mensajes, no con el
   * estado del final del turno, que ya la lleva sumada.
   */
  private expVista = new Map<string, { exp: number; nivel: number }>();
  /** La criatura de cada hueco, para saber qué barra mover. */
  private uidEn: (string | null)[] = [null, null, null, null];
  /** Subidas y bajadas de estadísticas de la que está en cada hueco, según los mensajes ya vistos. */
  private etapasVistas: EtapasVistas[] = [{}, {}, {}, {}];
  /** Los chips de tipo de cada hueco, para repintarlos junto a los de etapas. */
  private tiposEn: string[] = ['', '', '', ''];
  /** El último ataque elegido por cada criatura (uid → id del ataque): el cursor vuelve a él (autor, 2026-11-19). */
  private ultimoAtaque = new Map<string, string>();
  private velo!: HTMLDivElement;
  /** La tabla de tipos (tecla T): qué le hace daño a la rival y qué a la tuya. */
  private panelTipos!: HTMLDivElement;
  /** La arena o el viento del campo del gimnasio, en pantalla. */
  private clima!: HTMLDivElement;

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    this.entrada = ctx.get<Entrada>('entrada');
    this.render = ctx.get<Render>('render');
    this.montarArena();
    this.montarInterfaz();
    this.fondoProvisional = fondoProvisional();
    // Los fondos pintados por el autor (src/assets/fondos/): los dos de Lanzarote, que valen para
    // todo, y los de cada paisaje de esta isla (DatosIsla.fondos). Solo se piden los que existen; si
    // falta uno, el de Lanzarote, y sin ninguno, el provisional hecho por código.
    const nombres = new Set(['combate-exterior', 'combate-gimnasio', ...Object.values(this.partida.datos.fondos ?? {})]);
    for (const nombre of nombres) void this.cargarFondo(nombre);
    // Hablar con un entrenador no vencido (o que te vea) acaba en combate (F16).
    ctx.eventos.on('dialogo:cerrar', ({ guionId }) => {
      const inicial = this.partida.estado.inicial;
      const def = this.partida.datos.entrenadores[guionId];
      if (!def || !inicial || this.partida.vencidos.includes(guionId)) return;
      // Quien pregunta antes de luchar, solo si le has dicho que sí.
      if (def.pregunta && !this.partida.estado.condiciones.includes(`listo:${guionId}`)) return;
      const rng = crearRng(`rival-${guionId}`);
      // El equipo según tu inicial (data/equipos.ts, el mismo que usa el simulador de partida).
      const { rivales: equipo, pareja } = equipoDeEntrenador(guionId, this.partida.datos.entrenadores, inicial as TipoInicial, rng);
      // Los dos líderes juntos (el terrero de Agaete): dos contra dos, con tu segundo amigo al lado.
      if (def.pareja && pareja) {
        void this.empezar([...equipo, ...pareja.delOtro], guionId, {
          formato: 2,
          aliado: pareja.aliado,
          activosRival: [0, equipo.length],
          nombresRival: def.pareja.nombres,
          nombreAliado: def.pareja.aliado?.nombre ?? this.partida.amigos.amigo2 ?? 'Tu amigo',
        });
        return;
      }
      void this.empezar(equipo, guionId);
    });
    ctx.eventos.on('evolucion:fuera', () => void this.evolucionarFuera());
    ctx.eventos.on('reto:empezar', ({ lado, equipos, semilla, nombreRival, canal }) => void this.abrirReto(lado, equipos, semilla, nombreRival, canal as CanalReto));
    ctx.eventos.on('encuentro:inicio', ({ salvajes, tipoEvolucion, fondo, dobles }) => {
      this.tipoEvolucion = tipoEvolucion ?? null;
      // Ganchos de prueba: un fondo de cualquier isla y, con dos salvajes, el dos contra dos.
      this.fondoForzado = fondo ?? null;
      // La del amigo, una copia de tu primera con otro uid: con el mismo, las figuras (por uid) se
      // pisaban y solo se veían tres criaturas (probador, 2026-11-29).
      const copia = { ...structuredClone(this.partida.equipo[0]!), uid: `${this.partida.equipo[0]?.uid ?? 'amigo'}-amigo` };
      const op = dobles && salvajes.length >= 2 ? { formato: 2 as const, aliado: [copia], activosRival: [0, 1], nombreAliado: 'Tu amigo' } : {};
      void (fondo ? this.cargarFondo(fondo) : Promise.resolve()).then(() => this.empezar(salvajes as Criatura[], null, op));
    });
  }

  /** Carga un fondo pintado (src/assets/fondos/) si existe y no estaba ya. */
  private cargarFondo(nombre: string): Promise<void> {
    const url = URL_FONDOS.get(nombre);
    if (!url || this.fondos.has(nombre)) return Promise.resolve();
    return new Promise((listo) =>
      new TextureLoader().load(
        url,
        (t) => {
          t.colorSpace = SRGBColorSpace;
          this.fondos.set(nombre, t);
          listo();
        },
        undefined,
        () => listo(),
      ),
    );
  }

  /** La arena: los materiales de las criaturas y una sombra suave por posición. */
  private montarArena(): void {
    this.materialCubo = new MaterialDiorama({ bordes: [-0.1, 0.45], especular: 0.25, dureza: 30, rebote: 0.15 }, attribute('color', 'vec3'));
    this.materialDestello = new MeshBasicNodeMaterial({ color: '#fffbe8', transparent: true, depthWrite: false, blending: AdditiveBlending });
    this.materialDestello.toneMapped = false;
    this.materiales.push(this.materialCubo, this.materialDestello);
    this.arena.position.copy(ARENA);
    this.arena.add(this.efectos.malla, this.senal.malla, this.efectos.acabado.malla, this.efectos.ola.grupo);
    this.arena.visible = false;
    // Una sombra suave por posición, oscura en el centro y que se desvanece hacia el borde.
    const matSombra = new MeshBasicNodeMaterial({ color: '#1d1410', transparent: true, depthWrite: false });
    // Más opaca que al principio (0,42): sobre el suelo oscuro del gimnasio de Roca no se veía.
    matSombra.opacityNode = float(0.6).mul(float(1).sub(smoothstep(0.1, 0.5, uv().sub(0.5).length())));
    this.materiales.push(matSombra);
    const geoSombra = new CircleGeometry(1, 32);
    for (let p = 0; p < 4; p++) {
      const sombra = new Mesh(geoSombra, matSombra);
      sombra.rotation.x = -Math.PI / 2;
      sombra.renderOrder = -1;
      sombra.visible = false;
      this.arena.add(sombra);
      this.sombras.push(sombra);
    }
    this.ctx.escena.add(this.arena);
  }

  private montarInterfaz(): void {
    const raiz = document.createElement('div');
    raiz.className = 'combate';
    raiz.hidden = true;
    raiz.innerHTML = `
      <div class="calima combate-clima" hidden aria-hidden="true"></div>
      <div class="combate-ficha propia"><p class="combate-dueno" hidden></p><p class="combate-nombre"></p><p class="combate-nivel"></p><p class="combate-chips"></p><p class="combate-etapas"></p><div class="combate-vida"><div class="combate-relleno"></div></div><p class="combate-numeros"></p><div class="combate-exp" hidden><div class="combate-exp-relleno"></div></div></div>
      <div class="combate-ficha propia2"><p class="combate-dueno" hidden></p><p class="combate-nombre"></p><p class="combate-nivel"></p><p class="combate-chips"></p><p class="combate-etapas"></p><div class="combate-vida"><div class="combate-relleno"></div></div><p class="combate-numeros"></p><div class="combate-exp" hidden><div class="combate-exp-relleno"></div></div></div>
      <div class="combate-ficha rival"><p class="combate-dueno" hidden></p><p class="combate-nombre"></p><p class="combate-nivel"></p><p class="combate-chips"></p><p class="combate-etapas"></p><div class="combate-vida"><div class="combate-relleno"></div></div></div>
      <div class="combate-ficha rival2"><p class="combate-dueno" hidden></p><p class="combate-nombre"></p><p class="combate-nivel"></p><p class="combate-chips"></p><p class="combate-etapas"></p><div class="combate-vida"><div class="combate-relleno"></div></div></div>
      <div class="combate-caja"><p class="combate-texto" aria-live="assertive"></p><div class="combate-menu" hidden></div></div>
      <div class="combate-tipos" hidden></div>
      <p class="combate-reloj" hidden aria-live="off"></p>
      <div class="combate-barra" hidden><i class="blanca"></i><i class="verde"></i><b class="flecha"></b></div>
      <div class="combate-velo"></div>`;
    document.body.append(raiz);
    this.raiz = raiz;
    this.texto = raiz.querySelector('.combate-texto')!;
    this.menu = raiz.querySelector('.combate-menu')!;
    this.velo = raiz.querySelector('.combate-velo')!;
    this.panelTipos = raiz.querySelector('.combate-tipos')!;
    this.relojReto = raiz.querySelector('.combate-reloj')!;
    // La arena o el viento del gimnasio, en pantalla durante el combate: las motas de la calima, más.
    this.clima = raiz.querySelector('.combate-clima')!;
    for (let i = 0; i < 36; i++) {
      const mota = document.createElement('i');
      mota.style.top = `${4 + ((i * 29) % 92)}%`;
      // Para lo que cae (piedras, lluvia, granizo), dónde cae: repartido a lo ancho.
      mota.style.setProperty('--x', `${2 + ((i * 37) % 96)}%`);
      mota.style.setProperty('--d', `${4 + ((i * 3) % 5)}s`);
      mota.style.animationDelay = `${-((i * 1.7) % 6)}s`;
      mota.style.transform = `scale(${0.7 + ((i * 3) % 5) * 0.15})`;
      this.clima.append(mota);
    }
    this.barra = raiz.querySelector('.combate-barra')!;
    this.flecha = raiz.querySelector('.combate-barra .flecha')!;
    // Las zonas, con los anchos del núcleo: así lo que se ve es lo que cuenta.
    const zona = (clase: string, media: number) => (raiz.querySelector<HTMLElement>(`.combate-barra .${clase}`)!.style.cssText = `left:${(0.5 - media) * 100}%;width:${media * 200}%`);
    zona('blanca', MEDIA_BLANCA);
    zona('verde', MEDIA_VERDE);
    for (const ficha of raiz.querySelectorAll('.combate-ficha')) {
      this.fichas.push({
        dueno: ficha.querySelector('.combate-dueno')!,
        nombre: ficha.querySelector('.combate-nombre')!,
        nivel: ficha.querySelector('.combate-nivel')!,
        chips: ficha.querySelector('.combate-chips')!,
        etapas: ficha.querySelector('.combate-etapas')!,
        relleno: ficha.querySelector('.combate-relleno')!,
        numeros: ficha.querySelector('.combate-numeros'),
        exp: ficha.querySelector('.combate-exp-relleno'),
        expCaja: ficha.querySelector('.combate-exp'),
      });
    }
    // Por posición: 0 la tuya, 1 la del amigo, 2 y 3 las rivales (en el 1 contra 1, solo la 0 y la 2).
  }

  // ——— Entrar y salir ———

  /** Empieza un combate contra un entrenador (`entrenador`, su id) o una criatura salvaje (null). */
  private async empezar(
    rival: Criatura[],
    entrenador: string | null,
    op: { formato?: 1 | 2; aliado?: Criatura[]; activosRival?: number[]; nombresRival?: string[]; nombreAliado?: string; inicio?: Resultado } = {},
  ): Promise<void> {
    // `inicio`: un reto en línea, que llega ya empezado (con tu lado abajo) y no usa tu equipo de verdad.
    if (this.fase !== 'fuera' || (!op.inicio && !this.partida.equipo.some((c) => c.vida > 0))) return;
    this.fase = 'entrando';
    this.entrenador = entrenador;
    this.ctx.eventos.emit('combate:rival', { entrenador: op.inicio ? 'reto' : entrenador });
    this.partida.empezarCombate();
    // Que no asome el texto ni el menú del combate anterior mientras se aclara la arena.
    this.texto.textContent = '';
    this.menu.hidden = true;
    const rng = crearRng(`combate-${entrenador ?? 'salvaje'}-${this.ctx.tiempo.pasos}`);
    // La inicial no hace caso hasta que el anciano cuenta su historia (F25).
    const especieInicial = ESPECIE_INICIAL[this.partida.estado.inicial ?? ''];
    const rebeldes = this.partida.estado.condiciones.includes('anciano') ? [] : this.partida.equipo.filter((c) => c.especie === especieInicial).map((c) => c.uid);
    // Dentro de un gimnasio, su campo (tormenta de arena, viento…) en los combates contra entrenadores.
    const sala = this.partida.estado.dentro;
    const campo = entrenador && sala ? this.partida.datos.campos?.[sala] : undefined;
    this.agarradaPendiente = !!campo?.agarre;
    // En el dos contra dos, tu equipo y, detrás, el del amigo (aliado): empiezan tu primera y la suya.
    this.formato = op.formato ?? 1;
    const propias = structuredClone(this.partida.equipo);
    const aliado = op.aliado ?? [];
    this.nPropias = op.inicio ? op.inicio.estado.lados[0].equipo.length : propias.length;
    this.nombresRival = op.nombresRival ?? [];
    this.nombreAliado = op.nombreAliado ?? '';
    this.corteRival = op.activosRival?.[1] ?? Infinity;
    const conAliado = aliado.length
      ? { aliadoDesde: propias.length, segundoRivalDesde: op.nombresRival ? op.activosRival?.[1] : undefined, activosIniciales: [[propias.findIndex((c) => c.vida > 0), propias.length + Math.max(0, aliado.findIndex((c) => c.vida > 0))], op.activosRival ?? [0, 1]] as [number[], number[]] }
      : {};
    // El tope de nivel de la opción (autor, 2026-12-13): según el próximo gimnasio sin vencer.
    const tope = topeDeNivel(GIMNASIOS, this.partida.estado.condiciones, leerMargen());
    this.avisadasTope.clear();
    const r = op.inicio ?? iniciarCombate(
      { equipos: [[...propias, ...aliado], rival], formato: this.formato, salvaje: entrenador === null, control: ['jugador', 'ia'], rng, experiencia: true, repartir: this.partida.repartir && (this.partida.mochila.repartidor ?? 0) > 0, rebeldes, ...(tope !== null ? { tope } : {}), ...(entrenador !== null && this.formato === 1 && !aliado.length ? { ofrecerCambio: true } : {}), ...(campo ? { campo } : {}), ...conAliado },
      DATOS,
    );
    this.estado = r.estado;
    // Todas las figuras, antes del fundido: un cambio de criatura no espera a cargar nada.
    this.figuras.clear();
    this.figurasAlternas.clear();
    this.altosAlternos.clear();
    this.transformarPendiente = false;
    const todas = r.estado.lados.flatMap((l, lado) => l.equipo.map((c) => [lado, c] as const));
    // Cada una a su altura, con la diferencia comprimida (ARTE.md, «Escala de las criaturas»).
    this.altos.clear();
    await Promise.all(
      todas.map(async ([lado, c]) => {
        const alto = TAMANO[lado] * escalaPorAltura(alturaDe(c.especie), TOPE[lado]);
        this.altos.set(c.uid, alto);
        this.figuras.set(c.uid, await figuraCriatura(MODELO_DE[c.especie] ?? MODELO_DE['inicial-roca'], 'color', alto, tono(c)));
        // La otra forma de las tuyas que se transforman, para que el cambio no espere a cargar nada.
        const alterna = DATOS.especies[c.especie]?.formaAlterna;
        if (lado === 0 && alterna && MODELO_DE[alterna]) {
          const altoAlterna = TAMANO[0] * escalaPorAltura(alturaDe(alterna), ESCALA_MAXIMA_TUYA);
          this.altosAlternos.set(c.uid, altoAlterna);
          this.figurasAlternas.set(c.uid, await figuraCriatura(MODELO_DE[alterna], 'color', altoAlterna, tono(c)));
        }
      }),
    );
    // Lo que hace falta para evolucionar al final, ya cargado: el nivel de cada una y su forma siguiente.
    // Las que subieron fuera del combate (el almendrado) cuentan como subidas: evolucionan al ganar.
    this.nivelesAntes = new Map(op.inicio ? [] : this.partida.equipo.map((c) => [c.uid, this.partida.subidasFuera.has(c.uid) ? c.nivel - 1 : c.nivel]));
    this.figurasEvolucion.clear();
    await Promise.all(
      (op.inicio ? [] : this.partida.equipo).flatMap((c) =>
        (DATOS.especies[c.especie]?.evoluciona ?? []).map(async (ev) => {
          const modelo = MODELO_DE[ev.a];
          if (!modelo) return;
          // Si puede evolucionar en este combate, su fondo de evolución, ya pedido (el de la escena
          // elegida, en «Probar evolución»).
          if (c.nivel + 1 >= ev.nivel) void this.cargarFondo(`evolucion-${this.tipoEvolucion ?? DATOS.especies[ev.a]?.tipos[0] ?? 'comun'}`);
          const alto = TAMANO[0] * escalaPorAltura(alturaDe(ev.a), ESCALA_MAXIMA_TUYA);
          this.figurasEvolucion.set(`${c.uid}>${ev.a}`, { figura: await figuraCriatura(modelo, 'color', alto, tono(c)), alto });
        }),
      ),
    );
    for (const l of this.luchadores) l?.raiz.removeFromParent();
    this.luchadores = [null, null, null, null];
    this.quitarCuboCaptura();
    // Destello y fundido a negro; en negro, se cambia a la arena.
    this.encolar({ duracion: 0.45, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${Math.sin(t * Math.PI * 3) ** 2 * 0.85};background:#fff`) });
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${t};background:#1d1720`) });
    this.encolar({ duracion: 0.05, saltable: false, empezar: () => this.mostrarArena(true) });
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${1 - t};background:#1d1720`) });
    this.mostrarEventos(r.eventos);
    this.fase = 'mensajes';
  }

  /**
   * Evoluciona fuera de combate (autor, 2026-11-20: con el almendrado también): las del equipo que ya
   * tienen el nivel de su evolución, con la misma escena que tras un combate, y de vuelta a la isla.
   * Usa un estado mínimo con el equipo (la escena lo lee de ahí y ahí deja la forma nueva).
   */
  private async evolucionarFuera(): Promise<void> {
    if (this.fase !== 'fuera') return;
    const equipo = structuredClone(this.partida.equipo);
    const evoluciones = equipo.flatMap((c) => {
      const ev = evolucionesPosibles(c, DATOS)[0];
      return ev ? [{ uid: c.uid, a: ev.a }] : [];
    });
    if (!evoluciones.length) return;
    this.formato = 1;
    this.nPropias = this.partida.equipo.length;
    this.fase = 'entrando';
    this.entrenador = null;
    this.ctx.eventos.emit('combate:rival', { entrenador: null, soloEvolucion: true });
    this.partida.empezarCombate();
    this.texto.textContent = '';
    this.menu.hidden = true;
    this.estado = { lados: [{ equipo, activos: [] }, { equipo: [], activos: [] }], pendientes: [], fin: 'victoria' } as unknown as EstadoCombate;
    this.figuras.clear();
    this.altos.clear();
    this.figurasEvolucion.clear();
    await Promise.all(
      evoluciones.map(async ({ uid, a }) => {
        const c = equipo.find((x) => x.uid === uid)!;
        const alto = TAMANO[0] * escalaPorAltura(alturaDe(c.especie), ESCALA_MAXIMA_TUYA);
        this.altos.set(uid, alto);
        this.figuras.set(uid, await figuraCriatura(MODELO_DE[c.especie] ?? MODELO_DE['inicial-roca'], 'color', alto, tono(c)));
        const altoNueva = TAMANO[0] * escalaPorAltura(alturaDe(a), ESCALA_MAXIMA_TUYA);
        // Fuera de combate la escena empieza ya: su fondo de evolución, cargado antes.
        await this.cargarFondo(`evolucion-${DATOS.especies[a]?.tipos[0] ?? 'comun'}`);
        this.figurasEvolucion.set(`${uid}>${a}`, { figura: await figuraCriatura(MODELO_DE[a] ?? MODELO_DE['inicial-roca'], 'color', altoNueva, tono(c)), alto: altoNueva });
      }),
    );
    const caja = this.raiz.querySelector<HTMLElement>('.combate-caja')!;
    const paneles = [caja, ...this.fichas.map((f) => f.nombre.parentElement!)];
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${t};background:#1d1720`) });
    // La arena se abre con la pantalla en negro y la evolución aclara desde ahí: con el fundido
    // aparte se veía un segundo el campo de batalla vacío (autor, 2026-11-20).
    this.encolar({ duracion: 0.05, saltable: false, empezar: () => this.mostrarArena(true) });
    evoluciones.forEach(({ uid, a }, i) => this.encolarEvolucion(uid, a, { desdeNegro: i === 0 }));
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${t};background:#1d1720`) });
    this.encolar({
      duracion: 0.05,
      saltable: false,
      empezar: () => {
        this.mostrarArena(false);
        this.raiz.hidden = false;
        for (const p of paneles) p.style.visibility = 'hidden';
        // El equipo vuelve como ha quedado: con las formas nuevas.
        this.partida.equipo = this.estado!.lados[0].equipo;
        for (const { uid } of evoluciones) this.partida.subidasFuera.delete(uid);
        this.partida.terminarCombate();
      },
    });
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${1 - t};background:#1d1720`) });
    this.encolar({
      duracion: 0.01,
      saltable: false,
      empezar: () => {
        this.raiz.hidden = true;
        for (const p of paneles) p.style.visibility = '';
        this.estado = null;
        this.fase = 'fuera';
      },
    });
    this.fase = 'saliendo';
  }

  /** Pone en su plataforma la figura de una criatura, en lugar de la que hubiera. */
  private ponerLuchador(p: number, uid: string): void {
    const f = this.figuras.get(uid);
    if (!f) return;
    const lado = (p >> 1) as 0 | 1;
    this.luchadores[p]?.raiz.removeFromParent();
    const alto = (this.altos.get(uid) ?? TAMANO[lado]) * this.escalaSitio(p);
    // Centradas en su círculo por el centro del cuerpo (figuraCriatura), sin desplazarlas (autor).
    const ajuste = new Vector3();
    this.luchadores[p] = { raiz: f, giro: GIRO[lado], extra: new Vector3(), estira: 0, escala: 0, visible: false, alto, ajuste };
    this.arena.add(f);
  }

  /**
   * El fondo de un gimnasio sin el suyo pintado: una sala con estandartes del color de su tipo. Antes
   * salía el del gimnasio de Roca, con su volcán, en los de Aire, Eléctrico y Lucha (probador,
   * 2026-11-24). El de Roca (`gimnasio`, sin tipo en el nombre) sigue con el pintado.
   */
  private salaDeGimnasio(sala: string): Texture | undefined {
    const tipo = TIPOS.find((t) => sala === `gimnasio-${t.id}`);
    if (!tipo) return undefined;
    let t = this.salas.get(tipo.id);
    if (!t) this.salas.set(tipo.id, (t = fondoDeSala(tipo.color)));
    return t;
  }

  /**
   * Lo que se ve del clima detrás de las fichas: la arena, ocre; las piedras del desprendimiento,
   * la lluvia y el granizo, cayendo; el sol, un tono cálido. Sin clima, el viento del campo si lo hay.
   */
  private pintarClima(clima: Clima | undefined): void {
    const viento = !clima && this.estado?.campo?.vientoAFavor !== undefined;
    this.clima.hidden = !clima && !viento;
    for (const c of ['viento', 'piedras', 'lluvia', 'granizo', 'sol']) this.clima.classList.remove(c);
    if (viento) this.clima.classList.add('viento');
    else if (clima && clima !== 'arena') this.clima.classList.add(clima === 'desprendimiento' ? 'piedras' : clima);
  }

  private mostrarArena(si: boolean): void {
    const escena = this.ctx.escena;
    this.arena.visible = si;
    this.raiz.hidden = !si;
    if (!si) {
      this.clima.hidden = true;
      this.efectos.limpiar();
      this.senal.malla.visible = false;
    }
    if (si) {
      for (const o of this.apagadasEvolucion) o.visible = true;
      this.apagadasEvolucion = [];
      this.guardado = { fondo: escena.background as Color | Texture | null, niebla: escena.fog as Fog | null };
      const enGimnasio = this.partida.estado.dentro?.startsWith('gimnasio') ?? false;
      // El clima (o el viento) del campo, mientras dure el combate.
      this.pintarClima(this.estado ? climaActual(this.estado) : undefined);
      const e = this.partida.estado;
      const propio = this.fondoForzado ?? this.partida.datos.fondos?.[e.dentro ?? e.zona];
      escena.background = (propio && this.fondos.get(propio)) || (enGimnasio && this.salaDeGimnasio(e.dentro!)) || this.fondos.get(enGimnasio ? 'combate-gimnasio' : 'combate-exterior') || this.fondoProvisional;
      escena.fog = null;
      this.escenaEvolucion = false;
      this.encajeEvolucion = null;
      this.dispEvolucion = null;
      this.grupoEvolucion = null;
      const nombreFondo = [...this.fondos].find(([, t]) => t === escena.background)?.[0];
      this.encaje = (nombreFondo && ENCAJES[nombreFondo]) || null;
      this.ajustarFondo();
      this.render.enfocar(ARENA.x, 0, ARENA.z);
      this.colocarCamara();
      this.etapasVistas = [{}, {}, {}, {}];
      this.raiz.classList.remove('ver-etapas');
      // Las tuyas (en el dos contra dos, las del amigo no ganan experiencia: sin barra).
      this.expVista = new Map(
        (this.estado?.lados[0].equipo ?? []).filter((_, i) => this.formato !== 2 || i < this.nPropias).map((c) => [c.uid, { exp: c.exp, nivel: c.nivel }]),
      );
      for (let p = 0; p < 4; p++) this.pintarFicha(p, true);
    } else if (this.guardado) {
      for (const r of this.restosEvolucion) {
        r.grupo.removeFromParent();
        for (const n of r.nuevos) n.dispose();
      }
      this.restosEvolucion = [];
      escena.background = this.guardado.fondo;
      escena.fog = this.guardado.niebla;
      this.guardado = null;
      this.escenaEvolucion = false;
      this.fondoForzado = null;
      this.encajeEvolucion = null;
      this.dispEvolucion = null;
      this.grupoEvolucion = null;
    }
  }

  /** El fondo cubre la pantalla sin deformarse, como `background-size: cover`. */
  private ajustarFondo(): void {
    const t = this.ctx.escena.background as Texture | null;
    if (!t || !(t as Texture).isTexture || !t.image) {
      this.disponerArena(16 / 9);
      return;
    }
    const img = t.image as { width: number; height: number };
    const pantalla = window.innerWidth / window.innerHeight;
    const imagen = img.width / img.height;
    if (pantalla > imagen) {
      t.repeat.set(1, imagen / pantalla);
      t.offset.set(0, (1 - t.repeat.y) / 2);
    } else {
      t.repeat.set(pantalla / imagen, 1);
      t.offset.set((1 - t.repeat.x) / 2, 0);
    }
    this.disponerArena(img.width / img.height);
  }

  /**
   * Con un fondo con encaje (encaje.ts): la cámara, los sitios y las escalas para esta pantalla. Sin
   * encaje, la cámara y los sitios de siempre.
   */
  private disponerArena(imagen: number): void {
    if (this.escenaEvolucion && this.encajeEvolucion) {
      const { horizonte, sitio } = this.encajeEvolucion;
      const d = disponer([sitio], horizonte, window.innerWidth / window.innerHeight, imagen, (this.ctx.camara as { fov?: number }).fov ?? 30, [CENTRO_EVOLUCION.x, CENTRO_EVOLUCION.z]);
      const p = d.sitios[0]!;
      this.dispEvolucion = { camara: new Vector3(...d.camara), mira: new Vector3(...d.mira), sitio: new Vector3(p.x, 0, p.z), escala: p.escala };
      this.grupoEvolucion?.position.copy(this.dispEvolucion.sitio);
      this.grupoEvolucion?.scale.setScalar(this.dispEvolucion.escala);
      return;
    }
    this.dispEvolucion = null;
    const e = this.encaje;
    if (!e) {
      this.disp = null;
      return;
    }
    const lista = this.formato === 2 ? (e.dos ?? sitiosDobles(e.uno)) : e.uno;
    const d = disponer(lista, e.horizonte, window.innerWidth / window.innerHeight, imagen, (this.ctx.camara as { fov?: number }).fov ?? 30);
    this.disp = {
      camara: new Vector3(...d.camara),
      mira: new Vector3(...d.mira),
      sitios: d.sitios.map((p) => new Vector3(p.x, 0, p.z)),
      escalas: d.sitios.map((p) => p.escala),
    };
  }

  private colocarCamara(): void {
    const c = this.ctx.camara;
    const ev = this.escenaEvolucion ? this.dispEvolucion : null;
    if (ev) {
      c.position.copy(ARENA).add(ev.camara);
      c.lookAt(ARENA.clone().add(ev.mira));
      return;
    }
    if (this.disp && !this.escenaEvolucion) {
      c.position.copy(ARENA).add(this.disp.camara);
      c.lookAt(ARENA.clone().add(this.disp.mira));
      return;
    }
    c.position.copy(ARENA).add(this.formato === 2 ? CAMARA2 : CAMARA);
    c.lookAt(ARENA.clone().add(MIRA));
  }

  /** Por cuánto se escala la criatura de cada posición (el encaje del fondo; 1 sin él). */
  private escalaSitio(p: number): number {
    if (!this.disp || this.escenaEvolucion) return 1;
    return this.disp.escalas[this.formato === 2 ? p : p >> 1] ?? 1;
  }

  /**
   * Sacude la cámara con la curva trauma² (de 1 a 0) y un tope pequeño, para que nunca tape la
   * decisión siguiente. Ruido de senos, sin azar. Nada si el sistema pide menos movimiento.
   */
  private sacudirCamara(trauma: number): void {
    this.trauma = trauma;
  }

  private aplicarSacudida(): void {
    const trauma = this.trauma;
    this.trauma = 0;
    if (trauma <= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fuerza = trauma * trauma * SACUDIDA_MAXIMA;
    const fase = trauma * 60;
    this.ctx.camara.position.x += Math.sin(fase * 1.7) * fuerza;
    this.ctx.camara.position.y += Math.sin(fase * 2.3 + 1) * fuerza * 0.6;
  }

  /** `deReto`: un reto en línea, que no toca tu equipo, ni da dinero, ni evoluciona, ni te manda al refugio. */
  private terminar(deReto = false): void {
    const caja = this.raiz.querySelector<HTMLElement>('.combate-caja')!;
    const paneles = [caja, ...this.fichas.map((f) => f.nombre.parentElement!)];
    // Antes de volver: las que han subido de nivel y ya pueden, evolucionan (si no has perdido).
    const fin = this.estado!;
    if (!deReto && fin.fin !== 'derrota') for (const { uid, a } of evolucionesTrasCombate(this.nivelesAntes, fin.lados[0].equipo.slice(0, this.nPropias), DATOS)) this.encolarEvolucion(uid, a);
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${t};background:#1d1720`) });
    this.encolar({
      // En negro: vuelta a la isla. Solo queda el velo, que se aclara.
      duracion: 0.05,
      saltable: false,
      empezar: () => {
        this.mostrarArena(false);
        this.tipoEvolucion = null;
        this.raiz.hidden = false;
        for (const p of paneles) p.style.visibility = 'hidden';
        for (const l of this.luchadores) l?.raiz.removeFromParent();
        this.luchadores = [null, null, null, null];
        this.quitarCuboCaptura();
        const e = this.estado!;
        if (deReto) {
          this.partida.terminarCombate();
          this.ctx.eventos.emit('combate:fin', { resultado: e.fin ?? 'empate' });
          return;
        }
        // El equipo vuelve a «partida» como ha quedado: vida, PP, estados y experiencia.
        // Sin las del amigo, que van detrás de las tuyas.
        this.partida.equipo = e.lados[0].equipo.slice(0, this.nPropias);
        if (e.fin !== 'derrota') this.partida.subidasFuera.clear();
        // Con el equipo lleno, a la caja del refugio (autor, 2026-12-11; antes se soltaba).
        if (e.capturada) {
          const { equipo, caja } = guardarCapturada(this.partida.equipo, this.partida.caja, e.capturada, DATOS);
          this.partida.equipo = equipo;
          this.partida.caja = caja;
        }
        if (e.fin === 'victoria' && this.entrenador) {
          // Con dos líderes, primero el otro: lo que dice al volver es lo del principal.
          const pareja = this.partida.datos.entrenadores[this.entrenador]?.pareja;
          if (pareja) this.partida.vencerA(pareja.entrenador);
          this.partida.vencerA(this.entrenador);
        }
        this.partida.acabarLeyenda(Boolean(e.capturada), e.fin === 'derrota');
        // Quien pregunta antes de luchar, si te ha vencido, vuelve a preguntar (probador, 2026-11-23).
        if (e.fin !== 'victoria' && this.entrenador) this.partida.olvidarListo(this.entrenador);
        this.partida.terminarCombate();
        if (e.fin === 'derrota') this.partida.volverAlRefugio();
        this.ctx.eventos.emit('combate:fin', { resultado: e.fin ?? 'victoria' });
      },
    });
    this.encolar({ duracion: FUNDIDO, saltable: false, animar: (t) => (this.velo.style.cssText = `opacity:${1 - t};background:#1d1720`) });
    this.encolar({
      duracion: 0.01,
      saltable: false,
      empezar: () => {
        this.raiz.hidden = true;
        for (const p of paneles) p.style.visibility = '';
        this.estado = null;
        this.fase = 'fuera';
      },
    });
    this.fase = 'saliendo';
  }

  // ——— Turnos ———

  /** Manda la acción del jugador al núcleo y enseña lo que pasa en el turno. */
  private enviar(a: Accion): void {
    if (a.tipo === 'movimiento' && this.transformarPendiente) a = { ...a, transformar: true };
    this.transformarPendiente = false;
    if (this.reto) return this.mandarReto({ acciones: [a] });
    let r: Resultado;
    try {
      r = resolverTurno(this.estado!, { 0: [a] }, DATOS);
    } catch {
      this.texto.textContent = 'Eso no se puede hacer ahora.';
      return;
    }
    // Los objetos se gastan de la mochila de verdad.
    if (a.tipo === 'objeto') this.partida.mochila[a.objeto] = Math.max(0, (this.partida.mochila[a.objeto] ?? 0) - 1);
    this.seguir(r);
  }

  /** Cómo se llama el rival en los mensajes de un uno contra uno: el líder, la guardiana, tu amigo… */
  private quienRival(): string {
    if (this.reto) return this.reto.nombre;
    return quienSaca(this.entrenador, this.partida.amigos);
  }

  // ——— Retos en línea (O3) ———

  private async abrirReto(lado: IdLado, equipos: [Criatura[], Criatura[]], semilla: string, nombre: string, canal: CanalReto): Promise<void> {
    if (this.fase !== 'fuera') {
      canal.rendirse();
      canal.cerrar(false);
      return;
    }
    let inicio: Resultado;
    try {
      inicio = empezarReto(equipos, semilla, REGLAS_1C1, DATOS);
    } catch (e) {
      console.warn('reto:', e);
      canal.desincronizado();
      canal.cerrar(false);
      return;
    }
    const reto: RetoEnCurso = { canal, lado, nombre, canon: inicio.estado, paso: 0, mia: null, enviando: false, suyas: new Map(), limite: SEGUNDOS_TURNO, espera: 0, final: null };
    this.reto = reto;
    canal.escuchar(
      (paso, j) => {
        if (this.reto === reto && j.lado !== lado) reto.suyas.set(paso, j);
      },
      (como) => {
        if (this.reto === reto) reto.final ??= textoFinRival(como, nombre);
      },
    );
    await this.empezar([], null, { inicio: lado === 1 ? espejo(inicio) : inicio });
  }

  /** Tras los mensajes de un paso: decidir (menú), mandar sola la recarga o esperar al rival. */
  private siguienteReto(): void {
    const r = this.reto!;
    if (r.final || this.estado!.fin) return this.acabarReto();
    const toca = falta(r.canon, r.lado);
    if (toca && !r.mia) {
      if (toca === 'reemplazo') return this.abrirMenu('forzado');
      if (debeRecargar(this.estado!, { lado: 0, hueco: 0 })) return this.mandarReto({ acciones: [null] });
      return this.abrirMenu('raiz');
    }
    this.esperarRival();
  }

  private esperarRival(): void {
    this.fase = 'espera';
    this.menu.hidden = true;
    this.relojReto.hidden = true;
    this.texto.textContent = `Esperando a ${this.reto!.nombre}...`;
  }

  /**
   * Manda tu jugada de este paso. Lo que se elige en el menú va con tu lado abajo (`deVista`): si eres el lado 1,
   * se le da la vuelta para mandarlo en los lados de verdad.
   */
  private mandarReto(parte: { acciones?: (Accion | null)[]; reemplazo?: number }, deVista = true): void {
    const r = this.reto!;
    if (r.mia) return;
    const j: Jugada = { turno: r.canon.turno, lado: r.lado, huella: huella(r.canon), ...(deVista && r.lado === 1 ? espejo(parte) : parte) };
    r.mia = j;
    r.espera = 0;
    r.enviando = true;
    this.esperarRival();
    void r.canal.enviar(r.paso, j).then(() => {
      if (this.reto === r) r.enviando = false;
    }).catch(() => {
      if (this.reto !== r) return;
      r.enviando = false;
      if (r.final) return;
      r.canal.desincronizado();
      r.final = { texto: 'No se pudo enviar la jugada. El reto queda en nada.', gane: false };
      r.mia = null;
    });
  }

  /**
   * Esperando: con las jugadas de todos los que tienen que decidir, se resuelve el paso. Lo que ya ha llegado se
   * resuelve aunque el rival haya acabado después (su última jugada cuenta).
   */
  private pasoEspera(dt: number): void {
    const r = this.reto!;
    if (r.final && (r.enviando || (falta(r.canon, r.lado) && !r.mia))) return this.acabarReto();
    const corte = r.canal.corte();
    if (!r.final && (r.enviando || corte)) {
      this.texto.textContent = corte === 'propio' ? 'Reconectando…' : corte ? `Esperando a que vuelva ${r.nombre}…` : 'Enviando tu jugada…';
      if (r.enviando && !corte && (r.espera += dt) > ESPERA_RIVAL) {
        r.canal.desincronizado();
        r.final = textoFinRival('sin-red', r.nombre);
      }
      return;
    }
    this.texto.textContent = `Esperando a ${r.nombre}…`;
    const jugadas: Jugada[] = [];
    for (const l of [0, 1] as const) {
      if (!falta(r.canon, l)) continue;
      const j = l === r.lado ? r.mia : r.suyas.get(r.paso);
      if (!j) {
        if (l === r.lado) return void (this.fase = 'mensajes');
        if (r.final) return this.acabarReto();
        r.espera += dt;
        if (r.espera > ESPERA_RIVAL) r.final = { texto: `${r.nombre} no contesta. ¡Ganas el reto!`, gane: true };
        return;
      }
      jugadas.push(j);
    }
    if (!jugadas.length) return void (this.fase = 'mensajes');
    let res: Resultado;
    try {
      res = aplicarJugadas(r.canon, jugadas, DATOS);
    } catch (e) {
      console.warn('reto:', e);
      r.canal.desincronizado();
      r.final = textoFinRival('desinc', r.nombre);
      return this.acabarReto();
    }
    r.canon = res.estado;
    r.suyas.delete(r.paso);
    r.paso++;
    r.mia = null;
    r.limite = SEGUNDOS_TURNO;
    this.seguir(r.lado === 1 ? espejo(res) : res);
  }

  /** En el menú de un reto: el reloj de 30 s. Si se acaba, sale sola la jugada por tiempo (core/reto.ts). */
  private contarReto(dt: number): void {
    const r = this.reto!;
    if (r.final) {
      this.menu.hidden = true;
      return this.acabarReto();
    }
    r.limite -= dt;
    this.relojReto.hidden = false;
    const corte = r.canal.corte();
    const aviso = corte === 'propio' ? 'Reconectando · ' : corte ? 'Rival sin conexión · ' : '';
    this.relojReto.textContent = `${aviso}${Math.ceil(Math.max(0, r.limite))} s`;
    this.relojReto.classList.toggle('poco', r.limite <= 10);
    if (r.limite > 0) return;
    this.panelTipos.hidden = true;
    this.texto.textContent = '¡Se acabó el tiempo!';
    this.mandarReto(jugadaPorTiempo(r.canon, r.lado), false);
  }

  private rendirse(): void {
    const r = this.reto!;
    r.canal.rendirse();
    r.final = { texto: 'Te rindes.', gane: false };
    this.acabarReto();
  }

  private acabarReto(): void {
    const r = this.reto!;
    const fin = this.estado!.fin;
    const gane = fin ? fin === 'victoria' : (r.final?.gane ?? false);
    if (!fin && r.final) this.encolar({ texto: r.final.texto, duracion: 2.2, saltable: true });
    this.menu.hidden = true;
    this.relojReto.hidden = true;
    r.canal.cerrar(gane, fin === 'victoria');
    this.reto = null;
    this.terminar(true);
  }

  private seguir(r: Resultado): void {
    this.estado = r.estado;
    this.menu.hidden = true;
    this.fase = 'mensajes';
    this.mostrarEventos(r.eventos);
  }

  /** La barra de captura: la flecha va y viene hasta que se para con Espacio, E o Enter. */
  private abrirBarra(objeto: string): void {
    this.fase = 'barra';
    this.lanzamiento = { objeto, t: 0 };
    this.menu.hidden = true;
    this.barra.hidden = false;
    this.texto.textContent = '¡Para la flecha! En el verde, mucho mejor.';
  }

  /**
   * La agarrada de lucha canaria (ISLA-3.md, C), antes del primer menú: la misma barra que la captura.
   * Quien la gana empieza el primer turno. No se puede saltar.
   */
  private abrirAgarrada(): void {
    this.agarradaPendiente = false;
    this.fase = 'barra';
    this.agarre = { t: 0 };
    this.menu.hidden = true;
    this.barra.hidden = false;
    this.texto.textContent =
      this.formato === 2
        ? '¡Agarrada! Para la flecha: en el verde los tumbáis y empezáis vosotros.'
        : '¡Agarrada! Para la flecha: en el verde lo tumbas y empiezas tú.';
  }

  private pararAgarrada(): void {
    const zona = zonaBarra(this.posicionFlecha());
    this.barra.hidden = true;
    this.agarre = null;
    const r = agarrada(this.estado!, zona, DATOS);
    this.estado = r.estado;
    const dos = this.formato === 2;
    const texto = r.gana
      ? zona === 'verde'
        ? dos
          ? '¡En el verde! Los tumbáis limpio. Empezáis vosotros.'
          : '¡En el verde! Lo tumbas limpio. Empiezas tú.'
        : dos
          ? 'En el blanco… ¡y los tumbáis! Empezáis vosotros.'
          : 'En el blanco… ¡y lo tumbas! Empiezas tú.'
      : zona === 'blanca'
        ? dos
          ? 'En el blanco… pero aguantan y os tumban. Empiezan ellos.'
          : 'En el blanco… pero aguanta y te tumba. Empieza el rival.'
        : dos
          ? 'En el gris… Os tumban. Empiezan ellos.'
          : 'En el gris… Te tumba. Empieza el rival.';
    this.fase = 'mensajes';
    // Se embisten y el lado que pierde se tambalea, con la cámara (probador: no tenía respuesta).
    const tuyas = dos ? [0, 1] : [0];
    const suyas = dos ? [2, 3] : [2];
    const caen = r.gana ? suyas : tuyas;
    const centro = this.sitio(0).clone().add(this.sitio(2)).multiplyScalar(0.5);
    this.encolar({
      duracion: 0.8,
      saltable: false,
      sonido: 'golpe',
      animar: (t) => {
        for (const p of [...tuyas, ...suyas]) {
          const l = this.luchadores[p];
          if (!l) continue;
          const hacia = centro.clone().sub(this.sitio(p)).setY(0).normalize();
          l.extra.copy(hacia.multiplyScalar(Math.sin(Math.min(1, t / 0.6) * Math.PI) * 0.4));
          if (caen.includes(p) && t > 0.3) l.extra.x += Math.sin(t * 45) * 0.08 * (1 - t);
        }
        if (t > 0.3) this.sacudirCamara((1 - t) * 0.7);
      },
    });
    this.encolar({ texto, duracion: 1.6, saltable: true, sonido: r.gana ? 'eficaz' : 'pocoEficaz' });
    // Si te tumban, tus criaturas quedan confusas.
    this.mostrarEventos(r.eventos);
  }

  /** Dónde está la flecha, de 0 (izquierda) a 1 (derecha): va y viene. */
  private posicionFlecha(): number {
    const u = (((this.lanzamiento ?? this.agarre)?.t ?? 0) / BARRIDO) % 2;
    return u < 1 ? u : 2 - u;
  }

  private pararBarra(lanzar: boolean): void {
    const l = this.lanzamiento!;
    const zona = zonaBarra(this.posicionFlecha());
    this.barra.hidden = true;
    this.lanzamiento = null;
    if (!lanzar) {
      // De vuelta a la mochila, en los cubos y con el cursor en el que se iba a lanzar.
      this.bolsillo = BOLSILLOS_COMBATE.indexOf(bolsilloDe(DATOS.objetos[l.objeto]));
      this.abrirMenu('mochila');
      this.eleccion = Math.max(0, this.objetosMochila().indexOf(l.objeto));
      return this.pintarMenu();
    }
    const texto = { verde: '¡En el verde! Un lanzamiento perfecto.', blanca: 'En el blanco: buen lanzamiento.', gris: 'En el gris… Lanzas como puedes.' }[zona];
    this.encolar({ texto, duracion: 1, saltable: true });
    this.enviar({ tipo: 'objeto', objeto: l.objeto, calidad: CALIDAD_ZONA[zona] });
  }

  /** Los objetos del bolsillo que se ve, en el orden en que salen en el menú. */
  private objetosMochila(): string[] {
    const b = BOLSILLOS_COMBATE[this.bolsillo];
    return Object.entries(this.partida.mochila)
      .filter(([id, n]) => n > 0 && DATOS.objetos[id] && bolsilloDe(DATOS.objetos[id]) === b)
      .map(([id]) => id);
  }

  /** La criatura activa de un lado. */
  /** De cuál de los dos rivales es una criatura (dos contra dos): 0, el primero; 1, el segundo. */
  private duenoRival(uid: string): number {
    const i = this.estado?.lados[1].equipo.findIndex((c) => c.uid === uid) ?? -1;
    return i >= this.corteRival ? 1 : 0;
  }

  /** Si una criatura de tu lado es de tu amigo. */
  private esDelAliado(uid: string): boolean {
    const l = this.estado?.lados[0];
    const i = l?.equipo.findIndex((c) => c.uid === uid) ?? -1;
    return !!l && i >= 0 && delAliado(l, i);
  }

  private activa(lado: 0 | 1): Criatura | undefined {
    return this.activaEn(lado * 2);
  }

  /** La criatura de una posición (lado × 2 + hueco), si la hay. */
  private activaEn(p: number): Criatura | undefined {
    const l = this.estado?.lados[p >> 1];
    const i = l?.activos[p & 1];
    return l && i !== undefined && i >= 0 ? l.equipo[i] : undefined;
  }

  private pos(r: Ref): number {
    return r.lado * 2 + r.hueco;
  }

  /** Dónde está cada posición en la arena, según el formato. */
  private sitio(p: number): Vector3 {
    if (this.disp && !this.escenaEvolucion) return this.disp.sitios[this.formato === 2 ? p : p >> 1] ?? SITIO[0];
    return this.formato === 2 ? SITIO2[p]! : SITIO[(p >> 1) as 0 | 1];
  }

  /** El centro del otro lado: hacia allí se lanzan los ataques. */
  private centroRival(lado: number): Vector3 {
    const otro = 1 - lado;
    return this.formato === 2 ? this.sitio(otro * 2).clone().add(this.sitio(otro * 2 + 1)).multiplyScalar(0.5) : this.sitio(otro * 2).clone();
  }

  /** Une la llegada del ataque, la reacción, el sonido y la barra de Vida en un único paso. */
  private encolarAtaque(ev: Extract<Evento, { tipo: 'usa' }>, eventos: Evento[], indice: number, color: number): Golpe[] {
    const mov = DATOS.movimientos[ev.movimiento];
    const ficha = presentacion(mov, PRESENTACION_ATAQUES);
    const { golpes, blancos, desenlace } = resultadoVisual(eventos, indice);
    const toma = new Toma(ficha, desenlace, color, this.ctx.tiempo.escala, mov.id);
    const p = this.pos(ev.ref);
    const fuerte = golpes.some((g) => g.critico || g.eficacia > 1);
    let resuelto = false;
    const centro = (i: number) => this.sitio(i).clone().setY((this.luchadores[i]?.alto ?? 1) * 0.54);
    this.encolar({
      texto: `¡${ev.nombre} usa ${mov.nombre}!`,
      sonido: mov.categoria === 'estado' ? 'confirmar' : 'ataque',
      duracion: toma.reloj.total,
      saltable: true,
      minimo: toma.reloj.impacto + toma.reloj.pausa,
      empezar: () => {
        const origen = centro(p);
        const destino = new Vector3();
        // Rodela protege al usuario, pero el frente del disco mira al otro equipo.
        if (mov.id === 'rodela') destino.copy(this.centroRival(ev.ref.lado));
        else if (ficha.sobre === 'propio') destino.copy(origen);
        else if (ficha.sobre === 'campo') destino.copy(origen).lerp(this.centroRival(ev.ref.lado), 0.5);
        else if (blancos.length) {
          for (const blanco of blancos) destino.add(centro(this.pos(blanco)));
          destino.divideScalar(blancos.length);
        } else destino.copy(this.centroRival(ev.ref.lado)).setY(0.65);
        toma.colocar(origen, destino);
      },
      animar: (t) => {
        const segundos = t * toma.reloj.total;
        const fase = toma.posar(segundos, this.efectos);
        const l = this.luchadores[p];
        if (l) {
          l.extra.copy(toma.avance);
          l.estira = fase.estira;
        }
        if (!resuelto && segundos >= toma.reloj.impacto) {
          resuelto = true;
          if (golpes.length) this.ctx.eventos.emit('sonido:tocar', { nombre: 'golpe' });
          for (const g of golpes) {
            const i = this.pos(g.ref);
            if (golpes.length > 1) this.efectos.estallar(centro(i), color);
            this.pintarVida(i, g.vida, g.vidaMax);
          }
        }
        for (const g of golpes) {
          const receptor = this.luchadores[this.pos(g.ref)];
          if (!receptor) continue;
          receptor.extra.copy(toma.rechazo);
          receptor.estira = -fase.retroceso * 0.38;
        }
        if (fuerte && fase.golpe) this.sacudirCamara((1 - fase.reaccion) * 0.85);
      },
    });
    return golpes;
  }

  // Un estado se muestra solo cuando el núcleo lo confirma. Aprovechar el segundo de su mensaje,
  // también en dobles y al aplicarlo como efecto secundario, sin alargar la cola.
  private encolarEstado(p: number, estado: Exclude<Senal, 'ahogamiento'>, texto: string): void {
    const ficha = presentacion(DATOS.movimientos.tiniebla, PRESENTACION_ATAQUES);
    const reloj = tiempos(1, this.ctx.tiempo.escala);
    this.encolar({
      texto, duracion: 1, saltable: true,
      minimo: this.clasico ? undefined : (reloj.impacto + reloj.pausa) / reloj.total,
      empezar: () => {
        if (estado !== 'ceguera' && estado !== 'colera') {
          this.estadoVisto[p] = estado;
          this.pintarChips(p);
        }
        if (!this.clasico) this.senal.colocar(this.sitio(p).clone().setY((this.luchadores[p]?.alto ?? 1) * 0.54));
      },
      animar: (t) => {
        if (!this.clasico) this.senal.animar(estado, gestoEn(ficha, reloj, t * reloj.total, 'acierto'));
      },
    });
  }

  /** Convierte los eventos del núcleo en la función: mensajes y animaciones, en orden. */
  private mostrarEventos(eventos: Evento[]): void {
    let tipoUsado = 'comun';
    let sincronizados: Golpe[] = [];
    for (const [indice, ev] of eventos.entries()) {
      switch (ev.tipo) {
        case 'entrada': {
          const lado = ev.ref.lado;
          const p = this.pos(ev.ref);
          const uid = ev.ficha.uid;
          if (lado === 1 && this.estado?.salvaje) {
            // La salvaje ya está ahí: aparece de un salto, sin cubo.
            this.encolar({
              texto: ev.ficha.brillante ? `¡Un ${ev.ficha.nombre} salvaje te sale al paso! ✦ ¡Y brilla! ✦` : `¡Un ${ev.ficha.nombre} salvaje te sale al paso!`,
              sonido: sonidoDe('salida', ev.ficha.especie),
              duracion: 1.3,
              saltable: false,
              empezar: () => {
                this.ponerLuchador(p, uid);
                this.pintarEntrada(p, ev.ficha);
              },
              animar: (t) => {
                const l = this.luchadores[p]!;
                l.visible = true;
                l.escala = rebote(Math.min(1, t * 1.6));
              },
            });
            break;
          }
          // El cubo de captura cae en su plataforma, rebota una vez y la criatura sale con un
          // destello de luz (autor, 2026-11-10).
          let cubo: Group | null = null;
          let destello: Mesh | null = null;
          const abierto = { chispas: false };
          this.encolar({
            texto:
              this.formato === 2 && lado === 1
                ? `¡${this.nombresRival[this.duenoRival(uid)] ?? 'El rival'} saca a ${ev.ficha.nombre}!`
                : this.formato === 2 && this.esDelAliado(uid)
                  ? `¡${this.nombreAliado} saca a ${ev.ficha.nombre}!`
                  : lado === 1
                    ? `¡${this.quienSaca()} saca a ${ev.ficha.nombre}!`
                    : `¡Adelante, ${ev.ficha.nombre}!`,
            // Más épico cuanto mejor es la criatura (core/rango.ts).
            sonido: sonidoDe('salida', ev.ficha.especie),
            duracion: 1.9,
            saltable: false,
            empezar: () => {
              this.ponerLuchador(p, uid);
              this.pintarEntrada(p, ev.ficha);
              cubo = figuraCubo(CUBO[lado], this.materialCubo);
              cubo.position.copy(this.sitio(p)).setY(CAIDA);
              this.arena.add(cubo);
              destello = new Mesh(this.esferaDestello, this.materialDestello.clone());
              destello.visible = false;
              destello.position.copy(this.sitio(p)).setY((this.luchadores[p]?.alto ?? TAMANO[lado]) * 0.45);
              this.arena.add(destello);
            },
            animar: (t) => this.animarSalida(p, t, cubo!, destello!, abierto),
          });
          break;
        }
        case 'transforma': {
          this.encolarTransformacion(this.pos(ev.ref), ev.ficha.uid, ev.nombre);
          break;
        }
        case 'usa': {
          sincronizados = [];
          // El evento trae el id del movimiento; se enseña su nombre.
          const mov = DATOS.movimientos[ev.movimiento];
          tipoUsado = mov?.tipo || 'comun';
          // Las familias aún pendientes conservan la presentación anterior.
          if (mov && !this.clasico && (OLAS.includes(mov.id) || familiaDe(mov.id) ||
            presentacion(mov, PRESENTACION_ATAQUES).forma === 'contacto')) {
            sincronizados = this.encolarAtaque(ev, eventos, indice, COLOR_TIPO.get(tipoUsado) ?? 0xffffff);
            break;
          }
          // Presentación anterior para comparar y para movimientos sin ficha (por ejemplo, sin PP).
          const lado = ev.ref.lado;
          const p = this.pos(ev.ref);
          const estado = mov?.categoria === 'estado';
          this.encolar({
            texto: `¡${ev.nombre} usa ${mov?.nombre ?? ev.movimiento}!`,
            sonido: estado ? 'confirmar' : 'ataque',
            duracion: 0.75,
            saltable: false,
            animar: (t) => {
              const l = this.luchadores[p]!;
              const e = this.escalaSitio(p);
              if (estado) {
                l.extra.set(0, Math.sin(t * Math.PI) * 0.25 * e, 0);
                return;
              }
              const hacia = this.centroRival(lado).sub(this.sitio(p)).normalize();
              const k = t < 0.45 ? -Math.sin((t / 0.45) * Math.PI) * 0.15 : Math.sin(((t - 0.45) / 0.55) * Math.PI) * 0.8;
              l.extra.copy(hacia).multiplyScalar(k * e);
            },
          });
          break;
        }
        case 'danio': {
          if (ev.causa !== 'golpe') {
            const quien = this.activaEn(this.pos(ev.ref));
            const nombre = quien ? nombreDe(quien, DATOS) : '';
            const textos: Partial<Record<typeof ev.causa, string>> = {
              quemadura: 'La quemadura le hace daño.',
              arena: `La tormenta de arena golpea a ${nombre}.`,
              granizo: `El granizo golpea a ${nombre}.`,
              desprendimiento: `Le cae una piedra a ${nombre}.`,
              retroceso: `${nombre} se resiente del golpe.`,
              confusion: 'Se golpea a sí misma.',
            };
            this.encolar({ texto: textos[ev.causa] ?? 'Le hace daño.', duracion: 0.9, saltable: true, empezar: () => this.pintarVida(this.pos(ev.ref), ev.vida, ev.vidaMax) });
            break;
          }
          const p = this.pos(ev.ref);
          const color = COLOR_TIPO.get(tipoUsado) ?? 0xffffff;
          // Los golpes muy eficaces y los críticos sacuden la cámara (skill pulir, 2026-11-25).
          const fuerte = ev.eficacia > 1 || ev.critico;
          if (!sincronizados.includes(ev)) this.encolar({
            duracion: 0.55,
            saltable: false,
            sonido: 'golpe',
            empezar: () => {
              this.chispas(p, color);
              this.pintarVida(p, ev.vida, ev.vidaMax);
            },
            animar: (t) => {
              const l = this.luchadores[p]!;
              l.visible = t > 0.8 || Math.floor(t * 8) % 2 === 0;
              l.extra.set(Math.sin(t * 40) * 0.06 * (1 - t), 0, 0);
              if (fuerte) this.sacudirCamara(1 - t);
            },
          });
          if (ev.critico) this.encolar({ texto: '¡Un golpe crítico!', duracion: 0.9, saltable: true });
          if (ev.eficacia > 1) this.encolar({ texto: '¡Es muy eficaz!', sonido: 'eficaz', duracion: 0.9, saltable: true });
          else if (ev.eficacia > 0 && ev.eficacia < 1) this.encolar({ texto: 'No es muy eficaz…', sonido: 'pocoEficaz', duracion: 0.9, saltable: true });
          break;
        }
        case 'falla':
          this.encolar({ texto: `¡${ev.nombre} ha fallado!`, sonido: 'fallo', duracion: 0.9, saltable: true });
          break;
        case 'sinEfecto':
          this.encolar({ texto: `No afecta a ${ev.nombre}…`, sonido: 'fallo', duracion: 0.9, saltable: true });
          break;
        case 'etapa': {
          const p = this.pos(ev.ref);
          const sube = ev.cambio > 0;
          this.encolar({
            texto: `¡${sube ? 'Sube' : 'Baja'} ${ESTADISTICA[ev.estadistica] ?? ev.estadistica} de ${ev.nombre}!`,
            duracion: 1,
            saltable: true,
            empezar: () => {
              this.chispas(p, sube ? 0xffb347 : 0x6fa8ff, sube ? 1 : -1);
              sumarEtapa(this.etapasVistas[p], ev.estadistica, ev.cambio);
              this.pintarChips(p, ev.estadistica);
            },
          });
          break;
        }
        case 'estado':
          this.encolarEstado(this.pos(ev.ref), ev.estado,
            ev.estado === 'colera' ? `¡${ev.nombre} se ha puesto en cólera!` : `¡${ev.nombre} está ${ev.estado}!`);
          break;
        // La cólera y la ceguera (PLAN-ATAQUES.md).
        case 'arrebato':
          this.encolar({ texto: `¡${ev.nombre} está en cólera y usa otro ataque!`, duracion: 1, saltable: true });
          break;
        case 'cegado':
          this.encolarEstado(this.pos(ev.ref), 'ceguera', `¡${ev.nombre} se ha quedado cegada!`);
          break;
        case 'recuperaVista':
          this.encolar({ texto: `${ev.nombre} ya ve bien.`, duracion: 1, saltable: true });
          break;
        case 'fallaCiego':
          this.encolar({ texto: `${ev.nombre} no ve bien… ¡y falla!`, duracion: 1, saltable: true });
          break;
        case 'noSeMueve':
          this.encolar({ texto: ev.motivo === 'recarga' ? `${ev.nombre} tiene que recuperar el aliento.` : `${ev.nombre} no se puede mover.`, duracion: 1, saltable: true });
          break;
        // Los climas de los ataques (PLAN-ATAQUES.md): 5 turnos, y luego vuelve el del campo.
        case 'clima':
          this.encolar({ texto: `¡${ev.nombre} trae ${CLIMAS[ev.clima].nombre}! ${mayuscula(CLIMAS[ev.clima].hace)}.`, duracion: 1.6, saltable: true, empezar: () => this.pintarClima(ev.clima) });
          break;
        case 'climaAcaba':
          this.encolar({ texto: `Se acaba ${CLIMAS[ev.clima].nombre}.`, duracion: 1, saltable: true, empezar: () => this.pintarClima(ev.vuelve) });
          break;
        // El campo del gimnasio (autor, 2026-11-15), al empezar.
        case 'campo': {
          const c = ev.campo;
          if (c.clima === 'desprendimiento') this.encolar({ texto: '¡Del techo del gimnasio caen piedras! Dañan a quien no sea de Roca, y los ataques de Roca pegan más.', duracion: 1.8, saltable: true });
          else if (c.clima) this.encolar({ texto: `¡En el gimnasio hay ${CLIMAS[c.clima].nombre}! ${mayuscula(CLIMAS[c.clima].hace)}.`, duracion: 1.6, saltable: true });
          if (c.terreno === 'electrico') this.encolar({ texto: '¡El suelo se llena de electricidad! Los ataques eléctricos pegan más.', duracion: 1.4, saltable: true });
          if (c.vientoAFavor !== undefined) this.encolar({ texto: c.vientoAFavor === 1 ? '¡Sopla un viento a favor del rival! Sus criaturas van más rápido.' : '¡Sopla el viento a tu favor!', duracion: 1.4, saltable: true });
          if (c.agarre) this.encolar({ texto: '¡Estáis en el terrero! Antes de luchar, una agarrada.', duracion: 1.2, saltable: true });
          break;
        }
        case 'confuso':
          this.encolar({ texto: ev.inicio ? `¡${ev.nombre} se ha quedado confusa!` : `${ev.nombre} está confusa…`, duracion: 1, saltable: true });
          break;
        case 'seHiere':
          this.encolar({ texto: `¡Está tan confusa que se ha hecho daño!`, duracion: 1, saltable: true });
          break;
        case 'desconfusa':
          this.encolar({ texto: `${ev.nombre} ya no está confusa.`, duracion: 1, saltable: true });
          break;
        case 'ofreceCambio':
          // El aviso, con el tipo y sin el nombre; la pregunta la hace el menú al acabar los mensajes.
          this.encolar({ texto: `${this.quienRival()} se prepara para sacar a la siguiente...`, duracion: 1.2, saltable: true });
          break;
        case 'debilitado': {
          const p = this.pos(ev.ref);
          this.encolar({
            texto: `¡${ev.nombre} se ha debilitado!`,
            sonido: 'debilitado',
            duracion: 1.1,
            saltable: false,
            animar: (t) => {
              const l = this.luchadores[p]!;
              l.extra.set(0, -t * 0.5, 0);
              l.escala = 1 - t;
            },
          });
          break;
        }
        case 'desobedece': {
          const distraida = ['se pone a mirar las nubes', 'se rasca una oreja con mucha calma', 'bosteza y se sienta un momento', 'persigue una mosca'][(this.estado?.turno ?? 0) % 4];
          this.encolar({
            texto: ev.como === 'otro' ? `¡${ev.nombre} no te hace caso y hace lo que le da la gana!` : `${ev.nombre} no te hace caso: ${distraida}.`,
            duracion: 1.3,
            saltable: true,
          });
          break;
        }
        case 'retirada': {
          const lado = ev.ref.lado;
          const p = this.pos(ev.ref);
          this.encolar({
            texto: lado === 0 ? `¡${ev.nombre}, vuelve!` : `El entrenador retira a ${ev.nombre}.`,
            duracion: 0.8,
            saltable: false,
            animar: (t) => (this.luchadores[p]!.escala = 1 - t),
          });
          break;
        }
        case 'experiencia': {
          // Las del amigo no ganan experiencia (núcleo); por si acaso, no se cuentan.
          if (this.formato === 2 && ev.indice >= this.nPropias) break;
          // La barra se llena con el mensaje y, en cada subida, se vacía y sigue (autor, 2026-12-10).
          const uid = this.estado?.lados[0].equipo[ev.indice]?.uid;
          const vista = uid ? this.expVista.get(uid) : undefined;
          const tramos = vista ? tramosExp(vista.exp, vista.nivel, ev.cantidad, ev.subidas.map((s) => s.nivel)) : [];
          const llenar = (i: number) => (t: number) => {
            const tr = tramos[i];
            if (!tr || !vista || !uid) return;
            vista.nivel = tr.nivel;
            vista.exp = tr.desde + (tr.hasta - tr.desde) * avanceBarra(t);
            this.pintarExpDe(uid);
          };
          // Con el repartidor, lo del resto del equipo en un solo mensaje (luego, sus subidas una a una).
          if (!ev.repartida) {
            if (ev.cantidad > 0) this.encolar({ texto: `${ev.nombre} gana ${ev.cantidad} puntos de experiencia.`, duracion: 1.1, saltable: true, animar: llenar(0) });
            // Una vez por criatura y combate: tres rivales seguidos no repiten el aviso.
            if (ev.tope !== undefined && uid && !this.avisadasTope.has(uid)) {
              this.avisadasTope.add(uid);
              this.encolar({ texto: `${ev.nombre} no sube de nivel por ahora (tope: nivel ${ev.tope}). Venciendo al próximo gimnasio, podrá seguir.`, duracion: 1.8, saltable: true });
            }
          }
          else if (!this.repartoContado) this.encolar({ texto: `El resto del equipo gana ${ev.cantidad} puntos de experiencia cada una.`, duracion: 1.3, saltable: true, animar: llenar(0) });
          else if (vista && tramos.length) {
            // Sin mensaje propio: la barra no está a la vista; se apunta lo ganado.
            const ultimo = tramos[tramos.length - 1];
            vista.nivel = ultimo.nivel;
            vista.exp = ultimo.hasta;
          }
          this.repartoContado = !!ev.repartida;
          for (const [k, s] of ev.subidas.entries()) {
            this.encolar({ texto: `¡${ev.nombre} sube al nivel ${s.nivel}!`, sonido: 'nivel', duracion: 1.3, saltable: true, empezar: () => this.pintarSubida(ev.indice, s), animar: llenar(k + 1) });
            for (const p of this.pasosAprender(ev.indice, s.aprendidos, s.pendientes)) this.encolar(p);
          }
          break;
        }
        case 'curacion':
          this.encolar({ texto: 'Recupera vida.', sonido: 'curar', duracion: 0.9, saltable: true, empezar: () => this.pintarVida(this.pos(ev.ref), ev.vida, ev.vidaMax) });
          break;
        case 'objetoUsado': {
          const o = DATOS.objetos[ev.objeto];
          const nombre = o?.nombre ?? ev.objeto;
          if (o?.tipo === 'captura') break; // El evento de captura trae la posición de la presa.
          // Un remedio sobre la que está luchando le quita el estado de la ficha.
          const uid = o?.tipo === 'remedio' && ev.objetivo !== null ? this.estado?.lados[ev.lado].equipo[ev.objetivo]?.uid : undefined;
          this.encolar({
            texto: ev.lado === 0 ? `Usas ${nombre}.` : `El entrenador usa ${nombre}.`,
            duracion: 1,
            saltable: true,
            empezar: () => {
              for (let p = 0; p < 4; p++) {
                if (!uid || this.uidEn[p] !== uid) continue;
                this.estadoVisto[p] = null;
                this.pintarChips(p);
              }
            },
          });
          break;
        }
        case 'captura': {
          const posicion = this.pos(ev.presa);
          // El cubo vuela en arco hasta la salvaje, que encoge dentro con unas chispas, y cae a
          // su plataforma (probador, 2026-11-25: antes no salía ningún cubo y la plataforma se
          // quedaba vacía mientras se sacudía).
          const hecho = { chispas: false };
          this.encolar({
            texto: `¡Lanzas un ${DATOS.objetos[ev.objeto].nombre}!`,
            sonido: 'lanzar',
            duracion: 1.1,
            saltable: false,
            empezar: () => {
              this.quitarCuboCaptura();
              this.cuboCaptura = figuraCubo(nivelCubo(ev.objeto), this.materialCubo);
              this.cuboCaptura.position.copy(this.sitio(0)).setY(1);
              this.arena.add(this.cuboCaptura);
            },
            animar: (t) => this.animarLanzamiento(t, hecho, posicion),
          });
          // Se sacude el cubo, con la salvaje dentro.
          for (let i = 0; i < ev.sacudidas; i++) {
            this.encolar({
              texto: '…',
              sonido: 'sacudida',
              duracion: 0.55,
              saltable: false,
              animar: (t) => {
                if (this.cuboCaptura) this.cuboCaptura.rotation.z = Math.sin(t * Math.PI * 2) * 0.4;
              },
            });
          }
          if (ev.exito) {
            const presa = this.estado!.capturada!;
            const nombre = nombreDe(presa, DATOS);
            const cabe = this.partida.equipo.length < MAX_EQUIPO;
            // El cubo se queda cerrado en la plataforma y suelta unas chispas que suben.
            this.encolar({ texto: `¡Has capturado a ${nombre}!`, sonido: 'captura', duracion: 1.6, saltable: true, empezar: () => this.chispasCubo(posicion, 0xffe39a, 1) });
            if (!cabe) this.encolar({ texto: avisoCaja(this.partida.caja, nombre, !!presa.brillante), duracion: 3, saltable: true });
          } else {
            // El cubo se abre y la salvaje sale de un rebote.
            this.encolar({
              texto: '¡Oh, no! Se ha escapado.',
              sonido: 'escapa',
              duracion: 1.1,
              saltable: true,
              empezar: () => this.chispasCubo(posicion, 0xfffbe8, 0),
              animar: (t) => {
                if (this.cuboCaptura) this.cuboCaptura.scale.setScalar(Math.max(0, 1 - t * 4));
                this.luchadores[posicion]!.escala = rebote(t);
                if (t >= 1) this.quitarCuboCaptura();
              },
            });
          }
          break;
        }
        case 'huida':
          this.encolar({ texto: ev.exito ? '¡Escapas sin problemas!' : '¡No has podido escapar!', sonido: ev.exito ? 'huir' : 'atras', duracion: 1.1, saltable: true });
          break;
        case 'fin': {
          if (this.reto) {
            const nombre = this.reto.nombre;
            this.encolar({ texto: ev.resultado === 'victoria' ? `¡Has ganado el reto contra ${nombre}!` : `${nombre} gana el reto. ¡A la próxima!`, duracion: 2.2, saltable: true });
            break;
          }
          const premio = this.entrenador ? (this.partida.datos.entrenadores[this.entrenador]?.premio ?? 0) : 0;
          // Antes del primer refugio se despierta en casa, no en un refugio (probador, 2026-11-25).
          const vuelta = this.partida.ultimoRefugio === SALA_INICIAL ? 'Vuelves corriendo a casa' : 'Vuelves corriendo al refugio';
          const textos: Record<string, string> = {
            victoria:
              this.formato === 2
                ? `¡Habéis vencido a los dos líderes! Te dan ${premio} de dinero.`
                : this.entrenador
                  ? `¡Has ganado el combate! Recibes ${premio} de dinero.`
                  : '¡Has ganado!',
            derrota:
              perdidaPorDerrota(this.partida.dinero) > 0
                ? `No te quedan criaturas que puedan luchar… ${vuelta} y por el camino se te caen ${perdidaPorDerrota(this.partida.dinero)} de dinero.`
                : `No te quedan criaturas que puedan luchar… ${vuelta}.`,
          };
          if (textos[ev.resultado]) this.encolar({ texto: textos[ev.resultado], duracion: 1.8, saltable: true });
          break;
        }
        case 'despierta': {
          const p = this.pos(ev.ref);
          this.encolar({
            texto: `¡${ev.nombre} se despierta!`,
            duracion: 1,
            saltable: true,
            empezar: () => {
              this.estadoVisto[p] = null;
              this.pintarChips(p);
            },
          });
          break;
        }
        default:
          break;
      }
    }
  }

  // ——— La función: cola de pasos ———

  private encolar(p: Paso): void {
    this.cola.push(p);
  }

  pasoFijo(): void {
    if (this.fase === 'fuera') return;
    const confirmar = this.entrada.consumir('confirmar');
    const cancelar = this.entrada.consumir('cancelar');
    const numero = this.entrada.consumirNumero();
    if (this.fase === 'barra') {
      if (confirmar) this.agarre ? this.pararAgarrada() : this.pararBarra(true);
      // La agarrada no se puede rehuir.
      else if (cancelar && !this.agarre) this.pararBarra(false);
      return;
    }
    // La de estadísticas cambia, en todas las fichas, la vida por las subidas y bajadas; otra vez, vuelve.
    if (this.entrada.consumir('estadisticas')) this.raiz.classList.toggle('ver-etapas');
    // La T abre o cierra la tabla de tipos; con ella abierta, Esc solo la cierra.
    const tabla = this.entrada.consumir('tabla');
    if (this.fase === 'menu' && tabla && !this.olvido) this.alternarTipos();
    if (!this.panelTipos.hidden && (cancelar || this.fase !== 'menu')) {
      this.panelTipos.hidden = true;
      if (cancelar) return;
    }
    if (this.fase === 'menu') {
      const dir = this.entrada.pulsacion();
      if (dir && this.menuActual === 'mochila' && (dir === 'e' || dir === 'o')) {
        this.bolsillo = (this.bolsillo + (dir === 'e' ? 1 : -1) + BOLSILLOS_COMBATE.length) % BOLSILLOS_COMBATE.length;
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
        this.abrirMenu('mochila');
      } else if (dir) {
        // En rejilla de dos columnas (menú y ataques) o en lista (mochila y equipo).
        const columnas = this.menu.classList.contains('lista') ? 1 : 2;
        const paso = dir === 'e' ? 1 : dir === 'o' ? -1 : dir === 's' ? columnas : -columnas;
        if (columnas === 2 || dir === 'n' || dir === 's') {
          // Al olvidar, el quinto (no aprender) ocupa toda la fila de abajo: ↓ llega desde las dos columnas.
          const n = this.menuActual === 'olvidar' && dir === 's' ? Math.min(this.eleccion + paso, this.opciones.length - 1) : this.eleccion + paso;
          if (n >= 0 && n < this.opciones.length && n !== this.eleccion) {
            this.eleccion = n;
            this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
          }
        }
        this.pintarMenu();
      }
      // Del 1 al 9: elige esa opción directamente (1 = la primera).
      if (numero !== null && numero < this.opciones.length) {
        this.eleccion = numero;
        this.pintarMenu();
      }
      const o = this.opciones[this.eleccion];
      if ((confirmar || (numero !== null && numero < this.opciones.length)) && o?.activa) {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'confirmar' });
        o.elegir();
      } else if (cancelar && this.menuActual === 'olvidar') {
        // X no decide sola: lleva a «no aprenderlo», que se confirma con A.
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
        this.eleccion = this.opciones.length - 1;
        this.pintarMenu();
      } else if (cancelar && this.menuActual !== 'raiz' && this.menuActual !== 'forzado' && this.menuActual !== 'oferta') {
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
        this.abrirMenu(this.menuActual === 'objetivo' ? 'ataques' : this.menuActual === 'olvidar-si' ? 'olvidar' : this.menuActual === 'oferta-equipo' ? 'oferta' : 'raiz');
      }
      return;
    }
    // Una flecha pulsada mientras salen los mensajes no debe mover el menú al abrirse (se elegía
    // otra opción sin querer).
    this.entrada.pulsacion();
    // Esc mientras late: la evolución se para (como en el género, se puede no querer).
    if (cancelar && this.evolucion?.parable && !this.evolucion.cancelada && this.paso) {
      this.evolucion.cancelada = true;
      this.tPaso = this.paso.duracion;
    }
    if (confirmar && this.paso?.saltable && this.tPaso > (this.paso.minimo ?? 0.25)) this.tPaso = this.paso.duracion;
  }

  actualizar(dt: number): void {
    if (this.fase === 'fuera') return;
    this.reloj += dt;
    // En los retos, ni el turno ni la espera del rival dependen de la velocidad local.
    const dtReal = dt / this.ctx.tiempo.escala;
    // Avanza la cola.
    if (!this.paso && this.cola.length) {
      this.paso = this.cola.shift()!;
      this.tPaso = 0;
      this.paso.empezar?.();
      if (this.paso.sonido) this.ctx.eventos.emit('sonido:tocar', { nombre: this.paso.sonido });
      if (this.paso.texto !== undefined) this.texto.textContent = this.paso.texto;
    }
    if (this.paso) {
      this.tPaso += dt;
      const t = Math.min(1, this.tPaso / this.paso.duracion);
      this.paso.animar?.(t);
      const esperando = this.paso.listo && !this.paso.listo() && this.tPaso < (this.paso.maximo ?? 4);
      if (t >= 1 && !esperando) {
        for (const l of this.luchadores) if (l && l.escala > 0) l.extra.set(0, 0, 0);
        this.paso = null;
      }
    } else if (this.fase === 'barra' && (this.lanzamiento || this.agarre)) {
      (this.lanzamiento ?? this.agarre)!.t += dt;
      this.flecha.style.left = `${this.posicionFlecha() * 100}%`;
    } else if (this.fase === 'espera') this.pasoEspera(dtReal);
    else if (this.fase === 'mensajes' && this.reto) this.siguienteReto();
    else if (this.fase === 'mensajes') {
      if (this.estado?.fin) this.terminar();
      else if (this.estado?.pendientes.length) this.abrirMenu('forzado');
      // Va a salir una del rival: se puede cambiar la tuya (sin gastar turno), sabiendo solo su tipo.
      else if (this.estado?.oferta) this.abrirMenu('oferta');
      // Dos contra dos con un amigo: si han caído todas las tuyas, tu amigo sigue solo (no decides nada).
      else if (!this.activa(0)) {
        this.texto.textContent = `${this.nombreAliado} sigue luchando...`;
        this.seguir(resolverTurno(this.estado!, { 0: [] }, DATOS));
      }
      // Tras un ataque de recarga pierde el turno: no se le pregunta nada (antes se preguntaba y no contaba).
      else if (debeRecargar(this.estado!, { lado: 0, hueco: 0 })) this.seguir(resolverTurno(this.estado!, { 0: [] }, DATOS));
      else if (this.agarradaPendiente) this.abrirAgarrada();
      else this.abrirMenu('raiz');
    }
    if (this.reto && this.fase === 'menu') this.contarReto(dtReal);
    this.animarLuchadores();
    this.animarParticulas(dt);
    if (this.arena.visible) {
      this.colocarCamara();
      this.aplicarSacudida();
    }
  }

  private abrirMenu(cual: Menu): void {
    this.fase = 'menu';
    this.menuActual = cual;
    const e = this.estado!;
    // Al olvidar un ataque, la que aprende: puede no estar luchando (el repartidor, la evolución).
    const olvido = cual === 'olvidar' || cual === 'olvidar-si' ? this.olvido : null;
    const c = olvido ? e.lados[0].equipo[olvido.indice]! : this.activa(0)!;
    const nombre = nombreDe(c, DATOS);
    const boton = (titulo: string, detalle = '') => `<b>${titulo}</b>${detalle ? `<small>${detalle}</small>` : ''}`;
    let texto = `¿Qué hará ${nombre}?`;
    switch (cual) {
      case 'raiz':
        this.opciones = [
          { html: boton('Luchar'), activa: true, elegir: () => this.abrirMenu('ataques') },
          // En un reto no hay objetos (ONLINE.md).
          { html: boton('Mochila', this.reto ? 'No en retos' : ''), activa: !this.reto, elegir: () => this.abrirMenu('mochila') },
          { html: boton('Equipo'), activa: (this.formato === 2 ? this.nPropias : e.lados[0].equipo.length) > 1, elegir: () => this.abrirMenu('equipo') },
          this.reto
            ? { html: boton('Rendirse'), activa: true, elegir: () => this.rendirse() }
            : { html: boton('Huir'), activa: e.salvaje, elegir: () => hayBrillanteSalvaje(e) ? this.abrirMenu('confirmar-huida') : this.enviar({ tipo: 'huir' }) },
        ];
        {
          // La que se transforma (autor, 2026-11-30): no gasta el turno; después se elige el ataque.
          this.transformarPendiente = false;
          const espera = esperaTransformacion(e, { lado: 0, hueco: 0 }, DATOS);
          if (espera !== null) {
            this.opciones.push({
              html: boton('Transformar', espera > 0 ? `En ${espera} ${espera === 1 ? 'turno' : 'turnos'}` : 'No gasta el turno'),
              activa: espera === 0,
              elegir: () => {
                this.transformarPendiente = true;
                this.abrirMenu('ataques');
              },
            });
          }
        }
        break;
      case 'confirmar-huida':
        texto = '✦ ¡Hay una criatura brillante! Si huyes, la perderás. ¿Quieres huir?';
        this.opciones = [
          { html: boton('Cancelar'), activa: true, elegir: () => this.abrirMenu('raiz') },
          { html: boton('Huir'), activa: true, elegir: () => this.enviar({ tipo: 'huir' }) },
        ];
        break;
      case 'ataques': {
        // Sin pistas en los botones (al autor no le gustaron, 2026-11-15): la tabla, con la T.
        texto = this.transformarPendiente
          ? `${nombre} se transformará. ¿Y después?`
          : `¿Qué hará ${nombre}?`;
        this.opciones = c.movimientos.map((m, indice) => {
          const mov = DATOS.movimientos[m.id];
          return {
            html: boton(mov.nombre, `${chipTipo(mov.tipo || 'comun')} PP ${m.pp}/${mov.pp}`),
            activa: m.pp > 0,
            elegir: () => {
              this.ultimoAtaque.set(c.uid, m.id);
              // En el dos contra dos, a cuál de las rivales (si quedan dos y el ataque es a una).
              const vivas = [0, 1].filter((h) => (this.activaEn(2 + h)?.vida ?? 0) > 0);
              if (this.formato === 2 && vivas.length === 2 && objetivoDe(mov) === 'uno') {
                this.movElegido = indice;
                this.abrirMenu('objetivo');
              } else this.enviar({ tipo: 'movimiento', indice, objetivo: { lado: 1, hueco: vivas[0] ?? 0 } });
            },
          };
        });
        break;
      }
      case 'mochila': {
        // Por bolsillos, como fuera del combate: ← y → cambian entre el botiquín y los cubos.
        const b = BOLSILLOS.find((x) => x.id === BOLSILLOS_COMBATE[this.bolsillo])!;
        texto = `◀ ${b.nombre} ▶ ¿Qué usas?`;
        const activo = e.lados[0].activos[0];
        const puedeCapturar = e.salvaje && refsVivas(e, 1).length === 1;
        if (b.id === 'cubos' && e.salvaje && !puedeCapturar) texto = '◀ Cubos ▶ Solo puedes capturar cuando quede una salvaje en pie.';
        this.opciones = this.objetosMochila().map((id) => {
          const n = this.partida.mochila[id];
          const o = DATOS.objetos[id];
          const captura = o.tipo === 'captura';
          return {
            html: boton(`${o.nombre} ×${n}`, o.descripcion),
            activa: captura ? puedeCapturar : objetoUtilEnCombate(e, 0, activo, id, DATOS),
            elegir: () => (captura ? this.abrirBarra(id) : this.enviar({ tipo: 'objeto', objeto: id, objetivo: activo })),
          };
        });
        if (!this.opciones.length) texto = `◀ ${b.nombre} ▶ ${b.vacio}`;
        break;
      }
      case 'objetivo': {
        texto = '¿A cuál atacas?';
        this.opciones = [0, 1].map((h) => {
          const r = this.activaEn(2 + h);
          return {
            html: boton(r ? nombreDe(r, DATOS) : '—', r ? `Vida ${r.vida}/${vidaMaxima(r, DATOS)}` : ''),
            activa: (r?.vida ?? 0) > 0,
            elegir: () => this.enviar({ tipo: 'movimiento', indice: this.movElegido, objetivo: { lado: 1, hueco: h } }),
          };
        });
        break;
      }
      case 'olvidar': {
        // Sus cuatro ataques y, el quinto, el nuevo: elegirlo es no aprenderlo (como en el género).
        const nuevo = DATOS.movimientos[olvido!.nuevo]!;
        texto = `¿Qué ataque olvida ${nombre} para aprender ${nuevo.nombre}?`;
        this.opciones = [
          ...c.movimientos.map((m, hueco) => {
            const mov = DATOS.movimientos[m.id]!;
            return {
              // En una línea, sin los PP (van en el panel): con cinco, la caja tapaba tu ficha.
              html: boton(mov.nombre, chipTipo(mov.tipo || 'comun')),
              activa: true,
              elegir: () => {
                olvido!.hueco = hueco;
                this.abrirMenu('olvidar-si');
              },
            };
          }),
          { html: boton(`No aprender ${nuevo.nombre}`, chipTipo(nuevo.tipo || 'comun')), activa: true, elegir: () => this.acabarOlvido(null) },
        ];
        break;
      }
      case 'olvidar-si': {
        // Un «¿seguro?»: olvidar no tiene vuelta atrás.
        const viejo = DATOS.movimientos[c.movimientos[olvido!.hueco!]!.id]!;
        texto = `¿Seguro que ${nombre} olvida ${viejo.nombre} para aprender ${DATOS.movimientos[olvido!.nuevo]!.nombre}?`;
        this.opciones = [
          { html: boton(`Sí, olvidar ${viejo.nombre}`), activa: true, elegir: () => this.acabarOlvido(olvido!.hueco!) },
          { html: boton('No'), activa: true, elegir: () => this.abrirMenu('olvidar') },
        ];
        break;
      }
      case 'oferta': {
        // Solo el tipo de la que sale, no cuál es (autor, 2026-12-13): para cambiar con algo de información.
        const tipo = e.oferta ? DATOS.especies[e.lados[1].equipo[e.oferta.indice]!.especie]!.tipos[0]! : 'comun';
        texto = `${this.quienRival()} va a sacar una criatura de tipo ${NOMBRE_TIPO.get(tipo) ?? tipo}. ¿Cambias de criatura?`;
        this.opciones = [
          { html: boton(`Seguir con ${nombre}`), activa: true, elegir: () => this.seguir(responderOferta(this.estado!, null, DATOS)) },
          { html: boton('Cambiar de criatura', chipTipo(tipo)), activa: e.lados[0].equipo.some((x, i) => x.vida > 0 && !e.lados[0].activos.includes(i)), elegir: () => this.abrirMenu('oferta-equipo') },
        ];
        break;
      }
      case 'oferta-equipo': {
        texto = '¿A quién sacas?';
        const l = e.lados[0];
        this.opciones = [
          ...l.equipo.map((x, indice) => ({
            html: boton(`${nombreDe(x, DATOS)} · Nv. ${x.nivel}`, `Vida ${x.vida}/${vidaMaxima(x, DATOS)}${l.activos.includes(indice) ? ' · en combate' : ''}`),
            activa: x.vida > 0 && !l.activos.includes(indice),
            elegir: () => this.seguir(responderOferta(this.estado!, indice, DATOS)),
          })),
          { html: boton('Volver'), activa: true, elegir: () => this.abrirMenu('oferta') },
        ];
        break;
      }
      case 'equipo':
      case 'forzado': {
        texto = '¿A quién sacas?';
        const l = e.lados[0];
        // Con un amigo al lado, solo las tuyas (las suyas las saca él).
        const tuyas = l.equipo.map((x, indice) => ({ x, indice })).filter(({ indice }) => this.formato !== 2 || indice < this.nPropias);
        // En un reto, los dos pueden tener que sacar a la vez: el tuyo es el de tu lado (abajo).
        const hueco = (this.reto ? e.pendientes.find((p) => p.lado === 0) : e.pendientes[0]) ?? { lado: 0 as const, hueco: 0 };
        this.opciones = tuyas.map(({ x, indice }) => ({
          html: boton(`${nombreDe(x, DATOS)} · Nv. ${x.nivel}`, `Vida ${x.vida}/${vidaMaxima(x, DATOS)}${l.activos.includes(indice) ? ' · en combate' : ''}`),
          activa: x.vida > 0 && !l.activos.includes(indice),
          elegir: () =>
            cual === 'forzado'
              ? this.reto
                ? this.mandarReto({ reemplazo: indice })
                : this.seguir(reemplazar(this.estado!, hueco, indice, DATOS))
              : this.enviar({ tipo: 'cambio', indice }),
        }));
        break;
      }
    }
    this.texto.textContent = texto;
    this.menu.hidden = false;
    this.menu.classList.toggle('lista', cual === 'mochila' || cual === 'equipo' || cual === 'forzado' || cual === 'objetivo' || cual === 'oferta-equipo');
    this.menu.classList.toggle('compacto', cual === 'olvidar');
    this.menu.replaceChildren();
    this.botones = this.opciones.map((o) => {
      const b = document.createElement('span');
      b.className = 'combate-ataque';
      b.classList.toggle('apagado', !o.activa);
      b.innerHTML = o.html;
      this.menu.append(b);
      return b;
    });
    // Se empieza en la primera opción que se puede elegir; en los ataques, en el último que usó.
    this.eleccion = Math.max(0, this.opciones.findIndex((o) => o.activa));
    const ultimo = cual === 'ataques' ? c.movimientos.findIndex((m) => m.id === this.ultimoAtaque.get(c.uid)) : -1;
    if (ultimo >= 0 && this.opciones[ultimo]?.activa) this.eleccion = ultimo;
    // Al volver del «¿seguro?», en el ataque que se iba a olvidar.
    if (cual === 'olvidar' && olvido?.hueco !== undefined) this.eleccion = olvido.hueco;
    this.pintarMenu();
  }

  /**
   * Los pasos de lo que aprende al subir de nivel o al evolucionar: los ataques que caben, con su
   * mensaje, y por cada uno que no cabe, la pregunta de cuál olvidar (antes el quinto se perdía sin
   * preguntar; PENDIENTES 11). `indice` es su sitio en tu equipo del combate.
   */
  private pasosAprender(indice: number, aprendidos: readonly string[], pendientes: readonly string[]): Paso[] {
    const nombre = nombreDe(this.estado!.lados[0].equipo[indice]!, DATOS);
    const nombreMov = (m: string) => DATOS.movimientos[m]?.nombre ?? m;
    const pasos: Paso[] = aprendidos.map((m) => ({ texto: `¡${nombre} aprende ${nombreMov(m)}!`, duracion: 1.2, saltable: true }));
    for (const m of pendientes) {
      const hecho = { listo: false };
      pasos.push(
        { texto: `${nombre} quiere aprender ${nombreMov(m)}, pero ya sabe cuatro ataques.`, duracion: 1.8, saltable: true },
        // Espera lo que haga falta: hasta que el jugador decida.
        { duracion: 0.01, saltable: false, maximo: Infinity, empezar: () => this.abrirOlvido(indice, m, hecho), listo: () => hecho.listo },
      );
    }
    return pasos;
  }

  private abrirOlvido(indice: number, nuevo: string, hecho: { listo: boolean }): void {
    const c = this.estado?.lados[0].equipo[indice];
    // Si entretanto ya lo sabe, o le cabe, no hay nada que preguntar.
    if (!c || c.movimientos.some((m) => m.id === nuevo)) {
      hecho.listo = true;
      return;
    }
    if (c.movimientos.length < MAX_MOVIMIENTOS) {
      this.estado!.lados[0].equipo[indice] = aprenderMovimiento(c, nuevo, c.movimientos.length, DATOS);
      hecho.listo = true;
      return;
    }
    this.olvido = { indice, nuevo, hecho };
    this.abrirMenu('olvidar');
  }

  /** Olvida el ataque del hueco y aprende el nuevo; con `null`, no lo aprende. Sigue la cola. */
  private acabarOlvido(hueco: number | null): void {
    const o = this.olvido!;
    const lista = this.estado!.lados[0].equipo;
    const c = lista[o.indice]!;
    const nombre = nombreDe(c, DATOS);
    const nuevo = DATOS.movimientos[o.nuevo]!.nombre;
    let texto = `${nombre} no aprende ${nuevo}.`;
    if (hueco !== null) {
      texto = `1, 2 y... ¡puf! ${nombre} olvida ${DATOS.movimientos[c.movimientos[hueco]!.id]!.nombre}. ¡Y aprende ${nuevo}!`;
      lista[o.indice] = aprenderMovimiento(c, o.nuevo, hueco, DATOS);
    }
    this.olvido = null;
    this.menu.hidden = true;
    this.fase = 'mensajes';
    o.hecho.listo = true;
    this.cola.unshift({ texto, duracion: 1.8, saltable: true });
  }

  /** Abre o cierra la tabla de tipos para las dos criaturas que están luchando ahora. */
  private alternarTipos(): void {
    if (!this.panelTipos.hidden) {
      this.panelTipos.hidden = true;
      return;
    }
    const rival = this.activa(1);
    const propia = this.activa(0);
    if (!rival || !propia) return;
    const chip = chipTipo;
    const fila = (titulo: string, tipos: string[]) => (tipos.length ? `<p><b>${titulo}</b> ${tipos.map(chip).join(' ')}</p>` : '');
    const bloque = (quien: string, tipos: readonly string[]) => {
      const g = gruposContra(DATOS.tipos, tipos);
      return `<h3>${quien} ${tipos.map(chip).join(' ')}</h3>${fila('Le hacen mucho daño:', g.mucho)}${fila('Le hacen poco:', g.poco)}${fila('No le afectan:', g.nada)}`;
    };
    this.panelTipos.innerHTML = `${bloque(nombreDe(rival, DATOS), DATOS.especies[rival.especie].tipos)}${bloque(`Tu ${nombreDe(propia, DATOS)}`, DATOS.especies[propia.especie].tipos)}<p class="combate-tipos-ayuda">Ataques: ${iconoCategoria('fisico')} físico · ${iconoCategoria('magico')} mágico · ${iconoCategoria('estado')} de estado</p><p class="combate-tipos-ayuda">T o X: cerrar</p>`;
    this.panelTipos.hidden = false;
    this.ctx.eventos.emit('sonido:tocar', { nombre: 'seleccion' });
  }

  private pintarMenu(): void {
    this.botones.forEach((b, i) => b.classList.toggle('elegido', i === this.eleccion));
    // En los ataques, el texto de la izquierda explica el marcado (sin pistas en los botones).
    if (this.fase === 'menu' && this.menuActual === 'ataques') {
      const m = this.activa(0)?.movimientos[this.eleccion];
      const mov = m && DATOS.movimientos[m.id];
      if (m && mov) {
        // Como en el género: un cuadradito con la categoría y, debajo, potencia, PP y efectos.
        const d = describirMovimiento(mov, { variosRivales: (this.estado?.lados[1].activos.length ?? 1) > 1 });
        const cifras = [d.cifras, `PP ${m.pp}/${mov.pp}`].filter(Boolean).join(' · ');
        // La línea del efecto, siempre (vacía si no hay): sin ella, el título saltaba 12 px.
        this.texto.innerHTML =
          `<span class="combate-titulo-ataque">${iconoCategoria(mov.categoria)}<b>${mov.nombre}</b></span>` +
          `<small>${cifras}</small><small class="combate-efecto">${d.efecto || '&nbsp;'}</small>`;
      }
    }
    // Al olvidar, lo mismo del ataque marcado (de los suyos o el nuevo), para comparar.
    if (this.fase === 'menu' && this.menuActual === 'olvidar' && this.olvido) {
      const c = this.estado!.lados[0].equipo[this.olvido.indice]!;
      const m = c.movimientos[this.eleccion];
      const mov = DATOS.movimientos[m?.id ?? this.olvido.nuevo]!;
      const d = describirMovimiento(mov);
      const cifras = [d.cifras, `PP ${m ? m.pp : mov.pp}/${mov.pp}`].filter(Boolean).join(' · ');
      const pista = m ? `Olvidarlo por ${DATOS.movimientos[this.olvido.nuevo]!.nombre}` : 'Nuevo: no aprenderlo';
      this.texto.innerHTML =
        `<span class="combate-titulo-ataque">${iconoCategoria(mov.categoria)}<b>${mov.nombre}</b></span>` +
        `<small>${cifras}</small><small class="combate-efecto">${d.efecto || '&nbsp;'}</small><small class="combate-pista">${pista}</small>`;
    }
  }

  private pintarFicha(p: number, deGolpe = false): void {
    const c = this.activaEn(p);
    const f = this.fichas[p]!;
    // Las fichas sin criatura (las de los huecos del dos contra dos, en el 1 contra 1), fuera.
    f.nombre.parentElement!.style.display = c ? '' : 'none';
    this.uidEn[p] = c?.uid ?? null;
    if (!c) return;
    this.pintarExp(p);
    this.pintarDueno(p, c.uid);
    f.nombre.textContent = nombreDe(c, DATOS);
    f.nivel.textContent = `Nv. ${c.nivel}`;
    this.tiposEn[p] = chipsTipos(DATOS.especies[c.especie].tipos);
    if (deGolpe) this.estadoVisto[p] = c.estado?.tipo ?? null;
    this.pintarChips(p);
    if (deGolpe) this.pintarVida(p, c.vida, vidaMaxima(c, DATOS), true);
  }

  /**
   * En el dos contra dos, de quién es cada una (probador, 2026-11-23: no se sabía). También al pintar
   * la ficha de golpe: en la primera imagen del combate, la del segundo rival salía sin ella
   * (probador, 2026-11-24).
   */
  private pintarDueno(p: number, uid: string): void {
    const f = this.fichas[p]!;
    // En un reto en línea, de quién es la de arriba: el nombre del rival.
    const dueno = this.reto && p >= 2 ? deQuien(this.reto.nombre) : this.formato !== 2 ? '' : p === 0 ? 'Tuya' : p === 1 ? deQuien(this.nombreAliado) : (this.nombresRival[this.duenoRival(uid)] ?? '');
    f.dueno.textContent = dueno;
    f.dueno.hidden = !dueno;
    f.dueno.classList.toggle('aliada', p === 1);
    f.dueno.classList.toggle('rival', p >= 2);
  }

  /**
   * La ficha de la que entra, con la vida que trae al entrar (la del evento). La del estado ya es la
   * del final del turno: al cambiar, salía con el golpe del rival ya restado (autor, 2026-11-19).
   */
  private pintarEntrada(p: number, ficha: FichaCombate): void {
    const f = this.fichas[p]!;
    f.nombre.parentElement!.style.display = '';
    this.uidEn[p] = ficha.uid;
    this.pintarExp(p);
    this.pintarDueno(p, ficha.uid);
    f.nombre.textContent = ficha.brillante ? `${ficha.nombre} ✦` : ficha.nombre;
    // La salvaje que ya tienes (o has tenido), con un cubo junto al nombre (autor, 2026-12-12).
    if (p >= 2 && !this.entrenador && !this.reto && this.partida.registrarCapturadas().has(ficha.especie)) f.nombre.insertAdjacentHTML('beforeend', CUBO_CAPTURADA);
    f.nivel.textContent = `Nv. ${ficha.nivel}`;
    // La que entra llega sin subidas ni bajadas (en el núcleo se ponen a cero al cambiar).
    this.etapasVistas[p] = {};
    this.tiposEn[p] = chipsTipos(DATOS.especies[ficha.especie].tipos);
    this.estadoVisto[p] = ficha.estado;
    this.pintarChips(p);
    this.pintarVida(p, ficha.vida, ficha.vidaMax, true);
  }

  /** Los chips de una ficha: sus tipos y, detrás, lo que lleva subido o bajado. */
  private pintarChips(p: number, nueva?: EstadisticaCombate): void {
    this.fichas[p]!.chips.innerHTML = this.tiposEn[p] + chipEstado(this.estadoVisto[p]) + chipsEtapas(this.etapasVistas[p], nueva);
    this.fichas[p]!.etapas.innerHTML = filaEtapas(this.etapasVistas[p]);
  }

  /** La subida de nivel de la que está en combate, con el nivel y la vida de esa subida (no los del final). */
  private pintarSubida(indice: number, s: SubidaNivel): void {
    if (this.estado?.lados[0].activos[0] !== indice) return;
    this.fichas[0].nivel.textContent = `Nv. ${s.nivel}`;
    this.pintarVida(0, s.vida, s.vidaMax, true);
    // La barra destella al vaciarse para empezar el nivel nuevo.
    const caja = this.fichas[0].expCaja;
    if (caja) {
      caja.classList.remove('destello');
      void caja.offsetWidth;
      caja.classList.add('destello');
    }
  }

  /** La barra de experiencia de un hueco: la de la criatura tuya que esté ahí; sin barra si no es tuya. */
  private pintarExp(p: number): void {
    const f = this.fichas[p];
    if (!f?.exp || !f.expCaja) return;
    const uid = this.uidEn[p];
    const v = uid ? this.expVista.get(uid) : undefined;
    f.expCaja.hidden = !v;
    if (v) f.exp.style.width = `${fraccionExp(v.exp, v.nivel) * 100}%`;
  }

  private pintarExpDe(uid: string): void {
    for (let p = 0; p < 2; p++) if (this.uidEn[p] === uid) this.pintarExp(p);
  }

  private pintarVida(p: number, vida: number, max: number, deGolpe = false): void {
    const f = this.fichas[p]!;
    const parte = Math.max(0, vida / max);
    f.relleno.style.transition = deGolpe ? 'none' : '';
    f.relleno.style.width = `${parte * 100}%`;
    f.relleno.style.background = parte > 0.5 ? '#4cc26e' : parte > 0.2 ? '#f2c14e' : '#ef5b4f';
    if (f.numeros) f.numeros.textContent = `${Math.max(0, vida)} / ${max}`;
    this.vidaVista[p] = vida;
  }

  // ——— Animación ———

  /**
   * La salida de una criatura, con t de 0 a 1: el cubo cae girando (hasta 0,36), rebota una vez
   * (hasta 0,6), tiembla un instante y se abre en un destello (desde 0,66) del que sale la
   * criatura con un rebote.
   */
  private animarSalida(p: number, t: number, cubo: Group, destello: Mesh, abierto: { chispas: boolean }): void {
    // Todo a la escala de su sitio (encaje del fondo): el cubo de una rival lejana, también grande.
    const k = this.escalaSitio(p);
    const suelo = RADIO_CUBO * 1.05 * k;
    const l = this.luchadores[p]!;
    girarCubo(cubo, this.reloj * (t < 0.6 ? 3 : 1));
    if (t < 0.36) {
      const u = t / 0.36;
      cubo.position.y = suelo + (CAIDA * k - suelo) * (1 - u * u);
    } else if (t < 0.6) {
      const u = (t - 0.36) / 0.24;
      cubo.position.y = suelo + REBOTE * k * Math.sin(u * Math.PI);
    } else {
      cubo.position.y = suelo;
      cubo.rotation.z = t < 0.66 ? Math.sin(t * 120) * 0.12 : 0;
    }
    const abre = (t - 0.66) / 0.34;
    if (abre >= 0 && !abierto.chispas) {
      abierto.chispas = true;
      this.chispas(p, 0xffe39a);
    }
    if (abre < 0) cubo.scale.setScalar(k);
    if (abre >= 0) {
      cubo.scale.setScalar(Math.max(0, 1 - abre * 5) * k);
      destello.visible = abre < 0.6;
      destello.scale.setScalar((0.3 + abre * 3.2) * k);
      (destello.material as MeshBasicNodeMaterial).opacity = Math.max(0, 1 - abre / 0.6);
      this.velo.style.cssText = `opacity:${Math.max(0, 0.35 - abre) * 1.2};background:#fffbe8`;
      l.visible = true;
      l.escala = rebote(Math.min(1, abre / 0.7));
    }
    if (t >= 1) {
      cubo.removeFromParent();
      destello.removeFromParent();
      (destello.material as Material).dispose();
      this.velo.style.cssText = 'opacity:0';
    }
  }

  /**
   * El lanzamiento del cubo de captura, con t de 0 a 1: vuela en arco desde tu lado hasta media
   * altura de la salvaje (hasta 0,5), la salvaje encoge dentro con unas chispas (hasta 0,8) y el
   * cubo cae a su plataforma.
   */
  private animarLanzamiento(t: number, hecho: { chispas: boolean }, posicion: number): void {
    const cubo = this.cuboCaptura;
    const l = this.luchadores[posicion];
    if (!cubo || !l) return;
    const desde = this.sitio(0);
    const hasta = this.sitio(posicion);
    const centro = l.alto * 0.5;
    const suelo = RADIO_CUBO * 1.05;
    girarCubo(cubo, this.reloj * (t < 0.8 ? 4 : 1.5));
    if (t < 0.5) {
      const u = t / 0.5;
      cubo.position.lerpVectors(desde, hasta, u);
      cubo.position.y = 1 + (centro - 1) * u + Math.sin(u * Math.PI) * 1.4;
      return;
    }
    if (!hecho.chispas) {
      hecho.chispas = true;
      this.chispas(posicion, 0xfffbe8);
    }
    if (t < 0.8) {
      cubo.position.copy(hasta).setY(centro);
      l.escala = 1 - (t - 0.5) / 0.3;
      return;
    }
    l.escala = 0;
    const u = (t - 0.8) / 0.2;
    cubo.position.copy(hasta).setY(centro + (suelo - centro) * u * u);
  }

  /** Chispas desde el cubo de captura (o desde la salvaje, si no hay cubo). */
  private chispasCubo(posicion: number, color: number, sube: number): void {
    this.chispas(posicion, color, sube, this.cuboCaptura?.position);
  }

  private quitarCuboCaptura(): void {
    const cubo = this.cuboCaptura;
    if (!cubo) return;
    cubo.removeFromParent();
    cubo.traverse((o) => (o as Mesh).geometry?.dispose());
    this.cuboCaptura = null;
  }

  /**
   * La evolución, en la arena (autor, 2026-11-19; propia, no la del género; revisada con el probador):
   * - de noche, el Sello se dibuja en el suelo: los trece círculos del cubo de Metatrón, que se tocan,
   *   y después las líneas que unen sus centros, del color del tipo de la forma nueva;
   * - un círculo de luz bajo la criatura, para que se lea aunque sea oscura, y motas que suben;
   * - la criatura, tal cual, crece y mengua cada vez más deprisa, y cada vez que mengua una bola de
   *   luz blanca la tapa (autor, 2026-11-20: sin silueta); al final se queda dentro;
   * - con un fogonazo blanco, la bola y el Sello se rompen hacia fuera y queda la nueva, que se ve
   *   un rato antes de poder pasar el mensaje.
   * Hasta el destello, Esc la para.
   */
  private encolarEvolucion(uid: string, a: string, op: { desdeNegro?: boolean } = {}): void {
    const nueva = this.figurasEvolucion.get(`${uid}>${a}`);
    const vieja = this.figuras.get(uid);
    const especieNueva = DATOS.especies[a];
    if (!nueva || !vieja || !especieNueva) return;
    const equipo = () => this.estado!.lados[0].equipo;
    const nombre = nombreDe(equipo().find((c) => c.uid === uid)!, DATOS);
    const color = new Color(TIPOS.find((t) => t.id === especieNueva.tipos[0])?.color ?? 0xfff4dc);
    const grupo = new Group();
    grupo.position.copy(CENTRO_EVOLUCION);
    const nuevos: { dispose(): void }[] = [];
    const material = <T extends { dispose(): void; toneMapped: boolean }>(m: T): T => {
      m.toneMapped = false;
      nuevos.push(m);
      return m;
    };
    // Sobre el blanco roto: el Sello, en claro sobre la plataforma.
    const matCirculo = material(new MeshBasicNodeMaterial({ color: '#fffaf0', transparent: true, depthWrite: false }));
    const matMota = material(new MeshBasicNodeMaterial({ color, transparent: true, depthWrite: false }));
    // La bola de luz: blanca en el centro y del color del tipo hacia el borde, para que se lea
    // también sobre el fondo blanco roto.
    const matBola = material(new MeshBasicNodeMaterial({ transparent: true, opacity: 0 }));
    const borde = dot(normalView, positionViewDirection).abs().oneMinus();
    matBola.colorNode = mix(vec3(1, 1, 1), vec3(color.r, color.g, color.b), pow(borde, 1.6));
    const matSuelo = material(new MeshBasicNodeMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    const matLineas = material(new LineBasicNodeMaterial({ color: '#fffaf0', transparent: true, opacity: 0, depthWrite: false }));
    // El fogonazo, con luz que se suma (no un disco plano), y una onda que recorre el suelo.
    const matDestello = material(new MeshBasicNodeMaterial({ color: color.clone().lerp(new Color('#ffffff'), 0.5), transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
    const matOnda = material(new MeshBasicNodeMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: DoubleSide }));
    const anillo = new RingGeometry(0.24, 0.285, 48);
    const disco = new CircleGeometry(1.35 * ESCALA_SELLO, 48);
    const esfera = new SphereGeometry(0.5, 40, 24);
    const mota = new SphereGeometry(0.035, 6, 4);
    // Las líneas del cubo de Metatrón: todos los centros unidos entre sí.
    const puntos: number[] = [];
    CIRCULOS_SELLO.forEach(([x1, z1], i) => CIRCULOS_SELLO.slice(i + 1).forEach(([x2, z2]) => puntos.push(x1, 0.03, z1, x2, 0.03, z2)));
    const geoLineas = new BufferGeometry();
    geoLineas.setAttribute('position', new Float32BufferAttribute(puntos, 3));
    const geoOnda = new RingGeometry(0.85, 1, 72);
    nuevos.push(anillo, disco, esfera, mota, geoLineas, geoOnda);
    // El fondo pintado de su tipo (autor, 2026-11-29: «Fondos Ev <tipo>»), que se pide ya para que
    // esté al empezar la escena; si no ha llegado, la isla de su tipo (escenario-evolucion.ts).
    const tipoEscena = this.tipoEvolucion ?? especieNueva.tipos[0];
    void this.cargarFondo(`evolucion-${tipoEscena}`);
    const semilla = [...`${uid}>${a}`].reduce((h, letra) => (Math.imul(h, 31) + letra.charCodeAt(0)) >>> 0, 7);
    let escenario: EscenarioEvolucion | null = null;
    /** Al empezar la escena: con el fondo pintado, la criatura en su plataforma y solo lo que cae. */
    const montarEscenario = () => {
      const pintado = this.fondos.get(`evolucion-${tipoEscena}`);
      this.encajeEvolucion = pintado ? sitioEvolucion(tipoEscena) : null;
      if (!this.encajeEvolucion) this.dispEvolucion = null;
      escenario = crearEscenarioEvolucion(tipoEscena, semilla, {
        sonar: (n) => this.ctx.eventos.emit('sonido:tocar', { nombre: n }),
        fondo: (c) => {
          // Solo mientras se ve la evolución: al volver a la arena, el fondo es el suyo.
          if (this.evolucion && !this.encajeEvolucion) this.ctx.escena.background = c ?? FONDO_EVOLUCION;
        },
        sinIsla: !!this.encajeEvolucion,
      });
      nuevos.push(escenario);
      grupo.add(escenario.grupo);
      this.ctx.escena.background = (this.encajeEvolucion && pintado) || FONDO_EVOLUCION;
      this.grupoEvolucion = grupo;
      // ajustarFondo recoloca el grupo en la plataforma y a su escala (disponerArena).
      if (this.encajeEvolucion) this.ajustarFondo();
      if (this.encajeEvolucion && tipoEscena === 'espectral') {
        void fantasmas(nuevos).then((f) => {
          if (!this.escenaEvolucion) return;
          grupo.add(f.grupo);
          rondar = f.animar;
        });
      }
    };
    // En la Espectral, los fantasmas del autor (Meshy, 2026-11-29) rondan a la criatura.
    let rondar: ((tiempo: number) => void) | null = null;
    const caer = (tiempo: number) => {
      escenario?.animar(tiempo);
      rondar?.(tiempo);
    };
    const suelo = new Mesh(disco, matSuelo);
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = 0.01;
    const lineas = new LineSegments(geoLineas, matLineas);
    const sello = new Group();
    sello.scale.setScalar(ESCALA_SELLO);
    sello.add(lineas);
    const circulos = CIRCULOS_SELLO.map(([x, z]) => {
      const m = new Mesh(anillo, matCirculo);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.02, z);
      m.scale.setScalar(0);
      sello.add(m);
      return m;
    });
    const motas = Array.from({ length: 26 }, (_, i) => {
      const m = new Mesh(mota, matMota);
      m.userData = { a: (i / 26) * Math.PI * 2, r: 0.5 + (i % 5) * 0.17, fase: (i * 0.37) % 1 };
      m.visible = false;
      grupo.add(m);
      return m;
    });
    const destello = new Mesh(esfera, matDestello);
    destello.visible = false;
    const onda = new Mesh(geoOnda, matOnda);
    onda.rotation.x = -Math.PI / 2;
    onda.position.y = 0.04;
    onda.visible = false;
    grupo.add(onda);
    grupo.add(suelo, sello, destello);
    const bola = new Mesh(esfera, matBola);
    bola.visible = false;
    let bolaFinal = 1;
    // Medida de la vieja tal como está en la isla: la altura de su centro y el radio que la tapa.
    let centroVieja = 0.5;
    let radioVieja = 0.5;
    const medirVieja = () => {
      const padre = vieja.parent;
      vieja.removeFromParent();
      vieja.position.set(0, 0, 0);
      vieja.scale.setScalar(1);
      vieja.updateMatrixWorld(true);
      const caja = new Box3().setFromObject(vieja);
      const lado = caja.getSize(new Vector3());
      centroVieja = caja.getCenter(new Vector3()).y;
      radioVieja = 0.5 * Math.hypot(Math.max(lado.x, lado.z), lado.y);
      padre?.add(vieja);
    };
    /** La vieja a escala s de su tamaño, con el centro quieto (si mengua, no se hunde en la isla). */
    const escalarVieja = (s: number) => {
      vieja.scale.setScalar(k * s);
      vieja.position.y = Math.max(0, centroVieja * k * (1 - s));
    };
    const motasSuben = (tiempo: number) => {
      for (const m of motas) {
        const { a: ang, r, fase } = m.userData as { a: number; r: number; fase: number };
        const k = (tiempo * 0.45 + fase) % 1;
        m.visible = true;
        m.position.set(Math.cos(ang + tiempo * 0.8) * r, k * 2.2, Math.sin(ang + tiempo * 0.8) * r);
        m.scale.setScalar(1 - k);
      }
    };
    // Las pequeñas se perdían en la isla (probador: Shimari, 70 px de 800): en la evolución se ven
    // al menos de 1,15 de alto, sin cambiar la proporción entre las dos formas.
    const k = Math.min(1.7, Math.max(1, 1.15 / Math.max(this.altos.get(uid) ?? 1, nueva.alto)));
    const respirar = (f: Group) => f.scale.set(k, k * (1 + Math.sin(this.reloj * 2.4) * 0.025), k);
    const fichas = () => this.fichas.map((f) => f.nombre.parentElement!);
    const cancelada = () => this.evolucion?.cancelada ?? false;
    // El fondo pintado puede tardar en llegar por la red: se le espera un poco antes de empezar
    // (en la web publicada salía la isla de siempre porque no daba tiempo; autor, 2026-11-29).
    this.encolar({ duracion: 0.05, saltable: false, maximo: 4, listo: () => this.fondos.has(`evolucion-${tipoEscena}`) || !URL_FONDOS.has(`evolucion-${tipoEscena}`) });
    this.encolar({
      texto: `¡El Sello reacciona a ${nombre}! (vuelve atrás para pararlo)`,
      sonido: 'salida',
      duracion: 2.2,
      saltable: false,
      empezar: () => {
        this.evolucion = { parable: true, cancelada: false };
        this.escenaEvolucion = true;
        // Fuera la rival y las fichas; la que evoluciona, sola en el centro y de cara.
        for (const l of this.luchadores) l?.raiz.removeFromParent();
        this.luchadores = [null, null, null, null];
        for (const f of fichas()) f.style.visibility = 'hidden';
        for (const o of this.arena.children) {
          if (o.visible) {
            o.visible = false;
            this.apagadasEvolucion.push(o);
          }
        }
        montarEscenario();
        vieja.position.set(0, 0, 0);
        vieja.rotation.y = 0.35;
        vieja.scale.setScalar(k);
        vieja.visible = true;
        grupo.add(vieja);
        this.arena.add(grupo);
      },
      animar: (t) => {
        // Los círculos, uno detrás de otro; después, las líneas que los unen.
        circulos.forEach((c, i) => c.scale.setScalar(Math.min(1, Math.max(0, t * 20 - i) / 1.5)));
        matLineas.opacity = Math.max(0, (t - 0.6) / 0.4) * 0.8;
        matSuelo.opacity = Math.min(1, t * 2) * 0.18;
        sello.rotation.y = this.reloj * 0.25;
        respirar(vieja);
        motasSuben(this.reloj);
        caer(this.reloj);
        if (op.desdeNegro) this.velo.style.cssText = `opacity:${Math.max(0, 1 - (t * 2.2) / FUNDIDO)};background:#1d1720`;
      },
    });
    this.encolar({
      duracion: 3.8,
      saltable: false,
      empezar: () => {
        // Parada durante el Sello: se salta el latido.
        if (cancelada()) {
          this.tPaso = this.paso!.duracion;
          return;
        }
        medirVieja();
        vieja.rotation.y = 0.35;
        bola.position.set(0, centroVieja * k, 0);
        grupo.add(bola);
      },
      animar: (t) => {
        caer(this.reloj);
        if (cancelada()) {
          bola.visible = false;
          vieja.visible = true;
          respirar(vieja);
          vieja.position.y = 0;
          return;
        }
        // Crece y mengua cada vez más deprisa (cinco veces); cada vez que mengua, la bola la tapa.
        // Desde la quinta se queda dentro y la bola crece hasta el destello.
        const ciclos = Math.min(4.5, 1.2 * t + 4.5 * t * t);
        const kk = (1 + Math.cos(Math.PI * 2 * ciclos)) / 2;
        const s = 0.35 + 0.73 * kk;
        escalarVieja(s);
        const o = Math.min(1, Math.max(0, (0.55 - kk) / 0.4));
        matBola.opacity = o * o * (3 - 2 * o);
        bola.visible = matBola.opacity > 0.01;
        const fin = ciclos >= 4.5 ? Math.min(1, (t - 0.8755) / 0.1245) : 0;
        bola.scale.setScalar(2 * radioVieja * k * s * 1.2 * (1 + fin * 0.35 + Math.sin(this.reloj * 30) * 0.03 * fin));
        sello.rotation.y = this.reloj * (0.25 + t * 1.4);
        matSuelo.opacity = 0.18 + t * 0.14;
        motasSuben(this.reloj * (1 + t * 2));
      },
    });
    this.encolar({
      duracion: 3.6,
      saltable: true,
      // La forma nueva se ve un rato antes de poder pasar el mensaje (probador: con Enter no se veía;
      // y el remate se quedaba corto, 2026-11-19).
      minimo: 2.4,
      empezar: () => {
        const ev = this.evolucion!;
        ev.parable = false;
        if (ev.cancelada) {
          bola.visible = false;
          vieja.visible = true;
          vieja.position.y = 0;
          vieja.scale.setScalar(k);
          this.texto.textContent = `${nombre} se aparta del Sello y sigue igual.`;
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'atras' });
          return;
        }
        // La nueva sale de dentro de la bola.
        vieja.removeFromParent();
        nueva.figura.position.set(0, 0, 0);
        nueva.figura.rotation.y = 0.35;
        nueva.figura.scale.setScalar(0);
        nueva.figura.visible = true;
        grupo.add(nueva.figura);
        bola.visible = true;
        matBola.opacity = 1;
        bolaFinal = bola.scale.x;
        this.figuras.set(uid, nueva.figura);
        this.altos.set(uid, nueva.alto);
        // La criatura cambia de verdad: la que vuelve a la isla ya es la nueva.
        const lista = equipo();
        const i = lista.findIndex((c) => c.uid === uid);
        lista[i] = evolucionar(lista[i]!, a, DATOS);
        destello.visible = true;
        destello.position.set(0, nueva.alto * k * 0.5, 0);
        this.texto.textContent = `¡${nombre} es ahora ${especieNueva.nombre}!`;
        this.ctx.eventos.emit('sonido:tocar', { nombre: 'evolucion' });
      },
      animar: (t) => {
        caer(this.reloj);
        if (this.evolucion?.cancelada) {
          // Sin congelarse: las motas siguen y el Sello se apaga despacio.
          circulos.forEach((c) => c.scale.setScalar(Math.max(0, 1 - t * 1.5)));
          matLineas.opacity = Math.max(0, 0.8 - t);
          matSuelo.opacity = Math.max(0, 0.18 - t * 0.3);
          respirar(vieja);
          motasSuben(this.reloj);
          return;
        }
        // Fogonazo blanco: la bola revienta y el Sello se rompe hacia fuera.
        const p = Math.min(1, t * 2.5);
        bola.visible = p < 1;
        bola.scale.setScalar(bolaFinal * (1 + p * 1.6));
        matBola.opacity = 1 - p;
        destello.scale.setScalar(0.5 + p * 3.2);
        matDestello.opacity = 0.55 * (1 - p);
        onda.visible = p < 1;
        onda.scale.setScalar(0.3 + p * 2.6);
        matOnda.opacity = 0.8 * (1 - p);
        this.velo.style.cssText = `opacity:${Math.max(0, 0.9 - t * 4)};background:#ffffff`;
        circulos.forEach((c, i) => {
          const [x, z] = CIRCULOS_SELLO[i]!;
          c.position.set(x * (1 + p * 3), 0.02 + p * 0.6, z * (1 + p * 3));
          c.scale.setScalar(Math.max(0, 1 - p));
        });
        matLineas.opacity = Math.max(0, 0.8 * (1 - p * 2));
        matSuelo.opacity = 0.32 * (1 - t * 0.5);
        nueva.figura.scale.setScalar(k * rebote(Math.min(1, t * 1.8)));
        if (t > 0.6) respirar(nueva.figura);
        for (const m of motas) m.visible = false;
      },
    });
    this.encolar({
      duracion: 0.3,
      saltable: false,
      empezar: () => {
        // La escena se queda hasta el fundido (se quita al cerrar la arena); lo apagado se enciende al
        // abrirla otra vez.
        this.velo.style.cssText = 'opacity:0';
        this.restosEvolucion.push({ grupo, nuevos });
        // La forma nueva enseña lo suyo de ese nivel (si no se ha parado): justo después, antes de
        // la siguiente evolución o del fundido.
        if (!this.evolucion?.cancelada) {
          const lista = equipo();
          const i = lista.findIndex((c) => c.uid === uid);
          const r = repartirMovimientos(lista[i]!, movimientosDelNivel(lista[i]!, DATOS), DATOS);
          lista[i] = r.criatura;
          this.cola.unshift(...this.pasosAprender(i, r.aprendidos, r.pendientes));
        }
        this.evolucion = null;
      },
    });
  }

  /**
   * La transformación (autor, 2026-11-30; opción A): tiembla, se despieza en unas 30 piezas que salen
   * girando con chispas y ruido de engranajes, las piezas cambian a las de la otra forma y vuelven a
   * su sitio con un golpe de metal. Al final, la figura de la otra forma en su lugar.
   */
  private encolarTransformacion(p: number, uid: string, nombre: string): void {
    const nueva = this.figurasAlternas.get(uid);
    const vieja = this.figuras.get(uid);
    if (!nueva || !vieja) {
      this.encolar({ texto: `¡${nombre}!`, duracion: 0.8, saltable: true });
      return;
    }
    let piezasVieja: ReturnType<typeof trocear> | null = null;
    let piezasNueva: ReturnType<typeof trocear> | null = null;
    let hecho = false;
    // Que se despliegue, no que estalle: las piezas, a poco menos de media altura de su sitio.
    const lejos = () => (this.luchadores[p]?.alto ?? 1) * 0.42;
    const suave = (u: number) => 1 - (1 - u) ** 3;
    const conRebote = (u: number) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    this.encolar({
      texto: `¡${nombre.replace(/ \(robot\)$/, '')} se transforma!`,
      sonido: 'transformar',
      // Algo más despacio que al principio (autor, 2026-11-30: «¿puedes ralentizarla un poco?»).
      duracion: 2.3,
      saltable: false,
      empezar: () => {
        const l = this.luchadores[p];
        if (!l) return;
        piezasVieja = trocear(vieja);
        piezasNueva = trocear(nueva);
        vieja.add(piezasVieja.grupo, piezasNueva.grupo);
        piezasVieja.grupo.visible = false;
        piezasNueva.grupo.visible = false;
        this.chispas(p, 0xffe39a);
      },
      animar: (t) => {
        const l = this.luchadores[p];
        if (!l || !piezasVieja || !piezasNueva || hecho) return;
        const modelo = vieja.children.filter((o) => o !== piezasVieja!.grupo && o !== piezasNueva!.grupo);
        if (t < 0.12) {
          // Tiembla, como cogiendo carrerilla.
          l.extra.set(Math.sin(t * 160) * 0.03, 0, 0);
          return;
        }
        l.extra.set(0, 0, 0);
        for (const o of modelo) o.visible = false;
        if (t < 0.5) {
          piezasVieja.grupo.visible = true;
          piezasNueva.grupo.visible = false;
          separar(piezasVieja.piezas, suave((t - 0.12) / 0.38), lejos());
          piezasVieja.grupo.scale.setScalar(1);
        } else if (t < 0.6) {
          // El cruce: las viejas se encogen fuera y las nuevas crecen fuera.
          const u = (t - 0.5) / 0.1;
          // Un destello suave en el cruce.
          this.velo.style.cssText = `opacity:${(0.28 * (1 - Math.abs(u - 0.5) * 2)).toFixed(3)};background:#fffbe8`;
          piezasVieja.grupo.scale.setScalar(1 - u);
          piezasNueva.grupo.visible = true;
          separar(piezasNueva.piezas, 1, lejos());
          piezasNueva.grupo.scale.setScalar(u);
        } else if (t < 0.95) {
          this.velo.style.cssText = 'opacity:0';
          piezasVieja.grupo.visible = false;
          piezasNueva.grupo.scale.setScalar(1);
          separar(piezasNueva.piezas, Math.max(0, 1 - conRebote((t - 0.6) / 0.35)), lejos());
        } else {
          // Montada: la figura de la otra forma ocupa su sitio (y la vieja queda para volver).
          hecho = true;
          for (const o of modelo) o.visible = true;
          piezasVieja.grupo.removeFromParent();
          piezasNueva.grupo.removeFromParent();
          soltarPiezas(piezasVieja.piezas);
          soltarPiezas(piezasNueva.piezas);
          this.figuras.set(uid, nueva);
          this.figurasAlternas.set(uid, vieja);
          const altoViejo = this.altos.get(uid);
          this.altos.set(uid, this.altosAlternos.get(uid) ?? altoViejo ?? 1);
          if (altoViejo !== undefined) this.altosAlternos.set(uid, altoViejo);
          this.ponerLuchador(p, uid);
          const n = this.luchadores[p]!;
          n.visible = true;
          n.escala = 1;
          this.chispas(p, 0xbfe6ff, 1);
          this.ctx.eventos.emit('sonido:tocar', { nombre: 'metal' });
          this.pintarFicha(p, true);
        }
      },
    });
  }

  private animarLuchadores(): void {
    for (const [p, l] of this.luchadores.entries()) {
      if (!l) continue;
      const s = this.sitio(p);
      const respira = 1 + Math.sin(this.reloj * 2.4 + p * 1.7) * 0.025;
      l.raiz.visible = l.visible && l.escala > 0.01;
      l.raiz.position.set(s.x + l.ajuste.x + l.extra.x, s.y + l.extra.y, s.z + l.ajuste.z + l.extra.z);
      l.raiz.rotation.y = l.giro;
      const k = l.escala * this.escalaSitio(p);
      const ancho = k / Math.sqrt(1 + l.estira);
      l.raiz.scale.set(ancho, k * respira * (1 + l.estira), ancho);
    }
    // Las sombras, mientras se ve la criatura (en la evolución, no).
    const conSombra = !this.escenaEvolucion;
    this.sombras.forEach((sombra, p) => {
      const l = this.luchadores[p];
      sombra.visible = conSombra && !!l && l.raiz.visible;
      if (!sombra.visible || !l) return;
      const s = this.sitio(p);
      sombra.position.set(s.x + l.ajuste.x + l.extra.x, 0.012, s.z + l.ajuste.z + l.extra.z);
      sombra.scale.setScalar(Math.max(0.01, l.alto * 0.6 * l.escala));
    });
  }

  /** Chispas del color del ataque sobre una criatura; `sube` 1 o -1 para las de subir o bajar. */
  private chispas(p: number, color: number, sube = 0, desde?: Vector3): void {
    const centro = desde ?? this.sitio(p).clone().setY((this.luchadores[p]?.alto ?? TAMANO[(p >> 1) as 0 | 1]) * 0.5);
    this.efectos.estallar(centro, color, sube);
  }

  private animarParticulas(dt: number): void {
    this.efectos.pintar(dt);
  }

  redimensionar(): void {
    if (this.arena.visible) this.ajustarFondo();
  }

  dispose(): void {
    this.raiz.remove();
    this.arena.removeFromParent();
    this.efectos.dispose();
    this.senal.dispose();
    for (const m of this.materiales) m.dispose();
    this.fondoProvisional.dispose();
    for (const t of this.salas.values()) t.dispose();
    for (const t of this.fondos.values()) t.dispose();
  }
}

/** El color del cubo que se lanza, por su objeto: «cubo-verde» es el verde; si no hay, el blanco. */
function nivelCubo(objeto: string): number {
  return Math.max(0, CUBOS.findIndex((c) => `cubo-${c.nombre.toLowerCase()}` === objeto));
}

/** Sale con un pequeño rebote, como al lanzarla. */
function rebote(t: number): number {
  const s = 1.70158 * 1.4;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

/** Fondo provisional por código, hasta que llegue el pintado: cielo de tarde, volcanes, mar y jable. */
function fondoProvisional(): Texture {
  const lienzo = document.createElement('canvas');
  lienzo.width = 1024;
  lienzo.height = 576;
  const g = lienzo.getContext('2d')!;
  const cielo = g.createLinearGradient(0, 0, 0, 300);
  cielo.addColorStop(0, '#f6c79a');
  cielo.addColorStop(1, '#fbe3c4');
  g.fillStyle = cielo;
  g.fillRect(0, 0, 1024, 300);
  g.fillStyle = '#c9794b';
  for (const [x, w, h] of [[120, 300, 120], [330, 220, 80], [760, 280, 95]]) {
    g.beginPath();
    g.moveTo(x - w / 2, 230);
    g.lineTo(x - w * 0.12, 230 - h);
    g.lineTo(x + w * 0.12, 230 - h);
    g.lineTo(x + w / 2, 230);
    g.fill();
  }
  g.fillStyle = '#7fcfc4';
  g.fillRect(0, 222, 1024, 34);
  const suelo = g.createLinearGradient(0, 250, 0, 576);
  suelo.addColorStop(0, '#e8d3a6');
  suelo.addColorStop(1, '#f1dfb8');
  g.fillStyle = suelo;
  g.fillRect(0, 250, 1024, 326);
  const t = new CanvasTexture(lienzo);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Mezcla dos colores (0xRRGGBB) y los devuelve en CSS: `t` = 0, el primero; 1, el segundo. */
function mezclaCss(a: number, b: number, t: number): string {
  const c = (d: number) => Math.round(((a >> d) & 255) * (1 - t) + ((b >> d) & 255) * t);
  return `rgb(${c(16)}, ${c(8)}, ${c(0)})`;
}

/**
 * Una sala de gimnasio pintada por código, con el color de su tipo: pared con pilastras y dos
 * estandartes arriba (el tercio del horizonte) y, abajo, el suelo de tablas casi liso con el círculo
 * del combate, donde van las criaturas. Como los fondos pintados: 16:9 y sin nada en el centro.
 */
function fondoDeSala(color: number): Texture {
  const W = 1024;
  const H = 576;
  const SUELO = 300;
  const lienzo = document.createElement('canvas');
  lienzo.width = W;
  lienzo.height = H;
  const g = lienzo.getContext('2d')!;
  const crema = 0xf3e6d0;
  // La pared, del crema al tono del tipo, más oscura abajo.
  const pared = g.createLinearGradient(0, 0, 0, SUELO);
  pared.addColorStop(0, mezclaCss(crema, color, 0.18));
  pared.addColorStop(1, mezclaCss(crema, color, 0.34));
  g.fillStyle = pared;
  g.fillRect(0, 0, W, SUELO);
  // Pilastras.
  for (let x = 40; x < W; x += 188) {
    g.fillStyle = mezclaCss(crema, 0xffffff, 0.45);
    g.fillRect(x, 0, 34, SUELO);
    g.fillStyle = 'rgba(60, 40, 30, 0.12)';
    g.fillRect(x + 34, 0, 8, SUELO);
  }
  // Dos estandartes del color del tipo, con un círculo claro.
  for (const cx of [300, 724]) {
    g.fillStyle = mezclaCss(color, 0x000000, 0.12);
    g.beginPath();
    g.moveTo(cx - 52, 24);
    g.lineTo(cx + 52, 24);
    g.lineTo(cx + 52, 196);
    g.lineTo(cx, 226);
    g.lineTo(cx - 52, 196);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255, 248, 235, 0.85)';
    g.beginPath();
    g.arc(cx, 112, 30, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = mezclaCss(color, 0x000000, 0.12);
    g.beginPath();
    g.arc(cx, 112, 16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(70, 45, 30, 0.55)';
    g.fillRect(cx - 62, 18, 124, 8);
  }
  // El zócalo.
  g.fillStyle = mezclaCss(color, 0x2a1d18, 0.6);
  g.fillRect(0, SUELO - 16, W, 16);
  // El suelo de tablas, hacia un punto de fuga en el centro.
  const suelo = g.createLinearGradient(0, SUELO, 0, H);
  suelo.addColorStop(0, '#cfae80');
  suelo.addColorStop(1, '#e6cda2');
  g.fillStyle = suelo;
  g.fillRect(0, SUELO, W, H - SUELO);
  g.strokeStyle = 'rgba(110, 75, 45, 0.16)';
  g.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    g.beginPath();
    g.moveTo(W / 2 + i * 40, SUELO);
    g.lineTo(W / 2 + i * 150, H);
    g.stroke();
  }
  // El círculo del combate, pintado en el suelo.
  g.strokeStyle = mezclaCss(color, 0xffffff, 0.15);
  g.globalAlpha = 0.55;
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(W / 2, 455, 400, 78, 0, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;
  const t = new CanvasTexture(lienzo);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * Los tres fantasmas del autor (public/modelos/fantasmas, de Meshy; 2026-11-29) para la evolución
 * Espectral: sin luz propia y algo transparentes, dan vueltas alrededor de la criatura a distintas
 * alturas y velocidades, flotan, miran hacia donde van y se desvanecen y vuelven. Al pasar por
 * delante de la criatura casi desaparecen, para no taparla. `nuevos` recoge lo que hay que soltar.
 */
async function fantasmas(nuevos: { dispose(): void }[]): Promise<{ grupo: Group; animar: (t: number) => void }> {
  const grupo = new Group();
  // Radio, altura, velocidad (rad/s; negativa, al revés), tamaño y fase de cada uno.
  const rondas: [number, number, number, number, number][] = [
    [2.3, 1.25, 0.32, 1.35, 0],
    [1.8, 0.95, -0.42, 1.1, 2.1],
    [2.7, 0.7, 0.24, 0.85, 4.2],
  ];
  const figuras = await Promise.all(
    rondas.map(async ([, , , tamano], i) => {
      const gltf = await cargarModelo(rutaModelo(`fantasmas/fantasma-${i + 1}.glb`));
      const copia = gltf.scene.clone(true);
      const materiales: MeshBasicNodeMaterial[] = [];
      copia.traverse((o: Object3D) => {
        const malla = o as Mesh;
        if (!malla.isMesh) return;
        const viejo = (Array.isArray(malla.material) ? malla.material[0] : malla.material) as Material & { map?: Texture | null };
        const m = new MeshBasicNodeMaterial({ map: viejo.map ?? null, transparent: true, opacity: 0, depthWrite: false });
        m.toneMapped = false;
        materiales.push(m);
        nuevos.push(m);
        malla.material = m;
      });
      const caja = new Box3().setFromObject(copia);
      const alto = caja.getSize(new Vector3()).y || 1;
      copia.scale.setScalar(tamano / alto);
      copia.position.y = -caja.getCenter(new Vector3()).y * (tamano / alto);
      const raiz = new Group();
      raiz.add(copia);
      grupo.add(raiz);
      return { raiz, materiales };
    }),
  );
  // `reloj` es el del combate: se cuenta desde que aparecen.
  let inicio: number | null = null;
  const animar = (reloj: number) => {
    inicio ??= reloj;
    const t = reloj - inicio;
    figuras.forEach(({ raiz, materiales }, i) => {
      const [radio, altura, vel, , fase] = rondas[i]!;
      const a = fase + t * vel;
      const x = Math.cos(a) * radio;
      const z = Math.sin(a) * radio * 0.75;
      raiz.position.set(x, altura + Math.sin(t * 1.3 + fase) * 0.12, z);
      // Mira hacia donde va (los de Meshy miran a +z), con un leve balanceo.
      raiz.rotation.set(0, Math.atan2(-Math.sin(a) * vel, Math.cos(a) * vel * 0.75), Math.sin(t * 0.9 + fase) * 0.12);
      // Aparece poco a poco, late despacio y, al pasar por delante de la criatura, se va borrando
      // (sin saltos: de golpe, parpadeaba).
      const cerca = Math.min(1, Math.max(0, (1.4 - Math.abs(x)) / 0.6)) * Math.min(1, Math.max(0, (z - 0.05) / 0.4));
      const delante = 1 - 0.78 * cerca;
      const opacidad = Math.min(1, t / 1.5) * (0.45 + 0.3 * Math.sin(t * 0.7 + fase * 1.7)) * delante;
      for (const m of materiales) m.opacity = opacidad;
    });
  };
  return { grupo, animar };
}

/** Los colores de una brillante (core/brillo.ts), o null. Los mismos para toda su línea evolutiva. */
function tono(c: Criatura): Brillo | null {
  return c.brillante ? brilloDe(c.especie) : null;
}
