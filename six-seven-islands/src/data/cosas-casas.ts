// Lo que hay en los muebles de las casas (PLAN-INTERIORES.md, paso 1; autor, 2026-12-09: «que las
// casas sirvan de algo, no todas»). Se registran con A: un objeto la primera vez, y después su
// texto. Los textos son pistas de la historia (HISTORIA.md): el Sello, los elegidos de hace
// cincuenta años, El Hierro escondido, las leyendas dormidas, la rama que roba iniciales. Las radios
// cambian lo que dicen según lo que has hecho.
//
// - Por isla y por sala (los ids de sala se repiten entre islas: «casa-puerto-1»). Las de arriba,
//   con su id (`<sala>-arriba`).
// - Por letra del mueble: el primero que haya de ella en la sala (una prueba exige que exista).
// - Premios modestos y los de cada isla (autor, 2026-11-11): la Superpoción, desde Gran Canaria (en
//   Fuerteventura, solo en Cofete, que es opcional). Ningún disco: solo en tiendas especiales.
// - Pocos: un objeto en un 15 % de las papeleras y los baúles, y nunca uno clave (autor, 2026-12-11).
//   Los textos son adorno: leerlos no cambia nada, así que nada de la historia queda escondido
//   («es un pokemon, no un dark souls»).

import type { Condicion, DefMueble, TextoMueble } from '../core/mundo';

export type LetraMueble = '*' | '+' | 'h' | 'v' | 'n' | 'l' | 'o' | 'q';

export interface Cosa {
  objeto?: string;
  textos?: readonly TextoMueble[];
}

/** Cómo se nombra cada mueble en el mensaje («Rebuscas en la papelera…»). */
export const LUGAR: Readonly<Record<LetraMueble, string>> = {
  '*': 'la papelera',
  '+': 'el baúl',
  h: 'la estantería',
  v: 'la maceta',
  n: 'la cocina',
  l: 'la cama',
  o: 'la mesa',
  q: 'el sofá',
};

const t = (texto: string, con?: Condicion, sin?: Condicion): TextoMueble => ({ texto, ...(con ? { con } : {}), ...(sin ? { sin } : {}) });
const solo = (texto: string): readonly TextoMueble[] => [t(texto)];

type CosasSala = Readonly<Partial<Record<LetraMueble, Cosa>>>;

