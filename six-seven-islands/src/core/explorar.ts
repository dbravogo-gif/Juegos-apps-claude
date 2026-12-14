// Exploración por casillas: el jugador va de casilla en casilla a paso fijo, choca con lo que no
// se pisa, recibe el aviso de los pasos cerrados, cambia de zona, entra y sale de los interiores
// por sus puertas y recoge objetos. Puro y determinista: el resultado solo depende del estado y
// de la entrada de cada paso (60 por segundo), así que un bot puede jugar sin mirar la pantalla.
//
// Las funciones reciben el mapa activo: la isla o el interior donde está el jugador.

import { DE_ENCUENTROS, EDIFICIOS, aspasEn, bocaEn, deClave, cierreEn, clave, corrienteEn, letreroEn, muebleEn, palancaEn, presente, textoMueble, transitable, type Condicion, type Direccion, type Mundo } from './mundo';
import { sitioCompanera } from './companera';
import { GIRO_PASOS } from './mimo';
import { CON_CANA } from './pesca';
import { idBrote } from './brotes';

/** Pasos fijos que se tarda en cruzar una casilla: 11 a 60 Hz, unos 0,18 s. */
export const PASOS_POR_CASILLA = 11;

export const DESPLAZAMIENTO: Record<Direccion, readonly [number, number]> = {
  n: [0, -1],
  s: [0, 1],
  e: [1, 0],
  o: [-1, 0],
};

export interface EstadoExplorar {
  /** Casilla actual en la isla. Mientras se mueve, es la de destino. */
  x: number;
  y: number;
  mira: Direccion;
  /** Casilla de la que viene, para interpolar el dibujo. */
  desdeX: number;
  desdeY: number;
  /** Pasos dados hacia la casilla actual; 0 = parado en ella. */
  paso: number;
  zona: string;
  condiciones: Condicion[];
  /** Ids de los objetos ya recogidos. */
  recogidos: string[];
  /** Casilla del último aviso, para no repetirlo mientras se empuja contra el mismo paso. */
  avisoEn: number | null;
  /** El interior donde está, o null si está en la isla. */
  dentro: string | null;
  /** Dónde estaba en la isla antes de entrar: la casilla de la puerta. */
  fuera: { x: number; y: number; zona: string } | null;
  /** El tipo de la inicial elegida en el museo, o null. */
  inicial: string | null;
  /** Una corriente de viento le empuja hacia aquí (gimnasio de Aire): no manda el teclado. */
  empuje?: Direccion | null;
  /** La casilla de la que salió en el último paso: donde va la compañera, que le sigue a una casilla. No se guarda. */
  previa?: { x: number; y: number } | null;
  /** Pasos con la flecha hacia la compañera apretada desde que se giró hacia ella (para girar sin andar). No se guarda. */
  giro?: number;
}

export type EventoExplorar =
  | { tipo: 'zona'; zona: string }
  | { tipo: 'aviso'; texto: string }
  /** `lugar`: sacado de un mueble («la papelera»), no del suelo. */
  | { tipo: 'objeto'; id: string; objeto: string; lugar?: string }
  /** Entrar en el edificio de la puerta x,y (de la isla). */
  | { tipo: 'puerta'; x: number; y: number }
  /** Salir del interior por su puerta. */
  | { tipo: 'salida' }
  /** Andar hacia una escalera: se sube (`e`) o se baja (`z`) de piso (autor, 2026-11-19). */
  | { tipo: 'escalera'; sube: boolean; x: number; y: number }
  /** Ha pisado una boca del Sello y ha aparecido en su pareja (el corazón del Teide). */
  | { tipo: 'boca'; desde: number; hasta: number }
  | { tipo: 'hablar'; zona: string; personaje: string }
  /** Usar la palanca que se tiene delante (`ya`: estaba bajada). */
  | { tipo: 'palanca'; id: string; ya: boolean }
  /** La tierra negra del cauce que se tiene delante (core/brotes.ts): plantar, si se lleva semilla. */
  | { tipo: 'sembrar'; id: string; sembrado: boolean }
  /** Girar las aspas que se tienen delante (`activas`: estaban giradas). */
  | { tipo: 'aspas'; id: string; activas: boolean }
  | { tipo: 'letrero'; texto: string }
  /** El ordenador del refugio: se abre la caja de las criaturas. */
  | { tipo: 'caja' }
  /** Con la caña y mirando al agua, A la echa (core/pesca.ts). */
  | { tipo: 'pescar'; zona: string }
  /** A, mirando a la compañera que te sigue: la acaricias (core/mimo.ts). */
  | { tipo: 'companera' }
  /** Ha terminado un paso sobre terreno de encuentros: quien juega sortea si sale una criatura. */
  | { tipo: 'hierba'; zona: string; terreno: string }
  /** Se intenta andar contra algo que no se cruza: una vez por intento, para que suene el golpe. */
  | { tipo: 'choque' };

