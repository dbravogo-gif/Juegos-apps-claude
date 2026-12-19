// Combate por turnos N contra N: cada lado tiene 1 o 2 huecos activos. Es una función pura:
// (estado, decisiones) → (estado nuevo, eventos). El estado es JSON plano y lleva su generador,
// así que dos jugadores con el mismo estado y las mismas decisiones llegan al mismo resultado:
// por la red solo viajan las decisiones (DISENO.md, «Con amigos»).

import { intentarCaptura, type ZonaBarra } from './captura';
import { nombreDe, objetoUtil, usarObjeto } from './criatura';
import { MULT_VARIOS_OBJETIVOS, PROB_CRITICO, calcularDanio, type Combatiente } from './danio';
import { calcularEstadisticas, multiplicadorEtapa, vidaMaxima } from './estadisticas';
import { elegirAccionIA, elegirReemplazoIA } from './ia';
import type {
  Clima,
  Criatura,
  DatosJuego,
  Efecto,
  EstadisticaCombate,
  EstadoAlterado,
  Etapas,
  Movimiento,
  ObjetivoMovimiento,
} from './modelo';
import { aplicarExperiencia, expGanada, type SubidaNivel } from './progreso';
import { expRecortada } from './tope-nivel';
import { entero, probabilidad, type EstadoRng } from './rng';

export type IdLado = 0 | 1;
export type Control = 'jugador' | 'ia';
/** Siempre desde el punto de vista del lado 0. */
export type ResultadoCombate = 'victoria' | 'derrota' | 'huida' | 'captura';

export interface Ref {
  lado: IdLado;
  hueco: number;
}

export interface Volatil {
  protegido: boolean;
  /** Veces seguidas que ha usado proteger con éxito. */
  usosProteger: number;
  retrocede: boolean;
  actuado: boolean;
  /** Turnos de confusión que le quedan (si pierde la agarrada del terrero); se quita al cambiarla. */
  confusion?: number;
  /**
   * Turnos de ceguera que le quedan, contando el que la cura (como la confusión del género): se
   * cuenta cada vez que actúa; mientras dure, falla un 30 % más. Se quita al cambiarla.
   */
  ceguera?: number;
  /** Ha alcanzado con un ataque de recarga: el turno siguiente lo pierde. Se quita al cambiarla. */
  recarga?: boolean;
}

/**
 * El campo de un gimnasio (autor, 2026-11-15): lo pone el gimnasio y dura todo el combate.
 * - `clima` (`Clima`): el de Roca, el desprendimiento (autor, 2026-11-30: antes, tormenta de arena).
 *   Un ataque de clima lo tapa mientras dure el suyo.
 * - `terreno: 'electrico'` (Eléctrico): los ataques eléctricos pegan ×1,3.
 * - `vientoAFavor` (Aire): ese lado va el doble de rápido.
 * - `agarre` (Lucha, el terrero): antes del primer turno, la agarrada (`agarrada`). Si el jugador la
 *   pierde, sus criaturas en el campo empiezan confusas, de 2 a 4 turnos.
 */
export interface Campo {
  clima?: Clima;
  terreno?: 'electrico';
  vientoAFavor?: IdLado;
  agarre?: boolean;
}

/** Turnos que dura el clima que pone un ataque, contando el turno en que se usa. */
export const TURNOS_CLIMA = 5;
/** Los climas que dañan al final de cada turno, y los tipos a los que no dañan. */
export const INMUNES_CLIMA = {
  arena: ['tierra', 'roca', 'acero'],
  granizo: ['hielo'],
  desprendimiento: ['roca'],
} as const satisfies Partial<Record<Clima, readonly string[]>>;
type ClimaQueDania = keyof typeof INMUNES_CLIMA;
const dania = (c: Clima | undefined): c is ClimaQueDania => !!c && c in INMUNES_CLIMA;
/** Lo que pegan los ataques de cada tipo con cada clima. */
export const POTENCIA_CLIMA: Readonly<Record<Clima, Readonly<Partial<Record<string, number>>>>> = {
  lluvia: { agua: 1.5, infernal: 0.5 },
  sol: { infernal: 1.5, agua: 0.5 },
  arena: {},
  granizo: {},
  desprendimiento: { roca: 1.3 },
};
/** En la tormenta de arena, el Escudo de los de Tierra cuenta tanto más. */
export const ESCUDO_ARENA = 1.5;
/** El campo eléctrico, sobre los ataques eléctricos. */
export const MULT_CAMPO_ELECTRICO = 1.3;
/** En cólera, este tanto por ciento de las veces usa otro de sus ataques (de Leyendas). */
export const PROB_ARREBATO = 20;
/** Cegada, falla este tanto por ciento más (de Leyendas): la precisión se multiplica por 0,7. */
export const FALLO_CEGADO = 30;
/** Probabilidad (sobre 100) de que una criatura confusa se haga daño a sí misma. */
export const PROB_CONFUSION = 33;

export interface LadoCombate {
  equipo: Criatura[];
  /** Índice en `equipo` de la criatura de cada hueco; −1 si el hueco se ha quedado vacío. */
  activos: number[];
  /** Por hueco: se pierden al retirarse. */
  etapas: Etapas[];
  volatil: Volatil[];
  control: Control;
  /** Índices del equipo que han salido contra el rival actual: se reparten la experiencia. */
  participantes: number[];
  /**
   * Dos contra dos con un amigo (el terrero de Agaete): desde este índice, las criaturas del equipo
   * son del aliado. Las maneja la IA (acción y reemplazo), no ganan experiencia y no se pueden sacar.
   */
  aliadoDesde?: number;
}

export interface EstadoCombate {
  version: 1;
  /** Movimientos anunciados por cada miembro del equipo del jugador, solo en duelos contra entrenadores. */
  vistosIA?: Record<number, string[]>;
  rng: EstadoRng;
  turno: number;
  salvaje: boolean;
  /** Si el lado 0 gana experiencia (no en los retos entre amigos). */
  experiencia: boolean;
  /** El repartidor de experiencia encendido: el resto del equipo se lleva la mitad (D3). */
  repartir?: boolean;
  /** El nivel que ninguna criatura del lado 0 pasa por ahora (tope por gimnasio, 2026-12-13). */
  tope?: number;
  /** Al caer una criatura del rival, se ofrece cambiar la tuya antes de que salga la siguiente (autor, 2026-12-13). */
  ofrecerCambio?: true;
  /** La que va a salir del rival mientras decides si cambias: se fija al ofrecer, para que lo que ves sea lo que sale. */
  oferta?: { ref: Ref; indice: number };
  lados: [LadoCombate, LadoCombate];
  /** Huecos de un lado controlado por un jugador que esperan su criatura de refresco. */
  pendientes: Ref[];
  intentosHuida: number;
  fin: ResultadoCombate | null;
  capturada: Criatura | null;
  /** Lado de la última criatura debilitada: desempata si caen a la vez las últimas de los dos. */
  ultimaCaida: IdLado | null;
  /** Uids de las criaturas que pueden desobedecer (la inicial, hasta hablar con el anciano). */
  rebeldes: string[];
  /** El campo del gimnasio, si lo hay. */
  campo?: Campo;
  /** El clima que ha puesto un ataque y los turnos que le quedan: manda sobre el del campo. */
  clima?: { tipo: Clima; turnos: number };
  /** Por uid, el turno en que se transformó por última vez (para la espera entre transformaciones). */
  transformaciones?: Record<string, number>;
  /** El lado que ganó la agarrada del terrero (`agarrada`): en el primer turno actúa antes. */
  iniciativa?: IdLado;
}

