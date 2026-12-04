// La IA de los entrenadores (core/ia.ts). Lo vio el probador (2026-11-24): cuando sus golpes hacían
// poco, repetía Mirada fija o Caparazón sin fin, aunque la estadística ya no bajara ni subiera más.
import { describe, expect, it } from 'vitest';
import { iniciarCombate } from '../src/core/combate';
import { crearCriatura } from '../src/core/criatura';
import { elegirAccionIA } from '../src/core/ia';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as DATOS } from '../src/data/combate-prueba';

function combate(tuya: string, suya: string, nivel = 5) {
  const cr = (especie: string, s: string) => crearCriatura(DATOS, especie, nivel, crearRng(s), { valia: 8, temperamento: 'equilibrado' });
  return iniciarCombate(
    { equipos: [[cr(tuya, 'a')], [cr(suya, 'b')]], formato: 1, salvaje: false, control: ['jugador', 'ia'], rng: crearRng('ia'), experiencia: false },
    DATOS,
  ).estado;
}

/** Los ataques que elige la IA del lado 1 en 40 tiradas (cada una avanza el generador). */
function elegidos(e: ReturnType<typeof combate>): string[] {
  const c = e.lados[1].equipo[e.lados[1].activos[0]!]!;
  return Array.from({ length: 40 }, () => {
    const a = elegirAccionIA(e, { lado: 1, hueco: 0 }, DATOS);
    return a.tipo === 'movimiento' ? c.movimientos[a.indice]!.id : a.tipo;
  });
}

describe('la IA no malgasta turnos', () => {
  it('baja el escudo del rival mientras sirve, y a −2 deja de hacerlo', () => {
    // Tsubomi contra Armalito, de Roca: Topetazo apenas le hace nada, así que primero le baja el escudo.
    // (Era Cronti, que desde el 2026-11-26 empieza con Chapoteo, muy eficaz contra la Roca.)
    const e = combate('inicial-roca', 'inicial-tierra');
    expect(elegidos(e)).toContain('mirada-fija');
    e.lados[0].etapas[0]!.escudo = -2;
    expect(elegidos(e)).not.toContain('mirada-fija');
  });

  it('se sube el escudo hasta +2 y no más', () => {
    const e = combate('inicial-agua', 'inicial-roca');
    e.lados[1].etapas[0]!.escudo = 2;
    expect(elegidos(e)).not.toContain('caparazon');
  });
});

describe('las salvajes', () => {
  it('eligen al azar, pero no un ataque de estado que ya no hace nada (Tiniebla a quien ya está cegado)', () => {
    const cr = (especie: string, s: string) => crearCriatura(DATOS, especie, 15, crearRng(s));
    const suya = { ...cr('inicial-planta', 'b'), movimientos: [{ id: 'tiniebla', pp: 15 }, { id: 'topetazo', pp: 35 }] };
    const e = iniciarCombate({ equipos: [[cr('inicial-agua', 'a')], [suya]], formato: 1, salvaje: true, control: ['jugador', 'ia'], rng: crearRng('salvaje'), experiencia: false }, DATOS).estado;
    const tiradas = () => Array.from({ length: 40 }, () => suya.movimientos[(elegirAccionIA(e, { lado: 1, hueco: 0 }, DATOS) as { indice: number }).indice]!.id);
    // Sin cegar todavía, a veces la usa.
    expect(tiradas()).toContain('tiniebla');
    e.lados[0].volatil[0]!.ceguera = 3;
    expect(tiradas()).not.toContain('tiniebla');
  });
});
