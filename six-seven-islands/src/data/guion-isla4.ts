// Diálogos de la isla 4, Tenerife (2026-11-30), por id de personaje (src/core/guion.ts). Los
// personajes sin diálogo aquí dicen su `frase` del mapa.

import type { Guion, Variante } from '../core/guion';
import type { Condicion } from '../core/mundo';
import { PUEBLOS, puebloQueTePersigue, RELIQUIAS, type TipoInicial } from './pueblos';

export const GUION_ISLA4: Guion = {
  'marinero-santacruz': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a Santa Cruz de Tenerife! Este barco te lleva a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'enfermera-santacruz': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al refugio de Santa Cruz. Desde aquí se ve el Teide los días claros.' }] } },
  ],
  'tendero-santacruz': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Si vas para el monte, llévate pociones: en Anaga la niebla cansa.' }] } },
  ],
  // El mostrador de discos de técnicas (D4): al acabar de hablar, abre su tienda.
  'dependienta-discos': [
    {
      dialogo: {
        lineas: [
          { quien: 'Dependienta', texto: '¡Bienvenido al mostrador de discos! Cada disco enseña un ataque a las criaturas de su tipo.' },
          { quien: 'Dependienta', texto: 'Los hay de un uso y para siempre, que cuestan el triple pero no se gastan nunca. En todo el archipiélago, solo los vendemos aquí.' },
        ],
      },
    },
  ],
  'enfermera-laguna': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Laguna. Antes de subir a Anaga, deja a tu equipo como nuevo.' }] } },
  ],
  'tendero-laguna': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Los estudiantes me lo compran todo antes de los exámenes. Aún queda algo.' }] } },
  ],
  'enfermera-puerto': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al Puerto de la Cruz. Antes del gimnasio de Agua, deja a tu equipo como nuevo.' }] } },
  ],
  'tendero-puerto': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Para el gimnasio, pociones: los de Agua aguantan mucho.' }] } },
  ],
  // El gimnasio de Agua: el vigilante y los jueces de cada regata (gimnasio-agua.ts).
  'vigilante-agua': [
    {
      sin: 'gimnasio4-vencido',
      dialogo: {
        lineas: [
          { quien: 'Vigilante', texto: '¡Bienvenido al gimnasio de Agua! Aquí, cada piscina se cruza en barquillo, en regata contra un aprendiz.' },
          { quien: 'Vigilante', texto: 'El barquillo va solo: tú llevas el rumbo con las flechas. Las rocas te paran en seco; las olas te empujan.' },
          { quien: 'Vigilante', texto: 'Si ganas, llegas a la roca del aprendiz y lucháis. Si pierdes, a intentarlo otra vez. A lo de Agua le hacen daño lo Eléctrico y las Plantas.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Vigilante', texto: '¡Campeón del Puerto! Las regatas ya no tienen secretos para ti.' }] } },
  ],
  'juez-agua-1': [
    {
      sin: 'vencido:aprendiz-agua-1',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'Esta es la piscina más tranquila: pocas rocas y alguna ola.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Izquierda y derecha para el rumbo.' },
        siPorDefecto: true,
        efecto: { regata: 'tramo-1' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
  'juez-agua-2': [
    {
      sin: 'vencido:aprendiz-agua-2',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'En esta piscina hay boyas y remolinos: las boyas frenan y los remolinos te arrastran al centro.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Izquierda y derecha para el rumbo.' },
        siPorDefecto: true,
        efecto: { regata: 'tramo-2' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
  'juez-agua-3': [
    {
      sin: 'vencido:aprendiz-agua-3',
      dialogo: {
        lineas: [{ quien: 'Juez', texto: 'La última piscina: estrecha, con rocas, boyas y remolinos. El aprendiz no perdona.' }],
        pregunta: { quien: 'Juez', texto: '¿Sales a la regata? Izquierda y derecha para el rumbo.' },
        siPorDefecto: true,
        efecto: { regata: 'tramo-3' },
        tras: [{ quien: 'Juez', texto: '¡Preparados…!' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Juez', texto: 'Esta regata ya la ganaste. La pasarela de la derecha está abierta.' }] } },
  ],
  // La guagua 111 al sur (fase 3): sale de Santa Cruz cuando has terminado la rama del norte.
  'conductor-guagua': [
    {
      sin: 'vencido:mago-tegueste',
      dialogo: {
        lineas: [
          { quien: 'Conductor', texto: 'La guagua 111 baja al sur por la autopista, parando en cada pueblo, hasta Los Cristianos.' },
          { quien: 'Conductor', texto: 'Hoy no sale: un desprendimiento ha cortado la autopista. Hay piedras como casas.' },
          { quien: 'Conductor', texto: 'Dicen que el mago de Tegueste, el de la romería, las aparta con sus criaturas. Pero solo ayuda a quien le gana.' },
        ],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: '¡La 111 ya sale! Baja por la autopista del sur y para en cada pueblo.' }],
        pregunta: { quien: 'Conductor', texto: '¿Te subes? La primera parada es Radazul.' },
        efecto: { guagua: 'radazul', condicion: 'guagua-sur' },
        tras: [{ quien: 'Conductor', texto: '¡Agárrate, que la autopista tiene curvas!' }],
      },
    },
  ],
  // En cada parada, el conductor lleva a la siguiente cuando has terminado la zona (el último
  // entrenador); si no, solo de vuelta a Santa Cruz.
  'conductor-radazul': [
    {
      sin: 'vencido:instructora-radazul',
      dialogo: {
        lineas: [
          { quien: 'Conductor', texto: 'Parada de Radazul. La guagua sigue hacia Abades en cuanto hayas buceado con la instructora del club.' },
          { quien: 'Conductor', texto: 'Mientras, si quieres, te llevo de vuelta a Santa Cruz.' },
        ],
        pregunta: { quien: 'Conductor', texto: '¿Vuelves a Santa Cruz?' },
        efecto: { guagua: 'santacruz' },
        tras: [{ quien: 'Conductor', texto: '¡Arriba, que salimos!' }],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: '¿Ya has buceado con la instructora? Pues seguimos hacia el sur.' }],
        pregunta: { quien: 'Conductor', texto: '¿Te llevo a Abades?' },
        efecto: { guagua: 'abades' },
        tras: [{ quien: 'Conductor', texto: 'Siguiente parada: Abades. Agárrate.' }],
      },
    },
  ],
  'conductor-abades': [
    {
      sin: 'vencido:guardesa-abades',
      dialogo: {
        lineas: [
          { quien: 'Conductor', texto: 'Parada de Abades. La guagua sigue hacia Buzanada cuando hayas hablado con la guardesa, en la playa.' },
          { quien: 'Conductor', texto: 'Si quieres, te llevo de vuelta a Radazul.' },
        ],
        pregunta: { quien: 'Conductor', texto: '¿Vuelves a Radazul?' },
        efecto: { guagua: 'radazul' },
        tras: [{ quien: 'Conductor', texto: '¡Vámonos!' }],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: 'La guardesa te ha dejado seguir, ¿eh? Pues arriba, que subimos al interior.' }],
        pregunta: { quien: 'Conductor', texto: '¿Te llevo a Buzanada?' },
        efecto: { guagua: 'buzanada' },
        tras: [{ quien: 'Conductor', texto: 'Siguiente parada: Buzanada.' }],
      },
    },
  ],
  'conductor-buzanada': [
    {
      sin: 'vencido:pastor-buzanada',
      dialogo: {
        lineas: [
          { quien: 'Conductor', texto: 'Parada de Buzanada. La guagua baja a Los Cristianos cuando hayas hablado con el pastor, junto al corral.' },
          { quien: 'Conductor', texto: 'Si quieres, te llevo de vuelta a Abades.' },
        ],
        pregunta: { quien: 'Conductor', texto: '¿Vuelves a Abades?' },
        efecto: { guagua: 'abades' },
        tras: [{ quien: 'Conductor', texto: '¡Vámonos!' }],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: 'Última bajada: Los Cristianos, el puerto del sur.' }],
        pregunta: { quien: 'Conductor', texto: '¿Te llevo a Los Cristianos?' },
        efecto: { guagua: 'cristianos' },
        tras: [{ quien: 'Conductor', texto: 'Siguiente y última parada: Los Cristianos.' }],
      },
    },
  ],
  'conductor-cristianos': [
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: 'Final de la 111. Desde aquí vuelvo al norte, parando en todos los pueblos.' }],
        pregunta: { quien: 'Conductor', texto: '¿Vuelves a Buzanada?' },
        efecto: { guagua: 'buzanada' },
        tras: [{ quien: 'Conductor', texto: '¡Arriba!' }],
      },
    },
  ],
  // El barco a la siguiente isla: no sale hasta terminar Tenerife (ISLA-4.md). La Gomera (isla 5)
  // aún no existe: tras el Teide, el barco «saldrá pronto».
  'marinero-cristianos': [
    {
      sin: 'sello-visto',
      dialogo: {
        lineas: [
          { quien: 'Marinero', texto: 'Este barco va a La Gomera, la isla de enfrente.' },
          { quien: 'Marinero', texto: 'El capitán dice que nadie se va de Tenerife sin subir al Teide. Cuando lo hayas visto de cerca, zarpamos.' },
        ],
      },
    },
    {
      sin: 'isla4-completada',
      dialogo: {
        lineas: [
          { quien: 'Marinero', texto: '¿Has visto la puerta del Teide? Dicen que nadie la abre desde hace años.' },
          { quien: 'Marinero', texto: 'Hace buen tiempo: el barco sale hacia La Gomera cuando tú digas.' },
        ],
        pregunta: { quien: 'Marinero', texto: '¿Subes al barco?' },
        efecto: { viaje: 5, condicion: 'isla4-completada' },
        tras: [{ quien: 'Marinero', texto: '¡Pues arriba! Rumbo a San Sebastián.' }],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: 'El barco sale cuando tú digas, a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  // Las Cañadas: la puerta del Sello, el líder de Agua y la silueta (HISTORIA.md).
  'lider-agua-teide': [
    {
      dialogo: {
        lineas: [
          { quien: 'Líder de Agua', texto: '¡Has llegado hasta aquí! Esta es la puerta del Sello. Dicen que dentro del Teide está la Liga.' },
          { quien: 'Líder de Agua', texto: 'Nadie entra desde hace años: falta una pieza, la de El Hierro, la isla que no sale en los mapas.' },
          { quien: 'Líder de Agua', texto: 'Cuando juntes todas las pintaderas, quizás se abra. Baja a Los Cristianos: el barco a La Gomera te espera.' },
        ],
      },
    },
  ],
  'silueta-teide': [
    {
      dialogo: {
        lineas: [
          { quien: 'Silueta', texto: 'Así que has llegado hasta la puerta. Bien… muy bien.' },
          { quien: 'Silueta', texto: 'Sigue juntando pintaderas. Cuando estén todas, aquí nos veremos.' },
          { texto: 'La silueta se aleja entre las piedras de colores y desaparece.' },
        ],
        efecto: { condicion: 'sello-visto' },
      },
    },
  ],
  'conductor-canadas': [
    {
      dialogo: {
        lineas: [{ quien: 'Conductor', texto: 'La guagua del Teide baja a Los Cristianos, donde sale el barco.' }],
        pregunta: { quien: 'Conductor', texto: '¿Bajas a Los Cristianos?' },
        efecto: { guagua: 'cristianos' },
        tras: [{ quien: 'Conductor', texto: 'Agárrate, que la bajada tiene muchas curvas.' }],
      },
    },
  ],
  'enfermera-canadas': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido al refugio de Las Cañadas. Aquí arriba el aire es fino: descansa bien.' }] } },
  ],
  'enfermera-cristianos': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Los Cristianos. Antes de subir al Teide, deja a tu equipo como nuevo.' }] } },
  ],
  'tendero-cristianos': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Para la subida al Teide, abrigo y pociones: arriba hace frío y las criaturas son duras.' }] } },
  ],
  'enfermera-buzanada': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Buzanada. Aquí paran todos los que van al sur: descansa, que lo que viene es largo.' }] } },
  ],
  'tendero-buzanada': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Última tienda antes de la costa del sur. Llévate lo que necesites.' }] } },
  ],
  'enfermera-radazul': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Radazul. Si buceas mucho, vuelve a que te miremos: el agua cansa más de lo que parece.' }] } },
  ],
  'tendero-radazul': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Para bucear, pociones. Las criaturas del fondo pegan fuerte.' }] } },
  ],
  // El 2 contra 2 de Chinamada (entrenadores-isla4.ts): los soldados cavan y la vecina va contigo.
  'soldado-chinamada-1': [
    {
      sin: 'listo:soldado-chinamada-1',
      dialogo: {
        lineas: [
          { quien: 'Soldado de {rama}', texto: '¿Otra vez tú? Lárgate: aquí no hay nada que ver.' },
          { texto: '(Junto a las casas-cueva, los dos soldados han abierto un agujero en la roca. Dentro, algo brilla.)' },
          { quien: 'Vecina de Chinamada', texto: '¡Están cavando en nuestras cuevas! Ahí guardaban los antiguos lo que más querían.' },
          { quien: 'Vecina de Chinamada', texto: 'Sola no puedo con los dos. Contigo, sí: ¡yo también lucho!' },
        ],
        pregunta: { quien: 'Soldado de {rama}', texto: '¿Dos contra dos? Si antes quieres curarte, la aguadora está monte arriba.' },
        siPorDefecto: true,
        efecto: { condicion: 'listo:soldado-chinamada-1' },
        tras: [{ quien: 'Soldado de {rama}', texto: '¡Pues venga! Lo que hay en esa roca es de nuestro pueblo.' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Soldado de {rama}', texto: '¿Vienes o no? Tenemos prisa.' }] } },
  ],
  'soldado-chinamada-2': [{ dialogo: { lineas: [{ quien: 'Soldado de {rama}', texto: 'Habla con mi compañera, que es la que manda.' }] } }],
  'vecina-chinamada': [
    // Al echarlos, la reliquia que desenterraban: la de su pueblo, que depende de tu inicial (pueblos.ts).
    ...(Object.keys(PUEBLOS) as TipoInicial[]).map((tuya): Variante => {
      const suyo = puebloQueTePersigue(tuya);
      return {
        inicial: tuya,
        con: 'vencido:soldado-chinamada-1',
        sin: `reliquia:${suyo}` as Condicion,
        dialogo: {
          lineas: [
            { quien: 'Vecina de Chinamada', texto: '¡Se han ido! Y lo que buscaban sigue en el agujero…' },
            { texto: `(La vecina mete la mano en la roca y saca la ${RELIQUIAS[suyo].nombre.toLowerCase()}. ${RELIQUIAS[suyo].descripcion})` },
            { quien: 'Vecina de Chinamada', texto: `Es de ${PUEBLOS[suyo].nombre}. Los antiguos la escondieron aquí para que nadie la usara contra los otros pueblos.` },
            { quien: 'Vecina de Chinamada', texto: 'Llévatela tú. Mi abuela decía que las seis reliquias juntas encienden los círculos de las leyendas.' },
            { texto: `Recibes la reliquia: ${RELIQUIAS[suyo].nombre}.` },
          ],
          efecto: { condicion: `reliquia:${suyo}` as Condicion },
        },
      };
    }),
    { con: 'vencido:soldado-chinamada-1', dialogo: { lineas: [{ quien: 'Vecina de Chinamada', texto: 'Guarda bien esa reliquia. Aquí ya no vuelven: les hemos dado un buen susto.' }] } },
    {
      con: 'sello-visto',
      dialogo: {
        lineas: [
          { quien: 'Vecina de Chinamada', texto: '¡Hay dos soldados cavando junto a las casas-cueva! Llevan uniforme, como los que andan por las islas.' },
          { quien: 'Vecina de Chinamada', texto: 'Si vas a echarlos, voy contigo. Habla con ellos.' },
        ],
      },
    },
  ],
};
