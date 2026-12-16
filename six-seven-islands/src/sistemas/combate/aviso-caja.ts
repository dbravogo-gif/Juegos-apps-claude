import { COLUMNAS_CAJA, HUECOS_POR_CAJA, primerHuecoLibre, type Hueco } from '../../core/caja';

/** Al terminar el combate, guardarCapturada usará este mismo hueco de la caja del refugio. */
export function avisoCaja(caja: readonly Hueco[], nombre: string, brillante: boolean): string {
  const i = primerHuecoLibre(caja);
  const numero = Math.floor(i / HUECOS_POR_CAJA) + 1;
  const fila = Math.floor((i % HUECOS_POR_CAJA) / COLUMNAS_CAJA) + 1;
  const columna = (i % COLUMNAS_CAJA) + 1;
  const quien = brillante ? `✦ ${nombre} brillante` : nombre;
  return `Equipo lleno. ${quien} va a la caja ${numero} del refugio (fila ${fila}, columna ${columna}).`;
}
