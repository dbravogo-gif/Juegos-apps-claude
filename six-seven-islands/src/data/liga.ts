// La Liga (TEIDE-Y-LIGA.md; autor, 2026-12-14: «como en Pokémon: entrada con zona de cura y tienda y, dentro,
// un entrenador por piso con una sala especial para cada uno; cada vez que lo vences, subes de piso»; y después:
// «mínimo 7 peleas y que cada entrenador tenga 2 tipos»). Una torre en la cumbre del Teide con siete guardianes
// de dos tipos, uno por piso, y el campeón en la cima: el volcán (Infernal y Roca), la tormenta (Agua y
// Eléctrico), la laurisilva (Planta y Veneno), las nubes (Aire y Hielo), los antiguos (Espectral y Tierra), el
// terrero (Acero y Lucha) y las estrellas (Mental y Oscuridad).
// Cada guardián espera delante de su escalera, que una reja (`X`) cierra hasta vencerle. No te busca ni
// viene hacia ti: lucha cuando le hablas (visión 0; autor, 2026-12-15). Los vencidos no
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
    '6,0': { sala: 'liga-tormenta', x: 7, y: 7, mira: 'n' },
    '6,8': { sala: 'liga-vestibulo', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardiana-volcan', x: 6, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Te doy la bienvenida a la Liga. Soy la guardiana del volcán: mis criaturas nacieron de la lava y de la roca del Teide. ¡Arde conmigo!' },
  ],
};

/** Piso 2: el guardián de la tormenta, entre pozas de mar y columnas que el rayo ha tiznado. */
export const PISO_TORMENTA: DefInterior = {
  id: 'liga-tormenta',
  nombre: 'Liga · Piso de la tormenta',
  mapa: [
    '|||||||e|||||||',
    '|~~#mmmXmmm#~~|',
    '|~~mmmmmmmmm~~|',
    '|mmmm~mmm~mmmm|',
    '|m~~m~mmm~m~~m|',
    '|m~~mmmmmmm~~m|',
    '|mmmm~mmm~mmmm|',
    '|~~mmmmmmmmm~~|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 7 },
  cierres: { '7,1': { condicion: 'vencido:guardian-tormenta', aviso: reja('al guardián de la tormenta') } },
  enlaces: {
    '7,0': { sala: 'liga-laurisilva', x: 6, y: 7, mira: 'n' },
    '7,8': { sala: 'liga-volcan', x: 6, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-tormenta', x: 7, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Abajo, el mar; encima, la tormenta. Mis criaturas nadan entre relámpagos. ¿Te mojas?' },
  ],
};

/** Piso 3: la guardiana de la laurisilva, el bosque de la niebla, entre troncos con musgo. */
export const PISO_LAURISILVA: DefInterior = {
  id: 'liga-laurisilva',
  nombre: 'Liga · Piso de la laurisilva',
  mapa: [
    '||||||e||||||',
    '|#m#mmXmm#m#|',
    '|mmmmmmmmmmm|',
    '|#mm#mmm#mm#|',
    '|mm#mmmmm#mm|',
    '|#mmm#m#mmm#|',
    '|mm#mmmmm#mm|',
    '|#mmmmmmmmm#|',
    '||||||z||||||',
  ],
  entrada: { x: 6, y: 7 },
  cierres: { '6,1': { condicion: 'vencido:guardiana-laurisilva', aviso: reja('a la guardiana de la laurisilva') } },
  enlaces: {
    '6,0': { sala: 'liga-nubes', x: 7, y: 7, mira: 'n' },
    '6,8': { sala: 'liga-tormenta', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardiana-laurisilva', x: 6, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Esto es la laurisilva, el bosque de la niebla. Huele de maravilla, pero aquí casi todo pica, muerde o envenena.' },
  ],
};

/** Piso 4: el guardián del mar de nubes, en una sala blanca con nubes por columnas. */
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
    '7,8': { sala: 'liga-laurisilva', x: 6, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-nubes', x: 7, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Aquí arriba solo hay viento, hielo y nubes. Mis criaturas vuelan por encima de todas ellas. ¿Y las tuyas?' },
  ],
};

