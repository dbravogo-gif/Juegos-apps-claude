// Los 2 contra 2 con pareja de la máquina (ONLINE.md, O5 sin red; HISTORIA.md): Chinamada (Anaga), contra dos de
// tu rama que desentierran la reliquia de su pueblo, con la vecina; y el Teneguía (Fuencaliente), contra dos
// vulcanólogos, con el farero. La pareja lleva criaturas flojas: difícil, nunca imposible (autor, 2026-12-15).
import { describe, expect, it } from 'vitest';
import { elegirDialogo } from '../src/core/guion';
import type { Condicion } from '../src/core/mundo';
import { crearRng } from '../src/core/rng';
import { equipoDeEntrenador, formaDeRama } from '../src/data/equipos';
import { ISLAS } from '../src/data/islas';
import { deQuien, PUEBLOS, puebloQueTePersigue, type TipoInicial } from '../src/data/pueblos';

const INICIALES = Object.keys(PUEBLOS) as TipoInicial[];

describe('los 2 contra 2 con pareja de la máquina', () => {
  it('Chinamada: los dos soldados sacan las de su pueblo, y la vecina va a tu lado, más floja', () => {
    for (const inicial of INICIALES) {
      const { rivales, pareja } = equipoDeEntrenador('soldado-chinamada-1', ISLAS[4]!.entrenadores, inicial, crearRng('t'));
      expect(rivales).toHaveLength(2);
      expect(pareja?.delOtro).toHaveLength(2);
      for (const c of [...rivales, ...pareja!.delOtro]) expect(c.especie, inicial).toBe(formaDeRama(inicial, c.nivel));
      const masFlojo = Math.min(...[...rivales, ...pareja!.delOtro].map((c) => c.nivel));
      for (const c of pareja!.aliado) expect(c.nivel).toBeLessThan(masFlojo);
    }
    expect(ISLAS[4]!.entrenadores['soldado-chinamada-1']!.pareja?.aliado?.nombre).toBe('La vecina de Chinamada');
  });

  it('la vecina da la reliquia del pueblo de la rama que te persigue, una sola vez', () => {
    const guion = ISLAS[4]!.guion;
    const vistas = new Set<string>();
    for (const inicial of INICIALES) {
      const tras: Condicion[] = ['sello-visto', 'vencido:soldado-chinamada-1'];
      const reliquia = `reliquia:${puebloQueTePersigue(inicial)}` as Condicion;
      expect(elegirDialogo(guion, 'vecina-chinamada', tras, inicial)?.efecto?.condicion, inicial).toBe(reliquia);
      expect(elegirDialogo(guion, 'vecina-chinamada', [...tras, reliquia], inicial)?.efecto).toBeUndefined();
      vistas.add(reliquia);
    }
    // Cada pueblo persigue a una inicial distinta: las seis reliquias se pueden ganar aquí.
    expect(vistas.size).toBe(6);
    // Antes de ver el Sello, ni los soldados ni su aviso.
    expect(elegirDialogo(guion, 'vecina-chinamada', [], 'agua')).toBeNull();
  });

  it('el Teneguía: los vulcanólogos, con el farero, y su disco una sola vez', () => {
    const { rivales, pareja } = equipoDeEntrenador('vulcanologa-teneguia', ISLAS[6]!.entrenadores, 'agua', crearRng('t'));
    expect(rivales.length + pareja!.delOtro.length).toBe(4);
    expect(Math.max(...pareja!.aliado.map((c) => c.nivel))).toBeLessThan(Math.min(...[...rivales, ...pareja!.delOtro].map((c) => c.nivel)));
    const guion = ISLAS[6]!.guion;
    const vencida: Condicion[] = ['vencido:vulcanologa-teneguia'];
    expect(elegirDialogo(guion, 'vulcanologa-teneguia', vencida, 'agua')?.efecto).toEqual({ condicion: 'disco-teneguia', objeto: 'disco-estruendo-siempre' });
    expect(elegirDialogo(guion, 'vulcanologa-teneguia', [...vencida, 'disco-teneguia'], 'agua')?.efecto).toBeUndefined();
  });

  it('la ficha dice de quién es la aliada, con el artículo bien', () => {
    expect(deQuien('Tu amigo')).toBe('De tu amigo');
    expect(deQuien('Héctor')).toBe('De Héctor');
    expect(deQuien('La vecina de Chinamada')).toBe('De la vecina de Chinamada');
    expect(deQuien('El farero')).toBe('Del farero');
  });
});
