// Los seis pueblos y su círculo (HISTORIA.md, decidido por el autor el 2026-11-15; el sexto, los Hijos
// del Rayo, el 2026-12-08, con el círculo estricto: Planta → Infernal → Roca → Agua → Eléctrico →
// Tierra → Planta). Cada pueblo ataca a otro, y en la tabla de tipos pierde contra él (una prueba lo
// vigila). Para quien elige una
// inicial: su rival (el amigo) lleva la del pueblo al que ataca el suyo, y le persigue la rama del
// pueblo que ataca al suyo. Los nombres de los pueblos, del autor (2026-12-09); los de las ramas y
// los comandantes los propuso Claude.

import type { Condicion } from '../core/mundo';
import { TIPOS } from './tipos';

export type TipoInicial = 'planta' | 'infernal' | 'roca' | 'tierra' | 'agua' | 'electrico';

export interface DefPueblo {
  /** Su nombre, con el artículo: «los Hijos del Sol» (autor, 2026-12-09). */
  nombre: string;
  /** El pueblo al que ataca. */
  ataca: TipoInicial;
  /** Su rama radical y el comandante que da la cara. */
  rama: string;
  comandante: string;
}

export const PUEBLOS: Readonly<Record<TipoInicial, DefPueblo>> = {
  planta: { nombre: 'los Hijos del Sol', ataca: 'infernal', rama: 'La Raíz', comandante: 'Domingo' },
  infernal: { nombre: 'los Hijos de los Volcanes', ataca: 'roca', rama: 'La Brasa', comandante: 'Yeray' },
  roca: { nombre: 'los Hijos de los Estratos', ataca: 'agua', rama: 'El Basalto', comandante: 'Candelaria' },
  tierra: { nombre: 'los Hijos de la Calima', ataca: 'planta', rama: 'Los Sepultados', comandante: 'Kevin' },
  agua: { nombre: 'los Hijos de la Marea', ataca: 'electrico', rama: 'Los de la Sal', comandante: 'Guacimara' },
  electrico: { nombre: 'los Hijos del Rayo', ataca: 'tierra', rama: 'La Corriente', comandante: 'Airam' },
};

/**
 * La reliquia de cada pueblo (HISTORIA-DUDAS.md, «Cerrado después»; autor, 2026-12-15): un objeto que le dio
 * poder en su momento. Seis encienden los círculos de las leyendas. Se consiguen en momentos de la historia;
 * por ahora, la de la rama que te persigue, en Anaga (Chinamada).
 */
export const RELIQUIAS: Readonly<Record<TipoInicial, { nombre: string; descripcion: string }>> = {
  planta: { nombre: 'Lágrima de drago', descripcion: 'Savia de drago endurecida, roja como la sangre. La reliquia de los Hijos del Sol.' },
  infernal: { nombre: 'Tabona de obsidiana', descripcion: 'Un cuchillo de cristal volcánico, negro y afilado. La reliquia de los Hijos de los Volcanes.' },
  roca: { nombre: 'Molino de mano', descripcion: 'Dos piedras redondas para moler grano, de los antiguos. La reliquia de los Hijos de los Estratos.' },
  tierra: { nombre: 'Cuenco de la calima', descripcion: 'Un cuenco de barro lleno de arena del Sáhara que nunca se vacía. La reliquia de los Hijos de la Calima.' },
  agua: { nombre: 'Bucio de la marea', descripcion: 'Una caracola grande que suena a mar aunque no la soples. La reliquia de los Hijos de la Marea.' },
  electrico: { nombre: 'Piedra del rayo', descripcion: 'Una piedra que un relámpago vidrió por dentro; en la mano, cosquillea. La reliquia de los Hijos del Rayo.' },
};

/** La inicial de tu rival: la del pueblo al que ataca el tuyo, que te gana en tipos. */
export function inicialDelRival(tuya: TipoInicial): TipoInicial {
  return PUEBLOS[tuya].ataca;
}

/**
 * Las iniciales que no son la tuya ni la de tu rival (las cuatro que quedan), en el orden del
 * círculo: el segundo amigo lleva la primera (como mucho hay 2 amigos, autor 2026-11-26).
 */
export function inicialesDeAmigos(tuya: TipoInicial): TipoInicial[] {
  return (Object.keys(PUEBLOS) as TipoInicial[]).filter((p) => p !== tuya && p !== inicialDelRival(tuya));
}

/**
 * «de» con el nombre de una rama, con su artículo en minúscula y contraído: «del Basalto», «de la
 * Raíz», «de los de la Sal» (no «de El Basalto»).
 */
export function deRama(rama: string): string {
  const [articulo, ...resto] = rama.split(' ');
  const a = articulo.toLowerCase();
  if (a === 'el') return `del ${resto.join(' ')}`;
  if (['la', 'los', 'las'].includes(a)) return `de ${a} ${resto.join(' ')}`;
  return `de ${rama}`;
}

/** «De tu amigo», «De la vecina de Chinamada», «Del farero»: de quién es la criatura aliada en el 2 contra 2. */
export function deQuien(nombre: string): string {
  if (nombre.startsWith('El ')) return `Del ${nombre.slice(3)}`;
  return `De ${nombre.replace(/^(Tu|La|Los|Las) /, (m) => m.toLowerCase())}`;
}

