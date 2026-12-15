// La torre de la Liga (data/edificios-meshy.ts): ningún piso sobresale de la cima del de abajo (autor,
// 2026-12-15: «algunos que estén por encima sobresalen de los inferiores») y se afila hacia arriba.

import { describe, expect, it } from 'vitest';
import { TORRES_MESHY, TORRE_ESTRECHA, radiosTorre } from '../src/data/edificios-meshy';

describe('la torre de la Liga', () => {
  const pisos = TORRES_MESHY['liga-vestibulo'];
  const radios = radiosTorre(pisos, 2.5);
  it('tiene la entrada y un piso por guardián', () => expect(pisos).toHaveLength(8));
  it('ningún piso es más ancho que la cima del de abajo', () => {
    for (let i = 1; i < pisos.length; i++) {
      const cimaAbajo = (radios[i - 1] * pisos[i - 1].cima) / pisos[i - 1].radio;
      expect(radios[i], pisos[i].modelo).toBeLessThanOrEqual(cimaAbajo + 1e-9);
      expect(radios[i], pisos[i].modelo).toBeLessThanOrEqual(radios[i - 1] * TORRE_ESTRECHA + 1e-9);
    }
  });
  it('las medidas son coherentes: la cima nunca es mayor que lo más ancho', () => {
    for (const p of pisos) expect(p.cima, p.modelo).toBeLessThanOrEqual(p.radio);
  });
});
