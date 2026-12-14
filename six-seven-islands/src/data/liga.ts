// La Liga (TEIDE-Y-LIGA.md; autor, 2026-12-14: «como en Pokémon: entrada con zona de cura y tienda y, dentro,
// un entrenador por piso con una sala especial para cada uno; cada vez que lo vences, subes de piso»). Una torre
// en la cumbre del Teide, de cinco pisos sobre el vestíbulo, cada uno como su franja del modelo de Meshy: la
// lava de la base, el piso de las nubes, la piedra grabada de los antiguos, la noche estrellada y la corona.
// Cada guardián espera delante de su escalera, que una reja (`X`) cierra hasta vencerle. Los vencidos no
// vuelven a luchar y se puede bajar al vestíbulo a curarse (decisión de Claude, más amable que la Liga de
// Pokémon, que no deja salir: TEIDE-Y-LIGA.md, «Decisiones»).
//
// La historia es PROPUESTA (TEIDE-Y-LIGA.md, «La historia»): los textos están en guion-liga.ts.

import type { DefInterior } from '../core/mundo';

const reja = (quien: string): string => `Una reja de hierro forjado cierra la escalera. Solo se abre al vencer ${quien}.`;

export const VESTIBULO_LIGA: DefInterior = {
  id: 'liga-vestibulo',
  nombre: 'Vestíbulo de la Liga',
  mapa: [
    '|||||||e|||||||',
    '|hh#mmmmmmm#hh|',
    '|mmmmmmmmmmmmm|',
    '|cccmmmmmmmccc|',
    '|mmmmmmmmmmmmm|',
    '|#mmmmmmmmmmm#|',
    '|mmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmm|',
    '|##mmmmmmmmm##|',
    '|||||||d|||||||',
  ],
  entrada: { x: 7, y: 8 },
  enlaces: { '7,0': { sala: 'liga-volcan', x: 6, y: 7, mira: 'n' } },
  personajes: [
    { id: 'enfermera-liga', x: 2, y: 2, mira: 's' },
    { id: 'tendero-liga', x: 12, y: 2, mira: 's' },
    { id: 'recepcionista-liga', x: 6, y: 1, mira: 's' },
    // Chano, retenido por la Liga hasta que la ganes (guion-liga.ts).
    { id: 'chano-liga', x: 3, y: 6, mira: 'e', uniforme: 'tuyo', sin: 'liga-vencida' },
  ],
};

/** Piso 1: la guardiana del volcán, entre ríos de lava y columnas de basalto. */
export const PISO_VOLCAN: DefInterior = {
  id: 'liga-volcan',
  nombre: 'Liga · Piso del volcán',
  mapa: [
    '||||||e||||||',
    '|LL#mmXmm#LL|',
    '|LLmmmmmmmLL|',
    '|L#mmmmmmm#L|',
    '|LmmmmmmmmmL|',
    '|LmmmmmmmmmL|',
    '|L#mmmmmmm#L|',
    '|LLmmmmmmmLL|',
    '||||||z||||||',
  ],
  entrada: { x: 6, y: 7 },
  cierres: { '6,1': { condicion: 'vencido:guardiana-volcan', aviso: reja('a la guardiana del volcán') } },
  enlaces: {
    '6,0': { sala: 'liga-nubes', x: 7, y: 7, mira: 'n' },
    '6,8': { sala: 'liga-vestibulo', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardiana-volcan', x: 6, y: 3, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Te doy la bienvenida a la Liga. Soy la guardiana del volcán: mis criaturas nacieron en la lava del Teide. ¡Arde conmigo!' },
  ],
};

