// Las casas canarias, hechas por código en el estilo de juguete de ARTE.md: rural, de balcones o
// la blanca de azotea de Lanzarote,
// con variantes para el refugio, la tienda, el museo y el gimnasio, y el faro. Geometrías con color
// por vértice, para dibujarlas con un solo material. Funciones puras y deterministas: la misma
// semilla da siempre la misma pieza.

import { BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, RingGeometry, SphereGeometry, TorusGeometry } from 'three/webgpu';
import { COLORES } from '../../arte/paleta';
import { Montaje, abollar, azar, elegir, triangulo } from '../../arte/montaje';

export type EstiloCasa = 'rural' | 'balcones' | 'lanzarote' | 'majorera';
/** `bar`: por fuera como una tienda (toldo y cajas), pero sin sus colores ni su emblema. */
export type UsoCasa = 'casa' | 'refugio' | 'tienda' | 'bar' | 'museo' | 'gimnasio';

export interface OpcionesCasa {
  /**
   * Rural: blanca, de una planta, con teja. De balcones: fachada de color y dos plantas.
   * Lanzarote: blanca, de una planta, con azotea, chimenea redonda y carpintería verde o azul.
   * Majorera (Fuerteventura): baja, de piedra parda, con azotea de barro y cantería clara.
   */
  estilo: EstiloCasa;
  /** Las de balcones, blancas, de azotea y sin cantería en las esquinas (la capital de Lanzarote). */
  blanca?: boolean;
  /** Lo que lleva pintado en la azotea el gimnasio: el sol (Luz) o un volcán (Roca). */
  /** `ninguno`: el gimnasio aún sin tipo (Chipude): sin el sol, que es el de Luz. */
  emblema?: 'sol' | 'volcan' | 'molino' | 'rayo' | 'terrero' | 'ola' | 'ninguno';
  uso?: UsoCasa;
  /** Ancho de la fachada y fondo del solar, en casillas. La fachada mira al sur (+z). */
  ancho: number;
  fondo: number;
  /** Dónde está la puerta a lo largo de la fachada, desde el centro del solar. */
  puerta?: number;
  /**
   * Cuántas casillas de puerta tiene (el gimnasio, dos): la puerta las cubre todas. Con una sola
   * dibujada, la otra casilla parecía pared y te metía dentro (autor, 2026-11-19).
   */
  huecosPuerta?: number;
  /** Tejado a dos aguas de teja o azotea. Si no se dice, lo decide la semilla en las de balcones. */
  techo?: 'teja' | 'azotea';
  semilla?: number;
}

/** La casa no llega al borde del solar. */
const MARGEN = 0.08;
/** Separación entre las filas de tejas. */
const TEJA = 0.15;

/**
 * Una casa canaria con el origen en el centro del solar, a ras de suelo, y la fachada al sur.
 * Lleva zócalo, cantería en las esquinas, puerta con escalón, ventanas con contraventanas,
 * macetas y tejado de teja curva o azotea. La de balcones añade un balcón de madera corrido. El
 * museo y el gimnasio son casonas de balcones con puerta grande y letrero (provisionales, hasta
 * que el autor los haga con Meshy).
 */
