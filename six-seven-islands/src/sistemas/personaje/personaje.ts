// Subsistema «personaje»: el jugador y los personajes de la isla y de sus interiores. El jugador y
// algunos personajes son personas de Meshy (`arte/personas.ts`); el resto, personajes de KayKit
// (CC0) sin armas. Todos animados (parado y andando) o, si su modelo no trae esqueleto, respirando. Dibuja al jugador donde dice
// «partida», interpolado entre pasos fijos. Si algo lo tapa (según las alturas de «mundo»), se ve
// su silueta. Quien habla con el jugador se gira hacia él. Los entrenadores enseñan su línea de
// visión en el suelo (ARTE.md, «Peligros»). Las estatuas las dibuja «salas». El generador de
// personajes llega en F12.

import {
  AnimationMixer,
  AnimationUtils,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Line,
  LineBasicNodeMaterial,
  CanvasTexture,
  SRGBColorSpace,
  Sprite,
  SpriteNodeMaterial,
  GreaterDepth,
  Group,
  InstancedMesh,
  LatheGeometry,
  LoopRepeat,
  Matrix4,
  Mesh,
  MeshBasicNodeMaterial,
  PlaneGeometry,
  RingGeometry,
  Vector2,
  Vector3,
  type AnimationAction,
  type Material,
  type Object3D,
  type Texture,
} from 'three/webgpu';
import { clone as clonarConEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { PASOS_POR_CASILLA, posicionVisual } from '../../core/explorar';
import { Suavizado } from './suavizado';
import { DE_ENCUENTROS, clave, deClave, enIsla, presente, vision, type CasillaMundo, type Direccion, type Mundo as MundoLogico, type Personaje as DefPersonaje } from '../../core/mundo';
import { TIPOS } from '../../data/tipos';
import { colorUniforme, inicialesDeAmigos, puebloQueTePersigue, type TipoInicial } from '../../data/pueblos';
import { TIPOS_GUARDIAN } from '../../data/liga';
import { AMIGOS } from '../../data/textos-isla1';
import { COLORES } from '../../arte/paleta';
import { NIVEL_MAR, alturaSuelo, mezclaBisel } from '../../arte/escala';
import { biselado } from '../mundo/terreno';
import { aMaterialDelJuego, cargarModelo, rutaModelo } from '../../arte/modelos';
import { figuraCriatura, materialColor } from '../../arte/criaturas3d';
import { MODELO_DE } from '../../data/combate-prueba';
import { figuraEstela, figuraPermafrost, type Estela, type Permafrost } from '../../arte/estelas';
import { glifoEncendido } from '../../core/glifos';
import { acercar } from '../../core/presencia';

import { PERSONAS, PERSONA_JUGADOR, personaDe, type DefPersona, type NombrePersona } from '../../arte/personas';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import type { Mundo } from '../mundo/mundo';

/** Lo que dura encendido un glifo tocado fuera de orden antes de apagarse (segundos). */
const DESTELLO_GLIFO = 0.9;
const GIRO: Record<Direccion, number> = { s: 0, e: Math.PI / 2, n: Math.PI, o: -Math.PI / 2 };
/** Lo que mide una leyenda en el mapa: casi el doble que una persona, para que imponga. */
const ALTO_LEYENDA = 2.6;
/** Alto de las figuritas en el mundo (la casilla mide 1). */
const ALTO = 1.25;
/** Lo que sube la línea de vista hacia la cámara por cada casilla hacia el sur (cámara a 50°). */
const PENDIENTE = Math.tan((50 * Math.PI) / 180);
/** Altura del pecho del jugador: si algo la tapa, se enseña la silueta. */
const PECHO = 0.7;
const OPACIDAD_SILUETA = 0.7;
/**
 * Lo que se hunde quien está en el agua de buceo (`i`, Radazul): el agua le llega al pecho. Antes se
 * andaba por encima del agua y nada decía que se buceaba (probador, 2026-12-02).
 */
const HUNDIDO_BUCEO = 0.72;
/** La superficie del agua de buceo queda esto por debajo del suelo de su casilla (terreno.ts). */
const BAJA_AGUA = 0.18;
/** Dónde apoya los pies quien está en una casilla: en el agua de buceo, hundido. */
const pies = (cm: CasillaMundo | undefined): number => alturaSuelo(cm?.h ?? 0) - (cm?.c === 'i' ? HUNDIDO_BUCEO : 0);

interface Figura {
  raiz: Group;
  mezclador: AnimationMixer;
  acciones: Map<string, AnimationAction>;
  actual: string;
  /** Los nombres de sus clips de andar y de parado. */
  andar: string;
  parado: string;
  /** Sin esqueleto: respira (sube y baja un poco), para no parecer una estatua. */
  respira?: { malla: Object3D; escala: number; fase: number };
}

/** Velocidad del jugador, en casillas por segundo (paso fijo de 60 por segundo). */
const VELOCIDAD = 60 / PASOS_POR_CASILLA;

/** Tinte de la piel quemada por el sol (el guiri de Famara). */
const QUEMADO = [1, 0.66, 0.58] as const;
/** La silueta negra del jefe, antes de descubrirse (HISTORIA.md). */
const SILUETA = [0.05, 0.05, 0.07] as const;

const rgb = (hex: number): [number, number, number] => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];

/** Los líderes de gimnasio: `lider-gimnasio` (Lanzarote) y `lider-<tipo>` en las demás islas. */
const esLider = (p: DefPersonaje): boolean => p.id.startsWith('lider-');
/** El color de la ropa de cada vecino según su oficio; sin oficio conocido, uno de varios, fijo por id. */
const OFICIOS: readonly [RegExp, number][] = [
  // La romería de Tegueste: las magas, de falda roja; los magos, de chaleco oscuro.
  [/^(maga|romera|bailadora)-tegueste/, 0xa8323a],
  [/-tegueste$/, 0x5a4636],
  [/^madre/, 0x9b6fb5],
  [/camarer/, 0x8e3b46],
  [/tender/, 0xc0583c],
  [/enfermer/, 0xe39ab0],
  [/doctora/, 0xeeeae2],
  [/^anciano|anciana/, 0x8f8a80],
  [/pescador|marinero|farer|redera/, 0x2e5d8c],
  [/surfista/, 0x2aa3b8],
  [/agricultor|cabrer|pastor/, 0x8a6a3e],
  [/palmero|platanero/, 0x6b8f3e],
  [/salinero/, 0xe8e4da],
  [/arqueolog/, 0xb59a62],
  [/vigilante|guarda|guardiana/, 0x4f5d75],
  [/guia/, 0xd08a2c],
  [/escultor/, 0x6f6a8f],
  [/nin[oa]/, 0xe0b23a],
];
const VARIOS = [0xc9a227, 0x5b8c5a, 0xb86b4b, 0x6b7fb8, 0x9a5b8c, 0x4f8f8f];
export function colorDeOficio(id: string): number {
  const oficio = OFICIOS.find(([re]) => re.test(id));
  if (oficio) return oficio[1];
  return VARIOS[hashId(id) % VARIOS.length]!;
}

/** Los jefes de los soldados de la rama (`comandante-nublo`). */
const esComandante = (p: DefPersonaje): boolean => p.id.startsWith('comandante-');

/** Qué modelo de KayKit hace de cada personaje, hasta que lleguen las personas de Meshy. */
/**
 * Los vecinos de Tegueste vestidos de magos para la romería: con la figura del sabio, sin sombrero
 * y de su color. Con la capucha o el gorro de los demás parecían caballeros con casco (probador,
 * 2026-12-02). La niña, no: sigue de niña.
 */
const MAGOS = /^(mago|maga|romera|tocador|vecino|boyero|bailador|bailadora)-tegueste$/;
/** Los que bailan la isa en la plaza de Tegueste: en vez de estar quietos, celebran (probador, 2026-12-02). */
const BAILAN = /^bailadora?-tegueste$/;

