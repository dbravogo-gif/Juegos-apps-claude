// Qué criaturas salen en cada zona de la isla 5, La Gomera (PROVISIONAL): las que ya tienen modelo, a
// los niveles de la isla (38 a 45; ISLA-5.md), hasta que lleguen las suyas (PLAN-CRIATURAS.md).
// Ninguna sale evolucionada antes de tiempo. San Sebastián no tiene hierba.

import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA5: TablaEncuentros = {
  // Las plataneras y los bancales de Hermigua: lo del valle húmedo.
  hermigua: [
    { especie: 'c007-3', nivel: [38, 40], peso: 25 },
    { especie: 'c017-3', nivel: [38, 40], peso: 25 },
    { especie: 'c054-2', nivel: [38, 40], peso: 25 },
    { especie: 'c044-2', nivel: [38, 40], peso: 25 },
    // Silbador, su primera forma (evoluciona a los 44; autor, 2026-12-13: llegó el lote de La Gomera).
    { especie: 'c006-1', nivel: [38, 40], peso: 15 },
  ],
  // La laurisilva de Garajonay, con niebla: plantas, bichos y lo que vuela entre los laureles. Sin Beetlex, que
  // es de fósil (autor, 2026-12-15).
  garajonay: [
    { especie: 'c007-3', nivel: [39, 41], peso: 20 },
    { especie: 'c029-2', nivel: [39, 41], peso: 20 },
    { especie: 'c032-2', nivel: [39, 41], peso: 20 },
    { especie: 'c038-2', nivel: [40, 41], peso: 20 },
    // El duende y la bruma de la laurisilva, sus primeras formas (evolucionan a los 44).
    { especie: 'c014-1', nivel: [39, 41], peso: 15 },
    { especie: 'c046-1', nivel: [39, 41], peso: 15 },
    // Bichos del bosque (autor, 2026-12-13: los bichos, en parte en los bosques, si cuadran por nivel).
    { especie: 'c001-3', nivel: [40, 41], peso: 15 },
    { especie: 'c005-3', nivel: [39, 41], peso: 10 },
  ],
  // El malpaís de los Roques de Agando y los bancales de Chipude: piedra, tierra y lo que vuela alto.
  chipude: [
    { especie: 'c010-3', nivel: [41, 43], peso: 25 },
    { especie: 'c012-3', nivel: [41, 43], peso: 20 },
    { especie: 'c062-2', nivel: [41, 43], peso: 20 },
    { especie: 'c003-3', nivel: [42, 44], peso: 20 },
    { especie: 'c017-3', nivel: [41, 43], peso: 15 },
  ],
  // El palmeral de Borbalán, en Valle Gran Rey: lo del valle cálido, un poco por encima de Chipude.
  vallegranrey: [
    { especie: 'c050-2', nivel: [43, 45], peso: 25 },
    { especie: 'c001-3', nivel: [43, 45], peso: 20 },
    { especie: 'c003-3', nivel: [43, 45], peso: 20 },
    { especie: 'c005-3', nivel: [43, 45], peso: 15 },
    { especie: 'c044-2', nivel: [43, 45], peso: 20 },
  ],
};

// Pesca: Levarok 30, Salmastar 30, Seabrune 20, Bolterion 15 y Koralsalm 5, la rara.
export const PESCA_ISLA5: readonly EntradaEncuentro[] = [
  { especie: 'c041-2', nivel: [38, 41], peso: 30 },
  { especie: 'c018-2', nivel: [38, 41], peso: 30 },
  { especie: 'c051-2', nivel: [38, 41], peso: 20 },
  { especie: 'c057-2', nivel: [38, 41], peso: 15 },
  { especie: 'c018-3', nivel: [42, 43], peso: 5 },
];
