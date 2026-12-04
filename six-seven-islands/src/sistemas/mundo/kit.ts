// El kit canario de naturaleza, hecho por código en el estilo de juguete de ARTE.md: siete
// plantas, cuatro rocas y el muro de piedra seca. Cada pieza tiene unas pocas variantes por
// semilla y se repite por toda la isla, instanciada (ARTE.md, «Modelos del mundo»). Funciones
// puras y deterministas, con el origen en la base de la pieza, a ras de suelo.

import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry } from 'three/webgpu';
import { COLORES } from '../../arte/paleta';
import { Montaje, abollar, acanalar, apuntar, azar, doblar, elegir, ruido } from '../../arte/montaje';

/** Una hoja de juguete tumbada a lo largo de +z desde el origen: un huso aplastado con la punta caída. */
function hoja(largo: number, ancho: number, grueso: number, caida: number, lados = 6, anillos = 4): BufferGeometry {
  const g = new SphereGeometry(0.5, lados, anillos).rotateX(Math.PI / 2).scale(ancho, grueso, largo).translate(0, 0, largo / 2);
  return doblar(g, largo, caida);
}

/** Una hoja en dos mitades dobladas por el nervio, en V: la de las palmeras y las plataneras. */
function hojaDoble(largo: number, ancho: number, grueso: number, caida: number, pliegue = 0.35): BufferGeometry[] {
  return [-1, 1].map((s) => {
    const g = new SphereGeometry(0.5, 5, 4)
      .rotateX(Math.PI / 2)
      .scale(ancho / 2, grueso, largo)
      .translate((s * ancho) / 4, 0, largo / 2)
      .rotateZ(s * pliegue);
    return doblar(g, largo, caida);
  });
}

/** Levanta una hoja tumbada `sube` radianes, la gira `rumbo` alrededor de la vertical y la lleva a `en`. */
const orientar = (g: BufferGeometry, sube: number, rumbo: number, en: Vector3): BufferGeometry => g.rotateX(-sube).rotateY(rumbo).translate(en.x, en.y, en.z);

/** Un cilindro de `largo` que sale de `desde` hacia `dir`, más estrecho en la punta. */
const rama = (desde: Vector3, dir: Vector3, largo: number, base: number, punta: number, lados = 6): BufferGeometry =>
  apuntar(new CylinderGeometry(punta, base, largo, lados).translate(0, largo / 2, 0), desde, dir);

/** Palmera canaria: tronco grueso de anillos algo curvado, copa de catorce hojas y dátiles. */
export function palmera(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 2.1 + r() * 0.6;
  const curva = (r() - 0.5) * 0.6;
  const tramos = 7;
  const h = alto / tramos;
  for (let i = 0; i < tramos; i++) {
    const t0 = i / tramos;
    const t1 = (i + 1) / tramos;
    const x0 = curva * t0 * t0;
    const x1 = curva * t1 * t1;
    const rad = 0.21 - 0.04 * t0;
    const tramo = new CylinderGeometry(rad * 1.1, rad * 0.9, h * 1.04, 8).translate(0, (h * 1.04) / 2, 0);
    M.pon(apuntar(tramo, new Vector3(x0, t0 * alto, 0), new Vector3(x1 - x0, h, 0)), COLORES.troncoPalmera, i % 2 ? 0.9 : 1.04);
  }
  const cima = new Vector3(curva, alto, 0);
  M.pon(abollar(new SphereGeometry(0.26, 8, 6), 0.1, semilla).translate(cima.x, cima.y + 0.06, cima.z), COLORES.troncoPalmera, 0.8);
  const hojas = 14;
  for (let i = 0; i < hojas; i++) {
    const alta = i % 2 === 0;
    const largo = 1.25 + r() * 0.35;
    const rumbo = (i / hojas) * Math.PI * 2 + r() * 0.25;
    const sube = alta ? 0.75 + r() * 0.2 : 0.15 + r() * 0.2;
    hojaDoble(largo, 0.34, 0.035, alta ? 0.7 : 0.9).forEach((g, n) => M.pon(orientar(g, sube, rumbo, cima), n ? COLORES.verdePalmera : COLORES.verdePalmeraHondo, 0.94 + r() * 0.12));
  }
  for (const s of [-1, 1]) {
    M.pon(abollar(new SphereGeometry(0.11, 6, 4), 0.3, semilla + s).scale(1, 1.4, 1).translate(cima.x + s * 0.17, cima.y - 0.12, 0.08 * s), COLORES.datil);
  }
  return M.fusionar();
}

/** Platanera: tallo verde, seis hojas grandes dobladas por el nervio, el racimo y la bellota morada. */
export function platanera(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 0.85 + r() * 0.3;
  M.ponDegradado(new CylinderGeometry(0.08, 0.13, alto, 7).translate(0, alto / 2, 0), COLORES.troncoPlatanera, COLORES.hojaPlataneraHonda);
  const cima = new Vector3(0, alto - 0.05, 0);
  const hojas = 6;
  for (let i = 0; i < hojas; i++) {
    const largo = 0.85 + r() * 0.25;
    const rumbo = (i / hojas) * Math.PI * 2 + r() * 0.4;
    const sube = 0.65 + r() * 0.35;
    hojaDoble(largo, 0.54, 0.03, 0.55 + r() * 0.2, 0.25).forEach((g, n) => M.pon(orientar(g, sube, rumbo, cima), n ? COLORES.hojaPlatanera : COLORES.hojaPlataneraHonda, 0.95 + r() * 0.1));
  }
  const lado = r() * Math.PI * 2;
  const rx = Math.cos(lado) * 0.16;
  const rz = Math.sin(lado) * 0.16;
  M.pon(abollar(new SphereGeometry(0.11, 7, 5), 0.18, semilla).scale(1, 1.5, 1).translate(rx, alto - 0.3, rz), COLORES.racimo);
  M.pon(new ConeGeometry(0.05, 0.16, 6).rotateX(Math.PI).translate(rx, alto - 0.55, rz), COLORES.bellota);
  return M.fusionar();
}

/** Penacho de hojas de espada del drago: un corazón redondo y hojas largas en abanico hacia arriba. */
function penacho(M: Montaje, r: () => number, en: Vector3): void {
  M.pon(new SphereGeometry(0.12, 6, 4).translate(en.x, en.y, en.z), COLORES.verdeDragoHondo);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const g = hoja(0.5 + r() * 0.12, 0.1, 0.025, 0.14, 5, 3);
    M.pon(orientar(g, 0.25 + r() * 1.05, (i / n) * Math.PI * 2 + r() * 0.3, en), i % 2 ? COLORES.verdeDrago : COLORES.verdeDragoHondo, 0.95 + r() * 0.1);
  }
}

/**
 * Drago: tronco liso y grueso con raíces, cinco ramas que se abren en dos y un penacho en cada
 * punta, todos a una altura parecida: la copa en paraguas que lo distingue.
 */
export function drago(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 0.9 + r() * 0.2;
  // Tronco liso de un solo color, que se ensancha en la base: con otro color abajo parecía una maceta.
  M.pon(new CylinderGeometry(0.2, 0.27, alto, 10).translate(0, alto / 2, 0), COLORES.troncoDrago);
  M.pon(new CylinderGeometry(0.27, 0.38, 0.22, 10).translate(0, 0.11, 0), COLORES.troncoDrago, 0.94);
  const base = new Vector3(0, alto - 0.05, 0);
  const ramas = 5;
  for (let i = 0; i < ramas; i++) {
    const rumbo = (i / ramas) * Math.PI * 2 + r() * 0.4;
    const dir = new Vector3(Math.cos(rumbo) * 0.8, 0.6, Math.sin(rumbo) * 0.8).normalize();
    const l1 = 0.45 + r() * 0.15;
    M.pon(rama(base, dir, l1, 0.12, 0.085, 7), COLORES.troncoDrago);
    const p1 = base.clone().addScaledVector(dir, l1);
    for (const s of [-1, 1]) {
      const r2 = rumbo + s * 0.5;
      const dir2 = new Vector3(Math.cos(r2) * 0.5, 0.85, Math.sin(r2) * 0.5).normalize();
      const l2 = 0.3 + r() * 0.1;
      M.pon(rama(p1, dir2, l2, 0.08, 0.06), COLORES.troncoDrago, 1.04);
      penacho(M, r, p1.clone().addScaledVector(dir2, l2));
    }
  }
  return M.fusionar();
}

