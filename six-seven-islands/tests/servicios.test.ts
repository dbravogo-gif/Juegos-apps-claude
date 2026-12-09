// Los servicios de las casas (PLAN-INTERIORES.md, paso 2): el señor de los motes en Arrecife y el
// recordador de ataques en Vegueta. Los dos preguntan antes y abren su pantalla al decir que sí.
import { describe, expect, it } from 'vitest';
import { crearCriatura } from '../src/core/criatura';
import { PRECIO_RECORDAR } from '../src/core/economia';
import { recordables } from '../src/core/progreso';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';
import { ISLAS } from '../src/data/islas';

describe('el recordador de ataques', () => {
  it('ofrece los que su especie enseña hasta su nivel y ya no sabe, sin repetir y en orden', () => {
    const c = crearCriatura(DATOS, 'inicial-agua', 30, crearRng(1));
    const hasta = DATOS.especies['inicial-agua'].aprende.filter((a) => a.nivel <= 30).map((a) => a.movimiento);
    const r = recordables(c, DATOS);
    expect(new Set(r).size).toBe(r.length);
    for (const id of r) {
      expect(hasta).toContain(id);
      expect(c.movimientos.some((m) => m.id === id)).toBe(false);
    }
    // Todo lo que enseña hasta su nivel está o en sus ataques o en lo que puede recordar.
    for (const id of hasta) expect(r.includes(id) || c.movimientos.some((m) => m.id === id), id).toBe(true);
    expect(r).toEqual([...r].sort((a, b) => hasta.indexOf(a) - hasta.indexOf(b)));
  });

  it('con un ataque olvidado, lo ofrece', () => {
    const c = crearCriatura(DATOS, 'inicial-agua', 30, crearRng(1));
    const olvidado = c.movimientos[0].id;
    expect(recordables({ ...c, movimientos: c.movimientos.slice(1) }, DATOS)).toContain(olvidado);
  });
});

describe('los dos vecinos', () => {
  const casos = [
    { isla: 1, sala: 'casa-capital-1', quien: 'vecino-capital-1', servicio: 'motes' },
    { isla: 3, sala: 'casa-palmas-3', quien: 'vecino-palmas-3', servicio: 'recordar' },
  ] as const;

  for (const caso of casos) {
    it(`${caso.quien}: vive en ${caso.sala}, pregunta y abre «${caso.servicio}»`, () => {
      const datos = ISLAS[caso.isla];
      const sala = datos.interiores.find((s) => s.id === caso.sala)!;
      expect(sala.personajes.map((p) => p.id)).toContain(caso.quien);
      const variantes = datos.guion[caso.quien]!;
      const d = variantes[variantes.length - 1].dialogo;
      expect(d.pregunta).toBeDefined();
      expect(d.efecto?.servicio).toBe(caso.servicio);
    });
  }

  it('el recordador dice el precio que se cobra', () => {
    const d = ISLAS[3].guion['vecino-palmas-3']![0].dialogo;
    expect(d.lineas.map((l) => l.texto).join(' ')).toContain(String(PRECIO_RECORDAR));
  });
});