/** Un número fijo por id, para variar sin azar. */
const hashId = (id: string): number => {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
};

function modeloDe(p: DefPersonaje): string {
  if (p.postura === 'tumbado') return p.quemado ? 'Barbarian' : 'Rogue';
  if (MAGOS.test(p.id)) return 'Mage';
  if (p.id === 'anciano' || p.id === 'doctora') return 'Mage';
  // Las líderes, con la figura de maga y más grandes (abajo): antes llevaban la misma que sus
  // aprendices o que el vigilante y no se distinguían (probador, 2026-11-13).
  // La de Lucha, con la figura del luchador (los dos líderes del terrero eran iguales; probador,
  // 2026-11-23); todas, además, teñidas del color de su tipo (abajo).
  if (esLider(p)) return p.id === 'lider-lucha' ? 'Barbarian' : 'Mage';
  // Los guardianes de la Liga, como los líderes: ellas de maga y ellos de luchador, del color de su tipo.
  if (TIPOS_GUARDIAN[p.id]) return p.id.startsWith('guardiana-') ? 'Mage' : 'Barbarian';
  // La silueta del jefe tiene la figura de Chano, en negro: una pista sutil (HISTORIA.md).
  if (p.silueta) return 'Barbarian';
  // El viejo que te vigila: capucha, con ropa del color de tu pueblo (no se confunde con el farero).
  if (p.id.startsWith('viejo-')) return 'Rogue_Hooded';
  // Tu amigo, el mismo en el bar y en el muelle: así se reconoce. El segundo, igual pero teñido del
  // color de su inicial (antes cambiaba de figura y se confundía con el vigilante; probador, 2026-11-23).
  if (AMIGOS.has(p.id) || p.uniforme === 'amigo2') return 'Rogue';
  // Los soldados de uniforme, con la armadura gris: se tiñe bien del color de su pueblo (con la capa
  // verde de otras figuras, el tinte salía verdoso).
  if (p.uniforme === 'perseguidor' || p.uniforme === 'rama-amigo2') return 'Knight';
  // Chano, con ropa de tu color: la figura del bárbaro barbudo, mayor y campechano.
  if (p.uniforme === 'tuyo') return 'Barbarian';
  if (p.entrenador) return p.entrenador.obligatorio ? 'Knight' : 'Barbarian';
  return 'Rogue_Hooded';
}

/** Otro jugador en línea, tal como se dibuja. */
interface Otro {
  persona: NombrePersona;
  nombre: string;
  figura: Figura | null;
  etiqueta: Sprite | null;
  /** Dónde se dibuja ahora y adónde va (casillas del mundo, con decimales mientras anda). */
  actual: { x: number; y: number } | null;
  objetivo: { x: number; y: number };
  mira: Direccion;
  giro: number;
}

export class Personaje implements Subsistema {
  static readonly id = 'personaje';
  static readonly deps: readonly string[] = ['render', 'partida', 'mundo'];

  /** Posición del jugador en el mundo, para la cámara. */
  readonly posicion = new Vector3();
  private partida!: Partida;
  private mundo!: Mundo;
  private silueta!: MeshBasicNodeMaterial;
  private mallasSilueta: Mesh[] = [];
  private opacidad = 0;
  private jugador!: Figura;

  /** Dónde está el jugador ahora, ya dibujado (lo usa la oscuridad para su círculo de luz). */
  posicionJugador(): Vector3 {
    return this.jugador.raiz.position;
  }
  private figuras: Figura[] = [];
  /** Los personajes por id, con hacia dónde miran normalmente, para girarlos al hablar. */
  private porId = new Map<string, { figura: Figura; giro: number; tumbado?: boolean }>();
  /**
   * Los demás jugadores en línea (sistemas/red, ONLINE.md O2), por su id: solo los de tu mismo sitio.
   * Andan hacia la casilla que anuncian, con su nombre encima; no chocan con nada.
   */
  private otros = new Map<string, Otro>();
  private escena!: Object3D;
  /** Todos los personajes con figura, por id: para saber si su vista se dibuja. */
  private defs = new Map<string, DefPersonaje>();
  /** Las leyendas, por id, con la altura de su suelo (para las escenas). */
  private leyendas = new Map<string, { raiz: Object3D; suelo: number }>();
  /** Las que están apareciendo en una escena. */
  private apariciones = new Map<Object3D, { como: 'surgir' | 'crecer' | 'bajar'; t: number; segundos: number; y: number }>();
  /** Las estelas de los glifos (core/glifos.ts), con cómo están: 0 apagada, 1 encendida, 2 ardiendo. */
  private estelas: { p: DefPersonaje; e: Estela; estado: number }[] = [];
  /** Los puzles de glifos que arden en su escena (los haces más fuertes, hasta que acaba). */
  private ardiendo = new Set<string>();
  /** El glifo tocado fuera de orden se enciende un momento (segundos que le quedan) antes de apagarse. */
  private destellos = new Map<string, number>();
  /** El permafrost de cada sala, por id, y los que se están fundiendo (segundos que llevan y que duran). */
  private permafrosts = new Map<string, Permafrost>();
  private fusiones = new Map<string, { t: number; segundos: number }>();
  /** Los que solo están con ciertas condiciones (soldados, siluetas): se enseñan o se esconden. */
  private condicionados: { p: DefPersonaje; raiz: Object3D }[] = [];
  /** Los de uniforme, por hacer hasta saber de qué color va (el del pueblo que te persigue). */
  private uniformados: { p: DefPersonaje; mapa: MundoLogico; zona: string; hecho?: boolean }[] = [];
  /**
   * Dónde está cada figura: '' en la isla o el id de su sala. Solo se ven las del sitio en que estás: las
   * salas van en fila, a 24 casillas, y las figuras de las vecinas se dibujaban detrás de las paredes
   * (unos 300 000 triángulos de más dentro de la Liga; medido con `triangulosPorGrupo`, 2026-12-14).
   */
  private lugarDe = new Map<Object3D, string>();
  private condicionadas = new Set<Object3D>();
  /** El sitio de una zona: '' si es de la isla, o el id de la sala. */
  private lugar(zona: string): string {
    return this.partida.interiores.has(zona) ? zona : '';
  }
  private giro = 0;
  /** Segundos que lleva el jugador sin moverse: entre casilla y casilla hay un instante parado. */
  private quieto = 0;
  /** Dónde quedó el jugador en los dos últimos pasos fijos, para dibujarlo entre ellos (suavizado.ts). */
  private readonly suave = new Suavizado();
  private geometrias: BufferGeometry[] = [];
  private materiales: Material[] = [];
  private objetos: Object3D[] = [];
  private quitar: (() => void)[] = [];
  private reloj = 0;
  /** Las ondas del agua de buceo alrededor del jugador, y su reloj. */
  private ondas: Mesh[] = [];
  private tOndas = 0;
  private personaJugador: NombrePersona = PERSONA_JUGADOR;
  /** La exclamación sobre el entrenador que acaba de ver al jugador (F16). */
  private exclamacion!: Sprite;
  /** Las casillas que ve cada entrenador, en una sola malla: qué instancias son de quién. */
  private visiones: { malla: InstancedMesh; matrices: Matrix4[]; deQuien: Map<string, number[]> } | null = null;
  /** Los vencidos ya aplicados a la malla de visiones (los vencidos no ven: sus casillas se ocultan). */
  private firmaVencidos: string | null = null;
  private tExclamacion = -1;
  /** Los entrenadores que andan hacia ti o vuelven a su sitio: los puntos, por dónde van y cómo acaban mirando. */
  private caminatas = new Map<string, { puntos: Vector3[]; t: number; giroFinal?: number }>();
  /** El camino de ida de cada entrenador que se te acercó, para deshacerlo tras el combate. */
  private idas = new Map<string, Vector3[]>();
  /** El corcho de la caña (core/pesca.ts): flota delante del jugador mientras pesca; al picar, se hunde. */
  private corcho!: Group;
  private tCorcho = -1;
  private picaCorcho = false;
  /** La caña en la mano (sigue al jugador) y el sedal, de la punta al corcho. */
  private cana!: Group;
  private sedal!: Line;
  private readonly puntaCana = new Vector3(0.22, 1.95, 0.95);

