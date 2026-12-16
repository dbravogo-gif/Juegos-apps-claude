// Las islas del juego (2026-11-13, al empezar Fuerteventura): todo lo propio de cada una en un
// sitio, para que «partida», «combate» y el mapa no conozcan una isla concreta. Se viaja entre
// ellas en barco: se guarda la partida en la isla de destino y se recarga la página.

import type { Campo } from '../core/combate';
import type { DefRegata } from '../core/regata';
import type { DefSilbo } from '../core/silbo';
import type { DefGlifos } from '../core/glifos';
import { RECADOS_ISLA1 } from './recados-isla1';
import type { DefRecado } from '../core/recados';
import type { Condicion, DefInterior, DefIsla, Direccion } from '../core/mundo';
import type { DefEscena, Encuadre, Penumbra } from '../core/drama';
import { ENCUADRES_TENERIFE, ESCENAS_TENERIFE, PENUMBRAS_TENERIFE } from './escenas';
import { GLIFOS_QUETZAON } from './glifos';
import type { Guion } from '../core/guion';
import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';
import type { DefEntrenador } from './entrenadores-isla1';
import { ISLA_1, PUERTAS_ISLA1 } from './isla1';
import { INTERIORES_ISLA1, SALA_INICIAL } from './interiores-isla1';
import { ENCUENTROS_ISLA1, PESCA_ISLA1 } from './encuentros-isla1';
import { ENTRENADORES_ISLA1 } from './entrenadores-isla1';
import { GUION_ISLA1 } from './guion-isla1';
import { OBJETIVOS } from './textos-isla1';
import { ISLA_2, PUERTAS_ISLA2 } from './isla2';
import { INTERIORES_ISLA2 } from './interiores-isla2';
import { ENCUENTROS_ISLA2, PESCA_ISLA2 } from './encuentros-isla2';
import { ENTRENADORES_ISLA2 } from './entrenadores-isla2';
import { GUION_ISLA2 } from './guion-isla2';
import { ISLA_3, PUERTAS_ISLA3 } from './isla3';
import { INTERIORES_ISLA3 } from './interiores-isla3';
import { ENCUENTROS_ISLA3, PESCA_ISLA3 } from './encuentros-isla3';
import { ENTRENADORES_ISLA3 } from './entrenadores-isla3';
import { GUION_ISLA3 } from './guion-isla3';
import { ISLA_4, PUERTAS_ISLA4 } from './isla4';
import { ENTRENADORES_TEIDE, GUION_TEIDE } from './guion-teide';
import { ENTRENADORES_LIGA, GUION_LIGA } from './guion-liga';
import { SALAS_LIGA } from './liga';
import { INTERIORES_ISLA4 } from './interiores-isla4';
import { ENCUENTROS_ISLA4, PESCA_ISLA4 } from './encuentros-isla4';
import { ENTRENADORES_ISLA4 } from './entrenadores-isla4';
import { GUION_ISLA4 } from './guion-isla4';
import { ISLA_5, PUERTAS_ISLA5 } from './isla5';
import { INTERIORES_ISLA5 } from './interiores-isla5';
import { ENCUENTROS_ISLA5, PESCA_ISLA5 } from './encuentros-isla5';
import { ENTRENADORES_ISLA5 } from './entrenadores-isla5';
import { GUION_ISLA5 } from './guion-isla5';
import { ISLA_6, PUERTAS_ISLA6 } from './isla6';
import { INTERIORES_ISLA6 } from './interiores-isla6';
import { ENCUENTROS_ISLA6, PESCA_ISLA6 } from './encuentros-isla6';
import { ENTRENADORES_ISLA6 } from './entrenadores-isla6';
import { GUION_ISLA6 } from './guion-isla6';
import { REGATAS_AGUA } from './gimnasio-agua';
import { SILBOS_CHIPUDE } from './gimnasio-chipude';

