import { Vector3 } from 'three/webgpu';
import type { Presentacion } from '../../core/presentacion';
import type { EfectosAtaque } from './efectos-ataque';
import { gestoEn, tiempos, type Desenlace } from './secuencia';

/** Posiciones originales. El ataque nunca acumula desplazamientos de un fotograma al siguiente. */
export class Toma {
  readonly reloj: ReturnType<typeof tiempos>;
  readonly avance = new Vector3();
  readonly rechazo = new Vector3();
  private direccion = new Vector3();
  private inicio = new Vector3();
  private fin = new Vector3();

  constructor(readonly p: Presentacion, readonly resultado: Desenlace, readonly color: number, velocidad: number) {
    this.reloj = tiempos(p.intensidad, velocidad, p.forma === 'chorro');
  }

  colocar(desde: Vector3, hasta: Vector3): void {
    this.inicio.copy(desde);
    this.fin.copy(hasta);
    if (this.resultado === 'fallo') {
      const lateral = this.direccion.subVectors(hasta, desde).setY(0).normalize();
      this.fin.x += lateral.z * 1.65;
      this.fin.z -= lateral.x * 1.65;
      this.fin.y += 0.7;
    }
    this.direccion.subVectors(this.fin, desde).setY(0);
  }

  posar(segundos: number, efectos: EfectosAtaque) {
    const fase = gestoEn(this.p, this.reloj, segundos, this.resultado);
    const distancia = this.direccion.length();
    // Un contacto debe llegar hasta la rival incluso si el gesto inicial es concentrarse (Pálpito).
    const margen = this.resultado === 'inmune' ? 1.55 : this.resultado === 'fallo' ? 0.35 : 0.86;
    const alcance = this.p.forma === 'contacto' ? Math.max(0, distancia - margen) : 0.11;
    const impulso = (-0.18 * fase.carga * (1 - fase.viaje) + alcance * fase.viaje) * fase.sigue;
    this.avance.copy(this.direccion).normalize().multiplyScalar(impulso).setY(fase.salto);
    this.rechazo.copy(this.direccion).normalize().multiplyScalar(fase.retroceso);
    efectos.trazar(this.p, fase, this.inicio, this.fin, this.avance, this.color, this.resultado);
    return fase;
  }
}
