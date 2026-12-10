// Las subidas y bajadas de estadísticas en combate, a la vista (autor, 2026-12-10): chips junto a los
// de tipo en cada ficha, «Fue +1» en verde y «Cel −2» en rojo, solo mientras hay cambio. Se cuentan con
// los mensajes («¡Sube la fuerza…!»), no con el estado del final del turno, para ir a la par.

import { ESTADISTICAS_COMBATE, type EstadisticaCombate } from '../../core/modelo';

/** Lo que lleva subido (+) o bajado (−) cada estadística de una criatura en combate. */
export type EtapasVistas = Partial<Record<EstadisticaCombate, number>>;

export const CORTA: Readonly<Record<EstadisticaCombate, string>> = {
  fuerza: 'Fue',
  escudo: 'Esc',
  magia: 'Mag',
  resMagica: 'R.Mág',
  celeridad: 'Cel',
};
const LARGA: Readonly<Record<EstadisticaCombate, string>> = {
  fuerza: 'Fuerza',
  escudo: 'Escudo',
  magia: 'Magia',
  resMagica: 'Resistencia mágica',
  celeridad: 'Celeridad',
};

/** Las etapas van de −6 a +6, como en el núcleo. */
export function sumarEtapa(et: EtapasVistas, est: EstadisticaCombate, cambio: number): void {
  const v = Math.max(-6, Math.min(6, (et[est] ?? 0) + cambio));
  if (v) et[est] = v;
  else delete et[est];
}

/** Los chips, en el orden de siempre; `nueva` marca la que acaba de cambiar (se anima al salir). */
export function chipsEtapas(et: EtapasVistas, nueva?: EstadisticaCombate): string {
  return ESTADISTICAS_COMBATE.filter((s) => et[s])
    .map((s) => {
      const v = et[s]!;
      const signo = v > 0 ? '+' : '−';
      const clase = `etapa ${v > 0 ? 'sube' : 'baja'}${s === nueva ? ' nueva' : ''}`;
      return `<i class="${clase}" title="${LARGA[s]} ${signo}${Math.abs(v)}">${CORTA[s]} ${signo}${Math.abs(v)}</i>`;
    })
    .join('');
}

/**
 * El otro modo (autor, 2026-12-10: «pulsando un botón… que se cambie por las stats»): con la tecla de
 * estadísticas, la ficha cambia la vida por las cinco, cada una con lo que lleva (0 si nada).
 */
export function filaEtapas(et: EtapasVistas): string {
  return ESTADISTICAS_COMBATE.map((s) => {
    const v = et[s] ?? 0;
    const clase = v > 0 ? 'sube' : v < 0 ? 'baja' : 'igual';
    const valor = v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0';
    return `<span class="${clase}" title="${LARGA[s]}"><b>${CORTA[s]}</b>${valor}</span>`;
  }).join('');
}
