// Cómo encajan las criaturas en cada fondo pintado de combate (autor, 2026-11-29: «algunos tienen una
// disposición que no es la de siempre; ajusta el ángulo de los pokemons para que cuadren»).
//
// Cada fondo dice, en coordenadas de la imagen (0 a 1, desde arriba a la izquierda), dónde está el
// horizonte y dónde pisa cada criatura, con el ancho que debe ocupar allí. Con eso se
// calcula la cámara (su inclinación sale del horizonte: así el suelo 3D casa con el pintado) y dónde
// va cada criatura en 3D: el rayo de la cámara por ese punto de la pantalla hasta el suelo. Como el
// fondo se recorta para cubrir la pantalla (`cover`), se hace con el tamaño real de la pantalla y la
// criatura pisa siempre su sitio pintado, sea el portátil 16:9 o 16:10.
//
// Muchos fondos no tienen una perspectiva exacta (en Guayadeque, la plataforma del fondo es tan ancha
// como la de delante): por eso cada sitio lleva su ancho, y la criatura se escala para llenarlo.
// Puro: sin Three.js ni DOM, con pruebas (tests/encaje.test.ts).

/** Un sitio en la imagen: dónde pisa la criatura y lo ancha que debe verse allí. */
export interface Sitio {
  u: number;
  v: number;
  ancho: number;
}

export interface Encaje {
  /** El horizonte (o la altura de los ojos) en la imagen: da el ángulo desde el que se mira. */
  horizonte: number;
  /** 1 contra 1: la tuya y la rival. */
  uno: readonly [Sitio, Sitio];
  /** 2 contra 2: la tuya, la del amigo y las dos rivales. Si falta, salen de `uno` (sitiosDobles). */
  dos?: readonly [Sitio, Sitio, Sitio, Sitio];
}

const s = (u: number, v: number, ancho: number): Sitio => ({ u, v, ancho });

/**
 * Los fondos con encaje, por nombre de archivo (src/assets/fondos/). Medidos el 2026-11-29 sobre los
 * del autor; los de Lanzarote, el 2026-12-04.
 */
