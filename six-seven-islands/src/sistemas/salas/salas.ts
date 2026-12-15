// Subsistema «salas»: los interiores en 3D, hechos por código en el estilo de juguete de ARTE.md.
// Cada sala es un diorama pequeño, lejos de la isla, como una casa de muñecas: suelo de tablas,
// pared del fondo y de los lados altas y blancas, y la de delante baja para que la cámara vea
// dentro. Los muebles salen de las letras del mapa (LEYENDA) y las estatuas del museo, de sus
// personajes. Una malla por sala. Lee «partida»; no la cambia.

import { AdditiveBlending, BoxGeometry, BufferGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicNodeMaterial, PlaneGeometry, RingGeometry, SphereGeometry, DoubleSide, type Object3D } from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MODELO_ESTATUA, MODELO_FINAL_INICIAL, MODELO_INICIAL, figuraCriatura } from '../../arte/criaturas3d';
import { attribute, float, uv } from 'three/tsl';
import { materialLava, piezaLava } from '../../arte/lava';
import { CRISTALES_HIELO, HIELO_MESHY, PIEZAS_LAVA } from '../../data/edificios-meshy';
import { piezaHielo } from '../../arte/hielo';
import { aspasDeCorriente, aspasEn, cierreEn, clave, corrienteEn, deClave, palancaEn, type Condicion, type Direccion, type Mundo } from '../../core/mundo';
import { MaterialDiorama } from '../../arte/material';
import { COLORES } from '../../arte/paleta';
import { alturaSuelo } from '../../arte/escala';
import { Montaje, abollar } from '../../arte/montaje';
import { COLOR_CRIATURA } from '../../data/tipos';
import { MOLINOS } from '../../data/gimnasio-aire';
import { idBrote } from '../../core/brotes';
import { tunera } from '../mundo/kit';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Partida } from '../partida/partida';

/** El color de cada pareja de bocas del Teide (cueva-teide.ts). */
const COLOR_BOCA: Readonly<Record<string, string>> = {
  rojo: '#FF4A3D',
  azul: '#3D8BFF',
  verde: '#3DDC6A',
  ambar: '#FFB02E',
  violeta: '#B05CFF',
  blanco: '#F4F4F4',
  cian: '#3DE6E6',
};

/** Lo alto de una compuerta (antes 1,3, y de basalto oscuro: se perdía entre las baldosas). */
const ALTO_COMPUERTA = 1.5;

const SUELO = alturaSuelo(0);
const ALTO_PARED = 2.3;
/** El alto de las estatuas de las formas finales, en el museo. */
export const ALTO_ESTATUA = 1.15;
const ALTO_LADO = 1.9;
const ALTO_DELANTE = 0.35;

