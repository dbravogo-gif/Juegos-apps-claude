// Las personas de Meshy (autor, 2026-11-11): el jugador y algunos personajes, hechos por el autor
// a partir de un dibujo. Como las criaturas, llevan la luz pintada en la textura y se dibujan sin
// la del juego. Los demás personajes siguen con los de KayKit hasta que lleguen los suyos. Cada
// amigo tendrá su persona: por eso no hace falta personalizar al protagonista.

export interface DefPersona {
  /** Dentro de public/modelos. */
  archivo: string;
  /**
   * Si se puede elegir para jugar al empezar, con su nombre y su foto (dentro de public/modelos). Sin
   * foto, la carta lleva la inicial del nombre.
   */
  jugable?: { nombre: string; foto?: string };
  /**
   * El clip con el que se mueve y lo rápido que va su pie apoyado, en metros por segundo a su
   * tamaño de Meshy: con eso se acelera el clip para que los pies no patinen a la velocidad del
   * jugador. Medido con la cinemática del esqueleto (Running de Dani: 4,1 m/s; Walking: 1,4).
   */
  mover?: { clip: string; pie: number };
  /**
   * Parado: un fotograma de un clip (el 0 del andar tiene los pies juntos), o, sin fotograma, el clip
   * entero en bucle (el líder Eléctrico hablando por el móvil, el de Lucha haciendo flexiones).
   */
  parado?: { clip: string; fotograma?: number };
  /** Su altura, en partes de la de un adulto (el niño, más bajo). Sin decir, 1. */
  alto?: number;
}

