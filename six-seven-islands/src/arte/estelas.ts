// Las estelas de la sima (los glifos de Quetzaón) y el permafrost de Hieltitan (autor, 2026-12-14):
// piedra y hielo con formas simples, sin modelo. Cada glifo es un dibujo en un lienzo, tallado en las
// cuatro caras de su estela; al tocarlo bien se enciende en oro y echa un haz de luz al cielo.

import { AdditiveBlending, BoxGeometry, CanvasTexture, Color, CylinderGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicNodeMaterial, PlaneGeometry, SRGBColorSpace } from 'three/webgpu';
import { float, uniform, uv } from 'three/tsl';
import { MaterialDiorama } from './material';
import { piezaHielo, type PiezaHielo } from './hielo';
import { HIELO_MESHY } from '../data/edificios-meshy';
import { COLORES } from './paleta';

type Pincel = (c: CanvasRenderingContext2D, s: number) => void;

/** Los dibujos de los glifos, con trazos gruesos (se leen de lejos), en un lienzo de lado `s`. */
export const DIBUJOS: Readonly<Record<string, Pincel>> = {
  // Un círculo con ocho rayos.
  sol: (c, s) => {
    c.beginPath();
    c.arc(s / 2, s / 2, s * 0.17, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(s / 2 + Math.cos(a) * s * 0.27, s / 2 + Math.sin(a) * s * 0.27);
      c.lineTo(s / 2 + Math.cos(a) * s * 0.4, s / 2 + Math.sin(a) * s * 0.4);
      c.stroke();
    }
  },
  // Media luna, hueca.
  luna: (c, s) => {
    c.beginPath();
    c.arc(s / 2, s / 2, s * 0.32, Math.PI * 0.35, Math.PI * 1.65);
    c.arc(s * 0.62, s / 2, s * 0.24, Math.PI * 1.55, Math.PI * 0.45, true);
    c.closePath();
    c.stroke();
  },
  // Un triángulo con la cima partida por la nieve.
  montana: (c, s) => {
    c.beginPath();
    c.moveTo(s * 0.12, s * 0.82);
    c.lineTo(s / 2, s * 0.16);
    c.lineTo(s * 0.88, s * 0.82);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(s * 0.33, s * 0.46);
    c.lineTo(s * 0.43, s * 0.4);
    c.lineTo(s / 2, s * 0.48);
    c.lineTo(s * 0.58, s * 0.4);
    c.lineTo(s * 0.67, s * 0.46);
    c.stroke();
  },
  // Una línea que ondula, con cabeza y lengua.
  serpiente: (c, s) => {
    c.beginPath();
    c.moveTo(s * 0.15, s * 0.8);
    c.bezierCurveTo(s * 0.55, s * 0.95, s * 0.2, s * 0.45, s * 0.5, s * 0.45);
    c.bezierCurveTo(s * 0.8, s * 0.45, s * 0.45, s * 0.1, s * 0.75, s * 0.2);
    c.stroke();
    c.beginPath();
    c.arc(s * 0.77, s * 0.2, s * 0.06, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(s * 0.82, s * 0.17);
    c.lineTo(s * 0.92, s * 0.1);
    c.stroke();
  },
  // Tres soplos curvos.
  viento: (c, s) => {
    for (const [y, largo] of [
      [0.3, 0.62],
      [0.5, 0.72],
      [0.7, 0.55],
    ] as const) {
      c.beginPath();
      c.moveTo(s * 0.14, s * y);
      c.lineTo(s * largo, s * y);
      c.arc(s * largo, s * (y - 0.07), s * 0.07, Math.PI / 2, -Math.PI, true);
      c.stroke();
    }
  },
};

/** Un lienzo blanco sobre transparente (el material le da el color: tallado oscuro o encendido). */
function lienzo(pintar: (c: CanvasRenderingContext2D, s: number) => void, ancho = 128, alto = ancho): CanvasTexture {
  const el = document.createElement('canvas');
  el.width = ancho;
  el.height = alto;
  const c = el.getContext('2d')!;
  c.strokeStyle = c.fillStyle = '#fff';
  c.lineWidth = ancho * 0.07;
  c.lineCap = c.lineJoin = 'round';
  pintar(c, ancho);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const TALLADO = new Color('#2A2522');
const ENCENDIDO = new Color('#FFD25E');

export interface Estela {
  raiz: Group;
  /** Enciende o apaga el glifo (y su haz); `arder` lo hace todo más fuerte (el puzle resuelto). */
  encender(si: boolean, arder?: boolean): void;
}

const piedra = new MaterialDiorama({ color: COLORES.basalto, bordes: [-0.1, 0.4], especular: 0.05, rebote: 0.12 });

/** Una estela de basalto con su glifo en las cuatro caras. Sin glifo, la inscripción: ancha y con renglones. */
export function figuraEstela(glifo: string | undefined): Estela {
  const raiz = new Group();
  const inscripcion = !glifo;
  const [an, al, fo] = inscripcion ? [1.5, 1.15, 0.45] : [0.62, 1.7, 0.42];
  const cuerpo = new Mesh(new BoxGeometry(an, al, fo), piedra);
  cuerpo.position.y = al / 2;
  raiz.add(cuerpo);
  const textura = inscripcion
    ? lienzo(
        (c, s) => {
          // Renglones de signos pequeños: la inscripción que se lee al hablarle.
          c.lineWidth = s * 0.025;
          for (let r = 0; r < 4; r++)
            for (let i = 0; i < 9; i++) {
              const x = s * (0.08 + i * 0.1);
              const y = s * (0.12 + r * 0.11);
              const d = s * 0.06;
              c.beginPath();
              const signo = (r * 9 + i) % 3;
              if (signo === 0) c.arc(x + d / 2, y + d / 2, d * 0.42, 0, Math.PI * 2);
              else if (signo === 1) {
                c.moveTo(x, y + d);
                c.lineTo(x + d / 2, y);
                c.lineTo(x + d, y + d);
              } else {
                c.moveTo(x, y);
                c.lineTo(x + d, y + d);
                c.moveTo(x + d, y);
                c.lineTo(x, y + d);
              }
              c.stroke();
            }
        },
        256,
        128,
      )
    : lienzo(DIBUJOS[glifo!] ?? DIBUJOS.sol!);
  const mat = new MeshBasicNodeMaterial({ map: textura, transparent: true, depthWrite: false });
  mat.color.copy(TALLADO);
  const lado = inscripcion ? [1.3, 0.65] : [0.52, 0.52];
  const caras = inscripcion ? [0] : [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  for (const giro of caras) {
    const cara = new Mesh(new PlaneGeometry(lado[0], lado[1]), mat);
    const d = (Math.abs(Math.sin(giro)) > 0.5 ? an : fo) / 2 + 0.006;
    cara.position.set(Math.sin(giro) * d, inscripcion ? al * 0.62 : al * 0.64, Math.cos(giro) * d);
    cara.rotation.y = giro;
    raiz.add(cara);
  }
  // El haz que sube al cielo cuando el glifo arde: fino y desvanecido hacia arriba, sin corte plano
  // (probador, 2026-12-15: los cinco a la vez tapaban un tercio de la pantalla).
  const brillo = uniform(0.16);
  const materialHaz = new MeshBasicNodeMaterial({ color: '#FFD978', transparent: true, blending: AdditiveBlending, depthWrite: false });
  materialHaz.opacityNode = brillo.mul(float(1).sub(uv().y).pow(1.6));
  const haz = new Mesh(new CylinderGeometry(0.07, 0.2, 10, 10, 1, true), materialHaz);
  haz.position.y = al + 5;
  haz.visible = false;
  raiz.add(haz);
  return {
    raiz,
    encender(si, arder = false) {
      mat.color.copy(si ? ENCENDIDO : TALLADO);
      haz.visible = si && !inscripcion;
      // Ardiendo, más intenso pero apenas más ancho: con la cámara cerca, tapaban media pantalla.
      brillo.value = arder ? 0.5 : 0.3;
      haz.scale.set(arder ? 1.4 : 1, 1, arder ? 1.4 : 1);
    },
  };
}

export interface Permafrost {
  raiz: Group;
  /** Lo deshace un poco: 0, entero; 1, ya no está (se encoge hacia abajo, se calienta y se aclara). */
  fundir(k: number): void;
}

/**
 * Una pared de hielo azul que no se derrite nunca, con una sombra enorme dentro: la de Meshy en cuanto carga
 * (data/edificios-meshy.ts); hasta entonces, un bloque translúcido hecho por código.
 */
export function figuraPermafrost(): Permafrost {
  const raiz = new Group();
  let meshy: PiezaHielo | null = null;
  const provisional: Mesh[] = [];
  const hielo = new MeshBasicNodeMaterial({ color: '#A9DDF2', transparent: true, opacity: 0.55, depthWrite: false });
  const bloque = new Mesh(new BoxGeometry(1.7, 2.3, 0.9), hielo);
  bloque.position.y = 1.15;
  bloque.renderOrder = 2;
  // Unas lascas de hielo por fuera, para que no parezca una caja.
  const lasca = new IcosahedronGeometry(0.42, 0);
  for (const [x, y, z, e] of [
    [-0.75, 0.35, 0.4, 1],
    [0.8, 0.5, 0.35, 0.8],
    [0.1, 2.25, 0.3, 0.9],
    [-0.5, 1.9, 0.42, 0.6],
    [0.6, 1.5, 0.45, 0.7],
  ] as const) {
    const m = new Mesh(lasca, hielo);
    m.position.set(x, y, z);
    m.scale.set(e, e * 1.3, e * 0.7);
    m.renderOrder = 2;
    raiz.add(m);
    provisional.push(m);
  }
  // La sombra de dentro: algo grande y encogido, que se ve a través del hielo.
  const sombra = new Mesh(new IcosahedronGeometry(0.62, 1), new MeshBasicNodeMaterial({ color: '#0E1820' }));
  sombra.position.set(0, 1.1, 0.05);
  sombra.scale.set(1.15, 1.45, 0.5);
  raiz.add(sombra, bloque);
  provisional.push(sombra, bloque);
  // La de Meshy tapa el paso entero (la boca de la gruta y algo de las paredes) y trae la sombra pintada.
  // Va delante de la boca, no dentro: centrada en su casilla, 1,9 de ancho en un pasillo de 1 dejaba los
  // lados metidos en las paredes y solo asomaba la parte de arriba (autor, 2026-12-15: «no se ve entera»).
  void piezaHielo(HIELO_MESHY.permafrost, 2.5, 1.9).then((p) => {
    p.raiz.scale.z = 0.72;
    p.raiz.position.z = 0.42;
    raiz.remove(...provisional);
    for (const m of p.materiales) {
      m.transparent = true;
      m.opacity = 0.94;
    }
    raiz.add(p.raiz);
    meshy = p;
  });
  const frio = new Color('#A9DDF2');
  const blanco = new Color('#FFFFFF');
  const calor = new Color('#FFC08A');
  return {
    raiz,
    fundir(k) {
      const caliente = Math.sin(Math.min(1, k * 1.4) * Math.PI);
      hielo.color.copy(frio).lerp(calor, caliente * 0.8);
      hielo.opacity = 0.55 * (1 - k * k);
      if (meshy) {
        meshy.tinte.value.copy(blanco).lerp(calor, caliente * 0.8);
        for (const m of meshy.materiales) m.opacity = 0.94 * (1 - k * k);
      }
      raiz.scale.set(1 + 0.12 * k, Math.max(0.02, 1 - k), 1 + 0.12 * k);
      sombra.visible = k < 0.6;
    },
  };
}
