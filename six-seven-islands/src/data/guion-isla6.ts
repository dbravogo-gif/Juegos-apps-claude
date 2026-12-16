// Diálogos de la isla 6, La Palma (2026-12-13), por id de personaje (src/core/guion.ts). Los personajes sin
// diálogo aquí dicen su `frase` del mapa.

import type { Guion, Linea, Variante } from '../core/guion';
import { PUEBLOS, RELIQUIAS, repartoReliquias, type TipoInicial } from './pueblos';

/**
 * La escena del Roque: el pescador que te vigila se presenta (Don Tanausú, autor 2026-12-15), te dice de quién
 * desciende tu compañera y te da una reliquia (autor, 2026-12-16). Una variante por inicial; sin inicial, la de antes.
 */
function escenaRoque(tuya: TipoInicial | undefined): Variante {
  const lineas: Linea[] = [
    { quien: 'Pescador', texto: '¿Te acuerdas de mí? El del muelle de Arrecife. Llevo tiempo siguiéndote.' },
    { quien: 'Pescador', texto: 'Te voy a contar una leyenda que me contaron de niño. No sé si será verdad…' },
    { quien: 'Pescador', texto: 'Hace siglos, seis pueblos peleaban en círculo por las islas, cada uno guiado por una leyenda.' },
    { quien: 'Pescador', texto: 'Para acabar con la guerra, las leyendas y las ancestrales hicieron el Sello: un aparato de piedra y metal con trece círculos.' },
    { quien: 'Pescador', texto: 'Siete círculos son las pintaderas, una por isla. Los otros seis son de las leyendas.' },
    { quien: 'Pescador', texto: 'Con el Sello completo se abre el corazón del Teide. Allí se celebra la Liga y se renueva el pacto.' },
    { quien: 'Pescador', texto: '…Ahora ya lo sé: eres el elegido.' },
  ];
  if (tuya) {
    const r = repartoReliquias(tuya).roque;
    lineas.push(
      { quien: 'Pescador', texto: `Ya es hora de que sepas quién soy. Me llamo Tanausú. Hace cincuenta años, el elegido de ${PUEBLOS[tuya].nombre} fui yo.` },
      { quien: 'Don Tanausú', texto: 'Mi compañera de entonces era la leyenda de nuestro pueblo. La tuya es su nieta: por eso te mira como me miraba ella a mí.' },
      { quien: 'Don Tanausú', texto: `Los círculos de las leyendas se encienden con las seis reliquias. Esta me la dio el elegido de ${PUEBLOS[r].nombre} cuando nos despedimos.` },
      { texto: `(Don Tanausú saca de la chaqueta la ${RELIQUIAS[r].nombre.toLowerCase()}. ${RELIQUIAS[r].descripcion})` },
      { quien: 'Don Tanausú', texto: 'Ahora es tuya. Yo ya no tengo edad para encender nada.' },
      { texto: `Recibes la reliquia: ${RELIQUIAS[r].nombre}.` },
    );
  }
  const quien = tuya ? 'Don Tanausú' : 'Pescador';
  lineas.push(
    { quien, texto: 'Mira al sur, entre las nubes. ¿Ves esa sombra? Es El Hierro, la isla que no sale en los mapas. Allí está la última pintadera.' },
    { quien, texto: 'Te llevaré en mi barca. Cuando el mar de nubes se abra, nos vamos.' },
  );
  // La reliquia la da `reliquiasDebidas` (pueblos.ts) al cumplirse «senor-roque».
  return { ...(tuya ? { inicial: tuya } : {}), sin: 'senor-roque', dialogo: { lineas, efecto: { condicion: 'senor-roque' } } };
}