export const PERSONAS = {
  // Corre: el jugador va a unas 5,5 casillas por segundo, que es paso de carrera. El fotograma 0
  // del andar tiene los pies juntos (uno, 7 cm en el aire): hace de «parado» hasta tener uno.
  dani: { archivo: 'personas/dani.glb', jugable: { nombre: 'Dani', foto: 'personas/carta-dani.webp' }, mover: { clip: 'Running', pie: 4.1 }, parado: { clip: 'Walking', fotograma: 0 } },
  // Los otros tres amigos (autor, 2026-12-09), con las mismas animaciones de Meshy que Dani.
  hector: { archivo: 'personas/hector.glb', jugable: { nombre: 'Héctor', foto: 'personas/carta-hector.webp' }, mover: { clip: 'Running', pie: 4.1 }, parado: { clip: 'Walking', fotograma: 0 } },
  jorge: { archivo: 'personas/jorge.glb', jugable: { nombre: 'Jorge', foto: 'personas/carta-jorge.webp' }, mover: { clip: 'Running', pie: 4.1 }, parado: { clip: 'Walking', fotograma: 0 } },
  aaron: { archivo: 'personas/aaron.glb', jugable: { nombre: 'Aarón', foto: 'personas/carta-aaron.webp' }, mover: { clip: 'Running', pie: 4.1 }, parado: { clip: 'Walking', fotograma: 0 } },
  // Óscar (autor, 2026-12-13): el quinto protagonista; falta Germán. Sus animaciones traen 156 canales
  // (más huesos que las de los otros), con los mismos nombres de clip.
  oscar: { archivo: 'personas/oscar.glb', jugable: { nombre: 'Óscar', foto: 'personas/carta-oscar.webp' }, mover: { clip: 'Running', pie: 4.1 }, parado: { clip: 'Walking', fotograma: 0 } },
  pescador: { archivo: 'personas/pescador.glb' },
  informatico: { archivo: 'personas/informatico.glb' },
  // Los oficios y los entrenadores (autor, 2026-12-09). Los que traen esqueleto, parados con el
  // fotograma 0 de su andar; los que no (bañista, pastor y surfista: andando salían mal), respiran.
  tendero: { archivo: 'personas/tendero.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  enfermera: { archivo: 'personas/enfermera.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  marinero: { archivo: 'personas/marinero.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  estudiante: { archivo: 'personas/estudiante.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  excursionista: { archivo: 'personas/excursionista.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  banista: { archivo: 'personas/banista.glb' },
  pastor: { archivo: 'personas/pastor.glb' },
  surfista: { archivo: 'personas/surfista.glb' },
  // Los vecinos (autor, 2026-12-10: «nos quedamos solo con esas»): la gente de los pueblos y de las
  // casas. El niño, más bajo; la abuela, algo menos que un adulto.
  senor: { archivo: 'personas/senor.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  senora: { archivo: 'personas/senora.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  abuela: { archivo: 'personas/abuela.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 }, alto: 0.92 },
  nino: { archivo: 'personas/nino.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 }, alto: 0.72 },
  // Los líderes: los que tienen un gesto propio lo hacen mientras esperan.
  'lider-roca': { archivo: 'personas/lider-roca.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  'lider-aire': { archivo: 'personas/lider-aire.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Walking', fotograma: 0 } },
  'lider-electrico': { archivo: 'personas/lider-electrico.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Phone_Conversation' } },
  'lider-agua': { archivo: 'personas/lider-agua.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'Mirar_al_horizonte_marinero' } },
  'lider-lucha': { archivo: 'personas/lider-lucha.glb', mover: { clip: 'Walking', pie: 1.4 }, parado: { clip: 'push_up' } },
} as const satisfies Record<string, DefPersona>;

export type NombrePersona = keyof typeof PERSONAS;

/** El jugador por defecto. Al empezar, cada uno elige el suyo entre los jugables. */
export const PERSONA_JUGADOR: NombrePersona = 'dani';

/** Las personas que se pueden elegir para jugar. */
export const JUGABLES = (Object.entries(PERSONAS) as [NombrePersona, DefPersona][]).filter(([, d]) => d.jugable);

/** Qué personajes de la isla y de los interiores llevan una persona de Meshy, por su id. */
export const PERSONA_DE: Readonly<Record<string, NombrePersona>> = {
  informatico: 'informatico',
  'pescador-famara': 'pescador',
  // 'lider-gimnasio' es el de Roca, el primero; el de Agua sale también en Las Cañadas.
  'lider-gimnasio': 'lider-roca',
  'lider-aire': 'lider-aire',
  'lider-electrico': 'lider-electrico',
  'lider-agua': 'lider-agua',
  'lider-agua-teide': 'lider-agua',
  'lider-lucha': 'lider-lucha',
  madre: 'senora',
};

/** Los oficios: todos los «tendero-…», «enfermera-…», «surfista-…», con su persona. */
const OFICIO: Readonly<Record<string, NombrePersona>> = {
  tendero: 'tendero',
  enfermera: 'enfermera',
  marinero: 'marinero',
  estudiante: 'estudiante',
  excursionista: 'excursionista',
  banista: 'banista',
  pastor: 'pastor',
  surfista: 'surfista',
  vecino: 'senor',
  vecina: 'senora',
  nino: 'nino',
  nina: 'nino',
  anciana: 'abuela',
  // Los de Las Cañadas y Chipude, que salían con figuras genéricas (probador, 2026-12-11).
  escaladora: 'excursionista',
  montanero: 'excursionista',
  guia: 'excursionista',
  geologo: 'senor',
  geologa: 'senora',
  alfarera: 'senora',
  pastora: 'abuela',
  cuidadora: 'senora',
};

/** Un número fijo por id, para repartir sin azar. */
function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

/** La persona de Meshy de un personaje, por su id o por su oficio (lo de antes del primer guion). */
export function personaDe(id: string): NombrePersona | undefined {
  const oficio = id.split('-')[0]!;
  // Una de cada tres vecinas es abuela, y los paseantes, uno de cada; así no son todas la misma.
  if (oficio === 'vecina' && hashId(id) % 3 === 0) return 'abuela';
  if (oficio === 'paseante') return (['senor', 'senora', 'abuela'] as const)[hashId(id) % 3];
  return PERSONA_DE[id] ?? OFICIO[oficio];
}