export function crearExploracion(m: Mundo, condiciones: Condicion[] = []): EstadoExplorar {
  const { zona, x, y } = m.isla.inicio;
  const z = m.zonas.get(zona);
  if (!z) throw new Error(`El inicio está en una zona que no existe: «${zona}»`);
  const gx = z.origen.x + x;
  const gy = z.origen.y + y;
  return { x: gx, y: gy, mira: 's', desdeX: gx, desdeY: gy, paso: 0, zona, condiciones: [...condiciones], recogidos: [], avisoEn: null, dentro: null, fuera: null, inicial: null };
}

/** Avanza un paso fijo con la dirección pulsada (o ninguna). Devuelve lo que ha pasado. */
export function avanzar(m: Mundo, e: EstadoExplorar, dir: Direccion | null): EventoExplorar[] {
  const eventos: EventoExplorar[] = [];
  if (e.paso > 0) {
    e.paso++;
    if (e.paso >= PASOS_POR_CASILLA) {
      e.paso = 0;
      e.desdeX = e.x;
      e.desdeY = e.y;
      llegar(m, e, eventos);
    }
    return eventos;
  }
  // Empujado por una corriente: va hacia donde sopla, mande lo que mande el teclado. Si choca,
  // se para ahí y vuelve a mandar el jugador.
  if (e.empuje) {
    const [ex, ey] = DESPLAZAMIENTO[e.empuje];
    if (transitable(m, e.x + ex, e.y + ey, { condiciones: new Set(e.condiciones) })) dir = e.empuje;
    else e.empuje = null;
  }
  if (!dir) {
    e.avisoEn = null;
    e.giro = 0;
    return eventos;
  }
  // Hacia la compañera (a tu espalda), un toque solo gira en el sitio para mirarla y poder acariciarla;
  // si se mantiene la flecha, pasados unos pasos, se anda como siempre (autor, 2026-12-13).
  if (!e.empuje) {
    const ella = casillaCompanera(m, e);
    if (ella && direccionHacia(e, ella) === dir && (e.mira !== dir || (e.giro ?? 0) > 0)) {
      e.mira = dir;
      e.giro = (e.giro ?? 0) + 1;
      if (e.giro <= GIRO_PASOS) return eventos;
    }
  }
  e.giro = 0;
  e.mira = dir;
  const [dx, dy] = DESPLAZAMIENTO[dir];
  const nx = e.x + dx;
  const ny = e.y + dy;
  if (transitable(m, nx, ny, { condiciones: new Set(e.condiciones) })) {
    e.desdeX = e.x;
    e.desdeY = e.y;
    e.previa = { x: e.x, y: e.y };
    e.x = nx;
    e.y = ny;
    e.paso = 1;
    e.avisoEn = null;
    return eventos;
  }
  const puerta = cruzarPuerta(m, e, dir);
  if (puerta) {
    eventos.push(puerta);
    return eventos;
  }
  const k = clave(nx, ny);
  const cm = m.casillas.get(k);
  if (cm?.c === 'e' || cm?.c === 'z') {
    eventos.push({ tipo: 'escalera', sube: cm.c === 'e', x: nx, y: ny });
    return eventos;
  }
  // Contra lo que no se cruza, una sola vez mientras se empuja: el aviso del paso cerrado, si lo
  // tiene, y si no, el choque (con teclado hace falta notar que la pulsación ha llegado).
  if (e.avisoEn !== k) {
    const aviso = cm?.c === 'X' ? cierreEn(m, k)?.aviso : undefined;
    eventos.push(aviso ? { tipo: 'aviso', texto: aviso } : { tipo: 'choque' });
    e.avisoEn = k;
  }
  return eventos;
}