const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** Un mueble de una casilla, con la base en el suelo de la sala. */
function mueble(M: Montaje, c: string, x: number, z: number, n: number): void {
  const y = SUELO;
  switch (c) {
    case 'o': // mesa con un jarrón
      M.cajaRedonda(0.8, 0.07, 0.8, x, y + 0.5, z, COLORES.balcon, 0.03);
      for (const [dx, dz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) M.caja(0.07, 0.5, 0.07, x + dx, y, z + dz, COLORES.balcon, 0.85);
      M.pon(new CylinderGeometry(0.07, 0.09, 0.2, 8).translate(x, y + 0.67, z), COLORES.toldoAzul);
      M.pon(abollar(new SphereGeometry(0.09, 6, 4), 0.2, n).translate(x, y + 0.82, z), COLORES.geranio);
      break;
    case 'h': { // estantería con libros de colores
      M.cajaRedonda(0.9, 1.5, 0.4, x, y, z - 0.25, COLORES.balcon, 0.03);
      const libros = [COLORES.toldoAzul, COLORES.geranio, COLORES.verdePalmera, COLORES.fachadaOcre, COLORES.crema];
      for (let fila = 0; fila < 3; fila++) {
        // Los libros asoman 3 cm: con el lomo a ras del mueble, titilaban (autor, 2026-11-10).
        for (let i = 0; i < 5; i++) M.caja(0.13, 0.28, 0.3, x - 0.32 + i * 0.16, y + 0.12 + fila * 0.46, z - 0.17, libros[(i + fila + n) % libros.length]);
      }
      break;
    }
    // 'c', el mostrador, va por tramos en geometriaSala.
    case 'e': {
      // Escalera hacia el piso de arriba, contra la pared del fondo (autor, 2026-11-19: «no parecen
      // escaleras»): peldaños con el canto claro, zancas inclinadas a los lados, barandilla con
      // balaustres y, arriba, el hueco oscuro en la pared por donde se sube.
      const peldanos = 6;
      const sube = 1.32;
      const fondo = 1 / peldanos;
      for (let i = 0; i < peldanos; i++) {
        const alto = (sube / peldanos) * (i + 1);
        const zc = z + 0.5 - fondo * (i + 0.5);
        M.caja(0.78, alto, fondo, x, y, zc, i % 2 ? COLORES.maderaSuelo : COLORES.maderaSueloOscura);
        // El canto del peldaño, claro y un poco volado: es lo que hace que se lea como escalera.
        // 5 mm por encima de la huella: a la misma altura, sus caras titilarían.
        M.caja(0.8, 0.035, 0.05, x, y + alto - 0.03, zc + fondo / 2 - 0.01, COLORES.crema, 0.95);
      }
      const largo = Math.hypot(1, sube);
      const pendiente = Math.atan2(sube, 1);
      for (const s of [-1, 1]) {
        // Zanca: una tabla inclinada que sigue la escalera.
        M.pon(new BoxGeometry(0.06, 0.2, largo).rotateX(pendiente).translate(x + s * 0.42, y + sube / 2 + 0.04, z), COLORES.balcon);
        // Pasamanos paralelo, y balaustres.
        M.pon(new BoxGeometry(0.05, 0.05, largo).rotateX(pendiente).translate(x + s * 0.42, y + sube / 2 + 0.78, z), COLORES.balcon, 0.85);
        for (let i = 0; i < 4; i++) {
          const k = (i + 0.5) / 4;
          M.caja(0.03, 0.7, 0.03, x + s * 0.42, y + sube * k + 0.06, z + 0.5 - k, COLORES.balcon, 0.9);
        }
      }
      // El hueco de arriba, en la pared del fondo, con su marco.
      M.caja(0.86, 0.95, 0.04, x, y + sube + 0.01, z - 0.47, COLORES.canteria);
      M.caja(0.74, 0.84, 0.05, x, y + sube + 0.05, z - 0.46, '#2B221D');
      break;
    }
    case 'z': {
      // El hueco de la escalera en el piso de arriba: por el lado de dentro se baja; en los otros
      // tres, barandilla. Los peldaños se ven bajar hacia la oscuridad.
      M.caja(0.9, 0.012, 0.9, x, y + 0.004, z, '#2B221D');
      for (let i = 0; i < 3; i++) {
        M.caja(0.78, 0.01, 0.12, x, y + 0.019, z - 0.36 + i * 0.2, COLORES.maderaSuelo, 0.85 - i * 0.22);
        M.caja(0.8, 0.012, 0.03, x, y + 0.033, z - 0.31 + i * 0.2, COLORES.crema, 0.8 - i * 0.22);
      }
      for (const s of [-1, 1]) {
        M.caja(0.05, 0.05, 0.96, x + s * 0.46, y + 0.72, z, COLORES.balcon, 0.85);
        for (let i = 0; i < 4; i++) M.caja(0.03, 0.7, 0.03, x + s * 0.46, y, z - 0.36 + i * 0.24, COLORES.balcon, 0.9);
      }
      // La de delante, 1 cm más baja: en las esquinas se cruza con las de los lados.
      M.caja(0.96, 0.05, 0.05, x, y + 0.71, z + 0.46, COLORES.balcon, 0.85);
      for (let i = 0; i < 4; i++) M.caja(0.03, 0.69, 0.03, x - 0.36 + i * 0.24, y, z + 0.46, COLORES.balcon, 0.9);
      break;
    }
    case 'j': { // juguetes delante de la escalera: no dejan subir
      const colores = [COLORES.geranio, COLORES.toldoAzul, COLORES.fachadaAmarilla, COLORES.verdePalmera];
      M.cajaRedonda(0.24, 0.24, 0.24, x - 0.2, y, z + 0.1, colores[n % 4], 0.04);
      M.cajaRedonda(0.2, 0.2, 0.2, x - 0.18, y + 0.24, z + 0.12, colores[(n + 1) % 4], 0.04);
      M.cajaRedonda(0.22, 0.22, 0.22, x + 0.12, y, z - 0.18, colores[(n + 2) % 4], 0.04);
      M.pon(new SphereGeometry(0.15, 12, 8).translate(x + 0.22, y + 0.15, z + 0.22), colores[(n + 3) % 4]);
      // Un osito: cuerpo, cabeza y orejas.
      M.pon(new SphereGeometry(0.13, 10, 8).scale(1, 1.1, 0.9).translate(x + 0.2, y + 0.14, z - 0.05), COLORES.balcon, 1.2);
      M.pon(new SphereGeometry(0.1, 10, 8).translate(x + 0.2, y + 0.36, z - 0.03), COLORES.balcon, 1.25);
      for (const s of [-1, 1]) M.pon(new SphereGeometry(0.04, 6, 4).translate(x + 0.2 + s * 0.07, y + 0.45, z - 0.04), COLORES.balcon, 1.1);
      break;
    }
    case 'n': // cocina: encimera con fogones y la puerta del horno
      M.caja(0.88, 0.8, 0.55, x, y, z - 0.2, COLORES.cal, 0.95);
      M.caja(0.94, 0.05, 0.61, x, y + 0.8, z - 0.2, COLORES.canteria);
      M.caja(0.56, 0.36, 0.02, x, y + 0.18, z + 0.085, COLORES.ojo, 1.3);
      for (const [dx, dz] of [[-0.2, -0.3], [0.2, -0.3], [-0.2, -0.1], [0.2, -0.1]]) M.pon(new CylinderGeometry(0.08, 0.08, 0.02, 12).translate(x + dx, y + 0.86, z + dz), COLORES.ojo, 1.4);
      break;
    case '*': // papelera de rejilla verde, con su borde
      M.pon(new CylinderGeometry(0.17, 0.14, 0.42, 12).translate(x, y + 0.21, z), COLORES.carpinteriaVerde, 0.95);
      M.pon(new CylinderGeometry(0.15, 0.15, 0.02, 12).translate(x, y + 0.01, z), COLORES.carpinteriaVerde, 0.7);
      M.pon(new CylinderGeometry(0.18, 0.18, 0.03, 12).translate(x, y + 0.42, z), COLORES.carpinteriaVerde, 1.2);
      break;
    case '+': // baúl de madera con flejes y la tapa abombada
      M.cajaRedonda(0.78, 0.38, 0.48, x, y, z, COLORES.balcon, 0.03);
      M.pon(new CylinderGeometry(0.24, 0.24, 0.78, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(x, y + 0.38, z), COLORES.balcon, 1.1);
      for (const s of [-0.26, 0.26]) M.caja(0.05, 0.4, 0.5, x + s, y, z, COLORES.ojo, 1.2);
      M.caja(0.1, 0.1, 0.02, x, y + 0.3, z + 0.25, COLORES.fachadaAmarilla, 1.2);
      break;
    case 'q': // sofá con brazos y cojín
      M.cajaRedonda(0.86, 0.3, 0.6, x, y, z - 0.05, COLORES.toldoAzul, 0.06);
      M.cajaRedonda(0.86, 0.45, 0.15, x, y + 0.3, z - 0.29, COLORES.toldoAzul, 0.05, 0.92);
      for (const s of [-1, 1]) M.cajaRedonda(0.12, 0.45, 0.62, x + s * 0.47, y, z - 0.05, COLORES.toldoAzul, 0.05, 0.85);
      M.cajaRedonda(0.3, 0.2, 0.08, x + 0.15, y + 0.34, z - 0.18, COLORES.crema, 0.04);
      break;
    case 'k': // mesa con ordenador
      M.caja(0.85, 0.06, 0.6, x, y + 0.6, z, COLORES.balcon);
      M.caja(0.08, 0.6, 0.5, x - 0.35, y, z, COLORES.balcon, 0.85);
      M.caja(0.08, 0.6, 0.5, x + 0.35, y, z, COLORES.balcon, 0.85);
      M.caja(0.5, 0.36, 0.06, x, y + 0.72, z - 0.15, COLORES.ojo);
      M.caja(0.44, 0.3, 0.02, x, y + 0.75, z - 0.11, COLORES.pantalla);
      M.caja(0.4, 0.03, 0.15, x, y + 0.66, z + 0.1, COLORES.ojo, 1.4);
      break;
    case 'l': // cama
      M.cajaRedonda(0.9, 0.3, 1, x, y, z, COLORES.balcon, 0.04);
      M.cajaRedonda(0.84, 0.14, 0.94, x, y + 0.3, z, COLORES.cal, 0.05);
      M.cajaRedonda(0.86, 0.06, 0.6, x, y + 0.42, z + 0.2, COLORES.toldoAzul, 0.03);
      M.cajaRedonda(0.5, 0.1, 0.22, x, y + 0.44, z - 0.32, COLORES.crema, 0.04);
      break;
    case 'v': // maceta con planta
      M.pon(new CylinderGeometry(0.22, 0.16, 0.36, 9).translate(x, y + 0.18, z), COLORES.terracota);
      M.pon(abollar(new SphereGeometry(0.3, 8, 6), 0.18, n).scale(1, 1.2, 1).translate(x, y + 0.66, z), COLORES.laurel);
      break;
  }
}

/** Alto del pedestal de las estatuas del museo. */
export const PEDESTAL = 0.55;

/**
 * Estatua de una inicial: pedestal de cantería con una placa de su color. Encima va su modelo en
 * piedra (`Salas`); si su inicial aún no tiene modelo, una figura provisional con los adornos de
 * su tipo.
 */
function estatua(M: Montaje, tipo: string, x: number, z: number): void {
  const y = SUELO;
  const color = hex(COLOR_CRIATURA[tipo as keyof typeof COLOR_CRIATURA] ?? 0x888888);
  // La de Meshy trae su pedestal: delante, en el suelo, solo la placa de su color.
  if (MODELO_ESTATUA[tipo]) {
    M.cajaRedonda(0.5, 0.08, 0.16, x, y, z + 0.62, COLORES.canteria, 0.03);
    M.caja(0.42, 0.04, 0.1, x, y + 0.08, z + 0.62, color);
    return;
  }
  M.cajaRedonda(0.84, PEDESTAL, 0.84, x, y, z, COLORES.canteria, 0.06);
  M.caja(0.42, 0.16, 0.04, x, y + 0.2, z + 0.43, color);
  if (MODELO_INICIAL[tipo]) return;
  const base = y + PEDESTAL;
  M.pon(abollar(new SphereGeometry(0.32, 12, 9), 0.06, 3).scale(1, 1.05, 0.9).translate(x, base + 0.32, z), COLORES.piedraEstatua);
  M.pon(abollar(new SphereGeometry(0.24, 12, 9), 0.05, 4).translate(x, base + 0.78, z + 0.04), COLORES.piedraEstatua, 1.04);
  if (tipo === 'planta') {
    for (const s of [-1, 1]) M.pon(new SphereGeometry(0.5, 8, 5).scale(0.16, 0.05, 0.42).rotateX(-1.1).rotateZ(s * 0.5).translate(x + s * 0.1, base + 1.05, z - 0.05), color);
  } else if (tipo === 'agua') {
    M.pon(new SphereGeometry(0.5, 8, 5).scale(0.05, 0.36, 0.3).translate(x, base + 1.0, z - 0.06), color);
    M.pon(new SphereGeometry(0.5, 8, 5).scale(0.06, 0.24, 0.5).rotateX(0.5).translate(x, base + 0.25, z - 0.4), color);
  } else {
    for (const s of [-1, 1]) M.pon(new CylinderGeometry(0, 0.06, 0.3, 6).rotateZ(-s * 0.4).translate(x + s * 0.14, base + 1.05, z), color);
    M.pon(new CylinderGeometry(0, 0.12, 0.42, 7).rotateX(-0.9).translate(x, base + 0.38, z - 0.42), color);
  }
}

/** Un tramo recto de casillas iguales, de la (x0, y0) a la (x1, y1), ambas incluidas. */
interface Tramo {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Las paredes en tramos rectos: primero las filas (de 2 casillas o más) y después las columnas
 * con lo que queda. Una caja por casilla dejaba caras pegadas y zócalos solapados en cada junta,
 * que parpadeaban como líneas al moverse la cámara (autor, 2026-11-10).
 */
export function tramosDePared(sala: Mundo): Tramo[] {
  return tramosDe(sala, '|');
}

/** Tramos de una letra: filas de 2 casillas o más y, con lo que queda, columnas. */
export function tramosDe(sala: Mundo, letra: string): Tramo[] {
  const pared = (x: number, y: number) => sala.casillas.get(clave(x, y))?.c === letra;
  const usadas = new Set<number>();
  const tramos: Tramo[] = [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const k of sala.casillas.keys()) {
    const [x, y] = deClave(k);
    [minX, maxX, minY, maxY] = [Math.min(minX, x), Math.max(maxX, x), Math.min(minY, y), Math.max(maxY, y)];
  }
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!pared(x, y)) continue;
      let x1 = x;
      while (pared(x1 + 1, y)) x1++;
      if (x1 > x) {
        tramos.push({ x0: x, y0: y, x1, y1: y });
        for (let i = x; i <= x1; i++) usadas.add(clave(i, y));
      }
      x = x1;
    }
  }
  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      if (!pared(x, y) || usadas.has(clave(x, y))) continue;
      let y1 = y;
      while (pared(x, y1 + 1) && !usadas.has(clave(x, y1 + 1))) y1++;
      tramos.push({ x0: x, y0: y, x1: x, y1 });
      y = y1;
    }
  }
  return tramos;
}

/**
 * La boca de un túnel de la cueva del Teide, en vez de una escalera de madera: hacia arriba (`e`, en la
 * pared del fondo), peldaños de piedra que suben a un hueco oscuro con su arco de roca; hacia abajo
 * (`z`, en la pared de delante), peldaños que bajan a la oscuridad entre dos rocas.
 */
