/**
 * Efectos grabados candidatos (packs de Kenney, CC0; `src/assets/efectos/LEEME.md`): el autor los
 * escucha en Opciones → Probar sonidos (autor, 2026-12-11: golpes según la eficacia, inicio de
 * combate y evolución). Desde el 2026-12-13 el juego usa los elegidos de `ELEGIDOS` (el autor lo
 * dejó a mi criterio); los de código quedan de respaldo mientras se leen los archivos.
 */
export const EFECTOS_CANDIDATOS = {
  golpe: 'Golpe normal',
  eficaz: 'Golpe eficaz',
  pocoEficaz: 'Golpe poco eficaz',
  inicioCombate: 'Empieza un combate',
  evolucion: 'Evoluciona',
} as const;

export type EfectoCandidato = keyof typeof EFECTOS_CANDIDATOS;

export interface Candidato {
  efecto: EfectoCandidato;
  /** La letra del archivo (`a.mp3` → «A»), con la que el autor dice cuál quiere. */
  letra: string;
  url: string;
}

/** Ordena las rutas del build (`…/efectos/<efecto>/<letra>.mp3` → url) por efecto y letra. */
export function candidatos(rutas: Record<string, string>): Candidato[] {
  const lista: Candidato[] = [];
  for (const ruta of Object.keys(rutas).sort()) {
    const m = /\/efectos\/([^/]+)\/([^/.]+)\.[a-z0-9]+$/.exec(ruta);
    if (!m || !(m[1]! in EFECTOS_CANDIDATOS)) continue;
    lista.push({ efecto: m[1] as EfectoCandidato, letra: m[2]!.toUpperCase(), url: rutas[ruta]! });
  }
  const orden = Object.keys(EFECTOS_CANDIDATOS);
  return lista.sort((x, y) => orden.indexOf(x.efecto) - orden.indexOf(y.efecto) || x.letra.localeCompare(y.letra));
}

/**
 * Qué efecto del juego suena con cuál grabado (autor, 2026-12-13: «lo dejo a tu criterio»). Elegidos por
 * medidas, porque Claude no oye: sin graves (centro de frecuencias por encima de 500 Hz, que los
 * altavoces de un portátil sí dan; los «c» de golpe y eficaz y el «a» de poco eficaz quedan en 85–112 Hz)
 * y cortos, de menos de 0,3 s los golpes, para no pisar el ritmo del combate. `ganancia` los reparte:
 * el eficaz, entero; el normal, algo menos; el poco eficaz, más flojo.
 */
export const ELEGIDOS: Record<string, { efecto: EfectoCandidato; letra: string; ganancia: number }> = {
  golpe: { efecto: 'golpe', letra: 'A', ganancia: 0.8 },
  eficaz: { efecto: 'eficaz', letra: 'A', ganancia: 1 },
  pocoEficaz: { efecto: 'pocoEficaz', letra: 'B', ganancia: 0.75 },
  // Solo en los combates de entrenador y de líder: las salvajes ya traen su sonido por rango.
  inicioCombate: { efecto: 'inicioCombate', letra: 'B', ganancia: 0.7 },
  evolucion: { efecto: 'evolucion', letra: 'C', ganancia: 0.9 },
};

/** La url de cada efecto elegido (los que existan entre los candidatos). */
export function urlsElegidas(lista: Candidato[]): Map<string, { url: string; ganancia: number }> {
  const mapa = new Map<string, { url: string; ganancia: number }>();
  for (const [nombre, e] of Object.entries(ELEGIDOS)) {
    const c = lista.find((x) => x.efecto === e.efecto && x.letra === e.letra);
    if (c) mapa.set(nombre, { url: c.url, ganancia: e.ganancia });
  }
  return mapa;
}
