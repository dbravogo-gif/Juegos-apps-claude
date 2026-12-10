// Las teclas, como una consola: A confirma, Z abre el menú y X (o Retroceso) vuelve atrás, como el
// botón B. Se anda con las flechas. Desde el 2026-12-10 se pueden cambiar en el menú (`controles.ts`).
import { describe, expect, it, vi } from 'vitest';
import { CONTROLES, POR_DEFECTO, SEGUNDAS, asignar, leerTeclas, nombreTecla, resolver, resumenControles, teclaValida, textoAvisoControles } from '../src/sistemas/entrada/controles';

describe('teclas por defecto', () => {
  it('A confirma, Z abre el menú, X vuelve y T es la tabla; Intro, Espacio, Esc y Retroceso también valen', () => {
    expect(resolver(POR_DEFECTO, 'KeyA')).toEqual({ accion: 'confirmar' });
    expect(resolver(POR_DEFECTO, 'Enter')).toEqual({ accion: 'confirmar' });
    expect(resolver(POR_DEFECTO, 'Space')).toEqual({ accion: 'confirmar' });
    expect(resolver(POR_DEFECTO, 'KeyZ')).toEqual({ accion: 'menu' });
    expect(resolver(POR_DEFECTO, 'Escape')).toEqual({ accion: 'menu' });
    expect(resolver(POR_DEFECTO, 'KeyX')).toEqual({ accion: 'cancelar' });
    expect(resolver(POR_DEFECTO, 'Backspace')).toEqual({ accion: 'cancelar' });
    expect(resolver(POR_DEFECTO, 'KeyT')).toEqual({ accion: 'tabla' });
    expect(resolver(POR_DEFECTO, 'ArrowLeft')).toEqual({ direccion: 'o' });
    expect(resolver(POR_DEFECTO, 'KeyW')).toEqual({});
  });

  it('ninguna tecla es de dos controles y todas se pueden elegir', () => {
    const teclas = CONTROLES.map((c) => POR_DEFECTO[c.id]);
    expect(new Set(teclas).size).toBe(teclas.length);
    for (const t of teclas) expect(teclaValida(t), t).toBe(true);
  });
});

describe('cambiar las teclas', () => {
  it('una tecla nueva libre se asigna sin tocar las demás', () => {
    const t = asignar(POR_DEFECTO, 'confirmar', 'KeyK');
    expect(t.confirmar).toBe('KeyK');
    expect(resolver(t, 'KeyK')).toEqual({ accion: 'confirmar' });
    // La A ya no hace nada (no es una de las segundas).
    expect(resolver(t, 'KeyA')).toEqual({});
    expect(t.menu).toBe('KeyZ');
  });

  it('si la tecla ya era de otro control, se intercambian', () => {
    const t = asignar(POR_DEFECTO, 'confirmar', 'KeyZ');
    expect(t.confirmar).toBe('KeyZ');
    expect(t.menu).toBe('KeyA');
  });

  it('una principal manda sobre las segundas: Espacio puede ser «arriba»', () => {
    const t = asignar(POR_DEFECTO, 'arriba', 'Space');
    expect(resolver(t, 'Space')).toEqual({ direccion: 'n' });
    expect(Object.keys(SEGUNDAS)).toContain('Space');
  });

  it('no se pueden elegir números (atajos del combate), Tab, teclas de función ni modificadores', () => {
    for (const c of ['Digit1', 'Numpad5', 'Tab', 'F5', 'ShiftLeft', 'ControlRight', 'MetaLeft', 'AltLeft']) expect(teclaValida(c), c).toBe(false);
    for (const c of ['KeyW', 'Space', 'Semicolon', 'ArrowUp', 'Enter']) expect(teclaValida(c), c).toBe(true);
  });

  it('los nombres en pantalla se leen bien y el resumen dice las de ahora', () => {
    expect(['KeyA', 'ArrowUp', 'Space', 'Escape', 'Semicolon'].map(nombreTecla)).toEqual(['A', '↑', 'Espacio', 'Esc', 'Ñ']);
    expect(resumenControles(POR_DEFECTO)).toBe('↑ ↓ ← →: andar y elegir · A: hablar y aceptar · Z: menú · X: volver · en combate, T: tabla de tipos y S: estadísticas');
    expect(resumenControles(asignar(POR_DEFECTO, 'confirmar', 'KeyK'))).toContain('K: hablar y aceptar');
  });

  it('el aviso del principio dice las teclas de ahora y dónde se cambian', () => {
    expect(textoAvisoControles(POR_DEFECTO)).toBe(`${resumenControles(POR_DEFECTO)} · Se cambian en Menú › Opciones › Controles`);
    expect(textoAvisoControles(asignar(POR_DEFECTO, 'menu', 'KeyM'))).toContain('M: menú');
  });

  it('unas guardadas de antes, sin la tecla de estadísticas, se conservan y toman la S', () => {
    const guardado: Record<string, string> = {
      'six-seven-islands:controles': JSON.stringify({ ...POR_DEFECTO, estadisticas: undefined, confirmar: 'KeyK' }),
    };
    vi.stubGlobal('localStorage', { getItem: (k: string) => guardado[k] ?? null, setItem: (k: string, v: string) => (guardado[k] = v) });
    try {
      const t = leerTeclas();
      expect(t.confirmar).toBe('KeyK');
      expect(t.estadisticas).toBe('KeyS');
      // Si la S ya era de otra cosa, todas las de siempre (no hay tecla libre segura).
      guardado['six-seven-islands:controles'] = JSON.stringify({ ...POR_DEFECTO, estadisticas: undefined, confirmar: 'KeyS' });
      expect(leerTeclas()).toEqual(POR_DEFECTO);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
