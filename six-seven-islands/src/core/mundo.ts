// El mundo lógico por casillas: la isla, sus zonas, qué se pisa y qué no, y las comprobaciones de
// sus reglas (hierba obligatoria, entrenadores que no se pueden esquivar y pasos cerrados). Las
// reglas vienen de Leyendas de Iberia (decisión del autor) y valen para todo el juego.
// Puro: sin DOM, sin Three.js, sin azar y sin importar nada, para que también lo usen las
// herramientas con Node.

/** Una letra por casilla. Los mapas se escriben como texto (ISLA-1.md). */
export const LEYENDA = {
  '.': 'hierba corta',
  ',': 'camino',
  ':': 'tierra',
  _: 'picón',
  '"': 'hierba alta',
  ';': 'malpaís',
  '#': 'roca',
  '~': 'agua',
  T: 'árbol',
  Y: 'drago',
  b: 'platanera',
  '=': 'muro bajo',
  C: 'casa',
  M: 'museo',
  R: 'refugio',
  S: 'tienda',
  G: 'gimnasio',
  F: 'faro',
  d: 'puerta',
  X: 'paso cerrado',
  P: 'muelle',
  B: 'barco',
  // Lanzarote (2026-11-10).
  V: 'viña en su hoyo',
  U: 'tunera',
  L: 'colada de lava',
  u: 'puente de basalto sobre la colada',
  w: 'charco verde',
  a: 'arena de playa',
  Q: 'cono volcánico',
  // Famara (2026-11-11): la playa de los bañistas.
  O: 'sombrilla',
  t: 'toalla',
  // Fuerteventura (2026-11-13): las dunas, donde toda la arena tiene criaturas, sus crestas, que
  // no se pisan, y la estatua que desentierra la arqueóloga.
  D: 'arena de duna',
  K: 'cresta de duna',
  E: 'estatua enterrada',
  // La boca de una cueva en el acantilado (Ajuy): se entra por su puerta, como en un edificio.
  J: 'boca de cueva',
  // El gimnasio de Aire (Fuerteventura): corrientes que empujan hasta chocar y aspas de molino
  // que, al girarlas, cambian hacia dónde sopla una corriente.
  W: 'corriente de viento',
  H: 'aspas de molino',
  g: 'roca grabada',
  f: 'escultura',
  // El kit majorero (Fuerteventura, 2026-11-22): molinos y cabras. No se pisan.
  N: 'molino majorero',
  A: 'cabra',
  /** Los camellos del echadero de las Montañas del Fuego (Lanzarote, 2026-12-09). */
  $: 'camello',
  /** La romería de Tegueste (Tenerife): las carretas adornadas y las yuntas que tiran de ellas. */
  r: 'carreta de romería',
  /** La zona de buceo de Radazul (Tenerife): agua somera que se pisa, con sus salvajes. */
  i: 'agua de buceo',
  /** La puerta del Sello, al pie del Teide (Tenerife): no se pisa; se lee como un letrero. */
  s: 'puerta del Sello',
  y: 'yunta de bueyes',
  // Tenerife, tanda del probador (2026-12-02): la marquesina de la guagua, la guagua aparcada y el
  // cauce seco de un barranco, hundido entre bancales.
  Z: 'parada de guagua',
  '&': 'guagua',
  '-': 'cauce seco de barranco',
  /** El sanatorio de Abades: muro alto de cal, en ruinas y sin techo (el `=` es un murete bajo). */
  '%': 'muro en ruinas',
  /** El mismo, derrumbado hasta la rodilla: por delante y por dentro, para no tapar a quien entra. */
  '^': 'muro en ruinas derrumbado',
  // Gran Canaria (2026-11-22): el Roque Nublo y el mar de nubes que se ve por debajo de las cumbres.
  // Ninguno se pisa.
  I: 'roque',
  x: 'mar de nubes',
  /** La Palma (2026-12-13): las cúpulas del observatorio del Roque de los Muchachos. Sin puerta, como el faro. */
  '@': 'observatorio',
  // Interiores: salas pequeñas aparte (ISLA-1.md, «Decisiones técnicas»).
  m: 'suelo',
  '|': 'pared',
  o: 'mesa',
  h: 'estantería',
  c: 'mostrador',
  k: 'ordenador',
  l: 'cama',
  v: 'maceta',
  e: 'escalera',
  /** El hueco de la escalera en el piso de arriba: por él se baja (autor, 2026-11-19). */
  z: 'escalera que baja',
  j: 'juguetes',
  n: 'cocina',
  q: 'sofá',
  // Gimnasios (2026-11-13): una palanca que abre una compuerta (no se pisa; se usa con A).
  p: 'palanca',
  // Interiores con cosas (PLAN-INTERIORES.md, 2026-12-09): se registran con A.
  '*': 'papelera',
  '+': 'baúl',
} as const;

export type Casilla = keyof typeof LEYENDA;

/** Se pueden pisar. Las X también, cuando su condición se cumple. */
export const TRANSITABLES: ReadonlySet<string> = new Set(['.', ',', ':', '_', '"', ';', 'a', 'd', 'P', 'm', 't', 'D', 'W', 'u', 'i']);
/** Muebles de los interiores: no se pisan y se dibujan como piezas. */
export const MUEBLES: ReadonlySet<string> = new Set(['o', 'h', 'c', 'k', 'l', 'v', 'e', 'j', 'n', 'q', 'z', '*', '+']);
/** Terreno de encuentros: la hierba alta, el malpaís, la arena de las dunas y el agua de buceo. */
export const DE_ENCUENTROS: ReadonlySet<string> = new Set(['"', ';', 'D', 'i']);
/** Las letras de los edificios. Cada grupo de casillas iguales y contiguas es un edificio. */
export const EDIFICIOS: ReadonlySet<string> = new Set(['C', 'M', 'R', 'S', 'G', 'F', 'J', '@']);