function tunel(M: Montaje, x: number, z: number, sube: boolean, hielo: boolean): void {
  const piedra = hielo ? '#A9CBDA' : COLORES.basalto;
  const borde = hielo ? '#E3F2F7' : COLORES.basaltoClaro;
  const roca = hielo ? '#C5E0EB' : '#3E4A4A';
  if (sube) {
    for (let i = 0; i < 5; i++) {
      const alto = 0.2 * (i + 1);
      const zc = z + 0.4 - 0.18 * i;
      M.caja(0.8, alto, 0.18, x, SUELO, zc, i % 2 ? piedra : COLORES.lavaNegra);
      M.caja(0.82, 0.03, 0.04, x, SUELO + alto - 0.02, zc + 0.08, borde, 0.95);
    }
    M.caja(0.78, 1.25, 0.06, x, SUELO + 1.0, z - 0.47, '#0E0B0A');
    for (const s of [-1, 1]) M.pon(abollar(new BoxGeometry(0.3, 2.3, 0.5, 2, 4, 2), 0.1, x * 5 + s * 7 + z).translate(x + s * 0.55, SUELO + 1.15, z - 0.25), roca);
    M.pon(abollar(new BoxGeometry(1.4, 0.4, 0.55, 3, 2, 2), 0.1, x + z * 5).translate(x, SUELO + 2.15, z - 0.25), roca);
    return;
  }
  M.caja(0.86, 0.012, 0.96, x, SUELO + 0.004, z, '#0E0B0A');
  for (let i = 0; i < 3; i++) {
    M.caja(0.76, 0.012, 0.16, x, SUELO + 0.018, z - 0.34 + i * 0.24, piedra, 0.85 - i * 0.25);
    M.caja(0.78, 0.014, 0.03, x, SUELO + 0.03, z - 0.28 + i * 0.24, borde, 0.8 - i * 0.25);
  }
  for (const s of [-1, 1]) M.pon(abollar(new SphereGeometry(0.5, 8, 6), 0.18, x * 3 + s * 5 + z).scale(0.34, 0.6, 0.5).translate(x + s * 0.58, SUELO + 0.2, z), roca);
}

/**
 * La Liga (data/liga.ts): cada piso con los colores de su franja en la torre de Meshy. El del volcán no está:
 * con su lava, sale volcánico como el gimnasio de Roca. El vestíbulo y la cima, de mármol claro con rojo y oro;
 * las nubes, blancas y azuladas; los antiguos, de arenisca; las estrellas, de noche, con el suelo estrellado.
 */
const TEMAS_LIGA: Readonly<Record<string, { suelo: [string, string]; pared: string; zocalo: string; remate: string; columna: string }>> = {
  'liga-vestibulo': { suelo: ['#E2D9C6', '#D9CFBB'], pared: '#F1EADB', zocalo: '#8C2F2A', remate: '#C9A24A', columna: '#E8DFCB' },
  // La tormenta: pizarra mojada y remates amarillos, de rayo; la laurisilva: musgo, troncos y tierra; el terrero:
  // arena de lucha canaria entre muros de hierro.
  'liga-tormenta': { suelo: ['#5E6A75', '#56626D'], pared: '#4A5663', zocalo: '#2C3640', remate: '#F2C94C', columna: '#6F7C89' },
  'liga-laurisilva': { suelo: ['#5F7B45', '#587340'], pared: '#4E6A3C', zocalo: '#3A2E22', remate: '#8DB368', columna: '#6B4F35' },
  'liga-terrero': { suelo: ['#D9BD8C', '#D2B583'], pared: '#6E747B', zocalo: '#3E4349', remate: '#B8BEC6', columna: '#8A9098' },
  'liga-nubes': { suelo: ['#EEF3F7', '#E5ECF2'], pared: '#F8FAFC', zocalo: '#9DB7CC', remate: '#FFFFFF', columna: '#FFFFFF' },
  'liga-antiguos': { suelo: ['#CDB18A', '#C5A880'], pared: '#BFA27A', zocalo: '#7A5E40', remate: '#D9C29A', columna: '#B39570' },
  'liga-estrellas': { suelo: ['#1E2A4A', '#1A2543'], pared: '#243158', zocalo: '#141C36', remate: '#C9A24A', columna: '#2E3C6A' },
  'liga-cima': { suelo: ['#EFE6CC', '#E6DCBE'], pared: '#F4EEDC', zocalo: '#C9A24A', remate: '#FFD86B', columna: '#E2C46A' },
};

