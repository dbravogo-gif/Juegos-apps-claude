// Los equipos de los entrenadores, según tu inicial (2026-11-25). Lo usan el combate y el
// simulador de partida (herramientas/simular/), para que los dos luchen exactamente contra lo mismo.
// Puro: sin DOM; el azar sale del generador que se le pasa, en el mismo orden que antes en combate.

import { crearCriatura } from '../core/criatura';
import type { Criatura } from '../core/modelo';
import { formaAlNivel } from '../core/progreso';
import type { EstadoRng } from '../core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS, ESPECIE_INICIAL } from './combate-prueba';
import type { DefEntrenador } from './entrenadores-isla1';
import { eficacia } from '../core/tipos';
import { TABLA_TIPOS } from './tipos';
import { ESPECIE_RAMA, inicialDelRival, inicialesDeAmigos, puebloQueTePersigue, type TipoInicial } from './pueblos';

export interface EquipoRival {
  /** Las criaturas del entrenador. */
  rivales: Criatura[];
  /** Los dos líderes juntos (el terrero de Agaete): las del otro líder y las de tu aliado. */
  pareja?: { delOtro: Criatura[]; aliado: Criatura[] };
}

/**
 * La forma de los soldados de la rama que persigue a esta inicial, a ese nivel: evolucionan como
 * cualquiera, pero solo a formas que sigan siendo débiles (×2) contra tu inicial y sin un tipo que
 * te haga ×2 (HISTORIA.md). Barrera (R6, 2026-12-14): Plasmon (Eléctrico/Agua) le ganaba a la Tierra
 * y Sierpajable (Agua/Tierra) no recibe daño Eléctrico; antes se apuntaba rama por rama.
 */
export function formaDeRama(inicial: TipoInicial, nivel: number): string {
  let actual = ESPECIE_RAMA[puebloQueTePersigue(inicial)];
  for (let i = 0; i < 5; i++) {
    const siguiente = formaAlNivel(DATOS, actual, nivel);
    const ev = DATOS.especies[actual]?.evoluciona?.[0];
    if (!ev || siguiente === actual) break;
    const tipos = DATOS.especies[ev.a]!.tipos;
    const sigueDebil = eficacia(TABLA_TIPOS, inicial, tipos) >= 2 && tipos.every((t) => eficacia(TABLA_TIPOS, t, [inicial]) <= 1);
    if (!sigueDebil) break;
    actual = ev.a;
  }
  return actual;
}

/**
 * El equipo de un entrenador contra quien eligió esta inicial:
 * - los soldados de la rama, la especie del pueblo que te persigue, en la forma de su nivel;
 * - tu rival (el amigo), la inicial del pueblo al que ataca el tuyo (HISTORIA.md);
 * - el resto, su equipo fijo.
 */
export function equipoDeEntrenador(id: string, entrenadores: Readonly<Record<string, DefEntrenador>>, inicial: TipoInicial, rng: EstadoRng): EquipoRival {
  const def = entrenadores[id];
  if (!def) throw new Error(`No hay entrenador «${id}»`);
  const crear = (especie: string, nivel: number) => crearCriatura(DATOS, especie, nivel, rng);
  const rivales =
    def.rama
      ? def.rama.niveles.map((nivel) =>
          crear(def.rama!.de === 'amigo2' ? formaAlNivel(DATOS, ESPECIE_RAMA[inicialesDeAmigos(inicial)[0]!], nivel) : formaDeRama(inicial, nivel), nivel),
        )
      : def.rival
        ? [crear(formaAlNivel(DATOS, ESPECIE_INICIAL[inicialDelRival(inicial)]!, def.rival.nivel), def.rival.nivel), ...(def.rival.extra ?? []).map((e) => crear(e.especie, e.nivel))]
        : def.equipo.map((e) => crear(e.especie, e.nivel));
  if (!def.pareja) return { rivales };
  // El otro, con su equipo como si luchara solo (un soldado de la rama, con las de su pueblo).
  const delOtro = equipoDeEntrenador(def.pareja.entrenador, entrenadores, inicial, rng).rivales;
  if (def.pareja.aliado) return { rivales, pareja: { delOtro, aliado: def.pareja.aliado.equipo.map((e) => crear(e.especie, e.nivel)) } };
  const tipo = inicialesDeAmigos(inicial)[0]!;
  const nivel = def.pareja.nivelAliado ?? 1;
  const aliado = [crear(formaAlNivel(DATOS, ESPECIE_INICIAL[tipo] ?? ESPECIE_INICIAL.roca!, nivel), nivel), ...(def.pareja.extraAliado ?? []).map((e) => crear(e.especie, e.nivel))];
  return { rivales, pareja: { delOtro, aliado } };
}
