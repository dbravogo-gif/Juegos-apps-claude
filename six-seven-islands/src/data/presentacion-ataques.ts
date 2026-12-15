// La presentación de los ataques (ANIMACIONES-ATAQUE.md, entrega 0): solo lo que no sale de la regla de
// src/core/presentacion.ts. La tabla entera, con las dudas para el autor, está al final de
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
  'peso-muerto': { gesto: 'salto', duda: '¿Cae encima del rival de un salto (así está) o es una embestida?' },
  // Agua
  remojon: { forma: 'proyectil' },
  pleamar: { forma: 'vertical', duda: '¿Una ola que se levanta y cae sobre el rival (así está) o un chorro?' },
  'mar-de-fondo': { forma: 'vertical' },
  // Tierra
  arenazo: { forma: 'proyectil' },
  pisoton: { forma: 'vertical' },
  polvareda: { forma: 'proyectil' },
  terronazo: { forma: 'proyectil' },
  socavon: { forma: 'vertical' },
  // Planta
  'savia-de-drago': { forma: 'chorro' },
  pinazo: { forma: 'proyectil', duda: '¿Lanza una piña (así está) o golpea con ella?' },
  monteverde: { forma: 'vertical', duda: '¿Niebla y hojas que brotan alrededor del rival (así está) o una lluvia de hojas lanzadas?' },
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
  colada: { forma: 'chorro', duda: '¿Un río de lava que corre por el suelo hasta el rival (así está) o una embestida envuelta en lava?' },
  hoguera: { forma: 'vertical' },
  'lluvia-de-lava': { forma: 'vertical' },
  // Mental
  ensueno: { forma: 'proyectil' },
  palpito: { duda: 'Es físico: un golpe guiado por una corazonada. ¿Embestida normal (así está) o algo que se vea mental?' },
  // Oscuridad
  'mal-de-ojo': { forma: 'chorro' },
  eclipse: { forma: 'vertical' },
  // Espectral
  lamento: { forma: 'aura' },
  aparecido: { forma: 'vertical' },
  'mas-alla': { forma: 'vertical', duda: '¿Un portal que se abre bajo el rival (así está) o una onda que sale de quien ataca?' },
  'mano-de-bruma': { forma: 'vertical', gesto: 'preparacion', duda: '¿Una mano de niebla que sale del suelo y agarra (así está) o un zarpazo de cerca?' },
  // Acero
  fragua: { forma: 'chorro' },
  yunque: { forma: 'vertical', duda: '¿Quien ataca salta y cae como un yunque (así está) o le cae un yunque al rival?' },
  // Roca
  cantazo: { forma: 'proyectil' },
  'columna-de-basalto': { forma: 'vertical', gesto: 'preparacion' },
  'caida-de-roque': { forma: 'vertical', gesto: 'preparacion' },
  'bomba-volcanica': { forma: 'vertical' },
  'caja-radiactiva': { forma: 'vertical', duda: 'Exclusivo: ¿una caja que cae junto al rival y suelta un brillo verde (así está)?' },
  // Ancestral
  petroglifo: { forma: 'proyectil' },
  tagoror: { forma: 'vertical', duda: '¿Un círculo de piedras que se levanta alrededor del rival (así está) o una onda dorada?' },
  // Bicho
  'chirrido-de-elitros': { forma: 'aura' },
  'plaga-de-langosta': { forma: 'chorro', duda: 'Es físico: ¿un enjambre que pasa sobre el rival como un chorro (así está) o una embestida rodeada de langostas?' },
  'hilo-de-seda': { forma: 'proyectil' },
  // Veneno
  'leche-de-tabaiba': { forma: 'chorro' },
  'cienaga-toxica': { forma: 'vertical' },
  'marea-toxica': { forma: 'chorro' },
  'espina-de-tunera': { forma: 'proyectil' },
  lixiviacion: { forma: 'chorro', duda: 'Exclusivo, físico y drena: ¿un chorro ácido que disuelve y te devuelve vida (así está)? No sé cómo lo imaginas.' },
};

export const PRESENTACION_ATAQUES: DatosPresentacion = { formaMagica: FORMA_MAGICA, sonidoTipo: SONIDO_TIPO, retoques: RETOQUES };
