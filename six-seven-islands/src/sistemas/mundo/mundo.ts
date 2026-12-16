// Subsistema «mundo»: la isla en 3D, toda por código: el terreno en terrazas por alturas, las
// casas canarias (`canario.ts`) y el kit de naturaleza (`kit.ts`: plantas, rocas, muros, volcanes
// y nubes). Cada isla elige sus estilos por zona (casas, árboles y flora) y sus colores. Lee el
// estado de «partida» para abrir los pasos y quitar los objetos recogidos; no lo cambia.

import { AGUA_BARCO, SUELTOS, sitioBarco, type Suelto } from '../../arte/sueltos';
import { AdditiveBlending, AnimationMixer, Box3, BoxGeometry, BufferAttribute, Color, ConeGeometry, CylinderGeometry, Fog, IcosahedronGeometry, InstancedMesh, LoopRepeat, Matrix4, Mesh, MeshBasicNodeMaterial, PlaneGeometry, Quaternion, SphereGeometry, Vector3, type BufferGeometry, type Material, type Object3D } from 'three/webgpu';
import { attribute } from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as clonarConEsqueleto } from 'three/addons/utils/SkeletonUtils.js';
import { TRANSITABLES, cierreEn, clave, deClave, edificios, gruposDe, type Casilla, type DefZona } from '../../core/mundo';
import { MaterialDiorama, sueloY } from '../../arte/material';
import { COLORES } from '../../arte/paleta';
import { NIVEL_MAR, alturaSuelo } from '../../arte/escala';
import { Montaje } from '../../arte/montaje';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';
import { alturaCara, cumbres, decoracion, geometriaTerreno, pseudo } from './terreno';
import { casaCanaria, faro, iglesia, observatorio, type OpcionesCasa, type UsoCasa } from './canario';
import { bocaCueva } from './kit';
import { VARIANTES, piezaKit, type PiezaKit } from './kit';
import { geometriaEspuma, geometriaPiezasMar, planMar } from './mar';
import { DATOS_COMBATE_PRUEBA } from '../../data/combate-prueba';
import { AZOTEA_PLANA, EDIFICIOS_MESHY, ESTIRAR, GIMNASIOS_MESHY, REFUGIO_MESHY, SALAS_MESHY, TIENDAS_MESHY, TIENDAS_PROPIAS, PIEZAS_LAVA, TORRES_MESHY, TORRE_SOLAPE, claveEdificio, radiosTorre, type PisoTorre } from '../../data/edificios-meshy';
import { aMaterialDelJuego, cargarModelo, rutaModelo } from '../../arte/modelos';
import { materialLava, piezaLava } from '../../arte/lava';

const OCULTA = new Matrix4().makeScale(0, 0, 0);

/** Un derrumbe: tres piedras de basalto amontonadas que tapan la casilla. */
function piedrasDerrumbe(): BufferGeometry {
  const piedras = (
    [
      [0.44, -0.16, 0.28, -0.1],
      [0.38, 0.22, 0.22, 0.14],
      [0.3, 0.02, 0.62, 0.02],
    ] as const
  ).map(([r, x, y, z]) => {
    const g = new IcosahedronGeometry(r, 0);
    g.translate(x, y, z);
    return g;
  });
  const g = mergeGeometries(piedras)!;
  for (const p of piedras) p.dispose();
  return g;
}
/** Una gallotia en uno de cada tantos muros de piedra seca y de riscos sin plantas. */
const CADA_MURO = 9;
const CADA_RISCO = 29;
/** El suelo donde se pone la gallotia de un risco: ni el camino (la pisarías) ni la hierba alta (la tapa). */
const SUELO_GALLOTIA: ReadonlySet<string> = new Set(['.', ':', '_', ';', 'a', 'D']);
const LADOS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;
const TROZO = 12;
/** A qué altura cuelgan las guirnaldas de sus extremos (entre las copas) y cuánto se comban en medio. */
const ALTO_GUIRNALDA = 1.9;
const COMBA_GUIRNALDA = 0.45;
/** El muro en ruinas derrumbado (`^`) es el mismo tramo, a esta parte de su altura: como un murete. */
const RUINA_BAJA = 0.4;
/** Trozo de lo que está lejos y disperso (volcanes de las cumbres y nubes): menos llamadas de dibujo. */
const TROZO_GRANDE = 48;
/** Radio de arriba del cono del volcán del kit, sobre 1 de abajo (kit.ts). */
const BOCA_VOLCAN = 0.32;

/** Un frasco de poción con su tapón, para los objetos del suelo. La base está en el origen. */
function frasco(): BufferGeometry {
  const M = new Montaje();
  M.pon(new SphereGeometry(0.15, 14, 10).scale(1, 0.95, 1).translate(0, 0.15, 0), COLORES.geranio);
  M.pon(new CylinderGeometry(0.06, 0.07, 0.12, 10).translate(0, 0.33, 0), COLORES.cristal);
  M.pon(new CylinderGeometry(0.055, 0.05, 0.07, 8).translate(0, 0.42, 0), COLORES.balcon);
  M.pon(new SphereGeometry(0.04, 6, 4).translate(-0.05, 0.21, 0.11), COLORES.cal);
  return M.fusionar();
}

/**
 * Un cubo de captura en el suelo: blanco, con una franja de color y un botón (probador,
 * 2026-11-13: antes se dibujaba como una poción).
 */
function cuboSuelo(): BufferGeometry {
  const M = new Montaje();
  M.pon(new BoxGeometry(0.26, 0.26, 0.26).translate(0, 0.15, 0), COLORES.cal);
  M.pon(new BoxGeometry(0.275, 0.06, 0.275).translate(0, 0.15, 0), COLORES.geranio);
  M.pon(new CylinderGeometry(0.045, 0.045, 0.03, 10).rotateX(Math.PI / 2).translate(0, 0.15, 0.14), COLORES.balcon);
  return M.fusionar();
}

/** Uso de cada casa canaria según su casilla. El museo y el gimnasio son casonas provisionales. */
const USO_CASA: Partial<Record<Casilla, UsoCasa>> = { C: 'casa', R: 'refugio', S: 'tienda', M: 'museo', G: 'gimnasio' };

/** Qué crece en las casillas de roca (`#`), con su peso sobre 100, según la flora de la zona. */
type Reparto = [PiezaKit | null, number][];
const RISCO: Record<NonNullable<DefZona['flora']>, Reparto> = {
  seca: [['roca', 28], ['organos', 6], ['escoria', 8], ['cardon', 12], ['tabaiba', 14], ['tunera', 6], [null, 26]],
  humeda: [['roca', 30], ['escoria', 5], ['tajinaste', 14], ['tabaiba', 8], [null, 43]],
  volcan: [['roca', 25], ['escoria', 35], ['organos', 12], [null, 28]],
  // El monte de Anaga (Tenerife): solo piedra. Los tajinastes de `humeda` son de la alta montaña.
  laurisilva: [['roca', 34], ['escoria', 4], [null, 62]],
};
/** Escala mínima y máxima de cada pieza del kit en las rocas. */
const ESCALA_RISCO: Partial<Record<PiezaKit, [number, number]>> = {
  roca: [0.8, 1.3],
  organos: [0.9, 1.2],
  escoria: [0.9, 1.3],
  cardon: [0.85, 1.15],
  tabaiba: [1, 1.4],
  tajinaste: [0.85, 1.15],
  tunera: [0.9, 1.2],
};

/** Las piezas de las rocas que no tapan a quien pasa por delante. */
const BAJAS_RISCO: ReadonlySet<PiezaKit> = new Set(['roca', 'escoria']);

function repartir(lista: Reparto, n: number): PiezaKit | null {
  let a = n % 100;
  for (const [pieza, peso] of lista) {
    if (a < peso) return pieza;
    a -= peso;
  }
  return null;
}

/** El emblema pintado en la azotea de cada gimnasio, por su tipo. */
const EMBLEMA: Readonly<Record<string, OpcionesCasa['emblema']>> = { roca: 'volcan', aire: 'molino', electrico: 'rayo', lucha: 'terrero', agua: 'ola' };
/** Sin tipo aún (Chipude), ninguno: el sol de siempre se leía como un gimnasio de Luz (probador, 2026-12-11). */
const emblemaDe = (tipo: string | undefined): OpcionesCasa['emblema'] => (tipo ? (EMBLEMA[tipo] ?? 'sol') : 'ninguno');

