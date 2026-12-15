// GENERADO por herramientas/criaturas/aprendizaje.py (PLAN-ATAQUES.md, paso 4): no se edita a mano.
// Lo que aprenden las iniciales desde el nivel 14, con la curva media de las tres líneas
// iniciales de Platino. Lo de antes está en combate-prueba.ts y no se toca (D1).

/** Las tres formas. */
export const APRENDE_INICIALES_DESPUES: Readonly<Record<string, readonly (readonly [number, string])[]>> = {
  agua: [[17, 'trastada'], [18, 'golpe-de-mar'], [25, 'emboscada'], [28, 'resaca'], [29, 'remanso'], [30, 'noche-cerrada'], [36, 'colmillo-sombrio']],
  planta: [[17, 'ensueno'], [18, 'savia-de-drago'], [25, 'alarido'], [28, 'monteverde'], [29, 'respiro'], [30, 'tarantela'], [36, 'ofuscacion']],
  infernal: [[17, 'tanido'], [18, 'rescoldo'], [25, 'tajo'], [28, 'hoguera'], [29, 'respiro'], [30, 'naife'], [36, 'fragua']],
  tierra: [[17, 'estela-fantasma'], [18, 'polvareda'], [25, 'lamento'], [28, 'temblor'], [29, 'respiro'], [30, 'alma-en-pena'], [36, 'aparecido']],
  roca: [[17, 'savia-toxica'], [18, 'cantazo'], [21, 'escudo-de-plomo'], [24, 'caja-radiactiva'], [25, 'espina-de-tunera'], [28, 'columna-de-basalto'], [30, 'ponzona'], [32, 'lixiviacion'], [36, 'colmillo-venenoso']],
  electrico: [[17, 'emboscada'], [22, 'espolon-voltaico'], [28, 'latigazo-electrico'], [29, 'respiro'], [30, 'colmillo-sombrio']],
};

/** Solo la forma final: su ataque del escalón V y su especial (ATAQUES-ESPECIALES.md). */
export const APRENDE_INICIALES_FINAL: Readonly<Record<string, readonly (readonly [number, string])[]>> = {
  agua: [[34, 'mordida-montanera'], [47, 'mar-de-fondo']],
  planta: [[34, 'setas-del-delirio'], [47, 'laurisilva']],
  infernal: [[34, 'eco-de-brasas'], [47, 'lluvia-de-lava']],
  tierra: [[34, 'torbellino-de-animas'], [47, 'socavon']],
  roca: [[47, 'caida-de-roque']],
  electrico: [[47, 'zambullida-electrica']],
};