export const ENCAJES: Readonly<Record<string, Encaje>> = {
  // El exterior de Lanzarote se pintó para la cámara de siempre, pero con ella la sombra quedaba
  // escondida bajo la criatura y la rival parecía pegada a la duna (probador, 2026-12-04).
  'combate-exterior': { horizonte: 0.365, uno: [s(0.27, 0.72, 0.3), s(0.71, 0.54, 0.19)] },
  // El gimnasio de Roca, casi a la altura de los ojos (las líneas del suelo se cortan a media
  // altura): dentro del círculo pintado. Sin las plataformas de jable flotaban contra la pared
  // (2026-12-04).
  'combate-gimnasio': { horizonte: 0.51, uno: [s(0.3, 0.765, 0.3), s(0.6, 0.69, 0.2)] },
  'fv-costa': { horizonte: 0.37, uno: [s(0.27, 0.72, 0.3), s(0.7, 0.56, 0.19)] },
  'fv-dunas': { horizonte: 0.4, uno: [s(0.27, 0.74, 0.3), s(0.7, 0.58, 0.19)] },
  'fv-interior': { horizonte: 0.38, uno: [s(0.27, 0.74, 0.3), s(0.68, 0.58, 0.19)] },
  // La cueva: en la roca entre las pozas, no dentro del agua (repintada el 2026-12-09: la poza de la
  // izquierda baja hasta el 0,64; tu criatura, en la roca de debajo).
  // Tu criatura, en el borde del suelo de arena (autor, 2026-12-09: un poco alta).
  'fv-cueva': { horizonte: 0.36, uno: [s(0.24, 0.765, 0.26), s(0.66, 0.56, 0.18)] },
  // El gimnasio de Aire se ve casi a la altura de los ojos: el horizonte, a media altura.
  'fv-gimnasio-aire': { horizonte: 0.52, uno: [s(0.28, 0.765, 0.3), s(0.62, 0.665, 0.19)] },
  'gc-ciudad': { horizonte: 0.42, uno: [s(0.27, 0.76, 0.3), s(0.66, 0.64, 0.19)] },
  'gc-isleta': { horizonte: 0.31, uno: [s(0.27, 0.75, 0.3), s(0.68, 0.57, 0.19)] },
  // Con plataformas pintadas: cada criatura, en la suya.
  'gc-gimnasio-electrico': {
    horizonte: 0.24,
    uno: [s(0.19, 0.765, 0.28), s(0.8, 0.51, 0.16)],
    // En el dos contra dos, las rivales en el suelo: su plataforma queda bajo tus fichas.
    dos: [s(0.15, 0.765, 0.2), s(0.3, 0.75, 0.2), s(0.5, 0.53, 0.15), s(0.64, 0.52, 0.15)],
  },
  // Guayadeque, repintado el 2026-12-09: el llano de arena delante y el rellano de la derecha detrás.
  // En el dos contra dos, las rivales a la izquierda del rellano (si no, las tapan tus fichas).
  'gc-barranco': {
    horizonte: 0.32,
    uno: [s(0.24, 0.765, 0.28), s(0.78, 0.5, 0.18)],
    dos: [s(0.16, 0.765, 0.24), s(0.34, 0.75, 0.24), s(0.56, 0.52, 0.15), s(0.68, 0.5, 0.15)],
  },
  // Cumbres: la losa de delante está tan abajo que no hay sitio en ella que no tape el cuadro de texto
  // o que no se salga por la izquierda. Tu criatura, en el camino de tierra, que sí queda a esa altura
  // (autor, 2026-12-09: entre los almendros parecía flotar).
  'gc-cumbres': {
    horizonte: 0.27,
    uno: [s(0.36, 0.765, 0.26), s(0.84, 0.42, 0.17)],
    dos: [s(0.28, 0.765, 0.2), s(0.44, 0.75, 0.2), s(0.5, 0.45, 0.17), s(0.64, 0.44, 0.17)],
  },
  'gc-pinar': { horizonte: 0.37, uno: [s(0.32, 0.76, 0.3), s(0.75, 0.535, 0.2)] },
  // Tenerife (2026-12-10): todos con el llano delante, abajo a la izquierda, y un rellano detrás a la
  // derecha, como Guayadeque. En el dos contra dos, las rivales en diagonal en la mitad izquierda del
  // rellano: más a la derecha las tapan tus fichas en 16:10.
  'tf-laurisilva': {
    horizonte: 0.47,
    uno: [s(0.28, 0.765, 0.3), s(0.76, 0.565, 0.19)],
    dos: [s(0.18, 0.765, 0.24), s(0.38, 0.75, 0.24), s(0.62, 0.58, 0.14), s(0.69, 0.545, 0.13)],
  },
  'tf-medianias': {
    horizonte: 0.36,
    uno: [s(0.26, 0.765, 0.3), s(0.78, 0.555, 0.19)],
    dos: [s(0.16, 0.765, 0.24), s(0.36, 0.75, 0.24), s(0.63, 0.575, 0.14), s(0.69, 0.54, 0.13)],
  },
  // Las dos costas: tu criatura en el paseo o la losa de delante; la rival, en la plataforma del fondo.
  'tf-costa-norte': {
    horizonte: 0.41,
    uno: [s(0.3, 0.765, 0.3), s(0.71, 0.6, 0.19)],
    dos: [s(0.2, 0.765, 0.24), s(0.4, 0.75, 0.24), s(0.64, 0.62, 0.14), s(0.69, 0.585, 0.13)],
  },
  'tf-costa-sur': {
    horizonte: 0.34,
    uno: [s(0.27, 0.765, 0.3), s(0.79, 0.56, 0.19)],
    dos: [s(0.17, 0.765, 0.24), s(0.37, 0.75, 0.24), s(0.62, 0.575, 0.14), s(0.69, 0.54, 0.13)],
  },
  // Los cuatro de 2026-12-11 se pintaron con la costa sur de referencia: mismas plataformas, mismo
  // encaje: San Sebastián y Hermigua (La Gomera), Santa Cruz y el gimnasio de Agua (Tenerife). En
  // estos y en los de Tenerife, la rival va al centro de la plataforma de atrás (autor, 2026-12-11:
  // «están algo más a la izquierda de lo que deberían»); en el dos contra dos, lo que dejan tus fichas.
  'lg-puerto': { horizonte: 0.34, uno: [s(0.27, 0.765, 0.3), s(0.79, 0.56, 0.19)], dos: [s(0.17, 0.765, 0.24), s(0.37, 0.75, 0.24), s(0.62, 0.575, 0.14), s(0.69, 0.54, 0.13)] },
  'lg-valle': { horizonte: 0.34, uno: [s(0.27, 0.765, 0.3), s(0.79, 0.56, 0.19)], dos: [s(0.17, 0.765, 0.24), s(0.37, 0.75, 0.24), s(0.62, 0.575, 0.14), s(0.69, 0.54, 0.13)] },
  'tf-ciudad': { horizonte: 0.34, uno: [s(0.27, 0.765, 0.3), s(0.79, 0.56, 0.19)], dos: [s(0.17, 0.765, 0.24), s(0.37, 0.75, 0.24), s(0.62, 0.575, 0.14), s(0.69, 0.54, 0.13)] },
  'tf-gimnasio-agua': { horizonte: 0.34, uno: [s(0.27, 0.765, 0.3), s(0.79, 0.56, 0.19)], dos: [s(0.17, 0.765, 0.24), s(0.37, 0.75, 0.24), s(0.62, 0.575, 0.14), s(0.69, 0.54, 0.13)] },
  'tf-canadas': {
    horizonte: 0.4,
    uno: [s(0.32, 0.765, 0.3), s(0.8, 0.555, 0.19)],
    dos: [s(0.22, 0.765, 0.24), s(0.42, 0.75, 0.24), s(0.64, 0.57, 0.14), s(0.69, 0.535, 0.13)],
  },
  // El terrero de Agaete: dentro del círculo. Es el único fondo con dos contra dos (los dos líderes).
  'gc-terrero': {
    horizonte: 0.2,
    uno: [s(0.32, 0.77, 0.28), s(0.66, 0.6, 0.2)],
    // Las rivales, a la izquierda de tus fichas, que van a la derecha (si no, las tapan).
    // En diagonal, para que la del amigo no tape a la primera rival (probador, 2026-11-29).
    dos: [s(0.18, 0.76, 0.21), s(0.36, 0.765, 0.21), s(0.52, 0.57, 0.17), s(0.66, 0.59, 0.17)],
  },
};

