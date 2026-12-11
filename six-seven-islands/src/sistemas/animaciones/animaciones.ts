// Subsistema «animaciones»: la prueba de animar las criaturas con los esqueletos de Meshy (autor,
// 2026-12-11: «puedes probarlo en las que ya tienes el esqueleto? Si sale bien subo el resto»). No forma
// parte del juego. Se abre con ?animaciones. Delante, las cuatro con huesos (arte/huesos.ts); detrás, el
// mismo modelo como se ve ahora, sin mover los huesos. Todas repiten a la vez lo que hacen en combate, con los mismos
// desplazamientos del cuerpo entero: atacar, recibir un golpe, debilitarse y volver.
// Teclas: espacio pausa; L, cámara lenta; 1 a 4 acercan la cámara a cada una; Esc o 0, todas.
// window.__ANIM__.en(segundos) para el ciclo en ese momento (para sacar fotogramas iguales cada vez).

import { Group, Mesh, Vector3 } from 'three/webgpu';
import { figuraCriatura } from '../../arte/criaturas3d';
import { Esqueleto, type Accion } from '../../arte/huesos';
import { MaterialDiorama, sueloY } from '../../arte/material';
import { Montaje } from '../../arte/montaje';
import { COLORES } from '../../arte/paleta';
import type { Ctx, Subsistema } from '../../motor/motor';
import type { Render } from '../render/render';

/** Las cuatro con esqueleto. «Inicial fuego evolucion 3» (el archivo del autor) no es Nokoribi, la de
 * fuego del juego: es otra criatura, así que se compara consigo misma, igual que las demás. */
const PAREJAS = [
  { nombre: 'Inicial fuego 3 (tu archivo)', modelo: 'esqueletos/inicial-infernal-3.glb' },
  { nombre: 'Inicial de planta (3.ª)', modelo: 'esqueletos/inicial-planta-3.glb' },
  { nombre: 'Inicial de roca (3.ª)', modelo: 'esqueletos/inicial-roca-3.glb' },
  { nombre: 'Kurokin', modelo: 'esqueletos/034-2.glb' },
] as const;

/** El ciclo: cada tramo con su acción y su duración (las del combate: 0,75 s, 0,55 s y 1,1 s). */
const CICLO: readonly { accion: Accion | 'vuelve'; dura: number }[] = [
  { accion: 'reposo', dura: 1.4 },
  { accion: 'ataque', dura: 0.75 },
  { accion: 'reposo', dura: 1 },
  { accion: 'golpe', dura: 0.55 },
  { accion: 'reposo', dura: 1 },
  { accion: 'caer', dura: 1.1 },
  { accion: 'vuelve', dura: 0.6 },
];
const DURACION = CICLO.reduce((a, c) => a + c.dura, 0);

/** El tramo del ciclo en `reloj` segundos, y cuánto lleva de él (0 a 1). */
function tramo(reloj: number): { accion: Accion | 'vuelve'; t: number } {
  let r = ((reloj % DURACION) + DURACION) % DURACION;
  for (const c of CICLO) {
    if (r < c.dura) return { accion: c.accion, t: r / c.dura };
    r -= c.dura;
  }
  return { accion: 'reposo', t: 0 };
}

const TAMANO = 1.5;
const COLUMNA = 2.7;
const FILA = 4;
/** De tres cuartos, como en combate: así se ve la embestida. */
const GIRO = -0.55;
const ELEVACION = (30 * Math.PI) / 180;

interface Figura {
  raiz: Group;
  sitio: Vector3;
  esqueleto: Esqueleto | null;
}

export class Animaciones implements Subsistema {
  static readonly id = 'animaciones';
  static readonly deps: readonly string[] = ['render'];

  private figuras: Figura[] = [];
  private mallas: Mesh[] = [];
  private suelo!: MaterialDiorama;
  private capa!: HTMLElement;
  private etiquetas: { el: HTMLElement; en: Vector3 }[] = [];
  private reloj = 0;
  private pausa = false;
  private lento = false;
  private foco = -1;
  private mira = new Vector3();
  private render!: Render;
  private alPulsar = (e: KeyboardEvent) => {
    if (e.code === 'Space') this.pausa = !this.pausa;
    else if (e.code === 'KeyL') this.lento = !this.lento;
    else if (/^Digit[1-4]$/.test(e.code)) this.foco = Number(e.code.slice(5)) - 1;
    else if (e.code === 'Escape' || e.code === 'Digit0') this.foco = -1;
  };