export type Accion =
  /**
   * `indice` del movimiento. Sin PP en ninguno, se usa el Empujón y el índice no importa.
   * `transformar`: antes, al empezar el turno, cambia a su forma alterna (no gasta el turno).
   */
  | { tipo: 'movimiento'; indice: number; objetivo?: Ref; transformar?: boolean }
  | { tipo: 'cambio'; indice: number }
  /** `objetivo`: índice del equipo propio (curas) o se ignora (captura). `calidad`: del lanzamiento. */
  | { tipo: 'objeto'; objeto: string; objetivo?: number; calidad?: number }
  | { tipo: 'huir' };

/** Una acción por hueco; `null` en los huecos vacíos o debilitados. */
export type Decisiones = Partial<Record<IdLado, (Accion | null)[]>>;

export interface FichaCombate {
  uid: string;
  especie: string;
  nombre: string;
  nivel: number;
  vida: number;
  vidaMax: number;
  estado: EstadoAlterado | null;
  brillante?: true;
}

export type CausaDanio = 'golpe' | 'retroceso' | 'quemadura' | 'veneno' | 'confusion' | ClimaQueDania;

export type Evento =
  | { tipo: 'entrada'; ref: Ref; ficha: FichaCombate }
  | { tipo: 'retirada'; ref: Ref; nombre: string }
  | { tipo: 'usa'; ref: Ref; nombre: string; movimiento: string }
  | { tipo: 'noSeMueve'; ref: Ref; nombre: string; motivo: 'dormido' | 'paralizado' | 'retroceso' | 'recarga' }
  /** La inicial rebelde no hace caso: usa otro movimiento o se distrae y no hace nada. */
  | { tipo: 'desobedece'; ref: Ref; nombre: string; como: 'otro' | 'distrae' }
  | { tipo: 'despierta'; ref: Ref; nombre: string }
  | { tipo: 'falla'; ref: Ref; nombre: string }
  | { tipo: 'sinObjetivo'; ref: Ref }
  | { tipo: 'sinEfecto'; ref: Ref; nombre: string }
  | { tipo: 'protege'; ref: Ref; nombre: string }
  | { tipo: 'protegido'; ref: Ref; nombre: string }
  | { tipo: 'danio'; ref: Ref; cantidad: number; vida: number; vidaMax: number; eficacia: number; critico: boolean; causa: CausaDanio }
  /** Al empezar, el campo del gimnasio. */
  | { tipo: 'campo'; campo: Campo }
  /** Un ataque pone un clima. */
  | { tipo: 'clima'; ref: Ref; nombre: string; clima: Clima; turnos: number }
  /** Se acaba el clima de un ataque; `vuelve`, el del campo, si lo hay. */
  | { tipo: 'climaAcaba'; clima: Clima; vuelve?: Clima }
  /** Cambia a su forma alterna al empezar el turno: `ficha`, ya con la especie nueva. */
  | { tipo: 'transforma'; ref: Ref; nombre: string; de: string; ficha: FichaCombate }
  /** Confusa: al empezar (por el agarre) o al ir a moverse. */
  | { tipo: 'confuso'; ref: Ref; nombre: string; inicio: boolean }
  | { tipo: 'seHiere'; ref: Ref; nombre: string }
  | { tipo: 'desconfusa'; ref: Ref; nombre: string }
  /** En cólera, usa otro de sus ataques en vez del elegido. */
  | { tipo: 'arrebato'; ref: Ref; nombre: string }
  | { tipo: 'cegado'; ref: Ref; nombre: string }
  | { tipo: 'recuperaVista'; ref: Ref; nombre: string }
  /** Ha fallado por estar cegada. */
  | { tipo: 'fallaCiego'; ref: Ref; nombre: string }
  | { tipo: 'curacion'; ref: Ref; cantidad: number; vida: number; vidaMax: number }
  | { tipo: 'estado'; ref: Ref; nombre: string; estado: EstadoAlterado }
  | { tipo: 'etapa'; ref: Ref; nombre: string; estadistica: EstadisticaCombate; cambio: number }
  | { tipo: 'debilitado'; ref: Ref; nombre: string }
  /** `tope`: el nivel que frenó la experiencia (se llevó menos de lo que le tocaba). */
  | { tipo: 'experiencia'; indice: number; nombre: string; cantidad: number; subidas: SubidaNivel[]; repartida?: true; tope?: number }
  | { tipo: 'objetoUsado'; lado: IdLado; objeto: string; objetivo: number | null }
  | { tipo: 'captura'; presa: Ref; objeto: string; exito: boolean; sacudidas: number }
  | { tipo: 'huida'; exito: boolean }
  | { tipo: 'reemplazoPendiente'; ref: Ref }
  /** Va a salir una del rival, de este tipo (el primero): puedes cambiar la tuya antes (`responderOferta`). */
  | { tipo: 'ofreceCambio'; tipoRival: string }
  | { tipo: 'fin'; resultado: ResultadoCombate };

export interface Resultado {
  estado: EstadoCombate;
  eventos: Evento[];
}

export interface ParametrosCombate {
  equipos: [Criatura[], Criatura[]];
  /** Criaturas activas por lado: 1 (1 contra 1) o 2 (2 contra 2). */
  formato: 1 | 2;
  salvaje: boolean;
  control: [Control, Control];
  rng: EstadoRng;
  /** Si el lado 0 gana experiencia. Obligatorio: en los retos entre amigos, `false`. */
  experiencia: boolean;
  /**
   * El repartidor de experiencia (autor, 2026-11-26, D3; como en los primeros juegos del género):
   * las que han luchado se llevan la mitad y el resto del equipo en pie, la otra mitad.
   */
  repartir?: boolean;
  /** El tope de nivel por gimnasio (core/tope-nivel.ts): sin él, la experiencia no se recorta. */
  tope?: number;
  /**
   * Al caer una criatura de un rival que maneja la IA (uno contra uno), se ofrece cambiar la tuya sin
   * gastar turno, y solo se dice el tipo de la que va a salir, no cuál (autor, 2026-12-13). Quien lo
   * enciende responde con `responderOferta()`; sin él, el rival saca la siguiente al momento.
   */
  ofrecerCambio?: boolean;
  /** Uids de las criaturas que pueden desobedecer (F25): la inicial, hasta el anciano. */
  rebeldes?: string[];
  /** El campo del gimnasio donde se lucha. */
  campo?: Campo;
  /** Las criaturas del lado 0 desde este índice son de un aliado que maneja la IA. */
  aliadoDesde?: number;
  /** Si se enfrentan dos entrenadores distintos, dónde empieza el equipo del segundo. */
  segundoRivalDesde?: number;
  /** Los índices de las activas al empezar, por lado (si no, las primeras en pie). */
  activosIniciales?: [number[], number[]];
}

/** Si el índice del equipo es de una criatura del aliado. */
export const delAliado = (l: LadoCombate, indice: number): boolean => l.aliadoDesde !== undefined && indice >= l.aliadoDesde;

/** Sin PP en ningún movimiento: golpe sin tipo con rebote de un cuarto del daño. */
export const EMPUJON: Movimiento = {
  id: 'empujon',
  nombre: 'Empujón',
  tipo: '',
  categoria: 'fisico',
  poder: 50,
  precision: null,
  pp: 1,
  efectos: [{ tipo: 'rebote', fraccion: 1 / 4 }],
};
/** Probabilidad de no moverse estando paralizado. */
export const PROB_PARALISIS = 25;
/**
 * La inicial rebelde no hace caso en este tanto por ciento de sus turnos (DISENO.md). Era 45; el
 * autor lo bajó al 20 el 2026-12-10 porque con 45 había combates enteros sin hacer caso.
 */
export const PROB_DESOBEDIENCIA = 20;

export const etapasCero = (): Etapas => ({ fuerza: 0, escudo: 0, magia: 0, resMagica: 0, celeridad: 0 });
export const volatilCero = (): Volatil => ({ protegido: false, usosProteger: 0, retrocede: false, actuado: false });
const vivo = (c: Criatura | undefined): c is Criatura => !!c && c.vida > 0;
const otro = (lado: IdLado): IdLado => (lado === 0 ? 1 : 0);

