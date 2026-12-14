// Quién es el rival en los mensajes del combate. Aparte de combate.ts para probarlo sin cargar
// el combate entero (la prueba tardaba más de 5 s al importarlo; 2026-12-14).
import { AMIGOS } from '../../data/textos-isla1';

/**
 * Los líderes que son hombres (los demás son mujeres: Roca, Aire y Lucha). Antes salía «La líder»
 * para todos (probador, 2026-12-02: «¡La líder saca a Polisilla!» con el líder de Agua).
 */
const LIDERES_EL: ReadonlySet<string> = new Set(['lider-electrico', 'lider-agua']);

/**
 * Quién saca a las criaturas del rival, para «¡… saca a …!»: el líder, la guardiana de la Liga o tu
 * amigo por su nombre (probador, 2026-12-14: con todos salía «El entrenador»).
 */
export function quienSaca(entrenador: string | null | undefined, amigos: Readonly<Record<string, string>>): string {
  if (!entrenador) return 'El entrenador';
  if (entrenador.startsWith('lider')) return LIDERES_EL.has(entrenador) ? 'El líder' : 'La líder';
  if (entrenador.startsWith('guardiana-')) return 'La guardiana';
  if (entrenador.startsWith('guardian-')) return 'El guardián';
  const amigo = AMIGOS.get(entrenador);
  if (amigo) return amigos[amigo] ?? 'Tu amigo';
  return 'El entrenador';
}
