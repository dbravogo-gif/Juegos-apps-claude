// Qué criaturas salen en cada zona de la isla 6, La Palma (PROVISIONAL): las que ya tienen modelo, a los
// niveles de la isla (42 a 48; ISLA-6.md), hasta que lleguen las suyas (PLAN-CRIATURAS.md). Ninguna sale
// evolucionada antes de tiempo. Santa Cruz de La Palma no tiene hierba.

import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA6: TablaEncuentros = {
  // La laurisilva de Los Tilos, con niebla: plantas, bichos y lo que vuela entre los laureles.
  tilos: [
    { especie: 'c007-3', nivel: [42, 44], peso: 20 },
    { especie: 'c019-2', nivel: [42, 44], peso: 20 },
    { especie: 'c001-3', nivel: [42, 44], peso: 15 },
    { especie: 'c039-2', nivel: [42, 44], peso: 15 },
    { especie: 'c032-2', nivel: [42, 44], peso: 10 },
    // El duende y la bruma de la laurisilva, sus primeras formas (evolucionan a los 44).
    { especie: 'c014-1', nivel: [42, 43], peso: 10 },
    { especie: 'c046-1', nivel: [42, 43], peso: 10 },
    // Bichos del bosque (autor, 2026-12-13: los bichos, en parte en los bosques, si cuadran por nivel).
    { especie: 'c005-3', nivel: [42, 44], peso: 15 },
    { especie: 'c029-2', nivel: [42, 44], peso: 10 },
  ],
  // El pinar de Garafía y sus dehesas: lo que vuela, lo que trepa y lo que pelea.
  garafia: [
    { especie: 'c004-3', nivel: [44, 46], peso: 25 },
    { especie: 'c025-3', nivel: [44, 46], peso: 20 },
    { especie: 'c033-2', nivel: [44, 46], peso: 20 },
    { especie: 'c003-3', nivel: [44, 46], peso: 15 },
    { especie: 'c010-3', nivel: [44, 46], peso: 20 },
    // Las cigarras y el ciempiés de la pinocha (bichos del bosque; autor, 2026-12-13).
    { especie: 'c005-3', nivel: [44, 46], peso: 15 },
    { especie: 'c079', nivel: [44, 46], peso: 10 },
  ],
};

// Pesca: Levarok 30, Salmastar 25, Wasertor 20, Seabrune 15, Bolterion 5 y Koralsalm 5, la rara.
export const PESCA_ISLA6: readonly EntradaEncuentro[] = [
  { especie: 'c041-2', nivel: [42, 45], peso: 30 },
  { especie: 'c018-2', nivel: [42, 45], peso: 25 },
  { especie: 'c002-2', nivel: [42, 45], peso: 20 },
  { especie: 'c051-2', nivel: [42, 45], peso: 15 },
  { especie: 'c057-2', nivel: [42, 45], peso: 5 },
  { especie: 'c018-3', nivel: [44, 46], peso: 5 },
];