// ——— Consultas ———

/** El clima que hay: el de un ataque, mientras dure, o si no el del campo. */
export function climaActual(e: EstadoCombate): Clima | undefined {
  return e.clima?.tipo ?? e.campo?.clima;
}

/** Si esa criatura pierde este turno por recuperarse de un ataque de recarga: no elige nada. */
export function debeRecargar(e: EstadoCombate, ref: Ref): boolean {
  return !!e.lados[ref.lado].volatil[ref.hueco]?.recarga;
}

/**
 * Lo que el sitio suma o quita a un golpe: el campo eléctrico, la potencia que da o quita el clima
 * y el Escudo de los de Tierra en la arena (que equivale a dividir el daño). Lo usa también la IA.
 */
export function multEntorno(e: EstadoCombate, obj: Ref, mov: Movimiento, datos: DatosJuego): number {
  const clima = climaActual(e);
  const campo = e.campo?.terreno === 'electrico' && mov.tipo === 'electrico' ? MULT_CAMPO_ELECTRICO : 1;
  const potencia = (clima && POTENCIA_CLIMA[clima][mov.tipo]) || 1;
  const def = criaturaEn(e, obj);
  const escudo = clima === 'arena' && mov.categoria === 'fisico' && def && datos.especies[def.especie].tipos.includes('tierra') ? 1 / ESCUDO_ARENA : 1;
  return campo * potencia * escudo;
}

export function criaturaEn(e: EstadoCombate, ref: Ref): Criatura | undefined {
  const lado = e.lados[ref.lado];
  const i = lado.activos[ref.hueco];
  return i === undefined || i < 0 ? undefined : lado.equipo[i];
}

/** Huecos con una criatura en pie. */
export function refsVivas(e: EstadoCombate, lado: IdLado): Ref[] {
  return e.lados[lado].activos
    .map((_, hueco) => ({ lado, hueco }))
    .filter((ref) => vivo(criaturaEn(e, ref)));
}

// Solo las salvajes que siguen en pie pueden perderse al huir.
export function hayBrillanteSalvaje(e: EstadoCombate): boolean {
  return e.salvaje && refsVivas(e, 1).some((ref) => criaturaEn(e, ref)?.brillante);
}

/** Índices del equipo que pueden salir al campo en un cambio. */
export function banquillo(e: EstadoCombate, lado: IdLado): number[] {
  const l = e.lados[lado];
  return l.equipo.map((_, i) => i).filter((i) => vivo(l.equipo[i]) && !l.activos.includes(i));
}

export function fichaDe(c: Criatura, datos: DatosJuego): FichaCombate {
  return {
    uid: c.uid,
    especie: c.especie,
    nombre: nombreDe(c, datos),
    nivel: c.nivel,
    vida: c.vida,
    vidaMax: vidaMaxima(c, datos),
    estado: c.estado?.tipo ?? null,
    ...(c.brillante ? { brillante: true as const } : {}),
  };
}

export function objetivoDe(mov: Movimiento): ObjetivoMovimiento {
  if (mov.objetivo) return mov.objetivo;
  const alRival = (mov.efectos ?? []).some((f) => f.tipo === 'estado' || f.tipo === 'cegar' || f.tipo === 'retroceso' || (f.tipo === 'etapa' && f.a === 'objetivo'));
  return mov.categoria === 'estado' && !alRival ? 'propio' : 'uno';
}

function sinPP(c: Criatura): boolean {
  return c.movimientos.every((m) => m.pp <= 0);
}

export function celeridadEfectiva(e: EstadoCombate, ref: Ref, datos: DatosJuego): number {
  const c = criaturaEn(e, ref);
  if (!c) return 0;
  const v = calcularEstadisticas(c, datos).celeridad * multiplicadorEtapa(e.lados[ref.lado].etapas[ref.hueco].celeridad);
  const viento = e.campo?.vientoAFavor === ref.lado ? 2 : 1;
  return (c.estado?.tipo === 'paralizado' ? v * 0.5 : v) * viento;
}

/** El golpe de una criatura confusa contra sí misma: sin tipo, físico, de poder 40. */
const GOLPE_CONFUSO: Movimiento = { id: 'golpe-confuso', nombre: 'Golpe confuso', tipo: '', categoria: 'fisico', poder: 40, precision: null, pp: 1 };

// ——— Inicio ———

export function iniciarCombate(p: ParametrosCombate, datos: DatosJuego): Resultado {
  const lados = p.equipos.map((equipo, l) => {
    const copia = structuredClone(equipo);
    const vivos = copia.map((_, i) => i).filter((i) => vivo(copia[i]));
    if (vivos.length === 0) throw new Error(`El lado ${l} no tiene ninguna criatura en pie`);
    const activos = p.activosIniciales?.[l] ?? vivos.slice(0, p.formato);
    return {
      equipo: copia,
      activos,
      etapas: activos.map(etapasCero),
      volatil: activos.map(volatilCero),
      control: p.control[l],
      participantes: activos.filter((i) => !(l === 0 && p.aliadoDesde !== undefined && i >= p.aliadoDesde)),
      ...(l === 0 && p.aliadoDesde !== undefined ? { aliadoDesde: p.aliadoDesde } : {}),
      ...(l === 1 && p.segundoRivalDesde !== undefined ? { aliadoDesde: p.segundoRivalDesde } : {}),
    } satisfies LadoCombate;
  }) as [LadoCombate, LadoCombate];
  const e: EstadoCombate = {
    version: 1,
    rng: structuredClone(p.rng),
    turno: 0,
    salvaje: p.salvaje,
    experiencia: p.experiencia,
    ...(p.repartir ? { repartir: true } : {}),
    ...(p.tope !== undefined ? { tope: p.tope } : {}),
    ...(p.ofrecerCambio ? { ofrecerCambio: true as const } : {}),
    lados,
    pendientes: [],
    intentosHuida: 0,
    fin: null,
    capturada: null,
    ultimaCaida: null,
    rebeldes: [...(p.rebeldes ?? [])],
    ...(p.campo ? { campo: structuredClone(p.campo) } : {}),
  };
  const eventos: Evento[] = [];
  for (const lado of [1, 0] as IdLado[]) {
    e.lados[lado].activos.forEach((i, hueco) => eventos.push({ tipo: 'entrada', ref: { lado, hueco }, ficha: fichaDe(e.lados[lado].equipo[i], datos) }));
  }
  // El agarre del terrero ya no confunde aquí: lo decide la agarrada (`agarrada`).
  if (e.campo) eventos.push({ tipo: 'campo', campo: e.campo });
  return { estado: e, eventos };
}

// ——— Validación ———

/** Lanza un error si la acción no se puede hacer desde ese hueco. */
export function validarAccion(e: EstadoCombate, ref: Ref, a: Accion, datos: DatosJuego): void {
  const c = criaturaEn(e, ref);
  if (!vivo(c)) throw new Error(`No hay criatura en pie en el hueco ${ref.lado}:${ref.hueco}`);
  const lado = e.lados[ref.lado];
  switch (a.tipo) {
    case 'movimiento': {
      if (sinPP(c)) return; // Empujón.
      const m = c.movimientos[a.indice];
      if (!m) throw new Error(`Movimiento ${a.indice} inexistente`);
      if (m.pp <= 0) throw new Error(`${m.id} no tiene PP`);
      if (a.objetivo && a.objetivo.lado === ref.lado) throw new Error('En esta versión no se ataca al propio lado');
      return;
    }
    case 'cambio':
      if (!banquillo(e, ref.lado).includes(a.indice)) throw new Error(`La criatura ${a.indice} no puede salir`);
      if (delAliado(lado, a.indice)) throw new Error('Esa criatura es de tu aliado');
      return;
    case 'huir':
      if (!e.salvaje) throw new Error('No se puede huir de un entrenador');
      return;
    case 'objeto': {
      const o = datos.objetos[a.objeto];
      if (!o) throw new Error(`Objeto desconocido: ${a.objeto}`);
      if (o.tipo === 'captura') {
        if (!e.salvaje) throw new Error('No se captura la criatura de un entrenador');
        if (refsVivas(e, otro(ref.lado)).length !== 1) throw new Error('Solo se captura cuando queda una criatura salvaje');
        return;
      }
      if (o.tipo === 'clave') throw new Error('Los objetos clave no se usan en combate');
      if (o.tipo === 'tecnica') throw new Error('Los discos de técnica no se usan en combate');
      const objetivo = lado.equipo[a.objetivo ?? -1];
      if (!objetivo || !objetoUtilEnCombate(e, ref.lado, a.objetivo ?? -1, a.objeto, datos)) throw new Error(`${a.objeto} no sirve sobre esa criatura`);
      return;
    }
  }
}

