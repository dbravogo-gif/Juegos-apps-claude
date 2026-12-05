// El gimnasio de Aire de Fuerteventura, en Morro Jable (fase 3; 2026-11-13; rehecho el 2026-12-04,
// D5: se resolvía en un minuto y sin decidir nada). Una nave de molino con corrientes de viento en
// el suelo (`W`), que te llevan mientras las pisas, y molinos (`H`) que, al girarlos, cambian hacia
// dónde sopla cada corriente que gobiernan. Va por tiempos:
// - Presentar: la columna de la derecha (x 17) baja y te echa. Sus aspas, B, están en la galería
//   de la izquierda, tras el primer aprendiz: se giran y se ve la columna cambiar.
// - Desarrollar: la columna sube y te deja delante del segundo aprendiz.
// - Giro: arriba, una racha (x 14) te echa de la sala de las aspas A, las del pasillo de la líder.
//   Solo se cruza girando las aspas T… que también cambian la cinta de abajo (y 10): con T girada,
//   al bajar te echa al este, lejos de la líder. Hay que volver a girar T (su segundo molino, junto
//   a A) antes de dejarse caer.
// - Examinar: con T como estaba, la cinta te lanza contra el tercer aprendiz, al pie del pasillo.
// Bajadas de un solo sentido (x 10 y la salida del rincón, 9,11) para no quedarse atrapado.
// Los muros de dentro son bajos (`=`), salvo el del pasillo: los altos tapaban la cinta y la fila de
// arriba de la sala de A, justo lo que hay que leer para no caer en la trampa.
// Comprobado con tests/gimnasio-aire.test.ts: tiene solución, hacen falta las tres aspas, la trampa
// tiene vuelta, nadie se queda atrapado y los aprendices no se esquivan.

import type { Corriente, DefInterior } from '../core/mundo';

const corrientes: Record<string, Corriente> = {};
// El pasillo de la líder: baja; con las aspas A, sube hasta ella.
for (let y = 2; y <= 9; y++) corrientes[`9,${y}`] = { dir: 's', alterna: 'n', aspas: 'aire-a' };
// La bajada, desde la líder y desde la sala de las aspas A: siempre hacia abajo.
for (let y = 2; y <= 9; y++) corrientes[`10,${y}`] = { dir: 's' };
// La racha de arriba: te echa de la sala de A (al este); con las aspas T, te mete en ella.
for (let y = 2; y <= 4; y++) corrientes[`14,${y}`] = { dir: 'e', alterna: 'o', aspas: 'aire-t' };
// La columna de la derecha: baja; con las aspas B, sube.
for (let y = 5; y <= 11; y++) corrientes[`17,${y}`] = { dir: 's', alterna: 'n', aspas: 'aire-b' };
// La cinta de abajo: lleva al pie del pasillo de la líder; con las aspas T, te echa al este.
for (let x = 10; x <= 13; x++) corrientes[`${x},10`] = { dir: 'o', alterna: 'e', aspas: 'aire-t' };
// La salida del rincón de la líder, hacia la nave.
corrientes['9,11'] = { dir: 's' };

/**
 * El color de cada molino (probador, 2026-12-05: los dos T solo se reconocían por un punto en el
 * eje). Sus aspas y su peana van de ese color, y el suelo de las corrientes que gobierna, de ese color
 * en claro: se ve sin probar qué cambia cada uno.
 */
export const MOLINOS: Readonly<Record<string, { color: string; claro: string; molino: string; corrientes: string }>> = {
  'aire-a': { color: '#2F6BC4', claro: '#B7CDEE', molino: 'azul', corrientes: 'azules' },
  'aire-b': { color: '#3C8F4A', claro: '#BCDDBF', molino: 'verde', corrientes: 'verdes' },
  'aire-t': { color: '#C9472E', claro: '#F0C2B4', molino: 'rojo', corrientes: 'rojas' },
};

export const GIMNASIO_AIRE: DefInterior = {
  id: 'gimnasio-aire',
  nombre: 'Gimnasio de Aire',
  mapa: [
    '|||||||||||||||||||',
    '|###H####m#H#H#H##|',
    '|mmmmmmm#WWmmmWmmm|',
    '|mmmmmmm#WWmmmWmmm|',
    '|mmmmmmm#WWmmmWmmm|',
    '|mmmmmmm#WW======W|',
    '|mmmmmmm#WW======W|',
    '|mmmmmmm#WW======W|',
    '|mmmmmmm#WW======W|',
    '|mmmmmmm#WW======W|',
    '|=m====mmmWWWWm==W|',
    '|mmmmmm==W====mmmW|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|mmmmmmmmmmmmmmmmm|',
    '|||||||||d|||||||||',
  ],
  entrada: { x: 9, y: 14 },
  personajes: [
    { id: 'vigilante-aire', x: 10, y: 14, mira: 'o' },
    { id: 'aprendiz-aire-1', x: 2, y: 5, mira: 's', entrenador: { vision: 4, obligatorio: true }, frase: '¿Vienes a por las aspas? Antes tendrás que aguantar el viento de mis criaturas.' },
    { id: 'aprendiz-aire-2', x: 17, y: 2, mira: 's', entrenador: { vision: 2, obligatorio: true }, frase: '¡Has llegado volando! Pues ahora toca aterrizar… contra mis criaturas.' },
    { id: 'aprendiz-aire-3', x: 7, y: 10, mira: 'e', entrenador: { vision: 2, obligatorio: true }, frase: '¡El viento te ha traído derechito a mí! Aquí no se pasa sin combatir.' },
    { id: 'lider-aire', x: 9, y: 1, mira: 's' },
  ],
  corrientes,
  // Las aspas T tienen dos molinos, uno a cada lado de la racha: si no, quien la cruza no podría
  // volver a dejarlas como estaban.
  aspas: { '4,1': 'aire-b', '11,1': 'aire-a', '13,1': 'aire-t', '15,1': 'aire-t' },
};
