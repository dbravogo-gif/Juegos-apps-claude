// La línea que se transforma (autor, 2026-11-30): un avión de papel que evoluciona a un avión de
// hélice y después a un caza. La 2.ª y la 3.ª forma se transforman en robot y vuelven a avión cuando
// el jugador quiere; en combate no gasta el turno, pero solo una vez cada 3 turnos
// (core/combate.ts, ESPERA_TRANSFORMACION). El robot aguanta más; el avión es más rápido y pega más.
// Las imágenes son del autor y los modelos, de Meshy (conceptos/transformer/). Fuera del plan de
// 203 (PLAN-CRIATURAS.md): sus números de la lista se pondrán al ordenarla.
//
// Nombres del autor (2026-12-07): Planin, Helivolt y Estratojet; la forma de avión y la de robot se
// llaman igual. Tipos y estadísticas, PROVISIONALES hasta que el autor los decida. Ataques, los de Aire y
// Comunes que hay hasta que llegue la lista nueva (PLAN-ATAQUES.md).

import type { Especie, Estadisticas } from '../core/modelo';

const base = (vida: number, fuerza: number, escudo: number, magia: number, resMagica: number, celeridad: number): Estadisticas => ({
  vida,
  fuerza,
  escudo,
  magia,
  resMagica,
  celeridad,
});
const aprende = (...a: [number, string][]) => a.map(([nivel, movimiento]) => ({ nivel, movimiento }));

/** Niveles de evolución de la línea. */
const EVOLUCION = [18, 36] as const;

const ataques2 = aprende([1, 'rafaga'], [1, 'picado'], [1, 'topetazo'], [1, 'barrito']);
const ataques3 = aprende([1, 'picado'], [1, 'rafaga'], [1, 'trompazo-de-hierro'], [1, 'barrito']);

export const ESPECIES_TRANSFORMABLES: Especie[] = [
  {
    id: 'cx1-1',
    nombre: 'Planin',
    tipos: ['aire'],
    base: base(40, 45, 35, 50, 35, 70),
    expBase: 55,
    ratioCaptura: 190,
    aprende: aprende([1, 'topetazo'], [1, 'mirada-fija'], [7, 'rafaga'], [12, 'picado']),
    evoluciona: [{ a: 'cx1-2', nivel: EVOLUCION[0] }],
    altura: 0.5,
    descripcion: 'Un avión de papel que planea solo. Las corrientes lo llevan; los rayos lo despiertan.',
  },
  // 2.ª forma: la misma suma (410) repartida al revés en avión y en robot.
  {
    id: 'cx1-2',
    nombre: 'Helivolt',
    tipos: ['electrico', 'aire'],
    base: base(55, 75, 50, 85, 55, 90),
    expBase: 140,
    ratioCaptura: 90,
    aprende: ataques2,
    evoluciona: [{ a: 'cx1-3', nivel: EVOLUCION[1] }],
    formaAlterna: 'cx1-2r',
    altura: 1.2,
    descripcion: 'Avión de hélice con un motor que chisporrotea. Se despliega en robot para aguantar.',
  },
  {
    id: 'cx1-2r',
    nombre: 'Helivolt',
    tipos: ['electrico', 'aire'],
    base: base(75, 70, 85, 60, 80, 40),
    expBase: 140,
    ratioCaptura: 90,
    aprende: ataques2,
    evoluciona: [{ a: 'cx1-3r', nivel: EVOLUCION[1] }],
    formaAlterna: 'cx1-2',
    altura: 1.4,
    descripcion: 'Las alas, a la espalda; la hélice, en el pecho. Más lento, pero aguanta mucho más.',
  },
  // 3.ª forma: 535.
  {
    id: 'cx1-3',
    nombre: 'Estratojet',
    tipos: ['electrico', 'aire'],
    base: base(75, 100, 65, 115, 70, 110),
    expBase: 170,
    ratioCaptura: 45,
    aprende: ataques3,
    formaAlterna: 'cx1-3r',
    altura: 2.0,
    descripcion: 'Caza de turbinas eléctricas que deja una estela de rayos. Muy rápido y muy fuerte.',
  },
  {
    id: 'cx1-3r',
    nombre: 'Estratojet',
    tipos: ['electrico', 'aire'],
    base: base(100, 95, 115, 80, 100, 45),
    expBase: 170,
    ratioCaptura: 45,
    aprende: ataques3,
    formaAlterna: 'cx1-3',
    altura: 2.2,
    descripcion: 'Robot de combate con las turbinas por cañones. Lento, pero casi nada lo tumba.',
  },
];

export const MODELO_TRANSFORMABLE: Readonly<Record<string, string>> = Object.fromEntries(
  ESPECIES_TRANSFORMABLES.map((e) => [e.id, `criaturas/${e.id.slice(1)}.glb`]),
);
