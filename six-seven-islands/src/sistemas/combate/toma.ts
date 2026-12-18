import { DETALLES } from './detalles';
import { OLAS } from './ola';
import { Vector3 } from 'three/webgpu';
import type { Presentacion } from '../../core/presentacion';
import type { EfectosAtaque } from './efectos-ataque';
import { familiaDe, usaLlamas } from './familias';
import { gestoEn, tiempos, type Desenlace } from './secuencia';

/** Posiciones originales. El ataque nunca acumula desplazamientos de un fotograma al siguiente. */
export class Toma {
  readonly reloj: ReturnType<typeof tiempos>;
  readonly avance = new Vector3();
  readonly rechazo = new Vector3();
  private direccion = new Vector3();
  private inicio = new Vector3();
  private fin = new Vector3();

  constructor(readonly p: Presentacion, readonly resultado: Desenlace, readonly color: number, velocidad: number, private id = '', ensayoLargo = false) {
    const familia = familiaDe(id);
    const larga = ensayoLargo || p.forma === 'chorro' || OLAS.includes(id) || familia === 'mordisco' || usaLlamas(id) || DETALLES.has(id);
    this.reloj = tiempos(p.intensidad, velocidad, larga);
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
    const margen = this.resultado === 'inmune' ? 1.55 : this.resultado === 'fallo' ? 0.35 : 0.86;
    let alcance = this.p.forma === 'contacto' ? Math.max(0, distancia - margen) : 0.11;
    if (familia === 'mordisco') {
      // La separación en profundidad no evita que el atacante tape los colmillos en
      // pantalla. Reservar anchura para ambos cuerpos incluso en los fondos estrechos.
      const reserva = Math.max(2.2, (this.inicio.y + this.fin.y) * 1.85);
      const fraccion = 1 - reserva / Math.max(0.001, Math.abs(this.direccion.x));
      alcance = distancia * Math.max(0, Math.min(0.34, fraccion));
    } else if (familia === 'corte' && this.resultado === 'acierto') {
      alcance = Math.max(0, distancia - Math.max(1.24, Math.min(1.65, this.inicio.y + this.fin.y)));
    }
    // Un salto corto al lanzarse y un rebote al recoger el cuerpo.
    const salto = familia === 'mordisco'
      ? Math.min(1, alcance) * (0.19 * Math.sin(fase.salida * Math.PI) + 0.11 * Math.sin(fase.sigue * Math.PI))
      : fase.salto;
    const impulso = (-0.18 * fase.carga * (1 - fase.viaje) + alcance * fase.viaje) * fase.sigue;
    this.avance.copy(this.direccion).normalize().multiplyScalar(impulso).setY(fase.sigue ? salto : 0);
    this.rechazo.copy(this.direccion).normalize().multiplyScalar(fase.retroceso);
    // Los colmillos ya dibujan sus propias astillas. Mantener la estela y los bloqueos.
    if (familia !== 'mordisco' || !fase.golpe) {
      efectos.trazar(this.p, fase, this.inicio, this.fin, this.avance, this.color, this.resultado);
    }
    if (familia || efectos.acabado.ensayos.has(this.id)) {
      efectos.acabado.animar(familia, this.id, this.inicio, this.fin, this.color, this.p.intensidad, fase, this.resultado);
    } else efectos.acabado.malla.visible = false;
    if (OLAS.includes(this.id)) {
      efectos.ola.colocar(this.inicio, this.fin, this.resultado);
      efectos.ola.animar(fase, this.resultado, this.id);
    } else efectos.ola.grupo.visible = false;
    return fase;
  }
}