export type Direccion = 'n' | 's' | 'e' | 'o';
/**
 * Lo que abre pasos y cambia diálogos. Además de los hitos con nombre: `vencido:<id>`, al vencer
 * a un entrenador, y `palanca:<id>`, al bajar una palanca (las compuertas de los gimnasios).
 */
export type Condicion =
  | 'inicial-elegida'
  /** Has desayunado con tu amigo en el bar y le has puesto nombre: hasta entonces no se elige compañera (autor, 2026-12-14). */
  | 'amigo-conocido'
  | 'anciano'
  | 'gimnasio-vencido'
  /** Se zarpa por primera vez de Morro Jable a Gran Canaria. */
  | 'isla2-completada'
  /** Se zarpa por primera vez de Agaete a Tenerife. */
  | 'isla3-completada'
  /** Ya te ha llegado el mensaje del rival al salir del museo (HISTORIA.md). */
  | 'mensaje-rival'
  /** Ya has visto a los soldados y a la silueta en las Montañas del Fuego (HISTORIA.md). */
  | 'soldados-fuego'
  | 'isla1-completada'
  | 'gimnasio2-vencido'
  | `vencido:${string}`
  /** Ya se ha visto una escena de revelación (core/drama.ts): `escena:<id>`. */
  | `escena:${string}`
  /** Un glifo encendido (`glifo:<puzle>:<glifo>`) y el puzle entero resuelto (`glifos:<puzle>`; core/glifos.ts). */
  | `glifo:${string}`
  | `glifos:${string}`
  /** Un hielo que no se funde nunca, fundido por una criatura de fuego (el permafrost de Hieltitan). */
  | `fundido:${string}`
  | `palanca:${string}`
  | `aspas:${string}`
  /** Un recado cumplido (HISTORIA.md): `recado:<id>`. */
  | `recado:${string}`
  /** Haber pisado esa zona: `zona:<id>`. Cierra objetivos de «llega a…» sin depender de un combate evitable. */
  | `zona:${string}`
  /** Has subido al faro con el farero y has visto la isla que no sale en los mapas. */
  | 'faro-visto'
  /** Has defendido la estatua ancestral de las dunas de tu rama enemiga (HISTORIA.md, Fuerteventura). */
  | 'estatua-defendida'
  /** Ya conoces a Chano, en Corralejo. */
  | 'chano-conocido'
  | 'repartidor-recibido'
  /** Has conocido al segundo amigo en el Roque Nublo (HISTORIA.md, Gran Canaria). */
  | 'amigo2-conocido'
  /** Has vencido a los dos líderes de Gran Canaria en el terrero: la pintadera entera. */
  | 'gimnasio3-vencido'
  /** Has vencido al gimnasio de Agua del Puerto de la Cruz (Tenerife). Aún no se cumple: llega con la regata. */
  | 'gimnasio4-vencido'
  /** Has cogido por primera vez la guagua 111 al sur, en Santa Cruz (Tenerife, fase 3). */
  | 'guagua-sur'
  /** Has llegado a la puerta del Sello, en Las Cañadas, y has visto a la silueta (Tenerife). */
  | 'sello-visto'
  /** Has cogido el barco de Los Cristianos a La Gomera (isla 5). */
  | 'isla4-completada'
  /** Te has encontrado con tu segundo amigo en el Alto de Garajonay, siguiendo los silbidos (La Gomera). */
  | 'silbo-garajonay'
  /** Has vencido al gimnasio de Mental de Chipude (La Gomera, gimnasio-chipude.ts). Abre la carretera a Valle Gran Rey. */
  | 'gimnasio5-vencido'
  /** Has tomado el barco de Valle Gran Rey a La Palma (isla 5, ISLA-5.md). */
  | 'isla5-completada'
  /** Has vencido al gimnasio de Planta de la Caldera de Taburiente (La Palma, gimnasio-caldera.ts). Abre el camino al Roque de los Muchachos. */
  | 'gimnasio6-vencido'
  /** El señor que te vigila se ha presentado en el mirador del Roque de los Muchachos y te ha contado la leyenda del Sello (La Palma). */
  | 'senor-roque'
  /** Has subido al barco del señor, en el Roque de los Muchachos (La Palma, isla 6, ISLA-6.md). Aún no se cumple: El Hierro no existe. */
  | 'isla6-completada'
  /** Has dicho que sí a luchar ya con un entrenador que lo pregunta (el terrero de Agaete). */
  | `listo:${string}`
  /** Has repetido bien el silbo de ese portillo (el gimnasio de Chipude, core/silbo.ts). */
  | `silbo:${string}`
  /** Llevas una semilla de la Caldera (el gimnasio de Planta, core/brotes.ts): se gasta al plantarla. */
  | 'semilla'
  /** Has plantado una semilla en esa tierra negra, y ha crecido el puente (core/brotes.ts). */
  | `sembrado:${string}`
  | `brote:${string}`
  /** Has abierto la puerta del Sello (Las Cañadas) venciendo a Chano: se entra al corazón del Teide (TEIDE-Y-LIGA.md). */
  | 'sello-abierto'
  /** Has visto a Chano fallar ante la cámara de Magecora y huir por el teleférico (el corazón del Teide). */
  | 'chano-huye'
  /** Has ganado la Liga, en la torre de la cumbre del Teide: despiertan las leyendas que faltan. */
  | 'liga-vencida';
export const TODAS_LAS_CONDICIONES: ReadonlySet<Condicion> = new Set(['inicial-elegida', 'amigo-conocido', 'anciano', 'gimnasio-vencido', 'mensaje-rival', 'soldados-fuego']);