/** Cardón: un macizo apretado de columnas gruesas con cinco costillas, más altas en el centro. */
export function cardon(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const n = 8 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    // Reparto en girasol: las columnas se aprietan sin pisarse.
    const ang = i * 2.39996 + r() * 0.3;
    const d = 0.04 + 0.3 * Math.sqrt(i / n);
    const alto = 0.75 + r() * 0.45 + (1 - d / 0.34) * 0.35;
    const rad = 0.12 + r() * 0.025;
    const inclina = d * 0.4;
    const desde = new Vector3(Math.cos(ang) * d, 0, Math.sin(ang) * d);
    const dir = new Vector3(Math.cos(ang) * inclina, 1, Math.sin(ang) * inclina);
    const columna = acanalar(new CylinderGeometry(rad, rad * 1.06, alto, 10, 2, true).translate(0, alto / 2, 0), 5, 0.26);
    const tapa = acanalar(new SphereGeometry(rad, 10, 3, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, alto, 0), 5, 0.26);
    M.ponDegradado(apuntar(columna, desde, dir), COLORES.verdeCardonHondo, COLORES.verdeCardon, 0.94 + r() * 0.1);
    M.pon(apuntar(tapa, desde, dir), COLORES.verdeCardon, 1.05);
  }
  return M.fusionar();
}

/** Tabaiba: un arbusto en cúpula de ramas grises que acaban en rosetas redondas verde amarillento. */
export function tabaiba(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  M.pon(new CylinderGeometry(0.07, 0.1, 0.16, 6).translate(0, 0.08, 0), COLORES.ramaTabaiba);
  const base = new Vector3(0, 0.12, 0);
  const n = 7 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const rumbo = (i / n) * Math.PI * 2 + r() * 0.4;
    const dir = new Vector3(Math.cos(rumbo) * 0.9, 0.55 + r() * 0.45, Math.sin(rumbo) * 0.9).normalize();
    const l = 0.25 + r() * 0.13;
    M.pon(rama(base, dir, l, 0.045, 0.03, 5), COLORES.ramaTabaiba);
    const p = base.clone().addScaledVector(dir, l);
    M.pon(abollar(new SphereGeometry(0.17 + r() * 0.05, 7, 5), 0.15, semilla + i).scale(1, 0.65, 1).translate(p.x, p.y + 0.04, p.z), COLORES.verdeTabaiba, 0.9 + r() * 0.16);
  }
  for (let i = 0; i < 2; i++) {
    M.pon(abollar(new SphereGeometry(0.19, 7, 5), 0.15, semilla + 50 + i).scale(1, 0.65, 1).translate((i - 0.5) * 0.16, 0.42, (r() - 0.5) * 0.1), COLORES.verdeTabaiba, 1.04);
  }
  return M.fusionar();
}

/**
 * Tajinaste azul gigante, endémico de La Palma: roseta de hojas plateadas y una espiga alta hecha
 * de racimos de flores, azul abajo y más clara arriba.
 */
export function tajinaste(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const hojas = 9;
  for (let i = 0; i < hojas; i++) {
    const g = hoja(0.38 + r() * 0.1, 0.11, 0.03, 0.1, 5, 3);
    M.pon(orientar(g, 0.2 + r() * 0.35, (i / hojas) * Math.PI * 2 + r() * 0.3, new Vector3(0, 0.06, 0)), COLORES.hojaTajinaste, 0.92 + r() * 0.14);
  }
  const alto = 1.2 + r() * 0.6;
  const lado = new Vector3((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3);
  const racimos = 9;
  for (let i = 0; i < racimos; i++) {
    const t = i / (racimos - 1);
    const rad = 0.21 * (1 - 0.72 * t) + 0.03;
    const y = 0.32 + t * (alto - 0.35);
    const g = abollar(new SphereGeometry(rad, 7, 5), 0.2, semilla + i).scale(1, 1.3, 1).translate(lado.x * t * t, y, lado.z * t * t);
    M.pon(g, t < 0.55 ? COLORES.florTajinaste : COLORES.florTajinasteClaro, 0.92 + r() * 0.16);
  }
  M.pon(new ConeGeometry(0.13, 0.3, 7).translate(0, 0.18, 0), COLORES.hojaTajinaste, 0.85);
  return M.fusionar();
}

/** Roca de basalto redondeada, a veces con una piedra pequeña al lado; oscura abajo y clara arriba. */
export function rocaBasaltica(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const piedra = (rad: number, x: number, z: number, s: number) => {
    const g = abollar(new SphereGeometry(rad, 8, 6), 0.2, s)
      .scale(1, 0.6 + r() * 0.2, 0.85 + r() * 0.2)
      .rotateY(r() * Math.PI);
    g.computeBoundingBox();
    g.translate(x, -g.boundingBox!.min.y - rad * 0.12, z);
    M.ponDegradado(g, COLORES.basalto, COLORES.basaltoClaro);
  };
  piedra(0.34 + r() * 0.08, 0, 0, semilla);
  if (r() < 0.6) piedra(0.16 + r() * 0.06, 0.32, 0.12, semilla + 1);
  return M.fusionar();
}

/** Órganos: columnas hexagonales de basalto encajadas en panal, de alturas distintas. */
export function organos(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const R = 0.12;
  const paso = Math.sqrt(3) * R * 1.02;
  const celdas: [number, number][] = [[0, 0]];
  for (let k = 0; k < 6; k++) celdas.push([Math.cos((k * Math.PI) / 3) * paso, Math.sin((k * Math.PI) / 3) * paso]);
  celdas.forEach(([x, z], i) => {
    if (i > 0 && r() < 0.25) return;
    const alto = i === 0 ? 0.95 + r() * 0.3 : 0.35 + r() * 0.55;
    M.ponDegradado(new CylinderGeometry(R, R, alto, 6).translate(x, alto / 2, z), COLORES.basalto, COLORES.basaltoClaro, 0.92 + r() * 0.12);
    M.pon(new CylinderGeometry(R * 0.78, R, 0.05, 6).translate(x, alto + 0.025, z), COLORES.basaltoClaro, 1.05);
  });
  return M.fusionar();
}

/** Escoria volcánica: dos o tres terrones rojizos y porosos. */
export function escoria(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const n = 2 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const rad = i === 0 ? 0.26 : 0.12 + r() * 0.07;
    const g = abollar(new SphereGeometry(rad, 7, 5), 0.32, semilla + i * 13).scale(1, 0.7, 1);
    g.computeBoundingBox();
    const ang = r() * Math.PI * 2;
    const d = i === 0 ? 0 : 0.28;
    g.translate(Math.cos(ang) * d, -g.boundingBox!.min.y - rad * 0.15, Math.sin(ang) * d);
    M.ponDegradado(g, COLORES.escoriaHonda, COLORES.escoria);
  }
  return M.fusionar();
}

/** Un tramo de muro de piedra seca de una casilla, a lo largo de x (de -0,5 a 0,5): tres hiladas. */
export function muroPiedra(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const colores = [COLORES.basalto, COLORES.basaltoClaro, COLORES.basaltoClaro, COLORES.piedraParda, COLORES.piedraParda];
  const hilada = (y: number, alto: number, n: number) => {
    const largo = 1 / n;
    for (let i = 0; i < n; i++) {
      const g = abollar(new SphereGeometry(0.5, 6, 4), 0.12, semilla + i * 7 + Math.round(y * 100))
        .scale(largo * 1.25, alto * 1.35, 0.36 + r() * 0.06)
        .translate(-0.5 + largo * (i + 0.5), y + alto / 2, (r() - 0.5) * 0.04);
      M.pon(g, elegir(r, colores), 0.9 + r() * 0.2);
    }
  };
  hilada(0, 0.24, 4);
  hilada(0.2, 0.2, 3);
  hilada(0.38, 0.12, 4);
  return M.fusionar();
}

/**
 * Un tramo del sanatorio en ruinas de Abades (Tenerife; probador, 2026-12-02: «se lee como muretes de
 * huerta»): muro de cal desgastada, alto y sin techo, a lo largo de x (de -0,5 a 0,5). Manchas de
 * humedad y trozos donde se ve la piedra. Una variante tiene el hueco de una ventana; la otra, el
 * remate roto y cascotes al pie.
 */
