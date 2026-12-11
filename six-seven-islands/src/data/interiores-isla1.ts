// Los interiores de la isla 1: uno por edificio, generado a partir de su exterior (autor,
// 2026-11-10; `generar-interior.ts`). Las casas grandes por fuera lo son por dentro, y las de dos
// plantas (las de balcones de la capital) tienen escalera: unas con juguetes delante y otras con un
// dormitorio arriba, que es otra sala (`<id>-arriba`, ID_ARRIBA). Aquí va solo lo
// propio de cada sala: su nombre y quién vive o trabaja en ella. Las frases de los vecinos
// nuevos son provisionales.

import { construirMundo, deClave, edificios, type Casilla, type DefInterior, type DefIsla, type DefMueble, type DefZona, type Personaje } from '../core/mundo';
import { ISLA_1, PUERTAS_ISLA1 } from './isla1';
import { generarInterior, type InteriorGenerado, type TipoSala } from './generar-interior';
import { GIMNASIO_ROCA } from './gimnasio-roca';
import { mueblesDe } from './cosas-casas';

/** La partida empieza dentro de casa: mamá te manda al museo (probador, 2026-11-08). */
export const SALA_INICIAL = 'casa-jugador';

export interface DefSala {
  nombre: string;
  gente: (s: InteriorGenerado) => Personaje[];
  /** Solo el suelo, sin muebles (el gimnasio de Chipude, hasta tener mecánica). */
  vacia?: boolean;
  /** Otro tipo de sala que el de su edificio (el bar es una tienda por fuera). */
  tipo?: TipoSala;
  /** Si los juguetes tapan la escalera (si no se dice, lo decide la casa). */
  juguetes?: boolean;
}

/** El id del piso de arriba de una sala. */
export const ID_ARRIBA = (id: string) => `${id}-arriba`;

export const vive = (id: string, frase?: string) => (s: InteriorGenerado): Personaje[] => [{ id, x: s.residente.x, y: s.residente.y, mira: 's', ...(frase ? { frase } : {}) }];

const SALAS: Record<string, DefSala> = {
  museo: {
    nombre: 'Museo de las seis leyendas',
    gente: (s) => [
      // Seis pedestales, uno por inicial, en el orden del círculo de las naciones: cada una
      // lucha contra la de su derecha y la última contra la primera (autor, 2026-11-13; la sexta,
      // el 2026-12-08).
      ...['planta', 'infernal', 'roca', 'agua', 'electrico', 'tierra'].map((t, i) => ({ id: `estatua-${t}`, x: s.estatuas[i].x, y: s.estatuas[i].y, mira: 's' as const })),
      { id: 'doctora', x: s.residente.x, y: s.residente.y, mira: 's' },
      { id: 'informatico', x: s.ordenador!.x, y: s.ordenador!.y, mira: 'o' },
    ],
  },
  'casa-jugador': { nombre: 'Tu casa', gente: vive('madre') },
  // El bar del principio (HISTORIA.md): desayunas con tu amigo antes de ir al museo.
  bar: {
    nombre: 'Bar de la plaza',
    tipo: 'bar',
    gente: (s) => [
      { id: 'camarero', x: s.residente.x, y: s.residente.y, mira: 's' },
      // Se va al elegir tu inicial: él también va al museo (probador: seguía en el bar).
      { id: 'amigo', x: s.cliente!.x, y: s.cliente!.y, mira: 'n', sin: 'inicial-elegida' },
    ],
  },
  'casa-vecina': { nombre: 'Casa de unos vecinos', gente: vive('vecina-casa') },
  'casa-geria-1': { nombre: 'Casa de La Geria', gente: vive('vecino-geria', 'Aquí cada vid tiene su hoyo y su muro de piedra. Sin ellos, el viento se lo llevaría todo.') },
  'casa-geria-2': { nombre: 'Casa de La Geria', gente: vive('vecina-geria', 'Mi abuelo decía que el picón guarda el rocío de la noche para las plantas.') },
  'refugio-geria': { nombre: 'Refugio de La Geria', gente: vive('enfermera') },
  'tienda-geria': { nombre: 'Tienda de La Geria', gente: vive('tendero') },
  'refugio-capital': { nombre: 'Refugio de Arrecife', gente: vive('enfermera-capital') },
  gimnasio: { nombre: 'Gimnasio de Roca', gente: vive('lider-gimnasio') },
  'casa-capital-1': { nombre: 'La casa de los motes', gente: vive('vecino-capital-1', 'Desde el balcón se ve el puerto. Hoy no ha salido ningún barco.') },
  'casa-capital-2': { nombre: 'Casa de Arrecife', gente: vive('vecina-capital-2', '¿Vas al gimnasio? La líder entrena desde que sale el sol.') },
  'casa-capital-3': { nombre: 'Casa de Arrecife', juguetes: true, gente: vive('nino-capital', '¡Arriba están mis juguetes! No subas, que lo tengo todo ordenado.') },
  'casa-capital-4': { nombre: 'Casa de Arrecife', gente: vive('vecino-capital-4', 'Dicen que desde el faro, de noche, se ve una isla que no sale en los mapas.') },
};