export interface Personaje {
  id: string;
  /** En coordenadas de su zona. */
  x: number;
  y: number;
  mira: Direccion;
  entrenador?: { vision: number; obligatorio: boolean };
  /**
   * Quien no lucha pero, al verte, empieza su escena (los soldados de la rama que te persigue): ve
   * como un entrenador y te habla, sin combate.
   */
  escena?: { vision: number };
  /** Tumbado en el suelo (los bañistas de Famara), y con la piel quemada por el sol. */
  postura?: 'tumbado';
  quemado?: boolean;
  /** Lo que dice al hablarle, mientras no lleguen los diálogos de verdad (F15). */
  frase?: string;
  /**
   * Solo está si se cumple `con` y no se cumple `sin` (2026-11-15: los soldados de las Montañas
   * del Fuego aparecen al elegir inicial y se van al verte). Si no está, ni ocupa su casilla, ni ve,
   * ni habla, ni se dibuja.
   */
  con?: Condicion;
  sin?: Condicion;
  /**
   * Va teñido del color de un pueblo (HISTORIA.md): el de la rama que te persigue, el tuyo (Chano,
   * que dice defender a tu pueblo) o el de la inicial de tu segundo amigo (así se le reconoce).
   */
  uniforme?: 'perseguidor' | 'tuyo' | 'amigo2';
  /** Se dibuja en negro, sin dejar ver quién es (el jefe, antes de descubrirse). */
  silueta?: boolean;
  /**
   * Una leyenda que espera en su sitio (TEIDE-Y-LIGA.md): se dibuja con el modelo de su especie y,
   * al hablarle, su guion lleva `efecto: { leyenda: <id> }` y se lucha con ella como con una salvaje.
   * Solo deja de estar al capturarla (`vencido:<id>`, que va en su `sin`): si cae, vuelve a esperar.
   */
  leyenda?: { especie: string; nivel: number };
  /**
   * Una estela de piedra, no una persona (los glifos del cráter; core/glifos.ts). Con `glifo`, se toca
   * y se enciende; sin él, es la inscripción, que se lee con su guion.
   */
  estela?: { puzle: string; glifo?: string };
  /**
   * Una pared de hielo que solo funde una criatura de `tipo` del equipo, y desde `con` (antes no se
   * sabe cómo): al fundirla se cumple `funde`, que empieza su escena (el permafrost de Hieltitan).
   */
  permafrost?: { tipo: string; funde: Condicion; con?: Condicion };
}

/** ¿Está el personaje, con estas condiciones cumplidas? Sin condiciones, se da por presente. */
export function presente(p: Personaje, condiciones?: ReadonlySet<string> | readonly string[]): boolean {
  if (!condiciones) return true;
  const tiene = (c: string) => ('has' in condiciones ? condiciones.has(c) : condiciones.includes(c));
  return (!p.con || tiene(p.con)) && (!p.sin || !tiene(p.sin));
}

/** Un objeto en el suelo, que se recoge al pisarlo. */
export interface ObjetoEnSuelo {
  id: string;
  /** En coordenadas de su zona. */
  x: number;
  y: number;
  objeto: string;
}

export interface DefZona {
  id: string;
  nombre: string;
  /** Dónde empieza la zona en la isla, en casillas. */
  origen: { x: number; y: number };
  mapa: readonly string[];
  /** Altura de toda la zona (0 = nivel del mar), si no lleva `alturas`. */
  altura?: number;
  /**
   * Altura de cada casilla, un dígito por casilla, con la forma de `mapa`: de 0 a 9 y, más arriba, de la «a»
   * (10) a la «z» (35), como en base 36 (la cumbre del Teide pasa de 9; 2026-12-15).
   */
  alturas?: readonly string[];
  objetos?: readonly ObjetoEnSuelo[];
  /** Una zona con hierba obligatoria no se cruza sin pisar terreno de encuentros. */
  hierbaObligatoria: boolean;
  /** Las casillas X de la zona se abren con esta condición. */
  cierre?: Cierre;
  /** Compuertas con su propia condición, por casilla (`"x,y"` de la zona): mandan sobre `cierre`. */
  cierres?: Readonly<Record<string, Cierre>>;
  /** Palancas (`p`), por casilla (`"x,y"` de la zona): bajarla cumple `palanca:<id>`. */
  palancas?: Readonly<Record<string, string>>;
  /** Corrientes de viento (`W`), por casilla (`"x,y"` de la zona). */
  corrientes?: Readonly<Record<string, Corriente>>;
  /** Aspas de molino (`H`), por casilla: girarlas activa o desactiva `aspas:<id>`. */
  aspas?: Readonly<Record<string, string>>;
  /** Lo que se lee al mirar una roca grabada (`g`) o una escultura (`f`), por casilla. */
  letreros?: Readonly<Record<string, string>>;
  /** Las bocas del Sello, por casilla (`"x,y"` de la zona): por parejas, al pisar una se aparece en la otra. */
  bocas?: Readonly<Record<string, DefBoca>>;
  /** Muebles que se registran (`MUEBLES`), por casilla (`"x,y"` de la zona). */
  muebles?: Readonly<Record<string, DefMueble>>;
  personajes: readonly Personaje[];
  /** Cómo se dibujan sus casas (por defecto, rurales; en la capital, de balcones). */
  casas?: EstiloCasas;
  /** Qué árbol son sus `T` (por defecto, palmeras). */
  arboles?: 'palmera' | 'laurel' | 'almendro' | 'pino';
  /** Cómo son sus viñas (`V`): en su hoyo de picón, como en La Geria (por defecto), o en espaldera, en filas. */
  vid?: 'hoyo' | 'espaldera';
  /** Qué crece entre sus rocas: secano (por defecto), humedad, volcán o laurisilva (piedra con musgo, sin tajinastes). */
  flora?: 'seca' | 'humeda' | 'volcan' | 'laurisilva';
  /**
   * Sus coladas (`L`) son de lava viva, que corre y brilla (la cumbre del Teide; autor, 2026-12-15), y no
   * de lava fría, negra y en lajas, como las de Las Cañadas. Solo se ve.
   */
  lava?: 'viva';
  /** El tiempo que hace: la calima de Las Dunas (unas partículas de polvo; solo se ve). */
  clima?: 'calima' | 'viento' | 'niebla';
  /** Colores propios del suelo de la zona, por letra; mandan sobre los de la isla. */
  suelo?: Partial<Record<string, string>>;
  /** El tipo del gimnasio de esta zona, si no es el de la isla (Agaete: Lucha, en Gran Canaria). */
  gimnasio?: string;
  /**
   * Guirnaldas de banderitas de una fiesta, colgadas de un punto a otro de la zona (de dos árboles,
   * por ejemplo): `[x1, y1, x2, y2]`, en casillas de la zona. Solo se ven.
   */
  guirnaldas?: readonly (readonly [number, number, number, number])[];
}