export function ruina(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const cal = '#D9D2C3';
  const mancha = '#B8AE9C';
  const piedra = '#8F857A';
  const G = 0.22;
  const tramo = (x0: number, x1: number, y0: number, y1: number, color = cal) =>
    M.pon(new BoxGeometry(x1 - x0, y1 - y0, G).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), color, 0.94 + r() * 0.1);
  if (semilla % 2 === 0) {
    // El hueco de la ventana, entre dos pilares, con su alféizar y su dintel.
    tramo(-0.5, 0.5, 0, 0.55);
    // Remate recto: con escalones aquí también, el muro de fondo parecía almenado, de castillo.
    tramo(-0.5, -0.17, 0.55, 1.28);
    tramo(0.17, 0.5, 0.55, 1.26);
    tramo(-0.17, 0.17, 1.02, 1.27);
    M.pon(new BoxGeometry(0.4, 0.04, G + 0.06).translate(0, 0.57, 0), mancha);
  } else {
    // El remate roto, a escalones, y los cascotes que se cayeron.
    tramo(-0.5, 0.5, 0, 0.78);
    tramo(-0.5, -0.12, 0.78, 1.3);
    tramo(-0.12, 0.2, 0.78, 1.04);
    tramo(0.2, 0.5, 0.78, 0.9);
    for (let i = 0; i < 3; i++) {
      const g = abollar(new SphereGeometry(0.07 + r() * 0.04, 5, 3), 0.25, semilla + i * 13)
        .translate(0.05 + i * 0.16 + (r() - 0.5) * 0.05, 0.05, 0.2 + r() * 0.08);
      M.pon(g, i === 1 ? piedra : cal, 0.85 + r() * 0.15);
    }
  }
  // La humedad que sube desde el suelo y los trozos donde se cayó la cal, por las dos caras.
  for (const z of [G / 2 + 0.005, -G / 2 - 0.005]) {
    M.pon(new BoxGeometry(0.96, 0.16 + r() * 0.08, 0.01).translate(0, 0.09, z), mancha, 0.95);
    const px = (r() - 0.5) * 0.5;
    M.pon(new BoxGeometry(0.16 + r() * 0.1, 0.12 + r() * 0.08, 0.012).translate(px, 0.32 + r() * 0.15, z), piedra);
  }
  return M.fusionar();
}

/** Un laurel de la laurisilva: tronco algo torcido y una copa redonda de varias bolas abolladas. */
export function laurel(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 0.75 + r() * 0.35;
  const inclina = (r() - 0.5) * 0.25;
  M.pon(new CylinderGeometry(0.06, 0.1, alto, 5).translate(0, alto / 2, 0).rotateZ(inclina), COLORES.troncoLaurel);
  const cx = -Math.sin(inclina) * alto;
  const cy = Math.cos(inclina) * alto;
  const verdes = [COLORES.laurelHondo, COLORES.laurel, COLORES.laurelClaro];
  const bolas = 5;
  for (let i = 0; i < bolas; i++) {
    const centro = i === 0;
    const a = (i / bolas) * Math.PI * 2 + r();
    const rad = centro ? 0.44 + r() * 0.08 : 0.28 + r() * 0.1;
    const d = centro ? 0 : 0.3 + r() * 0.08;
    const y = cy + (centro ? 0.34 : 0.04 + r() * 0.2);
    const bola = abollar(new SphereGeometry(rad, 7, 5).scale(1, 0.82, 1), 0.12, semilla * 7 + i);
    M.pon(bola.translate(cx + Math.cos(a) * d, y, Math.sin(a) * d), centro ? COLORES.laurel : verdes[i % 3], 0.94 + r() * 0.12);
  }
  return M.fusionar();
}

/**
 * Lajas de lava del malpaís para una casilla: piedras dentadas negras, pardas y rojizas, una
 * punta y alguna mancha de liquen. Caben en la casilla (de -0,5 a 0,5) y salen del suelo (y = 0).
 */
export function lajasMalpais(semilla: number, colores: readonly string[] = [COLORES.lavaNegra, COLORES.lavaNegra, COLORES.lavaParda, COLORES.lavaRojiza]): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  // Una laja por celda de una rejilla de 3 × 3 desordenada, para que cubran el suelo.
  for (let i = 0; i < 9; i++) {
    if (r() < 0.2) continue;
    const rad = 0.12 + r() * 0.06;
    const alto = 0.06 + r() * 0.14;
    const g = new CylinderGeometry(rad * (0.45 + r() * 0.3), rad, alto, 5 + Math.floor(r() * 2), 1);
    const pos = g.getAttribute('position');
    for (let v = 0; v < pos.count; v++) {
      if (pos.getY(v) <= 0) continue;
      pos.setY(v, pos.getY(v) + ruido(pos.getX(v), 1, pos.getZ(v), semilla + i) * alto * 0.45);
    }
    g.computeVertexNormals();
    const x = ((i % 3) - 1) * 0.27 + (r() - 0.5) * 0.08;
    const z = (Math.floor(i / 3) - 1) * 0.27 + (r() - 0.5) * 0.08;
    g.rotateY(r() * Math.PI)
      .rotateX((r() - 0.5) * 0.4)
      .rotateZ((r() - 0.5) * 0.4)
      .translate(x, alto / 2 - 0.03, z);
    M.pon(g, elegir(r, colores), 0.88 + r() * 0.24);
  }
  const punta = 0.24 + r() * 0.14;
  M.pon(new ConeGeometry(0.07, punta, 4).rotateY(r()).translate((r() - 0.5) * 0.6, punta / 2 - 0.02, (r() - 0.5) * 0.6), COLORES.lavaNegra, 0.85);
  if (r() < 0.7) M.pon(new SphereGeometry(0.06, 5, 3).scale(1, 0.35, 1).translate((r() - 0.5) * 0.6, 0.01, (r() - 0.5) * 0.6), COLORES.liquen);
  return M.fusionar();
}

/**
 * Viña de La Geria (Lanzarote): la vid baja en su hoyo de picón negro, con el muro de piedra en
 * media luna que la protege del viento, al norte (de espaldas a la cámara).
 */
export function vid(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  M.pon(new CylinderGeometry(0.4, 0.3, 0.04, 14).translate(0, 0.01, 0), COLORES.picon, 0.7);
  const piedras = 7;
  for (let i = 0; i < piedras; i++) {
    const a = Math.PI + (i / (piedras - 1) - 0.5) * Math.PI * 1.1;
    const g = abollar(new SphereGeometry(0.5, 6, 4), 0.12, semilla + i)
      .scale(0.17, 0.14 + r() * 0.06, 0.12)
      .rotateY(a)
      .translate(Math.sin(a) * 0.4, 0.07, Math.cos(a) * 0.4);
    M.pon(g, elegir(r, [COLORES.basalto, COLORES.basaltoClaro, COLORES.piedraParda]), 0.9 + r() * 0.2);
  }
  M.pon(rama(new Vector3(), new Vector3(0.15, 1, 0.05), 0.24, 0.04, 0.03, 5), COLORES.troncoLaurel);
  M.pon(abollar(new SphereGeometry(0.2, 8, 6), 0.18, semilla).scale(1.25, 0.6, 1.1).translate(0.04, 0.3, 0.02), COLORES.verdeVid, 0.95 + r() * 0.1);
  for (const s of [-1, 1]) M.pon(abollar(new SphereGeometry(0.05, 6, 4), 0.3, semilla + s).scale(1, 1.4, 1).translate(s * 0.12, 0.2, 0.12), COLORES.uva);
  return M.fusionar();
}

/** Tunera (chumbera): palas planas y redondas que salen unas de otras, con higos picos en el borde. */
export function tunera(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const pala = (c: Vector3, giro: number, inclina: number, tam: number) => {
    const g = abollar(new SphereGeometry(0.5, 8, 6), 0.05, semilla).scale(tam * 0.75, tam, 0.11).rotateZ(inclina).rotateY(giro).translate(c.x, c.y, c.z);
    M.ponDegradado(g, COLORES.verdeTuneraHondo, COLORES.verdeTunera, 0.94 + r() * 0.1);
  };
  const base = 0.42;
  pala(new Vector3(0, base / 2 + 0.02, 0), r() * Math.PI, 0, base);
  pala(new Vector3(0.05, base / 2, 0.02), r() * Math.PI + 1.4, 0.1, base * 0.9);
  const arriba = 3 + Math.floor(r() * 3);
  for (let i = 0; i < arriba; i++) {
    const a = (i / arriba) * Math.PI * 2 + r();
    const t = 0.3 + r() * 0.06;
    const c = new Vector3(Math.cos(a) * 0.14, base + t * 0.35, Math.sin(a) * 0.14);
    pala(c, a + Math.PI / 2, (r() - 0.5) * 0.9, t);
    if (r() < 0.6) M.pon(new SphereGeometry(0.035, 6, 4).scale(1, 1.3, 1).translate(c.x, c.y + t * 0.5, c.z), COLORES.higoPico);
  }
  return M.fusionar();
}

/** Volcán de las cumbres: un cono de escorias con su cráter, ocre abajo y rojizo arriba. Mide 2 de ancho. */
export function volcan(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 0.75 + r() * 0.25;
  M.ponDegradado(abollar(new CylinderGeometry(0.32, 1, alto, 18, 4, true).translate(0, alto / 2, 0), 0.05, semilla), COLORES.conoOcre, COLORES.conoRojo);
  M.pon(new CylinderGeometry(0.3, 0.33, 0.06, 18, 1, true).translate(0, alto, 0), COLORES.conoRojo, 0.85);
  M.pon(new CylinderGeometry(0.3, 0.3, 0.02, 18).translate(0, alto - 0.08, 0), COLORES.crater);
  return M.fusionar();
}

