import { OLAS } from './ola';
import { Vector3 } from 'three/webgpu';
import type { Presentacion } from '../../core/presentacion';
import type { EfectosAtaque } from './efectos-ataque';
import { familiaDe } from './familias';
import { gestoEn, tiempos, type Desenlace } from './secuencia';

/** Posiciones originales. El ataque nunca acumula desplazamientos de un fotograma al siguiente. */
export class Toma {
  readonly reloj: ReturnType<typeof tiempos>;
  readonly avance = new Vector3();
  readonly rechazo = new Vector3();
  private direccion = new Vector3();
  private inicio = new Vector3();
  private fin = new Vector3();

  constructor(readonly p: Presentacion, readonly resultado: Desenlace, readonly color: number, velocidad: number, private id = '') {
    this.reloj = tiempos(p.intensidad, velocidad, p.forma === 'chorro' || OLAS.includes(id));
  }

  colocar(desde: Vector3, hasta: Vector3): void {
    this.inicio.copy(desde);
    this.fin.copy(hasta);
    if (this.resultado === 'fallo' && !OLAS.includes(this.id)) {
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
    const familia = familiaDe(this.id);
    // Dejar sitio a la hoja o a las pinzas entre los dos cuerpos, también con un atacante ancho.
    const armado = familia === 'corte' || familia === 'mordisco';
    const hueco = armado ? Math.max(1.24, Math.min(1.65, this.inicio.y + this.fin.y)) : 0.86;
    const margen = this.resultado === 'inmune' ? 1.55 : this.resultado === 'fallo' ? 0.35 : hueco;
    const alcance = this.p.forma === 'contacto' ? Math.max(0, distancia - margen) : 0.11;
    const impulso = (-0.18 * fase.carga * (1 - fase.viaje) + alcance * fase.viaje) * fase.sigue;
    this.avance.copy(this.direccion).normalize().multiplyScalar(impulso).setY(fase.salto);
    this.rechazo.copy(this.direccion).normalize().multiplyScalar(fase.retroceso);
    efectos.trazar(this.p, fase, this.inicio, this.fin, this.avance, this.color, this.resultado);
    if (familia) {
      efectos.acabado.animar(familia, this.id, this.inicio, this.fin, this.color, this.p.intensidad, fase, this.resultado);
    } else efectos.acabado.malla.visible = false;
    if (OLAS.includes(this.id)) {
      efectos.ola.colocar(this.inicio, this.fin, this.resultado);
      efectos.ola.animar(fase, this.resultado, this.id);
    } else efectos.ola.grupo.visible = false;
    return fase;
  }
}
