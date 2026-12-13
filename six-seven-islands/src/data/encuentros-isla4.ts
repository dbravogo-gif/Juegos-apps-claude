// Qué criaturas salen en cada zona de la isla 4, Tenerife, a los niveles de la isla (26 a 40;
// ISLA-4.md): las de la isla en sus zonas del plan (PLAN-CRIATURAS.md; 2026-12-11) y, donde aún
// faltan, algunas de otras islas. Teno, La Orotava y la Cueva del Viento quedaron fuera del recorrido:
// lo suyo va a la zona más parecida (la tortuga de piedra a Abades; lo de La Orotava a La Matanza y
// Tegueste; la línea del avión, que suple al guincho de Teno, a Buzanada, junto al aeropuerto del sur).
// Las raras, con poco peso y al nivel más alto. Ninguna sale evolucionada antes de tiempo.

import type { EntradaEncuentro, TablaEncuentros } from '../core/encuentros';

export const ENCUENTROS_ISLA4: TablaEncuentros = {
  // La vega de La Laguna, fuera del camino: criaturas de campo y, rara, la aldaba que muerde.
  laguna: [
    { especie: 'c065-1', nivel: [26, 28], peso: 30 },
    { especie: 'c038-2', nivel: [26, 28], peso: 25 },
    { especie: 'c030-1', nivel: [26, 28], peso: 20 },
    { especie: 'c031-2', nivel: [26, 28], peso: 20 },
    { especie: 'c072', nivel: [28, 28], peso: 5 },
  ],
  // La laurisilva de Anaga: bichos, sombras y lo que vuela entre la niebla.
  anaga: [
    { especie: 'c001-1', nivel: [27, 30], peso: 30 },
    { especie: 'c030-1', nivel: [27, 30], peso: 25 },
    { especie: 'c032-2', nivel: [28, 30], peso: 15 },
    { especie: 'c007-2', nivel: [27, 30], peso: 15 },
    { especie: 'c061-2', nivel: [27, 30], peso: 15 },
    // Bichos del bosque (autor, 2026-12-13: los bichos, en parte en los bosques, si cuadran por nivel).
    { especie: 'c005-2', nivel: [27, 29], peso: 15 },
  ],
  // Fase 2. La finca de plataneras del Puerto: lo que vive junto al mar.
  puerto: [
    { especie: 'c002-1', nivel: [30, 32], peso: 30 },
    { especie: 'c074', nivel: [30, 32], peso: 25 },
    { especie: 'c051-2', nivel: [30, 32], peso: 20 },
    { especie: 'c067-2', nivel: [30, 32], peso: 15 },
    { especie: 'c041-2', nivel: [30, 32], peso: 10 },
  ],
  // Los bancales de viña de La Matanza (con Tegueste, en lugar del valle de La Orotava).
  matanza: [
    { especie: 'c030-1', nivel: [32, 34], peso: 20 },
    { especie: 'c030-2', nivel: [32, 34], peso: 15 },
    { especie: 'c003-2', nivel: [32, 34], peso: 20 },
    { especie: 'c038-2', nivel: [32, 34], peso: 15 },
    { especie: 'c017-3', nivel: [32, 34], peso: 15 },
    { especie: 'c009-3', nivel: [32, 34], peso: 15 },
  ],
  // Las huertas de Tegueste. La 2.ª del hurón, hasta que llegue su 1.ª.
  tegueste: [
    { especie: 'c003-2', nivel: [33, 35], peso: 25 },
    { especie: 'c053-2', nivel: [34, 35], peso: 20 },
    { especie: 'c038-2', nivel: [33, 35], peso: 20 },
    { especie: 'c011-3', nivel: [33, 35], peso: 20 },
    { especie: 'c034-2', nivel: [33, 35], peso: 15 },
  ],
  // Fase 3. La zona de buceo de Radazul: criaturas de Agua que en la isla solo salen aquí.
  radazul: [
    { especie: 'c037-2', nivel: [34, 36], peso: 30 },
    { especie: 'c018-2', nivel: [34, 36], peso: 25 },
    { especie: 'c041-2', nivel: [34, 36], peso: 25 },
    { especie: 'c067-2', nivel: [35, 36], peso: 20 },
  ],
  // Dentro de las ruinas del sanatorio de Abades: lo de la oscuridad y lo raro, la zona de misterio.
  // La tortuga de piedra y hierro, de la Cueva del Viento.
  abades: [
    { especie: 'c063-1', nivel: [35, 37], peso: 25 },
    { especie: 'c063-2', nivel: [36, 37], peso: 10 },
    { especie: 'c051-2', nivel: [35, 37], peso: 20 },
    { especie: 'c038-2', nivel: [35, 37], peso: 15 },
    { especie: 'c082', nivel: [35, 37], peso: 15 },
    { especie: 'c079', nivel: [35, 37], peso: 15 },
  ],
  // Las huertas de tomateros de Buzanada, junto al aeropuerto del sur; rara, la línea del avión.
  buzanada: [
    { especie: 'c009-3', nivel: [36, 37], peso: 25 },
    { especie: 'c034-2', nivel: [36, 37], peso: 25 },
    { especie: 'c044-2', nivel: [36, 37], peso: 25 },
    { especie: 'c062-2', nivel: [36, 37], peso: 20 },
    { especie: 'cx1-2', nivel: [36, 37], peso: 5 },
  ],
  // Fase 4. El solar de Los Cristianos, junto al mar.
  cristianos: [
    { especie: 'c002-1', nivel: [36, 37], peso: 25 },
    { especie: 'c074', nivel: [36, 37], peso: 25 },
    { especie: 'c035-2', nivel: [36, 37], peso: 20 },
    { especie: 'c044-2', nivel: [36, 37], peso: 15 },
    { especie: 'c041-2', nivel: [36, 37], peso: 15 },
  ],
  // Las laderas de Los Gigantes: delfines, morenas y lo que vuela junto a los acantilados; raro, el
  // calamar de las aguas hondas.
  gigantes: [
    { especie: 'c059-1', nivel: [37, 38], peso: 20 },
    { especie: 'c059-2', nivel: [38, 38], peso: 10 },
    { especie: 'c047-1', nivel: [37, 38], peso: 20 },
    { especie: 'c047-2', nivel: [38, 38], peso: 10 },
    { especie: 'c002-2', nivel: [37, 38], peso: 15 },
    { especie: 'c004-3', nivel: [37, 38], peso: 12 },
    { especie: 'c032-2', nivel: [37, 38], peso: 10 },
    { especie: 'c090', nivel: [38, 38], peso: 3 },
  ],
  // El malpaís de Las Cañadas: piedra, hielo y fuego, lo más duro de la isla.
  canadas: [
    { especie: 'c015-1', nivel: [38, 40], peso: 20 },
    { especie: 'c015-2', nivel: [39, 40], peso: 10 },
    { especie: 'c058-1', nivel: [38, 40], peso: 20 },
    { especie: 'c019-1', nivel: [38, 40], peso: 20 },
    { especie: 'c062-2', nivel: [38, 40], peso: 15 },
    { especie: 'c012-3', nivel: [38, 40], peso: 10 },
    { especie: 'c013-3', nivel: [38, 40], peso: 5 },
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
