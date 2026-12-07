// Los discos de técnicas (MT; D4, 2026-12-05): unos 20, solo en el mostrador del Meridiano, de un uso
// o para siempre por el triple (autor, 2026-12-07), y cada uno lo puede aprender alguna criatura.
import { describe, expect, it } from 'vitest';
import { crearCriatura, objetoUtil, puedeAprenderTecnica, usarObjeto } from '../src/core/criatura';
import { discoParaSiempre, enVenta, enVentaEspecial, seGastaAlEnsenar, VECES_PARA_SIEMPRE } from '../src/core/economia';
import { aprenderMovimiento, repartirMovimientos } from '../src/core/progreso';
import { crearRng } from '../src/core/rng';
import { ATAQUES_MT } from '../src/data/ataques';
import { bolsilloDe } from '../src/data/bolsillos';
import { DATOS_COMBATE_PRUEBA as D } from '../src/data/combate-prueba';
import { idDisco, idDiscoSiempre, MOVIMIENTOS_EN_DISCO } from '../src/data/tecnicas';

const rng = crearRng('tecnicas');
/** Los de un uso: uno por ataque. */
const discos = Object.values(D.objetos).filter((o) => o.tipo === 'tecnica' && !o.siempre);
/** Una de cada especie que no evoluciona de otra (las primeras formas y las sueltas). */
const unaDeCada = Object.keys(D.especies).map((e) => crearCriatura(D, e, 40, rng));

describe('discos de técnicas', () => {
  it('son unos 20 y coinciden con los marcados como MT en la lista de ataques (el Excel)', () => {
    expect(discos.length).toBeGreaterThanOrEqual(18);
    expect([...MOVIMIENTOS_EN_DISCO].sort()).toEqual([...ATAQUES_MT].sort());
    for (const o of discos) {
      expect(o.precio, o.id).toBeGreaterThanOrEqual(1000);
      expect(o.desdeIsla, o.id).toBe(4);
      expect(bolsilloDe(o)).toBe('tecnicas');
    }
  });

  it('cada uno tiene su versión para siempre, que cuesta el triple y no se gasta', () => {
    for (const o of discos) {
      const s = discoParaSiempre(D.objetos, o)!;
      expect(s.id).toBe(idDiscoSiempre(o.tipo === 'tecnica' ? o.movimiento : ''));
      expect(s.precio).toBe(o.precio! * VECES_PARA_SIEMPRE);
      expect(bolsilloDe(s)).toBe('tecnicas');
      expect(seGastaAlEnsenar(o)).toBe(true);
      expect(seGastaAlEnsenar(s)).toBe(false);
    }
    expect(Object.values(D.objetos).filter((o) => o.tipo === 'tecnica').length).toBe(discos.length * 2);
  });

  it('las tiendas normales no los venden en ninguna isla; el mostrador, un renglón por ataque', () => {
    for (let isla = 1; isla <= 7; isla++) expect(enVenta(D.objetos, isla).filter((o) => o.tipo === 'tecnica')).toEqual([]);
    expect(enVentaEspecial(D.objetos).map((o) => o.id).sort()).toEqual(discos.map((o) => o.id).sort());
  });

  it('cada disco lo puede aprender alguna criatura del juego (y los Comunes, todas)', () => {
    for (const o of discos) {
      const pueden = unaDeCada.filter((c) => puedeAprenderTecnica(c, o.id, D) !== 'no-puede');
      expect(pueden.length, o.id).toBeGreaterThanOrEqual(2);
    }
    for (const c of unaDeCada) expect(puedeAprenderTecnica(c, idDisco('arremetida'), D)).not.toBe('no-puede');
  });

  it('por tipo: una de Agua aprende Aliento gélido; una de Planta, no', () => {
    const agua = unaDeCada.find((c) => D.especies[c.especie].tipos.includes('agua') && !D.especies[c.especie].tipos.includes('planta'))!;
    const planta = unaDeCada.find((c) => D.especies[c.especie].tipos.every((t) => t === 'planta'))!;
    expect(puedeAprenderTecnica(agua, idDisco('aliento-gelido'), D)).toBe('puede');
    expect(puedeAprenderTecnica(planta, idDisco('aliento-gelido'), D)).toBe('no-puede');
    expect(objetoUtil(agua, idDisco('aliento-gelido'), D)).toBe(true);
    expect(objetoUtil(planta, idDisco('aliento-gelido'), D)).toBe(false);
  });

  it('si ya lo sabe, «ya-sabe» y no sirve; se enseña olvidando uno si sabe cuatro', () => {
    const c = unaDeCada.find((x) => x.movimientos.length === 4)!;
    const id = idDisco('arremetida');
    // Con cuatro, queda pendiente: el jugador elige qué olvidar.
    const r = repartirMovimientos(c, ['arremetida'], D);
    expect(r.pendientes).toEqual(['arremetida']);
    const sabe = aprenderMovimiento(c, 'arremetida', 0, D);
    expect(puedeAprenderTecnica(sabe, id, D)).toBe('ya-sabe');
    expect(objetoUtil(sabe, id, D)).toBe(false);
    // Con sitio, lo aprende sin más.
    const con3 = { ...c, movimientos: c.movimientos.slice(0, 3) };
    expect(repartirMovimientos(con3, ['arremetida'], D).aprendidos).toEqual(['arremetida']);
  });

  it('no se aplican como una poción: se enseñan', () => {
    const c = unaDeCada.find((x) => puedeAprenderTecnica(x, idDisco('arremetida'), D) === 'puede')!;
    expect(() => usarObjeto(c, idDisco('arremetida'), D)).toThrow();
  });
});