/** El pueblo cuya rama te persigue: el que ataca al tuyo. */
export function puebloQueTePersigue(tuya: TipoInicial): TipoInicial {
  return (Object.keys(PUEBLOS) as TipoInicial[]).find((p) => PUEBLOS[p].ataca === tuya)!;
}

/**
 * El tinte del uniforme de la rama de un pueblo: el color de su tipo (data/tipos.ts), en 0..1, para
 * multiplicar la ropa de la figura (la cabeza no se tiñe).
 */
export function colorUniforme(pueblo: TipoInicial): [number, number, number] {
  const hex = TIPOS.find((t) => t.id === pueblo)!.color;
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

/**
 * La especie con la que luchan los soldados de cada rama: una del autor de su tipo (provisional,
 * hasta que cada pueblo tenga las suyas). Nunca una inicial: esas solo las llevan tú y tu amigo.
 */
export const ESPECIE_RAMA: Readonly<Record<TipoInicial, string>> = {
  planta: 'c007-1',
  infernal: 'c013-1',
  roca: 'c012-1',
  tierra: 'c034-1',
  agua: 'c037-1',
  electrico: 'c067-1',
};


/**
 * Dónde se gana cada una de las seis reliquias (autor, 2026-12-16: «las reliquias donde propones»), por orden
 * de viaje: la tuya, del anciano; la de la rama que te persigue, en Chinamada; la del pueblo de tu segundo
 * amigo, en el Alto de Garajonay; Don Tanausú te da otra en el Roque; las dos últimas, junto al Garoé (El
 * Hierro) y en el cementerio de Taganana.
 */
export type SitioReliquia = 'anciano' | 'anaga' | 'garajonay' | 'roque' | 'hierro' | 'taganana';
export const SITIOS_RELIQUIA: readonly SitioReliquia[] = ['anciano', 'anaga', 'garajonay', 'roque', 'hierro', 'taganana'];

/** El círculo de los pueblos, cada uno seguido del que ataca (Planta → Infernal → Roca → Agua → Eléctrico → Tierra). */
export const CIRCULO: readonly TipoInicial[] = (() => {
  const orden: TipoInicial[] = ['planta'];
  while (orden.length < 6) orden.push(PUEBLOS[orden[orden.length - 1]!].ataca);
  return orden;
})();

/**
 * Qué reliquia da cada sitio a quien eligió esta inicial: las seis, sin repetir. Cada sitio tiene su
 * preferida (Garajonay, la del pueblo de tu segundo amigo; el Roque, la del pueblo de tu rival, que
 * a Tanausú le dio su elegido); si ya la da un sitio anterior, la siguiente libre del círculo. Pasa con
 * la inicial Infernal: tu segundo amigo es del pueblo que te persigue, y su reliquia ya sale en Chinamada.
 */
export function repartoReliquias(tuya: TipoInicial): Readonly<Record<SitioReliquia, TipoInicial>> {
  const preferida: Record<SitioReliquia, TipoInicial> = {
    anciano: tuya,
    anaga: puebloQueTePersigue(tuya),
    garajonay: inicialesDeAmigos(tuya)[0]!,
    roque: inicialDelRival(tuya),
    hierro: tuya,
    taganana: tuya,
  };
  const usadas = new Set<TipoInicial>();
  const r = {} as Record<SitioReliquia, TipoInicial>;
  for (const sitio of SITIOS_RELIQUIA) {
    let i = CIRCULO.indexOf(preferida[sitio]);
    while (usadas.has(CIRCULO[i]!)) i = (i + 1) % CIRCULO.length;
    r[sitio] = CIRCULO[i]!;
    usadas.add(r[sitio]);
  }
  return r;
}

/**
 * La condición que marca que ya pasaste por cada sitio de reliquia (El Hierro y Taganana, aún sin hacer). El
 * anciano y Tanausú dan la suya con la condición de su escena; en Chinamada y Garajonay la da quien va
 * contigo, después del 2 contra 2.
 */
export const MARCA_RELIQUIA: Readonly<Partial<Record<SitioReliquia, Condicion>>> = {
  anciano: 'anciano',
  anaga: 'vencido:soldado-chinamada-1',
  garajonay: 'vencido:soldado-garajonay-1',
  roque: 'senor-roque',
};

/**
 * Las reliquias que se te deben: las de los sitios cuya marca ya tienes y cuya reliquia no. Al cargar, todas
 * (las partidas de antes de las reliquias); al cumplirse una condición, solo las de esa marca.
 */
export function reliquiasDebidas(tuya: TipoInicial, condiciones: readonly string[], solo?: string): Condicion[] {
  const reparto = repartoReliquias(tuya);
  return SITIOS_RELIQUIA.filter((s) => {
    const marca = MARCA_RELIQUIA[s];
    return marca !== undefined && (solo === undefined || solo === marca) && condiciones.includes(marca);
  })
    .map((s): Condicion => `reliquia:${reparto[s]}`)
    .filter((c) => !condiciones.includes(c));
}