/**
 * Una corriente de viento: hacia dónde empuja y, si unas aspas la gobiernan, hacia dónde empuja
 * cuando están giradas.
 */
export interface Corriente {
  dir: Direccion;
  alterna?: Direccion;
  aspas?: string;
}

/**
 * Una boca del Sello (el corazón del Teide, TEIDE-Y-LIGA.md): un anillo de luz en el suelo. Las dos
 * bocas de la misma `pareja` (en la misma zona) se llevan la una a la otra. Con `con`, está apagada
 * (es suelo sin más) hasta que se cumple.
 */
export interface DefBoca {
  pareja: string;
  con?: Condicion;
}

/** Lo que abre una casilla X y lo que se dice al chocar con ella cerrada. */
export interface Cierre {
  condicion: Condicion;
  aviso: string;
}

/** Estilos de casa canaria: rural de teja, de balcones, la blanca de azotea de Lanzarote o la majorera, baja y de piedra. */
export type EstiloCasas = 'rural' | 'balcones' | 'lanzarote' | 'balcones-blanca' | 'majorera';

export interface DefIsla {
  id: string;
  /** Las zonas en el orden del recorrido. */
  zonas: readonly DefZona[];
  inicio: { zona: string; x: number; y: number };
  /** El tipo de su gimnasio (decide el emblema pintado en la azotea). */
  gimnasio?: string;
  /** Colores propios de la isla: suelo por letra, las cumbres del centro y las matas de la hierba alta. */
  colores?: { suelo?: Partial<Record<string, string>>; cumbre?: string; ladoCumbre?: string; matas?: string };
  /**
   * La costa de la isla, como polígono en casillas (x, y). Lo que queda dentro y no es de ninguna
   * zona es tierra que no se pisa. Sin silueta, la tierra solo rellena los huecos entre zonas.
   */
  silueta?: readonly (readonly [number, number])[];
  /** Islotes que se ven desde la costa y no se pisan (Lobos), con polígonos como la silueta. */
  islotes?: readonly (readonly (readonly [number, number])[])[];
  /**
   * El árbol que cubre la tierra de la silueta, lejos de las zonas (Tenerife: pinar). Sin él, esa
   * tierra es lisa: en Tenerife se veía media pantalla de llano caqui (probador, 2026-12-02).
   */
  bosque?: 'pino';
}

export interface CasillaMundo {
  c: Casilla;
  zona: string;
  /** Altura, en escalones (0 = nivel del mar). */
  h: number;
}

export interface Mundo {
  isla: DefIsla;
  casillas: ReadonlyMap<number, CasillaMundo>;
  zonas: ReadonlyMap<string, DefZona>;
  /** Casillas ocupadas por personajes (no se pisan). */
  ocupadas: ReadonlyMap<number, { zona: string; personaje: Personaje }>;
  /** Objetos en el suelo (se pisan y se recogen). */
  objetos: ReadonlyMap<number, { zona: string; objeto: ObjetoEnSuelo }>;
  ancho: number;
  alto: number;
}

const ANCHO_CLAVE = 4096;
export const clave = (x: number, y: number): number => y * ANCHO_CLAVE + x;
export const deClave = (k: number): [number, number] => [k % ANCHO_CLAVE, Math.floor(k / ANCHO_CLAVE)];

const PASOS: Record<Direccion, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
const VECINOS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