/**
 * Más a la derecha de esto (en la imagen), las fichas de tus dos criaturas del dos contra dos tapan a
 * las rivales (2026-11-23 y 2026-11-29).
 */
export const DERECHA_LIBRE_DOBLES = 0.64;

/**
 * El dos contra dos de un fondo sin el suyo: cada pareja, junto al sitio de su lado. Las rivales, a
 * la izquierda de tus fichas.
 */
export function sitiosDobles(uno: readonly [Sitio, Sitio]): [Sitio, Sitio, Sitio, Sitio] {
  const [t, r] = uno;
  const a = t.ancho * 0.78;
  const b = r.ancho * 0.78;
  const derecha = Math.min(r.u + r.ancho * 0.1, DERECHA_LIBRE_DOBLES);
  // La del amigo, algo más cerca, pero sin bajar del 76,5 %: más abajo, en 1280 × 720, la tapa el
  // cuadro de texto.
  return [s(t.u - t.ancho * 0.35, Math.min(t.v - 0.01, 0.765), a), s(t.u + t.ancho * 0.35, Math.min(t.v + 0.02, 0.765), a), s(Math.min(r.u - r.ancho * 0.55, derecha - 0.12), r.v - 0.01, b), s(derecha, r.v + 0.005, b)];
}

/** El radio de referencia: la criatura, a escala 1, cabe en un círculo de este radio. */
export const RADIO_LOSA = 1.15;

export interface Disposicion {
  /** La cámara y adónde mira, relativos a la arena. */
  camara: [number, number, number];
  mira: [number, number, number];
  /** Cada sitio en el suelo (y = 0) y por cuánto se escala la criatura. */
  sitios: { x: number; z: number; escala: number }[];
}

/**
 * Coloca la cámara y las criaturas para un fondo: `aspecto`, el de la pantalla; `imagen`, el del
 * fondo; `fov`, el campo vertical de la cámara en grados. Los sitios por encima del horizonte (no
 * tocan el suelo) se bajan justo por debajo. `centro`: dónde queda el punto medio de los dos primeros
 * sitios, para que todo siga cerca de donde estaba.
 */