  async init(ctx: Ctx): Promise<void> {
    this.partida = ctx.get<Partida>('partida');
    this.mundo = ctx.get<Mundo>('mundo');
    this.escena = ctx.escena;
    const m = this.partida.mundo;
    const modelos = new Map<string, GLTF>();
    const cargar = async (nombre: string) => {
      if (!modelos.has(nombre)) modelos.set(nombre, await cargarModelo(rutaModelo(`kaykit/${nombre}.glb`)));
      return modelos.get(nombre)!;
    };

    // Jugador, con su silueta: solo se dibuja la parte que algo tapa (prueba de profundidad al
    // revés). Como también se pintaría sobre el propio jugador, solo se enciende cuando algo lo
    // tapa. Es coral: la clara (espuma) desaparecía contra las casas blancas de Lanzarote, y el
    // coral se ve sobre la cal, las copas, el picón negro y el tejado azul del museo.
    const persona = (this.partida.persona in PERSONAS ? this.partida.persona : PERSONA_JUGADOR) as NombrePersona;
    this.jugador = await this.figuraPersona(persona);
    this.personaJugador = persona;
    const silueta = new MeshBasicNodeMaterial({ color: COLORES.acentoCoral, transparent: true, opacity: 0, depthWrite: false });
    silueta.depthFunc = GreaterDepth;
    this.silueta = silueta;
    // Una sola pieza, de revolución y con forma de persona, que envuelve la figura entera: donde algo
    // de ella asoma o hay una cara por dentro, la silueta queda detrás y se pinta encima. Eran una
    // cápsula y una esfera con las medidas de los muñecos KayKit, y con las personas de Meshy (ALTO)
    // la cápsula quedaba dentro de la cabeza: cara y pies coral aunque se vieran enteras (probador,
    // 2026-12-09). Medida en el juego, la figura ocupa 0,22 a los lados y 0,2 por delante.
    const perfil = [
      [0, 0], [0.3, 0.02], [0.34, 0.14], [0.34, 0.86], [0.29, 0.98], [0.23, 1.04],
      [0.25, 1.13], [0.25, 1.22], [0.2, 1.32], [0.1, 1.37], [0, 1.38],
    ].map(([r, y]) => new Vector2(r, (y * ALTO) / 1.25));
    const cuerpo = new LatheGeometry(perfil, 16);
    this.geometrias.push(cuerpo);
    this.materiales.push(silueta);
    const malla = new Mesh(cuerpo, silueta);
    malla.renderOrder = 10;
    malla.visible = false;
    this.jugador.raiz.add(malla);
    this.mallasSilueta.push(malla);
    ctx.escena.add(this.jugador.raiz);
    this.objetos.push(this.jugador.raiz);
    const anillo = new RingGeometry(0.34, 0.42, 28).rotateX(-Math.PI / 2);
    this.geometrias.push(anillo);
    for (let i = 0; i < 2; i++) {
      const mat = new MeshBasicNodeMaterial({ color: '#F7F4EC', transparent: true, opacity: 0, depthWrite: false });
      this.materiales.push(mat);
      const onda = new Mesh(anillo, mat);
      onda.visible = false;
      ctx.escena.add(onda);
      this.objetos.push(onda);
      this.ondas.push(onda);
    }

    // Personajes de la isla y de los interiores, y lo que ven los entrenadores.
    const visiones: Matrix4[] = [];
    const deQuien = new Map<string, number[]>();
    for (const mapa of [m, ...this.partida.interiores.values()]) {
      for (const z of mapa.zonas.values()) {
        for (const p of z.personajes) {
          if (p.id.startsWith('estatua-')) continue;
          // Las leyendas (TEIDE-Y-LIGA.md), con el modelo de su especie, grandes y quietas. Se cargan
          // aparte, sin esperar: solo hay unas pocas y no hacen falta para empezar.
          if (p.leyenda) {
            const modelo = MODELO_DE[p.leyenda.especie];
            const k = enIsla(mapa, z.id, p.x, p.y);
            const [x, y] = deClave(k);
            const suelo = pies(mapa.casillas.get(k));
            if (modelo)
              void figuraCriatura(modelo, 'color', ALTO_LEYENDA).then((f) => {
                f.position.set(x, suelo, y);
                f.rotation.y = GIRO[p.mira];
                this.leyendas.set(p.id, { raiz: f, suelo });
                ctx.escena.add(f);
                this.objetos.push(f);
                this.condicionados.push({ p, raiz: f });
                this.lugarDe.set(f, this.lugar(z.id));
                f.visible = presente(p, this.partida.estado.condiciones);
              });
            continue;
          }
          // Las estelas de los glifos y el permafrost (arte/estelas.ts): piedra y hielo, no personas.
          if (p.estela || p.permafrost) {
            const k = enIsla(mapa, z.id, p.x, p.y);
            const [x, y] = deClave(k);
            let raiz: Object3D;
            if (p.estela) {
              const e = figuraEstela(p.estela.glifo);
              this.estelas.push({ p, e, estado: 0 });
              raiz = e.raiz;
            } else {
              const f = figuraPermafrost();
              this.permafrosts.set(p.id, f);
              raiz = f.raiz;
            }
            raiz.position.set(x, pies(mapa.casillas.get(k)), y);
            raiz.rotation.y = GIRO[p.mira];
            ctx.escena.add(raiz);
            this.objetos.push(raiz);
            this.condicionados.push({ p, raiz });
            this.lugarDe.set(raiz, this.lugar(z.id));
            continue;
          }
          // Los de uniforme se hacen al saber qué pueblo te persigue (al elegir inicial).
          if (p.uniforme) {
            this.uniformados.push({ p, mapa, zona: z.id });
            continue;
          }
          // Las siluetas y los quemados, con la figura teñida de siempre: la persona va con su color.
          const persona = p.silueta || p.quemado ? undefined : personaDe(p.id);
          const nombre = modeloDe(p);
          const tipoGuardian = TIPOS_GUARDIAN[p.id]?.[0];
          const tipoLider = esLider(p) ? TIPOS.find((t) => `lider-${t.id}` === p.id) : tipoGuardian ? TIPOS.find((t) => t.id === tipoGuardian) : undefined;
          // Los vecinos, del color de su oficio (eran todos la misma figura de capucha verde: la
          // madre, el camarero y el tendero parecían la misma persona; probador, 2026-11-24).
          const vecino = !persona && !p.entrenador && nombre === 'Rogue_Hooded' && !p.id.startsWith('viejo-');
          const sabio = nombre === 'Mage' && !tipoLider;
          // Los entrenadores que no cierran el paso, con la ropa del color de su oficio y la mitad sin
          // gorro: eran todos la misma figura (en La Matanza, cuatro iguales; probador, 2026-12-02).
          const retador = !persona && !!p.entrenador && !p.entrenador.obligatorio && nombre === 'Barbarian' && !p.silueta && !p.quemado && !tipoLider;
          const tinte = p.silueta ? SILUETA : p.quemado ? QUEMADO : tipoLider ? rgb(tipoLider.color) : vecino || sabio || retador ? rgb(colorDeOficio(p.id)) : undefined;
          // La silueta, negra del todo (mezcla completa); multiplicando, quedaba verde oscuro. Los
          // líderes, con la ropa del color de su tipo y la cara sin teñir, como los uniformes. La
          // doctora y el anciano, sin el sombrero de mago: de cerca solo se les veía el sombrero.
          const op = p.silueta ? { mezcla: 1 } : tipoLider ? { cabezaSinTinte: true, mezcla: 0.55 } : vecino ? { soloVerde: true } : sabio ? { cabezaSinTinte: true, mezcla: 0.5, sinSombrero: true } : retador ? { cabezaSinTinte: true, mezcla: 0.45, sinSombrero: hashId(p.id) % 2 === 1 } : {};
          const f = persona ? await this.figuraPersona(persona) : this.figura(await cargar(nombre), nombre, tinte, op);
          this.defs.set(p.id, p);
          if (p.con || p.sin) this.condicionados.push({ p, raiz: f.raiz });
          this.lugarDe.set(f.raiz, this.lugar(z.id));
          const k = enIsla(mapa, z.id, p.x, p.y);
          const [x, y] = deClave(k);
          f.raiz.position.set(x, pies(mapa.casillas.get(k)), y);
          if (esLider(p)) f.raiz.scale.setScalar(1.25);
          else if (tipoGuardian) f.raiz.scale.setScalar(1.15);
          const baile = BAILAN.test(p.id) ? f.acciones.get('Cheer') : undefined;
          if (baile) {
            f.parado = 'Cheer';
            this.animar(f, 'Cheer');
            // Cada uno a su compás: los dos a la vez parecían una máquina.
            baile.time = ((hashId(p.id) % 10) / 10) * baile.getClip().duration;
          }
          if (p.postura === 'tumbado') {
            // Boca arriba sobre su toalla, con la cabeza al norte y los pies en el borde sur de la
            // casilla. No se gira al hablar.
            const cuerpo = f.raiz.children[0];
            cuerpo.rotation.x = -Math.PI / 2;
            cuerpo.position.set(0, 0.1, 0.5);
            // Pegado al suelo, su sombra no se ve y costaría una llamada de dibujo por pieza.
            cuerpo.traverse((o) => (o.castShadow = false));
            this.porId.set(p.id, { figura: f, giro: 0, tumbado: true });
          } else {
            f.raiz.rotation.y = GIRO[p.mira];
            this.porId.set(p.id, { figura: f, giro: GIRO[p.mira] });
          }
          ctx.escena.add(f.raiz);
          this.objetos.push(f.raiz);
          // Solo los entrenadores marcan su vista en rojo; quien solo tiene escena, no.
          for (const v of p.entrenador ? vision(mapa, z.id, p) : []) {
            const [vx, vy] = deClave(v);
            deQuien.set(p.id, [...(deQuien.get(p.id) ?? []), visiones.length]);
            // Sobre la hierba alta y la arena de duna, algo más alta: si no, las matas la tapaban y
            // se veía marrón en vez de roja (probador, 2026-11-13).
            const cv = mapa.casillas.get(v)!;
            visiones.push(new Matrix4().makeTranslation(vx, alturaSuelo(cv.h) + (DE_ENCUENTROS.has(cv.c) ? 0.24 : 0.14), vy));
          }
        }
      }
    }
    // Al empezar una partida nueva con otra persona, se cambia la figura del jugador.
    this.quitar.push(
      ctx.eventos.on('jugador:elegido', ({ persona }) => {
        if (persona === this.personaJugador || !(persona in PERSONAS)) return;
        void this.cambiarJugador(persona as NombrePersona, ctx);
      }),
    );
    // La exclamación: un bocadillo blanco con un «!» coral, que salta sobre el entrenador.
    this.exclamacion = new Sprite(this.materialExclamacion());
    this.exclamacion.visible = false;
    this.exclamacion.renderOrder = 20;
    ctx.escena.add(this.exclamacion);
    this.objetos.push(this.exclamacion);
    this.quitar.push(
      ctx.eventos.on('glifos:destello', ({ puzle, glifo }) => this.destellos.set(glifoEncendido(puzle, glifo), DESTELLO_GLIFO)),
      ctx.eventos.on('entrenador:visto', ({ id }) => {
        const q = this.porId.get(id);
        if (!q) return;
        this.exclamacion.position.copy(q.figura.raiz.position).add(new Vector3(0, ALTO + 0.5, 0));
        this.tExclamacion = 0;
      }),
      // Tras la exclamación, anda hasta tu lado (a tu paso: lo que espera «partida»).
      ctx.eventos.on('entrenador:acercarse', ({ id, camino }) => {
        const q = this.porId.get(id);
        if (!q || q.tumbado) return;
        const m = this.partida.activo();
        const puntos = [q.figura.raiz.position.clone(), ...camino.map((k) => {
          const [x, y] = deClave(k);
          return new Vector3(x, pies(m.casillas.get(k)), y);
        })];
        this.idas.set(id, puntos);
        this.caminatas.set(id, { puntos, t: 0 });
      }),
      // Vencido, al acabar lo que dice después vuelve a su sitio. Si pierdes, apareces en el refugio y
      // él ya está en el suyo.
      ctx.eventos.on('dialogo:cerrar', () => {
        for (const [id, puntos] of this.idas) {
          if (!this.partida.vencidos.includes(id) || this.caminatas.has(id)) continue;
          this.idas.delete(id);
          this.caminatas.set(id, { puntos: [...puntos].reverse(), t: 0, giroFinal: this.porId.get(id)?.giro });
        }
      }),
      ctx.eventos.on('combate:fin', ({ resultado }) => {
        if (resultado === 'victoria') return;
        for (const [id, puntos] of this.idas) {
          const q = this.porId.get(id);
          if (!q) continue;
          q.figura.raiz.position.copy(puntos[0]!);
          q.figura.raiz.rotation.y = q.giro;
          this.animar(q.figura, q.figura.parado);
          this.caminatas.delete(id);
        }
        this.idas.clear();
      }),
    );
    // La pesca: el corcho cae en la casilla de agua de delante; al picar, «!» sobre el jugador.
    this.corcho = this.crearCorcho();
    this.cana = this.crearCana();
    const puntos = new BufferGeometry();
    puntos.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
    const hilo = new LineBasicNodeMaterial({ color: 0xf6f2e8 });
    this.geometrias.push(puntos);
    this.materiales.push(hilo);
    this.sedal = new Line(puntos, hilo);
    this.sedal.frustumCulled = false;
    this.sedal.visible = false;
    ctx.escena.add(this.corcho, this.cana, this.sedal);
    this.objetos.push(this.corcho, this.cana, this.sedal);
    const DELANTE: Record<Direccion, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
    this.quitar.push(
      ctx.eventos.on('pesca:lanzar', () => {
        const e = this.partida.estado;
        const [dx, dy] = DELANTE[e.mira];
        // Dos casillas más allá si también es agua: lejos del muro de la orilla, y se ve el sedal.
        const lejos = this.partida.activo().casillas.get(clave(e.x + 2 * dx, e.y + 2 * dy))?.c === '~' ? 2 : 1;
        this.corcho.position.set(e.x + lejos * dx, NIVEL_MAR, e.y + lejos * dy);
        this.corcho.visible = this.cana.visible = this.sedal.visible = true;
        this.tCorcho = 0;
        this.picaCorcho = false;
      }),
      ctx.eventos.on('pesca:pica', () => {
        this.picaCorcho = true;
        this.exclamacion.position.copy(this.posicion).add(new Vector3(0, ALTO + 0.5, 0));
        this.tExclamacion = 0;
      }),
      ctx.eventos.on('pesca:fin', () => {
        this.corcho.visible = this.cana.visible = this.sedal.visible = false;
        this.tCorcho = -1;
      }),
    );
    // Quien habla con el jugador se gira hacia él, y al acabar vuelve a mirar donde miraba.
    this.quitar.push(
      ctx.eventos.on('dialogo:abrir', ({ guionId }) => {
        const q = this.porId.get(guionId);
        if (!q || q.tumbado) return;
        const r = q.figura.raiz.position;
        q.figura.raiz.rotation.y = Math.atan2(this.posicion.x - r.x, this.posicion.z - r.z);
      }),
      ctx.eventos.on('dialogo:cerrar', ({ guionId }) => {
        const q = this.porId.get(guionId);
        if (q && !q.tumbado) q.figura.raiz.rotation.y = q.giro;
      }),
    );
    // La vista de los entrenadores en rojo solo se ve en el modo desarrollador (autor, 2026-11-19):
    // en una partida normal, que te vean es una sorpresa, como en el género.
    if (visiones.length && this.partida.desarrollador) {
      const plano = new PlaneGeometry(0.8, 0.8).rotateX(-Math.PI / 2);
      const mv = new MeshBasicNodeMaterial({ color: COLORES.acentoCoral, transparent: true, opacity: 0.35, depthWrite: false });
      this.geometrias.push(plano);
      this.materiales.push(mv);
      const im = new InstancedMesh(plano, mv, visiones.length);
      visiones.forEach((mt, i) => im.setMatrixAt(i, mt));
      im.computeBoundingSphere();
      ctx.escena.add(im);
      this.objetos.push(im);
      this.visiones = { malla: im, matrices: visiones, deQuien };
    }
    this.colocar(0, 0);
  }