export function casaCanaria(op: OpcionesCasa): BufferGeometry {
  const r = azar(op.semilla ?? 1);
  const M = new Montaje();
  const rural = op.estilo === 'rural';
  const lanzarote = op.estilo === 'lanzarote';
  const majorera = op.estilo === 'majorera';
  const unaPlanta = rural || lanzarote || majorera;
  const uso = op.uso ?? 'casa';
  const W = op.ancho - 2 * MARGEN;
  const D = op.fondo - 2 * MARGEN;
  const H = lanzarote ? 1.55 : majorera ? 1.4 : rural ? 1.65 : 2.95;
  const frente = D / 2;

  const fachadas = [COLORES.fachadaOcre, COLORES.fachadaAzul, COLORES.fachadaSalmon, COLORES.fachadaVerde, COLORES.fachadaAmarilla];
  // La majorera, de piedra parda sin encalar (las de servicio, encaladas: el refugio y la tienda se
  // distinguen igual por su color).
  const pared = majorera && !['refugio', 'tienda', 'museo', 'gimnasio'].includes(uso) ? elegir(r, ['#B49A78', '#A88D6B', '#BCA281']) : uso === 'museo' || unaPlanta || op.blanca ? COLORES.cal : uso === 'gimnasio' ? COLORES.fachadaAmarilla : elegir(r, fachadas);
  // El refugio y la tienda, con la carpintería (y en Lanzarote, el zócalo) de su color: coral y azul.
  // Antes solo cambiaba la puerta y se confundían con las casas (autor, 2026-11-19).
  const acento = uso === 'refugio' ? COLORES.acentoCoral : uso === 'tienda' ? COLORES.toldoAzul : null;
  const maderaCasa = lanzarote || majorera
    ? elegir(r, [COLORES.carpinteriaVerde, COLORES.carpinteriaVerde, COLORES.carpinteriaAzul])
    : rural
      ? elegir(r, [COLORES.carpinteriaVerde, COLORES.carpinteriaVerde, COLORES.carpinteriaAzul, COLORES.balcon])
      : elegir(r, op.blanca ? [COLORES.carpinteriaVerde, COLORES.carpinteriaAzul, COLORES.balcon] : [COLORES.balcon, COLORES.carpinteriaVerde]);
  const madera = acento ?? maderaCasa;
  // En Lanzarote, el zócalo va pintado del color de la carpintería.
  const zocalo = lanzarote ? madera : majorera ? '#8E7558' : rural ? elegir(r, [COLORES.zocaloOcre, COLORES.canteria, COLORES.carpinteriaVerde]) : COLORES.canteria;
  const singular = uso === 'museo' || uso === 'gimnasio';

  // Muros y zócalo redondeados, como de juguete, y cantería en las esquinas, a soga y tizón
  // (las de Lanzarote, también las de balcones de su capital, lisas y blancas).
  const lisa = lanzarote || op.blanca === true;
  M.cajaRedonda(W, H, D, 0, 0, 0, pared, 0.07);
  M.cajaRedonda(W + 0.04, lanzarote ? 0.18 : 0.24, D + 0.04, 0, 0, 0, zocalo, 0.05);
  const hiladas = lisa ? 0 : Math.floor((H - 0.3) / 0.22);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i < hiladas; i++) {
        const largoX = (i + (sx === sz ? 0 : 1)) % 2 === 0;
        const an = largoX ? 0.32 : 0.18;
        const fo = largoX ? 0.18 : 0.32;
        M.caja(an, 0.2, fo, sx * (W / 2 + 0.02 - an / 2), 0.26 + i * 0.22, sz * (D / 2 + 0.02 - fo / 2), COLORES.canteria, 0.9 + r() * 0.14);
      }
    }
  }
  // En Lanzarote no hay teja: todo es azotea (probador, 2026-11-10). El museo pide teja, pero en
  // Lanzarote también la lleva plana.
  const azotea = lisa || majorera || (op.techo ? op.techo === 'azotea' : !rural && r() < 0.5);
  if (!unaPlanta) M.caja(W + 0.06, 0.08, D + 0.06, 0, 1.38, 0, COLORES.cal); // imposta entre plantas
  if (azotea) M.caja(W + 0.14, 0.14, D + 0.14, 0, H - 0.06, 0, majorera ? '#9A7B58' : COLORES.cal); // cornisa (en la majorera, de barro)

  // Fachada: puerta con escalón, ventanas a los lados y macetas.
  const ventana = (x: number, y: number, an: number, al: number) => {
    M.caja(an + 0.12, al + 0.12, 0.06, x, y - 0.06, frente, COLORES.canteria);
    M.caja(an, al, 0.08, x, y, frente, COLORES.cristal);
    // Los barrotes, 1 cm más cortos que el cristal y el de en medio menos hondo: así ninguna cara
    // coincide con otra y no titilan (APRENDIDO.md, 2026-11-10).
    M.caja(0.035, al - 0.02, 0.1, x, y + 0.01, frente, madera);
    M.caja(an - 0.02, 0.035, 0.09, x, y + al * 0.55, frente, madera);
    for (const s of [-1, 1]) M.caja(an / 2, al, 0.04, x + s * (an / 2 + 0.06 + an / 4), y, frente + 0.01, madera, 0.95);
    M.caja(an + 0.2, 0.06, 0.16, x, y - 0.1, frente, COLORES.canteria, 1.06);
  };
  const anPuerta = (uso === 'refugio' || singular ? 0.72 : 0.5) + ((op.huecosPuerta ?? 1) - 1);
  const alPuerta = 1.05;
  const px = Math.max(-(W / 2 - 0.6), Math.min(W / 2 - 0.6, op.puerta ?? 0));
  const colorPuerta = uso === 'refugio' ? COLORES.acentoCoral : madera;
  M.caja(anPuerta + 0.16, alPuerta + 0.08, 0.06, px, 0.12, frente, COLORES.canteria);
  M.caja(anPuerta, alPuerta, 0.08, px, 0.12, frente, colorPuerta);
  for (const s of [-1, 1]) M.caja(anPuerta * 0.36, alPuerta * 0.32, 0.1, px + s * anPuerta * 0.22, 0.12 + alPuerta * 0.55, frente, colorPuerta, 0.82);
  M.caja(anPuerta + 0.3, 0.12, 0.3, px, 0, frente + 0.15, COLORES.canteria, 1.08);

  // Ventanas repartidas en los huecos a cada lado de la puerta.
  const anV = 0.38;
  const tramos: [number, number][] = [
    [-W / 2 + 0.3, px - anPuerta / 2 - 0.2],
    [px + anPuerta / 2 + 0.2, W / 2 - 0.3],
  ];
  for (const [a, b] of tramos) {
    const n = Math.floor((b - a) / 0.9);
    for (let i = 0; i < n; i++) ventana(a + ((b - a) * (i + 0.5)) / n, 0.55, anV, 0.5);
  }
  for (const s of [-1, 1]) {
    const x = px + s * (anPuerta / 2 + 0.24);
    if (Math.abs(x) > W / 2 - 0.3 || r() < 0.3) continue;
    M.pon(new CylinderGeometry(0.09, 0.065, 0.16, 7).translate(x, 0.08, frente + 0.16), COLORES.terracota);
    M.pon(abollar(new SphereGeometry(0.11, 6, 4), 0.15, 3).translate(x, 0.24, frente + 0.16), COLORES.laurel);
    M.pon(new SphereGeometry(0.05, 5, 3).translate(x + 0.04, 0.31, frente + 0.22), COLORES.geranio);
    M.pon(new SphereGeometry(0.045, 5, 3).translate(x - 0.05, 0.29, frente + 0.2), COLORES.geranio, 0.88);
  }

  if (uso === 'museo') {
    // Pórtico de cantería delante de la puerta, con cuatro columnas y frontón: el museo se
    // distingue de las casas. El disco del letrero va en el frontón, que si no lo taparía.
    const fondoP = 0.38;
    const z = frente + fondoP - 0.08;
    const alto = H - 0.12;
    for (const dx of [-0.95, -0.5, 0.5, 0.95]) {
      M.pon(new CylinderGeometry(0.075, 0.09, alto - 0.12, 10).translate(px + dx, 0.12 + (alto - 0.12) / 2, z), COLORES.canteria, 1.06);
      M.caja(0.24, 0.13, 0.24, px + dx, 0, z, COLORES.canteria, 0.92); // 1 cm sobre el escalón
    }
    M.caja(2.3, 0.14, fondoP + 0.08, px, alto, frente + fondoP / 2, COLORES.canteria);
    const fronton = new CylinderGeometry(1, 1, 0.12, 3).rotateX(-Math.PI / 2).scale(1.4, 0.3, 1);
    M.pon(fronton.translate(px, alto + 0.14 + 0.15, z), COLORES.cal);
    M.pon(new CylinderGeometry(0.1, 0.1, 0.03, 12).rotateX(Math.PI / 2).translate(px, alto + 0.33, z + 0.07), COLORES.balcon);
  }
  if (uso === 'gimnasio') {
    // Letrero sobre la puerta, con un disco blanco, del color de su tipo (Roca o Luz).
    const y = 0.12 + alPuerta + 0.1;
    M.caja(0.8, 0.28, 0.06, px, y, frente + 0.03, op.emblema === 'volcan' ? COLORES.rocaGimnasio : op.emblema === 'ola' ? AZUL_OLA : COLORES.amarilloLuz);
    M.pon(new CylinderGeometry(0.09, 0.09, 0.03, 12).rotateX(Math.PI / 2).translate(px, y + 0.14, frente + 0.07), COLORES.crema);
  }
  if (uso === 'refugio') {
    // Letrero redondo sobre la puerta: el corazón blanco sobre coral.
    const y = 0.12 + alPuerta + 0.2;
    letreroRedondo(M, px, unaPlanta ? y : 2.72, frente + 0.04, 0.17, COLORES.acentoCoral, 'corazon');
  }
  if (uso === 'tienda' || uso === 'bar') {
    // Toldo a rayas sobre la puerta y cajas a un lado.
    const franjas = 7;
    const anT = 1.3;
    for (let i = 0; i < franjas; i++) {
      const toldo = new BoxGeometry(anT / franjas, 0.04, 0.42).rotateX(0.35).translate(px - anT / 2 + (anT / franjas) * (i + 0.5), 0.12 + alPuerta + 0.16, frente + 0.21);
      M.pon(toldo, i % 2 ? COLORES.crema : COLORES.toldoAzul);
    }
    const lado = px + (px > 0 ? -1 : 1) * (anPuerta / 2 + 0.45);
    M.caja(0.3, 0.26, 0.26, lado, 0, frente + 0.2, COLORES.maderaTostada);
    M.caja(0.24, 0.2, 0.22, lado + 0.04, 0.26, frente + 0.2, COLORES.maderaTostada, 0.88);
  }

  // Balcón corrido de madera, con su tejadillo, en la planta alta.
  if (!unaPlanta) {
    const y0 = 1.46;
    const bw = W - 0.7;
    const vuelo = 0.34;
    const zb = frente + vuelo - 0.03;
    const puertas = Math.max(2, Math.round(bw / 1.1));
    for (let i = 0; i < puertas; i++) {
      const x = -bw / 2 + (bw * (i + 0.5)) / puertas;
      M.caja(0.5, 0.92, 0.06, x, y0 + 0.06, frente, COLORES.canteria);
      M.caja(0.4, 0.86, 0.08, x, y0 + 0.07, frente, madera);
    }
    M.caja(bw, 0.07, vuelo + 0.02, 0, y0, frente + vuelo / 2, COLORES.balcon, 0.85);
    const balaustres = Math.floor(bw / 0.11);
    for (let i = 0; i <= balaustres; i++) M.caja(0.035, 0.34, 0.035, -bw / 2 + (i * bw) / balaustres, y0 + 0.07, zb, COLORES.balcon);
    M.caja(bw, 0.035, 0.05, 0, y0 + 0.09, zb, COLORES.balcon, 0.9);
    M.caja(bw + 0.04, 0.05, 0.07, 0, y0 + 0.41, zb, COLORES.balcon, 0.9);
    const postes = Math.max(2, Math.round(bw / 1.1) + 1);
    for (let i = 0; i < postes; i++) {
      const x = -bw / 2 + (i * bw) / (postes - 1);
      M.caja(0.06, 0.98, 0.06, x, y0 + 0.07, zb, COLORES.balcon, 0.8);
      M.caja(0.06, 0.07, vuelo, x, y0 - 0.08, frente + vuelo / 2, COLORES.balcon, 0.7); // canes, 1 cm por debajo de la imposta
    }
    M.pon(new BoxGeometry(bw + 0.16, 0.05, vuelo + 0.18).rotateX(0.2).translate(0, y0 + 1.1, frente + vuelo / 2), COLORES.tejaCanaria, 0.85);
  }

  // Tejado: a dos aguas de teja curva, o azotea con pretil en algunas de balcones.
  if (!azotea) {
    const o = 0.14;
    const mitad = D / 2 + o;
    const sube = mitad * 0.55;
    const ang = Math.atan2(sube, mitad);
    const largo = Math.hypot(mitad, sube);
    const anchoT = W + 2 * o;
    const base = H - 0.05;
    for (const s of [1, -1]) {
      const enFaldon = (g: BufferGeometry) => g.rotateX(s * ang).translate(0, base + sube / 2, (s * mitad) / 2);
      // El faldón de atrás, 2 cm más estrecho: los dos se cruzan en la cumbrera y sus costados
      // coincidían.
      M.pon(enFaldon(new BoxGeometry(anchoT - (s < 0 ? 0.02 : 0), 0.06, largo)), COLORES.tejaCanaria, 0.78);
      const filas = Math.floor(anchoT / TEJA);
      for (let i = 0; i < filas; i++) {
        const x = -anchoT / 2 + TEJA * (i + 0.5);
        M.pon(enFaldon(new CylinderGeometry(0.06, 0.06, largo, 4, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(x, 0.03, 0)), COLORES.tejaCanaria, 0.88 + r() * 0.16);
      }
    }
    M.pon(new CylinderGeometry(0.075, 0.075, anchoT + 0.02, 5).rotateZ(Math.PI / 2).translate(0, base + sube + 0.03, 0), COLORES.tejaCanaria, 0.72);
    for (const s of [-1, 1]) M.pon(triangulo((s * W) / 2, [-D / 2, H], [D / 2, H], [0, base + sube - 0.02]), pared);
    if (rural && r() < 0.6) {
      const x = (r() < 0.5 ? -1 : 1) * W * 0.25;
      const z = -mitad * 0.35;
      const y = base + sube * 0.2;
      M.caja(0.26, sube * 0.45 + 0.38, 0.26, x, y, z, COLORES.cal);
      M.caja(0.34, 0.06, 0.34, x, y + sube * 0.45 + 0.38, z, COLORES.tejaCanaria, 0.8);
    }
  } else {
    // Azotea con pretil, el cuarto de la azotea y un depósito de agua. El suelo de la azotea va
    // por encima de la cornisa, que es una caja maciza y la taparía.
    // En Lanzarote, la azotea es blanca, pero no tanto como el pretil, para que se lea su forma.
    M.caja(W - 0.02, 0.04, D - 0.02, 0, H + 0.08, 0, lisa ? COLORES.azoteaBlanca : majorera ? '#A3845F' : COLORES.azotea);
    for (const s of [-1, 1]) {
      // El pretil de delante y el de detrás cubren las esquinas; los de los lados caben entre
      // ellos, sin solaparse (las caras de arriba titilaban).
      M.caja(W + 0.14, 0.24, 0.08, 0, H + 0.08, s * (D / 2 + 0.03), acento ?? pared);
      M.caja(0.08, 0.24, D - 0.02, s * (W / 2 + 0.03), H + 0.08, 0, acento ?? pared);
    }
    if (acento) {
      // El emblema pintado en la azotea, que es lo que más se ve desde la cámara: el corazón del
      // refugio y la cesta de la tienda, en blanco sobre un disco de su color. Y un letrero redondo
      // de pie sobre el pretil de delante.
      const tam = Math.min(W, D) * 0.42;
      const y = H + 0.135;
      M.pon(new CylinderGeometry(tam * 0.95, tam * 0.95, 0.025, 28).translate(0, y, 0.15), acento);
      for (const g of piezasEmblema(uso === 'refugio' ? 'corazon' : 'cesta', tam * 1.1)) M.pon(g.translate(0, y + 0.02, 0.15), COLORES.crema);
      M.caja(0.06, 0.2, 0.06, px, H + 0.32, frente + 0.03, COLORES.balcon);
      letreroRedondo(M, px, H + 0.72, frente + 0.03, 0.24, acento, uso === 'refugio' ? 'corazon' : 'cesta');
    }
    if (uso === 'gimnasio' && op.emblema === 'volcan') {
      // Un volcán pintado en la azotea: el gimnasio de Roca se reconoce desde arriba.
      const y = H + 0.135;
      M.pon(plano([[-1.3, 0.9], [1.3, 0.9], [0.35, -0.7], [-0.35, -0.7]], y), COLORES.rocaGimnasio);
      M.pon(plano([[-0.35, -0.7], [0.35, -0.7], [0.2, -0.95], [-0.2, -0.95]], y + 0.005), COLORES.lava);
      M.pon(plano([[-0.1, -0.7], [0.1, -0.7], [0.25, 0.2], [-0.05, 0.4]], y + 0.006), COLORES.lava, 0.9);
    } else if (uso === 'gimnasio' && op.emblema === 'molino') {
      // Unas aspas de molino pintadas en la azotea: el gimnasio de Aire (Fuerteventura).
      const y = H + 0.135;
      M.pon(new CylinderGeometry(0.22, 0.22, 0.03, 14).translate(0, y, 0.1), COLORES.toldoAzul);
      for (let i = 0; i < 4; i++) M.pon(new BoxGeometry(0.28, 0.03, 1.1).translate(0, y, 0.7).rotateY((i * Math.PI) / 2 + 0.4).translate(0, 0, 0.1), COLORES.toldoAzul);
      // Y un torreón con aspas de verdad, de frente a la cámara: pintadas, solo se veían desde
      // arriba, y por fuera era una casona como otra cualquiera (probador, 2026-11-24).
      const e = 1.6; // en una azotea tan grande, a tamaño de molino se perdían
      M.pon(new CylinderGeometry(0.2 * e, 0.26 * e, 0.75 * e, 10).translate(0, y + 0.37 * e, -0.45), COLORES.cal);
      M.pon(new ConeGeometry(0.28 * e, 0.3 * e, 10).translate(0, y + 0.9 * e, -0.45), COLORES.toldoAzul);
      M.pon(new CylinderGeometry(0.08 * e, 0.08 * e, 0.16 * e, 8).rotateX(Math.PI / 2).translate(0, y + 0.62 * e, -0.45 + 0.27 * e), COLORES.maderaTostada);
      for (let i = 0; i < 4; i++) {
        const giro = (i * Math.PI) / 2 + 0.35;
        M.pon(new BoxGeometry(0.035 * e, 0.95 * e, 0.04 * e).translate(0, 0.5 * e, 0).rotateZ(giro).translate(0, y + 0.62 * e, -0.45 + 0.35 * e), COLORES.maderaTostada);
        M.pon(new BoxGeometry(0.2 * e, 0.7 * e, 0.02 * e).translate(0.11 * e, 0.6 * e, 0).rotateZ(giro).translate(0, y + 0.62 * e, -0.45 + 0.34 * e), '#F3EBDD');
      }
    } else if (uso === 'gimnasio' && op.emblema === 'rayo') {
      // Un rayo amarillo en zigzag sobre un disco oscuro: el gimnasio Eléctrico (Gran Canaria).
      const y = H + 0.135;
      M.pon(new CylinderGeometry(0.85, 0.85, 0.03, 22).translate(0, y, 0.2), '#3A3F46');
      // Dos trozos convexos: el de arriba (hacia el fondo, −z) y el de abajo, desplazado.
      M.pon(plano([[0.05, -0.8], [0.42, -0.8], [0.12, 0.02], [-0.22, 0.02]], y + 0.02), COLORES.amarilloLuz);
      M.pon(plano([[-0.02, -0.12], [0.32, -0.12], [-0.22, 0.85], [-0.32, 0.85]], y + 0.025), COLORES.amarilloLuz);
    } else if (uso === 'gimnasio' && op.emblema === 'terrero') {
      // El círculo de un terrero de lucha canaria, de arena con el borde rojo (el gimnasio de Lucha).
      const y = H + 0.135;
      M.pon(new CylinderGeometry(0.95, 0.95, 0.03, 26).translate(0, y, 0.2), '#9F1239');
      M.pon(new CylinderGeometry(0.78, 0.78, 0.035, 26).translate(0, y + 0.004, 0.2), '#DCC291');
      M.pon(new CylinderGeometry(0.12, 0.12, 0.04, 12).translate(-0.22, y + 0.008, 0.2), '#9F1239');
      M.pon(new CylinderGeometry(0.12, 0.12, 0.04, 12).translate(0.22, y + 0.008, 0.2), '#9F1239');
    } else if (uso === 'gimnasio' && op.emblema === 'ola') {
      // Tres olas blancas sobre un disco azul de mar: el gimnasio de Agua (Tenerife). Cada ola, un
      // zigzag de tablillas que sube y baja como una sinusoide.
      const y = H + 0.135;
      M.pon(new CylinderGeometry(0.92, 0.92, 0.03, 26).translate(0, y, 0.2), '#1F6FA6');
      for (const fila of [-0.32, 0.02, 0.36]) {
        for (let i = 0; i < 6; i++) {
          const x = -0.55 + i * 0.22;
          const pendiente = Math.cos((i + 0.5) * (Math.PI / 2)) * 0.6;
          M.pon(new BoxGeometry(0.24, 0.03, 0.07).rotateY(-pendiente).translate(x, y + 0.02, fila + 0.2 + Math.sin(i * (Math.PI / 2)) * 0.07), '#F3EBDD');
        }
      }
      // Y una ola de verdad sobre el pretil de delante, de frente a la cámara, que rompe con su
      // espuma: pintadas, las olas apenas asomaban y desde la calle era una casa de balcones más
      // (probador, 2026-12-02). Como el torreón del molino del gimnasio de Aire.
      const e = 1.5;
      const zOla = frente - 0.45;
      M.pon(new BoxGeometry(1.5 * e, 0.12, 0.5).translate(0, y + 0.06, zOla), AZUL_OLA, 0.85);
      M.pon(new TorusGeometry(0.42 * e, 0.14 * e, 8, 20, Math.PI * 1.3).rotateZ(-0.35).translate(0.1 * e, y + 0.12 + 0.42 * e, zOla), AZUL_OLA);
      M.pon(new TorusGeometry(0.42 * e, 0.07 * e, 6, 14, Math.PI * 0.45).rotateZ(Math.PI * 0.6).translate(0.1 * e, y + 0.12 + 0.42 * e, zOla + 0.08 * e), '#7FC4E8');
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.95 - i * 0.12);
        M.pon(new SphereGeometry(0.07 * e + (i % 2) * 0.02, 7, 5).translate(0.1 * e + Math.cos(a - 0.35) * 0.46 * e, y + 0.12 + 0.42 * e + Math.sin(a - 0.35) * 0.46 * e, zOla + 0.05), '#F7F4EC');
      }
    } else if (uso === 'gimnasio' && op.emblema !== 'ninguno') {
      // Un sol pintado en la azotea: el gimnasio de tipo Luz se reconoce desde arriba.
      M.pon(new CylinderGeometry(0.75, 0.75, 0.03, 20).translate(0, H + 0.135, 0.2), COLORES.solPintado);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        M.pon(new BoxGeometry(0.16, 0.03, 0.45).translate(0, H + 0.135, 1.05).rotateY(a).translate(0, 0, 0.2), COLORES.solPintado);
      }
    }
    const lado = r() < 0.5 ? -1 : 1;
    if (majorera) {
      // La majorera: sin cuarto en la azotea, una chimenea baja de piedra y un aljibe al lado.
      const x = lado * (W / 2 - 0.4);
      const z = -D / 2 + 0.4;
      M.caja(0.26, 0.42, 0.26, x, H + 0.12, z, '#8E7558');
      M.caja(0.34, 0.05, 0.34, x, H + 0.54, z, '#9A7B58');
      M.pon(new CylinderGeometry(0.2, 0.22, 0.24, 10).translate(-x * 0.7, H + 0.24, z + 0.15), COLORES.cal, 0.95);
      return M.fusionar();
    }
    if (lanzarote) {
      // La chimenea redonda de Lanzarote, con su sombrerete, en vez del cuarto de la azotea.
      const x = lado * (W / 2 - 0.45);
      const z = -D / 2 + 0.45;
      M.pon(new CylinderGeometry(0.15, 0.17, 0.6, 12).translate(x, H + 0.4, z), COLORES.cal);
      M.pon(new SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, H + 0.7, z), COLORES.cal, 0.96);
      M.pon(new CylinderGeometry(0.155, 0.155, 0.06, 12).translate(x, H + 0.6, z), COLORES.ojo, 1.3);
      return M.fusionar();
    }
    const cx = lado * (W / 2 - 0.6);
    const cz = -D / 2 + 0.55;
    M.caja(0.9, 0.7, 0.8, cx, H, cz, COLORES.cal);
    M.caja(1.0, 0.06, 0.9, cx, H + 0.7, cz, COLORES.canteria);
    M.caja(0.3, 0.55, 0.06, cx, H, cz + 0.4, madera);
    M.pon(new CylinderGeometry(0.22, 0.22, 0.4, 8).translate(-cx * 0.6, H + 0.24, cz + 0.1), COLORES.crema, 0.9);
  }
  return M.fusionar();
}

