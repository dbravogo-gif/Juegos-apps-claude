// Las preguntas de «sí o no» de los guiones. Si quien pregunta te dice que le digas que no para ir a
// curarte, el cursor empieza en «Sí»: pasar los diálogos con A lleva al combate, no a repetir la
// presentación (probador, 2026-12-04, los luchadores del terrero de Agaete).
import { describe, expect, it } from 'vitest';
import type { Guion } from '../src/core/guion';
import { GUION_ISLA1 } from '../src/data/guion-isla1';
import { GUION_ISLA2 } from '../src/data/guion-isla2';
import { GUION_ISLA3 } from '../src/data/guion-isla3';
import { GUION_ISLA4 } from '../src/data/guion-isla4';

const dialogos = ([GUION_ISLA1, GUION_ISLA2, GUION_ISLA3, GUION_ISLA4] as Guion[]).flatMap((g) =>
  Object.entries(g).flatMap(([quien, casos]) => casos.map((c) => ({ quien, d: c.dialogo }))),
);

describe('las preguntas de sí o no', () => {
  it('si te dicen que respondas que no para curarte, empiezan en «Sí»', () => {
    const conAviso = dialogos.filter(({ d }) => d.pregunta && d.lineas.some((l) => /que no\b/.test(l.texto)));
    expect(conAviso.length).toBeGreaterThanOrEqual(4);
    for (const { quien, d } of conAviso) expect(d.siPorDefecto, quien).toBe(true);
  });
});
