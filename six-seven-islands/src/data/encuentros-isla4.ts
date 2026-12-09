// Qué criaturas salen en cada zona de la isla 4, Tenerife (PROVISIONAL): las que ya tienen modelo, a
// los niveles de la isla (26 a 40; ISLA-4.md), hasta que lleguen las de la isla
// (PLAN-CRIATURAS.md). Ninguna sale evolucionada antes de tiempo.

import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';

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
  // Fase 2. La finca de plataneras del Puerto: lo que vive junto al mar.
  puerto: [
    { especie: 'c041-2', nivel: [30, 32], peso: 30 },
    { especie: 'c035-2', nivel: [30, 32], peso: 25 },
    { especie: 'c044-2', nivel: [30, 32], peso: 25 },
    { especie: 'c052-2', nivel: [31, 32], peso: 20 },
  ],
  // Los bancales de viña de La Matanza.
  matanza: [
    { especie: 'c007-3', nivel: [32, 34], peso: 20 },
    { especie: 'c017-3', nivel: [32, 34], peso: 20 },
    { especie: 'c009-3', nivel: [32, 34], peso: 20 },
    { especie: 'c054-2', nivel: [32, 34], peso: 20 },
    { especie: 'c029-2', nivel: [32, 34], peso: 20 },
  ],
  // Las huertas de Tegueste.
  tegueste: [
    { especie: 'c038-2', nivel: [33, 35], peso: 25 },
    { especie: 'c011-3', nivel: [33, 35], peso: 25 },
    { especie: 'c034-2', nivel: [33, 35], peso: 25 },
    { especie: 'c062-2', nivel: [33, 35], peso: 25 },
  ],
  // Fase 3. La zona de buceo de Radazul: criaturas de Agua que en la isla solo salen aquí.
  radazul: [
    { especie: 'c037-2', nivel: [34, 36], peso: 30 },
    { especie: 'c018-2', nivel: [34, 36], peso: 25 },
    { especie: 'c041-2', nivel: [34, 36], peso: 25 },
    { especie: 'c067-2', nivel: [35, 36], peso: 20 },
  ],
  // Dentro de las ruinas del sanatorio de Abades: lo de la oscuridad y lo raro, la zona de misterio.
  abades: [
    { especie: 'c038-2', nivel: [35, 37], peso: 30 },
    { especie: 'c051-2', nivel: [35, 37], peso: 25 },
    { especie: 'c082', nivel: [35, 37], peso: 25 },
    { especie: 'c079', nivel: [35, 37], peso: 20 },
  ],
  // Las huertas de tomateros de Buzanada: lo del campo seco del sur.
  buzanada: [
    { especie: 'c009-3', nivel: [36, 37], peso: 25 },
    { especie: 'c034-2', nivel: [36, 37], peso: 25 },
    { especie: 'c044-2', nivel: [36, 37], peso: 25 },
    { especie: 'c062-2', nivel: [36, 37], peso: 25 },
  ],
  // Fase 4. El solar de Los Cristianos, junto al mar.
  cristianos: [
    { especie: 'c035-2', nivel: [36, 37], peso: 25 },
    { especie: 'c044-2', nivel: [36, 37], peso: 25 },
    { especie: 'c009-3', nivel: [36, 37], peso: 25 },
    { especie: 'c041-2', nivel: [36, 37], peso: 25 },
  ],
  // Las laderas de Los Gigantes: lo que vuela junto a los acantilados.
  gigantes: [
    { especie: 'c032-2', nivel: [37, 38], peso: 25 },
    { especie: 'c004-3', nivel: [37, 38], peso: 25 },
    { especie: 'c009-3', nivel: [37, 38], peso: 25 },
    { especie: 'c061-2', nivel: [37, 38], peso: 25 },
  ],
  // El malpaís de Las Cañadas: piedra y fuego, lo más duro de la isla.
  canadas: [
    { especie: 'c012-3', nivel: [38, 40], peso: 25 },
    { especie: 'c062-2', nivel: [38, 40], peso: 25 },
    { especie: 'c013-3', nivel: [38, 40], peso: 25 },
    { especie: 'c082', nivel: [38, 40], peso: 25 },
  ],
};

// Pesca: Salmastar 30, Levarok 25, Seabrune 20, Sierpajable 15 y Bolterion 10.
export const PESCA_ISLA4: readonly EntradaEncuentro[] = [
  { especie: 'c018-2', nivel: [32, 35], peso: 30 },
  { especie: 'c041-2', nivel: [30, 34], peso: 25 },
  { especie: 'c051-2', nivel: [30, 34], peso: 20 },
  { especie: 'c037-2', nivel: [30, 34], peso: 15 },
  { especie: 'c057-2', nivel: [32, 35], peso: 10 },
];