/**
 * El emblema del refugio (un corazón) o de la tienda (una cesta), dibujo propio: piezas planas en el
 * plano horizontal, con su «arriba» hacia el fondo (−z), para pintarlas de un color.
 */
function piezasEmblema(cual: 'corazon' | 'cesta', s: number): BufferGeometry[] {
  const grueso = 0.02;
  // Cada pieza, 3 mm más arriba que la anterior: donde se solapan, sus caras titilarían.
  if (cual === 'corazon') {
    return [
      new CylinderGeometry(0.3 * s, 0.3 * s, grueso, 18).translate(-0.27 * s, 0, -0.12 * s),
      new CylinderGeometry(0.3 * s, 0.3 * s, grueso, 18).translate(0.27 * s, 0.003, -0.12 * s),
      plano([[-0.56 * s, -0.04 * s], [0.56 * s, -0.04 * s], [0, 0.62 * s]], 0.016),
    ];
  }
  // Una cesta: más ancha arriba y con el asa de lado a lado (una bolsa con asa corta parecía un
  // candado desde la cámara).
  return [
    plano([[-0.55 * s, -0.02 * s], [0.55 * s, -0.02 * s], [0.36 * s, 0.5 * s], [-0.36 * s, 0.5 * s]], 0),
    new RingGeometry(0.43 * s, 0.53 * s, 18, 1, 0, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.003, -0.02 * s),
  ];
}