/** Piso 2: el guardián del mar de nubes, en una sala blanca con nubes por columnas. */
export const PISO_NUBES: DefInterior = {
  id: 'liga-nubes',
  nombre: 'Liga · Piso de las nubes',
  mapa: [
    '|||||||e|||||||',
    '|##mmmmXmmmm##|',
    '|#mmmmmmmmmmm#|',
    '|mm#mmmmmmm#mm|',
    '|mmmmmmmmmmmmm|',
    '|mm#mmmmmmm#mm|',
    '|mmmmmmmmmmmmm|',
    '|##mmmmmmmmm##|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 7 },
  cierres: { '7,1': { condicion: 'vencido:guardian-nubes', aviso: reja('al guardián de las nubes') } },
  enlaces: {
    '7,0': { sala: 'liga-antiguos', x: 6, y: 7, mira: 'n' },
    '7,8': { sala: 'liga-volcan', x: 6, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-nubes', x: 7, y: 3, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Aquí arriba solo hay viento, hielo y nubes. Mis criaturas vuelan por encima de todas ellas. ¿Y las tuyas?' },
  ],
};

/** Piso 3: la guardiana de los antiguos, entre piedras grabadas con pintaderas. */
export const PISO_ANTIGUOS: DefInterior = {
  id: 'liga-antiguos',
  nombre: 'Liga · Piso de los antiguos',
  mapa: [
    '||||||e||||||',
    '|g#mmmXmmm#g|',
    '|mmmmmmmmmmm|',
    '|m#mmmmmmm#m|',
    '|mmmmmmmmmmm|',
    '|mmmmmmmmmmm|',
    '|g#mmmmmmm#g|',
    '|mmmmmmmmmmm|',
    '||||||z||||||',
  ],
  entrada: { x: 6, y: 7 },
  cierres: { '6,1': { condicion: 'vencido:guardiana-antiguos', aviso: reja('a la guardiana de los antiguos') } },
  letreros: {
    '1,1': 'Una piedra grabada con seis manos alrededor de un círculo.\n«Seis pueblos juraron aquí que ninguno mandaría sobre los otros».',
    '11,1': 'Una piedra grabada con un volcán y, encima, trece círculos.\n«Mientras el Sello se renueve, el fuego dormirá».',
    '1,6': 'Una piedra grabada con una torre y una escalera.\n«Quien suba los cinco pisos renovará el pacto en lo alto».',
    '11,6': 'Una piedra grabada con un elegido de cada pueblo.\nUna de las seis figuras está rayada, como si alguien la hubiera querido borrar.',
  },
  enlaces: {
    '6,0': { sala: 'liga-estrellas', x: 7, y: 7, mira: 'n' },
    '6,8': { sala: 'liga-nubes', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardiana-antiguos', x: 6, y: 3, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Estas piedras cuentan el pacto de los seis pueblos. Mis criaturas son tan viejas como ellas: fantasmas y huesos de piedra.' },
  ],
};

/** Piso 4: el guardián de las estrellas, en una sala a oscuras con el suelo estrellado. */
export const PISO_ESTRELLAS: DefInterior = {
  id: 'liga-estrellas',
  nombre: 'Liga · Piso de las estrellas',
  mapa: [
    '|||||||e|||||||',
    '|mmmmmmXmmmmmm|',
    '|m#mmmmmmmmm#m|',
    '|mmmmmmmmmmmmm|',
    '|mmm#mmmmm#mmm|',
    '|mmmmmmmmmmmmm|',
    '|m#mmmmmmmmm#m|',
    '|mmmmmmmmmmmmm|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 7 },
  cierres: { '7,1': { condicion: 'vencido:guardian-estrellas', aviso: reja('al guardián de las estrellas') } },
  enlaces: {
    '7,0': { sala: 'liga-cima', x: 7, y: 8, mira: 'n' },
    '7,8': { sala: 'liga-antiguos', x: 6, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-estrellas', x: 7, y: 3, mira: 's', entrenador: { vision: 3, obligatorio: true }, frase: 'Desde el Teide se ven más estrellas que desde ningún sitio. Mis criaturas leen el futuro en ellas… y el tuyo no es la cima.' },
  ],
};

/** Piso 5: la cima, dorada, con el campeón: tu amigo, que llegó antes. */
export const CIMA_LIGA: DefInterior = {
  id: 'liga-cima',
  nombre: 'Liga · La cima',
  mapa: [
    '|||||||||||||||',
    '|#mmmmmmmmmmm#|',
    '|mmmmmmmmmmmmm|',
    '|m#mmmmmmmmm#m|',
    '|mmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmm|',
    '|m#mmmmmmmmm#m|',
    '|mmmmmmmmmmmmm|',
    '|#mmmmmmmmmmm#|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 8 },
  enlaces: { '7,9': { sala: 'liga-estrellas', x: 7, y: 1, mira: 's' } },
  personajes: [
    { id: 'amigo-liga', x: 7, y: 2, mira: 's', entrenador: { vision: 4, obligatorio: true } },
    { id: 'guardiana-cima', x: 4, y: 1, mira: 's', con: 'liga-vencida' },
  ],
};

/** Las salas de la Liga, de abajo arriba. */
export const SALAS_LIGA: readonly DefInterior[] = [VESTIBULO_LIGA, PISO_VOLCAN, PISO_NUBES, PISO_ANTIGUOS, PISO_ESTRELLAS, CIMA_LIGA];
