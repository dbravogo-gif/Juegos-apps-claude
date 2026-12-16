// Bus de eventos entre subsistemas. Los nombres y sus datos son los de la tabla de
// ARCHITECTURE.md: un evento nuevo se añade aquí y allí en el mismo commit.

import type { PasoEscena } from '../core/drama';
import type { Criatura } from '../core/modelo';
import type { NivelCalidad } from './calidad';

export interface MapaEventos {
  'zona:entrar': { zonaId: string };
  /** `tipoEvolucion`: solo en «Probar evolución» (modo desarrollador), el escenario que se verá. */
  /** Una criatura ha llegado a su nivel de evolución fuera de combate (el almendrado): evoluciona ya. */
  'evolucion:fuera': Record<string, never>;
  /** `fondo` y `dobles`: solo los ganchos de prueba (un fondo de cualquier isla; dos contra dos). */
  'encuentro:inicio': { salvajes: unknown[]; visible: boolean; tipoEvolucion?: string; fondo?: string; dobles?: boolean };
  'combate:evento': unknown;
  /** Una acción del jugador para un hueco (`Accion` de src/core/combate.ts, con su objetivo). */
  'combate:decision': { lado: number; hueco: number; accion: unknown };
  'combate:fin': { resultado: string };
  'captura:lanzar': { calidad: number };
  'captura:resultado': { exito: boolean; sacudidas: number };
  /** Se abre un diálogo: `guionId` es el id del personaje, o «aviso», «objeto» o «puerta». */
  'dialogo:abrir': { guionId: string };
  'dialogo:cerrar': { guionId: string; eleccion?: number };
  'guardado:hecho': Record<string, never>;
  /** La lista de quién juega en línea ha cambiado (sistemas/red): el menú la repinta si está abierta. */
  'red:cambio': Record<string, never>;
  /** Has aceptado un reto en línea (O3): el id de su combate. */
  'reto:aceptar': { c: string };
  /**
   * Empieza un reto 1 contra 1 en línea (O3): los dos equipos ya leídos sin fiarse (core/reto.ts), el lado que
   * te toca (quien reta es el 0), la semilla común y el canal por el que van las jugadas (`CanalReto` de
   * sistemas/red/retos.ts; aquí sin tipo para que el motor no dependa de los sistemas).
   */
  'reto:empezar': { lado: 0 | 1; equipos: [Criatura[], Criatura[]]; semilla: string; nombreRival: string; canal: unknown };
  'calidad:cambio': { nivel: NivelCalidad };
  'objeto:recogido': { id: string; objeto: string };
  /** Se acaba de elegir la inicial en el museo. */
  'inicial:elegida': { tipo: string };
  /** Un entrenador ha visto al jugador: sale la exclamación y luego habla (F16). */
  'entrenador:visto': { id: string };
  /** Las escenas de revelación (core/drama.ts): empieza una, empieza un paso, acaba. */
  'drama:empieza': { id: string; zona: string };
  'drama:paso': { paso: PasoEscena; zona: string };
  'drama:fin': { id: string };
  /** Un glifo tocado fuera de orden: se enciende un momento antes de apagarse todos (core/glifos.ts). */
  'glifos:destello': { puzle: string; glifo: string };
  /** Tras la exclamación, el entrenador anda hasta tu lado por estas casillas (claves), y luego habla. */
  'entrenador:acercarse': { id: string; camino: number[] };
  /** La pesca (core/pesca.ts): se echa la caña, pica algo y se acaba (con o sin presa). */
  'pesca:lanzar': Record<string, never>;
  'pesca:pica': Record<string, never>;
  'pesca:fin': Record<string, never>;
  /** Se abre el menú de pausa (Esc mientras se explora). */
  'menu:abrir': Record<string, never>;
  /** Se abre la tienda, al acabar de hablar con el tendero; `discos`, el mostrador de discos de técnicas. */
  'tienda:abrir': { discos?: boolean };
  /** Se abre la caja de las criaturas, en el ordenador de un refugio. */
  'caja:abrir': Record<string, never>;
  /** Se abre un servicio de una casa al acabar de hablar: poner motes o recordar ataques. */
  'servicio:abrir': { tipo: 'motes' | 'recordar' | 'barco' };
  /** Al empezar una partida nueva: el nombre y la persona elegidos. */
  'jugador:elegido': { nombre: string; persona: string };
  /** Se gana la pintadera de una isla (al vencer a su líder): la interfaz la enseña en grande. */
  'medalla:ganada': { isla: number };
  /** Hay que poner nombre a un amigo antes de hablar con él (HISTORIA.md). */
  'amigo:nombrar': { id: string };
  /** Se zarpa hacia otra isla (justo antes de recargar en ella). */
  'jugador:viaja': { isla: number };
  /** El juez del gimnasio de Agua da la salida a la regata de un tramo (sistemas/regata). */
  'regata:empezar': { tramo: string };
  /** El silbador del gimnasio de Chipude silba: se escucha y se repite (sistemas/silbo). */
  'silbo:empezar': { id: string };
  /** Se ha cruzado una boca del Sello: de la casilla `desde` a la `hasta` (claves de la sala). */
  'boca:cruzada': { desde: number; hasta: number };
  /** Empieza un combate (o una evolución fuera de combate): la música se elige por el rival. */
  'combate:rival': { entrenador: string | null; soloEvolucion?: boolean };
  /** Que suene un efecto de la tabla EFECTOS de «sonido». */
  'sonido:tocar': { nombre: string };
  /** Que suene un efecto grabado candidato (efectos-grabados.ts), para que el autor elija. */
  'sonido:muestra': { url: string };
  /** La vitrina 3D de una criatura (subsistema «estudio»): junto a su ficha o a pantalla completa. */
  /** `brillante`: con los colores de brillante de su línea (core/brillo.ts); sin él, los de siempre. */
  'estudio:mostrar': { especie: string; modo: 'ficha' | 'grande'; brillante?: boolean };
  /** El medidor de alturas (modo desarrollador): la línea de esta forma en fila, a tamaño real. */
  'estudio:alturas': { especie: string };
  'estudio:cerrar': Record<string, never>;
  /** En la vitrina, la criatura hace su pose (A). */
  'estudio:pose': Record<string, never>;
  /** Activar o silenciar el sonido. */
  'sonido:alternar': Record<string, never>;
}

export type NombreEvento = keyof MapaEventos;
type Oyente<E extends NombreEvento> = (datos: MapaEventos[E]) => void;

export class Eventos {
  private oyentes = new Map<NombreEvento, Set<Oyente<never>>>();

  /** Se suscribe a un evento. Devuelve la función que anula la suscripción. */
  on<E extends NombreEvento>(evento: E, oyente: Oyente<E>): () => void {
    let conjunto = this.oyentes.get(evento);
    if (!conjunto) {
      conjunto = new Set();
      this.oyentes.set(evento, conjunto);
    }
    conjunto.add(oyente as Oyente<never>);
    return () => conjunto.delete(oyente as Oyente<never>);
  }

  emit<E extends NombreEvento>(evento: E, datos: MapaEventos[E]): void {
    const conjunto = this.oyentes.get(evento);
    if (!conjunto) return;
    for (const oyente of [...conjunto]) (oyente as Oyente<E>)(datos);
  }

  limpiar(): void {
    this.oyentes.clear();
  }
}
