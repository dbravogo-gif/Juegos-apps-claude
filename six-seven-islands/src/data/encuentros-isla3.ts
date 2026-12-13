// Qué criaturas salen en cada zona de la isla 3, Gran Canaria, a los niveles de la isla (18 a 27):
// las de la isla en sus zonas del plan (PLAN-CRIATURAS.md; 2026-12-11) y, donde aún faltan, algunas
// de otras islas. Las raras, con poco peso y al nivel más alto. Ninguna sale evolucionada antes de
// tiempo.

import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA3: TablaEncuentros = {
  // En La Isleta, las eléctricas (Boltif y, rara y difícil de capturar, Quantum; 2026-12-09), la
  // chatarra del puerto que cobra vida, gaviotas y peces.
  isleta: [
    { especie: 'c057-1', nivel: [18, 20], peso: 25 },
    { especie: 'c067-1', nivel: [18, 20], peso: 20 },
    { especie: 'c056-1', nivel: [18, 20], peso: 20 },
    { especie: 'c035-1', nivel: [18, 20], peso: 15 },
    { especie: 'c041-1', nivel: [18, 19], peso: 10 },
    { especie: 'c018-1', nivel: [18, 20], peso: 7 },
    { especie: 'c080', nivel: [20, 20], peso: 3 },
  ],
  // Guayadeque: las cuevas del barranco, oscuridad y tierra; rara, el tibicena.
  guayadeque: [
    { especie: 'c071', nivel: [20, 22], peso: 25 },
    { especie: 'c068-1', nivel: [20, 22], peso: 30 },
    { especie: 'c017-2', nivel: [21, 22], peso: 20 },
    { especie: 'c034-1', nivel: [20, 22], peso: 20 },
    { especie: 'c078', nivel: [22, 22], peso: 5 },
  ],
  // Las cumbres: almendros, aves y luchadores.
  cumbres: [
    { especie: 'c003-1', nivel: [21, 23], peso: 30 },
    { especie: 'c039-1', nivel: [21, 23], peso: 25 },
    { especie: 'c025-1', nivel: [21, 23], peso: 20 },
    { especie: 'c068-1', nivel: [21, 23], peso: 15 },
    { especie: 'c020-1', nivel: [22, 23], peso: 10 },
  ],
  nublo: [
    { especie: 'c010-1', nivel: [22, 24], peso: 30 },
    { especie: 'c020-1', nivel: [22, 24], peso: 25 },
    { especie: 'c036-1', nivel: [22, 23], peso: 15 },
    { especie: 'c003-1', nivel: [22, 24], peso: 20 },
    { especie: 'c032-2', nivel: [22, 24], peso: 10 },
  ],
  // Fase 3: Tejeda, el pinar de Tamadaba (las salvajes más fuertes del camino) y Agaete.
  tejeda: [
    { especie: 'c073', nivel: [22, 25], peso: 20 },
    { especie: 'c077', nivel: [22, 25], peso: 20 },
    { especie: 'c036-1', nivel: [22, 23], peso: 15 },
    { especie: 'c036-2', nivel: [24, 25], peso: 10 },
    { especie: 'c039-1', nivel: [22, 25], peso: 20 },
    { especie: 'c025-1', nivel: [22, 25], peso: 15 },
  ],
  tamadaba: [
    { especie: 'c033-1', nivel: [24, 27], peso: 30 },
    { especie: 'c025-1', nivel: [24, 27], peso: 20 },
    { especie: 'c010-1', nivel: [24, 26], peso: 20 },
    { especie: 'c007-2', nivel: [24, 27], peso: 15 },
    { especie: 'c032-2', nivel: [24, 27], peso: 12 },
    { especie: 'c078', nivel: [27, 27], peso: 3 },
    // Bichos del bosque (autor, 2026-12-13: los bichos, en parte en los bosques, si cuadran por nivel).
    { especie: 'c005-2', nivel: [24, 27], peso: 15 },
    { especie: 'c029-2', nivel: [24, 27], peso: 10 },
  ],
  // Fase 4, las opcionales: el fondo de la caldera de Bandama y las dunas de Maspalomas.
  bandama: [
    { especie: 'c003-1', nivel: [23, 26], peso: 25 },
    { especie: 'c039-1', nivel: [23, 26], peso: 25 },
    { especie: 'c038-2', nivel: [24, 26], peso: 25 },
    { especie: 'c007-2', nivel: [23, 26], peso: 20 },
    { especie: 'c083', nivel: [26, 26], peso: 5 },
  ],
  maspalomas: [
    { especie: 'c042-1', nivel: [25, 27], peso: 30 },
    { especie: 'c009-2', nivel: [25, 27], peso: 25 },
    { especie: 'c052-2', nivel: [25, 27], peso: 20 },
    { especie: 'c044-2', nivel: [25, 27], peso: 20 },
    { especie: 'c081', nivel: [27, 27], peso: 5 },
  ],
  agaete: [
    { especie: 'c035-2', nivel: [25, 27], peso: 25 },
    { especie: 'c051-2', nivel: [25, 27], peso: 25 },
    { especie: 'c067-2', nivel: [25, 27], peso: 15 },
    { especie: 'c041-2', nivel: [25, 27], peso: 10 },
    { especie: 'c073', nivel: [25, 27], peso: 13 },
    { especie: 'c077', nivel: [25, 27], peso: 12 },
  ],
};

// Pesca: Nageel 25, Boltif 25, Salmite 25, Seabrune 15 y Levarok 10, el raro.
export const PESCA_ISLA3: readonly EntradaEncuentro[] = [
  { especie: 'c041-1', nivel: [18, 20], peso: 25 },
  { especie: 'c057-1', nivel: [20, 23], peso: 25 },
  { especie: 'c018-1', nivel: [20, 24], peso: 25 },
  { especie: 'c051-2', nivel: [24, 26], peso: 15 },
  { especie: 'c041-2', nivel: [21, 24], peso: 10 },
];
