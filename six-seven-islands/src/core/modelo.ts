// Tipos de datos del núcleo. Todo lo que se guarda o viaja por la red es JSON plano: nada de
// clases ni funciones. Las reglas vienen de Leyendas de Iberia (obra del autor); el contenido
// (especies, movimientos, objetos) es propio de este juego y va en src/data.

export const ESTADISTICAS = ['vida', 'fuerza', 'escudo', 'magia', 'resMagica', 'celeridad'] as const;
export type Estadistica = (typeof ESTADISTICAS)[number];
export type EstadisticaCombate = Exclude<Estadistica, 'vida'>;
export const ESTADISTICAS_COMBATE: readonly EstadisticaCombate[] = ['fuerza', 'escudo', 'magia', 'resMagica', 'celeridad'];
export type Estadisticas = Record<Estadistica, number>;
/** Etapas de combate, de −6 a +6, de cada estadística salvo la Vida. */
export type Etapas = Record<EstadisticaCombate, number>;

export type Categoria = 'fisico' | 'magico' | 'estado';
/** La cólera (PLAN-ATAQUES.md, de Leyendas): dura hasta que se cura; a veces usa otro ataque. */
export type EstadoAlterado = 'quemado' | 'dormido' | 'paralizado' | 'envenenado' | 'intoxicado' | 'colera';

/**
 * Los climas del combate (PLAN-ATAQUES.md, autor, 2026-11-30). Los pone un ataque de clima durante
 * 5 turnos, o un gimnasio durante todo el combate (`Campo`).
 * - `lluvia`: Agua ×1,5 e Infernal ×0,5. `sol`: al revés.
 * - `arena`: al final de cada turno, 1/16 de Vida a quien no sea Tierra, Roca ni Acero; el Escudo
 *   de los de Tierra cuenta ×1,5.
 * - `granizo`: 1/16 a quien no sea Hielo.
 * - `desprendimiento` (el gimnasio de Roca): 1/16 a quien no sea Roca; Roca ×1,3.
 */
export type Clima = 'lluvia' | 'sol' | 'arena' | 'granizo' | 'desprendimiento';

export type Efecto =
  /** Provoca un estado alterado al objetivo. `prob` en tanto por ciento. */
  | { tipo: 'estado'; estado: EstadoAlterado; prob: number }
  /** Ciega al objetivo de 2 a 5 turnos: falla un 30 % más (PLAN-ATAQUES.md, de Leyendas). */
  | { tipo: 'cegar'; prob: number }
  /** El objetivo pierde el turno si todavía no ha actuado. */
  | { tipo: 'retroceso'; prob: number }
  /** Sube o baja etapas de una estadística. */
  | { tipo: 'etapa'; a: 'propio' | 'objetivo'; estadistica: EstadisticaCombate; cambio: number; prob: number }
  /** Recupera esa fracción del daño causado. */
  | { tipo: 'drenar'; fraccion: number }
  /** Recupera esa fracción de la Vida máxima propia. */
  | { tipo: 'curar'; fraccion: number }
  /** Se protege de todos los ataques este turno. Usarlo seguido sale cada vez peor. */
  | { tipo: 'proteger' }
  /** Quien lo usa pierde esa fracción del daño que causa: el contrapeso de los más fuertes. */
  | { tipo: 'rebote'; fraccion: number }
  /** Si alcanza a alguien, quien lo usa pierde el turno siguiente: se tiene que recuperar. */
  | { tipo: 'recarga' }
  /** Pone ese clima durante 5 turnos. Falla si ya está puesto. */
  | { tipo: 'clima'; clima: Clima };

/**
 * A quién va un movimiento:
 * - `uno`: una criatura rival, la que se elija.
 * - `rivales`: todos los rivales en el campo. Con más de uno, cada golpe hace ×0,75.
 * - `propio`: quien lo usa.
 */
export type ObjetivoMovimiento = 'uno' | 'rivales' | 'propio';

export interface Movimiento {
  id: string;
  nombre: string;
  /** Id del tipo. Cadena vacía: sin tipo. */
  tipo: string;
  categoria: Categoria;
  poder: number;
  /** De 1 a 100. `null`: no falla nunca. */
  precision: number | null;
  pp: number;
  prioridad?: number;
  /** Si no se dice: `propio` para los de estado sin efectos sobre el rival, `uno` para el resto. */
  objetivo?: ObjetivoMovimiento;
  efectos?: Efecto[];
  descripcion?: string;
}

export interface Evolucion {
  a: string;
  nivel: number;
}