export interface DatosIsla {
  numero: number;
  nombre: string;
  def: DefIsla;
  /** A qué sala lleva cada puerta, por zona y casilla (`"x,y"` de la zona). */
  puertas: Readonly<Record<string, Readonly<Record<string, string>>>>;
  interiores: readonly DefInterior[];
  encuentros: TablaEncuentros;
  /** Lo que pica con la caña en el agua de la isla (core/pesca.ts). */
  pesca?: readonly EntradaEncuentro[];
  entrenadores: Readonly<Record<string, DefEntrenador>>;
  guion: Guion;
  /** El objetivo que se enseña en pantalla: el primero cuya condición no se ha cumplido. */
  objetivos: readonly { hasta: Condicion; texto: string }[];
  /** Quién cura al equipo al hablarle, y el refugio al que se vuelve al perder desde entonces. */
  curanderos: Readonly<Record<string, string>>;
  /** Quién abre la tienda al acabar de hablarle. */
  tenderos: ReadonlySet<string>;
  /** Quién abre el mostrador de discos de técnicas (D4: solo en el centro comercial de Santa Cruz). */
  tiendasDiscos?: ReadonlySet<string>;
  /** El refugio al que se vuelve al perder si aún no te han curado en esta isla. */
  refugio: string;
  /** Las escenas de revelación (core/drama.ts) y la penumbra de las salas hasta su escena. */
  escenas?: readonly DefEscena[];
  penumbras?: readonly Penumbra[];
  encuadres?: readonly Encuadre[];
  /** Las zonas con mar de nubes alrededor (la cumbre del Teide): tapa lo de abajo estando en ellas. */
  marDeNubes?: readonly string[];
  /** Las salas en las que perder te lleva a un refugio fijo, hayas hablado o no con su curandero (la Liga). */
  refugioAlPerder?: Readonly<Record<string, string>>;
  /** Dónde se aparece al llegar en barco: zona y casilla (de la zona) junto al muelle. */
  llegada: { zona: string; x: number; y: number };
  /** Si se llega desde otra isla por otro muelle: por el número de la isla de la que se viene. */
  llegadas?: Readonly<Record<number, { zona: string; x: number; y: number }>>;
  /** Solo la isla 1: la sala donde empieza la partida. */
  salaInicial?: string;
  /** El campo de cada gimnasio, por su sala (autor, 2026-11-15): dura todos sus combates. */
  campos?: Readonly<Record<string, Campo>>;
  /**
   * El fondo de combate de cada zona o sala (por su id): el nombre del archivo de
   * src/assets/fondos/, sin extensión. Sin fondo propio, los de Lanzarote (exterior y gimnasio).
   */
  fondos?: Readonly<Record<string, string>>;
  /** Los recados, por el id del personaje que los da (HISTORIA.md). */
  recados?: Readonly<Record<string, DefRecado>>;
  /** Las regatas de su gimnasio (Tenerife), por el id del tramo (core/regata.ts). */
  regatas?: Readonly<Record<string, DefRegata>>;
  /** Los puzles de glifos (las estelas de la sima del Teide), por su id (core/glifos.ts). */
  glifos?: Readonly<Record<string, DefGlifos>>;
  /** Los silbos de su gimnasio (La Gomera), por su id (core/silbo.ts). */
  silbos?: Readonly<Record<string, DefSilbo>>;
  /**
   * Las paradas de la guagua (Tenerife, la 111 al sur): dónde te deja, en coordenadas de su zona. Se
   * va de una a otra con un fundido, sin andar: las zonas del sur no se tocan con las del norte.
   */
  paradas?: Readonly<Record<string, { zona: string; x: number; y: number; mira: Direccion }>>;
}

export const LANZAROTE: DatosIsla = {
  numero: 1,
  nombre: 'Lanzarote',
  def: ISLA_1,
  puertas: PUERTAS_ISLA1,
  interiores: INTERIORES_ISLA1,
  encuentros: ENCUENTROS_ISLA1,
  pesca: PESCA_ISLA1,
  entrenadores: ENTRENADORES_ISLA1,
  guion: GUION_ISLA1,
  objetivos: OBJETIVOS,
  curanderos: { madre: 'casa-jugador', enfermera: 'refugio-geria', 'enfermera-capital': 'refugio-capital' },
  tenderos: new Set(['tendero']),
  refugio: SALA_INICIAL,
  llegada: { zona: 'capital', x: 24, y: 13 },
  salaInicial: SALA_INICIAL,
  // El gimnasio de Roca, con desprendimiento permanente: caen piedras (autor, 2026-11-30: la
  // tormenta de arena, que hace aguantar más a los de Tierra, queda para los ataques de clima).
  campos: { gimnasio: { clima: 'desprendimiento' } },
  recados: RECADOS_ISLA1,
};

