// Los interiores de la isla 4, Tenerife (2026-11-30): como en las otras, uno por edificio, generado a
// partir de su exterior, y el gimnasio de Agua, hecho a mano (gimnasio-agua.ts).

import type { DefInterior } from '../core/mundo';
import { ISLA_4, PUERTAS_ISLA4 } from './isla4';
import { generarInteriores, vive, type DefSala } from './interiores-isla1';
import { GIMNASIO_AGUA } from './gimnasio-agua';
import { SALAS_TEIDE } from './cueva-teide';
import { SALAS_LIGA } from './liga';

const SALAS: Record<string, DefSala> = {
  'refugio-santacruz': { nombre: 'Refugio de Santa Cruz', gente: vive('enfermera-santacruz') },
  // El centro comercial (D4, 2026-12-05; nombre provisional): la tienda de siempre y, a un lado, el
  // mostrador de discos de técnicas, el único sitio donde se venden.
  'tienda-santacruz': {
    nombre: 'Centro comercial Meridiano',
    gente: (s) => [...vive('tendero-santacruz')(s), { id: 'dependienta-discos', x: 1, y: 4, mira: 'e' }],
  },
  'casa-santacruz-1': { nombre: 'Casa de la Rambla', gente: vive('vecino-santacruz-1', 'Los laureles de la Rambla los plantaron hace más de cien años. Dan una sombra que no da ningún toldo.') },
  'casa-santacruz-2': { nombre: 'Casa de la Rambla', gente: vive('vecina-santacruz-2', 'Desde el balcón veo llegar los barcos. El de Agaete siempre entra a la misma hora.') },
  'casa-santacruz-3': { nombre: 'Casa de Santa Cruz', gente: vive('vecino-santacruz-3', 'En el Meridiano, aquí al lado, venden de todo. Hasta discos que enseñan ataques a las criaturas.') },
  'casa-santacruz-5': { nombre: 'Casa de la Rambla', gente: vive('vecina-santacruz-5', 'Antes aquí había una tienda. Desde que abrió el Meridiano, todo el mundo compra allí.') },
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
  // Fase 2: el Puerto de la Cruz, La Matanza (sus guachinches, por dentro como el bar) y Tegueste.
  'refugio-puerto': { nombre: 'Refugio del Puerto', gente: vive('enfermera-puerto') },
  'tienda-puerto': { nombre: 'Tienda del Puerto', gente: vive('tendero-puerto') },
  'casa-puerto-1': { nombre: 'Casa del Puerto', gente: vive('vecino-puerto-1', 'Mi abuelo cargaba plátanos en el muelle. Los barcos iban hasta Inglaterra.') },
  'casa-puerto-2': { nombre: 'Casa del Puerto', gente: vive('vecina-puerto-2', 'El líder del gimnasio entrena en las piscinas desde que era un chiquillo.') },
  'casa-puerto-3': { nombre: 'Casa del Puerto', juguetes: true, gente: vive('nino-puerto', '¡Yo de mayor quiero ganar la regata del gimnasio! Ahora solo gano a mi primo.') },
  'casa-puerto-4': { nombre: 'Casa del Puerto', gente: vive('vecino-puerto-4', 'Cuando hay mar de fondo, las olas saltan por encima del paseo. ¡Ni se te ocurra acercarte!') },
  'guachinche-matanza-1': { nombre: 'Guachinche de la Parra', tipo: 'bar', gente: vive('guachinchera-1', 'Hoy hay carne fiesta, papas y vino de la casa. Aquí se come lo que hay, y lo que hay está buenísimo.') },
  'guachinche-matanza-2': { nombre: 'Guachinche del Lagar', tipo: 'bar', gente: vive('guachinchero-2', 'Este guachinche solo abre mientras dura el vino de la cosecha. Cuando se acaba, cerramos hasta el año que viene.') },
  'casa-matanza': { nombre: 'Casa de La Matanza', gente: vive('vecina-matanza-1', 'Desde el bancal de arriba se ve el mar y, detrás, el Teide. No hay vista igual en toda la isla.') },
  'casa-tegueste-1': { nombre: 'Casa de Tegueste', gente: vive('vecina-tegueste-1', 'Llevo toda la semana adornando la carreta con flores de papel. ¡Este año ganamos seguro!') },
  'casa-tegueste-2': { nombre: 'Casa de Tegueste', gente: vive('vecino-tegueste-2', 'Mis bueyes son los más tranquilos de la romería. Ni los voladores los asustan.') },
  // Fase 3: Radazul.
  'club-radazul': { nombre: 'Club náutico de Radazul', gente: vive('socia-club', 'En el club enseñamos a bucear y a navegar. La instructora está abajo, en la zona de buceo.') },
  'refugio-radazul': { nombre: 'Refugio de Radazul', gente: vive('enfermera-radazul') },
  'tienda-radazul': { nombre: 'Tienda de Radazul', gente: vive('tendero-radazul') },
  'refugio-buzanada': { nombre: 'Refugio de Buzanada', gente: vive('enfermera-buzanada') },
  'tienda-buzanada': { nombre: 'Tienda de Buzanada', gente: vive('tendero-buzanada') },
  'casa-buzanada': { nombre: 'Casa de Buzanada', gente: vive('vecino-buzanada', 'Mi familia lleva aquí desde que esto eran solo huertas y cabras. Bueno… sigue siendo casi eso.') },
  'refugio-cristianos': { nombre: 'Refugio de Los Cristianos', gente: vive('enfermera-cristianos') },
  'tienda-cristianos': { nombre: 'Tienda de Los Cristianos', gente: vive('tendero-cristianos') },
  'casa-cristianos-1': { nombre: 'Casa de Los Cristianos', gente: vive('vecina-cristianos-1', 'Antes esto era un pueblo de pescadores. Ahora viene gente de todo el mundo, pero el barco a La Gomera sigue saliendo de aquí.') },
  'casa-cristianos-2': { nombre: 'Casa de Los Cristianos', juguetes: true, gente: vive('nino-cristianos', '¡Mi padre sube al Teide en invierno a ver la nieve! Yo todavía no he ido.') },
  'casa-cristianos-3': { nombre: 'Casa de Los Cristianos', gente: vive('vecino-cristianos-3', 'Desde la azotea, por la noche, se ven más estrellas que en ningún sitio. Por eso hay telescopios en lo alto del Teide.') },
  'casa-gigantes-1': { nombre: 'Casa de Los Gigantes', gente: vive('vecino-gigantes-1', 'Desde mi balcón veo los acantilados al atardecer. Se ponen rojos, como si ardieran.') },
  'casa-gigantes-2': { nombre: 'Casa de Los Gigantes', gente: vive('vecina-gigantes-2', 'Por la subida del norte se llega a Las Cañadas. Llévate abrigo: allí arriba hace frío hasta en verano.') },
  'casa-gigantes-3': { nombre: 'Casa de Los Gigantes', gente: vive('vecino-gigantes-3', 'En el mar de aquí delante viven delfines y ballenas piloto todo el año.') },
  'refugio-canadas': { nombre: 'Refugio de Las Cañadas', gente: vive('enfermera-canadas') },
  'casa-abades-1': { nombre: 'Casa de Abades', gente: vive('vecino-abades-1', 'Mi abuelo trabajó en las obras del sanatorio. Decía que era el edificio más grande que había visto, y que daba pena verlo vacío.') },
};

// El corazón del Teide (cueva-teide.ts): el vestíbulo, por la puerta del Sello; las demás salas, por sus escaleras.
export const INTERIORES_ISLA4: readonly DefInterior[] = [...generarInteriores(ISLA_4, PUERTAS_ISLA4, SALAS, [GIMNASIO_AGUA]), ...SALAS_TEIDE, ...SALAS_LIGA];
