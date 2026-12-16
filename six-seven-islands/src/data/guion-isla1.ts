// Diálogos de la isla 1, Lanzarote, por id de personaje (src/core/guion.ts). Contenido propio.
// Las seis leyendas guiaban seis naciones enfrentadas en círculo (autor, 2026-11-13; la sexta y el
// círculo estricto, 2026-12-08): la planta odia al fuego, el fuego ataca a la roca, la roca tapa los
// jameos del agua, el agua lucha con la sal eléctrica, la electricidad con la tierra y la tierra con
// la planta. Textos provisionales hasta la historia del autor
// (PROMPT-HISTORIA.md). Los personajes sin diálogo aquí dicen su `frase` del mapa.

import type { Dialogo, Guion, Linea } from '../core/guion';
import { PUEBLOS, RELIQUIAS, type TipoInicial } from './pueblos';

const DOCTORA = 'Doctora';

/** La historia de cada leyenda, la que cuenta su estatua. */
const HISTORIA: Record<string, readonly Linea[]> = {
  planta: [
    { texto: 'Una placa dice: «La leyenda verde vivía en los hoyos de picón, donde la vid crece sin apenas lluvia».' },
    { texto: '«Cuando el volcán cubrió la isla de ceniza, hizo brotar la vida otra vez entre la lava».' },
    { texto: '«Su pueblo odiaba al de la leyenda infernal, que sepultó sus campos bajo el fuego».' },
  ],
  agua: [
    { texto: 'Una placa dice: «La leyenda del agua dormía en los jameos, las cuevas de lava donde entra el mar».' },
    { texto: '«Traía la humedad del océano a una isla casi sin lluvia, y apagaba las coladas al llegar a la costa».' },
    { texto: '«Su pueblo luchó contra el de la leyenda eléctrica, que encerraba el mar en sus salinas para robarle la sal».' },
  ],
  infernal: [
    { texto: 'Una placa dice: «La leyenda infernal nació bajo las Montañas del Fuego, donde la tierra aún quema».' },
    { texto: '«Durante seis años hizo arder la isla y la hizo crecer hacia el mar».' },
    { texto: '«Su pueblo, el más agresivo, atacó sin descanso al de la leyenda de roca, que sepultaba sus coladas».' },
  ],
  roca: [
    { texto: 'Una placa dice: «La leyenda de roca dormía en el risco del norte, el acantilado más alto de la isla».' },
    { texto: '«Cuando una colada bajaba hacia los pueblos, se ponía delante y la sepultaba bajo su caparazón de piedra».' },
    { texto: '«Su pueblo avanzaba sin descanso: cada colada enfriada tapaba los jameos del pueblo de la leyenda del agua».' },
  ],
  // La quinta (autor, 2026-11-13): de tierra, y al evolucionar también espectral.
  tierra: [
    { texto: 'Una placa dice: «La leyenda de tierra vivía bajo los campos y las aldeas que sepultó el volcán».' },
    { texto: '«Cuando la lava enterró los pueblos, se quedó con ellos. Dicen que aún se oyen sus pasos bajo el picón».' },
    { texto: '«Su pueblo luchó contra el de la leyenda verde, que cavaba sus hoyos de vid en la tierra de los sepultados».' },
  ],
  // La sexta (autor, 2026-12-08): el ornitorrinco, eléctrico, y al evolucionar también de oscuridad.
  electrico: [
    { texto: 'Una placa dice: «La leyenda eléctrica vivía en las salinas del sur, donde el mar se queda quieto entre muros de piedra».' },
    { texto: '«En las noches de tormenta llenaba el agua salada de chispas azules, y la sal brillaba hasta el amanecer».' },
    { texto: '«Su pueblo luchó contra el de la leyenda de tierra, que enterraba sus salinas bajo el picón».' },
  ],
};

const NOMBRE_TIPO: Record<string, string> = { planta: 'Planta', agua: 'Agua', infernal: 'Infernal', roca: 'Roca', tierra: 'Tierra', electrico: 'Eléctrico' };