/**
 * Valida las acciones de todos los huecos de un lado a la vez: además de cada una por separado,
 * que dos huecos no saquen a la misma criatura ni usen dos objetos sobre la misma. La interfaz la
 * usa antes de enviar las decisiones.
 */
export function validarDecisiones(e: EstadoCombate, lado: IdLado, acciones: (Accion | null | undefined)[], datos: DatosJuego): void {
  const cambios = new Set<number>();
  const curados = new Set<number>();
  for (const ref of refsVivas(e, lado)) {
    if (debeRecargar(e, ref)) continue; // Pierde el turno: lo que se haya elegido no cuenta.
    const a = acciones[ref.hueco];
    if (!a) throw new Error(`Falta la decisión del hueco ${lado}:${ref.hueco}`);
    validarAccion(e, ref, a, datos);
    if (a.tipo === 'cambio') {
      if (cambios.has(a.indice)) throw new Error(`La criatura ${a.indice} no puede salir a dos huecos`);
      cambios.add(a.indice);
    }
    if (a.tipo === 'objeto' && datos.objetos[a.objeto].tipo !== 'captura') {
      if (curados.has(a.objetivo!)) throw new Error('Dos objetos sobre la misma criatura en un turno');
      curados.add(a.objetivo!);
    }
    if (a.tipo === 'objeto' && datos.objetos[a.objeto].tipo === 'captura' && acciones.some((b, h) => h !== ref.hueco && b?.tipo === 'objeto' && datos.objetos[b.objeto].tipo === 'captura')) {
      throw new Error('Solo se lanza un objeto de captura por turno');
    }
  }
}

// ——— Turno ———

interface Turno {
  ref: Ref;
  accion: Accion;
  grupo: number;
  prioridad: number;
  celeridad: number;
  desempate: number;
}

const GRUPO: Record<Accion['tipo'], number> = { huir: 3, cambio: 2, objeto: 1, movimiento: 0 };

/** Turnos entre una transformación y la siguiente de la misma criatura (autor, 2026-11-30: 1 de cada 3). */
export const ESPERA_TRANSFORMACION = 3;

/** Turnos que le faltan para poder transformarse (0: ya puede); null si no tiene forma alterna. */
export function esperaTransformacion(e: EstadoCombate, ref: Ref, datos: DatosJuego): number | null {
  const c = criaturaEn(e, ref);
  if (!c || !datos.especies[c.especie]?.formaAlterna) return null;
  const ultima = e.transformaciones?.[c.uid];
  // El turno que se resolverá es el siguiente (`turno + 1`).
  return ultima === undefined ? 0 : Math.max(0, ultima + ESPERA_TRANSFORMACION - (e.turno + 1));
}

/** Cambia a su forma alterna con el mismo porcentaje de vida; conserva ataques, estado y etapas. */
export function transformarCriatura(c: Criatura, datos: DatosJuego): Criatura {
  const a = datos.especies[c.especie]?.formaAlterna;
  if (!a || !datos.especies[a]) throw new Error(`${c.especie} no tiene forma alterna`);
  const antes = vidaMaxima(c, datos);
  const r: Criatura = { ...structuredClone(c), especie: a };
  r.vida = c.vida <= 0 ? 0 : Math.max(1, Math.round((c.vida / antes) * vidaMaxima(r, datos)));
  return r;
}

/** Resuelve un turno completo. No modifica el estado recibido. */
export function resolverTurno(estado: EstadoCombate, decisiones: Decisiones, datos: DatosJuego): Resultado {
  if (estado.fin) throw new Error('El combate ya ha terminado');
  if (estado.pendientes.length) throw new Error('Faltan criaturas de refresco: usa reemplazar()');
  if (estado.oferta) throw new Error('Hay una oferta de cambio sin responder: usa responderOferta()');
  const e: EstadoCombate = structuredClone(estado);
  const ev: Evento[] = [];
  e.turno += 1;

  // Ambos deciden sobre la posición inicial. Una transformación elegida este turno todavía
  // es secreta. Solo se comparte el generador de la copia para conservar el orden de tiradas.
  const alDecidir = { ...estado, turno: e.turno, rng: e.rng };
  const turnos: Turno[] = [];
  for (const lado of [0, 1] as IdLado[]) {
    const l = e.lados[lado];
    // La IA decide por el lado que maneja y por las criaturas del aliado (dos contra dos con un amigo).
    const decideIA = (hueco: number) => l.control === 'ia' || delAliado(l, l.activos[hueco]!);
    let primeraOrden: Accion | undefined;
    const acciones: (Accion | null | undefined)[] =
      l.control === 'ia' || l.aliadoDesde !== undefined
        ? l.activos.map((_, hueco) => {
            if (!decideIA(hueco)) return decisiones[lado]?.[hueco] ?? null;
            const ref = { lado, hueco };
            if (!vivo(criaturaEn(e, ref))) return null;
            const accion = elegirAccionIA(alDecidir, ref, datos, primeraOrden);
            // Compartir exclusivamente una decisión del propio entrenador. Nunca la orden de un jugador.
            if (lado === 1 && l.control === 'ia' && !e.salvaje && hueco === 0) primeraOrden = accion;
            return accion;
          })
        : (decisiones[lado] ?? []);
    validarDecisiones(e, lado, acciones, datos);
    for (const ref of refsVivas(e, lado)) {
      const recarga = debeRecargar(e, ref);
      const accion: Accion = recarga ? RECUPERARSE : acciones[ref.hueco]!;
      // La transformación va primero, antes de ordenar: cambia su Celeridad. Si aún no puede, no.
      // (`e.turno` ya es el de este turno: la espera se cuenta desde él.)
      const ultima = e.transformaciones?.[criaturaEn(e, ref)!.uid];
      const puede = !!datos.especies[criaturaEn(e, ref)!.especie]?.formaAlterna && (ultima === undefined || e.turno - ultima >= ESPERA_TRANSFORMACION);
      if (accion.tipo === 'movimiento' && accion.transformar && puede) {
        const vieja = criaturaEn(e, ref)!;
        const nueva = transformarCriatura(vieja, datos);
        e.lados[lado].equipo[e.lados[lado].activos[ref.hueco]!] = nueva;
        (e.transformaciones ??= {})[nueva.uid] = e.turno;
        ev.push({ tipo: 'transforma', ref, nombre: nombreDe(nueva, datos), de: vieja.especie, ficha: fichaDe(nueva, datos) });
      }
      const c = criaturaEn(e, ref)!;
      const mov = accion.tipo === 'movimiento' ? movimientoUsado(c, accion.indice, datos) : null;
      turnos.push({
        ref,
        accion,
        grupo: GRUPO[accion.tipo],
        prioridad: recarga ? 0 : (mov?.prioridad ?? 0),
        celeridad: celeridadEfectiva(e, ref, datos),
        desempate: entero(e.rng, 0, 0xffff),
      });
    }
  }
  // En el primer turno, el que ganó la agarrada va antes que el otro en cada grupo, aunque este
  // sea más rápido o use un ataque con prioridad: «empiezas tú» se cumple.
  const ini = e.turno === 1 ? e.iniciativa : undefined;
  const primero = (t: { ref: Ref }) => (ini !== undefined && t.ref.lado === ini ? 1 : 0);
  turnos.sort((a, b) => b.grupo - a.grupo || primero(b) - primero(a) || b.prioridad - a.prioridad || b.celeridad - a.celeridad || b.desempate - a.desempate);

  for (const t of turnos) {
    if (e.fin) break;
    if (!vivo(criaturaEn(e, t.ref))) continue;
    actuar(e, t.ref, t.accion, datos, ev);
    comprobarFin(e, ev);
  }
  if (!e.fin) finDeTurno(e, datos, ev);
  if (!e.fin) prepararReemplazos(e, datos, ev);
  return { estado: e, eventos: ev };
}