export const GUION_ISLA6: Guion = {
  // El barco: a cualquier isla que ya hayas abierto (Valle Gran Rey incluida).
  'marinero-santacruzpalma': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a Santa Cruz de La Palma! Este barco te lleva a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'enfermera-santacruzpalma': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Palma, la isla bonita. Si subes a Los Tilos, vuelve a vernos: el bosque cansa a las criaturas.' }] } },
  ],
  'tendero-santacruzpalma': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Lo que no encuentres aquí, en Garafía tampoco. Así que llévatelo ya.' }] } },
  ],
  'enfermera-tilos': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al centro de visitantes de Los Tilos. Descansa: queda mucho bosque hasta Garafía.' }] } },
  ],
  'enfermera-garafia': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Garafía. Después de Los Tilos, todo el mundo llega aquí con las criaturas dormidas.' }] } },
  ],
  'tendero-garafia': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Aquí arriba todo llega en guagua y tarda, pero llega. ¿Qué te pongo?' }] } },
  ],
  // El barco de Tazacorte, el puerto del oeste: también a cualquier isla abierta.
  'marinero-llanos': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido al puerto de Tazacorte! Desde aquí también zarpo a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'enfermera-llanos': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Los Llanos. Si vas a la Caldera, descansa antes: allí arriba solo hay un refugio pequeño.' }] } },
  ],
  'tendero-llanos': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Plátanos no vendo, que para eso están las plantaciones. Lo demás, todo.' }] } },
  ],
  'enfermera-caldera': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al refugio de la Caldera. Aquí curamos a los que bajan del sendero y a los que suben.' }] } },
  ],
  'tendero-caldera': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: 'Todo lo que ves subió a lomos de mulo. Por eso no regateo.' }] } },
  ],
  'enfermera-fuencaliente': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Fuencaliente. Cuidado con el malpaís: las piedras queman las patas de las criaturas.' }] } },
  ],
  // El señor que te vigila (HISTORIA.md, parte 6): el pescador del muelle de Arrecife, en el mirador del Roque,
  // tras la penúltima medalla. Su nombre (Don Tanausú), de quién
  // desciende tu compañera y las reliquias, del autor (HISTORIA.md, 2026-12-15 y 16); cómo cruza su barca el mar de
  // nubes, aún no. El Hierro (isla 7) aún no existe: la barca espera y `isla6-completada` no se cumple.
  'viejo-roque': [
    ...(Object.keys(PUEBLOS) as TipoInicial[]).map(escenaRoque),
    escenaRoque(undefined),
    {
      dialogo: {
        lineas: [{ quien: 'Don Tanausú', texto: 'La barca está lista. Cuando el mar de nubes se abra, cruzaremos a El Hierro. Descansa mientras tanto.' }],
      },
    },
  ],
  // El gimnasio de Planta (gimnasio-caldera.ts): el vigilante y los jardineros que dan las semillas.
  'vigilante-caldera': [
    {
      sin: 'gimnasio6-vencido',
      dialogo: {
        lineas: [
          { quien: 'Vigilante', texto: '¡Bienvenido al gimnasio de la Caldera! Aquí los cauces no se saltan: se cruzan por puentes de raíces.' },
          { quien: 'Vigilante', texto: 'Los jardineros te dan semillas, de una en una. En cada cauce hay dos tierras negras: una sigue adelante y la otra lleva a un rincón.' },
          { quien: 'Vigilante', texto: 'A lo de Planta le hacen daño lo Infernal, lo Aire, el Hielo, lo Bicho y el Veneno.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Vigilante', texto: '¡Campeón de la Caldera! Hasta los pinos se apartan a tu paso.' }] } },
  ],
  'jardinero-caldera-1': [
    { con: 'semilla', dialogo: { lineas: [{ quien: 'Jardinero', texto: 'Ya llevas una semilla. Ponte delante de la tierra negra del cauce y plántala.' }] } },
    {
      dialogo: {
        lineas: [
          { quien: 'Jardinero', texto: 'Este cauce baja de las cumbres. Mira las dos tierras negras de enfrente: una te lleva al aprendiz; la otra, a un rincón.' },
          { quien: 'Jardinero', texto: 'Toma una semilla. Plántala en la tierra negra y, a los tres pasos, brotará un puente de raíces.' },
        ],
        efecto: { condicion: 'semilla' },
      },
    },
  ],
  'jardinero-caldera-2': [
    { con: 'semilla', dialogo: { lineas: [{ quien: 'Jardinero', texto: 'Ya llevas una semilla. Ponte delante de la tierra negra del cauce y plántala.' }] } },
    {
      dialogo: {
        lineas: [
          { quien: 'Jardinero', texto: 'Más arriba, otro cauce. Si te equivocas de tierra, vuelve: semillas no me faltan.' },
          { quien: 'Jardinero', texto: 'Toma una semilla. Plántala en la tierra negra y, a los tres pasos, brotará un puente de raíces.' },
        ],
        efecto: { condicion: 'semilla' },
      },
    },
  ],
  'jardinero-caldera-3': [
    { con: 'semilla', dialogo: { lineas: [{ quien: 'Jardinero', texto: 'Ya llevas una semilla. Ponte delante de la tierra negra del cauce y plántala.' }] } },
    {
      dialogo: {
        lineas: [
          { quien: 'Jardinero', texto: 'El último cauce. Al otro lado esperan el último aprendiz y la líder.' },
          { quien: 'Jardinero', texto: 'Toma una semilla. Plántala en la tierra negra y, a los tres pasos, brotará un puente de raíces.' },
        ],
        efecto: { condicion: 'semilla' },
      },
    },
  ],
  // El 2 contra 2 del Teneguía (entrenadores-isla6.ts): los vulcanólogos y el farero, que va contigo.
  'vulcanologa-teneguia': [
    {
      con: 'vencido:vulcanologa-teneguia',
      sin: 'disco-teneguia',
      dialogo: {
        lineas: [
          { quien: 'Vulcanóloga', texto: 'Toma, te lo has ganado. Grabamos en él el rugido del Teneguía en 1971.' },
          { quien: 'Vulcanóloga', texto: 'Cualquier criatura puede aprenderlo, y el disco no se gasta.' },
          { texto: 'Recibes el Disco de Estruendo (para siempre).' },
        ],
        efecto: { condicion: 'disco-teneguia', objeto: 'disco-estruendo-siempre' },
      },
    },
    { con: 'vencido:vulcanologa-teneguia', dialogo: { lineas: [{ quien: 'Vulcanóloga', texto: 'Ya puedes acercarte a la boca del volcán cuando quieras. Sin tocar, ¿eh?' }] } },
    {
      sin: 'listo:vulcanologa-teneguia',
      dialogo: {
        lineas: [
          { quien: 'Vulcanóloga', texto: 'Alto. Medimos el Teneguía: es el volcán más joven de esta punta, y todavía respira.' },
          { quien: 'Vulcanóloga', texto: 'Al malpaís solo dejamos pasar por parejas, y a quien sepa cuidarse. Lo comprobamos luchando: dos contra dos.' },
          { quien: 'Farero', texto: '¡Yo voy contigo! Llevo años queriendo ganarles a estos dos.' },
        ],
        pregunta: { quien: 'Vulcanóloga', texto: '¿Os atrevéis? Si antes queréis curaros, el refugio está en el pueblo.' },
        siPorDefecto: true,
        efecto: { condicion: 'listo:vulcanologa-teneguia' },
        tras: [{ quien: 'Vulcanóloga', texto: '¡Bien! Que tiemble el malpaís.' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Vulcanóloga', texto: '¿Listos? El farero ya está calentando.' }] } },
  ],
  'vulcanologo-teneguia': [{ dialogo: { lineas: [{ quien: 'Vulcanólogo', texto: 'Ella decide quién pasa. Yo solo apunto los temblores.' }] } }],
};
