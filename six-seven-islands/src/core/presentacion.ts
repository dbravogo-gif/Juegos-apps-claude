// Cómo se ve cada ataque (ANIMACIONES-ATAQUE.md, entrega 0): la forma del efecto, el gesto de quien ataca,
// la intensidad y el sonido. Va aparte de la mecánica: la saca de la categoría, el tipo y los efectos del
// ataque, y los datos (src/data/presentacion-ataques.ts) solo dicen lo que no sale de la regla. Ningún
// ataque se queda sin nada. Los tiempos (los cinco del golpe) y la sacudida salen de la intensidad, al
// presentarlo.

import { objetivoDe } from './combate';
import type { Movimiento } from './modelo';

/**
 * Las cinco formas de ataque y los dos añadidos (campo e interacción):
 * - `contacto`: va hasta el rival y golpea.
 * - `proyectil`: algo que vuela de quien ataca al rival.
 * - `chorro`: un flujo seguido entre los dos.
 * - `vertical`: cae de arriba o brota del suelo, en el rival.
 * - `aura`: sale de quien ataca, en ondas o un halo.
 * - `campo`: lo que se queda en la arena (los climas).
 * - `interaccion`: curar, protegerse, escudos y estados, sobre una criatura y sin golpe.
 */
export type Forma = 'contacto' | 'proyectil' | 'chorro' | 'vertical' | 'aura' | 'campo' | 'interaccion';
export const FORMAS: readonly Forma[] = ['contacto', 'proyectil', 'chorro', 'vertical', 'aura', 'campo', 'interaccion'];

/** Lo que hace quien ataca, de los ocho movimientos (reposo, retroceso, victoria y derrota no dependen del ataque). */
export type Gesto = 'embestida' | 'salto' | 'preparacion' | 'sacudida';

export type Sobre = 'uno' | 'rivales' | 'propio' | 'campo';

export interface Presentacion {
  forma: Forma;
  gesto: Gesto;
  /** De 1 a 3: el tamaño del efecto, la sacudida, la pausa del golpe y lo largo de cada tiempo. */
  intensidad: 1 | 2 | 3;
  /** El de `sonidos/ataques/<sonido>.mp3` o, si no está, uno hecho por código; `golpe`, los golpes grabados. */
  sonido: string;
  /**
   * Sobre quién cae: uno, todos los rivales a la vez (un solo efecto de área), quien lo usa o el campo entero
   * (los climas). Sale de la mecánica.
   */
  sobre: Sobre;
  /** Lo que no está claro y decide el autor. */
  duda?: string;
}

/** Lo que un ataque cambia de la regla (todo menos `sobre`, que manda la mecánica). */
export type Retoque = Partial<Omit<Presentacion, 'sobre'>>;

export interface DatosPresentacion {
  /** La forma de los mágicos de cada tipo, si el ataque no dice otra. */
  formaMagica: Readonly<Record<string, Forma>>;
  /** El sonido de cada tipo para lo que no es un golpe. */
  sonidoTipo: Readonly<Record<string, string>>;
  retoques: Readonly<Record<string, Retoque>>;
}

/** Las etapas que son de aguantar (un escudo), no de pegar más. */
const DE_ESCUDO = new Set(['escudo', 'resMagica']);

function formaBase(m: Movimiento, sobre: Sobre, d: DatosPresentacion): Forma {
  const efectos = m.efectos ?? [];
  if (efectos.some((e) => e.tipo === 'clima')) return 'campo';
  if (m.categoria === 'fisico') return 'contacto';
  if (m.categoria === 'magico') return d.formaMagica[m.tipo] ?? 'proyectil';
  // De estado: sobre sí, curar o protegerse es interacción y lo demás (subir el ataque), un aura; sobre el
  // rival, un estado alterado es interacción y bajarle algo, un aura que intimida.
  if (sobre === 'propio') {
    const aguantar = efectos.every((e) => e.tipo === 'curar' || e.tipo === 'proteger' || (e.tipo === 'etapa' && DE_ESCUDO.has(e.estadistica)));
    return aguantar ? 'interaccion' : 'aura';
  }
  return efectos.some((e) => e.tipo === 'estado' || e.tipo === 'cegar') ? 'interaccion' : 'aura';
}

function gestoBase(m: Movimiento, forma: Forma, sobre: Sobre): Gesto {
  if (forma === 'contacto') return 'embestida';
  if (forma === 'vertical' && m.categoria === 'fisico') return 'salto';
  if (sobre === 'propio') return 'sacudida';
  return 'preparacion';
}

function intensidadBase(m: Movimiento, forma: Forma): 1 | 2 | 3 {
  if (forma === 'campo') return 2;
  if (m.poder >= 110) return 3;
  if (m.poder >= 60) return 2;
  return 1;
}

function sonidoBase(m: Movimiento, forma: Forma, d: DatosPresentacion): string {
  if (forma === 'contacto') return 'golpe';
  if ((m.efectos ?? []).some((e) => e.tipo === 'curar')) return 'curar';
  const delTipo = d.sonidoTipo[m.tipo];
  if (delTipo) return delTipo;
  return forma === 'interaccion' ? 'aura' : forma;
}

/** La presentación de un ataque: la regla y, encima, su retoque. */
export function presentacion(m: Movimiento, d: DatosPresentacion): Presentacion {
  const r = d.retoques[m.id] ?? {};
  const sobre: Sobre = (m.efectos ?? []).some((e) => e.tipo === 'clima') ? 'campo' : objetivoDe(m);
  const forma = r.forma ?? formaBase(m, sobre, d);
  const p: Presentacion = {
    forma,
    gesto: r.gesto ?? gestoBase(m, forma, sobre),
    intensidad: r.intensidad ?? intensidadBase(m, forma),
    sonido: r.sonido ?? sonidoBase(m, forma, d),
    sobre,
  };
  if (r.duda) p.duda = r.duda;
  return p;
}