/** Probabilidad de ganar la agarrada con la flecha en el blanco; en el verde se gana siempre y en el gris, nunca. */
export const PROB_AGARRADA_BLANCA = 50;

/**
 * La agarrada de lucha canaria antes de un combate del terrero (`ISLA-3.md`, C; campo `agarre`):
 * según dónde pare el jugador (lado 0) la flecha de la barra, la gana o la pierde. Quien la gana
 * empieza el primer turno (`iniciativa`); si la pierde, sus criaturas en el campo quedan confusas de
 * 2 a 4 turnos (te tumban). Solo antes del primer turno. Devuelve una copia y los eventos.
 */
export function agarrada(estado: EstadoCombate, zona: ZonaBarra, datos: DatosJuego): { estado: EstadoCombate; gana: boolean; eventos: Evento[] } {
  if (estado.turno > 0) throw new Error('La agarrada es antes del primer turno');
  const e: EstadoCombate = structuredClone(estado);
  const gana = zona === 'verde' || (zona === 'blanca' && probabilidad(e.rng, PROB_AGARRADA_BLANCA));
  e.iniciativa = gana ? 0 : 1;
  const eventos: Evento[] = [];
  if (!gana) {
    e.lados[0].activos.forEach((i, hueco) => {
      e.lados[0].volatil[hueco].confusion = entero(e.rng, 2, 4) + 1;
      eventos.push({ tipo: 'confuso', ref: { lado: 0, hueco }, nombre: nombreDe(e.lados[0].equipo[i], datos), inicio: true });
    });
  }
  return { estado: e, gana, eventos };
}

/** Pone una criatura de refresco en un hueco pendiente de un lado controlado por un jugador. */
export function reemplazar(estado: EstadoCombate, ref: Ref, indice: number, datos: DatosJuego): Resultado {
  const p = estado.pendientes.findIndex((r) => r.lado === ref.lado && r.hueco === ref.hueco);
  if (p < 0) throw new Error(`El hueco ${ref.lado}:${ref.hueco} no espera reemplazo`);
  if (!banquillo(estado, ref.lado).includes(indice)) throw new Error(`La criatura ${indice} no puede salir`);
  const e: EstadoCombate = structuredClone(estado);
  const ev: Evento[] = [];
  e.pendientes.splice(p, 1);
  meter(e, ref, indice, datos, ev);
  return { estado: e, eventos: ev };
}

/**
 * Responde a la oferta de cambio: `indice` es la criatura tuya que sale (sin gastar turno), o `null`
 * para seguir con la que está. Después sale la del rival, la que se anunció.
 */
export function responderOferta(estado: EstadoCombate, indice: number | null, datos: DatosJuego): Resultado {
  const o = estado.oferta;
  if (!o) throw new Error('No hay ninguna oferta de cambio');
  const ref: Ref = { lado: 0, hueco: 0 };
  if (indice !== null && !banquillo(estado, 0).includes(indice)) throw new Error(`La criatura ${indice} no puede salir`);
  const e: EstadoCombate = structuredClone(estado);
  const ev: Evento[] = [];
  delete e.oferta;
  if (indice !== null) {
    const c = criaturaEn(e, ref)!;
    // Como en un cambio normal: al retirarse, la intoxicación vuelve a empezar desde 1/16.
    if (c.estado?.tipo === 'intoxicado') c.estado.turnos = 1;
    ev.push({ tipo: 'retirada', ref, nombre: nombreDe(c, datos) });
    meter(e, ref, indice, datos, ev);
  }
  meter(e, o.ref, o.indice, datos, ev);
  return { estado: e, eventos: ev };
}

/** Lo que «hace» la que se recupera de un ataque de recarga: al ir a moverse, pierde el turno. */
const RECUPERARSE: Accion = { tipo: 'movimiento', indice: 0 };

function movimientoUsado(c: Criatura, indice: number, datos: DatosJuego): Movimiento {
  return sinPP(c) ? EMPUJON : datos.movimientos[c.movimientos[indice].id];
}

function actuar(e: EstadoCombate, ref: Ref, a: Accion, datos: DatosJuego, ev: Evento[]): void {
  const lado = e.lados[ref.lado];
  switch (a.tipo) {
    case 'huir': {
      e.intentosHuida += 1;
      const max = (l: IdLado) => Math.max(1, ...refsVivas(e, l).map((r) => celeridadEfectiva(e, r, datos)));
      const propia = max(ref.lado);
      const rival = max(otro(ref.lado));
      const exito = propia >= rival || entero(e.rng, 0, 255) < Math.floor((propia * 128) / rival) + 30 * e.intentosHuida;
      ev.push({ tipo: 'huida', exito });
      if (exito) terminar(e, 'huida', ev);
      return;
    }
    case 'cambio': {
      const c = criaturaEn(e, ref)!;
      // Al retirarse, la intoxicación vuelve a empezar desde 1/16.
      if (c.estado?.tipo === 'intoxicado') c.estado.turnos = 1;
      ev.push({ tipo: 'retirada', ref, nombre: nombreDe(c, datos) });
      meter(e, ref, a.indice, datos, ev);
      return;
    }
    case 'objeto': {
      const o = datos.objetos[a.objeto];
      if (o.tipo === 'captura') {
        const presaRef = refsVivas(e, otro(ref.lado))[0];
        const presa = criaturaEn(e, presaRef)!;
        ev.push({ tipo: 'objetoUsado', lado: ref.lado, objeto: a.objeto, objetivo: null });
        const r = intentarCaptura(
          {
            vida: presa.vida,
            vidaMax: vidaMaxima(presa, datos),
            ratio: datos.especies[presa.especie].ratioCaptura,
            bonus: o.bonus,
            estado: presa.estado,
            calidad: a.calidad ?? 0.5,
          },
          e.rng,
        );
        ev.push({ tipo: 'captura', presa: presaRef, objeto: a.objeto, ...r });
        if (r.exito) {
          e.capturada = structuredClone(presa);
          terminar(e, 'captura', ev);
        }
        return;
      }
      const i = a.objetivo!;
      const antes = lado.equipo[i].vida;
      const hueco = lado.activos.indexOf(i);
      // El colirio: quita la ceguera de la que está en el campo (fuera de combate no hay ceguera).
      const def = datos.objetos[a.objeto]!;
      const quitaCeguera = def.tipo === 'remedio' && def.ceguera && hueco >= 0 && (lado.volatil[hueco]!.ceguera ?? 0) > 0;
      if (objetoUtil(lado.equipo[i], a.objeto, datos)) lado.equipo[i] = usarObjeto(lado.equipo[i], a.objeto, datos);
      ev.push({ tipo: 'objetoUsado', lado: ref.lado, objeto: a.objeto, objetivo: i });
      if (quitaCeguera) {
        lado.volatil[hueco]!.ceguera = 0;
        ev.push({ tipo: 'recuperaVista', ref: { lado: ref.lado, hueco }, nombre: nombreDe(lado.equipo[i], datos) });
      }
      const c = lado.equipo[i];
      if (hueco >= 0 && c.vida !== antes) {
        ev.push({ tipo: 'curacion', ref: { lado: ref.lado, hueco }, cantidad: c.vida - antes, vida: c.vida, vidaMax: vidaMaxima(c, datos) });
      }
      return;
    }
    case 'movimiento':
      ejecutarMovimiento(e, ref, a, datos, ev);
  }
}