/** Las opciones de casa de una zona: rural de teja por defecto y de balcones en la capital. */
function estiloDe(z: DefZona): Pick<OpcionesCasa, 'estilo' | 'blanca'> {
  switch (z.casas ?? (z.id === 'capital' ? 'balcones' : 'rural')) {
    case 'lanzarote':
      return { estilo: 'lanzarote' };
    case 'majorera':
      return { estilo: 'majorera' };
    case 'balcones-blanca':
      return { estilo: 'balcones', blanca: true };
    case 'balcones':
      return { estilo: 'balcones' };
    default:
      return { estilo: 'rural' };
  }
}

export class Mundo implements Subsistema {
  static readonly id = 'mundo';
  static readonly deps: readonly string[] = ['render', 'partida'];

  /**
   * Altura (y del mundo) de lo más alto de cada casilla: suelo, cumbre, edificio o árbol. La usa
   * «personaje» para saber si algo tapa al jugador y mostrar su silueta.
   */
  readonly tapas = new Map<number, number>();
  private partida!: Partida;
  private ctx!: Ctx;
  private geometrias: BufferGeometry[] = [];
  private materiales: Material[] = [];
  private mallas: Mesh[] = [];
  /** Los edificios de Meshy, que llegan cargados más tarde (EDIFICIOS.md). */
  private modelos: Object3D[] = [];
  /** Los mezcladores de los animales que se mueven (cabras y camellos). */
  private mezcladores: AnimationMixer[] = [];
  private desmontado = false;
  private piezas = new Map<string, BufferGeometry>();
  /** Material de todo lo hecho por código con color por vértice: casas, kit y malpaís. */
  private materialColores!: MaterialDiorama;
  /** Los pasos cerrados, por cómo se ven (barrera o derrumbe), con la clave de cada casilla. */
  private pasos: { malla: InstancedMesh; claves: number[]; matrices: Matrix4[] }[] = [];
  /** Los objetos del suelo, una malla por forma: frascos (lo que cura) y cubos (los de captura). */
  private objetos: { malla: InstancedMesh; ids: string[]; matrices: Matrix4[] }[] = [];
  private vistoCondiciones = -1;
  private vistoRecogidos = -1;
  /** Segundos de reloj, solo para el vaivén de los objetos (no toca la lógica). */
  private reloj = 0;
  private readonly flota = new Matrix4();
  private readonly giroObjeto = new Matrix4();

  init(ctx: Ctx): void {
    this.ctx = ctx;
    this.partida = ctx.get<Partida>('partida');
    const m = this.partida.mundo;
    sueloY.value = alturaSuelo(0);
    this.materialColores = new MaterialDiorama({ bordes: [-0.1, 0.4], especular: 0.06, rebote: 0.12 }, attribute('color', 'vec3'));
    this.materiales.push(this.materialColores);

    // Terreno y cumbres en una sola malla.
    const terreno = new MaterialDiorama({ bordes: [-0.02, 0.32], rebote: 0.1 }, attribute('color', 'vec3'));
    this.materiales.push(terreno);
    const cumbre = cumbres(m);
    this.anadir(new Mesh(geometriaTerreno(m, cumbre), terreno));
    for (const [k, cm] of m.casillas) this.tapas.set(k, alturaCara(cm, undefined));
    for (const [k, h] of cumbre) this.tapas.set(k, alturaSuelo(h));

    // El mar de nubes alrededor de las cumbres que lo tienen (la del Teide): un suelo blanco por debajo
    // de la casilla más baja de la zona, con nubes encima, que tapa el mar y los pueblos de abajo. Solo
    // se ve estando en esa zona (probador, 2026-12-14: «la cumbre no parece una cumbre», con mar y
    // barcas al norte).
    for (const id of this.partida.datos.marDeNubes ?? []) this.marDeNubes(id, m);

    // El mar, bajo toda la isla y alrededor.
    const mar = new Mesh(new PlaneGeometry(m.ancho + 160, m.alto + 160), this.liso(COLORES.aguaTurquesa, { rebote: 0 }));
    mar.rotation.x = -Math.PI / 2;
    mar.position.set(m.ancho / 2, NIVEL_MAR, m.alto / 2);
    this.anadir(mar, false);
    // Lo que hay en el mar: espuma en las orillas y olas (una sola malla), y rocas, boyas y
    // barcas del kit (mar.ts). Sin nada, el mar junto al camino parecía que se podía pisar.
    const planDelMar = planMar(m, cumbre);
    const espuma = geometriaEspuma(planDelMar.espuma);
    if (espuma) this.anadir(new Mesh(espuma, this.liso(COLORES.espuma, { rebote: 0 })), false);

    this.colocarEdificios();
    this.colocarNaturaleza(cumbre);
    const enElMar = geometriaPiezasMar(planDelMar.piezas, (nombre) => this.pieza(nombre));
    if (enElMar) this.anadir(new Mesh(enElMar, this.materialColores));

    // Decoración del suelo: hierba alta, malpaís y flores. Sin sombra propia: es tan baja que
    // apenas se ve, y cada malla con sombra es otra llamada de dibujo.
    const materialesDeco = new Map<string, MaterialDiorama>();
    for (const d of decoracion(m)) {
      if (d.color !== null && !materialesDeco.has(d.color)) materialesDeco.set(d.color, this.liso(d.color));
      this.instanciar(d.geometria, d.color === null ? this.materialColores : materialesDeco.get(d.color)!, d.matrices, false);
    }

    // Pasos cerrados: una barrera por casilla X, o un montón de piedras si su cierre es un derrumbe
    // (OBJETOS-CLAVE.md). Desaparecen al cumplir su condición.
    const xs = [...m.casillas].filter(([, v]) => v.c === 'X');
    for (const derrumbe of [false, true]) {
      const estas = xs.filter(([k]) => (cierreEn(m, k)?.forma === 'derrumbe') === derrumbe);
      if (!estas.length) continue;
      const matrices = estas.map(([k, v]) => {
        const [x, y] = deClave(k);
        return new Matrix4().makeTranslation(x, alturaSuelo(v.h) + (derrumbe ? 0 : 0.35), y);
      });
      const im = derrumbe
        ? this.instanciar(piedrasDerrumbe(), this.liso(COLORES.basaltoClaro, { especular: 0.05 }), matrices)
        : this.instanciar(new BoxGeometry(0.92, 0.55, 0.2), this.liso(COLORES.acentoCoral, { especular: 0.1 }), matrices);
      this.pasos.push({ malla: im, claves: estas.map(([k]) => k), matrices });
    }

    // Objetos en el suelo: un frasco que flota y gira despacio hasta que se recoge (de momento,
    // el único objeto es la poción). Se ve como algo que se coge, no como una bola sin forma.
    // También los de los interiores (la cueva de Ajuy), que están lejos, con sus propias claves.
    const objs = [m, ...this.partida.interiores.values()].flatMap((mapa) => [...mapa.objetos].map(([k, o]) => [k, o, mapa] as const));
    const esCubo = (id: string) => DATOS_COMBATE_PRUEBA.objetos[id]?.tipo === 'captura';
    for (const [forma, cubo] of [[frasco(), false], [cuboSuelo(), true]] as const) {
      const estos = objs.filter(([, o]) => esCubo(o.objeto.objeto) === cubo);
      if (!estos.length) continue;
      const matrices = estos.map(([k, , mapa]) => {
        const [x, y] = deClave(k);
        return new Matrix4().makeTranslation(x, alturaSuelo(mapa.casillas.get(k)!.h) + 0.12, y);
      });
      const im = this.instanciar(forma, this.materialColores, matrices);
      this.objetos.push({ malla: im, ids: estos.map(([, o]) => o.objeto.id), matrices });
    }
    this.sincronizar();
  }

  /** La geometría de una variante del kit («tipo_variante»), hecha una sola vez. */
  private pieza(nombre: string): BufferGeometry {
    let g = this.piezas.get(nombre);
    if (!g) {
      const [tipo, variante] = nombre.split('_');
      g = piezaKit(tipo as PiezaKit, Number(variante));
      this.piezas.set(nombre, g);
      this.geometrias.push(g);
    }
    return g;
  }

  /** Los mares de nubes, por zona: se enseñan solo estando en ella. */
  private mares: { zona: string; malla: Mesh }[] = [];
  /**
   * Lo de otras zonas que asomaba por encima del mar de nubes (los tejados de Las Cañadas desde la cumbre):
   * se esconde mientras se está en la zona de las nubes, y vuelve al salir.
   */
  private escondidas: Object3D[] = [];
  private zonaNubes: string | null = null;
  private nieblaNormal: [number, number] | null = null;