/** La estatua: su historia y, mientras no se haya elegido, la pregunta para elegirla. */
function estatua(tipo: string): Guion[string] {
  const elegir: Dialogo = {
    lineas: HISTORIA[tipo],
    pregunta: { texto: `¿Eliges a la criatura de tipo ${NOMBRE_TIPO[tipo]} como compañera?` },
    efecto: { condicion: 'inicial-elegida', inicial: tipo },
    tras: [
      { quien: DOCTORA, texto: '¡Buena elección! Su descendiente es todavía una cría, pero tiene el mismo carácter.' },
      // D8 (2026-12-05): la cría olfatea tu mano y recula; se acurruca después, con el anciano.
      { texto: 'Le tiendes la mano. La cría la olfatea con cuidado… y da un respingo hacia atrás.', gesto: 'recelo' },
      { quien: DOCTORA, texto: 'Vaya… todavía no se fía de ti. Al principio les pasa a todas. El anciano del pueblo te ayudará.' },
      { texto: 'Ya puedes salir de Playa Blanca.' },
    ],
  };
  // Sin haber desayunado con tu amigo (y haberle puesto nombre), no se elige: la doctora te manda al bar
  // (autor, 2026-12-14: «el protagonista puede elegir el inicial sin hablar con su colega y ponerle nombre»).
  const antes: Dialogo = {
    lineas: [...HISTORIA[tipo], { quien: DOCTORA, texto: '¡Eh, sin prisas! ¿Y tu amigo? Id a desayunar primero al bar de la plaza: las compañeras se eligen con calma.' }],
  };
  return [
    { sin: 'inicial-elegida', con: 'amigo-conocido', dialogo: elegir },
    { sin: 'inicial-elegida', dialogo: antes },
    { dialogo: { lineas: HISTORIA[tipo] } },
  ];
}

/** Lo que el anciano cuenta de la abuela de cada inicial. */
const ABUELA: Record<string, string> = {
  planta: 'Su abuela, la leyenda verde, tardó siglos en confiar en la gente. Solo respetaba a quien cavaba un hoyo en el picón y plantaba una vid.',
  agua: 'Su abuela, la leyenda del agua, solo visitaba a quien cuidaba cada gota. A quien la malgastaba, no le volvía a hablar.',
  infernal: 'Su abuela, la leyenda infernal, era orgullosa como el volcán. Solo respetaba a quien no huía cuando la tierra temblaba.',
  roca: 'Su abuela, la leyenda de roca, era terca como el risco. Solo se movía por quien tenía paciencia para esperarla.',
  tierra: 'Su abuela, la leyenda de tierra, era callada como un campo en invierno. Solo se dejaba ver por quien sabía escuchar el suelo.',
  electrico: 'Su abuela, la leyenda eléctrica, era desconfiada como un bicho de la noche. Solo se acercaba a quien no le tenía miedo a la tormenta.',
};

/** El anciano te da la reliquia de tu pueblo y te dice qué es. */
function reliquiaDelAnciano(tipo: TipoInicial): Linea[] {
  const r = RELIQUIAS[tipo];
  return [
    { quien: 'Anciano', texto: `Y esto también es tuyo. Es la ${r.nombre.toLowerCase()}: la reliquia de tu pueblo. Una rama la robó hace años, y yo se la quité.` },
    { quien: 'Anciano', texto: 'Hay seis reliquias, una por pueblo. Juntas encienden los círculos de las leyendas. No te encontrarás otra en mucho tiempo: guárdala bien.' },
    { texto: `Recibes la reliquia: ${r.nombre}.` },
  ];
}