/** Piso 5: la guardiana de los antiguos, entre piedras grabadas con pintaderas. */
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
    '1,6': 'Una piedra grabada con una torre y una escalera.\n«Quien suba los siete pisos renovará el pacto en lo alto».',
    '11,6': 'Una piedra grabada con un elegido de cada pueblo.\nUna de las seis figuras está rayada, como si alguien la hubiera querido borrar.',
  },
  enlaces: {
    '6,0': { sala: 'liga-terrero', x: 7, y: 7, mira: 'n' },
    '6,8': { sala: 'liga-nubes', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardiana-antiguos', x: 6, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Estas piedras cuentan el pacto de los seis pueblos. Mis criaturas son tan viejas como ellas: fantasmas y huesos de piedra.' },
  ],
};

/** Piso 6: el guardián del terrero, el círculo de arena de la lucha canaria, con muros de hierro. */
export const PISO_TERRERO: DefInterior = {
  id: 'liga-terrero',
  nombre: 'Liga · Piso del terrero',
  mapa: [
    '|||||||e|||||||',
    '|#mmmmmXmmmmm#|',
    '|mmmmmmmmmmmmm|',
    '|mm#mmmmmmm#mm|',
    '|mmmmmmmmmmmmm|',
    '|mm#mmmmmmm#mm|',
    '|mmmmmmmmmmmmm|',
    '|#mmmmmmmmmmm#|',
    '|||||||z|||||||',
  ],
  entrada: { x: 7, y: 7 },
  cierres: { '7,1': { condicion: 'vencido:guardian-terrero', aviso: reja('al guardián del terrero') } },
  enlaces: {
    '7,0': { sala: 'liga-estrellas', x: 7, y: 7, mira: 'n' },
    '7,8': { sala: 'liga-antiguos', x: 6, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-terrero', x: 7, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Bienvenido al terrero. Aquí se lucha a la canaria: cara a cara, con nobleza y sin trampas. ¡Agárrate!' },
  ],
};

/** Piso 7: el guardián de las estrellas, en una sala a oscuras con el suelo estrellado. */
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
    '7,8': { sala: 'liga-terrero', x: 7, y: 1, mira: 's' },
  },
  personajes: [
    { id: 'guardian-estrellas', x: 7, y: 3, mira: 's', entrenador: { vision: 0, obligatorio: true }, frase: 'Desde el Teide se ven más estrellas que desde ningún sitio. Mis criaturas leen el futuro en ellas… y el tuyo no es la cima.' },
  ],
};

/** La cima, dorada, con el campeón: tu amigo, que llegó antes. */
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
    { id: 'amigo-liga', x: 7, y: 2, mira: 's', entrenador: { vision: 0, obligatorio: true } },
    { id: 'guardiana-cima', x: 4, y: 1, mira: 's', con: 'liga-vencida' },
  ],
};

/** Las salas de la Liga, de abajo arriba. */
/**
 * Los dos tipos de cada guardián (autor, 2026-12-14: «que cada entrenador tenga 2 tipos»). El primero
 * tiñe su ropa: antes los siete eran el caballero gris de los soldados de Chano (probador, 2026-12-14).
 */
export const TIPOS_GUARDIAN: Readonly<Record<string, readonly [string, string]>> = {
  'guardiana-volcan': ['infernal', 'roca'],
  'guardian-tormenta': ['electrico', 'agua'],
  'guardiana-laurisilva': ['planta', 'veneno'],
  'guardian-nubes': ['aire', 'hielo'],
  'guardiana-antiguos': ['espectral', 'tierra'],
  'guardian-terrero': ['lucha', 'acero'],
  'guardian-estrellas': ['mental', 'oscuridad'],
};

export const SALAS_LIGA: readonly DefInterior[] = [VESTIBULO_LIGA, PISO_VOLCAN, PISO_TORMENTA, PISO_LAURISILVA, PISO_NUBES, PISO_ANTIGUOS, PISO_TERRERO, PISO_ESTRELLAS, CIMA_LIGA];
