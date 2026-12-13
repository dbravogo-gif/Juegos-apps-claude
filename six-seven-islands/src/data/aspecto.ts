// El aspecto del suelo de cada zona (autor, 2026-12-13: «las casillas de suelo y paredes de Santa Cruz o Los
// Cristianos deben ser grises, parecer de ciudad y no ser todas marrones; lo mismo con las zonas de bosque»).
// Las ciudades, con aceras, calzadas y muros grises; la laurisilva, con mantillo y musgo; el pinar, con
// pinocha. Las zonas que no están aquí (los pueblos, el campo, las playas) siguen con sus colores de tierra,
// para que se distingan. La paleta de cada aspecto está en sistemas/mundo/terreno.ts.

export type Aspecto = 'ciudad' | 'laurisilva' | 'pinar';

/** Por id de isla y de zona (los ids de zona se repiten entre islas: «puerto»). */
export const ASPECTO_ZONAS: Readonly<Record<string, Readonly<Record<string, Aspecto>>>> = {
  lanzarote: { capital: 'ciudad' },
  fuerteventura: { puerto: 'ciudad' },
  'gran-canaria': { palmas: 'ciudad', tamadaba: 'pinar' },
  tenerife: { santacruz: 'ciudad', laguna: 'ciudad', puerto: 'ciudad', cristianos: 'ciudad', anaga: 'laurisilva' },
  gomera: { sansebastian: 'ciudad', garajonay: 'laurisilva' },
  lapalma: { santacruzpalma: 'ciudad', tilos: 'laurisilva', garafia: 'pinar', llanos: 'ciudad', caldera: 'pinar' },
};

export function aspectoDe(isla: string, zona: string): Aspecto | undefined {
  return ASPECTO_ZONAS[isla]?.[zona];
}
