import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';
import type { Ctx } from '../src/motor/motor';
import type { Partida } from '../src/sistemas/partida/partida';
import type { Retos } from '../src/sistemas/red/firebase';
import { GestorRetos, VERSION_RETO, type CanalReto } from '../src/sistemas/red/retos';

async function preparar() {
  let cambia!: (v: unknown) => void;
  let conexion!: (estado: boolean) => void;
  let canal!: CanalReto;
  const soltar = vi.fn();
  const red: Retos = {
    escuchar: () => vi.fn(),
    escucharCombate: (_, cb) => { cambia = cb; return vi.fn(); },
    conexion: (cb) => { conexion = cb; return soltar; },
    reanudar: vi.fn(async () => {}),
    retar: async () => {}, unirse: async () => {}, borrarAviso: async () => {},
    jugar: vi.fn(async () => {}), acabar: async () => {}, borrar: vi.fn(async () => {}),
  };
  const ctx = { eventos: { on: () => vi.fn(), emit: (_: string, evento: { canal: CanalReto }) => { canal = evento.canal; } } } as unknown as Ctx;
  const partida = { libre: () => true, nombre: 'Ana', hablarDeFuera: () => true } as unknown as Partida;
  const eq = JSON.stringify([crearCriatura(datos, 'inicial-agua', 10, crearRng(1))]);
  const gestor = new GestorRetos(red, 'ana', ctx, partida, () => eq);
  const equipo = { eq, v: VERSION_RETO };
  const base = { p: { a: 'ana', b: 'bea' }, j: { ana: equipo, bea: equipo } };
  const termina = vi.fn();
  const recibe = vi.fn();
  const reloj = vi.spyOn(performance, 'now').mockReturnValue(0);
  const tiempo = (t: number) => { reloj.mockReturnValue(t); gestor.actualizar(); };
  await gestor.retar('bea', 'Bea');
  cambia(base);
  gestor.actualizar();
  canal.escuchar(recibe, termina);
  return { base, cambia, conexion, canal, soltar, red, recibe, termina, tiempo };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('retos con interrupciones de red', () => {
  it('un aviso repetido no alarga el margen y un corte recuperado permite otro', async () => {
    const { base, cambia, canal, tiempo, termina } = await preparar();
    const corte = { ...base, f: { bea: 'fuera' } };
    cambia(corte);
    expect(canal.corte()).toBe('rival');
    tiempo(19_999);
    cambia(base);
    expect(canal.corte()).toBeNull();
    tiempo(22_000);
    cambia(corte);
    tiempo(41_999);
    cambia(corte);
    expect(termina).not.toHaveBeenCalled();
    tiempo(42_000);
    tiempo(45_000);
    expect(termina).toHaveBeenCalledExactlyOnceWith('fuera');
  });

  it('rearma la desconexión y descarta la confirmación de un intento anterior', async () => {
    const { conexion, canal, red, tiempo, termina } = await preparar();
    let resolver!: () => void;
    vi.mocked(red.reanudar).mockImplementationOnce(() => new Promise<void>((ok) => { resolver = ok; }));
    conexion(false);
    conexion(true);
    conexion(false);
    resolver();
    await Promise.resolve();
    expect(canal.corte()).toBe('propio');
    conexion(true);
    await Promise.resolve();
    expect(canal.corte()).toBeNull();
    expect(red.reanudar).toHaveBeenCalledTimes(2);
    tiempo(25_000);
    expect(termina).not.toHaveBeenCalled();
  });

  it('si los dos pierden la red, no se atribuye una victoria local ni se cierra dos veces', async () => {
    const { base, cambia, conexion, canal, soltar, tiempo, termina } = await preparar();
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { getItem: () => null, setItem });
    cambia({ ...base, f: { bea: 'fuera' } });
    tiempo(500);
    conexion(false);
    tiempo(20_000);
    expect(termina).not.toHaveBeenCalled();
    tiempo(20_500);
    expect(termina).toHaveBeenCalledExactlyOnceWith('sin-red');
    canal.cerrar(true);
    canal.cerrar(true);
    expect(soltar).toHaveBeenCalledOnce();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('entrega una jugada una vez tras reconectar y respeta una rendición inmediata', async () => {
    const { base, cambia, recibe, termina } = await preparar();
    const jugada = { lado: 1, turno: 1, huella: 12, reemplazo: 2 };
    const t = { 1: { bea: JSON.stringify(jugada) } };
    cambia({ ...base, t, f: { bea: 'fuera' } });
    cambia({ ...base, t });
    cambia({ ...base, t, f: { bea: 'rendido' } });
    expect(recibe).toHaveBeenCalledExactlyOnceWith(1, jugada);
    expect(termina).toHaveBeenCalledExactlyOnceWith('rendido');
  });

  it('propaga el fallo de escritura a la pantalla de combate', async () => {
    const { canal, red } = await preparar();
    vi.mocked(red.jugar).mockRejectedValueOnce(new Error('sin permiso'));
    await expect(canal.enviar(0, { lado: 0, turno: 0, huella: 1, acciones: [null] })).rejects.toThrow('sin permiso');
  });
});

it('una reconexión tardía no retira la señal de un reto ya cerrado', async () => {
  const { conexion, canal, red } = await preparar();
  conexion(false);
  conexion(true);
  const vigente = vi.mocked(red.reanudar).mock.calls[0][1];
  expect(vigente()).toBe(true);
  canal.rendirse();
  canal.cerrar(false);
  expect(vigente()).toBe(false);
});

it('un corte durante la animación final conserva una victoria ya resuelta, una sola vez', async () => {
  const { conexion, canal } = await preparar();
  const setItem = vi.fn();
  vi.stubGlobal('localStorage', { getItem: () => '3', setItem });
  conexion(false);
  canal.cerrar(true, true);
  canal.cerrar(true, true);
  expect(setItem).toHaveBeenCalledExactlyOnceWith('six-seven-victorias', '4');
});
