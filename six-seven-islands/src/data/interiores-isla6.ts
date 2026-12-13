// Los interiores de la isla 6, La Palma (2026-12-13): como en las otras, uno por edificio, generado a partir de
// su exterior. Fase 1: Santa Cruz de La Palma, Los Tilos y Garafía.

import type { DefInterior } from '../core/mundo';
import { ISLA_6, PUERTAS_ISLA6 } from './isla6';
import { generarInteriores, vive, type DefSala } from './interiores-isla1';

const SALAS: Record<string, DefSala> = {
  'refugio-santacruzpalma': { nombre: 'Refugio de Santa Cruz de La Palma', gente: vive('enfermera-santacruzpalma') },
  'tienda-santacruzpalma': { nombre: 'Tienda de Santa Cruz de La Palma', gente: vive('tendero-santacruzpalma') },
  'casa-santacruzpalma-1': { nombre: 'Casa de la calle Real', gente: vive('vecina-palma-1', 'Los balcones de esta casa los hizo mi bisabuelo con madera de tea. Dicen que tienen más de trescientos años.') },
  'casa-santacruzpalma-2': { nombre: 'Casa de la calle Real', juguetes: true, gente: vive('nina-palma', '¡Desde mi balcón se ve el barco de la Virgen! Cuando el mar está en calma, parece que se mueve.') },
  'casa-santacruzpalma-3': { nombre: 'Casa del puerto', gente: vive('vecino-palma-3', 'Mi abuelo fabricaba puros. En esta ciudad los enrollaban a mano, y todavía huele a tabaco en las paredes.') },
  'refugio-tilos': { nombre: 'Centro de visitantes de Los Tilos', gente: vive('enfermera-tilos') },
  'refugio-garafia': { nombre: 'Refugio de Garafía', gente: vive('enfermera-garafia') },
  'tienda-garafia': { nombre: 'Tienda de Garafía', gente: vive('tendero-garafia') },
  'casa-garafia-1': { nombre: 'Casa de Garafía', gente: vive('vecina-garafia-1', 'En invierno nos cubre la niebla. En verano, los pinos huelen a resina por todo el pueblo.') },
  'casa-garafia-2': { nombre: 'Casa de Garafía', juguetes: true, gente: vive('nino-garafia-2', '¡Mi abuelo hace queso de cabra y me deja probarlo! Pero me pica la boca, ¿sabes?') },
  'casa-garafia-3': { nombre: 'Casa de Garafía', gente: vive('vecino-garafia-3', 'Aquí arriba, de noche, las estrellas se ven tan cerca que parece que se pueden tocar. Por eso hay un observatorio.') },
};

export const INTERIORES_ISLA6: readonly DefInterior[] = generarInteriores(ISLA_6, PUERTAS_ISLA6, SALAS, []);