function meter(e: EstadoCombate, ref: Ref, indice: number, datos: DatosJuego, ev: Evento[]): void {
  const lado = e.lados[ref.lado];
  lado.activos[ref.hueco] = indice;
  lado.etapas[ref.hueco] = etapasCero();
  lado.volatil[ref.hueco] = volatilCero();
  if (!lado.participantes.includes(indice) && !delAliado(lado, indice)) lado.participantes.push(indice);
  ev.push({ tipo: 'entrada', ref, ficha: fichaDe(lado.equipo[indice], datos) });
}

function ejecutarMovimiento(
  e: EstadoCombate,
  ref: Ref,
  a: Extract<Accion, { tipo: 'movimiento' }>,
  datos: DatosJuego,
  ev: Evento[],
): void {
  const c = criaturaEn(e, ref)!;
  const nombre = nombreDe(c, datos);
  const vol = e.lados[ref.lado].volatil[ref.hueco];
  vol.actuado = true;

  // Tras un ataque de recarga, se recupera: pierde el turno (antes que nada: no gasta sueño).
  if (vol.recarga) {
    delete vol.recarga;
    ev.push({ tipo: 'noSeMueve', ref, nombre, motivo: 'recarga' });
    return;
  }
  if (c.estado?.tipo === 'dormido') {
    c.estado.turnos -= 1;
    if (c.estado.turnos > 0) {
      ev.push({ tipo: 'noSeMueve', ref, nombre, motivo: 'dormido' });
      return;
    }
    c.estado = null;
    ev.push({ tipo: 'despierta', ref, nombre });
  }
  if (vol.retrocede) {
    ev.push({ tipo: 'noSeMueve', ref, nombre, motivo: 'retroceso' });
    return;
  }
  if (c.estado?.tipo === 'paralizado' && probabilidad(e.rng, PROB_PARALISIS)) {
    ev.push({ tipo: 'noSeMueve', ref, nombre, motivo: 'paralizado' });
    return;
  }
  // Confusa (el agarre): un turno menos cada vez; mientras dure, a veces se golpea a sí misma.
  if (vol.confusion) {
    vol.confusion -= 1;
    if (vol.confusion <= 0) {
      vol.confusion = 0;
      ev.push({ tipo: 'desconfusa', ref, nombre });
    } else {
      ev.push({ tipo: 'confuso', ref, nombre, inicio: false });
      if (probabilidad(e.rng, PROB_CONFUSION)) {
        const r = calcularDanio(combatiente(e, ref), combatiente(e, ref), GOLPE_CONFUSO, datos, false, 100);
        ev.push({ tipo: 'seHiere', ref, nombre });
        quitarVida(e, ref, r.danio, datos, ev, 'confusion');
        return;
      }
    }
  }

  // Cegada: la ceguera se cuenta cada vez que actúa; la última vez, ya ve (de Leyendas).
  if ((vol.ceguera ?? 0) > 0) {
    vol.ceguera = vol.ceguera! - 1;
    if (vol.ceguera === 0) ev.push({ tipo: 'recuperaVista', ref, nombre });
  }

  // La inicial rebelde (F25): la mitad de las veces que no obedece usa otro movimiento; la otra
  // mitad se distrae y pierde el turno.
  let indice = a.indice;
  if (e.rebeldes.includes(c.uid) && probabilidad(e.rng, PROB_DESOBEDIENCIA)) {
    const otros = c.movimientos.map((_, i) => i).filter((i) => i !== a.indice && c.movimientos[i].pp > 0);
    if (otros.length && probabilidad(e.rng, 50)) {
      indice = otros[entero(e.rng, 0, otros.length - 1)];
      ev.push({ tipo: 'desobedece', ref, nombre, como: 'otro' });
    } else {
      ev.push({ tipo: 'desobedece', ref, nombre, como: 'distrae' });
      return;
    }
  }
  // En cólera, una de cada cinco veces usa otro de sus ataques (con PP) en vez del elegido.
  if (c.estado?.tipo === 'colera' && probabilidad(e.rng, PROB_ARREBATO)) {
    const otros = c.movimientos.map((_, i) => i).filter((i) => i !== indice && c.movimientos[i].pp > 0);
    if (otros.length) {
      indice = otros[entero(e.rng, 0, otros.length - 1)];
      ev.push({ tipo: 'arrebato', ref, nombre });
    }
  }
  const mov = movimientoUsado(c, indice, datos);
  if (mov !== EMPUJON) c.movimientos[indice].pp -= 1;
  ev.push({ tipo: 'usa', ref, nombre, movimiento: mov.id });
  if (ref.lado === 0 && !e.salvaje && e.lados[1].control === 'ia' && mov !== EMPUJON) {
    const indiceEquipo = e.lados[0].activos[ref.hueco];
    const vistos = ((e.vistosIA ??= {})[indiceEquipo] ??= []);
    if (!vistos.includes(mov.id)) vistos.push(mov.id);
  }
  const efectos = mov.efectos ?? [];

  if (efectos.some((f) => f.tipo === 'proteger')) {
    // Seguido sale cada vez peor: 1, 1/3, 1/9… (multiplicando, no con `**`: igual en todos los navegadores, ONLINE.md).
    let divisor = 1;
    for (let i = 0; i < vol.usosProteger; i++) divisor *= 3;
    if (probabilidad(e.rng, 100 / divisor)) {
      vol.protegido = true;
      vol.usosProteger += 1;
      ev.push({ tipo: 'protege', ref, nombre });
    } else ev.push({ tipo: 'falla', ref, nombre });
    return;
  }

  const destino = objetivoDe(mov);
  let alcanza = destino === 'propio';
  if (destino !== 'propio') {
    const objetivos = elegirObjetivos(e, ref, destino, a.objetivo);
    if (objetivos.length === 0) {
      ev.push({ tipo: 'sinObjetivo', ref });
      return;
    }
    const extra = objetivos.length > 1 ? MULT_VARIOS_OBJETIVOS : 1;
    for (const obj of objetivos) {
      // Si el rebote del golpe anterior la ha debilitado, ya no pega al siguiente.
      if (!vivo(c)) break;
      alcanza = golpear(e, ref, obj, mov, extra, datos, ev) || alcanza;
    }
  }
  // Lo que el movimiento hace sobre quien lo usa, una sola vez y solo si ha alcanzado a alguien.
  if (vivo(c) && alcanza) {
    for (const f of efectos) {
      if (f.tipo === 'etapa' && f.a === 'propio' && probabilidad(e.rng, f.prob)) cambiarEtapa(e, ref, f.estadistica, f.cambio, datos, ev);
      if (f.tipo === 'curar') curar(e, ref, Math.floor(vidaMaxima(c, datos) * f.fraccion), datos, ev);
      if (f.tipo === 'clima') ponerClima(e, ref, f.clima, nombre, ev);
      if (f.tipo === 'recarga') vol.recarga = true;
    }
  }
}

/** Pone el clima de un ataque durante `TURNOS_CLIMA`; si ya hay ese mismo clima, falla. */
function ponerClima(e: EstadoCombate, ref: Ref, clima: Clima, nombre: string, ev: Evento[]): void {
  if (climaActual(e) === clima) {
    ev.push({ tipo: 'falla', ref, nombre });
    return;
  }
  e.clima = { tipo: clima, turnos: TURNOS_CLIMA };
  ev.push({ tipo: 'clima', ref, nombre, clima, turnos: TURNOS_CLIMA });
}