/** Lo que pasa al terminar de llegar a una casilla. */
function llegar(m: Mundo, e: EstadoExplorar, eventos: EventoExplorar[]): void {
  const k = clave(e.x, e.y);
  const cm = m.casillas.get(k)!;
  if (cm.zona !== e.zona) {
    e.zona = cm.zona;
    cumplir(e, `zona:${cm.zona}`);
    eventos.push({ tipo: 'zona', zona: cm.zona });
  }
  const o = m.objetos.get(k);
  if (o && !e.recogidos.includes(o.objeto.id)) {
    e.recogidos.push(o.objeto.id);
    eventos.push({ tipo: 'objeto', id: o.objeto.id, objeto: o.objeto.objeto });
  }
  if (DE_ENCUENTROS.has(cm.c)) eventos.push({ tipo: 'hierba', zona: cm.zona, terreno: cm.c });
  // Una boca del Sello: se aparece en su pareja, ya parado (sin pasar por las casillas de en medio).
  const boca = bocaEn(m, k, e.condiciones);
  if (boca !== null) {
    [e.x, e.y] = deClave(boca);
    e.desdeX = e.x;
    e.desdeY = e.y;
    e.previa = null;
    eventos.push({ tipo: 'boca', desde: k, hasta: boca });
    return;
  }
  // Sobre una corriente, lo siguiente es dejarse llevar; fuera de ellas, vuelve a mandar el jugador.
  e.empuje = corrienteEn(m, k, e.condiciones);
  const puerta = cruzarPuerta(m, e, e.mira);
  if (puerta) eventos.push(puerta);
}

/**
 * Las puertas solo se cruzan andando hacia ellas, no al pasar por delante: desde una `d`, hacia
 * su edificio se entra, y hacia fuera del mapa (en un interior) se sale.
 */
function cruzarPuerta(m: Mundo, e: EstadoExplorar, dir: Direccion): EventoExplorar | null {
  if (m.casillas.get(clave(e.x, e.y))?.c !== 'd') return null;
  const [dx, dy] = DESPLAZAMIENTO[dir];
  const delante = m.casillas.get(clave(e.x + dx, e.y + dy));
  if (!delante) return { tipo: 'salida' };
  // La puerta del Sello (Las Cañadas) también lleva dentro: al corazón del Teide.
  return EDIFICIOS.has(delante.c) || delante.c === 's' ? { tipo: 'puerta', x: e.x, y: e.y } : null;
}

/** Entra en un interior: recuerda la puerta de la isla y aparece en la entrada de la sala, mirando al norte. */
export function entrar(e: EstadoExplorar, id: string, sala: Mundo): void {
  e.fuera = { x: e.x, y: e.y, zona: e.zona };
  const { zona, x, y } = sala.isla.inicio;
  const z = sala.zonas.get(zona)!;
  e.dentro = id;
  e.zona = zona;
  e.x = e.desdeX = z.origen.x + x;
  e.y = e.desdeY = z.origen.y + y;
  e.paso = 0;
  e.mira = 'n';
  e.avisoEn = null;
  e.previa = null;
  e.giro = 0;
}

/**
 * Cambia de piso dentro del mismo edificio: aparece en `punto` (de la sala), mirando hacia `mira`.
 * La puerta de la isla por la que se entró (`fuera`) no cambia: al bajar y salir, se vuelve a ella.
 */
export function cambiarDePiso(e: EstadoExplorar, id: string, sala: Mundo, punto: { x: number; y: number }, mira: Direccion): void {
  const { zona } = sala.isla.inicio;
  const z = sala.zonas.get(zona)!;
  e.dentro = id;
  e.zona = zona;
  e.x = e.desdeX = z.origen.x + punto.x;
  e.y = e.desdeY = z.origen.y + punto.y;
  e.paso = 0;
  e.mira = mira;
  e.avisoEn = null;
  e.previa = null;
  e.giro = 0;
}

/** Sale del interior: vuelve a la puerta de la isla, mirando al sur. */
export function salir(e: EstadoExplorar): void {
  if (!e.fuera) return;
  e.x = e.desdeX = e.fuera.x;
  e.y = e.desdeY = e.fuera.y;
  e.zona = e.fuera.zona;
  e.dentro = null;
  e.fuera = null;
  e.paso = 0;
  e.mira = 's';
  e.avisoEn = null;
  e.previa = null;
  e.giro = 0;
}

/**
 * La casilla donde está la compañera cuando se está parado: la de la que se viene (le sigue a una
 * casilla) o, si no se sabe (se acaba de cargar o de cruzar una puerta), su sitio al aparecer, que se
 * anota en `previa` para que girar no lo cambie. Null si aún no se ha elegido inicial.
 */
