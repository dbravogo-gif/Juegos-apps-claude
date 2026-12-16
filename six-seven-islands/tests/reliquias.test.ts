// Las seis reliquias (HISTORIA.md; autor, 2026-12-16: «las reliquias donde propones»): la tuya, del anciano;
// la de la rama que te persigue, en Chinamada; la del pueblo de tu segundo amigo, en el Alto de Garajonay, tras
// un 2 contra 2 con él; otra de Don Tanausú en el Roque; y dos más en El Hierro y Taganana (sin hacer aún).
import { describe, expect, it } from 'vitest';
import { elegirDialogo } from '../src/core/guion';
import type { Condicion } from '../src/core/mundo';
import { crearRng } from '../src/core/rng';
import { formaAlNivel } from '../src/core/progreso';
import { DATOS_COMBATE_PRUEBA as DATOS, ESPECIE_INICIAL } from '../src/data/combate-prueba';
import { equipoDeEntrenador } from '../src/data/equipos';
import { ISLAS } from '../src/data/islas';
import {
  CIRCULO,
  ESPECIE_RAMA,
  inicialesDeAmigos,
  puebloQueTePersigue,
  PUEBLOS,
  reliquiasDebidas,
  RELIQUIAS,
  repartoReliquias,
  SITIOS_RELIQUIA,
  type TipoInicial,
} from '../src/data/pueblos';

const INICIALES = Object.keys(PUEBLOS) as TipoInicial[];

describe('las reliquias', () => {
  it('el círculo sigue a quién ataca cada pueblo', () => {
    expect(CIRCULO).toEqual(['planta', 'infernal', 'roca', 'agua', 'electrico', 'tierra']);
  });

  it('cada inicial gana las seis, una por sitio y sin repetir', () => {
    for (const x of INICIALES) {
      const r = repartoReliquias(x);
      expect(new Set(SITIOS_RELIQUIA.map((s) => r[s])).size, x).toBe(6);
      expect(r.anciano).toBe(x);
      expect(r.anaga).toBe(puebloQueTePersigue(x));
      // La de tu segundo amigo, salvo si es la de Chinamada (con la Infernal, su pueblo es el que te persigue).
      if (inicialesDeAmigos(x)[0] !== puebloQueTePersigue(x)) expect(r.garajonay, x).toBe(inicialesDeAmigos(x)[0]);
    }
    expect(repartoReliquias('infernal').garajonay).not.toBe(repartoReliquias('infernal').anaga);
  });

  it('se deben al pasar por cada sitio, una sola vez; al cargar, todas', () => {
    expect(reliquiasDebidas('agua', [])).toEqual([]);
    expect(reliquiasDebidas('agua', ['anciano'])).toEqual(['reliquia:agua']);
    expect(reliquiasDebidas('agua', ['anciano', 'reliquia:agua'])).toEqual([]);
    const r = repartoReliquias('agua');
    expect(reliquiasDebidas('agua', ['anciano', 'senor-roque'])).toEqual(['reliquia:agua', `reliquia:${r.roque}`]);
    // Con una condición, solo la de esa marca.
    expect(reliquiasDebidas('agua', ['anciano', 'senor-roque'], 'senor-roque')).toEqual([`reliquia:${r.roque}`]);
    expect(reliquiasDebidas('agua', ['anciano'], 'gimnasio1-vencido')).toEqual([]);
  });

  it('el anciano dice qué reliquia te da, antes del pase, y la compañera se acurruca al final', () => {
    for (const x of INICIALES) {
      const d = elegirDialogo(ISLAS[1]!.guion, 'anciano', ['inicial-elegida'], x)!;
      expect(d.efecto?.condicion).toBe('anciano');
      const textos = d.lineas.map((l) => l.texto);
      const i = textos.findIndex((t) => t.includes(RELIQUIAS[x].nombre));
      expect(i, x).toBeGreaterThan(0);
      expect(i).toBeLessThan(textos.findIndex((t) => t.includes('Pase de las Montañas')));
      expect(d.lineas.at(-1)!.gesto).toBe('carino');
    }
  });

  it('Don Tanausú se presenta en el Roque y da la suya', () => {
    for (const x of INICIALES) {
      const d = elegirDialogo(ISLAS[6]!.guion, 'viejo-roque', [], x)!;
      expect(d.efecto?.condicion).toBe('senor-roque');
      const textos = d.lineas.map((l) => l.texto).join('\n');
      expect(textos).toContain('Me llamo Tanausú');
      expect(textos, x).toContain(RELIQUIAS[repartoReliquias(x).roque].nombre);
      expect(elegirDialogo(ISLAS[6]!.guion, 'viejo-roque', ['senor-roque'], x)?.efecto).toBeUndefined();
    }
  });

  it('Garajonay: dos soldados de la rama del pueblo de tu amigo, y él a tu lado con su inicial', () => {
    const entrenadores = ISLAS[5]!.entrenadores;
    for (const x of INICIALES) {
      const suyo = inicialesDeAmigos(x)[0]!;
      const { rivales, pareja } = equipoDeEntrenador('soldado-garajonay-1', entrenadores, x, crearRng('t'));
      expect(rivales).toHaveLength(2);
      expect(pareja?.delOtro).toHaveLength(2);
      for (const c of [...rivales, ...pareja!.delOtro]) expect(c.especie, x).toBe(formaAlNivel(DATOS, ESPECIE_RAMA[suyo], c.nivel));
      expect(pareja!.aliado[0]!.especie).toBe(formaAlNivel(DATOS, ESPECIE_INICIAL[suyo]!, 43));
    }
  });

  it('Garajonay: los soldados salen tras el silbato, y tu amigo te da la reliquia al echarlos, una vez', () => {
    const mapa = ISLAS[5]!.def.zonas.find((z) => z.id === 'garajonay')!;
    const soldado = mapa.personajes.find((p) => p.id === 'soldado-garajonay-1')!;
    expect(soldado.con).toBe('silbo-garajonay');
    expect(soldado.uniforme).toBe('rama-amigo2');
    const guion = ISLAS[5]!.guion;
    for (const x of INICIALES) {
      const tras: Condicion[] = ['silbo-garajonay', 'vencido:soldado-garajonay-1'];
      const reliquia = `reliquia:${repartoReliquias(x).garajonay}` as Condicion;
      expect(elegirDialogo(guion, 'amigo2-garajonay', tras, x)?.efecto?.condicion, x).toBe(reliquia);
      expect(elegirDialogo(guion, 'amigo2-garajonay', [...tras, reliquia], x)?.efecto).toBeUndefined();
      // Antes del combate, te manda a hablar con ellos.
      expect(elegirDialogo(guion, 'amigo2-garajonay', ['silbo-garajonay'], x)?.lineas[0]!.texto).toContain('siguen cavando');
    }
  });
});