function elegirObjetivos(e: EstadoCombate, ref: Ref, destino: ObjetivoMovimiento, pedido?: Ref): Ref[] {
  const rivales = refsVivas(e, otro(ref.lado));
  if (destino === 'rivales') return rivales;
  // Si el objetivo elegido ya no está, el golpe va a otro rival en pie.
  const elegido = pedido && rivales.find((r) => r.hueco === pedido.hueco);
  return elegido ? [elegido] : rivales.slice(0, 1);
}

/** Devuelve si el movimiento ha alcanzado al objetivo (ni parado, ni fallado, ni sin efecto). */
function golpear(e: EstadoCombate, ref: Ref, obj: Ref, mov: Movimiento, extra: number, datos: DatosJuego, ev: Evento[]): boolean {
  const at = criaturaEn(e, ref)!;
  const def = criaturaEn(e, obj)!;
  const nombreDef = nombreDe(def, datos);
  if (e.lados[obj.lado].volatil[obj.hueco].protegido) {
    ev.push({ tipo: 'protegido', ref: obj, nombre: nombreDef });
    return false;
  }
  // Cegada, contra un rival: falla un 30 % más, aunque el ataque no falle nunca (de Leyendas).
  const cegada = (e.lados[ref.lado].volatil[ref.hueco]!.ceguera ?? 0) > 0 && obj.lado !== ref.lado;
  if (mov.precision !== null || cegada) {
    const acierto = (mov.precision ?? 100) * (cegada ? 1 - FALLO_CEGADO / 100 : 1);
    if (!probabilidad(e.rng, acierto)) {
      ev.push({ tipo: cegada ? 'fallaCiego' : 'falla', ref, nombre: nombreDe(at, datos) });
      return false;
    }
  }
  const efectos = mov.efectos ?? [];
  if (mov.categoria !== 'estado') {
    const critico = probabilidad(e.rng, PROB_CRITICO);
    const tirada = entero(e.rng, 85, 100);
    const r = calcularDanio(combatiente(e, ref), combatiente(e, obj), mov, datos, critico, tirada, extra * multEntorno(e, obj, mov, datos));
    if (r.eficacia === 0) {
      ev.push({ tipo: 'sinEfecto', ref: obj, nombre: nombreDef });
      return false;
    }
    const hecho = quitarVida(e, obj, r.danio, datos, ev, 'golpe', r.eficacia, r.critico);
    for (const f of efectos) {
      if (f.tipo === 'drenar') curar(e, ref, Math.max(1, Math.floor(hecho * f.fraccion)), datos, ev);
      if (f.tipo === 'rebote') quitarVida(e, ref, Math.max(1, Math.floor(hecho * f.fraccion)), datos, ev, 'retroceso');
    }
    if (vivo(def)) for (const f of efectos) efectoSecundario(e, obj, f, datos, ev);
    return true;
  }
  let algo = false;
  for (const f of efectos) algo = efectoSecundario(e, obj, f, datos, ev) || algo;
  if (!algo) ev.push({ tipo: 'sinEfecto', ref: obj, nombre: nombreDef });
  return algo;
}

/** Efecto sobre el objetivo. Devuelve si ha hecho algo. */
function efectoSecundario(e: EstadoCombate, obj: Ref, f: Efecto, datos: DatosJuego, ev: Evento[]): boolean {
  if (f.tipo === 'estado') return probabilidad(e.rng, f.prob) && provocarEstado(e, obj, f.estado, datos, ev);
  if (f.tipo === 'cegar') return probabilidad(e.rng, f.prob) && cegar(e, obj, datos, ev);
  if (f.tipo === 'etapa' && f.a === 'objetivo') return probabilidad(e.rng, f.prob) && cambiarEtapa(e, obj, f.estadistica, f.cambio, datos, ev);
  if (f.tipo === 'retroceso') {
    const v = e.lados[obj.lado].volatil[obj.hueco];
    if (v.actuado || !probabilidad(e.rng, f.prob)) return false;
    v.retrocede = true;
    return true;
  }
  return false;
}

function combatiente(e: EstadoCombate, ref: Ref): Combatiente {
  return { criatura: criaturaEn(e, ref)!, etapas: e.lados[ref.lado].etapas[ref.hueco] };
}

/** La deja cegada de 2 a 5 turnos, si está en pie y no lo estaba ya (de Leyendas). */
function cegar(e: EstadoCombate, ref: Ref, datos: DatosJuego, ev: Evento[]): boolean {
  const c = criaturaEn(e, ref);
  const v = e.lados[ref.lado].volatil[ref.hueco]!;
  if (!vivo(c) || (v.ceguera ?? 0) > 0) return false;
  v.ceguera = entero(e.rng, 2, 5);
  ev.push({ tipo: 'cegado', ref, nombre: nombreDe(c!, datos) });
  return true;
}

/**
 * Si un objeto sirve ahora sobre esa criatura del equipo, en combate: lo de siempre y, además, el
 * colirio sobre una que esté cegada en el campo.
 */
export function objetoUtilEnCombate(e: EstadoCombate, lado: IdLado, indice: number, objetoId: string, datos: DatosJuego): boolean {
  const c = e.lados[lado].equipo[indice];
  if (!c) return false;
  if (objetoUtil(c, objetoId, datos)) return true;
  const o = datos.objetos[objetoId];
  const hueco = e.lados[lado].activos.indexOf(indice);
  return !!o && o.tipo === 'remedio' && !!o.ceguera && hueco >= 0 && c.vida > 0 && (e.lados[lado].volatil[hueco]!.ceguera ?? 0) > 0;
}

function provocarEstado(e: EstadoCombate, ref: Ref, estado: EstadoAlterado, datos: DatosJuego, ev: Evento[]): boolean {
  const c = criaturaEn(e, ref);
  if (!vivo(c) || c.estado) return false;
  if (estado === 'dormido') c.estado = { tipo: 'dormido', turnos: entero(e.rng, 1, 3) + 1 };
  else if (estado === 'intoxicado') c.estado = { tipo: 'intoxicado', turnos: 1 };
  else c.estado = { tipo: estado };
  ev.push({ tipo: 'estado', ref, nombre: nombreDe(c, datos), estado });
  return true;
}

function cambiarEtapa(e: EstadoCombate, ref: Ref, est: EstadisticaCombate, cambio: number, datos: DatosJuego, ev: Evento[]): boolean {
  const etapas = e.lados[ref.lado].etapas[ref.hueco];
  const antes = etapas[est];
  etapas[est] = Math.max(-6, Math.min(6, antes + cambio));
  ev.push({ tipo: 'etapa', ref, nombre: nombreDe(criaturaEn(e, ref)!, datos), estadistica: est, cambio: etapas[est] - antes });
  return etapas[est] !== antes;
}

function curar(e: EstadoCombate, ref: Ref, cantidad: number, datos: DatosJuego, ev: Evento[]): void {
  const c = criaturaEn(e, ref);
  if (!vivo(c)) return;
  const max = vidaMaxima(c, datos);
  const real = Math.min(cantidad, max - c.vida);
  if (real <= 0) return;
  c.vida += real;
  ev.push({ tipo: 'curacion', ref, cantidad: real, vida: c.vida, vidaMax: max });
}

function quitarVida(
  e: EstadoCombate,
  ref: Ref,
  cantidad: number,
  datos: DatosJuego,
  ev: Evento[],
  causa: CausaDanio,
  eficacia = 1,
  critico = false,
): number {
  const c = criaturaEn(e, ref)!;
  const real = Math.min(c.vida, Math.max(1, cantidad));
  c.vida -= real;
  ev.push({ tipo: 'danio', ref, cantidad: real, vida: c.vida, vidaMax: vidaMaxima(c, datos), eficacia, critico, causa });
  if (c.vida === 0) debilitar(e, ref, datos, ev);
  return real;
}