/** La sala entera, en sus casillas de mundo: suelo, paredes, muebles, alfombra y estatuas. */
export function geometriaSala(sala: Mundo, id: string): BufferGeometry {
  const M = new Montaje();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const k of sala.casillas.keys()) {
    const [x, y] = deClave(k);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const centroX = (minX + maxX) / 2;
  const centroY = (minY + maxY) / 2;
  // Suelo: una losa para toda la sala y, encima, un cuadrado de madera por casilla en dos tonos,
  // sin juntas. Las tablas con rendija dejaban ver el fondo, y con fondo oscuro, rayas negras a
  // través de cada casilla (autor, 2026-11-10).
  // El gimnasio de Roca es una cueva volcánica (gimnasio-roca.ts): basalto en vez de tablas y de
  // cal, y lava que brilla en sus coladas (la pone `Salas`, sin luz, para que se vea encendida).
  // También las cuevas (la de Ajuy), con pozas de agua (`~`) en vez de lava.
  // El gimnasio de Agua (gimnasio-agua.ts): piscinas naturales en una nave encalada, con suelo de
  // basalto claro y pasarelas de madera. Por tener agua salía como una cueva oscura (probador,
  // 2026-12-02).
  // El piso de la tormenta de la Liga (liga.ts) tiene pozas de mar, pero es una sala, no una cueva.
  const piscinas = id === 'gimnasio-agua';
  const tormenta = id === 'liga-tormenta';
  // El claro del pinar de la Caldera (gimnasio-caldera.ts): pinocha en el suelo, paredes de risco,
  // setos y pinos, y cauces de agua con tierra negra donde brotan los puentes (los pone `Salas`).
  const caldera = id === 'gimnasio-caldera';
  // El Teide por dentro (cueva-teide.ts): galerías de basalto, sin cuadros; la gruta de hielo, azulada;
  // y la estación vieja del teleférico, de hormigón gris.
  const teide = id.startsWith('teide-');
  const hielo = id === 'teide-hielo';
  const estacion = id === 'teide-estacion';
  const roca = teide && !estacion;
  const tema = TEMAS_LIGA[id];
  const volcanica = !piscinas && !caldera && !tormenta && [...sala.casillas.values()].some((c) => c.c === 'L' || c.c === '~');
  // La cueva marina (pozas y sin lava): roca vieja y húmeda, sin cuadros ni paredes lisas, que
  // parecían tablas de madera (probador, 2026-11-13).
  const cueva = volcanica && ![...sala.casillas.values()].some((c) => c.c === 'L');
  // El gimnasio Eléctrico (gimnasio-electrico.ts): suelo de chapa en dos tonos, sin madera.
  const electrico = id === 'gimnasio-electrico';
  // El terrero de Agaete (gimnasio-lucha.ts): arena en dos tonos, y gradas de madera.
  const terrero = id === 'gimnasio-lucha' || id === 'liga-terrero';
  // La nave de molino de Morro Jable (gimnasio-aire.ts): sus muros bajos, pretiles encalados.
  const molino = id === 'gimnasio-aire';
  // El tagoror de Chipude (gimnasio-chipude.ts): piedra de toba en el suelo, muros de piedra y
  // paredes de piedra seca entre tramos, con roques sueltos.
  const tagoror = id === 'gimnasio-chipude';
  // Las casas cueva de Gran Canaria: excavadas en la roca y encaladas por dentro, sin ventanas
  // (solo la puerta da a la calle) y con suelo de barro. Antes eran una casa más, con ventanas
  // (probador, 2026-11-23).
  const casaCueva = !volcanica && /(^|-)cueva(-|$)/.test(id);
  const suelo = tema ? tema.suelo : hielo ? ['#C6DCE6', '#BCD3DE'] : estacion ? ['#9A9893', '#928F8A'] : volcanica ? [COLORES.basalto, COLORES.lavaNegra] : piscinas ? ['#9A948D', '#8E8881'] : electrico ? ['#8E98A2', '#7C8690'] : tagoror ? ['#A9A190', '#A09886'] : caldera ? ['#7B6142', '#745B3D'] : terrero ? ['#D9BD8C', '#D2B583'] : casaCueva ? ['#B4704A', '#AA6743'] : [COLORES.maderaSuelo, COLORES.maderaSueloOscura];
  // La arena del terrero y el barro de la cueva, con grano en vez de cuadros: en dos tonos
  // alternos parecían un damero (probador, 2026-11-23).
  const granulado = terrero || casaCueva || caldera || roca;
  M.caja(maxX - minX + 1, 0.1, maxY - minY + 1, centroX, SUELO - 0.1, centroY, volcanica || roca ? COLORES.lavaNegra : COLORES.maderaSueloOscura, 0.8);
  // Paredes por tramos, lisas: un solo color, sin juntas entre casillas.
  for (const t of tramosDePared(sala)) {
    const alto = t.y0 === minY ? ALTO_PARED : t.y1 === maxY ? ALTO_DELANTE : ALTO_LADO;
    const an = t.x1 - t.x0 + 1;
    const fo = t.y1 - t.y0 + 1;
    const cx = (t.x0 + t.x1) / 2;
    const cz = (t.y0 + t.y1) / 2;
    const fila = t.y0 === t.y1;
    if (cueva || casaCueva || roca) {
      // Roca abollada, un bloque por casilla, de altura algo distinta: pared de cueva. En la casa
      // cueva, encalada; en la gruta de hielo del Teide, hielo azulado.
      for (let px = t.x0; px <= t.x1; px++) {
        for (let pz = t.y0; pz <= t.y1; pz++) {
          const v = (px * 5 + pz * 11) % 4;
          const h = alto * (0.85 + v * 0.08);
          const color = casaCueva ? (v % 2 ? COLORES.cal : '#E6DED0') : hielo ? (v % 2 ? '#DCEEF5' : '#B4D3E0') : v % 2 ? COLORES.basalto : '#3E4A4A';
          M.pon(abollar(new BoxGeometry(1.08, h, 1.08, 2, 3, 2), casaCueva ? 0.1 : 0.14, px * 31 + pz).translate(px, SUELO + h / 2, pz), color, 0.9 + v * 0.05);
        }
      }
      continue;
    }
    M.caja(an, alto, fo, cx, SUELO, cz, tema ? tema.pared : volcanica ? COLORES.lavaParda : tagoror ? '#877D6E' : caldera ? '#5E5048' : estacion ? '#8C8A85' : COLORES.cal);
    // El zócalo sobresale solo hacia los lados de la pared; en las columnas se queda 1 cm corto
    // por cada punta para no solaparse con el de la fila en la esquina.
    if (alto > ALTO_DELANTE) M.caja(fila ? an - 0.02 : 1.02, 0.45, fila ? 1.02 : fo - 0.02, cx, SUELO, cz, tema ? tema.zocalo : volcanica ? COLORES.escoriaHonda : piscinas ? '#1F6FA6' : tagoror ? '#6B6256' : caldera ? '#4A3F38' : estacion ? '#5F5E5A' : COLORES.zocaloOcre);
    // El remate, 1 cm más alto que la pared: con la cara de arriba a la misma altura, las dos
    // se peleaban por cada píxel.
    if (t.y0 === minY && fila) M.caja(an + 0.02, 0.13, 1.02, cx, SUELO + alto - 0.12, cz, tema ? tema.remate : volcanica ? COLORES.basalto : estacion ? '#6E6C68' : COLORES.balcon);
  }
  // Mostradores: cada tramo seguido, de una pieza, por lo mismo que las paredes.
  for (const t of tramosDe(sala, 'c')) {
    const an = t.x1 - t.x0 + 1;
    const cx = (t.x0 + t.x1) / 2;
    M.caja(an, 0.8, 0.6, cx, SUELO, t.y0, COLORES.balcon);
    M.caja(an + 0.02, 0.06, 0.66, cx, SUELO + 0.8, t.y0, COLORES.crema);
  }
  for (const [k, cm] of sala.casillas) {
    const [x, y] = deClave(k);
    const n = (x * 7 + y * 13) % 5;
    /** Si las cuatro vecinas son de ese tipo (el centro de un bloque). */
    const rodeado = (c: string) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => sala.casillas.get(clave(x + dx, y + dy))?.c === c);
    // 2 mm por encima de la losa: con la misma altura, las dos caras se pelearían por el píxel.
    // En la lava no hay suelo: brilla la colada (la pone `Salas`) con costras negras flotando.
    if (cm.c === 'L') {
      for (const [dx, dz, s] of [[-0.22, -0.18, 0.34], [0.24, 0.2, 0.26]]) M.pon(abollar(new SphereGeometry(0.5, 7, 4), 0.25, n + dx * 10).scale(s, 0.04, s * 0.8).translate(x + dx, SUELO + 0.012, y + dz), COLORES.lavaNegra);
      continue;
    }
    // Las pozas de la cueva: el agua la pone `Salas`, sin luz; aquí, solo alguna piedra.
    if (cm.c === '~') {
      if (n % 3 === 0) M.pon(abollar(new SphereGeometry(0.5, 7, 4), 0.25, n).scale(0.2, 0.08, 0.16).translate(x + 0.2, SUELO - 0.02, y - 0.15), COLORES.basalto);
      continue;
    }
    // Bajo las compuertas y en los puentes, basalto más claro sobre la colada.
    // En la cueva, arena húmeda y oscura de un solo tono, con alguna piedra: nada de cuadros.
    // Las pasarelas del gimnasio de Agua, de tablas sobre el agua: abiertas, se distinguen del suelo.
    // La tierra negra del cauce de la Caldera: ni suelo ni losa; el agua, el montículo y el puente los pone `Salas`.
    if (caldera && cm.c === 'X') continue;
    if (piscinas && cm.c === 'X') {
      M.pon(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, SUELO + 0.002, y), '#2E7F9A');
      for (let i = 0; i < 4; i++) M.caja(0.94, 0.07, 0.2, x, SUELO + 0.02, y - 0.36 + i * 0.24, COLORES.maderaTostada, 0.92 + (i % 2) * 0.08);
      continue;
    }
    const colorSuelo = cueva ? '#3B3836' : cm.c === 'X' || cm.c === 'u' ? COLORES.basaltoClaro : granulado ? suelo[0]! : (x + y) % 2 ? suelo[0] : suelo[1];
    // El grano: un tono solo, con una variación mínima y sin patrón (con el de `n` se leía damero).
    const grano = (((x * 73856093) ^ (y * 19349663)) >>> 0) % 4;
    M.pon(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, SUELO + 0.002, y), colorSuelo, cueva ? 0.9 + (n % 3) * 0.06 : granulado ? 0.975 + grano * 0.01 : 0.96 + (n % 3) * 0.03);
    if ((cueva || roca) && n === 2) M.pon(abollar(new SphereGeometry(0.5, 7, 4), 0.25, n + x).scale(0.18, 0.07, 0.14).translate(x - 0.25, SUELO, y + 0.2), hielo ? '#9FC2D2' : COLORES.basalto);
    if (roca && !cueva && !hielo && cm.c === 'm' && grano === 3) M.caja(0.17, 0.008, 0.12, x + 0.18, SUELO + 0.002, y - 0.2, '#7A3420', 0.9);
    // El malpaís del Teide por dentro (donde salen criaturas): picón rojizo con piedras; en la gruta
    // de hielo, escarcha. Antes era suelo sin más y no se veía dónde había encuentros.
    if (teide && cm.c === ';') {
      M.caja(0.98, 0.012, 0.98, x, SUELO + 0.002, y, hielo ? '#A8D2E6' : '#6B3A2C', 0.94 + (grano % 2) * 0.06);
      for (const [dx, dz, t] of [[-0.25, -0.2, 0.16], [0.22, 0.18, 0.12], [0.2, -0.28, 0.09]] as const) {
        if ((grano + t * 100) % 3 < 2) M.pon(abollar(new SphereGeometry(0.5, 6, 4), 0.3, x * 3 + y + t * 50).scale(t, t * 0.6, t * 0.9).translate(x + dx, SUELO + 0.01, y + dz), hielo ? '#EAF6FB' : COLORES.lavaNegra);
      }
    }
    if (id === 'liga-estrellas' && cm.c === 'm' && grano !== 1) {
      // El suelo estrellado: una estrella de cuatro puntas, de oro pálido, en casi todas las losas.
      const ex = x + ((grano * 37) % 7) / 10 - 0.3;
      const ez = y + ((grano * 53 + x) % 7) / 10 - 0.3;
      const t = 0.09 + grano * 0.025;
      M.caja(t * 2, 0.006, t * 0.4, ex, SUELO + 0.004, ez, '#FFE9A8');
      M.caja(t * 0.4, 0.006, t * 2, ex, SUELO + 0.004, ez, '#FFE9A8');
    }
    if (id === 'liga-laurisilva' && cm.c === 'm' && grano === 2) {
      // Helechos bajos por el suelo, para no tapar a nadie.
      for (const r of [0, 2.1, 4.2]) M.pon(new ConeGeometry(0.05, 0.42, 4).rotateZ(0.9).rotateY(r).translate(x + 0.2, SUELO + 0.09, y - 0.15), '#3F6B35');
    }
    if (id === 'liga-nubes' && cm.c === 'm' && grano === 0) {
      // Jirones de nube por el suelo, bajos para no tapar a nadie.
      M.pon(abollar(new SphereGeometry(0.5, 8, 5), 0.2, x * 7 + y).scale(0.5, 0.1, 0.38).translate(x + 0.15, SUELO + 0.02, y - 0.12), '#FFFFFF', 0.98);
    }
    if (cm.c === '#' && tema) {
      // Una columna con su basa y su capitel; en el piso de las nubes, envuelta en nube al pie.
      M.pon(new CylinderGeometry(0.26, 0.28, 1.9, 12).translate(x, SUELO + 1.1, y), tema.columna);
      M.caja(0.66, 0.16, 0.66, x, SUELO, y, tema.remate);
      M.caja(0.62, 0.14, 0.62, x, SUELO + 2.05, y, tema.remate);
      if (id === 'liga-nubes') {
        for (const [dx, dz, t] of [[-0.2, 0.15, 0.45], [0.22, -0.1, 0.4], [0.05, 0.25, 0.35]] as const) M.pon(abollar(new SphereGeometry(0.5, 8, 6), 0.18, x * 3 + dx * 10 + y).scale(t, t * 0.6, t).translate(x + dx, SUELO + 0.12, y + dz), '#FFFFFF');
      }
      if (id === 'liga-antiguos') M.pon(new CircleGeometry(0.13, 3).rotateZ(Math.PI / 2).translate(x, SUELO + 1.3, y + 0.285), '#7A5E40');
      // La tormenta: un rayo amarillo que baja por la columna, de dos trozos.
      if (tormenta) for (const [dy, dx] of [[1.5, 0.04], [1.05, -0.04]] as const) M.caja(0.08, 0.5, 0.02, x + dx, SUELO + dy, y + 0.285, '#F2C94C');
      // La laurisilva: el tronco con musgo al pie y una copa de laurel arriba, por encima de las cabezas.
      if (id === 'liga-laurisilva') {
        M.pon(abollar(new SphereGeometry(0.5, 8, 5), 0.15, x * 5 + y).scale(0.42, 0.14, 0.42).translate(x, SUELO + 0.05, y), '#6E9A4A');
        M.pon(abollar(new SphereGeometry(0.5, 9, 6), 0.2, x * 3 + y * 7).scale(1.05, 0.6, 1.05).translate(x, SUELO + 2.35, y), n % 2 ? '#3F6B35' : '#4A7A3C');
      }
      // El terrero: remaches en la columna de hierro.
      if (terrero) for (const dy of [0.5, 1.0, 1.5]) M.caja(0.07, 0.07, 0.03, x, SUELO + dy, y + 0.29, '#4A4F55');
    } else if (cm.c === '#' && hielo) {
      // Los cristales de Meshy (Salas.init) sobre una mancha de escarcha.
      M.pon(abollar(new SphereGeometry(0.5, 8, 5), 0.2, x * 7 + y).scale(0.95, 0.05, 0.9).translate(x, SUELO + 0.01, y), '#E8F6FB');
    } else if (cm.c === '#' && estacion) {
      // Un pilar de hormigón con su base.
      M.caja(0.5, 2.1, 0.5, x, SUELO, y, '#9A9893');
      M.caja(0.6, 0.2, 0.6, x, SUELO, y, '#6E6C68');
    } else if (cm.c === 'g' && (teide || id === 'liga-antiguos')) {
      // La roca grabada con una pintadera: un menhir de basalto; el grabado, encendido, lo pone `Salas`.
      M.pon(abollar(new BoxGeometry(0.72, 1.15, 0.5, 2, 3, 2), 0.07, x * 11 + y).translate(x, SUELO + 0.575, y), '#4A4440');
      M.pon(abollar(new BoxGeometry(0.8, 0.16, 0.58, 2, 1, 2), 0.05, x + y * 11).translate(x, SUELO + 0.08, y), COLORES.basalto);
    } else if ((cm.c === 'e' || cm.c === 'z') && teide) {
      tunel(M, x, y, cm.c === 'e', hielo);
    } else if (cm.c === '#' && volcanica) {
      // Columna de basalto hexagonal, de altura variable, como las de los acantilados.
      const alto = 1.2 + ((x * 5 + y * 3) % 4) * 0.25;
      M.pon(new CylinderGeometry(0.4, 0.44, alto, 6).translate(x, SUELO + alto / 2, y), COLORES.basalto, 0.95 + (n % 3) * 0.04);
      M.pon(new CylinderGeometry(0.4, 0.4, 0.04, 6).translate(x, SUELO + alto + 0.02, y), COLORES.basaltoClaro);
    } else if (cm.c === '#' && caldera) {
      // Un pino canario: tronco pardo y dos copas, de altura algo distinta.
      const alto = 1.5 + (n % 3) * 0.25;
      M.pon(new CylinderGeometry(0.09, 0.13, alto * 0.55, 7).translate(x, SUELO + alto * 0.27, y), '#6B4A2E');
      M.pon(abollar(new ConeGeometry(0.5, alto * 0.55, 8), 0.06, x + y * 3).translate(x, SUELO + alto * 0.62, y), '#3E6B33', 0.94 + (n % 3) * 0.04);
      M.pon(abollar(new ConeGeometry(0.36, alto * 0.4, 8), 0.05, x * 3 + y).translate(x, SUELO + alto * 0.92, y), '#4C7D3C');
    } else if (cm.c === '#' && tagoror) {
      // Un roque de piedra, abollado, como los de La Fortaleza.
      const alto = 0.9 + (n % 3) * 0.2;
      M.pon(abollar(new SphereGeometry(0.5, 9, 7), 0.18, x * 13 + y).scale(0.9, alto, 0.85).translate(x, SUELO + alto * 0.42, y), '#6F675B', 0.94 + (n % 3) * 0.04);
    } else if (cm.c === '#') {
      // Fuera de las cuevas (el gimnasio de Aire), un tabique blanco y bajo, con su zócalo: no tapa
      // la sala ni parece una cueva.
      M.caja(1, 0.85, 1, x, SUELO, y, COLORES.cal);
      M.caja(1.02, 0.18, 1.02, x, SUELO, y, COLORES.zocaloOcre);
    } else if (cm.c === 'p') {
      // El pedestal de la palanca (la palanca la mueve `Salas`).
      M.cajaRedonda(0.5, 0.55, 0.42, x, SUELO, y, COLORES.basalto, 0.05);
      M.caja(0.12, 0.02, 0.3, x, SUELO + 0.55, y, COLORES.lavaNegra);
    } else if (cm.c === 'W') {
      // Corriente de viento (gimnasio de Aire): el suelo, azul claro; la flecha la mueve `Salas`. Si
      // la gobierna un molino, del color de ese molino, en claro (probador, 2026-12-05).
      const de = MOLINOS[aspasDeCorriente(sala, k) ?? ''];
      M.caja(0.92, 0.008, 0.92, x, SUELO + 0.002, y, de?.claro ?? '#CDE9F5');
    } else if (cm.c === 'H') {
      // Molino: peana (del color del molino) y poste; las aspas, que giran, las pone `Salas`.
      M.cajaRedonda(0.56, 0.28, 0.56, x, SUELO, y, MOLINOS[aspasEn(sala, k) ?? '']?.color ?? COLORES.balcon, 0.05);
      M.pon(new CylinderGeometry(0.06, 0.09, 1.25, 8).translate(x, SUELO + 0.28 + 0.62, y), COLORES.cal);
    } else if (cm.c === '=') {
      // Muro bajo de chapa, con una franja amarilla arriba (el laberinto del gimnasio Eléctrico):
      // deja ver por encima, con la cámara quieta, lo que hay detrás.
      if (caldera) {
        // Seto del pinar: matorral verde y abollado, más alto que la rodilla.
        M.pon(abollar(new BoxGeometry(1.02, 0.8, 0.92, 3, 2, 2), 0.12, x * 11 + y * 7).translate(x, SUELO + 0.4, y), n % 2 ? '#3F6B35' : '#4A7A3C', 0.94 + (n % 3) * 0.04);
      } else if (tagoror) {
        // Pared de piedra seca: piedras abolladas de dos tonos, sin argamasa.
        M.pon(abollar(new BoxGeometry(1.04, 0.62, 0.9, 3, 2, 2), 0.09, x * 17 + y * 5).translate(x, SUELO + 0.31, y), n % 2 ? '#7D7466' : '#8A8173', 0.94 + (n % 3) * 0.04);
      } else if (terrero) {
        // La grada del terrero: un banco de madera, más bajo.
        M.caja(1, 0.42, 1, x, SUELO, y, COLORES.maderaTostada, 0.94 + (n % 3) * 0.04);
        M.caja(1, 0.05, 1, x, SUELO + 0.42, y, COLORES.balcon);
      } else if (molino && rodeado('=')) {
        // Por dentro de un bloque de pretiles, un arriate: picón y tuneras, más bajo. El bloque
        // central era una losa lisa (probador, 2026-12-05).
        M.caja(1, 0.3, 1, x, SUELO, y, '#8A6248', 0.92 + (n % 3) * 0.05);
        if ((x * 3 + y * 5) % 3 !== 1) {
          const g = tunera(x * 7 + y).scale(1.05, 1.05, 1.05).translate(x + ((n % 3) - 1) * 0.15, SUELO + 0.3, y + ((x % 2) - 0.5) * 0.2);
          M.ponTal(g);
        }
      } else if (molino) {
        // Pretil encalado, más bajo que la chapa: deja leer las flechas de detrás.
        M.caja(1, 0.45, 1, x, SUELO, y, COLORES.cal, 0.94 + (n % 3) * 0.04);
        M.caja(1, 0.04, 1, x, SUELO + 0.45, y, '#E2D8C6');
      } else {
        M.caja(1, 0.6, 1, x, SUELO, y, '#59606A', 0.94 + (n % 3) * 0.04);
        M.caja(1, 0.05, 1, x, SUELO + 0.6, y, '#E8B90E');
      }
    } else if (cm.c === 'X') {
      // La compuerta la pone `Salas`, que la hunde al abrirse.
    } else if (cm.c === '|') {
      if (y === minY && !volcanica && !casaCueva && !caldera && !teide && id !== 'liga-estrellas' && id !== 'liga-laurisilva' && id !== 'liga-terrero') {
        // Ventanas en la pared del fondo, una de cada tres casillas (en la roca, ninguna).
        if ((x - minX) % 3 === 2 && x < maxX) {
          M.caja(0.62, 0.72, 0.06, x, SUELO + 0.95, y + 0.5, COLORES.canteria);
          M.caja(0.5, 0.6, 0.08, x, SUELO + 1.01, y + 0.5, COLORES.cristal);
          M.caja(0.035, 0.58, 0.1, x, SUELO + 1.02, y + 0.5, COLORES.carpinteriaVerde);
        }
      }
    } else if (cm.c === 'd') {
      M.caja(0.8, 0.02, 0.7, x, SUELO, y, COLORES.alfombra);
      for (const s of [-1, 1]) M.caja(0.14, 0.9, 0.3, x + s * 0.55, SUELO, y + 0.2, COLORES.balcon);
    } else {
      mueble(M, cm.c, x, y, n);
    }
  }
  // La alfombra roja de la Liga, con ribete de oro: en el vestíbulo, de la puerta a la escalera; en la cima,
  // de la escalera al campeón.
  if (id === 'liga-vestibulo' || id === 'liga-cima') {
    const largo = maxY - minY - 1;
    M.caja(1.1, 0.012, largo, centroX, SUELO + 0.003, centroY, '#8C2F2A');
    for (const s of [-1, 1]) M.caja(0.06, 0.014, largo, centroX + s * 0.55, SUELO + 0.004, centroY, '#C9A24A');
  }
  // Alfombra del museo, de la puerta a las estatuas, y un volcán en el suelo del gimnasio de Roca.
  if (id === 'museo') {
    // La alfombra, de la puerta a las estatuas, alineada con la puerta.
    const puerta = [...sala.casillas].find(([, c]) => c.c === 'd');
    const px = puerta ? deClave(puerta[0])[0] : centroX;
    const largo = maxY - (minY + 3);
    M.caja(0.8, 0.015, largo, px, SUELO, minY + 3 + (largo - 1) / 2, COLORES.alfombra, 0.95);
  }
  if (id === 'gimnasio' && volcanica) {
    // Un volcán en relieve en la pared del fondo, detrás de la líder, con su cráter encendido, y
    // una alfombra de picón rojizo de la última compuerta a la líder.
    M.pon(new ConeGeometry(2.2, 2.6, 9).translate(centroX, SUELO + 1.3, minY + 0.55), COLORES.lavaRojiza);
    M.pon(new ConeGeometry(1.2, 1.4, 9).translate(centroX, SUELO + 1.95, minY + 0.62), COLORES.lavaParda);
    M.pon(new CylinderGeometry(0.34, 0.3, 0.1, 9).translate(centroX, SUELO + 2.62, minY + 0.66), COLORES.lava, 1.2);
    M.caja(1, 0.012, 2, centroX, SUELO, minY + 2.5, COLORES.escoria, 0.95);
  } else if (electrico) {
    // El sitio del líder, vacío: un disco amarillo con un rayo oscuro, en la sala de arriba. El
    // rayo, de dos trozos desplazados (con tres palos rectos se leía como una «I»; probador).
    const cy = minY + 2;
    M.pon(new CylinderGeometry(1.15, 1.15, 0.02, 28).translate(centroX, SUELO + 0.01, cy), '#3A3F46');
    M.pon(new CylinderGeometry(1.0, 1.0, 0.025, 28).translate(centroX, SUELO + 0.015, cy), '#E8B90E');
    for (const trozo of [
      [[0.05, -0.75], [0.4, -0.75], [0.1, 0.05], [-0.22, 0.05]],
      [[-0.02, -0.12], [0.3, -0.12], [-0.2, 0.8], [-0.3, 0.8]],
    ] as const) {
      const g = new BufferGeometry();
      const [a, b, c, d] = trozo.map(([px, pz]) => [centroX + px, SUELO + 0.03, cy + pz]);
      // Las dos caras, para no depender del orden de los vértices.
      g.setAttribute('position', new Float32BufferAttribute([...a!, ...b!, ...c!, ...a!, ...c!, ...d!, ...a!, ...c!, ...b!, ...a!, ...d!, ...c!], 3));
      g.computeVertexNormals();
      M.pon(g, '#2B2F35');
    }
  } else if (piscinas) {
    // Lo que dice «regata»: en cada orilla de salida, un barquillo varado con su vela, y en la de
    // llegada, una boya roja junto a la roca del aprendiz.
    for (const y of [maxY - 2, minY + 11, minY + 6]) {
      const x = centroX - 3;
      M.pon(new CylinderGeometry(0.16, 0.22, 0.9, 8).rotateZ(Math.PI / 2).scale(1, 0.5, 1).translate(x, SUELO + 0.1, y), '#F3EBDD');
      M.caja(0.04, 0.8, 0.04, x, SUELO + 0.12, y, COLORES.maderaTostada);
      M.pon(new ConeGeometry(0.28, 0.6, 3).rotateY(Math.PI / 6).translate(x + 0.12, SUELO + 0.55, y), '#E24B3B');
    }
    for (const y of [minY + 12, minY + 7, minY + 2]) {
      M.pon(new SphereGeometry(0.18, 10, 6).translate(centroX + 2, SUELO + 0.18, y), '#E24B3B');
      M.caja(0.36, 0.06, 0.36, centroX + 2, SUELO + 0.17, y, '#F3EBDD');
    }
  } else if (terrero) {
    // El círculo del terrero, marcado en la arena.
    const cy = minY + 4.5;
    M.pon(new CylinderGeometry(3.2, 3.2, 0.012, 40).translate(centroX, SUELO + 0.006, cy), '#B58F5C');
    M.pon(new CylinderGeometry(3.0, 3.0, 0.016, 40).translate(centroX, SUELO + 0.008, cy), '#DCC291');
  } else if (id === 'gimnasio') {
    const cy = (minY + maxY) / 2;
    M.pon(new CylinderGeometry(1.1, 1.1, 0.02, 24).translate(centroX, SUELO + 0.01, cy), COLORES.rocaGimnasio);
    M.pon(new CylinderGeometry(0.4, 0.4, 0.025, 18).translate(centroX, SUELO + 0.015, cy), COLORES.lava);
  }
  for (const [k, { personaje }] of sala.ocupadas) {
    if (!personaje.id.startsWith('estatua-')) continue;
    const [x, y] = deClave(k);
    estatua(M, personaje.id.slice(8), x, y);
  }
  return M.fusionar();
}