  private marDeNubes(zona: string, m: Partida['mundo']): void {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, bajo = Infinity, nube = Infinity;
    for (const [k, cm] of m.casillas) {
      if (cm.zona !== zona) continue;
      const [x, y] = deClave(k);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      if (TRANSITABLES.has(cm.c)) bajo = Math.min(bajo, alturaCara(cm, undefined));
      if (cm.c === 'x') nube = Math.min(nube, alturaCara(cm, undefined));
    }
    if (!Number.isFinite(bajo)) return;
    const cx = (x0 + x1) / 2;
    const cz = (y0 + y1) / 2;
    // A media altura entre las nubes del mapa y lo más bajo que se pisa: las laderas se hunden en él y tapa
    // los tejados de abajo (autor, 2026-12-15: «queda feo que el resto sea así blanco»).
    const alto = Number.isFinite(nube) ? (nube + bajo) / 2 : bajo - 0.45;
    // La superficie: un disco grande con oleaje suave y color por vértice, blanco cerca, malva en las hondonadas
    // y melocotón hacia el horizonte, donde se funde con la niebla del cielo.
    const superficie = new PlaneGeometry(200, 200, 90, 90).rotateX(-Math.PI / 2);
    const pos = superficie.getAttribute('position');
    const colores = new Float32Array(pos.count * 3);
    const blanco = new Color('#F7F4F2');
    const malva = new Color('#C9C2DA');
    const lejos = new Color('#F3D6C4');
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const ola = Math.sin(x * 0.21 + z * 0.13) * 0.32 + Math.sin(z * 0.37 - x * 0.11) * 0.22 + Math.sin((x + z) * 0.7) * 0.08;
      pos.setY(i, ola - 0.15);
      const d = Math.min(1, Math.hypot(x, z) / 95);
      c.copy(blanco).lerp(malva, Math.max(0, -ola) * 0.9).lerp(lejos, d * d);
      colores.set([c.r, c.g, c.b], i * 3);
    }
    superficie.setAttribute('color', new BufferAttribute(colores, 3));
    superficie.computeVertexNormals();
    // Encima, nubes de bolas achatadas por tríos: más juntas al pie de las laderas, donde se hunden.
    const piezas: BufferGeometry[] = [];
    const radio = Math.hypot(x1 - x0, y1 - y0) / 2;
    for (let i = 0; i < 110; i++) {
      const r = pseudo(i * 7919 + 13);
      const ang = (i / 110) * Math.PI * 2 * 3 + r * 0.6;
      const dist = radio * 0.55 + ((i * 37) % 60) + r * 6;
      const px = Math.cos(ang) * dist * ((x1 - x0) / (2 * radio) + 0.3);
      const pz = Math.sin(ang) * dist * ((y1 - y0) / (2 * radio) + 0.3);
      const t = 1.3 + (dist / 60) * 2.4 + r;
      for (let j = 0; j < 3; j++) {
        const g = new IcosahedronGeometry(t * (1 - j * 0.22), 1).scale(1.5, 0.6, 1);
        piezas.push(g.translate(px + (j - 1) * t * 1.1, 0.1 + j * 0.06, pz + ((i + j) % 3) * 0.4 - 0.4));
      }
    }
    // Y una orla de nubes pegada a las laderas, en las casillas de nubes (`x`) que tocan tierra: desde arriba,
    // el mar liso solo no se leía como nubes (capturas, 2026-12-15).
    let n = 0;
    for (const [k, cm] of m.casillas) {
      if (cm.zona !== zona || cm.c !== 'x') continue;
      const [x, y] = deClave(k);
      const orilla = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const v = m.casillas.get(clave(x + dx, y + dy));
        return v && v.zona === zona && v.c !== 'x';
      });
      if (!orilla || n++ % 2) continue;
      const r = pseudo(k);
      const t = 0.9 + ((r >>> 3) % 5) * 0.18;
      for (let j = 0; j < 2; j++) {
        const g = new IcosahedronGeometry(t * (1 - j * 0.25), 1).scale(1.4, 0.55, 1.1);
        piezas.push(g.translate(x - cx + (j - 0.5) * t * 0.9 + ((r >>> 8) % 3) * 0.2 - 0.2, 0.15 + j * 0.1, y - cz + ((r >>> 11) % 3) * 0.25 - 0.25));
      }
    }
    const bolas = mergeGeometries(piezas.map((g) => g.toNonIndexed().deleteAttribute('uv') as BufferGeometry))!;
    for (const g of piezas) g.dispose();
    const mallas: Mesh[] = [new Mesh(superficie, this.liso('#FFFFFF', { rebote: 0.4, especular: 0.02 }, attribute('color', 'vec3'))), new Mesh(bolas, this.liso('#FFFFFF', { rebote: 0.35, especular: 0.02 }))];
    // Las otras islas, asomando por encima de las nubes hacia el norte (la cámara mira al norte): La Palma,
    // larga, al noroeste; La Gomera, redonda y baja, al oeste; Gran Canaria, al este. Las tiñe la niebla.
    const islas: [x: number, z: number, ancho: number, alto: number, largo: number][] = [
      [-62, -46, 13, 7, 2.4],
      [-40, -30, 10, 4.2, 1.1],
      [58, -42, 14, 5.5, 1.2],
    ];
    const rocas = this.liso('#8C93AE', { rebote: 0.25 });
    const pies: BufferGeometry[] = [];
    for (const [ix, iz, ancho, altoIsla, largo] of islas) {
      const g = new IcosahedronGeometry(1, 2).scale(ancho, altoIsla, ancho * largo).rotateY(0.4);
      const isla = new Mesh(g, rocas);
      isla.position.set(ix, -altoIsla * 0.35, iz);
      mallas.push(isla);
      // Un corro de nubes al pie, para que no parezca que flota (probador y capturas, 2026-12-15).
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.4;
        const t = ancho * (0.32 + (i % 3) * 0.08);
        const [ex, ez] = [Math.cos(a) * ancho * 0.95, Math.sin(a) * ancho * largo * 0.95];
        pies.push(new IcosahedronGeometry(t, 1).scale(1.5, 0.5, 1).translate(ix + ex * Math.cos(0.4) + ez * Math.sin(0.4), 0.2, iz - ex * Math.sin(0.4) + ez * Math.cos(0.4)));
      }
    }
    const corro = mergeGeometries(pies.map((g) => g.toNonIndexed().deleteAttribute('uv') as BufferGeometry))!;
    for (const g of pies) g.dispose();
    mallas.push(new Mesh(corro, this.liso('#FFFFFF', { rebote: 0.35, especular: 0.02 })));
    for (const malla of mallas) {
      malla.position.x += cx;
      malla.position.y += alto;
      malla.position.z += cz;
      malla.visible = false;
      this.anadir(malla, false);
      this.mares.push({ zona, malla });
    }
  }

  private liso(color: string, op: ConstructorParameters<typeof MaterialDiorama>[0] = {}, colorNodo?: ConstructorParameters<typeof MaterialDiorama>[1]): MaterialDiorama {
    const mat = new MaterialDiorama({ color, bordes: [-0.02, 0.32], rebote: 0.1, ...op }, colorNodo);
    this.materiales.push(mat);
    return mat;
  }

  private subirTapa(k: number, y: number): void {
    this.tapas.set(k, Math.max(this.tapas.get(k) ?? -Infinity, y));
  }

  private anadir(malla: Mesh, sombra = true): Mesh {
    malla.castShadow = sombra;
    malla.receiveShadow = true;
    this.ctx.escena.add(malla);
    this.mallas.push(malla);
    if (!this.geometrias.includes(malla.geometry)) this.geometrias.push(malla.geometry);
    return malla;
  }

  private instanciar(g: BufferGeometry, mat: Material, matrices: Matrix4[], sombra = true): InstancedMesh {
    const im = new InstancedMesh(g, mat, matrices.length);
    matrices.forEach((mt, i) => im.setMatrixAt(i, mt));
    im.computeBoundingSphere();
    this.anadir(im, sombra);
    return im;
  }

  /**
   * Cada edificio a la medida de su solar y apoyado en el suelo. Las casas, refugios y tiendas
   * son casas canarias, del estilo de su zona. El museo es de una planta y el gimnasio, una
   * casona de balcones con azotea; el faro, una torre blanca con bandas rojas. Todas las puertas
   * dan al sur, hacia la cámara (lo comprueba una prueba del mapa).
   */
  private colocarEdificios(): void {
    const m = this.partida.mundo;
    for (const zona of m.zonas.keys()) {
      for (const e of edificios(m, zona)) {
        const xs = e.casillas.map((k) => deClave(k)[0]);
        const ys = e.casillas.map((k) => deClave(k)[1]);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
        const cz = (Math.min(...ys) + Math.max(...ys)) / 2;
        const base = alturaSuelo(m.casillas.get(e.casillas[0])!.h);
        // El bar es una tienda por fuera, pero sin el azul ni la bolsa de las tiendas.
        const sala = e.puertas.length ? this.partida.salaDePuerta(e.puertas[0]) : undefined;
        const uso = e.tipo === 'S' && sala?.startsWith('bar') ? 'bar' : USO_CASA[e.tipo];
        if (e.tipo === 'M' && !e.puertas.length) {
          // Un edificio de Meshy, si el solar tiene uno (el auditorio, la catedral de La Laguna...).
          const z = m.zonas.get(zona)!;
          const meshy = EDIFICIOS_MESHY[claveEdificio(zona, Math.min(...xs) - z.origen.x, Math.min(...ys) - z.origen.y)];
          if (meshy) {
            this.colocarMeshy(meshy.modelo, e, cx, cz, base);
            continue;
          }
          // Un museo sin puerta es la iglesia del pueblo (Betancuria): no se entra.
          const geometria = iglesia(e.ancho, e.fondo);
          const templo = new Mesh(geometria, this.materialColores);
          templo.position.set(cx, base, cz);
          this.anadir(templo);
          for (const k of e.casillas) this.subirTapa(k, base + geometria.boundingBox!.max.y);
          continue;
        }
        if (uso) {
          // La puerta, centrada en sus casillas y del ancho de todas (el gimnasio tiene dos).
          const xsPuerta = e.puertas.map((k) => deClave(k)[0]);
          const puerta = xsPuerta.length ? (Math.min(...xsPuerta) + Math.max(...xsPuerta)) / 2 - cx : 0;
          const huecosPuerta = xsPuerta.length ? Math.max(...xsPuerta) - Math.min(...xsPuerta) + 1 : 1;
          // La torre de la Liga: sus pisos apilados (data/edificios-meshy.ts).
          const torre = sala && TORRES_MESHY[sala];
          if (torre) {
            this.colocarTorre(torre, e, cx, cz, base);
            continue;
          }
          // Tiendas, refugios y gimnasios de Meshy (EDIFICIOS.md), con la puerta pintada en el centro
          // de la fachada.
          const modelo =
            (sala && SALAS_MESHY[sala]) ??
            (uso === 'tienda'
              ? ((sala && TIENDAS_PROPIAS[sala]) ?? TIENDAS_MESHY[pseudo(e.casillas[0]) % TIENDAS_MESHY.length])
              : uso === 'refugio'
                ? REFUGIO_MESHY
                : uso === 'gimnasio'
                  ? GIMNASIOS_MESHY[m.zonas.get(zona)!.gimnasio ?? m.isla.gimnasio ?? '']
                  : undefined);
          if (modelo) {
            this.colocarMeshy(modelo, e, cx, cz, base, puerta);
            continue;
          }
          const deZona = estiloDe(m.zonas.get(zona)!);
          // El museo, de una planta: de dos tapaba al jugador al empezar (probador, 2026-11-08).
          // El gimnasio, con azotea: más bajo, para no tapar tanto el camino de detrás, y con el
          // emblema de su tipo pintado (Roca en Lanzarote).
          const estilo: Omit<OpcionesCasa, 'ancho' | 'fondo'> =
            uso === 'museo'
              ? { estilo: deZona.estilo === 'lanzarote' ? 'lanzarote' : 'rural', techo: 'teja' }
              : uso === 'gimnasio'
                ? { estilo: 'balcones', blanca: deZona.blanca, techo: 'azotea', emblema: emblemaDe(m.zonas.get(zona)!.gimnasio ?? m.isla.gimnasio) }
                : deZona;
          const geometria = casaCanaria({ ...estilo, uso, ancho: e.ancho, fondo: e.fondo, puerta, huecosPuerta, semilla: pseudo(e.casillas[0]) });
          const casa = new Mesh(geometria, this.materialColores);
          casa.position.set(cx, base, cz);
          this.anadir(casa);
          for (const k of e.casillas) this.subirTapa(k, base + geometria.boundingBox!.max.y);
          continue;
        }
        if (e.tipo === 'J') {
          // La boca de la cueva (Ajuy): un risco con su arco, que tapa lo de detrás como una casa.
          const puerta = e.puertas.length ? deClave(e.puertas[0])[0] - cx : 0;
          const geometria = bocaCueva(e.ancho, e.fondo, puerta, pseudo(e.casillas[0]));
          geometria.computeBoundingBox();
          const risco = new Mesh(geometria, this.materialColores);
          risco.position.set(cx, base, cz);
          this.anadir(risco);
          for (const k of e.casillas) this.subirTapa(k, base + geometria.boundingBox!.max.y);
          continue;
        }
        if (e.tipo === '@') {
          // Las cúpulas del observatorio del Roque de los Muchachos (La Palma).
          const geometria = observatorio(Math.min(e.ancho, e.fondo));
          const cupula = new Mesh(geometria, this.materialColores);
          cupula.position.set(cx, base, cz);
          this.anadir(cupula);
          for (const k of e.casillas) this.subirTapa(k, base + geometria.boundingBox!.max.y);
          continue;
        }
        if (e.tipo !== 'F') continue;
        const geometria = faro();
        const torre = new Mesh(geometria, this.materialColores);
        torre.position.set(cx, base, cz);
        this.anadir(torre);
        for (const k of e.casillas) this.subirTapa(k, base + geometria.boundingBox!.max.y);
      }
    }
  }

  /** Plantas, rocas, muros, volcanes y nubes del kit, instanciados por trozos de la isla. */
  private colocarNaturaleza(cumbre: Map<number, number>): void {
    const m = this.partida.mundo;
    const grupos = new Map<string, { nombre: string; matrices: Matrix4[] }>();
    const q = new Quaternion();
    const eje = new Vector3(0, 1, 0);
    /**
     * Coloca una variante del kit (con la base en el origen) a su escala, igual en los tres ejes o
     * una por eje; devuelve su altura máxima.
     */
    const colocarKit = (tipo: PiezaKit, r: number, x: number, y: number, altura: number, escala: number | Vector3, giro: number, trozo = TROZO): number => {
      const nombre = `${tipo}_${r % VARIANTES[tipo]}`;
      const g = this.pieza(nombre);
      q.setFromAxisAngle(eje, giro);
      const e = typeof escala === 'number' ? new Vector3(escala, escala, escala) : escala;
      const mt = new Matrix4().compose(new Vector3(x, altura, y), q, e);
      const id = `${nombre}:${Math.floor(x / trozo)},${Math.floor(y / trozo)}:${trozo}`;
      const grupo = grupos.get(id) ?? { nombre, matrices: [] };
      grupo.matrices.push(mt);
      grupos.set(id, grupo);
      return altura + g.boundingBox!.max.y * e.y;
    };

    const sueltos: { animal: Suelto; x: number; z: number; y: number; giro: number; r: number }[] = [];
    /** Las casillas de lava viva (la cumbre del Teide): una malla con la lava de Meshy, que corre. */
    const lavaViva: BufferGeometry[] = [];
    for (const [k, cm] of m.casillas) {
      const [x, y] = deClave(k);
      const r = pseudo(k);
      const suelo = alturaSuelo(cm.h);
      const dx = ((r >>> 8) % 5) * 0.04 - 0.08;
      const dz = ((r >>> 12) % 5) * 0.04 - 0.08;
      const giro = ((r >>> 16) % 6) * (Math.PI / 3);
      const zona = m.zonas.get(cm.zona)!;
      if (cm.c === 'T' && zona.arboles === 'laurel') {
        // Laureles de la laurisilva. Los que tienen un camino justo al norte son bajos: si no,
        // con la cámara a 50° tapan la última fila del camino.
        const orilla = TRANSITABLES.has(m.casillas.get(clave(x, y - 1))?.c ?? '');
        const escala = orilla ? 0.5 : 0.85 + ((r >>> 4) & 3) * 0.07;
        this.subirTapa(k, colocarKit('laurel', r, x + dx, y + dz, suelo, escala, giro));
      } else if (cm.c === 'T' && zona.arboles === 'almendro') {
        // Almendros en flor (las cumbres de Gran Canaria).
        this.subirTapa(k, colocarKit('almendro', r, x + dx, y + dz, suelo, 0.95 + ((r >>> 4) & 3) * 0.08, giro));
      } else if (cm.c === 'T' && zona.arboles === 'pino') {
        // Pinos canarios (el pinar de Tamadaba).
        this.subirTapa(k, colocarKit('pino', r, x + dx, y + dz, suelo, 0.9 + ((r >>> 4) & 3) * 0.08, giro));
      } else if (cm.c === 'T') {
        // Si no, palmeras canarias.
        this.subirTapa(k, colocarKit('palmera', r, x + dx, y + dz, suelo, 0.9 + ((r >>> 4) & 3) * 0.07, giro));
      } else if (cm.c === 'b') {
        this.subirTapa(k, colocarKit('platanera', r, x + dx, y + dz, suelo, 0.9 + ((r >>> 4) & 7) * 0.04, giro));
      } else if (cm.c === 'Y') {
        this.subirTapa(k, colocarKit('drago', r, x, y, suelo, 1, giro));
      } else if (cm.c === 'V' && zona.vid === 'espaldera') {
        // En filas de este a oeste, sin giro: las casillas seguidas hacen una fila larga.
        this.subirTapa(k, colocarKit('espaldera', r, x, y, suelo, 1, 0));
      } else if (cm.c === 'V') {
        this.subirTapa(k, colocarKit('vid', r, x, y, suelo, 1, (r % 3) * 0.2 - 0.2));
      } else if (cm.c === 'Z') {
        // La marquesina de la guagua, de frente a la cámara.
        this.subirTapa(k, colocarKit('parada', r, x, y, suelo, 1, 0));
      } else if (cm.c === '-' && r % 3 === 0) {
        // En el cauce seco del barranco, algún canto grande o una tabaiba.
        colocarKit(r & 64 ? 'tabaiba' : 'roca', r >>> 5, x + dx, y + dz, alturaCara(cm, undefined), 0.6, giro);
      } else if (cm.c === 'O') {
        this.subirTapa(k, colocarKit('sombrilla', r, x, y, suelo, 1, 0));
      } else if (cm.c === 't') {
        colocarKit('toalla', r, x, y, suelo, 1, 0);
      } else if (cm.c === 'E') {
        colocarKit('estatua', r, x, y, suelo, 1, 0);
      } else if (cm.c === 'g') {
        colocarKit('grabado', r, x, y, suelo, 1, 0);
      } else if (cm.c === '~' && zona.clima === 'viento' && r % 17 === 0) {
        // Las cometas de kitesurf de Sotavento, sobre el mar: la playa del viento.
        colocarKit('cometa', r, x, y, NIVEL_MAR - 0.02, 1, (r % 4) * 0.3 - 0.45);
      } else if (cm.c === 'f') {
        this.subirTapa(k, colocarKit('escultura', r, x, y, suelo, 1, 0));
      } else if (cm.c === 'I') {
        this.subirTapa(k, colocarKit('roque', r, x, y, suelo, 1, 0));
      } else if (cm.c === 'x' && r % 2 === 0) {
        // El mar de nubes: nubes bajas sobre un suelo blanco, por debajo de la cumbre.
        colocarKit('nube', r, x + dx * 3, y + dz * 3, suelo + 0.25, 1.5 + (r % 3) * 0.3, giro);
      } else if (cm.c === 'N') {
        // Los molinos miran al sur, a la cámara, con las aspas de frente.
        this.subirTapa(k, colocarKit('molino', r, x, y, suelo, 1, 0));
      } else if (cm.c === 'A' || cm.c === '$') {
        sueltos.push({ animal: cm.c === 'A' ? 'cabra' : 'camello', x: x + dx, z: y + dz, y: suelo, giro, r });
      } else if (cm.c === 's') {
        // La puerta del Sello, de frente a la cámara (sin giro).
        this.subirTapa(k, colocarKit('sello', r, x, y, suelo, 1.2, 0));
      } else if (cm.c === 'r' || cm.c === 'y') {
        // La romería: carretas y yuntas en fila hacia el este (+x), sin giro ni desplazamiento al azar:
        // la lanza de cada carreta tiene que llegar a su yunta.
        // Algo más grandes que una casilla: a la altura de la cámara, a tamaño real no se leían.
        if (cm.c === 'r') this.subirTapa(k, colocarKit('carreta', r, x, y, suelo, 1.3, 0));
        else {
          // La yunta: dos bueyes de Meshy lado a lado, mirando a +x, con la lanza de la carreta detrás.
          // Adelantados, para que la grupa no se meta en la caja de la carreta (probador, 2026-12-09).
          for (const lado of [-0.34, 0.34]) sueltos.push({ animal: 'buey', x: x + 0.4, z: y + lado, y: suelo, giro: 0, r });
          this.subirTapa(k, suelo + 0.9);
        }
      } else if (cm.c === 'K') {
        // Las crestas de las dunas: un lomo redondo por casilla, de altura algo distinta, estirado
        // hacia las crestas vecinas para que la fila se lea como un lomo seguido y no como bolas.
        const esK = (a: number, b: number) => m.casillas.get(clave(a, b))?.c === 'K';
        const ex = esK(x - 1, y) && esK(x + 1, y) ? 1.3 : 1;
        const ez = esK(x, y - 1) && esK(x, y + 1) ? 1.3 : 1;
        this.subirTapa(k, colocarKit('duna', r, x, y, suelo, new Vector3(ex, 0.8 + ((r >>> 4) & 3) * 0.06, ez), 0));
      } else if (cm.c === 'U') {
        this.subirTapa(k, colocarKit('tunera', r, x + dx, y + dz, suelo, 1 + ((r >>> 4) & 3) * 0.1, giro));
      } else if (cm.c === 'L' && zona.lava === 'viva') {
        lavaViva.push(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, alturaCara(cm, undefined) + 0.01, y));
      } else if (cm.c === 'L' && r % 6 === 0) {
        // En las coladas, alguna escoria o roca suelta sobre las lajas.
        colocarKit(r & 64 ? 'escoria' : 'roca', r >>> 5, x + dx, y + dz, alturaCara(cm, undefined), 0.8, giro);
      } else if (cm.c === '#') {
        let tipo = repartir(RISCO[zona.flora ?? 'seca'], r >>> 3);
        if (!tipo) {
          // Junto a la roca desnuda, alguna gallotia tomando el sol: en el suelo de al lado, pegada a la
          // roca y a lo largo de ella (autor, 2026-12-09: «en el suelo pegadas a la roca y ya»).
          if ((r >>> 7) % CADA_RISCO === 0) {
            for (let i = 0; i < 4; i++) {
              const [ox, oz] = LADOS[(i + (r & 3)) % 4];
              const vecina = m.casillas.get(clave(x + ox, y + oz));
              if (!vecina || !SUELO_GALLOTIA.has(vecina.c)) continue;
              const giroLado = (ox ? 0 : Math.PI / 2) + ((r >>> 5) & 1) * Math.PI;
              sueltos.push({ animal: 'gallotia', x: x + ox * 0.62, z: y + oz * 0.62, y: alturaCara(vecina, undefined), giro: giroLado, r });
              break;
            }
          }
          continue;
        }
        // Con un camino justo al norte, solo piedras bajas: un cardón o un arbusto encima de la roca
        // tapa a quien pasa por delante (en Radazul, en la salida de La Matanza; probador, 2026-12-02).
        const orilla = TRANSITABLES.has(m.casillas.get(clave(x, y - 1))?.c ?? '');
        if (orilla && !BAJAS_RISCO.has(tipo)) tipo = 'roca';
        const [min, max] = orilla ? [0.6, 0.85] : (ESCALA_RISCO[tipo] ?? [1, 1]);
        const escala = min + (((r >>> 20) & 15) / 15) * (max - min);
        this.subirTapa(k, colocarKit(tipo, r >>> 5, x + dx, y + dz, alturaCara(cm, undefined), escala, giro));
      } else if (cm.c === '=') {
        const horizontal = m.casillas.get(clave(x - 1, y))?.c === '=' || m.casillas.get(clave(x + 1, y))?.c === '=';
        const arriba = colocarKit('muro', r, x, y, suelo, 1, horizontal ? 0 : Math.PI / 2);
        this.subirTapa(k, arriba);
        // Las gallotias viven en los muros de piedra seca: a lo largo del muro, hacia un lado u otro.
        if ((r >>> 7) % CADA_MURO === 0) sueltos.push({ animal: 'gallotia', x, z: y, y: arriba, giro: (horizontal ? 0 : Math.PI / 2) + (r & 1) * Math.PI, r });
      } else if (cm.c === '%') {
        const horizontal = m.casillas.get(clave(x - 1, y))?.c === '%' || m.casillas.get(clave(x + 1, y))?.c === '%';
        this.subirTapa(k, colocarKit('ruina', r, x, y, suelo, 1, horizontal ? 0 : Math.PI / 2));
      } else if (cm.c === '^') {
        const horizontal = m.casillas.get(clave(x - 1, y))?.c === '^' || m.casillas.get(clave(x + 1, y))?.c === '^';
        this.subirTapa(k, colocarKit('ruina', r, x, y, suelo, new Vector3(1, RUINA_BAJA, 1), horizontal ? 0 : Math.PI / 2));
      }
    }
    // Conos volcánicos dentro de las zonas (Q): cada grupo de casillas es un volcán a su medida,
    // para que las Montañas del Fuego tengan montañas que se ven desde el camino (probador,
    // 2026-11-10). Más alto cuanto más grande; la silueta del jugador sabe hasta dónde tapa.
    // El barco de línea en cada grupo de `B`, flotando, paralelo al muelle y sin pisarlo (sitioBarco).
    for (const grupo of gruposDe(m, 'B')) {
      const b = sitioBarco(grupo.map(deClave), (x, y) => m.casillas.get(clave(x, y))?.c === 'P', (x, y) => AGUA_BARCO.has(m.casillas.get(clave(x, y))?.c));
      sueltos.push({ animal: 'barco', x: b.x, z: b.z, y: NIVEL_MAR - 0.12, giro: b.aLoLargoDeZ ? Math.PI / 2 : 0, r: pseudo(grupo[0]) });
    }
    // La guagua aparcada en cada grupo de `&` (junto a la parada), a lo largo del grupo, con el
    // morro hacia el este o hacia el sur.
    for (const grupo of gruposDe(m, '&')) {
      const xs = grupo.map((k) => deClave(k)[0]);
      const ys = grupo.map((k) => deClave(k)[1]);
      const ancho = Math.max(...xs) - Math.min(...xs) + 1;
      const fondo = Math.max(...ys) - Math.min(...ys) + 1;
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cz = (Math.min(...ys) + Math.max(...ys)) / 2;
      const suelo = alturaSuelo(m.casillas.get(grupo[0])!.h);
      for (const k of grupo) this.subirTapa(k, suelo + 1.35);
      sueltos.push({ animal: 'guagua', x: cx, z: cz, y: suelo, giro: fondo > ancho ? -Math.PI / 2 : 0, r: pseudo(grupo[0]) });
    }
    this.colocarSueltos(sueltos);
    if (lavaViva.length) {
      const g = mergeGeometries(lavaViva);
      for (const c of lavaViva) c.dispose();
      const lava = materialLava();
      this.materiales.push(lava);
      this.anadir(new Mesh(g, lava), false);
    }
    // Las piezas de lava de Meshy de las zonas (el lago del cráter de la cumbre), sobre su casilla.
    for (const p of PIEZAS_LAVA) {
      const z = m.zonas.get(p.donde);
      const cm = z && m.casillas.get(clave(z.origen.x + Math.floor(p.x), z.origen.y + Math.floor(p.y)));
      if (!z || !cm) continue;
      void piezaLava(p.modelo, p.ancho, p.fondo, p.giro).then(({ raiz, materiales }) => {
        if (this.desmontado) return;
        raiz.position.set(z.origen.x + p.x, alturaCara(cm, undefined), z.origen.y + p.y);
        this.ctx.escena.add(raiz);
        this.modelos.push(raiz);
        this.materiales.push(...materiales);
      });
    }
    for (const grupo of gruposDe(m, 'Q')) {
      const xs = grupo.map((k) => deClave(k)[0]);
      const ys = grupo.map((k) => deClave(k)[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const ancho = x1 - x0 + 1;
      const fondo = y1 - y0 + 1;
      const cx = (x0 + x1) / 2;
      const cz = (y0 + y1) / 2;
      const base = Math.min(...grupo.map((k) => alturaSuelo(m.casillas.get(k)!.h)));
      const r = pseudo(grupo[0]);
      // Algo más ancho que su solar, para que la falda tape las esquinas y no quede un cuadro.
      const [rx, rz] = [(ancho / 2) * 1.15, (fondo / 2) * 1.15];
      const escala = new Vector3(rx, ((ancho + fondo) / 2) * 0.42, rz);
      const cima = colocarKit('volcan', r, cx, cz, base, escala, 0) - base;
      for (const k of grupo) {
        const [x, y] = deClave(k);
        const d = Math.hypot((x - cx) / rx, (y - cz) / rz);
        this.subirTapa(k, base + cima * Math.min(1, Math.max(0, (1 - d) / (1 - BOCA_VOLCAN))));
      }
    }
    // Volcanes sobre las cumbres: pequeños y a más de tres casillas de las zonas, para que no se
    // monten sobre los caminos ni tapen al jugador. Con la silueta de Lanzarote hay mucha tierra:
    // van más separados y todos en una sola malla (por trozos costaban 70 llamadas de dibujo más).
    // Los islotes (Lobos) llevan su volcán en medio, para que se lean como isla y no como bloques.
    for (const pol of m.isla.islotes ?? []) {
      const cx = pol.reduce((a, [x]) => a + x, 0) / pol.length;
      const cz = pol.reduce((a, [, y]) => a + y, 0) / pol.length;
      const k = clave(Math.round(cx), Math.round(cz));
      const h = cumbre.get(k);
      if (h === undefined) continue;
      colocarKit('volcan', pseudo(k), cx, cz, alturaSuelo(h), new Vector3(2.2, 1.1, 1.8), 0);
    }
    const volcanes: BufferGeometry[] = [];
    const cercaDeZona = (x: number, y: number, radio: number): boolean => {
      for (let dy = -radio; dy <= radio; dy++) {
        for (let dx = -radio; dx <= radio; dx++) if (m.casillas.has(clave(x + dx, y + dy))) return true;
      }
      return false;
    };
    for (const [k, h] of cumbre) {
      const [x, y] = deClave(k);
      if (x % 5 !== 0 || y % 5 !== 0) continue;
      const r = pseudo(k);
      if (r % 3 === 0) continue;
      const px = x + ((r >>> 4) % 3) - 1;
      const py = y + ((r >>> 6) % 3) - 1;
      const escala = 1.3 + ((r >>> 8) % 4) * 0.25;
      if (!cumbre.has(clave(px, py)) || cercaDeZona(px, py, Math.ceil(escala) + 3)) continue;
      q.setFromAxisAngle(eje, (r % 6) * (Math.PI / 3));
      const mt = new Matrix4().compose(new Vector3(px, alturaSuelo(h) - 0.2, py), q, new Vector3(escala, escala, escala));
      volcanes.push(this.pieza(`volcan_${r % VARIANTES.volcan}`).clone().applyMatrix4(mt));
    }
    if (volcanes.length) {
      const g = mergeGeometries(volcanes, false);
      for (const v of volcanes) v.dispose();
      if (g) this.anadir(new Mesh(g, this.materialColores));
    }
    if (m.isla.bosque) this.colocarBosque(cumbre, cercaDeZona);
    this.colocarGuirnaldas();
    // Algunas nubes sobre el mar del norte. Solo allí: con la cámara mirando al norte, una nube
    // a 10 de altura tapa lo que hay unas 8 casillas al norte de ella (tapaban la zona inicial).
    for (let i = 0; i < 8; i++) {
      const r = pseudo(i * 7919 + 13);
      colocarKit('nube', r, -12 + (r % (m.ancho + 24)), -6 - ((r >>> 9) % 10), 9 + (r % 4), 2.3 + (r % 3) * 0.4, 0, TROZO_GRANDE);
    }
    for (const g of grupos.values()) this.instanciar(this.pieza(g.nombre), this.materialColores, g.matrices);
  }

  /**
   * Las guirnaldas de banderitas de las fiestas (la plaza de Tegueste el día de la romería; probador,
   * 2026-12-02: «la plaza no parece de fiesta»): un cordel combado de punto a punto, colgado a la
   * altura de las copas, con banderitas de colores, y un mástil en cada extremo (los laureles de
   * las esquinas de la plaza son bajos: sin mástil, colgaban del aire). Todo en una malla y sin
   * tapa: son finas.
   */
  private colocarGuirnaldas(): void {
    const m = this.partida.mundo;
    const M = new Montaje();
    const colores = ['#D7263D', '#F4C430', '#2E86DE', '#2EAD5B', '#F7F4EC'];
    const arriba = new Vector3(0, 1, 0);
    const q = new Quaternion();
    let n = 0;
    const mastiles = new Set<number>();
    for (const z of m.zonas.values()) {
      for (const [x1, y1, x2, y2] of z.guirnaldas ?? []) {
        const extremo = (x: number, y: number) => {
          const gx = z.origen.x + x;
          const gy = z.origen.y + y;
          return new Vector3(gx, alturaSuelo(m.casillas.get(clave(gx, gy))?.h ?? 0) + ALTO_GUIRNALDA, gy);
        };
        const a = extremo(x1, y1);
        const b = extremo(x2, y2);
        for (const e of [a, b]) {
          const k = clave(e.x, e.z);
          if (mastiles.has(k)) continue;
          mastiles.add(k);
          const pie = e.y - ALTO_GUIRNALDA;
          M.pon(new CylinderGeometry(0.035, 0.05, ALTO_GUIRNALDA + 0.1, 6).translate(e.x, pie + (ALTO_GUIRNALDA + 0.1) / 2, e.z), '#F2EEE4');
          M.pon(new SphereGeometry(0.07, 8, 6).translate(e.x, e.y + 0.14, e.z), '#D7263D');
        }
        const largo = a.distanceTo(b);
        const punto = (t: number) => a.clone().lerp(b, t).setY(a.y + (b.y - a.y) * t - COMBA_GUIRNALDA * 4 * t * (1 - t));
        const tramos = Math.ceil(largo * 2);
        for (let i = 0; i < tramos; i++) {
          const p = punto(i / tramos);
          const s = punto((i + 1) / tramos);
          const d = s.clone().sub(p);
          const g = new CylinderGeometry(0.012, 0.012, d.length(), 3);
          g.applyQuaternion(q.setFromUnitVectors(arriba, d.normalize()));
          M.pon(g.translate((p.x + s.x) / 2, (p.y + s.y) / 2, (p.z + s.z) / 2), '#EDE6D6');
        }
        const banderas = Math.floor(largo / 0.32);
        for (let i = 1; i < banderas; i++) {
          const p = punto(i / banderas);
          M.pon(new ConeGeometry(0.08, 0.18, 3).rotateX(Math.PI).translate(p.x, p.y - 0.09, p.z), colores[(i + n) % colores.length]!);
        }
        n++;
      }
    }
    if (n) this.anadir(new Mesh(M.fusionar(), this.materialColores));
  }

  /**
   * El pinar sobre la tierra de la silueta (Tenerife): un pino cada tres casillas más o menos, lejos
   * de las zonas para no tapar sus caminos (al sur de una zona, un pino tapa las filas de detrás:
   * ahí, más lejos todavía). Todo en una malla, de pinos de pocas caras: son cientos.
   */
  private colocarBosque(cumbre: Map<number, number>, cercaDeZona: (x: number, y: number, radio: number) => boolean): void {
    const m = this.partida.mundo;
    const pinos: BufferGeometry[] = [];
    const q = new Quaternion();
    const eje = new Vector3(0, 1, 0);
    const zonaAlNorte = (x: number, y: number): boolean => {
      for (let dy = 1; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) if (m.casillas.has(clave(x + dx, y - dy))) return true;
      return false;
    };
    for (const [k, h] of cumbre) {
      const [x, y] = deClave(k);
      if (x % 3 !== 0 || y % 3 !== 0) continue;
      const r = pseudo(k);
      if (r % 5 === 0) continue;
      const px = x + (((r >>> 4) % 5) - 2) * 0.35;
      const py = y + (((r >>> 7) % 5) - 2) * 0.35;
      if (cercaDeZona(Math.round(px), Math.round(py), 1) || zonaAlNorte(Math.round(px), Math.round(py))) continue;
      const escala = 0.9 + ((r >>> 10) % 5) * 0.12;
      q.setFromAxisAngle(eje, (r % 6) * (Math.PI / 3));
      const mt = new Matrix4().compose(new Vector3(px, alturaSuelo(h), py), q, new Vector3(escala, escala, escala));
      pinos.push(this.pieza(`pinoLejano_${r % VARIANTES.pinoLejano}`).clone().applyMatrix4(mt));
    }
    if (!pinos.length) return;
    const g = mergeGeometries(pinos, false);
    for (const p of pinos) p.dispose();
    if (g) this.anadir(new Mesh(g, this.materialColores));
  }

  /** Abre los pasos cumplidos y quita los objetos recogidos. Solo trabaja cuando algo cambia. */
  private sincronizar(): void {
    const e = this.partida.estado;
    if (this.pasos.length && e.condiciones.length !== this.vistoCondiciones) {
      this.vistoCondiciones = e.condiciones.length;
      const m = this.partida.mundo;
      for (const g of this.pasos) {
        g.claves.forEach((k, i) => {
          const cond = cierreEn(m, k)?.condicion;
          const abierto = cond !== undefined && e.condiciones.includes(cond);
          g.malla.setMatrixAt(i, abierto ? OCULTA : g.matrices[i]);
        });
        g.malla.instanceMatrix.needsUpdate = true;
      }
    }
    if (this.objetos.length && e.recogidos.length !== this.vistoRecogidos) {
      this.vistoRecogidos = e.recogidos.length;
      for (const g of this.objetos) {
        g.ids.forEach((id, i) => g.malla.setMatrixAt(i, e.recogidos.includes(id) ? OCULTA : g.matrices[i]));
        g.malla.instanceMatrix.needsUpdate = true;
      }
    }
  }

  /** Al entrar en una zona con mar de nubes, esconde lo que queda fuera de ella; al salir, lo devuelve. */
  private esconderBajoLasNubes(): void {
    const zona = this.partida.estado.zona;
    const nubes = this.mares.some((n) => n.zona === zona) ? zona : null;
    if (nubes === this.zonaNubes) return;
    for (const o of this.escondidas) o.visible = true;
    this.escondidas = [];
    this.zonaNubes = nubes;
    // La niebla, más lejos sobre las nubes: a la distancia normal, el mar de nubes era una bruma melocotón.
    const niebla = this.ctx.escena.fog as Fog | null;
    if (niebla) {
      this.nieblaNormal ??= [niebla.near, niebla.far];
      [niebla.near, niebla.far] = nubes ? [this.nieblaNormal[0] * 1.8, this.nieblaNormal[1] * 1.8] : this.nieblaNormal;
    }
    const z = nubes ? this.partida.mundo.zonas.get(nubes) : undefined;
    if (!z) return;
    const ancho = Math.max(...z.mapa.map((f) => f.length));
    const dentro = new Box3(new Vector3(z.origen.x - 1, -100, z.origen.y - 1), new Vector3(z.origen.x + ancho, 100, z.origen.y + z.mapa.length));
    const mares = new Set<Object3D>(this.mares.map((n) => n.malla));
    const caja = new Box3();
    for (const o of [...this.mallas, ...this.modelos]) {
      if (!o.visible || mares.has(o)) continue;
      const im = o as InstancedMesh;
      if (im.isInstancedMesh) {
        im.computeBoundingBox();
        caja.copy(im.boundingBox!).applyMatrix4(im.matrixWorld);
      } else caja.setFromObject(o);
      if (caja.isEmpty() || caja.intersectsBox(dentro)) continue;
      o.visible = false;
      this.escondidas.push(o);
    }
  }

  actualizar(dt: number): void {
    this.sincronizar();
    for (const n of this.mares) n.malla.visible = this.partida.estado.zona === n.zona;
    this.esconderBajoLasNubes();
    for (const m of this.mezcladores) m.update(dt);
    if (!this.objetos.length) return;
    this.reloj += dt;
    const recogidos = this.partida.estado.recogidos;
    for (const g of this.objetos) {
      g.ids.forEach((id, i) => {
        if (recogidos.includes(id)) return;
        const sube = 0.07 + Math.sin(this.reloj * 2.4 + i) * 0.07;
        this.giroObjeto.makeRotationY(this.reloj * 1.2 + i);
        this.flota.makeTranslation(0, sube, 0).multiply(g.matrices[i]).multiply(this.giroObjeto);
        g.malla.setMatrixAt(i, this.flota);
      });
      g.malla.instanceMatrix.needsUpdate = true;
    }
  }

  /**
   * Un edificio de Meshy (EDIFICIOS.md), entero y sin deformar (salvo lo poco de ESTIRAR), en su
   * solar, apoyado en el suelo y mirando al sur; hasta que carga, el solar queda vacío. Con
   * `puerta` (lo que se aparta del centro la de la casilla), además, apoyado en la fachada del solar
   * y corrido hacia ella la mitad, con el ancho que quede dentro: así su puerta pintada cae a un
   * cuarto de casilla de la de verdad (las tiendas de 4 la tienen en la segunda) sin salirse.
   */
  private colocarMeshy(modelo: string, e: { ancho: number; fondo: number; casillas: readonly number[] }, cx: number, cz: number, base: number, puerta?: number): void {
    void cargarModelo(rutaModelo(`edificios/${modelo}.glb`)).then((gltf) => {
      if (this.desmontado) return;
      const raiz = gltf.scene.clone(true);
      this.materiales.push(...aMaterialDelJuego(raiz));
      const caja = new Box3().setFromObject(raiz);
      // La azotea plana de las tiendas que la tienen mal (data/edificios-meshy.ts): va dentro del
      // modelo, y se escala y se coloca con él. No cuenta para medirlo: se mide antes.
      const plana = AZOTEA_PLANA[modelo];
      if (plana) {
        const geometria = new BoxGeometry(plana.x[1] - plana.x[0], 0.02, plana.z[1] - plana.z[0]);
        this.geometrias.push(geometria);
        const losa = new Mesh(geometria, this.liso(COLORES.azotea));
        losa.position.set((plana.x[0] + plana.x[1]) / 2, plana.alto, (plana.z[0] + plana.z[1]) / 2);
        losa.castShadow = true;
        losa.receiveShadow = true;
        raiz.add(losa);
      }
      const tam = caja.getSize(new Vector3());
      const corrido = puerta === undefined ? 0 : puerta / 2;
      // Los dos grandes de Santa Cruz se estiran algo en ancho y en alto (data/edificios-meshy.ts).
      const [ex, ey] = ESTIRAR[modelo] ?? [1, 1];
      const s = Math.min((e.ancho - 2 * Math.abs(corrido)) / (tam.x * ex), e.fondo / tam.z);
      raiz.scale.set(s * ex, s * ey, s);
      const z = puerta === undefined ? cz - ((caja.min.z + caja.max.z) / 2) * s : cz + e.fondo / 2 - caja.max.z * s;
      raiz.position.set(cx + corrido - ((caja.min.x + caja.max.x) / 2) * s * ex, base - caja.min.y * s * ey, z);
      this.ctx.escena.add(raiz);
      this.modelos.push(raiz);
      for (const k of e.casillas) this.subirTapa(k, base + tam.y * s * ey);
    });
  }

  /**
   * La torre de la Liga: la entrada, que llena el solar con su puerta al frente, y encima los pisos, todos
   * con el mismo eje y cada uno un poco más estrecho; arriba, la corona de oro y el faro.
   */
  private colocarTorre(pisos: readonly PisoTorre[], e: { ancho: number; fondo: number; casillas: readonly number[] }, cx: number, cz: number, base: number): void {
    void Promise.all(pisos.map((p) => cargarModelo(rutaModelo(`edificios/${p.modelo}.glb`)))).then((gltfs) => {
      if (this.desmontado) return;
      let y = base;
      let radios: number[] = [];
      let [ejeX, ejeZ] = [cx, cz];
      gltfs.forEach((gltf, i) => {
        const raiz = gltf.scene.clone(true);
        this.materiales.push(...aMaterialDelJuego(raiz));
        const caja = new Box3().setFromObject(raiz);
        const tam = caja.getSize(new Vector3());
        // El eje del cuerpo de cada piso (sin el porche de la entrada), en unidades del modelo.
        const [dx, dz] = pisos[i].centro ?? [0, 0];
        const centroX = (caja.min.x + caja.max.x) / 2 + dx;
        const centroZ = (caja.min.z + caja.max.z) / 2 + dz;
        let s: number;
        if (i === 0) {
          // La entrada cabe en el solar, con la fachada (y su puerta) en el borde de delante; los demás
          // pisos van sobre el eje de su cuerpo.
          s = Math.min(e.ancho / tam.x, e.fondo / tam.z);
          radios = radiosTorre(pisos, pisos[0].radio * s);
          ejeX = cx - ((caja.min.x + caja.max.x) / 2) * s + centroX * s;
          ejeZ = cz + e.fondo / 2 - caja.max.z * s + centroZ * s;
        } else s = radios[i] / pisos[i].radio;
        raiz.scale.setScalar(s);
        raiz.position.set(ejeX - centroX * s, y - caja.min.y * s, ejeZ - centroZ * s);
        this.ctx.escena.add(raiz);
        this.modelos.push(raiz);
        y += tam.y * s * (1 - TORRE_SOLAPE);
      });
      y = this.coronaTorre(ejeX, y, ejeZ, (radios[pisos.length - 1] * pisos[pisos.length - 1].cima) / pisos[pisos.length - 1].radio);
      for (const k of e.casillas) this.subirTapa(k, y);
    });
  }

  /** La corona de la torre: tejado de oro de ocho lados, aguja y un faro que brilla. Devuelve dónde acaba. */
  private coronaTorre(x: number, y: number, z: number, r: number): number {
    const oro = this.liso('#D9A93A');
    const piezas: [geo: BufferGeometry, mat: Material, alto: number][] = [
      [new CylinderGeometry(r * 1.06, r * 1.06, r * 0.18, 8), oro, r * 0.18],
      [new ConeGeometry(r * 1.02, r * 1.5, 8), this.liso('#2E3A6E'), r * 1.5],
      [new CylinderGeometry(r * 0.08, r * 0.14, r * 0.9, 8), oro, r * 0.9],
    ];
    for (const [geo, mat, alto] of piezas) {
      this.geometrias.push(geo);
      const m = new Mesh(geo, mat);
      m.position.set(x, y + alto / 2, z);
      m.castShadow = true;
      this.anadir(m);
      y += alto * 0.96;
    }
    // El faro: una esfera que no se apaga y un halo sumado a la luz, que se ve desde toda la cumbre.
    const faroGeo = new SphereGeometry(r * 0.22, 16, 12);
    const haloGeo = new SphereGeometry(r * 0.6, 16, 12);
    const faroMat = new MeshBasicNodeMaterial({ color: '#FFE9A0' });
    const haloMat = new MeshBasicNodeMaterial({ color: '#FFC94A', transparent: true, opacity: 0.28, depthWrite: false, blending: AdditiveBlending });
    this.geometrias.push(faroGeo, haloGeo);
    this.materiales.push(faroMat, haloMat);
    for (const [geo, mat] of [[faroGeo, faroMat], [haloGeo, haloMat]] as const) {
      const m = new Mesh(geo, mat);
      m.position.set(x, y + r * 0.2, z);
      this.ctx.escena.add(m);
      this.modelos.push(m);
    }
    return y + r * 0.8;
  }

  /**
   * Los modelos sueltos de Meshy (SUELTOS), cada uno cargado una vez: los que comen, con su
   * esqueleto y su animación, desfasada para que no coman a la vez; los demás, quietos.
   */
  private colocarSueltos(lista: readonly { animal: Suelto; x: number; z: number; y: number; giro: number; r: number }[]): void {
    for (const animal of Object.keys(SUELTOS) as Suelto[]) {
      const suyos = lista.filter((a) => a.animal === animal);
      if (!suyos.length) continue;
      const def = SUELTOS[animal];
      void cargarModelo(rutaModelo(def.ruta)).then((gltf) => {
        if (this.desmontado) return;
        // El material del juego, una vez en una copia que sirve de molde: las demás lo comparten.
        const molde = clonarConEsqueleto(gltf.scene);
        this.materiales.push(...aMaterialDelJuego(molde));
        const caja = new Box3().setFromObject(molde);
        const tam = caja.getSize(new Vector3());
        const escala = def.medida / (def.eje === 'alto' ? tam.y : Math.max(tam.x, tam.z));
        // Los modelos de Meshy vienen centrados en su caja: se suben para que pisen el suelo.
        const pies = -caja.min.y * escala;
        const clip = def.clip ? gltf.animations.find((c) => c.name === def.clip) : undefined;
        for (const a of suyos) {
          const raiz = clonarConEsqueleto(molde);
          raiz.scale.setScalar(escala);
          raiz.rotation.y = a.giro + (def.frente ?? 0);
          raiz.position.set(a.x, a.y + pies, a.z);
          raiz.traverse((o) => {
            if ((o as Mesh).isMesh) (o as Mesh).castShadow = true;
          });
          // Que no se pierdan por el borde de la pantalla: la caja de un modelo con esqueleto es la
          // de su pose de reposo, y comiendo baja la cabeza fuera de ella.
          if (clip) raiz.traverse((o) => (o.frustumCulled = false));
          this.ctx.escena.add(raiz);
          this.modelos.push(raiz);
          if (clip) {
            const mezclador = new AnimationMixer(raiz);
            const accion = mezclador.clipAction(clip).setLoop(LoopRepeat, Infinity);
            accion.timeScale = 0.85 + ((a.r >>> 3) % 7) * 0.05;
            accion.play();
            mezclador.setTime(((a.r >>> 9) % 100) / 100 * clip.duration);
            this.mezcladores.push(mezclador);
          }
        }
      });
    }
  }

  dispose(): void {
    this.desmontado = true;
    for (const m of this.mezcladores) m.stopAllAction();
    this.mezcladores = [];
    for (const o of this.modelos) o.removeFromParent();
    for (const m of this.mallas) m.removeFromParent();
    for (const g of this.geometrias) g.dispose();
    for (const m of this.materiales) m.dispose();
  }
}