/** Nube: unas bolas blancas aplastadas, juntas. Flota: su centro está en el origen. */
export function nube(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const n = 4 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const rad = 0.28 + r() * 0.18;
    M.pon(new SphereGeometry(rad, 9, 6).scale(1, 0.62, 0.85).translate((i - (n - 1) / 2) * 0.32, r() * 0.08, (r() - 0.5) * 0.25), COLORES.nube, 0.97 + r() * 0.03);
  }
  return M.fusionar();
}

/**
 * Colada de lava (no se pisa): las lajas del malpaís en negros y grises de basalto, sin el rojizo,
 * para que no se confunda con el malpaís, que sí se pisa.
 */
export const colada = (semilla: number): BufferGeometry => lajasMalpais(semilla, [COLORES.lavaNegra, COLORES.lavaNegra, COLORES.basalto, COLORES.crater]);

/** Sombrilla de playa: palo y tela a gajos de dos colores. */
export function sombrilla(semilla: number): BufferGeometry {
  const M = new Montaje();
  const color = [COLORES.toldoAzul, COLORES.geranio][semilla % 2];
  M.pon(new CylinderGeometry(0.025, 0.025, 1.25, 6).translate(0, 0.62, 0), COLORES.cal, 0.85);
  // La tela: un cono bajo, con gajos alternos de color y de blanco.
  const gajos = 8;
  for (let i = 0; i < gajos; i++) {
    const gajo = new ConeGeometry(0.62, 0.26, 2, 1, true, (i / gajos) * Math.PI * 2, (Math.PI * 2) / gajos).translate(0, 1.32, 0);
    M.pon(gajo, i % 2 ? COLORES.cal : color);
  }
  M.pon(new SphereGeometry(0.035, 6, 4).translate(0, 1.46, 0), COLORES.cal);
  // Clavada en la arena, nunca del todo recta.
  return M.fusionar().rotateZ(semilla % 2 ? 0.1 : -0.07);
}

/** Toalla de playa, a rayas, tendida en la arena: más larga que la casilla, hacia el norte. */
export function toalla(semilla: number): BufferGeometry {
  const M = new Montaje();
  const color = [COLORES.toldoAzul, COLORES.geranio, COLORES.carpinteriaVerde][semilla % 3];
  for (let i = 0; i < 5; i++) M.caja(0.62, 0.02, 0.27, 0, 0.01, 0.4 - i * 0.27, i % 2 ? COLORES.cal : color);
  // Tendida a mano: cada una, con su giro.
  return M.fusionar().rotateY(((semilla % 3) - 1) * 0.08);
}

/** Boya roja y blanca, flotando: bola, banda y un mástil con su luz. */
export function boya(_semilla: number): BufferGeometry {
  const M = new Montaje();
  M.pon(new SphereGeometry(0.18, 12, 8).translate(0, 0.08, 0), COLORES.geranio);
  M.pon(new CylinderGeometry(0.185, 0.185, 0.06, 12, 1, true).translate(0, 0.12, 0), COLORES.cal);
  M.pon(new CylinderGeometry(0.025, 0.035, 0.3, 6).translate(0, 0.38, 0), COLORES.cal, 0.9);
  M.pon(new SphereGeometry(0.045, 8, 6).translate(0, 0.55, 0), COLORES.amarilloLuz);
  return M.fusionar();
}

/** Barca de pescadores canaria: casco blanco, borda de color, cubierta de madera y dos bancos. */
export function barca(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const franja = elegir(r, [COLORES.toldoAzul, COLORES.carpinteriaVerde, COLORES.geranio]);
  // Cada barca, de un largo y con los bancos en su sitio.
  const largo = 1.3 + r() * 0.4;
  const banco = -0.35 + r() * 0.15;
  /** Lo estrecha hacia proa y popa (y lo hace menos hondo), igual que el casco. */
  const estrechar = (g: BufferGeometry, hondo = false): BufferGeometry => {
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const k = 1 - Math.pow(Math.min(1, Math.abs(pos.getX(i)) / (largo / 2)), 3) * 0.75;
      pos.setZ(i, pos.getZ(i) * k);
      if (hondo) pos.setY(i, pos.getY(i) * (0.8 + 0.2 * k));
    }
    g.computeVertexNormals();
    return g;
  };
  // Casco: media caña tumbada a lo largo de x y abierta hacia arriba (de θ = π a 2π queda abajo).
  const casco = new CylinderGeometry(0.32, 0.32, largo, 10, 8, false, Math.PI, Math.PI).rotateZ(Math.PI / 2);
  M.pon(estrechar(casco, true).translate(0, 0.2, 0), COLORES.cal);
  M.pon(estrechar(new BoxGeometry(largo - 0.04, 0.04, 0.6, 8, 1, 1)).translate(0, 0.17, 0), COLORES.maderaTostada);
  // La borda, de color: es lo que se ve desde arriba.
  for (const lado of [1, -1]) M.pon(estrechar(new BoxGeometry(largo - 0.02, 0.06, 0.07, 8, 1, 1).translate(0, 0, lado * 0.285)).translate(0, 0.23, 0), franja);
  for (const x of [banco, banco + 0.55]) M.caja(0.1, 0.04, 0.5, x, 0.25, 0, COLORES.maderaTostada, 0.9);
  return M.fusionar();
}

/**
 * La estatua que desentierra la arqueóloga en las dunas (Fuerteventura, 2026-11-13; provisional,
 * «ya veremos cómo ponemos la estatua»): un bloque de piedra medio enterrado e inclinado, con una
 * cabeza tallada de criatura ancestral, y alrededor las estacas y la cuerda de la excavación.
 */
export function estatuaEnterrada(semilla: number): BufferGeometry {
  const M = new Montaje();
  const piedra = '#B9AE9C';
  const sombra = '#5E5248';
  // El foso de la excavación: arena removida, más oscura, alrededor de la estatua.
  M.pon(new CylinderGeometry(0.56, 0.6, 0.03, 12).translate(0, 0.015, 0), '#B08C5E');
  // El cuerpo, medio enterrado e inclinado, más alto que una persona: de un palmo no se leía como
  // estatua (probador, 2026-11-24).
  M.pon(abollar(new BoxGeometry(0.56, 0.95, 0.46, 1, 2, 1), 0.025, semilla).rotateZ(0.12).translate(0.02, 0.42, 0), piedra, 0.95);
  M.pon(new BoxGeometry(0.5, 0.08, 0.5).rotateZ(0.12).translate(0.06, 0.88, 0), piedra, 0.85);
  // La cabeza de la criatura ancestral: hocico largo, cuencas de los ojos y dos cuernos hacia atrás.
  M.pon(new SphereGeometry(0.27, 9, 6).scale(1, 0.9, 1.05).translate(0.1, 1.12, 0.02), piedra);
  M.pon(new BoxGeometry(0.22, 0.17, 0.3).translate(0.12, 1.05, 0.27), piedra, 0.93);
  M.pon(new SphereGeometry(0.035, 5, 3).translate(0.12, 1.02, 0.43), sombra);
  for (const s of [-1, 1]) {
    M.pon(new SphereGeometry(0.05, 5, 4).translate(0.1 + s * 0.13, 1.17, 0.24), sombra);
    M.pon(new ConeGeometry(0.06, 0.42, 6).rotateX(-1.0).rotateZ(s * 0.35).translate(0.1 + s * 0.17, 1.36, -0.16), piedra, 0.88);
  }
  // Las estacas en las esquinas, la cuerda roja alrededor y la cuadrícula que cruza el foso.
  const R = 0.46;
  const esquinas: [number, number][] = [[-R, -R], [R, -R], [R, R], [-R, R]];
  for (const [x, z] of esquinas) M.pon(new CylinderGeometry(0.022, 0.022, 0.4, 5).translate(x, 0.2, z), COLORES.maderaTostada);
  const cuerda = (x0: number, z0: number, x1: number, z1: number, y: number) => {
    const largo = Math.hypot(x1 - x0, z1 - z0);
    M.pon(new BoxGeometry(largo, 0.014, 0.014).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate((x0 + x1) / 2, y, (z0 + z1) / 2), COLORES.geranio);
  };
  for (let i = 0; i < 4; i++) cuerda(...esquinas[i]!, ...esquinas[(i + 1) % 4]!, 0.34);
  cuerda(-R, 0, R, 0, 0.05);
  cuerda(0, -R, 0, R, 0.05);
  // Un cubo y una pala apoyados en una esquina.
  M.pon(new CylinderGeometry(0.08, 0.065, 0.14, 8).translate(-0.4, 0.07, 0.26), '#6B7C8F');
  M.pon(new BoxGeometry(0.03, 0.42, 0.03).rotateZ(0.5).translate(0.36, 0.2, -0.3), COLORES.maderaTostada);
  M.pon(new BoxGeometry(0.12, 0.14, 0.02).rotateZ(0.5).translate(0.45, 0.03, -0.3), '#7D848C');
  return M.fusionar().rotateY((semilla % 4) * 0.12);
}

