// Los seis pueblos y su círculo (HISTORIA.md, decidido por el autor el 2026-11-15; el sexto, los de
// la Salina, el 2026-12-08, con el círculo estricto: Planta → Infernal → Roca → Agua → Eléctrico →
// Tierra → Planta). Cada pueblo ataca a otro, y en la tabla de tipos pierde contra él (una prueba lo
// vigila). Para quien elige una
// inicial: su rival (el amigo) lleva la del pueblo al que ataca el suyo, y le persigue la rama del
// pueblo que ataca al suyo. Los nombres los propuso Claude; el autor puede cambiarlos.

import { TIPOS } from './tipos';

export type TipoInicial = 'planta' | 'infernal' | 'roca' | 'tierra' | 'agua' | 'electrico';

export interface DefPueblo {
  /** Como se dice en la calle: «los del Hoyo». */
  nombre: string;
  /** El pueblo al que ataca. */
  ataca: TipoInicial;
  /** Su rama radical y el comandante que da la cara. */
  rama: string;
  comandante: string;
}

export const PUEBLOS: Readonly<Record<TipoInicial, DefPueblo>> = {
  planta: { nombre: 'los del Hoyo', ataca: 'infernal', rama: 'La Raíz', comandante: 'Domingo' },
  infernal: { nombre: 'los de la Colada', ataca: 'roca', rama: 'La Brasa', comandante: 'Yeray' },
  roca: { nombre: 'los del Risco', ataca: 'agua', rama: 'El Basalto', comandante: 'Candelaria' },
  tierra: { nombre: 'los del Llano', ataca: 'planta', rama: 'Los Sepultados', comandante: 'Kevin' },
  agua: { nombre: 'los del Jameo', ataca: 'electrico', rama: 'La Marea', comandante: 'Guacimara' },
  electrico: { nombre: 'los de la Salina', ataca: 'tierra', rama: 'La Corriente', comandante: 'Airam' },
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
 * Las ramas cuyos soldados no evolucionan: Ampert pasa al 24 a Plasmon, Eléctrico/Agua, y su Agua
 * le ganaría a la Tierra, a la que persigue (simulador, 2026-12-08: el comandante del Roque Nublo
 * pasaba del 100 al 2 %). Hasta que los de la Salina tengan una especie que siga siendo Eléctrica.
 */
export const RAMA_SIN_EVOLUCIONAR: ReadonlySet<TipoInicial> = new Set(['electrico']);
