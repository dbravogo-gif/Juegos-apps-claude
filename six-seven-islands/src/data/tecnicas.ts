// Los discos de técnicas (MT; D4, 2026-12-05). El autor: «MT, sí, pero solo en tiendas especiales:
// en Santa Cruz, un centro comercial» (PLAN-ATAQUES.md). Unos 20 ataques que casi nadie aprende por
// nivel (muchos son de tipos que aún tienen pocas criaturas), para que los tenga quien los busque.
//
// - Quién: las criaturas con el tipo del ataque y, en algunos, un tipo afín (el hielo, también el
//   Agua; el acero, también la Roca, que aún no hay criaturas de Acero). Los dos Comunes, todas.
// - Se elige al comprar (autor, 2026-12-07): de un uso, o para siempre por el triple.
// - Precio por fuerza, el de un uso: los de estado y los flojos, 1000; los de 70 a 90, 2000; los de
//   110 o más, 3000. Para siempre, 3000, 6000 y 9000. En Tenerife se ganan unos 66 000
//   (EQUILIBRIO.md): da para unos cuantos para siempre, no para todos.
//
// La lista de cuáles son MT también la marca herramientas/criaturas/ataques.py (para el Excel); una
// prueba exige que coincidan.

import { VECES_PARA_SIEMPRE } from '../core/economia';
import type { Movimiento, Objeto } from '../core/modelo';
import { TABLA_TIPOS } from './tipos';

/** Cada disco: el ataque y los tipos que pueden aprenderlo (además del suyo). */
const DISCOS: readonly { movimiento: string; tambien?: readonly string[]; todos?: true }[] = [
  { movimiento: 'arremetida', todos: true },
  { movimiento: 'estruendo', todos: true },
  { movimiento: 'aguacero' },
  { movimiento: 'sopor', tambien: ['mental'] },
  { movimiento: 'aliento-gelido', tambien: ['agua'] },
  { movimiento: 'alud', tambien: ['agua'] },
  { movimiento: 'latigazo-electrico', tambien: ['aire'] },
  { movimiento: 'tizne' },
  { movimiento: 'solajero', tambien: ['planta'] },
  { movimiento: 'desafio' },
  { movimiento: 'trance' },
  { movimiento: 'mal-de-ojo', tambien: ['espectral', 'mental'] },
  { movimiento: 'penumbra', tambien: ['espectral'] },
  { movimiento: 'mano-de-bruma', tambien: ['oscuridad'] },
  { movimiento: 'tapazo', tambien: ['roca'] },
  { movimiento: 'coraza', tambien: ['roca', 'tierra'] },
  { movimiento: 'desprendimiento', tambien: ['tierra'] },
  { movimiento: 'petroglifo', tambien: ['roca', 'tierra'] },
  { movimiento: 'enjambre' },
  { movimiento: 'marea-toxica', tambien: ['agua'] },
];

/** Los ids de los ataques que hay en disco, en el orden de la tienda. */
export const MOVIMIENTOS_EN_DISCO: readonly string[] = DISCOS.map((d) => d.movimiento);

/** El id del disco de un uso de un ataque. */
export const idDisco = (movimiento: string): string => `disco-${movimiento}`;
/** El id del disco para siempre de un ataque. */
export const idDiscoSiempre = (movimiento: string): string => `disco-${movimiento}-siempre`;

/** El precio del disco de un uso; el de para siempre es VECES_PARA_SIEMPRE veces este. */
export function precioDisco(m: Movimiento): number {
  const poder = m.poder ?? 0;
  return poder >= 110 ? 3000 : poder >= 70 ? 2000 : 1000;
}

const nombreTipo = (id: string): string => TABLA_TIPOS.tipos.find((t) => t.id === id)?.nombre ?? id;

/** Los objetos de los discos (de un uso y para siempre), con el nombre y los números de cada ataque. */
export function objetosDisco(movimientos: Readonly<Record<string, Movimiento>>): Record<string, Objeto> {
  const r: Record<string, Objeto> = {};
  for (const d of DISCOS) {
    const m = movimientos[d.movimiento];
    if (!m) throw new Error(`Disco de un ataque que no existe: ${d.movimiento}`);
    const tipos = d.todos ? 'todos' : [m.tipo, ...(d.tambien ?? [])];
    const quien = tipos === 'todos' ? 'a cualquier criatura' : `a las de tipo ${tipos.map(nombreTipo).join(', ').replace(/, ([^,]*)$/, ' o $1')}`;
    const fuerza = m.categoria === 'estado' ? 'de estado' : `${nombreTipo(m.tipo)}, potencia ${m.poder}`;
    const ensena = `Enseña ${m.nombre} (${fuerza}) ${quien}.`;
    r[idDisco(m.id)] = {
      id: idDisco(m.id),
      nombre: `Disco de ${m.nombre}`,
      descripcion: `${ensena} Se gasta al enseñarlo.`,
      tipo: 'tecnica',
      movimiento: m.id,
      tipos,
      precio: precioDisco(m),
      desdeIsla: 4,
    };
    r[idDiscoSiempre(m.id)] = {
      id: idDiscoSiempre(m.id),
      nombre: `Disco de ${m.nombre} (para siempre)`,
      descripcion: `${ensena} No se gasta.`,
      tipo: 'tecnica',
      movimiento: m.id,
      tipos,
      siempre: true,
      precio: precioDisco(m) * VECES_PARA_SIEMPRE,
      desdeIsla: 4,
    };
  }
  return r;
}