/**
 * Un lomo de duna (Las Dunas, Fuerteventura; 2026-11-13): una cúpula de arena baja y ancha, que se
 * sale un poco de su casilla para fundirse con las de al lado. Puestos en fila, las crestas que no
 * se pisan quedan redondeadas en vez de en bloques.
 */
export function lomoDuna(semilla: number): BufferGeometry {
  const M = new Montaje();
  const cupula = new SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.55, 1.25, 1.55);
  M.pon(abollar(cupula, 0.03, semilla), COLORES.crestaDuna);
  return M.fusionar();
}

/**
 * Una roca con grabados de pies (Tindaya, Fuerteventura; 2026-11-13): una laja clara y casi plana,
 * con pares de huellas oscuras talladas encima, todas mirando hacia el mismo lado. Las de verdad son
 * de los antiguos majoreros; aquí solo se toma la idea de pies tallados en la roca.
 */
export function rocaGrabada(semilla: number): BufferGeometry {
  const M = new Montaje();
  M.pon(abollar(new BoxGeometry(0.9, 0.26, 0.8, 3, 1, 3), 0.05, semilla).translate(0, 0.13, 0), '#C9A97E', 0.95);
  // Las huellas: dos plantas de pie por par, alargadas, con los dedos hacia el norte.
  const pares: [number, number][] = [[-0.2, -0.15], [0.18, 0.12], [-0.12, 0.22]];
  for (const [x, z] of pares) {
    for (const s of [-1, 1]) {
      M.pon(new CylinderGeometry(0.05, 0.05, 0.02, 8).scale(1, 1, 2.1).translate(x + s * 0.065, 0.265, z), '#6E5238');
    }
  }
  return M.fusionar();
}

/**
 * Una escultura de calle (Puerto del Rosario, la ciudad de las esculturas; 2026-11-13): una pieza
 * abstracta sobre un pedestal de cantería, con aros y bloques de colores distintos según la
 * variante. No copia ninguna obra real: solo la idea de esculturas modernas por las calles.
 */
export function escultura(semilla: number): BufferGeometry {
  const M = new Montaje();
  M.pon(new BoxGeometry(0.6, 0.3, 0.6).translate(0, 0.15, 0), COLORES.canteria);
  if (semilla % 2) {
    // Un aro de hierro oxidado, de pie, atravesado por una barra.
    M.pon(new TorusGeometry(0.28, 0.06, 6, 16).translate(0, 0.62, 0), '#9A4E2C');
    M.pon(new CylinderGeometry(0.04, 0.04, 0.8, 6).rotateZ(0.6).translate(0, 0.62, 0), '#4D4B54');
  } else {
    // Tres bloques apilados y girados, como piedras en equilibrio, del color de la isla.
    for (let i = 0; i < 3; i++) M.pon(new BoxGeometry(0.34 - i * 0.06, 0.2, 0.3 - i * 0.05).rotateY(i * 0.7).translate(0, 0.4 + i * 0.2, 0), i === 1 ? COLORES.cal : '#C9A97E', 0.95);
  }
  return M.fusionar();
}

/**
 * Una cometa de kitesurf sobre el mar (Sotavento; probador, 2026-11-13): la tabla en el agua, dos
 * líneas finas y el ala en arco, arriba, de un color vivo según la variante.
 */
export function cometa(semilla: number): BufferGeometry {
  const M = new Montaje();
  const color = ['#E85A4F', '#2BB3B1', '#F2B33D'][semilla % 3];
  M.pon(new BoxGeometry(0.5, 0.04, 0.16).translate(0, 0.02, 0), COLORES.cal);
  // Cada variante, a una altura y con una inclinación distintas: el viento no las pone iguales.
  const alto = 2.3 + (semilla % 3) * 0.25;
  M.pon(new TorusGeometry(0.62, 0.07, 4, 14, Math.PI).scale(1, 0.55, 1.6).rotateZ(((semilla % 5) - 2) * 0.08).translate(0, alto, 0), color, 0.95);
  for (const s of [-1, 1]) {
    const largo = Math.hypot(0.62, alto);
    M.pon(new CylinderGeometry(0.008, 0.008, largo, 3).rotateZ(-s * Math.atan2(0.62, alto)).translate((s * 0.62) / 2, alto / 2, 0), '#3A3A3A');
  }
  return M.fusionar();
}

/**
 * La boca de una cueva marina en el acantilado (Ajuy, Fuerteventura; 2026-11-13): un risco de roca
 * oscura del tamaño del solar, con un arco negro donde está la puerta (`puerta`, en casillas desde
 * el centro). Se entra por él como por la puerta de una casa.
 */
