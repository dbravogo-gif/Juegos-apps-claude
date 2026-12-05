// Crear, nombrar, curar y usar objetos fuera del combate.

import { tirarValia, vidaMaxima } from './estadisticas';
import type { Criatura, DatosJuego } from './modelo';
import { expParaNivel, movimientosIniciales } from './progreso';
import { elegir, entero, type EstadoRng } from './rng';

export interface OpcionesCriatura {
  valia?: number;
  temperamento?: string;
  mote?: string;
  uid?: string;
}

/** Crea un ejemplar con la Vida llena. Lo que no se indique sale del generador. */
export function crearCriatura(
  datos: DatosJuego,
  especie: string,
  nivel: number,
  rng: EstadoRng,
  opciones: OpcionesCriatura = {},
): Criatura {
  if (!datos.especies[especie]) throw new Error(`Especie desconocida: ${especie}`);
  const c: Criatura = {
    // 62 bits: dos criaturas de amigos distintos no deben coincidir al intercambiarlas.
    uid: opciones.uid ?? `c${entero(rng, 0, 0x7fffffff).toString(36)}${entero(rng, 0, 0x7fffffff).toString(36).padStart(6, '0')}`,
    especie,
    nivel,
    exp: expParaNivel(nivel),
    valia: opciones.valia ?? tirarValia(rng),
    temperamento: opciones.temperamento ?? elegir(rng, datos.temperamentos).id,
    vida: 0,
    movimientos: movimientosIniciales(datos, especie, nivel).map((id) => ({ id, pp: datos.movimientos[id].pp })),
    estado: null,
  };
  if (opciones.mote) c.mote = opciones.mote;
  c.vida = vidaMaxima(c, datos);
  return c;
}

export function nombreDe(c: Criatura, datos: DatosJuego): string {
  return c.mote ?? datos.especies[c.especie].nombre;
}

/** Vida, PP y estado como nuevos: lo que hace un refugio. Devuelve una copia. */
export function curarDelTodo(c: Criatura, datos: DatosJuego): Criatura {
  return {
    ...structuredClone(c),
    vida: vidaMaxima(c, datos),
    estado: null,
    movimientos: c.movimientos.map((m) => ({ id: m.id, pp: datos.movimientos[m.id].pp })),
  };
}

/** Si un objeto sirve ahora mismo sobre esa criatura (para no gastarlo en balde). */
export function objetoUtil(c: Criatura, objetoId: string, datos: DatosJuego): boolean {
  const o = datos.objetos[objetoId];
  if (!o) return false;
  const max = vidaMaxima(c, datos);
  switch (o.tipo) {
    case 'curar':
      return c.vida > 0 && c.vida < max;
    case 'remedio':
      return c.vida > 0 && c.estado !== null && o.estados.includes(c.estado.tipo);
    case 'revivir':
      return c.vida === 0;
    case 'nivel':
      return c.nivel < 100;
    case 'tecnica':
      return puedeAprenderTecnica(c, objetoId, datos) === 'puede';
    default:
      return false;
  }
}

/**
 * Si una criatura puede aprender lo que enseña un disco de técnica: «puede», «ya-sabe» (lo tiene entre
 * sus cuatro) o «no-puede» (ninguno de sus tipos está entre los del disco). Debilitada también puede.
 */
export function puedeAprenderTecnica(c: Criatura, objetoId: string, datos: DatosJuego): 'puede' | 'ya-sabe' | 'no-puede' {
  const o = datos.objetos[objetoId];
  if (o?.tipo !== 'tecnica') return 'no-puede';
  if (c.movimientos.some((m) => m.id === o.movimiento)) return 'ya-sabe';
  const tipos = datos.especies[c.especie].tipos;
  return o.tipos === 'todos' || tipos.some((t) => o.tipos.includes(t)) ? 'puede' : 'no-puede';
}

/** Aplica un objeto de curación, remedio, revivir o nivel. Devuelve una copia; falla si no sirve. */
export function usarObjeto(c: Criatura, objetoId: string, datos: DatosJuego): Criatura {
  if (!objetoUtil(c, objetoId, datos)) throw new Error(`${objetoId} no sirve ahora sobre ${c.uid}`);
  const o = datos.objetos[objetoId];
  // El disco no se aplica así: enseña con repartirMovimientos o, si ya sabe cuatro, con
  // aprenderMovimiento en el hueco que elija el jugador (src/core/progreso.ts).
  if (o.tipo === 'tecnica') throw new Error('Un disco de técnica se enseña con aprenderMovimiento');
  const r = structuredClone(c);
  const max = vidaMaxima(c, datos);
  if (o.tipo === 'curar') r.vida = o.cantidad === 'toda' ? max : Math.min(max, r.vida + o.cantidad);
  else if (o.tipo === 'remedio') r.estado = null;
  else if (o.tipo === 'revivir') r.vida = Math.max(1, Math.floor(max * o.fraccion));
  else if (o.tipo === 'nivel') {
    r.nivel += 1;
    r.exp = Math.max(r.exp, expParaNivel(r.nivel));
    // La vida que gana al crecer se le suma (como al subir de nivel en combate).
    if (r.vida > 0) r.vida += vidaMaxima(r, datos) - max;
  }
  return r;
}