  async init(ctx: Ctx): Promise<void> {
    sueloY.value = 0;
    this.render = ctx.get<Render>('render');
    this.capa = document.createElement('div');
    this.capa.className = 'catalogo';
    document.body.append(this.capa);
    const ponEtiqueta = (texto: string, en: Vector3) => {
      const el = document.createElement('span');
      el.textContent = texto;
      this.capa.append(el);
      this.etiquetas.push({ el, en });
    };

    await Promise.all(
      PAREJAS.flatMap((p, i) =>
        [0, 1].map(async (fila) => {
          const raiz = await figuraCriatura(p.modelo, 'color', TAMANO);
          const sitio = new Vector3((i - 1.5) * COLUMNA, 0, fila === 0 ? FILA / 2 : -FILA / 2);
          raiz.position.copy(sitio);
          raiz.rotation.y = GIRO;
          ctx.escena.add(raiz);
          this.figuras.push({ raiz, sitio, esqueleto: fila === 0 ? Esqueleto.de(raiz) : null });
        }),
      ),
    );
    PAREJAS.forEach((p, i) => ponEtiqueta(p.nombre, new Vector3((i - 1.5) * COLUMNA, 0, FILA / 2 + 0.7)));
    ponEtiqueta('Con huesos →', new Vector3(-2 * COLUMNA - 0.2, 0.2, FILA / 2 - 0.3));
    ponEtiqueta('Como ahora →', new Vector3(-2 * COLUMNA - 0.2, 0.2, -FILA / 2 - 0.3));

    this.suelo = new MaterialDiorama({ color: COLORES.hierbaMenta, bordes: [-0.02, 0.32], rebote: 0.1 });
    const base = new Montaje();
    base.cajaRedonda(4 * COLUMNA + 3, 0.3, FILA + 3, -0.6, -0.3, 0, COLORES.hierbaMenta, 0.1);
    const tablero = new Mesh(base.fusionar(), this.suelo);
    tablero.receiveShadow = true;
    ctx.escena.add(tablero);
    this.mallas.push(tablero);

    const destino = this.destino(ctx);
    ctx.camara.position.copy(destino.pos);
    this.mira.copy(destino.mira);
    ctx.camara.lookAt(this.mira);
    const ayuda = document.createElement('p');
    ayuda.className = 'ayuda';
    ayuda.textContent = 'Espacio: pausa · L: cámara lenta · 1-4: acercarse · Esc: todas';
    this.capa.append(ayuda);
    window.addEventListener('keydown', this.alPulsar);
    (window as unknown as { __ANIM__: unknown }).__ANIM__ = {
      en: (segundos: number) => {
        this.pausa = true;
        this.reloj = segundos;
      },
      duracion: DURACION,
    };
  }

  /** Dónde se pone la cámara: todas a la vez, o la pareja enfocada. */
  private destino(ctx: Ctx): { pos: Vector3; mira: Vector3 } {
    const mira = this.foco < 0 ? new Vector3(-0.5, 0.6, 0) : new Vector3((this.foco - 1.5) * COLUMNA, 0.6, 0.3);
    let distancia = 7.5;
    if (this.foco < 0) {
      const fovH = 2 * Math.atan(Math.tan(((ctx.camara.fov / 2) * Math.PI) / 180) * ctx.camara.aspect);
      distancia = (4 * COLUMNA + 2.4) / 2 / Math.tan(fovH / 2) + FILA / 2;
    }
    return { pos: new Vector3(mira.x, mira.y + Math.sin(ELEVACION) * distancia, mira.z + Math.cos(ELEVACION) * distancia), mira };
  }

  actualizar(dt: number, ctx: Ctx): void {
    if (!this.pausa) this.reloj += dt * (this.lento ? 0.25 : 1);
    const { accion, t } = tramo(this.reloj);
    const delante = new Vector3(Math.sin(GIRO), 0, Math.cos(GIRO));
    for (const f of this.figuras) {
      // El cuerpo entero, como en combate (combate.ts: embestida, temblor y parpadeo, caída).
      const extra = new Vector3();
      let escala = 1;
      let visible = true;
      if (accion === 'ataque') {
        const k = t < 0.45 ? -Math.sin((t / 0.45) * Math.PI) * 0.15 : Math.sin(((t - 0.45) / 0.55) * Math.PI) * 0.8;
        extra.copy(delante).multiplyScalar(k);
      } else if (accion === 'golpe') {
        visible = t > 0.8 || Math.floor(t * 8) % 2 === 0;
        extra.set(Math.sin(t * 40) * 0.06 * (1 - t), 0, 0);
      } else if (accion === 'caer') {
        extra.set(0, -t * 0.5, 0);
        escala = 1 - t;
      } else if (accion === 'vuelve') {
        const u = t - 1;
        escala = 1 + 2.7 * u ** 3 + 1.7 * u ** 2;
      }
      f.raiz.position.copy(f.sitio).add(extra);
      f.raiz.scale.setScalar(Math.max(0.001, escala));
      f.raiz.visible = visible;
      f.esqueleto?.posar(accion === 'vuelve' ? 'reposo' : accion, accion === 'vuelve' ? 0 : t, this.reloj);
    }

    const d = this.destino(ctx);
    const k = Math.min(1, dt * 5);
    ctx.camara.position.lerp(d.pos, k);
    this.mira.lerp(d.mira, k);
    ctx.camara.lookAt(this.mira);
    this.render.enfocar(this.mira.x, 0, this.mira.z);
    const v = new Vector3();
    for (const { el, en } of this.etiquetas) {
      v.copy(en).project(ctx.camara);
      el.style.transform = `translate(${((v.x + 1) / 2) * innerWidth}px, ${((1 - v.y) / 2) * innerHeight}px) translate(-50%, 0)`;
    }
  }

  dispose(): void {
    for (const f of this.figuras) f.raiz.removeFromParent();
    for (const m of this.mallas) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    this.suelo.dispose();
    this.capa.remove();
    window.removeEventListener('keydown', this.alPulsar);
  }
}
