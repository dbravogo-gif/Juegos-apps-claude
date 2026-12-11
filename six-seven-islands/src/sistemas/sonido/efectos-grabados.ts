/**
 * Efectos grabados candidatos (packs de Kenney, CC0; `src/assets/efectos/LEEME.md`): el autor los
 * escucha en Opciones → Probar sonidos y elige uno de cada (autor, 2026-12-11: golpes según la
 * eficacia, inicio de combate y evolución). Hasta que elija, el juego sigue con los de código.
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