/** Fuerteventura (ISLA-2.md). Fases 1 a 3: de Corralejo a Morro Jable, con el gimnasio de Aire. */
export const FUERTEVENTURA: DatosIsla = {
  numero: 2,
  nombre: 'Fuerteventura',
  def: ISLA_2,
  puertas: PUERTAS_ISLA2,
  interiores: INTERIORES_ISLA2,
  encuentros: ENCUENTROS_ISLA2,
  pesca: PESCA_ISLA2,
  entrenadores: ENTRENADORES_ISLA2,
  guion: GUION_ISLA2,
  objetivos: [
    { hasta: 'calco-grabado', texto: 'En las dunas, ayuda a la arqueóloga con su estatua' },
    { hasta: 'vencido:guarda-betancuria', texto: 'Cruza las dunas y Puerto del Rosario hasta el valle de Betancuria' },
    { hasta: 'gimnasio2-vencido', texto: 'Baja por Ajuy y Sotavento a Morro Jable y vence al gimnasio de Aire' },
    { hasta: 'isla2-completada', texto: 'Toma el barco a Gran Canaria en el muelle de Morro Jable' },
  ],
  curanderos: { 'enfermera-corralejo': 'refugio-corralejo', 'enfermera-puerto': 'refugio-puerto', 'enfermera-betancuria': 'refugio-betancuria', 'enfermera-morro': 'refugio-morro' },
  tenderos: new Set(['tendero-corralejo', 'tendero-puerto', 'tendero-morro']),
  refugio: 'refugio-corralejo',
  llegada: { zona: 'corralejo', x: 12, y: 5 },
  // Desde Gran Canaria se llega al muelle de Morro Jable (probador, 2026-11-22: llegaba a Corralejo).
  llegadas: { 3: { zona: 'morro', x: 19, y: 19 } },
  // El gimnasio de Aire, con el viento a favor de sus entrenadores (el lado 1).
  campos: { 'gimnasio-aire': { vientoAFavor: 1 } },
  // Un fondo por paisaje, no por zona (autor, 2026-11-22: pintarlos cuesta).
  fondos: {
    dunas: 'fv-dunas',
    corralejo: 'fv-costa',
    puerto: 'fv-costa',
    ajuy: 'fv-costa',
    sotavento: 'fv-costa',
    morro: 'fv-costa',
    cofete: 'fv-costa',
    betancuria: 'fv-interior',
    tindaya: 'fv-interior',
    'cueva-ajuy': 'fv-cueva',
    'gimnasio-aire': 'fv-gimnasio-aire',
  },
};