export function disponer(sitios: readonly Sitio[], horizonte: number, aspecto: number, imagen: number, fov: number, centro: [number, number] = [0.4, -0.4]): Disposicion {
  const masAncha = aspecto > imagen;
  const ry = imagen / aspecto;
  const rx = aspecto / imagen;
  const pantalla = (u: number, v: number): [number, number] => (masAncha ? [u, 0.5 + (v - 0.5) / ry] : [0.5 + (u - 0.5) / rx, v]);
  const tanV = Math.tan((fov / 2) * (Math.PI / 180));
  const yh = pantalla(0.5, horizonte)[1];
  const inclinacion = Math.atan((1 - 2 * yh) * tanV);
  const sen = Math.sin(inclinacion);
  const cos = Math.cos(inclinacion);
  // Con la cámara a altura 1: dónde toca el suelo cada rayo y lo ancha que se ve allí la plataforma.
  const crudos = sitios.map((st) => {
    const [x, y] = pantalla(st.u, Math.max(st.v, horizonte + 0.03));
    const nx = 2 * x - 1;
    const ny = 1 - 2 * y;
    const wx = nx * tanV * aspecto;
    const wy = ny * tanV * cos - sen;
    const wz = -ny * tanV * sen - cos;
    // El rayo tiene componente 1 hacia delante: t es también su profundidad.
    const t = 1 / -wy;
    const anchoPantalla = RADIO_LOSA / (t * tanV * aspecto);
    return { x: t * wx, z: t * wz, ancho: masAncha ? anchoPantalla : anchoPantalla * rx };
  });
  // La altura de la cámara hace que la primera criatura ocupe justo su ancho (escala 1).
  const altura = crudos[0]!.ancho / sitios[0]!.ancho;
  const medio = crudos.length > 1 ? [((crudos[0]!.x + crudos[1]!.x) / 2) * altura, ((crudos[0]!.z + crudos[1]!.z) / 2) * altura] : [crudos[0]!.x * altura, crudos[0]!.z * altura];
  const dx = centro[0] - medio[0]!;
  const dz = centro[1] - medio[1]!;
  return {
    camara: [dx, altura, dz],
    mira: [dx, altura - 10 * sen, dz - 10 * cos],
    sitios: crudos.map((c, i) => ({ x: c.x * altura + dx, z: c.z * altura + dz, escala: (sitios[i]!.ancho * altura) / c.ancho })),
  };
}

/**
 * Los fondos de evolución (autor, 2026-11-29: «Fondos Ev <tipo>»), por tipo: el horizonte y la
 * plataforma pintada (su centro y su ancho en la imagen). Medidos sobre los del autor. El archivo es
 * `evolucion-<tipo>.webp` en src/assets/fondos/.
 */
export const EVOLUCIONES: Readonly<Record<string, { horizonte: number; plataforma: Sitio }>> = {
  infernal: { horizonte: 0.41, plataforma: s(0.505, 0.63, 0.49) },
  tierra: { horizonte: 0.42, plataforma: s(0.475, 0.63, 0.51) },
  veneno: { horizonte: 0.34, plataforma: s(0.5, 0.615, 0.38) },
  acero: { horizonte: 0.26, plataforma: s(0.505, 0.625, 0.41) },
  agua: { horizonte: 0.38, plataforma: s(0.49, 0.6, 0.38) },
  aire: { horizonte: 0.27, plataforma: s(0.5, 0.575, 0.4) },
  ancestral: { horizonte: 0.42, plataforma: s(0.495, 0.61, 0.55) },
  bicho: { horizonte: 0.37, plataforma: s(0.49, 0.585, 0.38) },
  comun: { horizonte: 0.47, plataforma: s(0.49, 0.615, 0.54) },
  electrico: { horizonte: 0.43, plataforma: s(0.495, 0.62, 0.55) },
  espectral: { horizonte: 0.36, plataforma: s(0.5, 0.605, 0.42) },
  hielo: { horizonte: 0.45, plataforma: s(0.5, 0.6, 0.55) },
  lucha: { horizonte: 0.37, plataforma: s(0.5, 0.61, 0.66) },
  mental: { horizonte: 0.49, plataforma: s(0.495, 0.635, 0.55) },
  oscuridad: { horizonte: 0.47, plataforma: s(0.495, 0.645, 0.55) },
  planta: { horizonte: 0.29, plataforma: s(0.49, 0.6, 0.4) },
  roca: { horizonte: 0.31, plataforma: s(0.49, 0.62, 0.38) },
};

/** El ancho de la criatura (con su Sello) en la evolución: el mismo en todos los fondos (probador). */
export const ANCHO_EVOLUCION = 0.28;

/** Dónde evoluciona la criatura en un fondo de evolución: en el centro de la plataforma. */
export function sitioEvolucion(tipo: string): { horizonte: number; sitio: Sitio } | null {
  const e = EVOLUCIONES[tipo];
  if (!e) return null;
  const { u, v } = e.plataforma;
  return { horizonte: e.horizonte, sitio: s(u, v, ANCHO_EVOLUCION) };
}
