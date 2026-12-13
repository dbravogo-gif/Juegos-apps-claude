// El seguir a saltitos de la compañera (autor, 2026-12-13): en vez de rodar detrás del jugador, se
// queda quieta mientras él se aleja, y cada vez se hace un poco más pequeña, como cogiendo carrerilla;
// se agacha del todo, salta y cae junto a él, en el siguiente paso. Puro y sin Three.js, para probarlo.
//
// Se cuenta con `retraso`: cuánto se ha quedado atrás, por encima de la distancia normal de seguir.
// Mientras espera y se agacha, el retraso crece lo que anda el jugador (ella no se mueve); al volar,
// baja a cero de golpe (ella alcanza el sitio de seguir, que sigue andando).

/** Retraso con el que empieza a agacharse, en casillas: un salto cada dos casillas y pico al correr. */
export const RETRASO_SALTO = 0.8;
/** Lo que dura agacharse, volar, y recuperarse al caer (s). */
export const T_AGACHADA = 0.07;
export const T_VUELO = 0.24;
export const T_ATERRIZA = 0.1;
/** Altura del salto, en casillas. */
export const ALTO_SALTO = 0.32;
/** Parada con más retraso que esto: da un último salto; con menos, se arrima sin saltar. */
const RETRASO_ULTIMO = 0.4;
/** Tiempo parado antes del último salto (s), para no saltar a cada paso suelto del jugador. */
const ESPERA_PARADA = 0.1;
/** Cuánto se encoge del todo al agacharse (alto) y cuánto ensancha. */
const ALTO_AGACHADA = 0.62;
/** Cuánto se va encogiendo mientras espera, hasta la agachada. */
const ALTO_ANTICIPO = 0.25;

export type FaseSalto = 'espera' | 'agachada' | 'vuelo';

export interface PoseSalto {
  /** Cuánto se ha quedado atrás, en casillas (para pedirle el sitio al rastro). */
  retraso: number;
  /** Lo que se levanta del suelo, en casillas. */
  alto: number;
  /** Factores de escala: el alto y el ancho. */
  sy: number;
  sxz: number;
  fase: FaseSalto;
}

const suave = (u: number) => u * u * (3 - 2 * u);
const entre = (u: number) => Math.max(0, Math.min(1, u));

export class Saltos {
  private fase: FaseSalto = 'espera';
  private retraso = 0;
  /** Tiempo en la fase actual, y el retraso con el que empezó el vuelo. */
  private t = 0;
  private retrasoVuelo = 0;
  private parada = 0;
  /** Tiempo desde que cayó (null si ya se recuperó), para el apretón al aterrizar. */
  private desdeAterrizar = T_ATERRIZA;

  /** Vuelve a empezar (al aparecer o tras un salto de sitio). */
  reiniciar(): void {
    this.fase = 'espera';
    this.retraso = 0;
    this.t = 0;
    this.parada = 0;
    this.desdeAterrizar = T_ATERRIZA;
  }

  /** `anda`: lo que se ha movido el jugador en este fotograma, en casillas. */
  avanzar(dt: number, anda: number): PoseSalto {
    this.parada = anda > 0.001 ? 0 : this.parada + dt;
    this.desdeAterrizar = Math.min(T_ATERRIZA, this.desdeAterrizar + dt);
    let resto = dt;
    // Una fase puede acabar a mitad de fotograma: se gasta el tiempo que sobra en la siguiente.
    for (let vueltas = 0; vueltas < 4 && resto >= 0; vueltas++) {
      if (this.fase === 'espera') {
        this.retraso += anda * (resto / Math.max(dt, 1e-9));
        const quiere = this.retraso >= RETRASO_SALTO || (this.parada >= ESPERA_PARADA && this.retraso >= RETRASO_ULTIMO);
        if (quiere) {
          this.fase = 'agachada';
          this.t = 0;
        } else {
          // Parada y casi alcanzada: se arrima sin saltar.
          if (this.parada >= ESPERA_PARADA && this.retraso > 0) this.retraso = Math.max(0, this.retraso - resto * 6);
          break;
        }
      } else if (this.fase === 'agachada') {
        const falta = T_AGACHADA - this.t;
        const usa = Math.min(resto, falta);
        this.t += usa;
        this.retraso += anda * (usa / Math.max(dt, 1e-9));
        resto -= usa;
        if (this.t >= T_AGACHADA) {
          this.fase = 'vuelo';
          this.t = 0;
          this.retrasoVuelo = this.retraso;
        } else break;
      } else {
        const falta = T_VUELO - this.t;
        const usa = Math.min(resto, falta);
        this.t += usa;
        resto -= usa;
        this.retraso = this.retrasoVuelo * (1 - entre(this.t / T_VUELO));
        if (this.t >= T_VUELO) {
          this.fase = 'espera';
          this.t = 0;
          this.retraso = 0;
          this.desdeAterrizar = 0;
        } else break;
      }
    }
    return this.pose();
  }

  private pose(): PoseSalto {
    let sy = 1;
    let alto = 0;
    if (this.fase === 'espera') {
      // Cada vez más pequeña según se acerca el salto; recién caída, apretada y recuperándose.
      const anticipo = 1 - ALTO_ANTICIPO * entre(this.retraso / RETRASO_SALTO);
      const aterriza = 1 - 0.18 * (1 - entre(this.desdeAterrizar / T_ATERRIZA));
      sy = Math.min(anticipo, aterriza);
    } else if (this.fase === 'agachada') {
      const u = suave(entre(this.t / T_AGACHADA));
      sy = 1 - ALTO_ANTICIPO + (ALTO_AGACHADA - (1 - ALTO_ANTICIPO)) * u;
    } else {
      const u = entre(this.t / T_VUELO);
      alto = ALTO_SALTO * 4 * u * (1 - u);
      // Sale estirada y baja a su tamaño en el aire.
      const aire = 1 + 0.14 * Math.sin(Math.PI * u);
      sy = ALTO_AGACHADA + (aire - ALTO_AGACHADA) * suave(entre(u / 0.2));
    }
    return { retraso: this.retraso, alto, sy, sxz: 1 + (1 - sy) * 0.15, fase: this.fase };
  }
}