export class Salas implements Subsistema {
  static readonly id = 'salas';
  static readonly deps: readonly string[] = ['render', 'partida'];

  private mallas: Mesh[] = [];
  private estatuas: Object3D[] = [];
  private material!: MaterialDiorama;
  private partida!: Partida;
  /** Las compuertas de basalto: bajan cuando se cumple su condición. */
  private compuertas: { malla: Object3D; condicion: Condicion; abierta: number }[] = [];
  /** Las palancas: su mango baja cuando se usan. */
  private palancas: { mango: Group; condicion: Condicion; bajada: number }[] = [];
  /** Las flechas de las corrientes de viento: giran si cambia hacia dónde soplan. */
  private flechas: { malla: Mesh; sala: Mundo; k: number; x: number; y: number }[] = [];
  /** Las aspas de los molinos: giran siempre; su eje se enciende cuando están giradas. */
  private molinos: { aspas: Group; eje: Mesh; condicion: Condicion }[] = [];
  /** Los brotes de la Caldera: el tallo crece mientras se anda y, a los tres pasos, sale el puente. */
  private brotes: { id: string; tallo: Group; puente: Group; visto: number }[] = [];
  private materialesBrote: Record<'tierra' | 'tallo' | 'hoja' | 'raiz', MaterialDiorama> | null = null;
  /** Las bocas del Teide: un aro de su color que late; apagado (gris) hasta que se cumple su `con`. */
  private bocas: { aro: Mesh; centro: Mesh; con?: Condicion; color: MeshBasicNodeMaterial; fase: number }[] = [];
  private bocaApagada: MeshBasicNodeMaterial | null = null;
  private reloj = 0;
  private geometrias: BufferGeometry[] = [];
  private materialesExtra: { dispose(): void }[] = [];
  private readonly grupos = new Map<string, Group>();