function debilitar(e: EstadoCombate, ref: Ref, datos: DatosJuego, ev: Evento[]): void {
  const c = criaturaEn(e, ref)!;
  c.estado = null;
  e.ultimaCaida = ref.lado;
  ev.push({ tipo: 'debilitado', ref, nombre: nombreDe(c, datos) });
  if (ref.lado === 1 && e.experiencia) repartirExperiencia(e, c, datos, ev);
}

/** Con el repartidor, lo que se lleva (de la experiencia del rival) quien lucha y cada una del resto en pie (autor, 2026-12-13). */
export const REPARTO_LUCHAN = 0.6;
export const REPARTO_RESTO = 0.3;

/**
 * La experiencia de un rival caído se reparte entre las criaturas del lado 0 que salieron contra él.
 * Con el repartidor encendido (y alguien más en pie), las que luchan se llevan el 60 % (entre ellas)
 * y cada una del resto del equipo propio en pie, un 30 %, entero para cada una; las del aliado, nunca.
 */
function repartirExperiencia(e: EstadoCombate, derrotado: Criatura, datos: DatosJuego, ev: Evento[]): void {
  const lado = e.lados[0];
  const vivos = lado.participantes.filter((i) => vivo(lado.equipo[i]));
  const resto = e.repartir ? lado.equipo.map((_, i) => i).filter((i) => !vivos.includes(i) && vivo(lado.equipo[i]) && !delAliado(lado, i)) : [];
  const total = expGanada(derrotado, datos, !e.salvaje);
  const dar = (indices: number[], puntos: number, repartida: boolean, porCabeza = false) => {
    const bruta = Math.max(1, Math.floor(porCabeza ? puntos : puntos / indices.length));
    for (const i of indices) {
      const cantidad = expRecortada(lado.equipo[i], bruta, e.tope ?? null);
      const { criatura, subidas } = aplicarExperiencia(lado.equipo[i], cantidad, datos);
      lado.equipo[i] = criatura;
      ev.push({
        tipo: 'experiencia', indice: i, nombre: nombreDe(criatura, datos), cantidad, subidas,
        ...(repartida ? { repartida: true as const } : {}), ...(cantidad < bruta && e.tope !== undefined ? { tope: e.tope } : {}),
      });
    }
  };
  if (vivos.length) {
    dar(vivos, resto.length ? total * REPARTO_LUCHAN : total, false);
    if (resto.length) dar(resto, total * REPARTO_RESTO, true, true);
  }
  lado.participantes = lado.activos.filter((i) => i >= 0 && vivo(lado.equipo[i]) && !delAliado(lado, i));
}

function finDeTurno(e: EstadoCombate, datos: DatosJuego, ev: Evento[]): void {
  const refs = [...refsVivas(e, 0), ...refsVivas(e, 1)].sort((a, b) => celeridadEfectiva(e, b, datos) - celeridadEfectiva(e, a, datos));
  for (const ref of refs) {
    const c = criaturaEn(e, ref);
    if (!vivo(c) || e.fin) continue;
    const max = vidaMaxima(c, datos);
    // Arena, granizo o desprendimiento: 1/16 a quien no sea de los tipos que aguantan ese clima.
    const clima = climaActual(e);
    const aguanta: readonly string[] = dania(clima) ? INMUNES_CLIMA[clima] : [];
    if (dania(clima) && !datos.especies[c.especie].tipos.some((t) => aguanta.includes(t))) {
      quitarVida(e, ref, Math.max(1, Math.floor(max / 16)), datos, ev, clima);
      comprobarFin(e, ev);
      if (!vivo(c) || e.fin) continue;
    }
    if (!c.estado) continue;
    if (c.estado.tipo === 'quemado') quitarVida(e, ref, Math.floor(max / 16), datos, ev, 'quemadura');
    else if (c.estado.tipo === 'envenenado') quitarVida(e, ref, Math.floor(max / 8), datos, ev, 'veneno');
    else if (c.estado.tipo === 'intoxicado') {
      const turnos = c.estado.turnos;
      c.estado.turnos = Math.min(15, turnos + 1);
      quitarVida(e, ref, Math.floor((max * turnos) / 16), datos, ev, 'veneno');
    }
    comprobarFin(e, ev);
  }
  // El clima de un ataque se gasta al final de cada turno, el suyo incluido; luego vuelve el del campo.
  if (e.clima && !e.fin) {
    e.clima.turnos -= 1;
    if (e.clima.turnos <= 0) {
      const clima = e.clima.tipo;
      delete e.clima;
      ev.push({ tipo: 'climaAcaba', clima, ...(e.campo?.clima ? { vuelve: e.campo.clima } : {}) });
    }
  }
  for (const lado of e.lados) {
    for (const v of lado.volatil) {
      // Proteger solo encadena si este turno ha protegido de verdad.
      if (!v.protegido) v.usosProteger = 0;
      v.protegido = false;
      v.retrocede = false;
      v.actuado = false;
    }
  }
}

function prepararReemplazos(e: EstadoCombate, datos: DatosJuego, ev: Evento[]): void {
  for (const lado of [0, 1] as IdLado[]) {
    const l = e.lados[lado];
    // Con dos caídas y un solo suplente, solo un hueco espera; el otro se queda vacío.
    let disponibles = banquillo(e, lado).length;
    l.activos.forEach((i, hueco) => {
      if (i < 0 || vivo(l.equipo[i])) return;
      const ref = { lado, hueco };
      // Con aliado, cada uno saca de los suyos: el aliado, de los del aliado; tú, de los tuyos.
      const aliado = delAliado(l, i);
      const libres = l.aliadoDesde === undefined ? banquillo(e, lado) : banquillo(e, lado).filter((j) => delAliado(l, j) === aliado);
      if (disponibles === 0 || libres.length === 0) {
        l.activos[hueco] = -1;
        return;
      }
      disponibles -= 1;
      if (l.control === 'ia' || aliado) {
        const indice = elegirReemplazoIA(e, lado, libres, datos, hueco);
        if (seOfreceCambio(e, lado, aliado)) {
          e.oferta = { ref, indice };
          ev.push({ tipo: 'ofreceCambio', tipoRival: datos.especies[l.equipo[indice].especie].tipos[0] });
        } else meter(e, ref, indice, datos, ev);
      } else {
        e.pendientes.push(ref);
        ev.push({ tipo: 'reemplazoPendiente', ref: { ...ref } });
      }
    });
  }
}

/** Si, al caer una del rival, se ofrece cambiar la tuya: uno contra uno, la tuya en pie y con suplente. */
function seOfreceCambio(e: EstadoCombate, lado: IdLado, aliado: boolean): boolean {
  if (!e.ofrecerCambio || lado !== 1 || aliado || e.pendientes.length) return false;
  const [mio, rival] = e.lados;
  if (mio.control !== 'jugador' || mio.aliadoDesde !== undefined || mio.activos.length !== 1 || rival.activos.length !== 1) return false;
  return mio.activos[0] >= 0 && vivo(mio.equipo[mio.activos[0]]) && banquillo(e, 0).length > 0;
}

function comprobarFin(e: EstadoCombate, ev: Evento[]): void {
  if (e.fin) return;
  const enPie = (lado: IdLado) => e.lados[lado].equipo.some((c) => vivo(c));
  const sin0 = !enPie(0);
  const sin1 = !enPie(1);
  // Si caen a la vez las últimas de los dos lados, gana el lado cuya última criatura cayó
  // después (como con el daño de retroceso en el género). Así ningún lado gana los empates.
  if (sin0 && sin1) terminar(e, e.ultimaCaida === 0 ? 'victoria' : 'derrota', ev);
  else if (sin0) terminar(e, 'derrota', ev);
  else if (sin1) terminar(e, 'victoria', ev);
}

function terminar(e: EstadoCombate, resultado: ResultadoCombate, ev: Evento[]): void {
  e.fin = resultado;
  e.pendientes = [];
  ev.push({ tipo: 'fin', resultado });
}
