// Qué criaturas salen en cada zona de la isla 6, La Palma (PROVISIONAL): las que ya tienen modelo, a los
// niveles de la isla (42 a 48; ISLA-6.md), hasta que lleguen las suyas (PLAN-CRIATURAS.md). Ninguna sale
// evolucionada antes de tiempo. Santa Cruz de La Palma no tiene hierba. Fase 2: Los Llanos (43 a 45), la
// Caldera (44 a 46) y Fuencaliente (46 a 48). Fase 3: el Roque
// de los Muchachos (45 a 48).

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
  // Los Llanos y Tazacorte: plataneras, tuneras y costa. Lo que vive entre el campo y el mar.
  llanos: [
    { especie: 'c054-2', nivel: [43, 45], peso: 20 },
    { especie: 'c044-2', nivel: [43, 45], peso: 20 },
    { especie: 'c034-2', nivel: [43, 45], peso: 15 },
    { especie: 'c009-3', nivel: [43, 45], peso: 15 },
    { especie: 'c052-2', nivel: [43, 45], peso: 10 },
    { especie: 'c038-2', nivel: [43, 45], peso: 10 },
    { especie: 'c017-3', nivel: [43, 45], peso: 10 },
  ],
  // La Caldera de Taburiente: pinar, roca y el río. Plantas, aves, rocas y los bichos del pinar.
  caldera: [
    { especie: 'c050-2', nivel: [44, 46], peso: 15 },
    { especie: 'c033-2', nivel: [44, 46], peso: 15 },
    { especie: 'c012-3', nivel: [44, 46], peso: 15 },
    { especie: 'c004-3', nivel: [44, 46], peso: 15 },
    { especie: 'c042-2', nivel: [44, 46], peso: 10 },
    { especie: 'c039-2', nivel: [44, 46], peso: 10 },
    // Bichos del bosque (autor, 2026-12-13).
    { especie: 'c005-3', nivel: [44, 46], peso: 10 },
    { especie: 'c001-3', nivel: [44, 46], peso: 10 },
  ],
  // Fuencaliente: volcanes recientes, malpaís y salinas. Fuego, roca y lo que aguanta el calor.
  fuencaliente: [
    { especie: 'c048-1', nivel: [46, 48], peso: 20 },
    { especie: 'c013-3', nivel: [46, 48], peso: 20 },
    { especie: 'c083', nivel: [46, 48], peso: 15 },
    { especie: 'c071', nivel: [46, 48], peso: 15 },
    { especie: 'c020-2', nivel: [46, 48], peso: 15 },
    { especie: 'c068-2', nivel: [46, 48], peso: 15 },
  ],
  // El Roque de los Muchachos: codesos de cumbre, aves que planean sobre las nubes y piedra de noche.
  roque: [
    { especie: 'c009-3', nivel: [45, 48], peso: 20 },
    { especie: 'c004-3', nivel: [45, 48], peso: 20 },
    { especie: 'c012-3', nivel: [45, 48], peso: 15 },
    { especie: 'c071', nivel: [45, 48], peso: 15 },
    { especie: 'c044-2', nivel: [45, 48], peso: 15 },
    { especie: 'c010-3', nivel: [45, 48], peso: 15 },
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