  async init(ctx: Ctx): Promise<void> {
    const partida = ctx.get<Partida>('partida');
    this.partida = partida;
    this.material = new MaterialDiorama({ bordes: [-0.1, 0.4], especular: 0.06, rebote: 0.12 }, attribute('color', 'vec3'));
    const piedra = new MaterialDiorama({ color: COLORES.basalto, bordes: [-0.1, 0.4], especular: 0.05, rebote: 0.12 });
    // La lava de Meshy, que corre y late (arte/lava.ts).
    const lava = materialLava();
    const agua = new MeshBasicNodeMaterial({ color: '#2E7F9A' });
    const viento = new MeshBasicNodeMaterial({ color: '#5BB8DE' });
    const piedraCompuerta = new MaterialDiorama({ color: COLORES.canteria, bordes: [-0.1, 0.4], especular: 0.05, rebote: 0.12 });
    // En el gimnasio de Agua, la pasarela cerrada es una barrera de madera con un aspa azul.
    const maderaCompuerta = new MaterialDiorama({ color: COLORES.maderaTostada, bordes: [-0.1, 0.4], especular: 0.05, rebote: 0.12 });
    const aspaAgua = new MeshBasicNodeMaterial({ color: '#1F6FA6' });
    // En el de Chipude, un portillo de madera con el aspa morada de Mental.
    const aspaMental = new MeshBasicNodeMaterial({ color: '#7E5BC7' });
    // El grabado de las pintaderas del Teide, dorado y sin luz: brilla en la cueva.
    const oro = new MeshBasicNodeMaterial({ color: '#FFC94A' });
    // La reja de cada piso de la Liga: hierro forjado con puntas doradas.
    const hierro = new MaterialDiorama({ color: '#2F343B', bordes: [-0.1, 0.4], especular: 0.35, dureza: 24, rebote: 0.1 });
    const oroReja = new MaterialDiorama({ color: '#D9A93A', bordes: [-0.1, 0.4], especular: 0.5, dureza: 32, rebote: 0.12 });
    this.materialesExtra.push(piedra, lava, agua, viento, piedraCompuerta, maderaCompuerta, aspaAgua, aspaMental, oro, hierro, oroReja);
    // Las aspas de cada molino, de su color (probador, 2026-12-05).
    const lona = new Map<string, MaterialDiorama>();
    const lonaDe = (id: string): MaterialDiorama | null => {
      const m = MOLINOS[id];
      if (!m) return null;
      if (!lona.has(id)) {
        const mat = new MaterialDiorama({ color: m.color, bordes: [-0.1, 0.4], especular: 0.05, rebote: 0.12 });
        lona.set(id, mat);
        this.materialesExtra.push(mat);
      }
      return lona.get(id)!;
    };
    this.lavaMaterial = lava;
    this.piedraMaterial = piedra;
    const cargas: Promise<void>[] = [];
    for (const [id, sala] of partida.interiores) {
      // Cada sala, en su grupo: solo se ve la sala en la que se está. Las salas están en fila a 24
      // casillas, y desde una se veía la de al lado por encima de los muros (probador, 2026-12-02).
      const grupo = new Group();
      grupo.visible = false;
      ctx.escena.add(grupo);
      this.grupos.set(id, grupo);
      const malla = new Mesh(geometriaSala(sala, id), this.material);
      malla.castShadow = true;
      malla.receiveShadow = true;
      grupo.add(malla);
      this.mallas.push(malla);
      // La lava de las coladas, sin luz: brilla aunque la sala esté en sombra.
      const charcos = [...sala.casillas].filter(([, c]) => c.c === 'L').map(([k]) => {
        const [x, y] = deClave(k);
        return new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, SUELO + 0.004, y);
      });
      if (charcos.length) {
        const g = mergeGeometries(charcos);
        for (const c of charcos) c.dispose();
        const m = new Mesh(g, lava);
        grupo.add(m);
        this.mallas.push(m);
      }
      // Las pozas de agua de las cuevas, igual: sin luz, sobre la losa (en el hueco del suelo).
      const pozas = [...sala.casillas].filter(([, c]) => c.c === '~' || (id === 'gimnasio-caldera' && c.c === 'X')).map(([k]) => {
        const [x, y] = deClave(k);
        return new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(x, SUELO + 0.003, y);
      });
      if (pozas.length) {
        const g = mergeGeometries(pozas);
        for (const c of pozas) c.dispose();
        const m = new Mesh(g, agua);
        grupo.add(m);
        this.mallas.push(m);
      }
      this.montarBocas(sala, grupo);
      if (id === 'teide-glifos') this.montarHuecoDeLuz(sala, id, grupo);
      for (const [k, c] of sala.casillas) {
        const [x, y] = deClave(k);
        if (c.c === 'g' && (id.startsWith('teide-') || id === 'liga-antiguos')) {
          // La pintadera grabada en el menhir, encendida: un aro y tres triángulos, como un sello.
          const sello = new Group();
          const aro = new RingGeometry(0.16, 0.22, 20);
          sello.add(new Mesh(aro, oro));
          this.geometrias.push(aro);
          for (let i = 0; i < 3; i++) {
            const t = new CircleGeometry(0.09, 3).rotateZ(Math.PI / 2 + (i * 2 * Math.PI) / 3).translate(Math.cos((i * 2 * Math.PI) / 3 + Math.PI / 2) * 0.07, Math.sin((i * 2 * Math.PI) / 3 + Math.PI / 2) * 0.07, 0);
            sello.add(new Mesh(t, oro));
            this.geometrias.push(t);
          }
          sello.position.set(x, SUELO + 0.72, y + 0.29);
          grupo.add(sello);
          continue;
        }
        if (c.c === 'X') {
          const cierre = cierreEn(sala, k);
          if (!cierre) continue;
          const brote = idBrote(cierre.condicion);
          if (brote) {
            grupo.add(this.montarBrote(brote, x, y));
            continue;
          }
          // Una losa de cantería clara, más alta que todo, con un aspa de lava encendida al frente:
          // se ve de lejos que corta el paso. La de basalto oscuro se confundía con las baldosas
          // (autor, 2026-11-19).
          const losa = new Group();
          if (id.startsWith('liga-')) {
            // Una reja de hierro forjado con puntas de oro (probador, 2026-12-14: era la caja de madera con
            // aspa de los gimnasios y el texto hablaba de hierro). Se hunde igual al vencer al guardián.
            const barra = new BoxGeometry(0.07, ALTO_COMPUERTA, 0.07).translate(0, ALTO_COMPUERTA / 2, 0);
            const punta = new ConeGeometry(0.07, 0.2, 4).translate(0, ALTO_COMPUERTA + 0.1, 0);
            const travesano = new BoxGeometry(0.98, 0.07, 0.09);
            for (let i = -2; i <= 2; i++) {
              const b = new Mesh(barra, hierro);
              b.position.x = i * 0.2;
              b.castShadow = true;
              const pt = new Mesh(punta, oroReja);
              pt.position.x = i * 0.2;
              losa.add(b, pt);
            }
            for (const h of [0.3, 1.2]) {
              const t = new Mesh(travesano, hierro);
              t.position.y = h;
              losa.add(t);
            }
            this.geometrias.push(barra, punta, travesano);
            losa.position.set(x, SUELO, y);
            grupo.add(losa);
            this.compuertas.push({ malla: losa, condicion: cierre.condicion, abierta: partida.estado.condiciones.includes(cierre.condicion) ? 1 : 0 });
            continue;
          }
          const tagoror = id === 'gimnasio-chipude';
          const deAgua = id === 'gimnasio-agua' || tagoror;
          const g = new BoxGeometry(0.98, ALTO_COMPUERTA, 0.5).translate(0, ALTO_COMPUERTA / 2, 0);
          const cuerpo = new Mesh(g, deAgua ? maderaCompuerta : piedraCompuerta);
          cuerpo.castShadow = true;
          losa.add(cuerpo);
          for (const giro of [-0.62, 0.62]) {
            const v = new BoxGeometry(0.09, 1.25, 0.03).rotateZ(giro).translate(0, ALTO_COMPUERTA / 2, 0.26);
            losa.add(new Mesh(v, tagoror ? aspaMental : deAgua ? aspaAgua : lava));
            this.geometrias.push(v);
          }
          losa.position.set(x, SUELO, y);
          grupo.add(losa);
          this.geometrias.push(g);
          this.compuertas.push({ malla: losa, condicion: cierre.condicion, abierta: partida.estado.condiciones.includes(cierre.condicion) ? 1 : 0 });
        } else if (c.c === 'W') {
          // Una flecha de viento, plana, que apunta hacia donde sopla.
          const g = new ConeGeometry(0.22, 0.42, 3).rotateX(-Math.PI / 2).scale(1, 0.25, 1);
          const flecha = new Mesh(g, viento);
          flecha.position.set(x, SUELO + 0.05, y);
          grupo.add(flecha);
          this.geometrias.push(g);
          this.flechas.push({ malla: flecha, sala, k, x, y });
        } else if (c.c === 'H') {
          const id = aspasEn(sala, k);
          if (!id) continue;
          const pala = new BoxGeometry(0.12, 0.62, 0.03).translate(0, 0.33, 0);
          const ejeG = new SphereGeometry(0.08, 8, 6);
          const aspas = new Group();
          for (let i = 0; i < 4; i++) {
            // Palas de madera, como las de los molinos de Fuerteventura: las de cal no se veían contra
            // la pared del fondo (2026-12-04). Con color de molino, de ese color, como lona pintada.
            const p = new Mesh(pala, lonaDe(id) ?? maderaCompuerta);
            p.rotation.z = (i * Math.PI) / 2;
            aspas.add(p);
          }
          const eje = new Mesh(ejeG, piedra);
          aspas.add(eje);
          aspas.position.set(x, SUELO + 1.5, y + 0.12);
          grupo.add(aspas);
          this.geometrias.push(pala, ejeG);
          this.molinos.push({ aspas, eje, condicion: `aspas:${id}` });
        } else if (c.c === 'p') {
          const id = palancaEn(sala, k);
          if (!id) continue;
          const g = new BoxGeometry(0.07, 0.5, 0.07).translate(0, 0.25, 0);
          const pomo = new SphereGeometry(0.07, 8, 6).translate(0, 0.52, 0);
          const mango = new Group();
          mango.add(new Mesh(g, piedra), new Mesh(pomo, lava));
          mango.position.set(x, SUELO + 0.56, y);
          grupo.add(mango);
          this.geometrias.push(g, pomo);
          const condicion: Condicion = `palanca:${id}`;
          this.palancas.push({ mango, condicion, bajada: partida.estado.condiciones.includes(condicion) ? 1 : 0 });
        }
      }
      // Las estatuas: las de Meshy, con su color; si falta alguna, la forma final de la inicial
      // pintada en piedra sobre su pedestal (si aún no está, la primera, más pequeña).
      for (const [k, { personaje }] of sala.ocupadas) {
        const tipo = personaje.id.startsWith('estatua-') ? personaje.id.slice(8) : '';
        const meshy = MODELO_ESTATUA[tipo];
        const modelo = meshy ?? MODELO_FINAL_INICIAL[tipo] ?? MODELO_INICIAL[tipo];
        if (!modelo) continue;
        const [x, y] = deClave(k);
        // La de Meshy, con su pedestal, desde el suelo y del alto de pedestal y figura juntos.
        const promesa = meshy
          ? figuraCriatura(modelo, 'color', PEDESTAL + ALTO_ESTATUA) // con el color de roca de su textura (autor, 2026-12-11)
          : figuraCriatura(modelo, 'piedra', MODELO_FINAL_INICIAL[tipo] ? ALTO_ESTATUA : 0.8);
        cargas.push(
          promesa.then((f) => {
            f.position.set(x, SUELO + (meshy ? 0 : PEDESTAL), y);
            grupo.add(f);
            this.estatuas.push(f);
          }),
        );
      }
      // Los cristales de hielo de Meshy, en cada `#` de las salas de hielo: uno cargado y copiado, de alto distinto.
      if (CRISTALES_HIELO.includes(id)) {
        const columnas = [...sala.casillas].filter(([, c]) => c.c === '#').map(([k]) => deClave(k));
        cargas.push(
          piezaHielo(HIELO_MESHY.cristales, 1).then(({ raiz, materiales }) => {
            this.materialesExtra.push(...materiales);
            for (const [x, y] of columnas) {
              const c = raiz.clone(true);
              const alto = 1.5 + ((x * 5 + y * 3) % 3) * 0.3;
              c.scale.setScalar(alto);
              c.rotation.y = ((x * 7 + y * 13) % 6) * (Math.PI / 3);
              c.position.set(x, SUELO, y);
              grupo.add(c);
            }
          }),
        );
      }
      // Las piezas de lava de Meshy de esta sala (data/edificios-meshy.ts): el charco de Magecora, las cascadas.
      const origen = sala.zonas.get(id)?.origen;
      for (const p of PIEZAS_LAVA) {
        if (p.donde !== id || !origen) continue;
        cargas.push(
          piezaLava(p.modelo, p.ancho, p.fondo, p.giro).then(({ raiz, materiales }) => {
            raiz.position.set(origen.x + p.x, SUELO, origen.y + p.y);
            grupo.add(raiz);
            this.materialesExtra.push(...materiales);
          }),
        );
      }
    }
    await Promise.all(cargas);
    this.actualizar(0);
  }

  private lavaMaterial: MeshBasicNodeMaterial | null = null;
  private piedraMaterial: MaterialDiorama | null = null;

  /**
   * La sima de los glifos (Quetzaón): el hueco abierto al cielo, un chorro de luz que cae en medio del corro
   * de estelas, y su mancha en el suelo. Por ahí baja la que vuela (data/escenas.ts).
   */
  private montarHuecoDeLuz(sala: Mundo, id: string, grupo: Group): void {
    const o = sala.zonas.get(id)?.origen;
    if (!o) return;
    const [x, y] = [o.x + 7, o.y + 5];
    const luz = new MeshBasicNodeMaterial({ color: '#FFF1C4', transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
    luz.opacityNode = float(0.05).add(uv().y.mul(0.2));
    const mancha = new MeshBasicNodeMaterial({ color: '#FFE7A3', transparent: true, opacity: 0.3, depthWrite: false, blending: AdditiveBlending });
    this.materialesExtra.push(luz, mancha);
    const chorro = new CylinderGeometry(1.5, 1.15, 11, 28, 1, true).translate(x, SUELO + 5.5, y);
    const suelo = new CircleGeometry(1.25, 28).rotateX(-Math.PI / 2).translate(x, SUELO + 0.012, y);
    this.geometrias.push(chorro, suelo);
    grupo.add(new Mesh(chorro, luz), new Mesh(suelo, mancha));
  }

  /** Las bocas del Teide de una sala: un aro de su color sobre una losa oscura, con un disco que late dentro. */
  private montarBocas(sala: Mundo, grupo: Group): void {
    for (const z of sala.zonas.values()) {
      for (const [xy, b] of Object.entries(z.bocas ?? {})) {
        const [bx, by] = xy.split(',').map(Number) as [number, number];
        const x = z.origen.x + bx;
        const y = z.origen.y + by;
        if (!this.bocaApagada) {
          this.bocaApagada = new MeshBasicNodeMaterial({ color: '#4A4A4E' });
          this.materialesExtra.push(this.bocaApagada);
        }
        const color = new MeshBasicNodeMaterial({ color: COLOR_BOCA[b.pareja] ?? '#FFFFFF', transparent: true, opacity: 0.85 });
        this.materialesExtra.push(color);
        const losa = new CylinderGeometry(0.46, 0.48, 0.03, 24).translate(0, 0.015, 0);
        const aroG = new RingGeometry(0.3, 0.42, 28, 1, 0, Math.PI * 1.6).rotateX(-Math.PI / 2).translate(0, 0.035, 0);
        const centroG = new CircleGeometry(0.24, 24).rotateX(-Math.PI / 2).translate(0, 0.034, 0);
        this.geometrias.push(losa, aroG, centroG);
        const base = new Mesh(losa, this.piedraMaterial ?? this.material);
        base.receiveShadow = true;
        const aro = new Mesh(aroG, color);
        const centro = new Mesh(centroG, color);
        const g = new Group();
        g.add(base, aro, centro);
        g.position.set(x, SUELO, y);
        grupo.add(g);
        this.bocas.push({ aro, centro, con: b.con, color, fase: (bx * 3 + by * 7) % 6 });
      }
    }
  }

  /** Las compuertas se hunden en la lava y las palancas bajan, poco a poco, al cumplirse lo suyo. */
  /** La tierra negra de un cauce de la Caldera, con su tallo (escondido) y su puente de raíces (escondido). */
  private montarBrote(id: string, x: number, y: number): Group {
    if (!this.materialesBrote) {
      const mat = (color: string) => new MaterialDiorama({ color, bordes: [-0.1, 0.4], especular: 0.04, rebote: 0.12 });
      this.materialesBrote = { tierra: mat('#2E2520'), tallo: mat('#4E7A34'), hoja: mat('#78B84A'), raiz: mat('#7A5634') };
      this.materialesExtra.push(...Object.values(this.materialesBrote));
    }
    const M = this.materialesBrote;
    const g = new Group();
    g.position.set(x, SUELO, y);
    const pon = (geo: BufferGeometry, mat: MaterialDiorama, padre: Group) => {
      this.geometrias.push(geo);
      const malla = new Mesh(geo, mat);
      malla.castShadow = true;
      padre.add(malla);
      return malla;
    };
    pon(abollar(new SphereGeometry(0.5, 10, 6), 0.12, x * 7 + y).scale(0.82, 0.16, 0.82), M.tierra, g);
    const tallo = new Group();
    pon(new CylinderGeometry(0.035, 0.05, 0.5, 6).translate(0, 0.25, 0), M.tallo, tallo);
    for (const s of [-1, 1]) pon(new SphereGeometry(0.5, 8, 5).scale(0.2, 0.05, 0.1).rotateZ(s * 0.5).translate(s * 0.1, 0.42, 0), M.hoja, tallo);
    tallo.scale.setScalar(0.001);
    g.add(tallo);
    // El puente: tres raíces gruesas de orilla a orilla (de norte a sur) y matas en los bordes.
    const puente = new Group();
    for (const dx of [-0.3, 0, 0.3]) pon(abollar(new CylinderGeometry(0.13, 0.15, 1.15, 7, 3), 0.03, x + dx * 10).rotateX(Math.PI / 2).translate(dx, 0.08, 0), M.raiz, puente);
    for (const [dx, dz] of [[-0.42, -0.35], [0.42, 0.3], [-0.4, 0.38], [0.4, -0.4]] as const) pon(new SphereGeometry(0.14, 7, 5).scale(1, 0.7, 1).translate(dx, 0.2, dz), M.hoja, puente);
    puente.visible = false;
    g.add(puente);
    this.brotes.push({ id, tallo, puente, visto: 0 });
    return g;
  }

  actualizar(dt: number): void {
    const hechas = this.partida.estado.condiciones;
    // Los brotes: el tallo sigue a lo que ha crecido, suave; hecho puente, el tallo se va.
    for (const b of this.brotes) {
      const p = this.partida.progresoBrote(b.id);
      b.visto += Math.sign(p - b.visto) * Math.min(Math.abs(p - b.visto), dt * 1.5);
      b.tallo.scale.setScalar(p >= 1 ? 0.001 : Math.max(0.001, b.visto * 1.6));
      b.puente.visible = p >= 1;
      if (p >= 1) b.puente.scale.set(1, Math.min(1, b.puente.scale.y + dt * 2), 1);
      else b.puente.scale.set(1, 0.001, 1);
    }
    const dentro = this.partida.estado.dentro;
    for (const [id, g] of this.grupos) g.visible = id === dentro;
    this.reloj += dt;
    // Las bocas: encendidas, el aro de su color y el centro latiendo; apagadas, grises y quietas.
    for (const b of this.bocas) {
      const encendida = !b.con || hechas.includes(b.con);
      const mat = encendida ? b.color : (this.bocaApagada ?? b.color);
      b.aro.material = mat;
      b.centro.material = mat;
      const latido = encendida ? 0.55 + 0.45 * Math.sin(this.reloj * 3 + b.fase) : 0.3;
      b.centro.scale.setScalar(latido);
      b.aro.rotation.y = encendida ? this.reloj * 0.6 : 0;
    }
    // Las flechas del viento: hacia donde sopla cada corriente, y avanzando un poco, en bucle.
    const giro: Record<Direccion, number> = { n: 0, o: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 };
    const paso: Record<Direccion, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
    for (const f of this.flechas) {
      const d = corrienteEn(f.sala, f.k, hechas);
      if (!d) continue;
      f.malla.rotation.y = giro[d];
      const t = ((this.reloj * 1.4 + (f.x + f.y) * 0.25) % 1) - 0.5;
      f.malla.position.x = f.x + paso[d][0] * t * 0.5;
      f.malla.position.z = f.y + paso[d][1] * t * 0.5;
    }
    for (const mo of this.molinos) {
      const giradas = hechas.includes(mo.condicion);
      mo.aspas.rotation.z -= dt * (giradas ? 4 : 1.2);
      mo.eje.material = giradas && this.lavaMaterial ? this.lavaMaterial : (this.piedraMaterial ?? mo.eje.material);
    }
    // En combate no se mueven: la compuerta se hunde al volver, mientras el vencido lo cuenta, y no
    // durante el fundido (probador, 2026-11-13).
    const quietas = this.partida.modo === 'combate';
    for (const c of this.compuertas) {
      if (quietas) break;
      const objetivo = hechas.includes(c.condicion) ? 1 : 0;
      c.abierta += Math.sign(objetivo - c.abierta) * Math.min(Math.abs(objetivo - c.abierta), dt * 0.8);
      // Un temblor mientras baja.
      const temblor = c.abierta > 0 && c.abierta < 1 ? Math.sin(c.abierta * 90) * 0.02 : 0;
      c.malla.position.y = SUELO - c.abierta * (ALTO_COMPUERTA + 0.02);
      c.malla.position.x = Math.round(c.malla.position.x) + temblor;
      c.malla.visible = c.abierta < 1;
    }
    for (const p of this.palancas) {
      const objetivo = hechas.includes(p.condicion) ? 1 : 0;
      p.bajada += Math.sign(objetivo - p.bajada) * Math.min(Math.abs(objetivo - p.bajada), dt * 3);
      p.mango.rotation.x = -0.7 + p.bajada * 1.4;
    }
  }

  dispose(): void {
    for (const m of this.mallas) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    for (const e of this.estatuas) e.removeFromParent();
    for (const c of this.compuertas) c.malla.removeFromParent();
    for (const p of this.palancas) p.mango.removeFromParent();
    for (const f of this.flechas) f.malla.removeFromParent();
    for (const mo of this.molinos) mo.aspas.removeFromParent();
    this.bocas = [];
    for (const g of this.geometrias) g.dispose();
    for (const m of this.materialesExtra) m.dispose();
    for (const g of this.grupos.values()) g.removeFromParent();
    this.material.dispose();
  }
}