export interface Especie {
  id: string;
  nombre: string;
  tipos: [string] | [string, string];
  base: Estadisticas;
  expBase: number;
  /** De 1 a 255: cuanto más alto, más fácil de capturar. */
  ratioCaptura: number;
  aprende: { nivel: number; movimiento: string }[];
  /** Varias entradas: evolución ramificada (el jugador elige). */
  evoluciona?: Evolucion[];
  /** Altura en metros: el tamaño con que se ve (ARTE.md, «Escala de las criaturas»). */
  altura?: number;
  /** El número con que el autor sube su modelo («Pok16. Nombre.glb»): así la nombra él. */
  pok?: number;
  /** Las legendarias (forma única de quintil 5): tienen sus propios sonidos (core/rango.ts). */
  legendaria?: boolean;
  /**
   * La otra forma en que se puede transformar (autor, 2026-11-30: la línea que pasa de avión a
   * robot): otra especie, con sus estadísticas y su modelo. En combate no gasta el turno, pero
   * solo una vez cada `ESPERA_TRANSFORMACION` turnos (core/combate.ts).
   */
  formaAlterna?: string;
  descripcion: string;
}

export interface Temperamento {
  id: string;
  nombre: string;
  /** Si `sube` y `baja` coinciden, el temperamento es neutro. */
  sube: EstadisticaCombate;
  baja: EstadisticaCombate;
}

export interface TipoDef {
  id: string;
  nombre: string;
  color: number;
}

/** Lo que hace un tipo al atacar. Los tipos que no aparecen reciben ×1. */
export interface RelacionTipo {
  eficaz: string[];
  pocoEficaz: string[];
  sinEfecto: string[];
}

export interface DefTablaTipos {
  tipos: TipoDef[];
  relaciones: Record<string, RelacionTipo>;
}

interface ObjetoBase {
  id: string;
  nombre: string;
  descripcion: string;
  /** Precio en tienda. Sin precio, no se vende. */
  precio?: number;
  /** Desde qué isla lo venden las tiendas (por defecto, desde la primera). */
  desdeIsla?: number;
}

export type Objeto = ObjetoBase &
  (
    | { tipo: 'captura'; bonus: number }
    | { tipo: 'curar'; cantidad: number | 'toda' }
    /** Cura esos estados; con `ceguera`, también la ceguera (solo en combate: fuera no dura). */
    | { tipo: 'remedio'; estados: EstadoAlterado[]; ceguera?: boolean }
    | { tipo: 'revivir'; fraccion: number }
    /** Objeto de la historia, para los recados: no se vende ni se usa en combate. */
    | { tipo: 'clave' }
    /** Sube un nivel (el almendrado, del modo desarrollador). */
    | { tipo: 'nivel' }
    /**
     * Un disco de técnica (MT; D4, 2026-12-05): enseña `movimiento` a una criatura con alguno de
     * esos tipos (`todos`, a cualquiera). No se gasta: se compra una vez y vale para siempre. Solo
     * se vende en la tienda especial (`enVentaEspecial`).
     */
    // Un disco de técnica: de un uso, o para siempre (`siempre`) por el triple (autor, 2026-12-07).
    | { tipo: 'tecnica'; movimiento: string; tipos: readonly string[] | 'todos'; siempre?: true }
  );

export interface DatosJuego {
  especies: Record<string, Especie>;
  movimientos: Record<string, Movimiento>;
  temperamentos: Temperamento[];
  tipos: DefTablaTipos;
  objetos: Record<string, Objeto>;
}

export type EstadoCriatura =
  | { tipo: 'quemado' }
  | { tipo: 'dormido'; turnos: number }
  | { tipo: 'paralizado' }
  | { tipo: 'envenenado' }
  /** Veneno grave: cada turno hace más daño (`turnos`/16). */
  | { tipo: 'intoxicado'; turnos: number }
  /** En cólera: el 20 % de las veces usa otro de sus ataques en vez del elegido. */
  | { tipo: 'colera' };

export interface MovimientoAprendido {
  id: string;
  pp: number;
}

/** Un ejemplar concreto. Es lo que se guarda en la partida y viaja en los intercambios. */
export interface Criatura {
  uid: string;
  especie: string;
  mote?: string;
  nivel: number;
  exp: number;
  /** De 1 a 14: lo buena que es. Hace de IV común a todas las estadísticas. */
  valia: number;
  /** Lo que ha subido de Valía acariciando a su entrenador (core/mimo.ts): como mucho +5 sobre la de la captura. */
  valiaGanada?: number;
  temperamento: string;
  vida: number;
  movimientos: MovimientoAprendido[];
  estado: EstadoCriatura | null;
  /** Una salvaje de cada muchas sale con otros colores (core/brillo.ts). */
  brillante?: true;
}
