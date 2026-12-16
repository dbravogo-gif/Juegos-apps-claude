// Diálogos de la isla 5, La Gomera (2026-12-09), por id de personaje (src/core/guion.ts). Los
// personajes sin diálogo aquí dicen su `frase` del mapa.

import type { Guion, Variante } from '../core/guion';
import type { Condicion } from '../core/mundo';
import { inicialesDeAmigos, PUEBLOS, RELIQUIAS, repartoReliquias, type TipoInicial } from './pueblos';

export const GUION_ISLA5: Guion = {
  'marinero-sansebastian': [
    {
      dialogo: {
        lineas: [{ quien: 'Marinero', texto: '¡Bienvenido a San Sebastián de La Gomera! Este barco te lleva a cualquier isla que ya hayas abierto.' }],
        pregunta: { quien: 'Marinero', texto: '¿Zarpas?' },
        siPorDefecto: true,
        efecto: { servicio: 'barco' },
      },
    },
  ],
  'enfermera-sansebastian': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a La Gomera. Si subes al monte, vuelve a vernos: la niebla agota a las criaturas.' }] } },
  ],
  'tendero-sansebastian': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Lo que no encuentres aquí, en Agulo tampoco. Así que llévatelo ya.' }] } },
  ],
  'enfermera-agulo': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Agulo. Desde aquí se sube a Garajonay: deja a tu equipo como nuevo antes.' }] } },
  ],
  'tendero-agulo': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! En el monte hay más criaturas que en todo el valle. Llévate cubos.' }] } },
  ],
  // Valle Gran Rey (fase 3): la enfermera y el tendero, y el barco a La Palma. La primera vez, al
  // subir se cumple `isla5-completada` (como en Tenerife); después, el barco lleva a cualquier isla abierta.
  'enfermera-vallegranrey': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Valle Gran Rey. Aquí abajo se descansa bien: si vas a cruzar el mar, que tu equipo esté como nuevo.' }] } },
  ],
  'tendero-vallegranrey': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Para ir a La Palma, lo que te falte, que allí hay más monte que tiendas.' }] } },
  ],
  'marinero-vallegranrey': [
    {
      sin: 'isla5-completada',
      dialogo: {
        lineas: [
          { quien: 'Marinero', texto: '¡Bienvenido al puerto de Vueltas! Este es el barco que cruza a La Palma: dos horas, si el mar se porta.' },
          { quien: 'Marinero', texto: 'Dicen que allí arriba hay un observatorio que mira las estrellas, y bosques que huelen a lluvia. ¿Qué dices?' },
        ],
        pregunta: { quien: 'Marinero', texto: '¿Subes al barco?' },
        efecto: { viaje: 6, condicion: 'isla5-completada' },
        tras: [{ quien: 'Marinero', texto: '¡Pues arriba! Rumbo a Santa Cruz de La Palma.' }],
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
  'enfermera-chipude': [
    { dialogo: { lineas: [{ quien: 'Enfermera', texto: 'Bienvenido a Chipude. Después del malpaís de los Roques, todos llegan aquí con las criaturas agotadas.' }] } },
  ],
  'tendero-chipude': [
    { dialogo: { lineas: [{ quien: 'Tendero', texto: '¡Buenas! Aquí arriba todo llega en guagua y tarda, pero llega. ¿Qué te pongo?' }] } },
  ],
  // Tu segundo amigo, en el Alto de Garajonay (HISTORIA.md): se perdió en la niebla y os habéis
  // encontrado siguiendo los silbidos. Su rama le pide que se una a ellos; duda y se queda.
  'amigo2-garajonay': [
    {
      sin: 'silbo-garajonay',
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: '¡Fiu-fiuuu! ¡Eras tú! Llevo una hora silbando por si alguien me oía. Con esta niebla no se ve ni el suelo.' },
          { quien: '{amigo2}', texto: 'Tengo que contarte algo. En San Sebastián se me acercaron unos soldados de {ramaAmigo2}, la rama de mi pueblo.' },
          { quien: '{amigo2}', texto: 'Me dijeron que con ellos sería más fuerte, que mi inicial de {inicialAmigo2} y yo llegaríamos a la Liga antes que nadie.' },
          { quien: '{amigo2}', texto: 'Subí al monte para pensarlo, y me perdí. Y mientras silbaba, solo pensaba en que alguien me encontrara.' },
          { quien: '{amigo2}', texto: 'Y has venido tú. Ellos no habrían subido a buscarme. Ya lo tengo claro: me quedo con vosotros.' },
          { quien: '{amigo2}', texto: 'Toma mi silbato. Con él la niebla no os perderá: silba, y el eco del monte te dice por dónde.' },
          { texto: 'Recibes el Silbato del Alto.' },
          // Los soldados aparecen al cumplirse «silbo-garajonay» (isla5.py): el 2 contra 2 del Alto.
          { texto: '(Entre la niebla, junto al Alto, suenan golpes de pico. Dos soldados de uniforme cavan un hoyo.)' },
          { quien: '{amigo2}', texto: 'Son ellos, los de {ramaAmigo2}. Me han seguido hasta aquí… y buscan algo bajo tierra. Vamos a por ellos, juntos.' },
        ],
        efecto: { condicion: 'silbo-garajonay' },
      },
    },
    // Tras echarlos, tu amigo saca del hoyo la reliquia que desenterraban (pueblos.ts, `repartoReliquias`).
    ...(Object.keys(PUEBLOS) as TipoInicial[]).map((tuya): Variante => {
      const r = repartoReliquias(tuya).garajonay;
      const suya = r === inicialesDeAmigos(tuya)[0];
      return {
        inicial: tuya,
        con: 'vencido:soldado-garajonay-1',
        sin: `reliquia:${r}` as Condicion,
        dialogo: {
          lineas: [
            { quien: '{amigo2}', texto: '¡Se han ido! A ver qué había en ese hoyo…' },
            { texto: `({amigo2} aparta la tierra y saca la ${RELIQUIAS[r].nombre.toLowerCase()}. ${RELIQUIAS[r].descripcion})` },
            suya
              ? { quien: '{amigo2}', texto: 'Es la reliquia de mi pueblo. Mi abuela me contaba que la escondieron en el monte para que nadie la usara en una guerra.' }
              : { quien: '{amigo2}', texto: `Ni siquiera es de mi pueblo: es de ${PUEBLOS[r].nombre}. Se la iban a llevar a su comandante, como si fuera suya.` },
            { quien: '{amigo2}', texto: 'Guárdala tú, que vas reuniendo las demás. Yo ya sé de qué lado estoy: del tuyo.' },
            { texto: `Recibes la reliquia: ${RELIQUIAS[r].nombre}.` },
          ],
          efecto: { condicion: `reliquia:${r}` as Condicion },
        },
      };
    }),
    {
      con: 'silbo-garajonay',
      sin: 'vencido:soldado-garajonay-1',
      dialogo: { lineas: [{ quien: '{amigo2}', texto: 'Esos dos de {ramaAmigo2} siguen cavando. Habla con ellos: yo voy contigo.' }] },
    },
    {
      dialogo: {
        lineas: [
          { quien: '{amigo2}', texto: 'Mira: la niebla se ha abierto hacia el sur, por donde se baja al Roque de Agando. Por ahí se llega al gimnasio de Chipude.' },
        ],
      },
    },
  ],
  // El 2 contra 2 del Alto (entrenadores-isla5.ts): los de la rama del pueblo de tu amigo, y él contigo.
  'soldado-garajonay-1': [
    {
      sin: 'listo:soldado-garajonay-1',
      dialogo: {
        lineas: [
          { quien: 'Soldado de {ramaAmigo2}', texto: '{amigo2}, te dijimos que vinieras con nosotros. ¿Y te presentas con ese?' },
          { quien: '{amigo2}', texto: 'Vengo a deciros que no. Y a que dejéis de cavar en el monte.' },
          { quien: 'Soldado de {ramaAmigo2}', texto: 'Lo que hay en este hoyo es de los pueblos que saben usarlo. Si lo queréis, venid a por ello.' },
        ],
        pregunta: { quien: 'Soldado de {ramaAmigo2}', texto: '¿Dos contra dos? Si antes quieres curarte, la vecina del agua está ahí al lado.' },
        siPorDefecto: true,
        efecto: { condicion: 'listo:soldado-garajonay-1' },
        tras: [{ quien: '{amigo2}', texto: '¡Vamos! Esta vez no me pierdo.' }],
      },
    },
    { dialogo: { lineas: [{ quien: 'Soldado de {ramaAmigo2}', texto: '¿Os lo pensáis mucho? La niebla no os va a salvar.' }] } },
  ],
  'soldado-garajonay-2': [{ dialogo: { lineas: [{ quien: 'Soldado de {ramaAmigo2}', texto: 'Habla con mi compañera, que es la que manda.' }] } }],
  // El gimnasio de Mental (gimnasio-chipude.ts): el vigilante y los silbadores de cada portillo.
  'vigilante-chipude': [
    {
      sin: 'gimnasio5-vencido',
      dialogo: {
        lineas: [
          { quien: 'Vigilante', texto: '¡Bienvenido al gimnasio de Chipude! Aquí no se pasa a empujones: se pasa escuchando.' },
          { quien: 'Vigilante', texto: 'Cada portillo lo guarda un silbador. Silba unas notas, cada una hacia un lado; tú las repites igual y en el mismo orden.' },
          { quien: 'Vigilante', texto: 'Si fallas, no pasa nada: vuelve a pedírselo. A lo de Mental le hacen daño lo Bicho, lo Espectral y la Oscuridad.' },
        ],
      },
    },
    { dialogo: { lineas: [{ quien: 'Vigilante', texto: '¡Campeón de Chipude! Ya silbas mejor que muchos gomeros.' }] } },
  ],
  'silbador-chipude-1': [
    {
      sin: 'silbo:chipude-1',
      dialogo: {
        lineas: [{ quien: 'Silbador', texto: 'Este es el silbo más corto: tres notas, despacio.' }],
        pregunta: { quien: 'Silbador', texto: '¿Escuchas? Luego lo repites tú con las flechas.' },
        siPorDefecto: true,
        efecto: { silbo: 'chipude-1' },
      },
    },
    { dialogo: { lineas: [{ quien: 'Silbador', texto: 'El portillo ya está abierto. ¡Silbas como si hubieras nacido en el barranco!' }] } },
  ],
  'silbador-chipude-2': [
    {
      sin: 'silbo:chipude-2',
      dialogo: {
        lineas: [{ quien: 'Silbador', texto: 'Este tiene cinco notas, y alguna se repite.' }],
        pregunta: { quien: 'Silbador', texto: '¿Escuchas? Luego lo repites tú con las flechas.' },
        siPorDefecto: true,
        efecto: { silbo: 'chipude-2' },
      },
    },
    { dialogo: { lineas: [{ quien: 'Silbador', texto: 'Abierto está. Cinco notas a la primera… o casi.' }] } },
  ],
  'silbador-chipude-3': [
    {
      sin: 'silbo:chipude-3',
      dialogo: {
        lineas: [{ quien: 'Silbador', texto: 'El último: siete notas, y deprisa. Como se silba de verdad de un lado a otro del barranco.' }],
        pregunta: { quien: 'Silbador', texto: '¿Escuchas? Luego lo repites tú con las flechas.' },
        siPorDefecto: true,
        efecto: { silbo: 'chipude-3' },
      },
    },
    { dialogo: { lineas: [{ quien: 'Silbador', texto: 'Ya pasaste. Pocos repiten este silbo entero.' }] } },
  ],
};
