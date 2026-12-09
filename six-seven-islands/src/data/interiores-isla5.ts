// Los interiores de la isla 5, La Gomera (2026-12-09): como en las otras, uno por edificio, generado a
// partir de su exterior. El gimnasio de Mental llegará en la fase 2.

import type { DefInterior } from '../core/mundo';
import { ISLA_5, PUERTAS_ISLA5 } from './isla5';
import { generarInteriores, vive, type DefSala } from './interiores-isla1';

const SALAS: Record<string, DefSala> = {
  'refugio-sansebastian': { nombre: 'Refugio de San Sebastián', gente: vive('enfermera-sansebastian') },
  'tienda-sansebastian': { nombre: 'Tienda de San Sebastián', gente: vive('tendero-sansebastian') },
  'casa-sansebastian-1': { nombre: 'Casa de San Sebastián', gente: vive('vecino-sansebastian-1', 'Aquí todos los niños aprenden el silbo en la escuela. Es una lengua de verdad, solo que silbada.') },
  'casa-sansebastian-2': { nombre: 'Casa de San Sebastián', juguetes: true, gente: vive('nina-sansebastian', '¡Yo ya sé silbar «ven a comer»! Mi abuela me oye desde la otra punta del barranco.') },
  'casa-colon': { nombre: 'Casa del puerto viejo', gente: vive('vecina-colon', 'En esta casa paraban los marinos antes de cruzar el océano. Hacían aquí su última aguada.') },
  'refugio-agulo': { nombre: 'Refugio de Agulo', gente: vive('enfermera-agulo') },
  'tienda-agulo': { nombre: 'Tienda de Agulo', gente: vive('tendero-agulo') },
  'casa-agulo': { nombre: 'Casa de Agulo', gente: vive('vecino-agulo-2', 'Arriba, en Garajonay, la niebla es tan espesa que la gente se pierde. Por eso se silba: para encontrarse.') },
  'casa-hermigua-1': { nombre: 'Casa de Hermigua', gente: vive('vecina-hermigua-1', 'Mis plátanos son pequeños, pero los más dulces de las islas. Eso dice todo el mundo en Hermigua.') },
  'casa-hermigua-2': { nombre: 'Casa de Hermigua', gente: vive('vecino-hermigua-2', 'De niño bajaba a la playa a ver los roques de San Pedro. Siguen igual; el que ha cambiado soy yo.') },
};

export const INTERIORES_ISLA5: readonly DefInterior[] = generarInteriores(ISLA_5, PUERTAS_ISLA5, SALAS, []);
