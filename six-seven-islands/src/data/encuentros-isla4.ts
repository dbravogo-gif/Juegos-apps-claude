// Qué criaturas salen en cada zona de la isla 4, Tenerife (PROVISIONAL): las que ya tienen modelo, a
// los niveles de la llegada (26 a 30; ISLA-4.md), hasta que lleguen las de la isla
// (PLAN-CRIATURAS.md). Ninguna sale evolucionada antes de tiempo.

import type { TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA4: TablaEncuentros = {
  // La vega de La Laguna, fuera del camino: criaturas de campo.
  laguna: [
    { especie: 'c031-2', nivel: [26, 28], peso: 30 },
    { especie: 'c038-2', nivel: [26, 28], peso: 25 },
    { especie: 'c054-2', nivel: [26, 28], peso: 25 },
    { especie: 'c017-2', nivel: [27, 28], peso: 20 },
  ],
  // La laurisilva de Anaga: plantas, bichos y lo que vuela entre la niebla.
  anaga: [
    { especie: 'c007-2', nivel: [27, 30], peso: 25 },
    { especie: 'c029-2', nivel: [27, 30], peso: 20 },
    { especie: 'c017-2', nivel: [27, 30], peso: 20 },
    { especie: 'c061-2', nivel: [27, 30], peso: 20 },
    { especie: 'c032-2', nivel: [28, 30], peso: 15 },
  ],
};
