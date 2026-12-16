// Los objetos clave que se ven en la mochila (OBJETOS-CLAVE.md; autor, 2026-12-15). Cada uno es el
// espejo de una condición que ya existía (core/llaves.ts), y quien lo da lo dice en su diálogo. El
// repartidor de experiencia es otro: se guarda en la mochila como objeto (combate-prueba.ts).
//
// Quedan fuera, de la propuesta de 13: el billete del teleférico y el Sello incompleto (no abren nada
// que no abra ya la historia), el salvoconducto de Cofete (el autor no lo quiso) y los dos cierres de
// ayuda, que no son objetos: el derrumbe de Guayadeque y el desprendimiento de la autopista.

import type { DefLlave, Migracion } from '../core/llaves';
import { MEDALLAS } from './medallas';
import { RELIQUIAS, type TipoInicial } from './pueblos';
import type { Condicion } from '../core/mundo';

export const LLAVES: readonly DefLlave[] = [
  {
    id: 'entrada-museo',
    nombre: 'Entrada del museo',
    descripcion: 'Te la dio tu amigo en el bar de Playa Blanca. Con ella se entra a ver las estatuas de las seis leyendas.',
    por: 'amigo-conocido',
  },
  {
    id: 'pase-fuego',
    nombre: 'Pase de las Montañas del Fuego',
    descripcion: 'Te lo dio el anciano de la plaza tras contarte la historia de tu compañera. Abre la subida de La Geria.',
    por: 'anciano',
  },
  {
    id: 'estuche-pintaderas',
    nombre: 'Estuche de pintaderas',
    descripcion: 'Te lo dio la líder de Roca con la primera pintadera. Caben siete: la puerta del Sello pide seis, y la Liga, las siete.',
    por: 'gimnasio-vencido',
    cuenta: MEDALLAS.map((m) => m.condicion).filter((c): c is Condicion => c !== null),
    de: MEDALLAS.length,
  },
  {
    id: 'cana-famara',
    nombre: 'Caña de Famara',
    descripcion: 'La caña del padre de la redera de Famara. Mirando al agua, con la tecla de pescar, se echa.',
    por: 'recado:red-famara',
  },
  {
    id: 'calco-grabado',
    nombre: 'Calco del grabado',
    descripcion: 'El calco que te hizo la arqueóloga de las dunas: trece círculos, siete pequeños y seis grandes. Con él te dejan bajar al barranco de Ajuy.',
    por: 'calco-grabado',
  },
  {
    id: 'cinta-luchador',
    nombre: 'Cinta de luchador',
    descripcion: 'Te la dio tu segundo amigo en el Roque Nublo. En el terrero de Agaete la piden para luchar en pareja.',
    por: 'amigo2-conocido',
  },
  {
    id: 'silbato-alto',
    nombre: 'Silbato del Alto',
    descripcion: 'El silbato de tu segundo amigo, del Alto de Garajonay. Con él os orientáis en la niebla del monte.',
    por: 'silbo-garajonay',
  },
  {
    id: 'credencial-observatorio',
    nombre: 'Credencial del Observatorio',
    descripcion: 'Te la dio la líder de la Caldera al vencerla. Con ella, el guarda deja subir al Roque de los Muchachos.',
    por: 'gimnasio6-vencido',
  },
  // Las seis reliquias de los pueblos (HISTORIA.md): cada una, con su condición `reliquia:<pueblo>`.
  ...(Object.keys(RELIQUIAS) as TipoInicial[]).map((p) => ({ id: `reliquia-${p}`, nombre: RELIQUIAS[p].nombre, descripcion: RELIQUIAS[p].descripcion, por: `reliquia:${p}` as Condicion })),
];

/**
 * Los cierres nuevos del 2026-12-16 (OBJETOS-CLAVE.md): quien ya pasó por ellos en una partida
 * guardada antes recibe su condición al cargar.
 */
export const MIGRACIONES: readonly Migracion[] = [
  // Fuerteventura: el calco de la arqueóloga, para bajar a Ajuy.
  { da: 'calco-grabado', si: ['zona:ajuy', 'zona:sotavento', 'zona:morro', 'zona:cofete', 'gimnasio2-vencido', 'isla2-completada'] },
  // Gran Canaria: el derrumbe de Guayadeque, que abre el último aprendiz del gimnasio Eléctrico.
  { da: 'derrumbe-guayadeque', si: ['vencido:aprendiz-electrico-3', 'zona:cumbres', 'zona:nublo', 'zona:tejeda', 'amigo2-conocido', 'gimnasio3-vencido', 'isla3-completada'] },
];