/** Gran Canaria (ISLA-3.md). Fase 1: Las Palmas, con el gimnasio Eléctrico, y La Isleta. */
export const GRAN_CANARIA: DatosIsla = {
  numero: 3,
  nombre: 'Gran Canaria',
  def: ISLA_3,
  puertas: PUERTAS_ISLA3,
  interiores: INTERIORES_ISLA3,
  encuentros: ENCUENTROS_ISLA3,
  pesca: PESCA_ISLA3,
  entrenadores: ENTRENADORES_ISLA3,
  guion: GUION_ISLA3,
  objetivos: [
    { hasta: 'vencido:aprendiz-electrico-3', texto: 'Vence a los aprendices del gimnasio Eléctrico, en Las Palmas' },
    { hasta: 'amigo2-conocido', texto: 'Sube por Guayadeque y las cumbres hasta el Roque Nublo' },
    { hasta: 'vencido:luchador-3', texto: 'Cruza Tejeda y el pinar de Tamadaba hasta el terrero de Agaete' },
    { hasta: 'gimnasio3-vencido', texto: 'En el terrero de Agaete, lucha con tu amigo contra los dos líderes' },
    { hasta: 'isla3-completada', texto: 'Toma el barco a Tenerife en el muelle de Agaete' },
  ],
  curanderos: { 'enfermera-palmas': 'refugio-palmas', 'enfermera-guayadeque': 'refugio-guayadeque', 'enfermera-tejeda': 'refugio-tejeda', 'enfermera-agaete': 'refugio-agaete' },
  tenderos: new Set(['tendero-palmas', 'tendero-tejeda', 'tendero-agaete']),
  refugio: 'refugio-palmas',
  llegada: { zona: 'palmas', x: 26, y: 4 },
  // Desde Tenerife se llega al muelle de Agaete, el del barco.
  llegadas: { 4: { zona: 'agaete', x: 15, y: 6 } },
  // El gimnasio Eléctrico, con su campo eléctrico (autor, 2026-11-15).
  // El agarre del terrero: tus criaturas pueden quedar confusas (autor, 2026-11-15).
  campos: { 'gimnasio-electrico': { terreno: 'electrico' }, 'gimnasio-lucha': { agarre: true } },
  fondos: { palmas: 'gc-ciudad', isleta: 'gc-isleta', 'gimnasio-electrico': 'gc-gimnasio-electrico', guayadeque: 'gc-barranco', cumbres: 'gc-cumbres', nublo: 'gc-cumbres', tejeda: 'gc-cumbres', tamadaba: 'gc-pinar', agaete: 'gc-isleta', 'gimnasio-lucha': 'gc-terrero', bandama: 'gc-cumbres', maspalomas: 'fv-dunas' },
};

/**
 * Tenerife (ISLA-4.md). Fase 1: Santa Cruz, la llegada en barco desde Agaete, La Laguna y los montes
 * de Anaga. Fase 2: el Puerto de la Cruz con el gimnasio de Agua y sus regatas, La Matanza y
 * Tegueste.
 */
