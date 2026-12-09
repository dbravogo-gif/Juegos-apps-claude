// Qué criaturas salen en cada zona de la isla 5, La Gomera (PROVISIONAL): las que ya tienen modelo, a
// los niveles de la isla (38 a 45; ISLA-5.md), hasta que lleguen las suyas (PLAN-CRIATURAS.md).
// Ninguna sale evolucionada antes de tiempo. San Sebastián no tiene hierba.

import type { TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA5: TablaEncuentros = {
  // Las plataneras y los bancales de Hermigua: lo del valle húmedo.
  hermigua: [
    { especie: 'c007-3', nivel: [38, 40], peso: 25 },
    { especie: 'c017-3', nivel: [38, 40], peso: 25 },
    { especie: 'c054-2', nivel: [38, 40], peso: 25 },
    { especie: 'c044-2', nivel: [38, 40], peso: 25 },
  ],
  // La laurisilva de Garajonay, con niebla: plantas, bichos y lo que vuela entre los laureles.
  garajonay: [
    { especie: 'c007-3', nivel: [39, 41], peso: 20 },
    { especie: 'c029-2', nivel: [39, 41], peso: 20 },
    { especie: 'c061-2', nivel: [39, 41], peso: 20 },
    { especie: 'c032-2', nivel: [39, 41], peso: 20 },
    { especie: 'c038-2', nivel: [40, 41], peso: 20 },
  ],
};
