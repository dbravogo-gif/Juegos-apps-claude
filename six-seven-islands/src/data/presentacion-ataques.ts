// La presentación de los ataques (ANIMACIONES-ATAQUE.md, entrega 0): solo lo que no sale de la regla de
// src/core/presentacion.ts. La tabla entera está al final de
// ANIMACIONES-ATAQUE.md y la rehace `ACTUALIZAR=1 npx vitest run tests/presentacion.test.ts`.
import type { DatosPresentacion, Forma, Retoque } from '../core/presentacion';

/** La forma de los mágicos de cada tipo (la tabla de formas por tipo del plan). */
const FORMA_MAGICA: Readonly<Record<string, Forma>> = {
  comun: 'aura', // silbos, gritos y estruendos: ondas
  agua: 'chorro',
  tierra: 'vertical', // brota del suelo
  planta: 'proyectil', // hojas y esporas
  aire: 'chorro', // ráfagas
  electrico: 'chorro', // la descarga en zigzag
  hielo: 'chorro', // el aliento helado
  infernal: 'chorro', // llamas
  lucha: 'aura', // ondas de choque
  mental: 'aura', // ondas concéntricas
  oscuridad: 'aura', // sombra que absorbe
  espectral: 'proyectil',
  acero: 'aura', // tañidos
  roca: 'proyectil', // piedras y lapilli
  ancestral: 'aura', // glifos que giran
  bicho: 'proyectil', // enjambres
  veneno: 'proyectil', // gotas
};

/** Los tipos con sonido propio (los pedidos en sonidos/ataques/LEEME.md); los demás suenan por su forma. */
const SONIDO_TIPO: Readonly<Record<string, string>> = {
  infernal: 'fuego',
  agua: 'agua',
  electrico: 'electrico',
  hielo: 'hielo',
  aire: 'viento',
  veneno: 'veneno',
  roca: 'roca',
};

/** Lo que el nombre pide y la regla no da; con `duda`, lo que decide el autor. */
const RETOQUES: Readonly<Record<string, Retoque>> = {
  // Común
  'peso-muerto': { gesto: 'salto' },
  // Agua
  remojon: { forma: 'proyectil' },
  pleamar: { forma: 'vertical' },
  'mar-de-fondo': { forma: 'vertical' },
  // Tierra
  arenazo: { forma: 'proyectil' },
  pisoton: { forma: 'vertical' },
  polvareda: { forma: 'proyectil' },
  terronazo: { forma: 'proyectil' },
  socavon: { forma: 'vertical' },
  // Planta
  'savia-de-drago': { forma: 'chorro' },
  pinazo: { forma: 'proyectil' },
  monteverde: { forma: 'vertical' },
  laurisilva: { forma: 'vertical' },
  // Aire
  picado: { gesto: 'salto' },
  'hoz-de-viento': { forma: 'proyectil' },
  'caida-del-guirre': { gesto: 'salto' },
  'picado-en-barrena': { gesto: 'salto' },
  // Eléctrico
  chispa: { forma: 'proyectil' },
  'tormenta-seca': { forma: 'vertical' },
  relampago: { forma: 'vertical' },
  'zambullida-electrica': { gesto: 'salto' },
  // Hielo
  carambano: { forma: 'vertical', gesto: 'preparacion' },
  granizada: { forma: 'vertical' },
  alud: { forma: 'vertical', gesto: 'preparacion' },
  'helada-negra': { forma: 'vertical' },
  glaciacion: { forma: 'vertical' },
  // Infernal
  rescoldo: { forma: 'proyectil' },
  colada: { forma: 'chorro' },
  hoguera: { forma: 'vertical' },
  'lluvia-de-lava': { forma: 'vertical' },
  // Mental
  ensueno: { forma: 'proyectil' },
  // Físico, pero se ve mental: se concentra (destello de su tipo) y luego embiste (autor, 2026-12-15).
  palpito: { gesto: 'preparacion' },
  // Oscuridad
  'mal-de-ojo': { forma: 'chorro' },
  eclipse: { forma: 'vertical' },
  // Espectral
  lamento: { forma: 'aura' },
  aparecido: { forma: 'vertical' },
  'mas-alla': { forma: 'vertical' },
  'mano-de-bruma': { forma: 'vertical', gesto: 'preparacion' },
  // Acero
  fragua: { forma: 'chorro' },
  yunque: { forma: 'vertical' },
  // Roca
  cantazo: { forma: 'proyectil' },
  'columna-de-basalto': { forma: 'vertical', gesto: 'preparacion' },
  'caida-de-roque': { forma: 'vertical', gesto: 'preparacion' },
  'bomba-volcanica': { forma: 'vertical' },
  'caja-radiactiva': { forma: 'vertical' },
  // Ancestral
  petroglifo: { forma: 'proyectil' },
  // Tagoror: la regla de Ancestral (aura), una onda dorada (autor, 2026-12-15).
  // Bicho
  'chirrido-de-elitros': { forma: 'aura' },
  'plaga-de-langosta': { forma: 'chorro' },
  'hilo-de-seda': { forma: 'proyectil' },
  // Veneno
  'leche-de-tabaiba': { forma: 'chorro' },
  'cienaga-toxica': { forma: 'vertical' },
  'marea-toxica': { forma: 'chorro' },
  'espina-de-tunera': { forma: 'proyectil' },
  lixiviacion: { forma: 'chorro' },
  // Los especiales nuevos (ATAQUES-ESPECIALES.md); los demás salen bien de la regla.
  'eco-de-brasas': { forma: 'proyectil' }, // una flecha de fuego, no un chorro
  permafrost: { forma: 'vertical' }, // el suelo que se congela bajo el rival
};

export const PRESENTACION_ATAQUES: DatosPresentacion = { formaMagica: FORMA_MAGICA, sonidoTipo: SONIDO_TIPO, retoques: RETOQUES };