export const TENERIFE: DatosIsla = {
  numero: 4,
  nombre: 'Tenerife',
  def: ISLA_4,
  puertas: PUERTAS_ISLA4,
  interiores: INTERIORES_ISLA4,
  encuentros: ENCUENTROS_ISLA4,
  pesca: PESCA_ISLA4,
  // Con el corazón del Teide (guion-teide.ts): Chano, sus soldados y quien vive dentro; y la cumbre con la
  // Liga (guion-liga.ts).
  entrenadores: { ...ENTRENADORES_ISLA4, ...ENTRENADORES_TEIDE, ...ENTRENADORES_LIGA },
  guion: { ...GUION_ISLA4, ...GUION_TEIDE, ...GUION_LIGA },
  objetivos: [
    { hasta: 'vencido:guarda-anaga', texto: 'Sube a La Laguna y cruza los montes de Anaga hasta la playa de Benijo' },
    { hasta: 'gimnasio4-vencido', texto: 'Ve por la carretera del oeste al Puerto de la Cruz y gana las regatas del gimnasio de Agua' },
    { hasta: 'vencido:mago-tegueste', texto: 'Sube por La Matanza hasta la romería de Tegueste' },
    { hasta: 'guagua-sur', texto: 'Vuelve a Santa Cruz y coge la guagua 111 al sur, en la parada de abajo' },
    { hasta: 'vencido:instructora-radazul', texto: 'Bucea en Radazul y vence a la instructora del club náutico' },
    { hasta: 'vencido:guardesa-abades', texto: 'Coge la guagua a Abades y vence a la guardesa, en la playa' },
    { hasta: 'vencido:pastor-buzanada', texto: 'Sigue en guagua hasta Buzanada, en el interior de Arona' },
    { hasta: 'sello-visto', texto: 'Baja a Los Cristianos y sube al Teide por Los Gigantes y Las Cañadas' },
    { hasta: 'isla4-completada', texto: 'Toma el barco a La Gomera en el muelle de Los Cristianos' },
    // De vuelta de La Palma, con seis pintaderas (TEIDE-Y-LIGA.md).
    { hasta: 'sello-abierto', texto: 'Con las seis pintaderas, sube a la puerta del Sello, en Las Cañadas' },
    { hasta: 'chano-huye', texto: 'Sigue a Chano por dentro del Teide: cruza las bocas del Sello hasta la cámara de Guayota' },
    { hasta: 'liga-vencida', texto: 'Sube en el teleférico a la cumbre del Teide y gana la Liga, en la torre' },
  ],
  curanderos: { 'enfermera-santacruz': 'refugio-santacruz', 'enfermera-laguna': 'refugio-laguna', 'enfermera-puerto': 'refugio-puerto', 'enfermera-radazul': 'refugio-radazul', 'enfermera-buzanada': 'refugio-buzanada', 'enfermera-cristianos': 'refugio-cristianos', 'enfermera-canadas': 'refugio-canadas',
    // La aguadora de Anaga cura a mitad del monte; si después pierdes, vuelves al refugio de La Laguna.
    'aguadora-anaga': 'refugio-laguna',
    // La de la estación vieja, dentro del Teide: si después pierdes, vuelves al de Las Cañadas.
    'enfermera-teide': 'refugio-canadas',
    // La de la Liga: si pierdes en un piso, vuelves al vestíbulo.
    'enfermera-liga': 'liga-vestibulo' },
  tenderos: new Set(['tendero-santacruz', 'tendero-laguna', 'tendero-puerto', 'tendero-radazul', 'tendero-buzanada', 'tendero-cristianos', 'tendero-teide', 'tendero-liga']),
  tiendasDiscos: new Set(['dependienta-discos']),
  refugio: 'refugio-santacruz',
  // Perder en cualquier piso de la Liga te devuelve a su vestíbulo (probador, 2026-12-14: sin hablar
  // antes con su enfermera, acababas en el refugio de Santa Cruz, al pie de la isla).
  refugioAlPerder: Object.fromEntries(SALAS_LIGA.map((s) => [s.id, 'liga-vestibulo'])),
  escenas: ESCENAS_TENERIFE,
  glifos: { quetzaon: GLIFOS_QUETZAON },
  penumbras: PENUMBRAS_TENERIFE,
  encuadres: ENCUADRES_TENERIFE,
  marDeNubes: ['cumbre'],
  llegada: { zona: 'santacruz', x: 29, y: 11 },
  // De vuelta de La Gomera, al muelle de Los Cristianos.
  llegadas: { 5: { zona: 'cristianos', x: 4, y: 14 }, 6: { zona: 'cristianos', x: 4, y: 14 } },
  // Los fondos de Tenerife del autor (2026-12-10). Santa Cruz, con la costa norte (ciudad junto al
  // mar, con el Teide); el gimnasio de Agua, también (sus piscinas); Buzanada, seca, con Fuerteventura.
  fondos: { santacruz: 'tf-ciudad', laguna: 'tf-medianias', anaga: 'tf-laurisilva', puerto: 'tf-costa-norte', matanza: 'tf-medianias', tegueste: 'tf-medianias', 'gimnasio-agua': 'tf-gimnasio-agua', radazul: 'tf-costa-norte', abades: 'tf-costa-sur', buzanada: 'fv-interior', cristianos: 'tf-costa-sur', gigantes: 'tf-costa-sur', canadas: 'tf-canadas',
    // El corazón del Teide, con el de la cueva de Fuerteventura hasta que tenga el suyo.
    'teide-vestibulo': 'fv-cueva', 'teide-galerias': 'fv-cueva', 'teide-lago': 'fv-cueva', 'teide-hielo': 'fv-cueva', 'teide-camara': 'fv-cueva', 'teide-estacion': 'fv-cueva',
    // La cumbre, con el de Las Cañadas; la Liga, con el del gimnasio de Agua hasta que tenga el suyo.
    cumbre: 'tf-canadas', 
    // Los pisos de la Liga, con el fondo que más se parece a cada uno (probador, 2026-12-14: todos
    // llevaban la piscina del gimnasio de Agua).
    'liga-vestibulo': 'combate-gimnasio', 'liga-volcan': 'fv-cueva', 'liga-tormenta': 'gc-gimnasio-electrico', 'liga-laurisilva': 'tf-laurisilva', 'liga-nubes': 'gc-cumbres', 'liga-antiguos': 'fv-cueva', 'liga-terrero': 'gc-terrero', 'liga-estrellas': 'tf-canadas', 'liga-cima': 'tf-canadas' },
  regatas: REGATAS_AGUA,
  // La guagua 111 al sur (fase 3): se coge en Santa Cruz y para en cada zona del sur.
  paradas: {
    santacruz: { zona: 'santacruz', x: 4, y: 26, mira: 'o' },
    radazul: { zona: 'radazul', x: 3, y: 2, mira: 'o' },
    abades: { zona: 'abades', x: 3, y: 2, mira: 'o' },
    buzanada: { zona: 'buzanada', x: 3, y: 2, mira: 'o' },
    cristianos: { zona: 'cristianos', x: 3, y: 2, mira: 'o' },
    canadas: { zona: 'canadas', x: 8, y: 22, mira: 'o' },
    // El teleférico del Teide (TEIDE-Y-LIGA.md): la estación de Las Cañadas y la de la cumbre.
    'canadas-teleferico': { zona: 'canadas', x: 33, y: 13, mira: 'n' },
    cumbre: { zona: 'cumbre', x: 6, y: 17, mira: 'n' },
  },
};

