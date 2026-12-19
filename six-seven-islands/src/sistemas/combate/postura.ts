import { DETALLES } from './detalles';
import type { Esqueleto } from '../../arte/huesos';
import type { gestoEn } from './secuencia';
import { familiaDe, usaLlamas } from './familias';

type Fase = ReturnType<typeof gestoEn>;

// El impulso del tronco llega al máximo de «ataque» en 0,55. Al soplar interesa
// adelantarlo a la salida del fuego. Al morder debe coincidir con el cierre.
export function postura(huesos: Esqueleto, id: string, f: Fase, emite: boolean, recibe: boolean, reloj: number) {
  const familia = familiaDe(id);
  if (familia === 'mordisco' || usaLlamas(id) || DETALLES.has(id)) {
    if (emite) {
      // Al invocar el carámbano sostiene la pose hasta que cae. Lanzar
      // el terrón exige más giro que emitir un silbido.
      const lanzamiento = familia === 'mordisco' ? f.viaje ** 2 : id === 'carambano' ? f.viaje : 1 - (1 - f.salida) ** 6;
      const impulso = id === 'terronazo' ? 1.32 : id === 'silbo' ? 0.41 : 1;
      const soltar = familia === 'mordisco' ? f.reaccion * 0.62 : f.viaje * 0.42 + f.reaccion * 0.32;
      const t = 0.3 * f.carga + 0.25 * lanzamiento + 0.45 * (1 - (1 - soltar) * f.sigue);
      // Cierra los hombros al cargar y los abre de golpe al soltar. Se reparte
      // el giro entre las vértebras y se mantienen las patas en su postura base.
      const torsion = (0.21 * f.carga * (1 - lanzamiento) - 0.15 * lanzamiento) * (1 - soltar) * f.sigue;
      // Con el arco de Mimiflam, doblar demasiado el tronco apunta al suelo.
      const flexion = familia === 'mordisco' ? 1 : 1 - 0.65 * lanzamiento;
      huesos.posar('ataque', t, reloj, torsion * impulso, flexion * impulso);
      return;
    }
    if (recibe && f.golpe) {
      huesos.posar('golpe', 1 - (1 - f.reaccion * 0.82) * f.sigue, reloj);
      return;
    }
  }
  huesos.posar('reposo', 0, reloj);
}
