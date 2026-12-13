// Los interiores de la isla 6, La Palma (2026-12-13): como en las otras, uno por edificio, generado a partir de
// su exterior. Fase 1: Santa Cruz de La Palma, Los Tilos y Garafía. Fase 2: Los Llanos y Tazacorte, la Caldera y
// Fuencaliente.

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
  'refugio-llanos': { nombre: 'Refugio de Los Llanos', gente: vive('enfermera-llanos') },
  'tienda-llanos': { nombre: 'Tienda de Los Llanos', gente: vive('tendero-llanos') },
  'casa-tazacorte-1': { nombre: 'Casa de Tazacorte', gente: vive('vecino-tazacorte-1', 'Aquí desembarcaron los primeros castellanos que llegaron a la isla. Mi abuelo decía que todavía se oyen remos de noche.') },
  'casa-tazacorte-2': { nombre: 'Casa de Tazacorte', juguetes: true, gente: vive('nina-tazacorte', '¡En la playa hay arena negra! Quema los pies en verano, pero es la más bonita del mundo.') },
  'casa-llanos-1': { nombre: 'Casa de Los Llanos', gente: vive('vecina-llanos-1', 'Las paredes de la plaza están llenas de murales. Los pinta gente de todas partes, y cada año hay más.') },
  'casa-llanos-2': { nombre: 'Casa de Los Llanos', gente: vive('vecino-llanos-2', 'Trabajo en las plataneras desde los doce años. Un racimo bueno pesa más que mi sobrino.') },
  'refugio-caldera': { nombre: 'Refugio de la Caldera', gente: vive('enfermera-caldera') },
  'tienda-caldera': { nombre: 'Tienda de la Caldera', gente: vive('tendero-caldera') },
  'gimnasio-caldera': { nombre: 'Gimnasio de la Caldera', vacia: true, gente: vive('cuidadora-gimnasio-caldera', 'El líder de la Caldera ha subido a la cumbre y no ha vuelto. Cuando baje, el gimnasio abrirá sus pruebas: vuelve entonces.') },
  'refugio-fuencaliente': { nombre: 'Refugio de Fuencaliente', gente: vive('enfermera-fuencaliente') },
  'casa-fuencaliente-1': { nombre: 'Casa de Fuencaliente', gente: vive('vecina-fuencaliente-1', 'Cuando reventó el Teneguía yo era una niña. El cielo se puso rojo y el suelo temblaba bajo la cama.') },
  'casa-fuencaliente-2': { nombre: 'Casa de Fuencaliente', juguetes: true, gente: vive('nino-fuencaliente', '¡Mi tío trabaja en las salinas! Me trae sal en un bote, y yo se la echo a todo. Hasta al chocolate.') },
};

export const INTERIORES_ISLA6: readonly DefInterior[] = generarInteriores(ISLA_6, PUERTAS_ISLA6, SALAS, []);
