// Los interiores de la isla 5, La Gomera (2026-12-09): como en las otras, uno por edificio, generado a
// partir de su exterior. El gimnasio de Chipude (fase 2), de momento solo con la sala.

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
  'refugio-chipude': { nombre: 'Refugio de Chipude', gente: vive('enfermera-chipude') },
  'tienda-chipude': { nombre: 'Tienda de Chipude', gente: vive('tendero-chipude') },
  'casa-chipude-1': { nombre: 'Casa de Chipude', gente: vive('vecina-chipude-1', 'Cuando hay niebla en el monte, aquí arriba hace sol. Y cuando hace sol en el monte, aquí hay niebla.') },
  'casa-chipude-2': { nombre: 'Casa de Chipude', juguetes: true, gente: vive('nino-chipude-2', '¡Mi abuela hace ollas de barro sin torno! Dice que así las hacían los antiguos gomeros.') },
  'casa-chipude-3': { nombre: 'Casa de Chipude', gente: vive('vecino-chipude-3', 'De aquí se baja a Valle Gran Rey, todo palmeras hasta el mar. Pero el camino se ha derrumbado: hasta que lo arreglen, no se pasa.') },
  // Valle Gran Rey (fase 3).
  'refugio-vallegranrey': { nombre: 'Refugio de Valle Gran Rey', gente: vive('enfermera-vallegranrey') },
  'tienda-vallegranrey': { nombre: 'Tienda de Valle Gran Rey', gente: vive('tendero-vallegranrey') },
  'casa-calera': { nombre: 'Casa de La Calera', gente: vive('vecina-calera-1', 'Esta casa la hizo mi abuelo con piedra del barranco. Cuando llueve fuerte, el barranco se oye desde la cama.') },
  'casa-vueltas-1': { nombre: 'Casa de Vueltas', gente: vive('pescador-vueltas-2', 'Mi marido sale al amanecer y vuelve con el barco lleno. Dice que el mar de aquí es el más hondo de las islas.') },
  'casa-vueltas-2': { nombre: 'Casa de Vueltas', juguetes: true, gente: vive('nina-vueltas', '¡Desde mi ventana veo los barcos! El que sale hacia La Palma tiene una bandera azul.') },
  // El gimnasio, de momento solo la sala (autor, 2026-12-11): su tipo y su mecánica, más adelante.
  // Solo el suelo hasta que el autor elija su mecánica (ISLA-5.md): sin sofás ni macetas.
  'gimnasio-chipude': { nombre: 'Gimnasio de Chipude', vacia: true, gente: vive('cuidadora-gimnasio-chipude', 'La líder de Chipude está de viaje. Cuando vuelva, el gimnasio abrirá sus pruebas: vuelve entonces.') },
};

export const INTERIORES_ISLA5: readonly DefInterior[] = generarInteriores(ISLA_5, PUERTAS_ISLA5, SALAS, []);