/** El azul de mar del gimnasio de Agua. */
const AZUL_OLA = '#1F6FA6';

/** Un letrero redondo de cara a la calle, con el emblema en blanco. */
function letreroRedondo(M: Montaje, x: number, y: number, z: number, radio: number, color: string, cual: 'corazon' | 'cesta'): void {
  M.pon(new CylinderGeometry(radio + 0.03, radio + 0.03, 0.05, 24).rotateX(Math.PI / 2).translate(x, y, z), COLORES.crema);
  M.pon(new CylinderGeometry(radio, radio, 0.06, 24).rotateX(Math.PI / 2).translate(x, y, z + 0.01), color);
  for (const g of piezasEmblema(cual, radio * 1.15)) M.pon(g.rotateX(Math.PI / 2).translate(x, y, z + 0.05), COLORES.crema);
}

/** Una figura plana pintada: un polígono convexo en el plano horizontal, a la altura `y`, de dos caras. */
function plano(puntos: [number, number][], y: number): BufferGeometry {
  const g = new BufferGeometry();
  const tri: number[] = [];
  for (let i = 1; i + 1 < puntos.length; i++) {
    for (const [x, z] of [puntos[0], puntos[i], puntos[i + 1], puntos[0], puntos[i + 1], puntos[i]]) tri.push(x, y, z);
  }
  g.setAttribute('position', new BufferAttribute(new Float32Array(tri), 3));
  g.computeVertexNormals();
  return g;
}