/** Monta la isla a partir de sus zonas. Lanza un error si un mapa está mal escrito o se pisan. */
export function construirMundo(isla: DefIsla): Mundo {
  const casillas = new Map<number, CasillaMundo>();
  const zonas = new Map<string, DefZona>();
  const ocupadas = new Map<number, { zona: string; personaje: Personaje }>();
  const objetos = new Map<number, { zona: string; objeto: ObjetoEnSuelo }>();
  let ancho = 0;
  let alto = 0;
  for (const z of isla.zonas) {
    if (zonas.has(z.id)) throw new Error(`Zona repetida: «${z.id}»`);
    zonas.set(z.id, z);
    const w = z.mapa[0]?.length ?? 0;
    if (z.alturas && (z.alturas.length !== z.mapa.length || z.alturas.some((f) => f.length !== w || !/^[0-9a-z]+$/.test(f)))) {
      throw new Error(`Zona «${z.id}»: las alturas no tienen la forma del mapa o no son dígitos`);
    }
    for (const [x1, y1, x2, y2] of z.guirnaldas ?? []) {
      if ([x1, x2].some((x) => x < 0 || x >= w) || [y1, y2].some((y) => y < 0 || y >= z.mapa.length)) {
        throw new Error(`Zona «${z.id}»: una guirnalda (${x1},${y1})-(${x2},${y2}) se sale de la zona`);
      }
    }
    z.mapa.forEach((fila, y) => {
      if (fila.length !== w) throw new Error(`Zona «${z.id}», fila ${y}: mide ${fila.length} y debería medir ${w}`);
      for (let x = 0; x < w; x++) {
        const c = fila[x] as Casilla;
        if (!(c in LEYENDA)) throw new Error(`Zona «${z.id}», casilla ${x},${y}: «${c}» no está en la leyenda`);
        const gx = z.origen.x + x;
        const gy = z.origen.y + y;
        const k = clave(gx, gy);
        const otra = casillas.get(k);
        if (otra) throw new Error(`Las zonas «${otra.zona}» y «${z.id}» se pisan en ${gx},${gy}`);
        const h = z.alturas ? parseInt(z.alturas[y][x], 36) : (z.altura ?? 0);
        casillas.set(k, { c, zona: z.id, h });
        ancho = Math.max(ancho, gx + 1);
        alto = Math.max(alto, gy + 1);
      }
    });
    z.mapa.forEach((f, y) =>
      [...f].forEach((c, x) => {
        if (c === 'X' && !z.cierre && !z.cierres?.[`${x},${y}`]) throw new Error(`Zona «${z.id}»: la X de ${x},${y} no dice qué la abre`);
        if (c === 'p' && !z.palancas?.[`${x},${y}`]) throw new Error(`Zona «${z.id}»: la palanca de ${x},${y} no tiene id`);
        if (c === 'W' && !z.corrientes?.[`${x},${y}`]) throw new Error(`Zona «${z.id}»: la corriente de ${x},${y} no dice hacia dónde sopla`);
        if (c === 'H' && !z.aspas?.[`${x},${y}`]) throw new Error(`Zona «${z.id}»: las aspas de ${x},${y} no tienen id`);
        if ((c === 'g' || c === 'f') && !z.letreros?.[`${x},${y}`]) throw new Error(`Zona «${z.id}»: la roca grabada o escultura de ${x},${y} no tiene texto`);
      }),
    );
    const parejas = new Map<string, number>();
    for (const [k, b] of Object.entries(z.bocas ?? {})) {
      const [x, y] = k.split(',').map(Number);
      if (!TRANSITABLES.has(z.mapa[y]?.[x] ?? '')) throw new Error(`Zona «${z.id}»: la boca de ${k} no está sobre suelo`);
      parejas.set(b.pareja, (parejas.get(b.pareja) ?? 0) + 1);
    }
    for (const [p, n] of parejas) if (n !== 2) throw new Error(`Zona «${z.id}»: la pareja de bocas «${p}» tiene ${n} bocas, no 2`);
    for (const k of Object.keys(z.muebles ?? {})) {
      const [x, y] = k.split(',').map(Number);
      if (!MUEBLES.has(z.mapa[y]?.[x] ?? '')) throw new Error(`Zona «${z.id}»: en ${k} no hay un mueble que registrar`);
    }
    for (const p of z.personajes) {
      const k = clave(z.origen.x + p.x, z.origen.y + p.y);
      const debajo = casillas.get(k);
      if (!debajo || debajo.zona !== z.id || !TRANSITABLES.has(debajo.c)) {
        throw new Error(`Personaje «${p.id}» de «${z.id}» no está sobre suelo de su zona (${p.x},${p.y})`);
      }
      if (ocupadas.has(k)) throw new Error(`Dos personajes en la misma casilla: «${p.id}»`);
      ocupadas.set(k, { zona: z.id, personaje: p });
    }
    for (const o of z.objetos ?? []) {
      const k = clave(z.origen.x + o.x, z.origen.y + o.y);
      const debajo = casillas.get(k);
      if (!debajo || debajo.zona !== z.id || !TRANSITABLES.has(debajo.c) || ocupadas.has(k) || objetos.has(k)) {
        throw new Error(`Objeto «${o.id}» de «${z.id}» no está sobre suelo libre de su zona (${o.x},${o.y})`);
      }
      objetos.set(k, { zona: z.id, objeto: o });
    }
  }
  // La silueta puede salirse de las zonas: el mundo llega hasta ella.
  for (const [x, y] of [...(isla.silueta ?? []), ...(isla.islotes ?? []).flat()]) {
    ancho = Math.max(ancho, Math.ceil(x) + 1);
    alto = Math.max(alto, Math.ceil(y) + 1);
  }
  return { isla, casillas, zonas, ocupadas, objetos, ancho, alto };
}

/** Un interior: una sala pequeña aparte, con su propio mapa (ISLA-1.md, «Decisiones técnicas»). */
/** Un texto de un mueble que depende de la historia: el primero que encaja es el que se lee. */
export interface TextoMueble {
  con?: Condicion;
  sin?: Condicion;
  /** Cada línea, una caja del diálogo (separadas por `\n`). */
  texto: string;
}

/**
 * Un mueble que se registra con A (PLAN-INTERIORES.md): una papelera, un baúl, una estantería, una
 * radio… Da su objeto una sola vez (`id`, en `recogidos`) y, si no, se lee su texto.
 */
export interface DefMueble {
  /** Único en todo el juego: se guarda en `recogidos` al sacar el objeto. */
  id: string;
  /** El objeto (uno), si lo hay. */
  objeto?: string;
  /** Dónde está, para el mensaje: «Rebuscas en la papelera…». */
  lugar: string;
  /** Lo que se lee (sin objeto, o ya sacado). Si no hay, «No hay nada más.». */
  textos?: readonly TextoMueble[];
  /** El ordenador del refugio: abre la caja de las criaturas (core/caja.ts). */
  caja?: boolean;
}

export interface DefInterior {
  id: string;
  nombre: string;
  /** La salida es una `d` en el borde de abajo: se sale andando hacia el sur. */
  mapa: readonly string[];
  personajes: readonly Personaje[];
  /** Dónde aparece el jugador al entrar, en coordenadas de la sala. */
  entrada: { x: number; y: number };
  /** Compuertas y palancas (los gimnasios), como en `DefZona`. */
  cierres?: Readonly<Record<string, Cierre>>;
  /** Objetos en el suelo (la cueva de Ajuy), como en `DefZona`. */
  objetos?: readonly ObjetoEnSuelo[];
  /** Corrientes y aspas (el gimnasio de Aire), como en `DefZona`. */
  corrientes?: Readonly<Record<string, Corriente>>;
  aspas?: Readonly<Record<string, string>>;
  palancas?: Readonly<Record<string, string>>;
  muebles?: Readonly<Record<string, DefMueble>>;
  /**
   * A oscuras (el gimnasio Eléctrico): solo se ve alrededor del jugador y, con cada relámpago, todo.
   * Solo se dibuja; las reglas son las de siempre. Sus muros bajos (`=`) dejan ver por encima.
   */
  oscura?: boolean;
  /** Rocas grabadas (`g`) que se leen, como en `DefZona`. */
  letreros?: Readonly<Record<string, string>>;
  /** Las bocas del Sello (el corazón del Teide), como en `DefZona`. */
  bocas?: Readonly<Record<string, DefBoca>>;
  /**
   * A dónde lleva cada escalera (`e` o `z`), por casilla: a otra sala y a su casilla, mirando hacia
   * `mira`. Así se encadenan salas (el corazón del Teide). Sin esto, la escalera sube a `<id>-arriba`.
   */
  enlaces?: Readonly<Record<string, Enlace>>;
  /** La puerta de fuera no deja entrar hasta cumplir `condicion`: mientras, se lee `aviso` (la puerta del Sello). */
  cerrada?: Cierre;
}