/** La Gomera (ISLA-5.md). Fases 1 a 3: San Sebastián, Hermigua y Agulo, Garajonay, Agando y Chipude, y Valle Gran Rey. */
export const LA_GOMERA: DatosIsla = {
  numero: 5,
  nombre: 'La Gomera',
  def: ISLA_5,
  puertas: PUERTAS_ISLA5,
  silbos: SILBOS_CHIPUDE,
  interiores: INTERIORES_ISLA5,
  encuentros: ENCUENTROS_ISLA5,
  pesca: PESCA_ISLA5,
  entrenadores: ENTRENADORES_ISLA5,
  guion: GUION_ISLA5,
  objetivos: [
    // Se cierra al llegar a Garajonay: el silbador de Agulo se puede esquivar (probador, 2026-12-09).
    { hasta: 'zona:garajonay', texto: 'Sube por el valle de Hermigua hasta Agulo, sobre el acantilado' },
    { hasta: 'silbo-garajonay', texto: 'Sigue los silbidos por la niebla de Garajonay hasta el Alto' },
    { hasta: 'zona:chipude', texto: 'La niebla se ha abierto: baja por el sur hacia el Roque de Agando' },
    { hasta: 'vencido:escaladora-agando', texto: 'Cruza el malpaís de los Roques hasta el mirador y baja por la vereda a Chipude' },
    // El gimnasio, de momento solo la sala (el autor elige su mecánica): el derrumbe de la carretera sur sigue.
    { hasta: 'gimnasio5-vencido', texto: 'Repite los silbos del gimnasio de Chipude y vence a su líder' },
    { hasta: 'zona:vallegranrey', texto: 'Baja por la carretera del sur, ya despejada, a Valle Gran Rey' },
    { hasta: 'isla5-completada', texto: 'Cruza el valle hasta el puerto de Vueltas y toma el barco a La Palma' },
  ],
  curanderos: { 'enfermera-sansebastian': 'refugio-sansebastian', 'enfermera-agulo': 'refugio-agulo', 'vecina-alto': 'refugio-agulo', 'enfermera-chipude': 'refugio-chipude', 'enfermera-vallegranrey': 'refugio-vallegranrey' },
  tenderos: new Set(['tendero-sansebastian', 'tendero-agulo', 'tendero-chipude', 'tendero-vallegranrey']),
  refugio: 'refugio-sansebastian',
  llegada: { zona: 'sansebastian', x: 24, y: 9 },
  // De vuelta de La Palma, al muelle de Vueltas, en Valle Gran Rey.
  llegadas: { 6: { zona: 'vallegranrey', x: 5, y: 22 } },
  // Sin fondos propios todavía: los de Tenerife que más se parecen (2026-12-10). Garajonay es
  // laurisilva como Anaga; San Sebastián, pueblo con puerto y acantilados como la costa sur.
  // Agando y Chipude, cumbre con roques, como las de Gran Canaria.
  fondos: { sansebastian: 'lg-puerto', hermigua: 'lg-valle', garajonay: 'tf-laurisilva', chipude: 'gc-cumbres', vallegranrey: 'lg-valle' },
};