/**
 * La iglesia de un pueblo (Betancuria; probador, 2026-11-13: antes era el museo con su puerta y no
 * se podía entrar). Nave blanca con tejado a dos aguas, esquinas de cantería y un campanario
 * cuadrado en la esquina de delante, con su hueco de campanas. Sin puerta en la fachada que se ve:
 * no se entra.
 */
export function iglesia(ancho: number, fondo: number): BufferGeometry {
  const M = new Montaje();
  const alto = 1.7;
  M.caja(ancho - 0.1, alto, fondo - 0.1, 0, 0, 0, COLORES.cal);
  M.caja(ancho, 0.25, fondo, 0, 0, 0, COLORES.canteria);
  // Esquinas de cantería.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.caja(0.22, alto, 0.22, sx * (ancho / 2 - 0.11), 0, sz * (fondo / 2 - 0.11), COLORES.canteria);
  // Tejado a dos aguas, con la cumbrera de delante atrás.
  const ala = ancho / 2 + 0.1;
  const caida = 0.55;
  const largo = Math.hypot(ala, caida);
  const angulo = Math.atan2(caida, ala);
  for (const s of [-1, 1]) {
    // Cada faldón baja hacia su lado (con el giro al revés salía en V; probador, 2026-11-22).
    M.pon(new BoxGeometry(largo, 0.12, fondo + 0.15).rotateZ(-s * angulo).translate((s * ala) / 2, alto + caida / 2, 0), COLORES.tejaCanaria, 0.92);
  }
  // Una ventana redonda en la fachada y dos alargadas en el lateral que se ve.
  M.pon(new CylinderGeometry(0.22, 0.22, 0.05, 14).rotateX(Math.PI / 2).translate(0.4, alto - 0.55, fondo / 2 - 0.02), COLORES.carpinteriaVerde);
  for (const x of [-0.6, 0.9]) M.caja(0.18, 0.6, 0.05, x + 0.4, 0.6, fondo / 2 - 0.03, COLORES.carpinteriaVerde);
  // El campanario, en la esquina de delante a la izquierda; las anchas (una catedral, la de Las
  // Palmas), con dos torres, una en cada esquina de delante, y más altas.
  const tz = fondo / 2 - 0.65;
  const catedral = ancho >= 6;
  const torre = catedral ? 3.6 : 3.1;
  for (const tx of catedral ? [-ancho / 2 + 0.65, ancho / 2 - 0.65] : [-ancho / 2 + 0.65]) {
    M.caja(1.3, torre, 1.3, tx, 0, tz, COLORES.cal);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.caja(0.2, torre, 0.2, tx + sx * 0.55, 0, tz + sz * 0.55, COLORES.canteria);
    M.caja(0.5, 0.65, 0.06, tx, torre - 0.95, tz + 0.64, '#2A2522');
    M.caja(1.45, 0.14, 1.45, tx, torre, tz, COLORES.canteria);
    M.pon(new CylinderGeometry(0, 0.95, 0.7, 4).rotateY(Math.PI / 4).translate(tx, torre + 0.14 + 0.35, tz), COLORES.tejaCanaria, 0.9);
  }
  return M.fusionar();
}