function anciano(tipo: string | undefined): Dialogo {
  return {
    lineas: [
      { quien: 'Anciano', texto: 'Esa criatura no te hace caso, ¿verdad? Siéntate, que te cuento su historia.' },
      { quien: 'Anciano', texto: tipo ? ABUELA[tipo] : 'Las seis leyendas eran orgullosas. Ninguna obedecía a quien no la conocía.' },
      { quien: 'Anciano', texto: 'Háblale de lo que te importa. Verás como poco a poco te escucha.' },
      { quien: 'Anciano', texto: 'Yo defendí a tu pueblo cuando era joven. Hubo otros elegidos antes que tú… y uno sigue vivo.' },
      // La primera reliquia (HISTORIA.md, autor 2026-12-15): la de tu pueblo, que estuvo en manos de una rama.
      // La condición la da `reliquiasDebidas` (pueblos.ts) al cumplirse «anciano».
      ...(tipo ? reliquiaDelAnciano(tipo as TipoInicial) : []),
      { quien: 'Anciano', texto: 'Y toma este pase. Sin él, en el parque no dejan subir a las Montañas del Fuego.' },
      { texto: 'Recibes el Pase de las Montañas del Fuego.' },
      { texto: 'Tu compañera se te acerca despacio y se acurruca contra tus piernas. Ahora sí te hace caso.', gesto: 'carino' },
    ],
    efecto: { condicion: 'anciano' },
  };
}

/** La primera aparición de tu rama enemiga y de la silueta de su jefe (HISTORIA.md). */
const ESCENA_SOLDADOS = [
  {
    dialogo: {
      lineas: [
        { quien: 'Soldado de {rama}', texto: 'Jefe, ha salido un nuevo elegido de {inicial}. Con una cría preciosa, por cierto.' },
        { quien: 'Silueta', texto: 'Lo sé. Dejadlo crecer. Necesitaremos sus pintaderas… y a su compañera.' },
        { quien: 'Soldado de {rama}', texto: '¡Es él! …El jefe ha dicho que lo dejemos crecer. ¡Retirada, que todavía es pequeño!' },
        { texto: 'Los tres desaparecen entre las coladas.' },
      ],
      efecto: { condicion: 'soldados-fuego' as const },
    },
  },
];