export interface Enlace {
  sala: string;
  x: number;
  y: number;
  mira: Direccion;
}

/**
 * Monta un interior como un mundo de una sola zona. Se coloca lejos de la isla (`origen`), así
 * que sus casillas tienen claves propias y se dibuja aparte sin estorbar.
 */
export function construirInterior(def: DefInterior, origen: { x: number; y: number }): Mundo {
  const zona: DefZona = { id: def.id, nombre: def.nombre, origen, mapa: def.mapa, altura: 0, hierbaObligatoria: false, personajes: def.personajes, cierres: def.cierres, palancas: def.palancas, objetos: def.objetos, corrientes: def.corrientes, aspas: def.aspas, muebles: def.muebles, letreros: def.letreros, bocas: def.bocas };
  return construirMundo({ id: def.id, zonas: [zona], inicio: { zona: def.id, ...def.entrada } });
}

export interface OpcionesPaso {
  /** Condiciones cumplidas: abren las X de sus zonas. */
  condiciones?: ReadonlySet<Condicion>;
  /** Casillas que no se pueden pisar (para comprobar que algo no se puede esquivar). */
  prohibidas?: ReadonlySet<number>;
  /** No pisar terreno de encuentros (para comprobar la hierba obligatoria). */
  sinEncuentros?: boolean;
  /** No pisar estas letras (para comprobar cada mancha obligatoria por separado). */
  evitar?: ReadonlySet<string>;
  /**
   * Los personajes que se van (con `sin`, como los soldados de una escena) no cortan el paso: su
   * escena los quita al verte. Lo usa `alcanzables`, que solo sirve para revisar los mapas.
   */
  sinTemporales?: boolean;
}

/** ¿Se puede pisar la casilla x,y de la isla? */
export function transitable(m: Mundo, x: number, y: number, op: OpcionesPaso = {}): boolean {
  const k = clave(x, y);
  const cm = m.casillas.get(k);
  if (!cm) return false;
  const ocupada = m.ocupadas.get(k);
  const corta = ocupada && presente(ocupada.personaje, op.condiciones) && !(op.sinTemporales && ocupada.personaje.sin);
  if (corta || op.prohibidas?.has(k)) return false;
  if (cm.c === 'X') {
    const cierre = cierreEn(m, k);
    return Boolean(cierre && op.condiciones?.has(cierre.condicion));
  }
  if (op.sinEncuentros && DE_ENCUENTROS.has(cm.c)) return false;
  if (op.evitar?.has(cm.c)) return false;
  return TRANSITABLES.has(cm.c);
}

/** Lo que abre la casilla X de la clave `k`: su compuerta propia o el cierre de su zona. */
export function cierreEn(m: Mundo, k: number): Cierre | undefined {
  const cm = m.casillas.get(k);
  const z = cm ? m.zonas.get(cm.zona) : undefined;
  if (!z) return undefined;
  const [x, y] = deClave(k);
  return z.cierres?.[`${x - z.origen.x},${y - z.origen.y}`] ?? z.cierre;
}

/**
 * A dónde lleva la boca del Sello de la casilla `k` (la clave de su pareja), o null si ahí no hay
 * boca o está apagada (core: TEIDE-Y-LIGA.md, «la mecánica nueva»).
 */
export function bocaEn(m: Mundo, k: number, condiciones?: ReadonlySet<string> | readonly string[]): number | null {
  const cm = m.casillas.get(k);
  const z = cm ? m.zonas.get(cm.zona) : undefined;
  if (!z?.bocas) return null;
  const [x, y] = deClave(k);
  const propia = `${x - z.origen.x},${y - z.origen.y}`;
  const b = z.bocas[propia];
  const tiene = (c: string) => (!condiciones ? false : 'has' in condiciones ? condiciones.has(c) : condiciones.includes(c));
  if (!b || (b.con && !tiene(b.con))) return null;
  const otra = Object.entries(z.bocas).find(([xy, o]) => xy !== propia && o.pareja === b.pareja);
  if (!otra) return null;
  const [ox, oy] = otra[0].split(',').map(Number);
  return clave(z.origen.x + ox, z.origen.y + oy);
}

/** Hacia dónde empuja la corriente de la casilla `k` con estas condiciones, o null si no hay. */
export function corrienteEn(m: Mundo, k: number, condiciones: readonly string[]): Direccion | null {
  const cm = m.casillas.get(k);
  const z = cm?.c === 'W' ? m.zonas.get(cm.zona) : undefined;
  if (!z) return null;
  const [x, y] = deClave(k);
  const c = z.corrientes?.[`${x - z.origen.x},${y - z.origen.y}`];
  if (!c) return null;
  return c.aspas && c.alterna && condiciones.includes(`aspas:${c.aspas}`) ? c.alterna : c.dir;
}