export const COSAS: Readonly<Record<string, Readonly<Record<string, CosasSala>>>> = {
  lanzarote: {
    'casa-jugador': {
      '*': { textos: solo('La lista de la compra de mamá: «Gofio, plátanos, queso de cabra… y pilas para la radio».') },
      '+': { objeto: 'pocion', textos: solo('Ropa de invierno y una manta de cuadros.') },
      h: {
        textos: [
          t('Un álbum de fotos. En la última, mamá de joven junto a un señor mayor con gorra de pescador.\nDetrás pone: «Él cuidó de los nuestros».', 'inicial-elegida'),
          t('Tus libros de criaturas de cuando eras pequeño. En la portada de uno, el museo de las seis leyendas.'),
        ],
      },
    },
    'casa-vecina': {
      '*': { textos: solo('Cáscaras de pipas.') },
      n: { textos: solo('Huele a potaje. En la nevera, un imán de Fuerteventura con una cabra.') },
    },
    bar: { '*': { textos: solo('Servilletas y palillos.') } },
    'casa-geria-1': {
      '+': { textos: solo('Sacos vacíos de picón.') },
      h: { textos: solo('Un libro viejo: «Los Hijos del Sol cavaban hoyos en el picón para que la vid encontrara el agua.\nSu leyenda era verde, como la parra».') },
    },
    'casa-geria-2': {
      '*': { textos: solo('Pieles de uva secas.') },
      v: { textos: solo('Un geranio que alguien riega todos los días.') },
    },
    'casa-capital-4-arriba': {
      h: { textos: solo('Un mapa antiguo de las islas. Al oeste de todo hay una isla dibujada a lápiz…\n…y borrada con cuidado.') },
    },
    'casa-capital-1': { '+': { objeto: 'cubo-blanco', textos: solo('Cartas de un hijo que se fue a estudiar a Tenerife.') } },
    'casa-capital-1-arriba': {
      h: {
        textos: [
          t('La radio: «…y un joven ha ganado a la líder del gimnasio de Arrecife. ¡Hacía años que no pasaba!».', 'gimnasio-vencido'),
          t('La radio: «…vecinos de Timanfaya dicen haber visto gente de uniforme en las Montañas del Fuego…».', 'soldados-fuego'),
          t('La radio: «…y para mañana, calima en el sur y viento en Famara. Fin del boletín».'),
        ],
      },
    },
    'casa-capital-2': { '*': { textos: solo('Un periódico deportivo de hace una semana.') } },
    'casa-capital-3': { '+': { textos: solo('Juguetes de recambio: un cubo de captura de plástico y una criatura de peluche.') } },
  },

  fuerteventura: {
    'casa-corralejo-1': {
      '*': { textos: solo('Anzuelos oxidados.') },
      h: { textos: solo('El diario de un pescador: «Hoy, junto a Lobos, una luz bajo el agua.\nMi abuelo decía que eran los Hijos de la Marea, que aún vigilan»') },
    },
    'casa-corralejo-2': { '+': { textos: solo('Gafas de sol para la calima. Muchas.') } },
    'casa-puerto-2': { '+': { objeto: 'pocion', textos: solo('Una tabla de kitesurf partida.') } },
    'casa-betancuria': {
      '+': { textos: solo('Mantas de lana de cabra.') },
      h: { textos: solo('Una crónica de la isla: «Hace unos cincuenta años pasaron por aquí seis jóvenes, cada uno con su criatura, camino del oeste.\nNadie supo cómo acabó su viaje»') },
    },
    'casa-ajuy': { '*': { textos: solo('Restos de cal de la cueva.') } },
    'casa-morro-1': {
      h: {
        textos: [
          t('La radio: «…y una noticia rara: alguien intentó llevarse una criatura de una casa de Pájara. Vestía un uniforme de colores…».', 'gimnasio2-vencido'),
          t('La radio: «…viento fuerte en Jandía. Se recomienda no salir a navegar».'),
        ],
      },
    },
    'casa-cofete': {
      '+': { objeto: 'superpocion', textos: solo('Planos amarillentos de esta misma casa.') },
      h: { textos: solo('Libros en una lengua que no entiendes. En el lomo de uno, grabado, un símbolo: trece círculos unidos por líneas.') },
    },
  },

  'gran-canaria': {
    'casa-palmas-1': { '+': { objeto: 'superpocion', textos: solo('Cajas de la floristería de la abuela.') } },
    'casa-palmas-2': { '*': { textos: solo('Entradas usadas de la catedral.') } },
    'casa-palmas-3-arriba': {
      h: { textos: solo('Un periódico de hace cincuenta años: «Los seis elegidos zarpan hacia el Teide».\nEn la foto, a uno le han recortado la cara.') },
    },
    'casa-palmas-4': { '*': { textos: solo('Billetes de guagua usados.') } },
    'casa-palmas-4-arriba': {
      h: {
        textos: [
          t('La radio: «…un forastero ha superado el laberinto a oscuras del gimnasio Eléctrico…».', 'gimnasio3-vencido'),
          t('La radio: «…excursionistas dicen haber visto a dos jóvenes con criaturas muy raras en el Roque Nublo…».', 'amigo2-conocido'),
          t('La radio: «…nubes en la cumbre y sol en la costa. Buen día para la playa de Las Canteras».'),
        ],
      },
    },
    'casa-isleta-1': { '+': { objeto: 'cubo-blanco', textos: solo('Redes de pesca dobladas.') } },
    'casa-cueva-1': {
      '+': { textos: solo('Herramientas para picar la roca.') },
      h: { textos: solo('Pintaderas de barro en la estantería. Una está partida en dos, como la de la leyenda.') },
    },
    'casa-cueva-tejeda': { '+': { objeto: 'superpocion', textos: solo('Almendras secándose.') } },
    'casa-agaete-2': { '+': { objeto: 'colirio', textos: solo('Sacos de café del valle.') } },
    'casa-bandama': {
      '+': { textos: solo('Botellas de vino de la finca.') },
      h: { textos: solo('Un libro de volcanes: «Las ancestrales duermen donde la tierra se abrió. Por eso nadie las ve»') },
    },
  },

  tenerife: {
    'casa-santacruz-2': { '+': { objeto: 'superpocion', textos: solo('Horarios viejos del barco de Agaete.') } },
    'casa-santacruz-3-arriba': { h: { textos: solo('El catálogo del Meridiano: «Discos de técnicas: para un uso o para siempre, en la planta de arriba».') } },
    'casa-santacruz-4': { '+': { textos: solo('Uniformes de conductor de guagua, bien planchados.') } },
    'casa-laguna-1': { '+': { objeto: 'superpocion', textos: solo('Telas antiguas que huelen a armario.') } },
    'casa-laguna-1-arriba': {
      h: { textos: solo('Un tratado antiguo: «A Guayota lo encerraron dentro del Teide.\nDesde entonces la montaña retumba y nadie entra»') },
    },
    'casa-laguna-3': { '+': { textos: solo('Fotos de cuando aquí había una laguna.') } },
    'casa-cueva-chinamada-2': {
      '+': { objeto: 'pocion', textos: solo('Cestas de mimbre.') },
      h: { textos: solo('Las notas de un naturalista: «En lo más hondo de la Cueva del Viento vive algo blanco y ciego. No es de este siglo»') },
    },
    'casa-puerto-2': { '+': { textos: solo('Un bañador de competición y medallas de natación.') } },
    'casa-puerto-4': { '+': { objeto: 'cubo-blanco', textos: solo('Postales del Lago Martiánez.') } },
    'casa-puerto-4-arriba': {
      h: {
        textos: [
          t('La radio: «…pastores de Las Cañadas aseguran que la puerta de piedra del Teide brilla de noche…».', 'sello-visto'),
          t('La radio: «…el gimnasio de Agua del Puerto tiene nuevo vencedor. ¡Ganó todas las regatas!».', 'gimnasio4-vencido'),
          t('La radio: «…mar de fondo en el norte. No se acerquen al paseo».'),
        ],
      },
    },
    'casa-matanza': { '+': { textos: solo('Garrafas de vino del año.') } },
    'casa-tegueste-1': { '+': { objeto: 'colirio', textos: solo('Flores de papel para la carreta.') } },
    'casa-abades-1': {
      '+': { textos: solo('Planos del sanatorio.') },
      h: { textos: solo('Fotos del sanatorio en obras. Nunca llegó a abrir.') },
    },
    'casa-buzanada': { '+': { objeto: 'cubo-blanco', textos: solo('Semillas de papa bonita.') } },
    'casa-cristianos-2': { '+': { textos: solo('Un traje de buzo de juguete y unas aletas.') } },
    // La surfista del paseo vigila esta puerta (probador, 2026-12-10: era obligatoria por una casa
    // que no servía de nada); ahora guarda algo.
    'casa-cristianos-3': { '*': { textos: solo('Una tabla de surf partida por la mitad y cera de parafina.') } },
    'casa-gigantes-1': { '+': { objeto: 'superpocion', textos: solo('Prismáticos para ver los acantilados.') } },
    'casa-gigantes-3-arriba': {
      h: { textos: solo('Un cuaderno de avistamientos: delfines, calderones…\n…y, una noche de tormenta, columnas de basalto que brillaban en el mar, hacia La Gomera.') },
    },
  },

  gomera: {
    'casa-sansebastian-1': { '+': { textos: solo('Cuadernos del colegio con dibujos de silbadores.') } },
    'casa-sansebastian-1-arriba': {
      h: { textos: solo('Una cartilla de silbo: «Una nota larga y aguda quiere decir “ven”. Dos cortas, “aquí estoy”».') },
    },
    'casa-colon': {
      '*': { textos: solo('Cuerdas de barco deshilachadas.') },
      o: { textos: solo('Un cuaderno de bitácora antiguo: «Al oeste del oeste, una isla que aparece y desaparece entre las nubes»') },
    },
    'casa-hermigua-1': { '+': { objeto: 'superpocion', textos: solo('Racimos de plátanos madurando.') } },
    'casa-agulo': {
      '+': { textos: solo('Ropa de abrigo para la niebla del monte.') },
      h: { textos: solo('Un mapa de Garajonay lleno de flechas a lápiz. Alguien ha escrito encima: «sigue el silbo».') },
    },
  },
  lapalma: {
    'casa-santacruzpalma-1': { '+': { objeto: 'superpocion', textos: solo('Una caja de puros vacía que todavía huele a tabaco.') } },
    'casa-garafia-2': { '+': { objeto: 'cubo-blanco', textos: solo('Una manta de lana de oveja, de las que tejen en Garafía.') } },
    'casa-llanos-1': { '*': { textos: solo('Bocetos de un mural: una criatura enorme dormida en el fondo de la Caldera, rodeada de pinos.') } },
    'casa-fuencaliente-2': { '+': { objeto: 'superpocion', textos: solo('Un bote de sal de las salinas, con una etiqueta escrita a mano: «para el abuelo».') } },
  },
};

/** Los muebles que se registran en una sala, con su casilla (`"x,y"`), o nada si no tiene. */
export function mueblesDe(isla: string, sala: string, mapa: readonly string[]): Record<string, DefMueble> | undefined {
  const cosas = COSAS[isla]?.[sala];
  if (!cosas) return undefined;
  const res: Record<string, DefMueble> = {};
  for (const [letra, cosa] of Object.entries(cosas) as [LetraMueble, Cosa][]) {
    const y = mapa.findIndex((f) => f.includes(letra));
    if (y < 0) throw new Error(`Sala «${sala}» (${isla}): no tiene ${LUGAR[letra]}`);
    res[`${mapa[y].indexOf(letra)},${y}`] = { id: `${isla}:${sala}:${letra}`, lugar: LUGAR[letra], ...(cosa.objeto ? { objeto: cosa.objeto } : {}), ...(cosa.textos ? { textos: cosa.textos } : {}) };
  }
  return res;
}
