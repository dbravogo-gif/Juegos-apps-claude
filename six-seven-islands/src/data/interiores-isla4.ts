// Los interiores de la isla 4, Tenerife (2026-11-30): como en las otras, uno por edificio, generado a
// partir de su exterior. El gimnasio de Agua llegará en la fase 2.

import type { DefInterior } from '../core/mundo';
import { ISLA_4, PUERTAS_ISLA4 } from './isla4';
import { generarInteriores, vive, type DefSala } from './interiores-isla1';

const SALAS: Record<string, DefSala> = {
  'refugio-santacruz': { nombre: 'Refugio de Santa Cruz', gente: vive('enfermera-santacruz') },
  'tienda-santacruz': { nombre: 'Tienda de Santa Cruz', gente: vive('tendero-santacruz') },
  'casa-santacruz-1': { nombre: 'Casa de la Rambla', gente: vive('vecino-santacruz-1', 'Los laureles de la Rambla los plantaron hace más de cien años. Dan una sombra que no da ningún toldo.') },
  'casa-santacruz-2': { nombre: 'Casa de la Rambla', gente: vive('vecina-santacruz-2', 'Desde el balcón veo llegar los barcos. El de Agaete siempre entra a la misma hora.') },
  'casa-santacruz-3': { nombre: 'Casa de Santa Cruz', gente: vive('vecino-santacruz-3', 'El museo de aquí al lado guarda huesos de lagartos gigantes. De los de antes, ¿eh?') },
  'casa-santacruz-4': { nombre: 'Casa del puerto', gente: vive('vecina-santacruz-4', 'Mi hijo conduce la guagua 111. Dice que el sur está lleno de playas y de criaturas de agua.') },
  'refugio-laguna': { nombre: 'Refugio de La Laguna', gente: vive('enfermera-laguna') },
  'tienda-laguna': { nombre: 'Tienda de La Laguna', gente: vive('tendero-laguna') },
  'universidad-laguna': { nombre: 'Universidad de La Laguna', gente: vive('profesora-laguna', 'En la universidad estudiamos por qué las criaturas de cada isla son distintas. Aún no lo sabemos del todo.') },
  'casa-laguna-1': { nombre: 'Casa de La Laguna', gente: vive('vecina-laguna-1', 'Esta casa tiene más de trescientos años. El balcón de madera es de tea, que no se pudre nunca.') },
  'casa-laguna-2': { nombre: 'Casa de La Laguna', gente: vive('vecino-laguna-2', 'De aquí al monte de Anaga hay un paseo. Llévate algo de abrigo: arriba siempre hay niebla.') },
  'casa-laguna-3': { nombre: 'Casa de La Laguna', gente: vive('vecina-laguna-3', 'Hace mucho, aquí al lado había una laguna de verdad. Por eso la ciudad se llama así.') },
  'casa-laguna-4': { nombre: 'Casa de La Laguna', juguetes: true, gente: vive('nino-laguna', 'Cuando sea mayor, voy a cruzar todas las islas con mis criaturas. ¡Como tú!') },
  'casa-cueva-chinamada-1': { nombre: 'Casa cueva de Chinamada', gente: vive('vecino-chinamada-1', 'Hasta hace poco, aquí no llegaba ni la carretera. Lo subíamos todo a lomos de burro.') },
  'casa-cueva-chinamada-2': { nombre: 'Casa cueva de Chinamada', gente: vive('vecina-chinamada-2', 'En la laurisilva vive una criatura que solo sale con niebla. Mi abuelo decía que la vio una vez.') },
};

export const INTERIORES_ISLA4: readonly DefInterior[] = generarInteriores(ISLA_4, PUERTAS_ISLA4, SALAS);