export const GUION_ISLA1: Guion = {
  // El que pone motes (PLAN-INTERIORES.md, paso 2): en una casa de Arrecife.
  'vecino-capital-1': [
    {
      dialogo: {
        lineas: [
          { quien: 'Señor de los motes', texto: '¡Pasa, pasa! Yo me dedico a ponerles nombre a las criaturas. Un buen mote las hace más tuyas.' },
        ],
        pregunta: { quien: 'Señor de los motes', texto: '¿Le cambias el nombre a alguna?' },
        siPorDefecto: true,
        efecto: { servicio: 'motes' },
      },
    },
  ],
  doctora: [
    // Tras elegir, lo primero: las partidas guardadas de antes no tienen «amigo-conocido».
    {
      con: 'inicial-elegida',
      dialogo: {
        lineas: [{ quien: DOCTORA, texto: 'Cuida bien de tu compañera. Si no te hace caso, no te enfades: el anciano del pueblo conoce su historia mejor que nadie.' }],
      },
    },
    {
      sin: 'amigo-conocido',
      dialogo: {
        lineas: [
          { quien: DOCTORA, texto: '¡Buenos días! Tú debes de ser {nombre}. ¿Y tu amigo? Me dijeron que veníais los dos.' },
          { quien: DOCTORA, texto: 'Id a desayunar primero al bar de la plaza. Las seis compañeras no se van a mover de aquí.' },
        ],
      },
    },
    {
      sin: 'inicial-elegida',
      dialogo: {
        lineas: [
          { quien: DOCTORA, texto: '¡Por fin llegas! Soy la doctora del museo de las seis leyendas.' },
          { quien: DOCTORA, texto: 'Hace siglos, seis criaturas guiaban a seis pueblos. Hoy sus descendientes esperan compañía.' },
          { quien: DOCTORA, texto: 'Dicen que cada leyenda escoge a un elegido por generación. Hoy, alguna te escogerá a ti.' },
          { quien: DOCTORA, texto: 'Bajo las estatuas hay una inscripción antigua: «Siete pintaderas y seis leyendas: así se abre la montaña».' },
          { quien: DOCTORA, texto: 'Nadie sabe qué significa. Acércate a las estatuas, lee su historia y elige. Tómate tu tiempo.' },
        ],
      },
    },
  ],
  'estatua-planta': estatua('planta'),
  'estatua-agua': estatua('agua'),
  'estatua-infernal': estatua('infernal'),
  'estatua-roca': estatua('roca'),
  'estatua-tierra': estatua('tierra'),
  'estatua-electrico': estatua('electrico'),
  informatico: [
    {
      sin: 'inicial-elegida',
      dialogo: { lineas: [{ quien: 'Informático', texto: 'Estoy pasando al ordenador todo lo que se sabe de las criaturas de la isla. ¡Hay más de las que crees!' }] },
    },
    {
      dialogo: { lineas: [{ quien: 'Informático', texto: 'Cada criatura nueva que veas se apuntará sola. Algún día quiero tenerlas todas.' }] },
    },
  ],
  madre: [
    {
      sin: 'inicial-elegida',
      dialogo: {
        lineas: [
          { quien: 'Mamá', texto: '¡{nombre}! ¡Hoy es el día! Pero desayuna antes, que no se elige compañera con el estómago vacío.' },
          { quien: 'Mamá', texto: 'Tu amigo te espera en el bar de la plaza. Luego, la doctora, en el museo de aquí al lado.' },
          { quien: 'Mamá', texto: 'Y no hagas caso de lo que cuentan los viejos del muelle. Pueblos, elegidos… ¡Cuentos!' },
        ],
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: 'Mamá', texto: '¡Qué compañera más bonita! Cuídala mucho.' },
          { quien: 'Mamá', texto: 'Si os cansáis por el camino, en el refugio del pueblo os curan sin cobrar nada.' },
        ],
      },
    },
  ],
  // Montañas del Fuego (HISTORIA.md, parte 2): dos soldados de la rama que te persigue informan a
  // la silueta de su jefe. Al acabar, se retiran y ya no están.
  'soldado-fuego-1': ESCENA_SOLDADOS,
  'soldado-fuego-2': ESCENA_SOLDADOS,
  'silueta-fuego': ESCENA_SOLDADOS,
  // La capital (HISTORIA.md, parte 3). El señor que te vigila no dice quién es: pesca y mira.
  'viejo-muelle': [
    {
      sin: 'gimnasio-vencido',
      dialogo: {
        lineas: [
          { quien: 'Pescador', texto: 'Bonita cría. ¿Sabes de quién desciende?' },
          { quien: 'Pescador', texto: '…Ya lo sabrás. Las leyendas no eligen a cualquiera.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Pescador', texto: 'Esa pintadera te queda bien. Cuídala: hay quien la quiere más que tú.' }] } },
  ],
  // Tu amigo te espera en el muelle al vencer al gimnasio: la revancha.
  'amigo-muelle': [
    {
      dialogo: {
        lineas: [
          { quien: '{amigo}', texto: '¡{nombre}! Te estaba esperando. Has vencido a la líder, ¿eh? Yo también.' },
          { quien: '{amigo}', texto: 'Revancha antes del barco. Si gano, me pido la ventana. ¡Vamos!' },
        ],
      },
    },
  ],
  // El recado del faro: subir con el farero y ver la isla que no sale en los mapas.
  farero: [
    {
      sin: 'faro-visto',
      dialogo: {
        lineas: [
          { quien: 'Farero', texto: 'Esta noche está despejado. ¿Subes conmigo al faro? Desde arriba se ve todo el mar.' },
          { texto: 'Subís por la escalera de caracol. Al oeste, muy lejos, la bruma dibuja una isla.' },
          { quien: 'Farero', texto: 'Esa isla no sale en ningún mapa. Mi abuelo la llamaba «la que se esconde».' },
          { quien: 'Farero', texto: 'Dicen que en Fuerteventura hay una arqueóloga que sabe algo de esas cosas.' },
        ],
        efecto: { condicion: 'faro-visto' },
      },
    },
    { dialogo: { lineas: [{ quien: 'Farero', texto: 'Algunas noches vuelvo a verla. Otras, nada. Como si supiera que la miro.' }] } },
  ],
  // El bar del principio (HISTORIA.md, decidido por el autor el 2026-11-15): tu amigo desayuna un
  // barraquito con un sándwich de pollo desmenuzado. Su nombre lo pones tú al hablarle.
  camarero: [
    {
      sin: 'inicial-elegida',
      dialogo: { lineas: [{ quien: 'Camarero', texto: '¡Buenas! Lo de siempre: barraquito y sándwich de pollo desmenuzado. Tu amigo ya va por el segundo.' }] },
    },
    { dialogo: { lineas: [{ quien: 'Camarero', texto: '¿Ya tienes compañera? ¡Invita la casa! …Es broma. Bueno, el barraquito sí.' }] } },
  ],
  amigo: [
    {
      sin: 'inicial-elegida',
      dialogo: {
        lineas: [
          { quien: '{amigo}', texto: '¡Por fin, {nombre}! ¿Nervioso? Yo no he dormido nada.' },
          { quien: '{amigo}', texto: 'Mi abuela dice que en mi familia siempre se elige la misma leyenda. Ya veremos. Yo elijo lo que me dé la gana.' },
          { quien: '{amigo}', texto: 'Toma, tu entrada del museo. La doctora no deja ver las estatuas sin ella.' },
          { quien: '{amigo}', texto: 'Venga, termina el barraquito, que la doctora nos espera. Ve tú delante, que yo pago.' },
        ],
        efecto: { condicion: 'amigo-conocido' },
      },
    },
    {
      dialogo: {
        lineas: [
          { quien: '{amigo}', texto: '¿Viste mi mensaje? Al final elegí a la de {inicialRival}, como en mi familia.' },
          { quien: '{amigo}', texto: 'Tú entrena, ¿eh? Que la próxima vez que nos veamos, lucharemos.' },
        ],
      },
    },
  ],
  // El mensaje al móvil de tu amigo al salir del museo con tu compañera.
  'mensaje-rival': [
    {
      dialogo: {
        lineas: [
          { quien: 'Mensaje de {amigo}', texto: 'He elegido a la de {inicialRival}. En mi familia siempre la han elegido. Tu leyenda y la mía no se llevaban bien…' },
          { quien: 'Mensaje de {amigo}', texto: 'No te guardo rencor, ¿eh? Pero alguna vez tendremos que luchar. ¡Prepárate!' },
        ],
      },
    },
  ],
  'vecina-casa': [
    {
      dialogo: {
        lineas: [
          { quien: 'Vecina', texto: '¡Hola! Pasa, pasa. En esta isla siempre hay sitio para uno más.' },
          { quien: 'Vecina', texto: 'Dicen que entre la lava de las Montañas del Fuego viven criaturas que no se ven en ningún otro sitio.' },
        ],
      },
    },
  ],
  // Con equipo, «partida» cura y añade «Tu equipo está como nuevo» (probador, 2026-11-12: antes
  // decía también que estaban perfectamente, aunque llegaran agotadas).
  enfermera: [
    {
      sin: 'inicial-elegida',
      dialogo: {
        lineas: [
          { quien: 'Enfermera', texto: 'Te damos la bienvenida al refugio. Aquí cuidamos de tu equipo sin cobrar nada.' },
          { quien: 'Enfermera', texto: 'Cuando tengas criaturas, tráelas y te las dejamos como nuevas.' },
        ],
      },
    },
    {
      dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Te damos la bienvenida al refugio. Aquí cuidamos de tu equipo sin cobrar nada.' }] },
    },
  ],
  // La enfermera del refugio de la capital dice lo mismo que la de La Geria.
  get 'enfermera-capital'() {
    return GUION_ISLA1.enfermera;
  },
  tendero: [
    {
      dialogo: {
        lineas: [{ quien: 'Tendero', texto: '¡Buenas! Poca cosa tengo hasta que llegue el barco, pero lo básico no falta. ¿Qué te pongo?' }],
      },
    },
  ],
  // El vigilante de la entrada del gimnasio: cómo funciona y contra qué es débil la Roca.
  'vigilante-gimnasio': [
    {
      sin: 'gimnasio-vencido',
      dialogo: {
        lineas: [
          { quien: 'Vigilante', texto: '¡Bienvenido al gimnasio de Roca! Lo excavaron dentro de una colada, como los jameos.' },
          { quien: 'Vigilante', texto: 'Los aprendices vigilan el camino. Arriba, la última compuerta solo se abre con una palanca.' },
          { quien: 'Vigilante', texto: 'Un consejo: a la Roca le hacen mucho daño el Agua y la Planta. El fuego, casi nada.' },
        ],
      },
    },
    {
      dialogo: { lineas: [{ quien: 'Vigilante', texto: '¡Lo has conseguido! Esa pintadera te abre el barco. Buen viaje, campeón.' }] },
    },
  ],
  'lider-gimnasio': [
    {
      sin: 'gimnasio-vencido',
      dialogo: {
        lineas: [
          { quien: 'Líder', texto: 'Soy la líder de este gimnasio. Mis criaturas son duras como la lava cuando se enfría.' },
          { quien: 'Líder', texto: '¿Vienes a por el barco? Primero tendrás que vencerme. ¡En guardia!' },
        ],
      },
    },
    {
      dialogo: { lineas: [{ quien: 'Líder', texto: 'Me has vencido con justicia. El barco te espera en el puerto.' }] },
    },
  ],
  marinero: [
    {
      sin: 'gimnasio-vencido',
      dialogo: { lineas: [{ quien: 'Marinero', texto: 'El barco va a la isla siguiente, pero solo con quien ha vencido al gimnasio.' }] },
    },
    {
      // La primera vez cumple «isla1-completada» y zarpa a Fuerteventura (isla 2), sin pantalla de
      // final (autor, 2026-11-22: no le gusta).
      sin: 'isla1-completada',
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Has vencido a la líder! El barco sale hacia Fuerteventura cuando tú digas.' }],
        pregunta: { quien: 'Marinero', texto: '¿Subes al barco?' },
        efecto: { viaje: 2, condicion: 'isla1-completada' },
        tras: [{ quien: 'Marinero', texto: '¡Pues arriba! ¡Levamos anclas!' }],
      },
    },
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: 'El barco sale cuando tú digas. Desde aquí llegas a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'vecino-salida': [
    {
      sin: 'inicial-elegida',
      dialogo: { lineas: [{ quien: 'Vecino', texto: '¡Eh! Sin una criatura que te acompañe no se sale de aquí. La doctora te espera en el museo.' }] },
    },
    {
      dialogo: { lineas: [{ quien: 'Vecino', texto: '¡Ya tienes compañera! Sigue el camino hacia la playa de arena negra.' }] },
    },
  ],
  anciano: [
    { con: 'anciano', dialogo: { lineas: [{ quien: 'Anciano', texto: 'Ya te escucha, ¿ves? Ahora las Montañas del Fuego no os confundirán.' }] } },
    // Una por inicial, de los pueblos: la quinta (2026-11-13) y la sexta (Eléctrico) se quedaron sin su
    // historia al añadirse a mano, y decían la genérica (probador; tests/reliquias.test.ts).
    ...(Object.keys(PUEBLOS) as TipoInicial[]).map((tipo) => ({ inicial: tipo, dialogo: anciano(tipo) })),
    { dialogo: anciano(undefined) },
  ],
};