export function casillaCompanera(m: Mundo, e: EstadoExplorar): { x: number; y: number } | null {
  if (e.inicial === null) return null;
  const p = e.previa;
  if (p && Math.abs(p.x - e.x) + Math.abs(p.y - e.y) === 1) return p;
  const [dx, dy] = sitioCompanera(m, e.x, e.y, e.mira, new Set(e.condiciones));
  const x = e.x + Math.round(dx);
  const y = e.y + Math.round(dy);
  if (Math.abs(x - e.x) + Math.abs(y - e.y) !== 1) return null;
  e.previa = { x, y };
  return e.previa;
}

/** Hacia dónde cae una casilla vecina. */
function direccionHacia(e: EstadoExplorar, c: { x: number; y: number }): Direccion {
  if (c.x > e.x) return 'e';
  if (c.x < e.x) return 'o';
  return c.y > e.y ? 's' : 'n';
}

/**
 * Pulsar «interactuar» parado: habla con el personaje que tiene delante, si lo hay. Por encima
 * de un mostrador también se habla, con quien está detrás.
 */
export function interactuar(m: Mundo, e: EstadoExplorar): EventoExplorar[] {
  if (e.paso > 0) return [];
  const [dx, dy] = DESPLAZAMIENTO[e.mira];
  const ella = casillaCompanera(m, e);
  if (ella && ella.x === e.x + dx && ella.y === e.y + dy) return [{ tipo: 'companera' }];
  const aspas = aspasEn(m, clave(e.x + dx, e.y + dy));
  if (aspas) return [{ tipo: 'aspas', id: aspas, activas: e.condiciones.includes(`aspas:${aspas}`) }];
  const letrero = letreroEn(m, clave(e.x + dx, e.y + dy));
  if (letrero) return [{ tipo: 'letrero', texto: letrero }];
  const palanca = palancaEn(m, clave(e.x + dx, e.y + dy));
  if (palanca) return [{ tipo: 'palanca', id: palanca, ya: e.condiciones.includes(`palanca:${palanca}`) }];
  // La tierra negra del cauce, aún sin puente (el gimnasio de la Caldera).
  const delante = clave(e.x + dx, e.y + dy);
  const brote = m.casillas.get(delante)?.c === 'X' ? idBrote(cierreEn(m, delante)?.condicion ?? '') : null;
  if (brote && !e.condiciones.includes(`brote:${brote}`)) return [{ tipo: 'sembrar', id: brote, sembrado: e.condiciones.includes(`sembrado:${brote}`) }];
  // Un mueble que se registra: su objeto la primera vez y, después, lo que se lee en él.
  const mueble = muebleEn(m, clave(e.x + dx, e.y + dy));
  if (mueble) {
    if (mueble.caja) return [{ tipo: 'caja' }];
    if (mueble.objeto && !e.recogidos.includes(mueble.id)) {
      e.recogidos.push(mueble.id);
      return [{ tipo: 'objeto', id: mueble.id, objeto: mueble.objeto, lugar: mueble.lugar }];
    }
    return [{ tipo: 'letrero', texto: textoMueble(mueble, e.condiciones) }];
  }
  const mostrador = m.casillas.get(clave(e.x + dx, e.y + dy))?.c === 'c';
  const p = m.ocupadas.get(mostrador ? clave(e.x + 2 * dx, e.y + 2 * dy) : clave(e.x + dx, e.y + dy));
  if (p && presente(p.personaje, e.condiciones)) return [{ tipo: 'hablar', zona: p.zona, personaje: p.personaje.id }];
  // El agua de fuera (en los gimnasios no se pesca): con la caña se pesca; sin ella, una pista.
  if (!e.dentro && m.casillas.get(clave(e.x + dx, e.y + dy))?.c === '~') {
    return e.condiciones.includes(CON_CANA) ? [{ tipo: 'pescar', zona: e.zona }] : [{ tipo: 'letrero', texto: 'Se ven peces cerca de la orilla. Con una caña se podría pescar.' }];
  }
  return [];
}

/** Cumple una condición (elegir la inicial, el anciano, el gimnasio): abre sus pasos. */
export function cumplir(e: EstadoExplorar, c: Condicion): void {
  if (!e.condiciones.includes(c)) e.condiciones.push(c);
}

/** Posición para dibujar, en casillas, con la fracción del paso en curso (alfa de 0 a 1). */
export function posicionVisual(e: EstadoExplorar, alfa: number): { x: number; y: number } {
  if (e.paso === 0) return { x: e.x, y: e.y };
  const t = Math.min(1, (e.paso + alfa) / PASOS_POR_CASILLA);
  return { x: e.desdeX + (e.x - e.desdeX) * t, y: e.desdeY + (e.y - e.desdeY) * t };
}