/**
 * Una cúpula de observatorio (el Roque de los Muchachos, La Palma): tambor blanco, cúpula plateada con la rendija
 * hacia el sur (hacia la cámara) y una puerta, sobre un zócalo. Del ancho de sus casillas.
 */
export function observatorio(ancho: number): BufferGeometry {
  const M = new Montaje();
  const r = ancho * 0.42;
  M.cajaRedonda(ancho * 0.95, 0.2, ancho * 0.95, 0, 0, 0, COLORES.canteria, 0.06);
  M.pon(new CylinderGeometry(r, r, 1.4, 20).translate(0, 0.9, 0), COLORES.cal);
  M.pon(new SphereGeometry(r * 1.02, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.6, 0), '#D9DDE2');
  const s = Math.SQRT1_2 * r * 1.02;
  M.pon(new BoxGeometry(r * 0.3, r * 0.95, 0.06).rotateX(-Math.PI / 4).translate(0, 1.6 + s, s), '#2E3440');
  M.caja(0.36, 0.7, 0.1, 0, 0.2, r + 0.02, COLORES.carpinteriaVerde);
  return M.fusionar();
}

/** El faro: torre redonda blanca con dos bandas rojas, galería, linterna y cúpula, sobre un zócalo. */
export function faro(): BufferGeometry {
  const M = new Montaje();
  M.cajaRedonda(1.6, 0.3, 1.6, 0, 0, 0, COLORES.canteria, 0.06);
  M.pon(new CylinderGeometry(0.42, 0.6, 3.7, 14).translate(0, 0.3 + 1.85, 0), COLORES.cal);
  // Las bandas, un poco por fuera de la torre, que se estrecha hacia arriba.
  const radio = (y: number) => 0.6 - 0.18 * (y / 3.7) + 0.02;
  for (const y of [1.3, 2.6]) M.pon(new CylinderGeometry(radio(y + 0.2), radio(y - 0.2), 0.4, 14).translate(0, 0.3 + y, 0), COLORES.tejaCanaria);
  M.caja(0.36, 0.7, 0.1, 0, 0.3, 0.56, COLORES.carpinteriaVerde);
  M.pon(new CylinderGeometry(0.64, 0.6, 0.1, 14).translate(0, 4.05, 0), COLORES.crema);
  M.pon(new CylinderGeometry(0.3, 0.3, 0.46, 10).translate(0, 4.33, 0), COLORES.amarilloLuz);
  M.pon(new SphereGeometry(0.34, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 4.56, 0), COLORES.tejaCanaria, 0.9);
  M.pon(new SphereGeometry(0.06, 6, 4).translate(0, 4.94, 0), COLORES.tejaCanaria, 0.8);
  return M.fusionar();
}