export function bocaCueva(ancho: number, fondo: number, puerta: number, semilla: number): BufferGeometry {
  const M = new Montaje();
  const roca = '#4E4644';
  const alto = 1.8;
  // El risco: bloques abollados, más altos al fondo.
  for (let i = 0; i < ancho; i++) {
    for (let j = 0; j < fondo; j++) {
      const x = i - (ancho - 1) / 2;
      const z = j - (fondo - 1) / 2;
      const h = alto * (0.75 + 0.25 * (1 - j / Math.max(1, fondo - 1))) * (0.9 + ((semilla >>> (i + j * 3)) & 3) * 0.06);
      M.pon(abollar(new BoxGeometry(1.04, h, 1.04, 2, 2, 2), 0.12, semilla + i * 7 + j).translate(x, h / 2, z), roca, 0.9 + ((i + j) % 3) * 0.05);
    }
  }
  // El arco de la entrada, negro, en la cara sur, y un umbral de arena oscura.
  const zSur = fondo / 2 + 0.03;
  M.pon(new BoxGeometry(0.8, 1.05, 0.08).translate(puerta, 0.52, zSur), '#141012');
  M.pon(new CylinderGeometry(0.4, 0.4, 0.08, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(puerta, 1.05, zSur), '#141012');
  return M.fusionar();
}

/**
 * Un molino majorero (Fuerteventura; 2026-11-22): la torre redonda y encalada (o de piedra, según
 * la variante), con su puerta verde, el capirote de madera y cuatro aspas de listones que miran al
 * sur, hacia la cámara. Solo se ve: no se gira (las aspas que se giran son las del gimnasio de Aire).
 */
export function molino(semilla: number): BufferGeometry {
  const M = new Montaje();
  const piedra = semilla % 2 === 1;
  const torre = piedra ? '#B49A78' : COLORES.cal;
  M.pon(new CylinderGeometry(0.27, 0.34, 1.5, 12).translate(0, 0.75, 0), torre);
  M.pon(new CylinderGeometry(0.36, 0.37, 0.1, 12).translate(0, 0.05, 0), piedra ? '#8E7558' : COLORES.canteria);
  M.pon(new BoxGeometry(0.22, 0.42, 0.06).translate(0, 0.21, 0.32), COLORES.carpinteriaVerde);
  M.pon(new BoxGeometry(0.12, 0.14, 0.05).translate(0, 1.0, 0.29), '#2B2320');
  // El capirote, de madera, y el eje que sale hacia delante.
  M.pon(new ConeGeometry(0.33, 0.42, 12).translate(0, 1.71, 0), COLORES.maderaTostada);
  M.pon(new CylinderGeometry(0.04, 0.04, 0.42, 6).rotateX(Math.PI / 2).translate(0, 1.55, 0.36), '#4D4B54');
  // Cuatro aspas en cruz, cada una con su larguero y su bastidor de listones, algo girada según la
  // variante: los molinos no se paran todos igual.
  const giro = semilla % 3 * 0.25 + 0.3;
  for (let i = 0; i < 4; i++) {
    const a = giro + (i * Math.PI) / 2;
    const brazo = (g: BufferGeometry) => g.rotateZ(a).translate(0, 1.55, 0.55);
    M.pon(brazo(new BoxGeometry(0.04, 0.95, 0.03).translate(0, 0.48, 0)), COLORES.maderaTostada);
    M.pon(brazo(new BoxGeometry(0.2, 0.62, 0.012).translate(0.11, 0.6, 0.005)), COLORES.crema, 0.95);
    for (const y of [0.35, 0.6, 0.85]) M.pon(brazo(new BoxGeometry(0.22, 0.025, 0.02).translate(0.11, y, 0.02)), COLORES.maderaTostada, 0.9);
  }
  return M.fusionar();
}

/**
 * Una cabra majorera (2026-11-22): cuerpo, patas, cuello, cabeza con cuernos hacia atrás y barba.
 * Tres capas según la variante: parda, blanca y negra con manchas. Mira hacia +x; el giro la orienta.
 */
export function cabra(semilla: number): BufferGeometry {
  const M = new Montaje();
  const [pelo, mancha] = ([['#7A5638', '#3B2A20'], ['#E9E3D7', '#B9A78E'], ['#2E2A28', '#E9E3D7']] as const)[semilla % 3]!;
  // Cada capa, con el cuerpo y los cuernos algo distintos: no son clones.
  const largo = 0.4 + (semilla % 3) * 0.03;
  const cuerno = 0.13 + (semilla % 3) * 0.025;
  M.pon(new BoxGeometry(largo, 0.2, 0.18).translate(0, 0.32, 0), pelo);
  M.pon(new BoxGeometry(0.16, 0.12, 0.185).translate(-0.06, 0.37, 0), mancha, 0.96);
  for (const [x, z] of [[0.15, 0.06], [0.15, -0.06], [-0.15, 0.06], [-0.15, -0.06]] as const) {
    M.pon(new BoxGeometry(0.05, 0.23, 0.05).translate(x, 0.115, z), pelo, 0.9);
    M.pon(new BoxGeometry(0.055, 0.04, 0.055).translate(x, 0.02, z), '#2B2320');
  }
  M.pon(new BoxGeometry(0.08, 0.16, 0.09).rotateZ(-0.5).translate(0.23, 0.45, 0), pelo);
  M.pon(new BoxGeometry(0.16, 0.1, 0.1).translate(0.31, 0.53, 0), pelo, 1.04);
  M.pon(new BoxGeometry(0.03, 0.06, 0.03).translate(0.36, 0.45, 0), mancha);
  for (const z of [-0.035, 0.035]) {
    M.pon(new ConeGeometry(0.02, cuerno, 5).rotateZ(1.1).translate(0.25, 0.62, z), '#5A4A3A');
    M.pon(new BoxGeometry(0.03, 0.05, 0.08).translate(0.28, 0.57, z * 2.4), pelo, 0.92);
  }
  M.pon(new BoxGeometry(0.06, 0.08, 0.04).rotateZ(0.6).translate(-0.23, 0.42, 0), pelo, 0.9);
  return M.fusionar();
}

/**
 * Una carreta de romería (Tegueste, 2026-12-02): la caja de madera sobre dos ruedas grandes, la lanza
 * hacia delante (+x, hacia la yunta) y, encima, un arco de hojas de palma con flores y frutas, como
 * las que se adornan para la romería. Dos variantes de colores.
 */
export function carreta(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const madera = '#6E4426';
  // La caja y sus barandas.
  M.pon(new BoxGeometry(0.72, 0.08, 0.5).translate(-0.05, 0.36, 0), madera);
  for (const z of [-0.24, 0.24]) M.pon(new BoxGeometry(0.72, 0.14, 0.03).translate(-0.05, 0.46, z), '#7A4E2C');
  M.pon(new BoxGeometry(0.03, 0.14, 0.5).translate(-0.41, 0.46, 0), '#7A4E2C');
  // Las ruedas, con su eje.
  for (const z of [-0.29, 0.29]) {
    M.pon(new CylinderGeometry(0.22, 0.22, 0.05, 12).rotateX(Math.PI / 2).translate(-0.08, 0.22, z), '#5E3E24');
    M.pon(new CylinderGeometry(0.06, 0.06, 0.07, 8).rotateX(Math.PI / 2).translate(-0.08, 0.22, z), '#3B2A20');
  }
  M.pon(new BoxGeometry(0.04, 0.04, 0.6).translate(-0.08, 0.22, 0), '#3B2A20');
  // La lanza, hacia la yunta.
  M.pon(new BoxGeometry(0.55, 0.035, 0.035).translate(0.55, 0.36, 0), madera);
  // El arco de palma, de lado a lado, con flores y frutas colgando.
  const flores = semilla % 2 ? ['#E24B3B', '#F2C94C', '#F6E3EA', '#E98A3A'] : ['#C2407A', '#F2C94C', '#FFFFFF', '#7B5BB6'];
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    const y = 0.5 + Math.sin(a) * 0.42;
    const z = Math.cos(a) * 0.24;
    M.pon(new BoxGeometry(0.06, 0.05, 0.1).rotateX(a).translate(-0.05, y, z), i % 2 ? '#4E8A3A' : '#3F7A30');
    if (i > 0 && i < 6) M.pon(new SphereGeometry(0.05, 6, 4).translate(-0.05 + (r() - 0.5) * 0.06, y - 0.05, z), flores[i % 4]!);
  }
  // Frutas y hojas en la caja: plátanos, naranjas y algún saco.
  for (let i = 0; i < 5; i++) M.pon(new SphereGeometry(0.06, 6, 4).translate(-0.3 + i * 0.12, 0.45, (r() - 0.5) * 0.25), i % 2 ? '#E98A3A' : '#F2C94C');
  M.pon(new BoxGeometry(0.16, 0.12, 0.14).translate(-0.28, 0.46, 0.1), '#C9B48A', 0.95);
  return M.fusionar();
}

/**
 * Una yunta de bueyes (la romería de Tegueste): dos bueyes canarios, rubios y fuertes, lado a lado,
 * con el yugo de madera sobre el cuello. Miran hacia +x; la lanza de la carreta llega por detrás.
 * Cuerpos redondeados, con cruz, cuello, cabeza grande y cuernos claros abiertos, y el rabo: hechos
 * de cajas, a la distancia de juego se leían como sillas o arcones (probador, 2026-12-02).
 */
export function yunta(semilla: number): BufferGeometry {
  const M = new Montaje();
  const [pelo, sombra] = semilla % 2 ? ['#B8672E', '#7E4120'] : ['#A9582A', '#723818'];
  const largo = 0.36 + (semilla % 3) * 0.015;
  const cuerno = 0.2 + (semilla % 2) * 0.04;
  for (const [n, z] of [[0, -0.18], [1, 0.18]] as const) {
    // El cuerpo, un barril redondo, y la cruz, algo más alta, sobre las patas de delante.
    M.pon(abollar(new SphereGeometry(0.5, 10, 6), 0.05, semilla + n).scale(largo * 2, 0.34, 0.27).translate(-0.04, 0.42, z), pelo);
    M.pon(abollar(new SphereGeometry(0.5, 6, 4), 0.05, semilla + n + 3).scale(0.26, 0.24, 0.24).translate(0.17, 0.5, z), pelo, 1.04);
    M.pon(new SphereGeometry(0.5, 6, 3).scale(0.42, 0.12, 0.22).translate(-0.06, 0.29, z), sombra, 0.95);
    for (const [x, dz] of [[0.18, 0.07], [0.18, -0.07], [-0.24, 0.07], [-0.24, -0.07]] as const) {
      M.pon(new CylinderGeometry(0.04, 0.032, 0.26, 5, 1, true).translate(x, 0.18, z + dz), sombra);
      M.pon(new CylinderGeometry(0.034, 0.04, 0.05, 5, 1, true).translate(x, 0.025, z + dz), '#2B2320');
    }
    // El cuello, inclinado hacia la cabeza, grande y baja, con el hocico claro.
    M.pon(new CylinderGeometry(0.08, 0.11, 0.2, 6, 1, true).rotateZ(-1.0).translate(0.3, 0.46, z), pelo);
    M.pon(abollar(new SphereGeometry(0.5, 7, 5), 0.06, semilla + n + 7).scale(0.22, 0.17, 0.16).translate(0.42, 0.42, z), pelo, 1.05);
    M.pon(new SphereGeometry(0.5, 6, 4).scale(0.11, 0.1, 0.13).translate(0.53, 0.38, z), '#E3CFAF');
    for (const s2 of [-1, 1]) {
      // Los cuernos, claros con la punta oscura, abiertos hacia los lados y hacia arriba.
      M.pon(new ConeGeometry(0.03, cuerno, 6).translate(0, cuerno / 2, 0).rotateX(s2 * 1.05).translate(0.4, 0.5, z + s2 * 0.06), '#F1E6D2');
      M.pon(new ConeGeometry(0.012, 0.05, 5).translate(0, 0.025, 0).rotateX(s2 * 0.7).translate(0.4, 0.5 + cuerno * 0.5, z + s2 * (0.06 + cuerno * 0.86)), '#3B2A20');
      M.pon(new BoxGeometry(0.05, 0.03, 0.07).translate(0.38, 0.45, z + s2 * 0.1), sombra);
    }
    // El rabo, colgando, con su borla oscura.
    M.pon(new CylinderGeometry(0.012, 0.015, 0.26, 5).rotateZ(-0.15).translate(-0.4, 0.34, z), pelo);
    M.pon(new SphereGeometry(0.03, 4, 3).scale(1, 1.6, 1).translate(-0.42, 0.21, z), '#2B2320');
  }
  // El yugo, de un buey al otro, sobre el cuello, con su manta roja.
  M.pon(new BoxGeometry(0.07, 0.07, 0.62).translate(0.27, 0.58, 0), '#4A3020');
  M.pon(new BoxGeometry(0.12, 0.02, 0.5).translate(0.25, 0.62, 0), '#B3263A');
  M.pon(new BoxGeometry(0.5, 0.03, 0.03).translate(-0.05, 0.4, 0), '#6A4426');
  return M.fusionar();
}