/**
 * La Palma (ISLA-6.md). Fase 1: Santa Cruz de La Palma, la llegada en barco desde Valle Gran Rey, Los Tilos y
 * Garafía. Llegarán Los Llanos, la Caldera (con el gimnasio de Planta), Fuencaliente y el Roque de los Muchachos.
 */
export const LA_PALMA: DatosIsla = {
  numero: 6,
  nombre: 'La Palma',
  def: ISLA_6,
  puertas: PUERTAS_ISLA6,
  interiores: INTERIORES_ISLA6,
  encuentros: ENCUENTROS_ISLA6,
  pesca: PESCA_ISLA6,
  entrenadores: ENTRENADORES_ISLA6,
  guion: GUION_ISLA6,
  objetivos: [
    { hasta: 'zona:tilos', texto: 'Sube por la cuesta del oeste, pasando al estibador, hasta Los Tilos' },
    { hasta: 'zona:garafia', texto: 'Cruza la laurisilva de Los Tilos hasta salir al norte, a Garafía' },
    { hasta: 'zona:llanos', texto: 'Baja por el pinar de Garafía, pasando al guarda, hasta Los Llanos' },
    { hasta: 'zona:caldera', texto: 'Sigue la calle mayor de Los Llanos hacia el este, hasta la Caldera de Taburiente' },
    // El gimnasio de la Caldera espera su mecánica (ISLA-6.md): hasta entonces, el Roque sigue cerrado.
    { hasta: 'gimnasio6-vencido', texto: 'Haz brotar los puentes del gimnasio de la Caldera y vence a su líder' },
    { hasta: 'senor-roque', texto: 'Sube al Roque de los Muchachos: alguien te espera en el mirador, sobre las nubes' },
    // Mientras El Hierro no exista, las seis pintaderas ya abren la puerta del Sello (TEIDE-Y-LIGA.md).
    { hasta: 'sello-abierto', texto: 'Vuelve en barco a Tenerife y sube a la puerta del Sello, en Las Cañadas' },
    // El Hierro (isla 7) aún no existe: la barca del señor espera.
    { hasta: 'isla6-completada', texto: 'La barca del señor saldrá hacia El Hierro cuando se abra el mar de nubes' },
  ],
  curanderos: {
    'enfermera-santacruzpalma': 'refugio-santacruzpalma',
    'enfermera-tilos': 'refugio-tilos',
    'enfermera-garafia': 'refugio-garafia',
    'enfermera-llanos': 'refugio-llanos',
    'enfermera-caldera': 'refugio-caldera',
    'enfermera-fuencaliente': 'refugio-fuencaliente',
  },
  tenderos: new Set(['tendero-santacruzpalma', 'tendero-garafia', 'tendero-llanos', 'tendero-caldera']),
  refugio: 'refugio-santacruzpalma',
  llegada: { zona: 'santacruzpalma', x: 24, y: 14 },
  // Sin fondos propios todavía: los de La Gomera y Tenerife que más se parecen (2026-12-13).
  fondos: { santacruzpalma: 'lg-puerto', tilos: 'tf-laurisilva', garafia: 'gc-pinar', llanos: 'lg-valle', caldera: 'gc-pinar', fuencaliente: 'tf-canadas', roque: 'gc-cumbres' },
};

/** Las islas por su número, de este a oeste. */
export const ISLAS: Readonly<Record<number, DatosIsla>> = { 1: LANZAROTE, 2: FUERTEVENTURA, 3: GRAN_CANARIA, 4: TENERIFE, 5: LA_GOMERA, 6: LA_PALMA };