// Las casas cueva (`J` con sala propia; Gran Canaria) son casas: por dentro, encaladas, como las de verdad.
const TIPO: Partial<Record<Casilla, TipoSala>> = { C: 'casa', R: 'refugio', S: 'tienda', G: 'gimnasio', M: 'museo', J: 'casa' };

/** Las casas de balcones (la capital) tienen dos plantas; el museo y el gimnasio, un salón. */
function plantasDe(z: DefZona, tipo: TipoSala): 1 | 2 {
  const balcones = z.casas === 'balcones' || z.casas === 'balcones-blanca' || (!z.casas && z.id === 'capital');
  return balcones && tipo !== 'gimnasio' && tipo !== 'museo' ? 2 : 1;
}

/**
 * En el refugio, el ordenador (`k`) abre la caja de las criaturas (autor, 2026-12-11: «debe estar
 * en los centros de salud»). El id lleva la isla y la sala: «refugio-puerto» hay en dos islas.
 */
function conCaja(tipo: TipoSala, isla: string, id: string, mapa: readonly string[], muebles: Record<string, DefMueble> | undefined): Record<string, DefMueble> | undefined {
  if (tipo !== 'refugio') return muebles;
  const y = mapa.findIndex((f) => f.includes('k'));
  if (y < 0) return muebles;
  return { ...muebles, [`${mapa[y]!.indexOf('k')},${y}`]: { id: `caja-${isla}-${id}`, lugar: 'el ordenador', caja: true } };
}

/** Número estable a partir de un texto, para variar los muebles entre casas. */
const semillaDe = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * Los interiores de una isla: uno por edificio con puerta y sala conocida, generado a partir de su
 * exterior; los de `aMano` (los gimnasios) se usan tal cual.
 */
export function generarInteriores(
  isla: DefIsla,
  puertasIsla: Readonly<Record<string, Readonly<Record<string, string>>>>,
  salas: Readonly<Record<string, DefSala>>,
  aMano: readonly DefInterior[] = [],
): DefInterior[] {
  const m = construirMundo(isla);
  const res: DefInterior[] = [];
  const hechas = new Set<string>();
  for (const z of isla.zonas) {
    const puertas = puertasIsla[z.id] ?? {};
    for (const e of edificios(m, z.id)) {
      const tipo = TIPO[e.tipo];
      const k = e.puertas[0];
      if (k === undefined) continue;
      const [x, y] = deClave(k);
      const id = puertas[`${x - z.origen.x},${y - z.origen.y}`];
      const hecha = aMano.find((d) => d.id === id);
      // Sin tipo de sala conocido (la boca de una cueva), solo vale si está hecha a mano.
      if (!tipo && !hecha) continue;
      const def = id ? salas[id] : undefined;
      if (!id || (!def && !hecha) || hechas.has(id)) continue;
      hechas.add(id);
      // Los hechos a mano (el gimnasio de Roca: terrazas, compuertas y aprendices) van tal cual.
      if (hecha) {
        res.push(hecha);
        continue;
      }
      if (!def || !tipo) continue;
      const tipoSala = def.tipo ?? tipo;
      const s = generarInterior({ tipo: tipoSala, ancho: e.ancho, fondo: e.fondo, plantas: plantasDe(z, tipoSala), semilla: semillaDe(id), juguetes: def.juguetes, vacia: def.vacia });
      // Lo que se registra en sus muebles (cosas-casas.ts), abajo y arriba.
      const muebles = conCaja(tipoSala, isla.id, id, s.mapa, mueblesDe(isla.id, id, s.mapa));
      res.push({ id, nombre: def.nombre, mapa: s.mapa, personajes: def.gente(s), entrada: s.entrada, ...(muebles ? { muebles } : {}) });
      if (s.arriba) {
        const mueblesArriba = mueblesDe(isla.id, ID_ARRIBA(id), s.arriba.mapa);
        res.push({ id: ID_ARRIBA(id), nombre: `${def.nombre}, arriba`, mapa: s.arriba.mapa, personajes: [], entrada: s.arriba.llegada, ...(mueblesArriba ? { muebles: mueblesArriba } : {}) });
      }
    }
  }
  return res;
}

export const INTERIORES_ISLA1: readonly DefInterior[] = generarInteriores(ISLA_1, PUERTAS_ISLA1, SALAS, [GIMNASIO_ROCA]);