  /** Un corcho de pesca: media bola roja abajo, blanca arriba, y un palito. */
  private crearCorcho(): Group {
    const g = new Group();
    const abajo = new LatheGeometry([new Vector2(0, -0.12), new Vector2(0.08, -0.1), new Vector2(0.12, -0.03), new Vector2(0.12, 0)], 14);
    const arriba = new LatheGeometry([new Vector2(0.12, 0), new Vector2(0.105, 0.05), new Vector2(0.05, 0.1), new Vector2(0.016, 0.115), new Vector2(0.016, 0.24), new Vector2(0, 0.24)], 14);
    const rojo = new MeshBasicNodeMaterial({ color: COLORES.acentoCoral });
    const blanco = new MeshBasicNodeMaterial({ color: 0xf6f2e8 });
    this.geometrias.push(abajo, arriba);
    this.materiales.push(rojo, blanco);
    g.add(new Mesh(abajo, rojo), new Mesh(arriba, blanco));
    g.scale.setScalar(1.5);
    g.visible = false;
    return g;
  }

  /** Una caña de madera: de la mano, hacia delante y arriba, hasta `puntaCana` (en local). */
  private crearCana(): Group {
    const g = new Group();
    const mano = new Vector3(0.22, 0.75, 0.15);
    const largo = mano.distanceTo(this.puntaCana);
    // Gruesa y clara, de caña seca: fina y marrón oscura no se veía (probador, 2026-12-10).
    const vara = new CylinderGeometry(0.028, 0.055, largo, 8).translate(0, largo / 2, 0);
    const madera = new MeshBasicNodeMaterial({ color: 0xd9b46a });
    this.geometrias.push(vara);
    this.materiales.push(madera);
    const m = new Mesh(vara, madera);
    m.position.copy(mano);
    m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), this.puntaCana.clone().sub(mano).normalize());
    g.add(m);
    g.visible = false;
    return g;
  }

  private materialExclamacion(): SpriteNodeMaterial {
    const lienzo = document.createElement('canvas');
    lienzo.width = lienzo.height = 128;
    const g = lienzo.getContext('2d')!;
    g.fillStyle = '#fffaf2';
    g.strokeStyle = '#2b2340';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(64, 56, 44, 0, Math.PI * 2);
    g.moveTo(52, 96);
    g.lineTo(64, 122);
    g.lineTo(76, 96);
    g.fill();
    g.stroke();
    g.fillStyle = COLORES.acentoCoral;
    g.font = '900 72px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('!', 64, 60);
    const t = new CanvasTexture(lienzo);
    t.colorSpace = SRGBColorSpace;
    const m = new SpriteNodeMaterial({ map: t, transparent: true, depthTest: false });
    this.materiales.push(m);
    return m;
  }

  private async cambiarJugador(persona: NombrePersona, ctx: Ctx): Promise<void> {
    const nueva = await this.figuraPersona(persona);
    const vieja = this.jugador;
    for (const m of this.mallasSilueta) nueva.raiz.add(m);
    vieja.mezclador.stopAllAction();
    vieja.raiz.removeFromParent();
    this.figuras = this.figuras.filter((f) => f !== vieja);
    ctx.escena.add(nueva.raiz);
    this.objetos.push(nueva.raiz);
    this.jugador = nueva;
    this.personaJugador = persona;
  }

  /** Dónde está un personaje (no el jugador), o null si no tiene figura. */
  posicionDe(id: string): Vector3 | null {
    return this.porId.get(id)?.figura.raiz.position ?? this.leyendas.get(id)?.raiz.position ?? null;
  }

  /**
   * Dónde está o va a estar alguien en el suelo: una leyenda que baja del cielo, ya posada. La cámara
   * de las escenas mira ahí y la leyenda entra en cuadro (si la siguiera, acababa mirando al mar).
   */
  destinoDe(id: string): Vector3 | null {
    const l = this.leyendas.get(id);
    if (l) return this.destino.set(l.raiz.position.x, l.suelo, l.raiz.position.z);
    return this.posicionDe(id);
  }
  private destino = new Vector3();

  /** La figura de alguien (persona o leyenda), para las escenas. */
  private raizDe(id: string): Object3D | null {
    return this.porId.get(id)?.figura.raiz ?? this.leyendas.get(id)?.raiz ?? null;
  }

  /** Gira a alguien hacia `mira` (solo se ve: las escenas; el campeón, de espaldas hasta que te acercas). */
  orientar(id: string, mira: Direccion): void {
    const r = this.raizDe(id);
    if (r) r.rotation.y = GIRO[mira];
  }

  /**
   * Alguien aparece en una escena (core/drama.ts): surge del suelo, crece desde nada o baja del cielo,
   * en `segundos`. Antes de su escena no está (su condición es haberla visto).
   */
  aparecer(id: string, como: 'surgir' | 'crecer' | 'bajar', segundos: number): void {
    const r = this.raizDe(id);
    if (r) this.apariciones.set(r, { como, t: 0, segundos, y: this.leyendas.get(id)?.suelo ?? r.position.y });
  }

  /** Avanza las apariciones: la curva sale de golpe y frena al final (con un pequeño rebote al crecer). */
  /** Los glifos de un puzle arden a la vez (su escena) o vuelven a brillar en calma (al acabar). */
  arderGlifos(puzle: string, si: boolean): void {
    if (si) this.ardiendo.add(puzle);
    else this.ardiendo.delete(puzle);
  }

  /** El permafrost empieza a fundirse: en `segundos` ya no está (lo quita su condición al acabar la escena). */
  fundir(id: string, segundos: number): void {
    if (this.permafrosts.has(id)) this.fusiones.set(id, { t: 0, segundos });
  }

  /** Cada glifo, encendido si su condición se cumple; y lo que se funde, un poco más. */
  private animarCosas(dt: number): void {
    const cond = this.partida.estado.condiciones;
    for (const s of this.estelas) {
      const { puzle, glifo } = s.p.estela!;
      if (!glifo) continue;
      const clave = glifoEncendido(puzle, glifo);
      const destello = this.destellos.get(clave) ?? 0;
      if (destello > 0) this.destellos.set(clave, destello - dt);
      else this.destellos.delete(clave);
      const estado = cond.includes(clave) || destello > 0 ? (this.ardiendo.has(puzle) ? 2 : 1) : 0;
      if (estado !== s.estado) {
        s.estado = estado;
        s.e.encender(estado > 0, estado === 2);
      }
    }
    for (const [id, f] of this.fusiones) {
      f.t += dt;
      const k = Math.min(1, f.t / f.segundos);
      this.permafrosts.get(id)?.fundir(1 - (1 - k) ** 2);
      if (k >= 1) this.fusiones.delete(id);
    }
  }

  private animarApariciones(dt: number): void {
    for (const [r, a] of this.apariciones) {
      a.t += dt;
      const k = Math.min(1, a.t / a.segundos);
      const suave = 1 - (1 - k) ** 3;
      if (a.como === 'surgir') r.position.y = a.y - ALTO_LEYENDA * 1.1 * (1 - suave);
      else if (a.como === 'bajar') r.position.y = a.y + 14 * (1 - suave);
      else r.scale.setScalar(Math.max(0.02, suave + 0.12 * Math.sin(k * Math.PI)));
      if (k >= 1) {
        r.position.y = a.y;
        r.scale.setScalar(1);
        this.apariciones.delete(r);
      }
    }
  }

  /** Una figurita: copia del modelo con su esqueleto, sin armas, a escala y con sus animaciones. */
  private figura(gltf: GLTF, nombre: string, tinte?: readonly [number, number, number], op: { cabezaSinTinte?: boolean; mezcla?: number; sinTinte?: RegExp; soloVerde?: boolean; sinSombrero?: boolean } = {}): Figura {
    const base = nombre.split('_')[0];
    const copia = clonarConEsqueleto(gltf.scene);
    copia.traverse((o) => {
      if (!(o as Mesh).isMesh) return;
      // Solo las piezas del cuerpo («Rogue_Body», «Mage_Hat»…); fuera armas, escudos y libros.
      o.visible = o.name.startsWith(`${base}_`) && !o.name.includes('Shield') && !(op.sinSombrero && o.name.endsWith('_Hat'));
    });
    // Los uniformes (cabeza sin teñir) mezclan su color con la ropa; el resto de tintes multiplican.
    // El bárbaro (Chano, la líder de Lucha) lleva los brazos al aire y un casco enorme: teñidos,
    // desde arriba parecía un fantasma azul (probador, 2026-11-24). Brazos y casco, sin teñir.
    const sinTinte = op.sinTinte ?? (base === 'Barbarian' ? /head|arm|hat/i : /head/i);
    this.materiales.push(...aMaterialDelJuego(copia, { bordes: [-0.25, 0.5], especular: 0.1, dureza: 16, contraluz: 0.35 }, tinte, op.cabezaSinTinte ? (m) => sinTinte.test(m.name) : undefined, op.mezcla, op.soloVerde));
    const caja = new Box3();
    copia.updateWorldMatrix(true, true);
    copia.traverse((o) => {
      if ((o as Mesh).isMesh && o.visible) caja.expandByObject(o);
    });
    const alto = caja.max.y - caja.min.y || 1;
    copia.scale.setScalar(ALTO / alto);
    const raiz = new Group();
    raiz.add(copia);
    const mezclador = new AnimationMixer(copia);
    const acciones = new Map<string, AnimationAction>();
    for (const clip of gltf.animations) acciones.set(clip.name, mezclador.clipAction(clip).setLoop(LoopRepeat, Infinity));
    // El jugador anda a unas 5,5 casillas por segundo: a su ritmo normal, los pies patinaban.
    acciones.get('Walking_A')?.setEffectiveTimeScale(1.6);
    const f: Figura = { raiz, mezclador, acciones, actual: '', andar: 'Walking_A', parado: 'Idle' };
    this.animar(f, f.parado);
    this.figuras.push(f);
    return f;
  }

  /**
   * Una persona de Meshy: con su luz pintada, a la escala de las demás figuras y con la base en el
   * suelo. Si trae esqueleto, corre al ritmo del jugador sin que patinen los pies.
   */
  private async figuraPersona(nombre: NombrePersona): Promise<Figura> {
    const def: DefPersona = PERSONAS[nombre];
    const gltf = await cargarModelo(rutaModelo(def.archivo));
    const copia = clonarConEsqueleto(gltf.scene);
    copia.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      const viejo = (Array.isArray(m.material) ? m.material[0] : m.material) as Material & { map?: Texture | null };
      m.material = materialColor(viejo.map ?? null);
      m.castShadow = true;
      m.receiveShadow = false;
      // Las mallas con esqueleto no se recortan bien por su caja de reposo.
      m.frustumCulled = false;
    });
    copia.updateWorldMatrix(true, true);
    const caja = new Box3().setFromObject(copia);
    const altoModelo = caja.max.y - caja.min.y || 1;
    const escala = (ALTO * (def.alto ?? 1)) / altoModelo;
    copia.scale.setScalar(escala);
    copia.position.y = -caja.min.y * escala;
    // El pivote, en los pies: lo que respira se estira desde el suelo.
    const pivote = new Group();
    pivote.add(copia);
    const raiz = new Group();
    raiz.add(pivote);
    const mezclador = new AnimationMixer(copia);
    const acciones = new Map<string, AnimationAction>();
    const f: Figura = { raiz, mezclador, acciones, actual: '', andar: '', parado: '' };
    if (def.mover) {
      const clip = gltf.animations.find((c) => c.name === def.mover!.clip);
      if (clip) {
        // A esta escala, el pie apoyado va a pie × escala casillas por segundo.
        const a = mezclador.clipAction(clip).setLoop(LoopRepeat, Infinity);
        a.setEffectiveTimeScale(VELOCIDAD / (def.mover.pie * escala));
        acciones.set('andar', a);
        f.andar = 'andar';
      }
    }
    if (def.parado) {
      const clip = gltf.animations.find((c) => c.name === def.parado!.clip);
      if (clip) {
        const f0 = def.parado.fotograma;
        const quieto = f0 === undefined ? clip : AnimationUtils.subclip(clip, `${clip.name}-parado`, f0, f0 + 1, 30);
        acciones.set('parado', mezclador.clipAction(quieto).setLoop(LoopRepeat, Infinity));
        f.parado = 'parado';
      }
    }
    if (!gltf.animations.length) f.respira = { malla: pivote, escala: 1, fase: this.figuras.length * 1.7 };
    this.animar(f, f.parado);
    this.figuras.push(f);
    return f;
  }

  private animar(f: Figura, nombre: string): void {
    if (f.actual === nombre) return;
    const nueva = f.acciones.get(nombre);
    if (!nueva) return;
    const vieja = f.acciones.get(f.actual);
    nueva.reset().play();
    if (vieja) nueva.crossFadeFrom(vieja, 0.15, false);
    f.actual = nombre;
  }

  /** Dónde está el jugador justo al acabar el paso fijo: casilla, fracción del paso y altura. */
  private exacta(): { x: number; y: number; z: number } {
    const m = this.partida.activo();
    const e = this.partida.estado;
    const p = posicionVisual(e, 0);
    const c0 = m.casillas.get(clave(e.desdeX, e.desdeY));
    const c1 = m.casillas.get(clave(e.x, e.y));
    const h0 = pies(c0);
    const h1 = pies(c1);
    const t = e.paso === 0 ? 1 : Math.min(1, e.paso / PASOS_POR_CASILLA);
    // Entre casillas de suelo con bisel, sigue la rampa del terreno (arte/escala.ts); si no, en línea recta.
    return { x: p.x, y: h0 + (h1 - h0) * (biselado(c0, c1) ? mezclaBisel(t) : t), z: p.y };
  }

  /** Tras cada paso fijo (después de «partida»): se guarda dónde ha quedado el jugador. */
  pasoFijo(): void {
    this.suave.paso(this.exacta());
  }

  private colocar(dt: number, alfa: number): void {
    const e = this.partida.estado;
    // Se dibuja entre los dos últimos pasos fijos: a velocidad constante, sin congelarse al
    // llegar a cada casilla (autor, 2026-11-13).
    const p = this.suave.en(alfa) ?? this.exacta();
    this.posicion.set(p.x, p.y, p.z);
    this.jugador.raiz.position.copy(this.posicion);
    // Andando se pasa un paso fijo por paso 0 al llegar a cada casilla: cambiar a «parado» ahí
    // hacía que la animación tropezara (el autor veía el andar raro, 2026-11-10).
    this.quieto = e.paso > 0 ? 0 : this.quieto + dt;
    this.animar(this.jugador, this.quieto < 0.12 ? this.jugador.andar : this.jugador.parado);
    let objetivo = GIRO[e.mira];
    while (objetivo - this.giro > Math.PI) objetivo -= Math.PI * 2;
    while (objetivo - this.giro < -Math.PI) objetivo += Math.PI * 2;
    this.giro += (objetivo - this.giro) * Math.min(1, dt * 18 || 1);
    this.jugador.raiz.rotation.y = this.giro;

    // En el agua de buceo no hay silueta: dibujaría también lo que el agua tapa.
    const casilla = e.dentro ? undefined : this.partida.activo().casillas.get(clave(Math.round(p.x), Math.round(p.z)));
    const enAgua = casilla?.c === 'i';
    const tapado = !e.dentro && !enAgua && this.tapado(Math.round(p.x), Math.round(p.z), this.posicion.y);
    this.colocarOndas(enAgua && casilla ? alturaSuelo(casilla.h) - BAJA_AGUA : null, p.x, p.z, dt);
    this.opacidad += ((tapado ? OPACIDAD_SILUETA : 0) - this.opacidad) * Math.min(1, dt * 10 || 1);
    this.silueta.opacity = this.opacidad;
    for (const malla of this.mallasSilueta) malla.visible = this.opacidad > 0.02;
  }

  /**
   * Las ondas en el agua alrededor de quien bucea: dos anillos que se abren y se apagan, uno detrás
   * de otro. Con `agua` nulo, fuera del agua, se esconden.
   */
  private colocarOndas(agua: number | null, x: number, z: number, dt: number): void {
    this.tOndas += dt;
    this.ondas.forEach((o, i) => {
      o.visible = agua !== null;
      if (agua === null) return;
      const t = (this.tOndas / 1.4 + i / this.ondas.length) % 1;
      o.position.set(x, agua + 0.02, z);
      o.scale.setScalar(0.7 + t * 0.9);
      (o.material as MeshBasicNodeMaterial).opacity = 0.75 * (1 - t);
    });
  }

  /** ¿Tapa algo el pecho del jugador? Mira las casillas al sur, entre él y la cámara. */
  private tapado(x: number, y: number, suelo: number): boolean {
    for (let d = 1; d <= 6; d++) {
      const alto = this.mundo.tapas.get(clave(x, y + d));
      if (alto !== undefined && alto > suelo + PECHO + PENDIENTE * (d - 0.5)) return true;
    }
    return false;
  }

  /** Oculta lo que ven los entrenadores vencidos (al vencerlos, al cargar o al importar). */
  /**
   * Enseña o esconde a los que dependen de la historia y, al elegir inicial, hace los uniformados
   * con el color del pueblo que te persigue (la ropa; la cabeza, sin teñir).
   */
  private presentes(ctx: Ctx): void {
    const cond = this.partida.estado.condiciones;
    for (const c of this.condicionados) c.raiz.visible = presente(c.p, cond);
    if (this.condicionadas.size !== this.condicionados.length) this.condicionadas = new Set(this.condicionados.map((c) => c.raiz));
    const aqui = this.lugar(this.partida.estado.zona);
    for (const [raiz, lugar] of this.lugarDe) {
      if (lugar !== aqui) raiz.visible = false;
      else if (!this.condicionadas.has(raiz)) raiz.visible = true;
    }
    const inicial = this.partida.estado.inicial as TipoInicial | null;
    if (!inicial) return;
    for (const u of this.uniformados) {
      if (u.hecho) continue;
      u.hecho = true;
      const deAmigo2 = u.p.uniforme === 'amigo2' || u.p.uniforme === 'rama-amigo2';
      const pueblo = u.p.uniforme === 'tuyo' ? inicial : deAmigo2 ? inicialesDeAmigos(inicial)[0]! : puebloQueTePersigue(inicial);
      // Los soldados, de un tono oscuro de su color: el de Tierra, dorado, se perdía en la arena de
      // las dunas (probador, 2026-11-24). Su comandante, del color vivo y más grande (abajo).
      const color = colorUniforme(pueblo);
      const oscuro = (u.p.uniforme === 'perseguidor' || u.p.uniforme === 'rama-amigo2') && !esComandante(u.p);
      void this.hacerUniformado(u, oscuro ? (color.map((c) => c * 0.55) as [number, number, number]) : color, ctx);
    }
  }

  private async hacerUniformado(u: { p: DefPersonaje; mapa: MundoLogico; zona: string }, tinte: readonly [number, number, number], ctx: Ctx): Promise<void> {
    const nombre = modeloDe(u.p);
    // Los soldados, de su color bien vivo; Chano y el viejo, más suave (probador: salían pálidos).
    // El comandante, con el casco de acero sin teñir: con el color de Roca, apenas se distinguía de
    // sus soldados.
    const op = { cabezaSinTinte: true, mezcla: u.p.uniforme === 'perseguidor' || u.p.uniforme === 'rama-amigo2' ? 0.78 : 0.55, sinTinte: esComandante(u.p) ? /head|helmet/i : undefined };
    const f = this.figura(await cargarModelo(rutaModelo(`kaykit/${nombre}.glb`)), nombre, tinte, op);
    const k = enIsla(u.mapa, u.zona, u.p.x, u.p.y);
    const [x, y] = deClave(k);
    f.raiz.position.set(x, pies(u.mapa.casillas.get(k)), y);
    f.raiz.rotation.y = GIRO[u.p.mira];
    // El comandante no era distinto de sus soldados (probador, 2026-11-24): más grande, como un líder.
    if (esComandante(u.p)) f.raiz.scale.setScalar(1.3);
    this.porId.set(u.p.id, { figura: f, giro: GIRO[u.p.mira] });
    ctx.escena.add(f.raiz);
    this.objetos.push(f.raiz);
    this.condicionados.push({ p: u.p, raiz: f.raiz });
    this.lugarDe.set(f.raiz, this.lugar(u.zona));
    f.raiz.visible = presente(u.p, this.partida.estado.condiciones);
  }

  private ocultarVisionesVencidas(): void {
    const v = this.visiones;
    const vencidos = this.partida.vencidos;
    const cond = this.partida.estado.condiciones;
    const firma = `${vencidos.join(',')}|${cond.join(',')}`;
    if (!v || firma === this.firmaVencidos) return;
    this.firmaVencidos = firma;
    const nada = new Matrix4().makeScale(0, 0, 0);
    for (const [id, indices] of v.deQuien) {
      // Tampoco se ve la de quien aún no está (tu amigo en el muelle antes del gimnasio; probador).
      const def = this.defs.get(id);
      const oculta = vencidos.includes(id) || (!!def && !presente(def, cond));
      for (const i of indices) v.malla.setMatrixAt(i, oculta ? nada : v.matrices[i]);
    }
    v.malla.instanceMatrix.needsUpdate = true;
  }

  actualizar(dt: number, ctx: Ctx): void {
    this.colocar(dt, ctx.tiempo.alfa);
    this.ocultarVisionesVencidas();
    this.presentes(ctx);
    if (this.apariciones.size) this.animarApariciones(dt);
    if (this.estelas.length || this.fusiones.size) this.animarCosas(dt);
    this.reloj += dt;
    if (this.tExclamacion >= 0) {
      // Salta y se queda un momento; dura lo mismo que la espera de «partida» (0,75 s).
      this.tExclamacion += dt;
      const t = this.tExclamacion;
      this.exclamacion.visible = t < 0.85;
      this.exclamacion.scale.setScalar(0.62 * Math.min(1, t * 9) * (1 + 0.15 * Math.sin(Math.min(1, t * 3) * Math.PI)));
      if (t >= 0.85) this.tExclamacion = -1;
    }
    if (this.tCorcho >= 0) {
      // Flota meciéndose; al picar, se hunde a medias y tiembla.
      this.tCorcho += dt;
      const t = this.tCorcho;
      this.corcho.position.y = this.picaCorcho ? NIVEL_MAR - 0.08 + 0.04 * Math.sin(t * 40) : NIVEL_MAR + 0.04 + 0.03 * Math.sin(t * 3);
      // La caña va con el jugador; el sedal, de su punta al palito del corcho.
      this.cana.position.copy(this.posicion);
      this.cana.rotation.y = this.giro;
      this.cana.updateMatrixWorld();
      const a = this.cana.localToWorld(this.puntaCana.clone());
      const pos = this.sedal.geometry.getAttribute('position') as BufferAttribute;
      pos.setXYZ(0, a.x, a.y, a.z);
      pos.setXYZ(1, this.corcho.position.x, this.corcho.position.y + 0.3, this.corcho.position.z);
      pos.needsUpdate = true;
    }
    this.andarCaminatas(dt);
    if (this.otros.size) this.moverOtros(dt);
    for (const f of this.figuras) {
      f.mezclador.update(dt);
      // Respirar: un 1,2 % de alto, sin tocar los pies (la base está en el origen).
      if (f.respira) f.respira.malla.scale.y = f.respira.escala * (1 + 0.012 * Math.sin(this.reloj * 2.2 + f.respira.fase));
    }
  }

  /** Mueve a los entrenadores que van hacia ti o vuelven, casilla a casilla, a tu velocidad. */
  private andarCaminatas(dt: number): void {
    for (const [id, c] of this.caminatas) {
      const q = this.porId.get(id);
      if (!q) {
        this.caminatas.delete(id);
        continue;
      }
      const tramos = c.puntos.length - 1;
      c.t = Math.min(tramos, c.t + dt * VELOCIDAD);
      const i = Math.min(tramos - 1, Math.floor(c.t));
      const a = c.puntos[i]!;
      const b = c.puntos[i + 1]!;
      q.figura.raiz.position.lerpVectors(a, b, c.t - i);
      q.figura.raiz.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      // Los que no traen andar (bañista, pastor, surfista) dan saltitos: si no, se deslizaban.
      if (q.figura.andar) this.animar(q.figura, q.figura.andar);
      else q.figura.raiz.position.y += 0.08 * Math.abs(Math.sin((c.t - i) * Math.PI));
      if (c.t >= tramos) {
        if (c.giroFinal !== undefined) q.figura.raiz.rotation.y = c.giroFinal;
        this.animar(q.figura, q.figura.parado);
        this.caminatas.delete(id);
      }
    }
  }

  /**
   * Otro jugador en tu sitio (lo llama «red»): dónde está, en casillas del mundo, con su persona y su
   * nombre. La primera vez se carga su figura; si cambia de persona, se rehace.
   */
  ponerOtro(id: string, persona: string, nombre: string, x: number, y: number, mira: Direccion): void {
    const p = (persona in PERSONAS ? persona : PERSONA_JUGADOR) as NombrePersona;
    let o = this.otros.get(id);
    if (o && o.persona !== p) {
      this.quitarOtro(id);
      o = undefined;
    }
    if (!o) {
      const nuevo: Otro = { persona: p, nombre: '', figura: null, etiqueta: null, actual: null, objetivo: { x, y }, mira, giro: GIRO[mira] };
      this.otros.set(id, nuevo);
      void this.figuraPersona(p).then((f) => {
        if (this.otros.get(id) !== nuevo) {
          this.figuras = this.figuras.filter((g) => g !== f);
          return;
        }
        nuevo.figura = f;
        this.escena.add(f.raiz);
        if (nuevo.etiqueta) f.raiz.add(nuevo.etiqueta);
      });
      o = nuevo;
    }
    o.objetivo = { x, y };
    o.mira = mira;
    if (o.nombre !== nombre) {
      o.nombre = nombre;
      this.ponerEtiqueta(o);
    }
  }

  /** Se va (cambió de sitio, se desconectó o apagaste el online). */
  quitarOtro(id: string): void {
    const o = this.otros.get(id);
    if (!o) return;
    this.otros.delete(id);
    if (o.figura) {
      o.figura.mezclador.stopAllAction();
      o.figura.raiz.removeFromParent();
      this.figuras = this.figuras.filter((f) => f !== o.figura);
    }
    this.quitarEtiqueta(o);
  }

  /** Los ids de los que se ven ahora. */
  otrosPresentes(): string[] {
    return [...this.otros.keys()];
  }

  /** El nombre encima de la cabeza: texto en un lienzo, siempre delante (como la exclamación). */
  private ponerEtiqueta(o: Otro): void {
    this.quitarEtiqueta(o);
    const lienzo = document.createElement('canvas');
    lienzo.width = 256;
    lienzo.height = 64;
    const g = lienzo.getContext('2d')!;
    g.font = '700 34px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const ancho = Math.min(248, g.measureText(o.nombre).width + 28);
    g.fillStyle = 'rgba(43, 35, 64, 0.78)';
    g.beginPath();
    g.roundRect(128 - ancho / 2, 8, ancho, 48, 24);
    g.fill();
    g.fillStyle = '#fffaf2';
    g.fillText(o.nombre, 128, 33, 232);
    const t = new CanvasTexture(lienzo);
    t.colorSpace = SRGBColorSpace;
    const m = new SpriteNodeMaterial({ map: t, transparent: true, depthTest: false });
    const s = new Sprite(m);
    s.scale.set(1.6, 0.4, 1);
    s.position.y = ALTO + 0.35;
    s.renderOrder = 19;
    o.etiqueta = s;
    o.figura?.raiz.add(s);
  }

  private quitarEtiqueta(o: Otro): void {
    if (!o.etiqueta) return;
    o.etiqueta.removeFromParent();
    const m = o.etiqueta.material as SpriteNodeMaterial;
    m.map?.dispose();
    m.dispose();
    o.etiqueta = null;
  }

  /** Cada uno anda hacia su casilla a la velocidad del jugador, sobre el suelo, y mira a donde va. */
  private moverOtros(dt: number): void {
    const m = this.partida.activo();
    for (const o of this.otros.values()) {
      const f = o.figura;
      if (!f) continue;
      const antes = o.actual ?? o.objetivo;
      const ahora = acercar(antes, o.objetivo, VELOCIDAD * dt);
      o.actual = ahora;
      const anda = ahora.x !== antes.x || ahora.y !== antes.y;
      const suelo = pies(m.casillas.get(clave(Math.round(ahora.x), Math.round(ahora.y))));
      f.raiz.position.set(ahora.x, suelo, ahora.y);
      let objetivo = anda ? Math.atan2(ahora.x - antes.x, ahora.y - antes.y) : GIRO[o.mira];
      while (objetivo - o.giro > Math.PI) objetivo -= Math.PI * 2;
      while (objetivo - o.giro < -Math.PI) objetivo += Math.PI * 2;
      o.giro += (objetivo - o.giro) * Math.min(1, dt * 18 || 1);
      f.raiz.rotation.y = o.giro;
      this.animar(f, anda ? f.andar || f.parado : f.parado);
    }
  }

  dispose(): void {
    for (const id of [...this.otros.keys()]) this.quitarOtro(id);
    for (const q of this.quitar) q();
    for (const f of this.figuras) f.mezclador.stopAllAction();
    for (const o of this.objetos) o.removeFromParent();
    for (const g of this.geometrias) g.dispose();
    for (const m of this.materiales) m.dispose();
  }
}