/** El texto de la roca grabada o la escultura de la casilla `k`, si la hay. */
export function letreroEn(m: Mundo, k: number): string | undefined {
  const cm = m.casillas.get(k);
  const z = cm?.c === 'g' || cm?.c === 'f' || cm?.c === 's' ? m.zonas.get(cm.zona) : undefined;
  if (!z) return undefined;
  const [x, y] = deClave(k);
  return z.letreros?.[`${x - z.origen.x},${y - z.origen.y}`];
}

/** El id de las aspas de la casilla `k`, si las hay. */
export function aspasEn(m: Mundo, k: number): string | undefined {
  const cm = m.casillas.get(k);
  const z = cm?.c === 'H' ? m.zonas.get(cm.zona) : undefined;
  if (!z) return undefined;
  const [x, y] = deClave(k);
  return z.aspas?.[`${x - z.origen.x},${y - z.origen.y}`];
}

/** El molino que gobierna la corriente de la casilla `k`, si la gobierna alguno. */
export function aspasDeCorriente(m: Mundo, k: number): string | undefined {
  const cm = m.casillas.get(k);
  const z = cm?.c === 'W' ? m.zonas.get(cm.zona) : undefined;
  if (!z) return undefined;
  const [x, y] = deClave(k);
  return z.corrientes?.[`${x - z.origen.x},${y - z.origen.y}`]?.aspas;
}

/** El id de la palanca de la casilla `k`, si la hay. */
export function palancaEn(m: Mundo, k: number): string | undefined {
  const cm = m.casillas.get(k);
  const z = cm?.c === 'p' ? m.zonas.get(cm.zona) : undefined;
  if (!z) return undefined;
  const [x, y] = deClave(k);
  return z.palancas?.[`${x - z.origen.x},${y - z.origen.y}`];
}

/** El mueble que se registra en la casilla `k`, si lo hay. */
export function muebleEn(m: Mundo, k: number): DefMueble | undefined {
  const cm = m.casillas.get(k);
  const z = cm && MUEBLES.has(cm.c) ? m.zonas.get(cm.zona) : undefined;
  if (!z?.muebles) return undefined;
  const [x, y] = deClave(k);
  return z.muebles[`${x - z.origen.x},${y - z.origen.y}`];
}

/** El texto de un mueble que toca leer con estas condiciones (el primero que encaja). */
export function textoMueble(mueble: DefMueble, condiciones: readonly Condicion[]): string {
  const t = mueble.textos?.find((v) => (!v.con || condiciones.includes(v.con)) && (!v.sin || !condiciones.includes(v.sin)));
  return t?.texto ?? 'No hay nada más.';
}

/** Todas las casillas a las que se llega andando desde las de partida. */
export function alcanzables(m: Mundo, desde: readonly number[], opciones: OpcionesPaso = {}): Set<number> {
  const op = { ...opciones, sinTemporales: opciones.sinTemporales ?? true };
  const vistas = new Set<number>();
  const cola: number[] = [];
  for (const k of desde) {
    const [x, y] = deClave(k);
    if (transitable(m, x, y, op) && !vistas.has(k)) {
      vistas.add(k);
      cola.push(k);
    }
  }
  for (let i = 0; i < cola.length; i++) {
    const [x, y] = deClave(cola[i]);
    // Una boca del Sello lleva a su pareja (y se sale de ella andando).
    const boca = bocaEn(m, cola[i], op.condiciones);
    if (boca !== null && !vistas.has(boca)) {
      vistas.add(boca);
      cola.push(boca);
    }
    for (const [dx, dy] of VECINOS) {
      const k = clave(x + dx, y + dy);
      if (!vistas.has(k) && transitable(m, x + dx, y + dy, op)) {
        vistas.add(k);
        cola.push(k);
      }
    }
  }
  return vistas;
}

/** Posición de un personaje en la isla. */
export function enIsla(m: Mundo, zona: string, x: number, y: number): number {
  const z = m.zonas.get(zona);
  if (!z) throw new Error(`No hay zona «${zona}»`);
  return clave(z.origen.x + x, z.origen.y + y);
}

/**
 * Lo que ve un entrenador: las casillas en línea recta hacia donde mira, hasta su alcance o
 * hasta la primera que no se puede pisar (una pared o un árbol tapan la vista).
 */
export function vision(m: Mundo, zona: string, p: Personaje, condiciones?: ReadonlySet<string> | readonly string[]): number[] {
  const alcance = p.entrenador?.vision ?? p.escena?.vision ?? 0;
  const z = m.zonas.get(zona)!;
  const [dx, dy] = PASOS[p.mira];
  const vistas: number[] = [];
  for (let i = 1; i <= alcance; i++) {
    const x = z.origen.x + p.x + dx * i;
    const y = z.origen.y + p.y + dy * i;
    const cm = m.casillas.get(clave(x, y));
    const otro = m.ocupadas.get(clave(x, y));
    if (!cm || !(TRANSITABLES.has(cm.c) || cm.c === 'X') || (otro && presente(otro.personaje, condiciones))) break;
    vistas.push(clave(x, y));
  }
  return vistas;
}

/** El primer entrenador no vencido de la zona que ve la casilla x, y, o null (F16). */
export function entrenadorQueVe(m: Mundo, x: number, y: number, vencidos: readonly string[], condiciones?: readonly string[]): { zona: string; personaje: string } | null {
  const k = clave(x, y);
  const zona = m.casillas.get(k)?.zona;
  const z = zona ? m.zonas.get(zona) : undefined;
  if (!z || !zona) return null;
  for (const p of z.personajes) {
    if ((p.entrenador || p.escena) && !vencidos.includes(p.id) && presente(p, condiciones) && vision(m, zona, p, condiciones).includes(k)) return { zona, personaje: p.id };
  }
  return null;
}

/**
 * Quién te reta al cargar la partida, cuando aún no has dado ningún paso: las escenas siempre (Chano,
 * en el muelle de Las Palmas, se perdía al bajar del barco; 2026-11-26) y los entrenadores si tienes
 * alguna criatura en pie. Antes solo las escenas: al cerrar la pestaña en un combate, se volvía a la
 * misma casilla y el entrenador ya no te veía (autor, 2026-12-10).
 */
