// La presentación lee el resultado ya resuelto. Nunca elige un objetivo ni tira dados de combate.
import type { Evento, Ref } from '../../core/combate';
import type { Presentacion } from '../../core/presentacion';

export type Golpe = Extract<Evento, { tipo: 'danio' }>;
export type Desenlace = 'acierto' | 'fallo' | 'inmune';

/** Una sola trayectoria al centro del área y una reacción por cada criatura alcanzada. */
export function resultadoVisual(eventos: Evento[], inicio: number) {
  const uso = eventos[inicio];
  if (uso.tipo !== 'usa') throw new Error('Se esperaba el uso de un ataque');
  const golpes: Golpe[] = [];
  const blancos: Ref[] = [];
  let desenlace: Desenlace = 'acierto';
  let recupera = false;
  let protege = false;
  let barrera: Ref | undefined;
  for (let i = inicio + 1; i < eventos.length; i++) {
    const ev = eventos[i];
    if (ev.tipo === 'usa' || ev.tipo === 'entrada' || ev.tipo === 'noSeMueve' || ev.tipo === 'retirada') break;
    if (ev.tipo === 'falla' || ev.tipo === 'fallaCiego' || ev.tipo === 'sinObjetivo') desenlace = 'fallo';
    if (ev.tipo === 'sinEfecto' || ev.tipo === 'protegido') {
      barrera = ev.ref;
      desenlace = 'inmune';
    }
    if (i === inicio + 1 && (ev.tipo === 'curacion' || ev.tipo === 'protege') && ev.ref.lado === uso.ref.lado && ev.ref.hueco === uso.ref.hueco) {
      if (ev.tipo === 'curacion') recupera ||= ev.cantidad > 0;
      else protege = true;
    }
    const golpe = ev.tipo === 'danio' && ev.causa === 'golpe';
    if (golpe) golpes.push(ev);
    if (golpe || ev.tipo === 'estado' || (ev.tipo === 'etapa' && ev.cambio !== 0) || ev.tipo === 'cegado') {
      if (ev.ref.lado !== uso.ref.lado && !blancos.some((r) => r.hueco === ev.ref.hueco)) blancos.push(ev.ref);
    }
  }
  if (blancos.length) desenlace = 'acierto';
  else if (barrera) blancos.push(barrera);
  if ((uso.movimiento === 'respiro' || uso.movimiento === 'remanso') && !recupera) desenlace = 'fallo';
  if (uso.movimiento === 'rodela' && !protege) desenlace = 'fallo';
  return { golpes, blancos, desenlace };
}

/** Duraciones en segundos del motor. El impacto se mantiene al menos 50 ms de reloj real. */
export function tiempos(intensidad: number, velocidad: number, ola = false) {
  const prepara = 0.12 + intensidad * 0.03;
  const ejecuta = ola ? 0.4 : 0.19 + intensidad * 0.06;
  const pausa = Math.max(0.05 * velocidad, 0.05 + intensidad * 0.01);
  const reacciona = ola ? 0.22 : 0.125 + intensidad * 0.03;
  const vuelve = 0.09 + intensidad * 0.03;
  const impacto = prepara + ejecuta;
  return { prepara, ejecuta, pausa, reacciona, vuelve, impacto, total: impacto + pausa + reacciona + vuelve };
}

const limitar = (t: number) => Math.min(1, Math.max(0, t));
const suave = (t: number) => t * t * (3 - 2 * t);

/** Todo depende del instante, también al saltar al final o al rebobinar en el laboratorio. */
export function gestoEn(p: Presentacion, tiemposAtaque: ReturnType<typeof tiempos>, t: number, resultado: Desenlace) {
  const { prepara, ejecuta, pausa, reacciona, vuelve, impacto, total } = tiemposAtaque;
  const carga = suave(limitar(t / prepara));
  const salida = limitar((t - prepara) / ejecuta);
  const viaje = suave(salida);
  const reaccion = limitar((t - impacto - pausa) / reacciona);
  const regreso = suave(limitar((t - impacto - pausa - reacciona) / vuelve));
  const sigue = t >= total ? 0 : 1 - regreso;
  const salto = (p.gesto === 'salto' ? 0.64 * Math.sin(salida * Math.PI) : p.gesto === 'sacudida' ? 0.18 * viaje : 0) * sigue;
  const estira = (-0.10 * carga * (1 - viaje) + 0.065 * Math.sin(salida * Math.PI)) * sigue;
  const golpe = t >= impacto && t < total && resultado === 'acierto';
  const retroceso = golpe ? (0.05 + 0.075 * p.intensidad) * (0.23 + 0.77 * Math.sin(reaccion * Math.PI * 0.72)) * sigue : 0;
  return { carga, salida, viaje, reaccion, sigue, salto, estira, retroceso, golpe };
}