/**
 * La marquesina de la guagua (Tenerife, 2026-12-02; el probador: «no hay parada ni guagua»): techo
 * verde, cristal detrás, un banco y, al lado, el poste con su disco de parada. De frente a la
 * cámara (+z).
 */
export function parada(_semilla: number): BufferGeometry {
  const M = new Montaje();
  const verde = '#2E7D4F';
  for (const x of [-0.42, 0.42]) M.pon(new BoxGeometry(0.05, 0.95, 0.05).translate(x, 0.475, -0.18), '#5A6470');
  M.pon(new BoxGeometry(1.02, 0.06, 0.56).translate(0, 0.98, -0.02), verde);
  M.pon(new BoxGeometry(1.04, 0.03, 0.58).translate(0, 1.02, -0.02), '#E9E4D8');
  M.pon(new BoxGeometry(0.84, 0.62, 0.03).translate(0, 0.58, -0.2), '#A9D3DE', 0.95);
  M.pon(new BoxGeometry(0.84, 0.05, 0.035).translate(0, 0.28, -0.2), '#5A6470');
  // El banco, con sus patas.
  M.pon(new BoxGeometry(0.7, 0.05, 0.16).translate(0, 0.3, -0.1), '#C9A26B');
  for (const x of [-0.3, 0.3]) M.pon(new BoxGeometry(0.04, 0.28, 0.04).translate(x, 0.14, -0.1), '#5A6470');
  // El poste de la parada, con el disco verde y blanco.
  M.pon(new CylinderGeometry(0.025, 0.025, 1.25, 8).translate(0.58, 0.625, 0.12), '#5A6470');
  M.pon(new CylinderGeometry(0.15, 0.15, 0.03, 18).rotateX(Math.PI / 2).translate(0.58, 1.25, 0.12), verde);
  M.pon(new CylinderGeometry(0.1, 0.1, 0.035, 18).rotateX(Math.PI / 2).translate(0.58, 1.25, 0.125), '#F7F4EC');
  M.pon(new BoxGeometry(0.1, 0.03, 0.04).translate(0.58, 1.25, 0.145), verde);
  return M.fusionar();
}

/**
 * La guagua (Tenerife, 2026-12-02): verde por abajo y crema por arriba, con la fila de ventanas,
 * el parabrisas, el letrero de destino ámbar y cuatro ruedas. Mira hacia +x; ocupa unas tres casillas.
 */
export function guagua(semilla: number): BufferGeometry {
  const M = new Montaje();
  const verde = semilla % 2 ? '#2F8A4E' : '#33804A';
  // Dos modelos: la larga, con el aire acondicionado detrás, y la corta, con él delante.
  const L = semilla % 2 ? 2.4 : 2.6;
  M.pon(new BoxGeometry(L, 0.34, 0.86).translate(0, 0.38, 0), verde);
  M.pon(new BoxGeometry(L, 0.44, 0.84).translate(0, 0.77, 0), '#EFE8D6');
  M.pon(new BoxGeometry(L - 0.4, 0.24, 0.87).translate(-0.12, 0.78, 0), '#2B3A4A');
  for (let i = 0; i < 6; i++) M.pon(new BoxGeometry(0.05, 0.25, 0.875).translate(-L / 2 + 0.2 + i * (L - 0.6) / 5, 0.78, 0), '#EFE8D6');
  M.pon(new BoxGeometry(L - 0.1, 0.05, 0.8).translate(0, 1.01, 0), '#F7F4EC');
  M.pon(new BoxGeometry(0.6, 0.09, 0.5).translate(semilla % 2 ? 0.3 : -0.4, 1.07, 0), '#D9D3C6');
  // Delante (+x): el parabrisas, el letrero de destino y los faros.
  M.pon(new BoxGeometry(0.03, 0.36, 0.72).translate(L / 2 + 0.005, 0.74, 0), '#2B3A4A');
  M.pon(new BoxGeometry(0.035, 0.08, 0.5).translate(L / 2 + 0.01, 0.94, 0), '#F2C94C');
  for (const z of [-0.3, 0.3]) M.pon(new BoxGeometry(0.03, 0.06, 0.1).translate(L / 2 + 0.01, 0.34, z), '#FFF3C4');
  M.pon(new BoxGeometry(0.03, 0.5, 0.2).translate(L / 2 - 0.25, 0.6, 0.435), '#2B3A4A');
  for (const x of [-0.85, 0.85]) {
    for (const z of [-0.43, 0.43]) M.pon(new CylinderGeometry(0.17, 0.17, 0.1, 12).rotateX(Math.PI / 2).translate(x, 0.17, z), '#22252A');
  }
  return M.fusionar();
}

/**
 * Un pino lejano del pinar que cubre la tierra entre zonas (Tenerife): tronco y tres conos de pocas
 * caras. Ligero, porque son cientos en una sola malla.
 */
export function pinoLejano(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  M.pon(new CylinderGeometry(0.06, 0.09, 0.7, 5).translate(0, 0.35, 0), '#6E4430');
  const verdes = ['#2F5A36', '#3A6A40', '#28482E'];
  for (let i = 0; i < 3; i++) {
    const rad = 0.55 - i * 0.14;
    M.pon(new ConeGeometry(rad, 0.75 - i * 0.08, 6).translate((r() - 0.5) * 0.06, 0.75 + i * 0.36, (r() - 0.5) * 0.06), verdes[(i + semilla) % 3]!, 0.92 + r() * 0.14);
  }
  return M.fusionar();
}

/**
 * Una viña en espaldera (La Matanza, 2026-12-02): un tramo de fila de un metro, con su seto de hojas
 * sobre los alambres, los postes y racimos colgando por delante. Las casillas seguidas hacen filas
 * largas; en su hoyo de La Geria, desde la cámara parecían lechugas (probador).
 */
export function espaldera(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  for (const x of [-0.5, 0.5]) M.pon(new BoxGeometry(0.05, 0.7, 0.05).translate(x, 0.35, 0), '#7A5A3A');
  M.pon(new BoxGeometry(1.0, 0.015, 0.015).translate(0, 0.62, 0), '#9A9A9A');
  for (let i = 0; i < 3; i++) {
    M.pon(rama(new Vector3(-0.33 + i * 0.33, 0, 0), new Vector3((r() - 0.5) * 0.2, 1, 0), 0.3, 0.035, 0.025, 4), COLORES.troncoLaurel);
    const hojas = abollar(new SphereGeometry(0.5, 8, 6), 0.2, semilla * 3 + i).scale(0.44, 0.34, 0.26);
    M.pon(hojas.translate(-0.33 + i * 0.33, 0.52 + r() * 0.05, 0), COLORES.verdeVid, 0.9 + r() * 0.15);
  }
  for (let i = 0; i < 3; i++) {
    const x = -0.4 + i * 0.4 + (r() - 0.5) * 0.1;
    for (const [dx, dy] of [[0, 0], [0.04, 0.04], [-0.04, 0.04], [0, 0.08]] as const) {
      M.pon(new SphereGeometry(0.038, 4, 3).translate(x + dx, 0.36 + dy, 0.13), COLORES.uva);
    }
  }
  return M.fusionar();
}

/**
 * La puerta del Sello (Las Cañadas del Teide, 2026-12-02): una losa de piedra enorme en la falda del
 * volcán, con su marco, y en el centro los trece círculos del Sello (uno en medio, seis alrededor y
 * seis más afuera), de color ocre. Mira hacia +z (hacia la cámara).
 */
export function sello(semilla: number): BufferGeometry {
  const M = new Montaje();
  M.pon(abollar(new BoxGeometry(1.3, 1.9, 0.5, 2, 3, 1), 0.05, semilla).translate(0, 0.95, -0.1), '#5E5650');
  M.pon(new BoxGeometry(1.05, 1.55, 0.12).translate(0, 0.9, 0.17), '#7C736A');
  const disco = (x: number, y: number, r: number) => M.pon(new CylinderGeometry(r, r, 0.04, 12).rotateX(Math.PI / 2).translate(x, y, 0.25), '#C9A24E');
  disco(0, 0.95, 0.08);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 2;
    disco(Math.cos(a) * 0.22, 0.95 + Math.sin(a) * 0.22, 0.07);
    disco(Math.cos(a) * 0.42, 0.95 + Math.sin(a) * 0.42, 0.06);
  }
  return M.fusionar();
}