export function quienRetaAlCargar(m: Mundo, x: number, y: number, vencidos: readonly string[], condiciones: readonly string[] | undefined, conCriaturasEnPie: boolean): { zona: string; personaje: string } | null {
  const quien = entrenadorQueVe(m, x, y, vencidos, condiciones);
  if (!quien) return null;
  const p = m.zonas.get(quien.zona)?.personajes.find((q) => q.id === quien.personaje);
  return p?.escena || conCriaturasEnPie ? quien : null;
}

/**
 * Las casillas por las que anda hacia ti el entrenador que te ve en x, y, hasta quedarse a tu lado,
 * en orden (vacía si ya está al lado o no te ve). Su vista solo cruza casillas pisables, así que el
 * camino también lo es. Antes te retaba desde lejos, fuera de cuadro (probador, 2026-12-10).
 */
export function caminoHastaTi(m: Mundo, zona: string, p: Personaje, x: number, y: number, condiciones?: ReadonlySet<string> | readonly string[]): number[] {
  const vistas = vision(m, zona, p, condiciones);
  const i = vistas.indexOf(clave(x, y));
  return i > 0 ? vistas.slice(0, i) : [];
}

/**
 * El camino más corto (sin cruzar a nadie) desde un personaje hasta una casilla junto a x, y, sin la suya.
 * Para quien viene a por ti aunque no te vea en línea recta: el guardián de un piso al acabar su escena
 * (probador, 2026-12-15: si entrabas de lado, no venía). Vacío si ya está a tu lado o no hay camino.
 */
export function caminoHasta(m: Mundo, zona: string, p: Personaje, x: number, y: number, condiciones?: readonly Condicion[]): number[] {
  const desde = enIsla(m, zona, p.x, p.y);
  const meta = clave(x, y);
  const op: OpcionesPaso = { condiciones: new Set(condiciones ?? []) };
  const previo = new Map<number, number>([[desde, desde]]);
  const cola = [desde];
  for (let i = 0; i < cola.length; i++) {
    const k = cola[i];
    const [cx, cy] = deClave(k);
    if (VECINOS.some(([dx, dy]) => clave(cx + dx, cy + dy) === meta)) {
      const camino: number[] = [];
      for (let c = k; c !== desde; c = previo.get(c)!) camino.unshift(c);
      return camino;
    }
    for (const [dx, dy] of VECINOS) {
      const v = clave(cx + dx, cy + dy);
      if (v === meta || previo.has(v) || !transitable(m, cx + dx, cy + dy, op)) continue;
      previo.set(v, k);
      cola.push(v);
    }
  }
  return [];
}

/** Casillas pisables de la zona `a` que tocan una casilla pisable de la zona `b`. */
export function conexiones(m: Mundo, a: string, b: string): number[] {
  const res: number[] = [];
  for (const [k, cm] of m.casillas) {
    if (cm.zona !== a || !(TRANSITABLES.has(cm.c) || cm.c === 'X')) continue;
    const [x, y] = deClave(k);
    for (const [dx, dy] of VECINOS) {
      const v = m.casillas.get(clave(x + dx, y + dy));
      if (v && v.zona === b && (TRANSITABLES.has(v.c) || v.c === 'X')) {
        res.push(k);
        break;
      }
    }
  }
  return res;
}

export interface Edificio {
  tipo: Casilla;
  zona: string;
  casillas: number[];
  puertas: number[];
  ancho: number;
  fondo: number;
}

/** Grupos de casillas contiguas con la misma letra (por ejemplo, cada cono volcánico). */
export function gruposDe(m: Mundo, letra: Casilla): number[][] {
  const vistos = new Set<number>();
  const res: number[][] = [];
  for (const [k, cm] of m.casillas) {
    if (cm.c !== letra || vistos.has(k)) continue;
    const grupo: number[] = [];
    const pila = [k];
    vistos.add(k);
    while (pila.length) {
      const a = pila.pop()!;
      grupo.push(a);
      const [x, y] = deClave(a);
      for (const b of [clave(x + 1, y), clave(x - 1, y), clave(x, y + 1), clave(x, y - 1)]) {
        if (!vistos.has(b) && m.casillas.get(b)?.c === letra) {
          vistos.add(b);
          pila.push(b);
        }
      }
    }
    res.push(grupo);
  }
  return res;
}

/** Los edificios de una zona: grupos de casillas con la misma letra, y sus puertas contiguas. */
export function edificios(m: Mundo, zona: string): Edificio[] {
  const vistos = new Set<number>();
  const res: Edificio[] = [];
  for (const [k, cm] of m.casillas) {
    if (cm.zona !== zona || !EDIFICIOS.has(cm.c) || vistos.has(k)) continue;
    const grupo: number[] = [];
    const cola = [k];
    vistos.add(k);
    while (cola.length) {
      const a = cola.pop()!;
      grupo.push(a);
      const [x, y] = deClave(a);
      for (const [dx, dy] of VECINOS) {
        const kb = clave(x + dx, y + dy);
        const v = m.casillas.get(kb);
        if (v && v.zona === zona && v.c === cm.c && !vistos.has(kb)) {
          vistos.add(kb);
          cola.push(kb);
        }
      }
    }
    const puertas = new Set<number>();
    for (const a of grupo) {
      const [x, y] = deClave(a);
      for (const [dx, dy] of VECINOS) {
        const kb = clave(x + dx, y + dy);
        if (m.casillas.get(kb)?.c === 'd') puertas.add(kb);
      }
    }
    const xs = grupo.map((g) => deClave(g)[0]);
    const ys = grupo.map((g) => deClave(g)[1]);
    res.push({
      tipo: cm.c,
      zona,
      casillas: grupo,
      puertas: [...puertas],
      ancho: Math.max(...xs) - Math.min(...xs) + 1,
      fondo: Math.max(...ys) - Math.min(...ys) + 1,
    });
  }
  return res;
}
