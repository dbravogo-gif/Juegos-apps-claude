// Las alturas de las criaturas con los cambios del autor (medidor de alturas del modo desarrollador,
// autor 2026-12-11: «¿cómo te pongo yo la altura de cada uno, fácil y viéndolo?»). Los cambios viven
// en su navegador y se ven al momento en combate, en la compañera y en la vitrina; para que valgan
// para todos, los copia (`textoCambios`) y se pasan a `herramientas/criaturas/plan.py` (ALTURA).

import type { DatosJuego } from '../core/modelo';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../data/combate-prueba';

const CLAVE = 'six-seven-islands:alturas';
/** Ni menos de un palmo ni más que el edificio más alto de una isla. */
export const ALTURA_MIN = 0.1;
export const ALTURA_MAX = 20;

let cambios: Record<string, number> | null = null;

/** Redondea a décimas y la deja entre los topes. */
export function ajustarAltura(m: number): number {
  return Math.round(Math.min(ALTURA_MAX, Math.max(ALTURA_MIN, m)) * 10) / 10;
}

function leer(): Record<string, number> {
  if (cambios) return cambios;
  cambios = {};
  try {
    const o = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Record<string, unknown>;
    // Los que ya coinciden con el juego (porque se pasaron a plan.py) dejan de ser cambios.
    for (const [id, m] of Object.entries(o))
      if (DATOS.especies[id] && typeof m === 'number' && Number.isFinite(m) && ajustarAltura(m) !== DATOS.especies[id]!.altura) cambios[id] = ajustarAltura(m);
  } catch {
    // Sin almacenamiento o con algo que no vale: sin cambios.
  }
  return cambios;
}

function guardar(): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(leer()));
  } catch {
    // Sin almacenamiento: duran lo que la sesión.
  }
}

/** La altura con que se ve: la del autor si la ha cambiado; si no, la del juego. */
export function alturaDe(especie: string): number | undefined {
  return leer()[especie] ?? DATOS.especies[especie]?.altura;
}

/** Cambia la altura de una forma; si vuelve a la del juego, deja de ser un cambio. */
export function ponerAltura(especie: string, m: number): void {
  const c = leer();
  const nueva = ajustarAltura(m);
  if (nueva === DATOS.especies[especie]?.altura) delete c[especie];
  else c[especie] = nueva;
  guardar();
}

export function cambiosAltura(): Readonly<Record<string, number>> {
  return leer();
}

export function borrarCambiosAltura(): void {
  cambios = {};
  guardar();
}

const metros = (m: number | undefined) => (m === undefined ? 'sin altura' : `${m.toLocaleString('es-ES')} m`);

/**
 * Los cambios, uno por línea, para pegarlos en el chat: el número de Pok si lo tiene, el nombre, el id
 * y la altura de antes y la nueva. Ordenados como la caja.
 */
export function textoCambios(c: Readonly<Record<string, number>>, datos: DatosJuego = DATOS): string {
  const orden = Object.keys(datos.especies);
  const ids = Object.keys(c)
    .filter((id) => datos.especies[id])
    .sort((a, b) => orden.indexOf(a) - orden.indexOf(b));
  if (!ids.length) return '';
  return [
    'Alturas (medidor):',
    ...ids.map((id) => {
      const e = datos.especies[id]!;
      return `${e.pok ? `Pok${e.pok} · ` : ''}${e.nombre} (${id}): ${metros(e.altura)} → ${metros(c[id])}`;
    }),
  ].join('\n');
}

/**
 * Toda la línea de una forma, de la primera a la última (con las ramas, en orden), y su forma
 * alterna si la tiene: lo que el medidor pone en fila.
 */
export function lineaDe(especie: string, datos: DatosJuego = DATOS): string[] {
  const previa = (id: string) => Object.values(datos.especies).find((e) => e.evoluciona?.some((ev) => ev.a === id))?.id;
  let raiz = especie;
  for (let p = previa(raiz), vueltas = 0; p && vueltas < 10; p = previa(raiz), vueltas++) raiz = p;
  const linea: string[] = [];
  const visitar = (id: string) => {
    if (linea.includes(id) || !datos.especies[id]) return;
    linea.push(id);
    const e = datos.especies[id]!;
    if (e.formaAlterna) visitar(e.formaAlterna);
    for (const ev of e.evoluciona ?? []) visitar(ev.a);
  };
  visitar(raiz);
  if (!linea.includes(especie)) linea.push(especie);
  return linea;
}