/**
 * Un almendro en flor (las cumbres de Gran Canaria, 2026-11-22): tronco oscuro y torcido, con la
 * copa de flores blancas y rosas, más ligera y abierta que la del laurel.
 */
export function almendro(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 0.7 + r() * 0.25;
  const inclina = (r() - 0.5) * 0.35;
  M.pon(new CylinderGeometry(0.05, 0.09, alto, 5).translate(0, alto / 2, 0).rotateZ(inclina), '#4A3A32');
  const cx = -Math.sin(inclina) * alto;
  const cy = Math.cos(inclina) * alto;
  const flores = ['#F6E3EA', '#EDB7C9', '#FFFFFF', '#F2CBD8'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r();
    const d = i === 0 ? 0 : 0.26 + r() * 0.1;
    const rad = i === 0 ? 0.34 : 0.22 + r() * 0.08;
    const bola = abollar(new SphereGeometry(rad, 7, 5).scale(1, 0.75, 1), 0.15, semilla * 5 + i);
    M.pon(bola.translate(cx + Math.cos(a) * d, cy + 0.2 + r() * 0.15, Math.sin(a) * d), flores[i % 4]!, 0.96 + r() * 0.06);
  }
  return M.fusionar();
}

/**
 * El Roque Nublo (2026-11-22): un monolito de roca parda, alto y algo inclinado, sobre una base de
 * peñascos, y a su lado una aguja más baja (el Fraile). Ocupa su casilla y se ve desde lejos.
 */
export function roque(semilla: number): BufferGeometry {
  const M = new Montaje();
  const base = (rad: number, x: number, z: number, s: number) => {
    const g = abollar(new SphereGeometry(rad, 8, 6), 0.22, s).scale(1, 0.55, 1);
    g.computeBoundingBox();
    M.ponDegradado(g.translate(x, -g.boundingBox!.min.y - 0.05, z), '#6F5E4E', '#9A8670');
  };
  base(0.75, 0, 0, semilla);
  base(0.45, 0.55, 0.25, semilla + 1);
  base(0.4, -0.5, -0.2, semilla + 2);
  // El monolito: tres bloques de roca apilados, cada uno algo movido y girado, muy abollados, y la
  // cima redondeada. Con un solo prisma liso parecía una losa (probador, 2026-11-23).
  const bloques: [number, number, number, number, number][] = [
    // radio abajo, radio arriba, alto, desplazamiento x, giro
    [0.52, 0.46, 1.6, 0, 0],
    [0.46, 0.44, 1.5, 0.06, 0.5],
    [0.44, 0.36, 1.2, 0.03, 1.1],
  ];
  let y = 0.35;
  bloques.forEach(([abajo, arriba, alto, dx, giro], i) => {
    const g = abollar(new CylinderGeometry(arriba, abajo, alto, 8, 3), 0.2, semilla + 3 + i).rotateY(giro).rotateZ(0.04 * (i - 1));
    M.ponDegradado(g.translate(dx, y + alto / 2, 0), i === 0 ? '#6F5E4E' : '#7C6A57', i === 2 ? '#B9A285' : '#A48E74');
    y += alto - 0.08;
  });
  M.ponDegradado(abollar(new SphereGeometry(0.37, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0.18, semilla + 6).translate(0.03, y - 0.04, 0), '#A48E74', '#C2AC8E');
  // El Fraile, la aguja más baja de al lado.
  M.ponDegradado(abollar(new CylinderGeometry(0.14, 0.27, 1.7, 7, 3), 0.18, semilla + 7).translate(0.66, 1.05, 0.22), '#6F5E4E', '#A48E74');
  return M.fusionar();
}

/**
 * Un pino canario (Tamadaba, 2026-11-22): tronco alto y rojizo, y la copa en pisos de agujas verde
 * oscuro, más estrecha arriba. Alto, para que el pinar se lea como bosque.
 */
export function pino(semilla: number): BufferGeometry {
  const r = azar(semilla);
  const M = new Montaje();
  const alto = 1.5 + r() * 0.5;
  M.pon(new CylinderGeometry(0.07, 0.12, alto, 6).translate(0, alto / 2, 0), '#7A4A32');
  const verdes = ['#2F5A36', '#3B6B40', '#27492D'];
  for (let i = 0; i < 4; i++) {
    const rad = 0.55 - i * 0.11;
    const y = alto * 0.45 + i * 0.36;
    M.pon(abollar(new SphereGeometry(rad, 8, 5).scale(1, 0.45, 1), 0.18, semilla * 3 + i).translate((r() - 0.5) * 0.08, y, (r() - 0.5) * 0.08), verdes[i % 3]!, 0.94 + r() * 0.1);
  }
  return M.fusionar();
}

/**
 * El barco de línea entre islas (2026-11-23; el probador: «no hay barco en ningún muelle»): casco
 * blanco con la línea de flotación azul, dos cubiertas con ventanas, el puente y una chimenea. Mira
 * hacia +x; ocupa unas dos casillas de largo. Va en las `B` del mapa, junto al muelle.
 */
export function barco(semilla: number): BufferGeometry {
  const M = new Montaje();
  const color = ['#2E5E8E', '#B23A3A'][semilla % 2]!;
  M.pon(new BoxGeometry(2.2, 0.45, 0.9).translate(0, 0.15, 0), COLORES.cal);
  M.pon(new ConeGeometry(0.45, 0.6, 4).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4).scale(1, 0.75, 1).translate(1.38, 0.15, 0), COLORES.cal);
  M.pon(new BoxGeometry(2.24, 0.12, 0.94).translate(0, -0.02, 0), color);
  M.pon(new BoxGeometry(1.5, 0.32, 0.72).translate(-0.15, 0.53, 0), COLORES.cal, 0.97);
  for (let i = 0; i < 6; i++) M.pon(new BoxGeometry(0.12, 0.1, 0.74).translate(-0.75 + i * 0.24, 0.56, 0), '#2B3A4A');
  M.pon(new BoxGeometry(0.55, 0.26, 0.6).translate(0.25, 0.82, 0), COLORES.cal);
  M.pon(new BoxGeometry(0.5, 0.08, 0.62).translate(0.27, 0.86, 0), '#2B3A4A');
  // Cada naviera, su chimenea: de su color y en otro sitio.
  M.pon(new CylinderGeometry(0.11, 0.13, 0.4, 10).translate(-0.45 - (semilla % 2) * 0.25, 0.9, 0), color);
  return M.fusionar();
}

/** Todas las piezas del kit, por nombre. */
export const KIT = {
  laurel,
  palmera,
  drago,
  platanera,
  cardon,
  tabaiba,
  tajinaste,
  roca: rocaBasaltica,
  organos,
  escoria,
  lajas: (s: number) => lajasMalpais(s),
  colada,
  muro: muroPiedra,
  ruina,
  vid,
  tunera,
  volcan,
  nube,
  boya,
  barca,
  sombrilla,
  toalla,
  estatua: estatuaEnterrada,
  grabado: rocaGrabada,
  duna: lomoDuna,
  escultura,
  cometa,
  molino,
  cabra,
  carreta,
  yunta,
  parada,
  guagua,
  pinoLejano,
  espaldera,
  sello,
  almendro,
  roque,
  pino,
  barco,
} satisfies Record<string, (semilla: number) => BufferGeometry>;

export type PiezaKit = keyof typeof KIT;

/** Cuántas variantes de cada pieza se usan en la isla. */
// Cada variante es una llamada de dibujo más por trozo de la isla: pocas, y las justas para que
// no se vean repetidas (con giro y escala distintos ya varían bastante).
export const VARIANTES: Record<PiezaKit, number> = {
  laurel: 3,
  palmera: 2,
  drago: 1,
  platanera: 2,
  cardon: 2,
  tabaiba: 2,
  tajinaste: 2,
  roca: 3,
  organos: 1,
  escoria: 2,
  lajas: 3,
  colada: 3,
  muro: 2,
  ruina: 2,
  vid: 2,
  tunera: 2,
  volcan: 3,
  nube: 2,
  boya: 1,
  barca: 2,
  sombrilla: 2,
  toalla: 3,
  estatua: 1,
  grabado: 1,
  duna: 2,
  escultura: 2,
  cometa: 3,
  molino: 2,
  cabra: 3,
  carreta: 2,
  yunta: 2,
  parada: 1,
  guagua: 2,
  pinoLejano: 3,
  espaldera: 2,
  sello: 1,
  almendro: 3,
  roque: 1,
  pino: 3,
  barco: 2,
};

/** La geometría de una variante de una pieza del kit. */
export const piezaKit = (tipo: PiezaKit, variante: number): BufferGeometry => KIT[tipo](variante * 131 + 7);
