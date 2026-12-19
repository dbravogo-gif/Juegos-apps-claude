// El guardado (F10): guardar y cargar da el mismo estado, el código exportado se importa igual y
// lo que no es un guardado válido no se carga.
import { describe, expect, it } from 'vitest';
import { ArchivoPartida } from '../src/sistemas/partida/archivo';
import { deserializar, exportarCodigo, importarCodigo, refugiosAlViajar, reubicar, serializar, VERSION_GUARDADO, type Guardado } from '../src/core/guardado';
import { crearExploracion } from '../src/core/explorar';
import { construirMundo } from '../src/core/mundo';
import { crearCriatura } from '../src/core/criatura';
import { crearRng } from '../src/core/rng';
import { ISLA_1 } from '../src/data/isla1';
import { DATOS_COMBATE_PRUEBA } from '../src/data/combate-prueba';

function ejemplo(): Guardado {
  const rng = crearRng(3);
  const e = crearExploracion(construirMundo(ISLA_1));
  e.inicial = 'agua';
  e.recogidos.push('pocion-jable');
  return {
    version: VERSION_GUARDADO,
    explorar: e,
    equipo: [crearCriatura(DATOS_COMBATE_PRUEBA, 'inicial-agua', 7, rng, { mote: 'Ñoño' })],
    mochila: { pocion: 1, 'cubo-blanco': 3 },
    ultimoRefugio: 'refugio-geria',
    vencidos: ['entrenador-barrera'],
    rng,
  };
}

describe('guardado', () => {
  it('guardar y cargar da el mismo estado', () => {
    const g = ejemplo();
    expect(deserializar(serializar(g))).toEqual(g);
  });

  it('el código exportado se importa igual, también con eñes y tildes', () => {
    const g = ejemplo();
    const codigo = exportarCodigo(g);
    expect(codigo.startsWith('SSI1:')).toBe(true);
    expect(importarCodigo(`  ${codigo}\n`)).toEqual(g);
  });

  it('lo que no es un guardado válido no se carga', () => {
    expect(deserializar(null)).toBeNull();
    expect(deserializar('{roto')).toBeNull();
    expect(deserializar(JSON.stringify({ ...ejemplo(), version: 99 }))).toBeNull();
    expect(deserializar(JSON.stringify({ ...ejemplo(), equipo: 'nada' }))).toBeNull();
    expect(importarCodigo('hola')).toBeNull();
    expect(importarCodigo('SSI1:%%%')).toBeNull();
  });

  it('si una zona se mueve, la posición guardada se mueve con ella (también la de la puerta)', () => {
    const e = { ...crearExploracion(construirMundo(ISLA_1)), x: 50, y: 20, desdeX: 49, desdeY: 20, fuera: { x: 70, y: 30, zona: 'capital' } };
    const r = reubicar(e, { actual: { x: 40, y: 10 }, fuera: { x: 60, y: 25 } }, { actual: { x: 70, y: 12 }, fuera: { x: 90, y: 25 } });
    expect([r.x, r.desdeX, r.y, r.desdeY]).toEqual([80, 79, 22, 22]);
    expect(r.fuera).toEqual({ x: 100, y: 30, zona: 'capital' });
    // Sin tocar el original.
    expect(e.x).toBe(50);
  });

  it('al volver en barco a una isla, el refugio es el último de esa isla, no la casa del principio', () => {
    const ida = refugiosAlViajar({}, 1, 'refugio-capital', 2, 'refugio-corralejo');
    expect(ida.ultimo).toBe('refugio-corralejo');
    const vuelta = refugiosAlViajar(ida.refugios, 2, 'refugio-morro', 1, 'casa-jugador');
    expect(vuelta.ultimo).toBe('refugio-capital');
    expect(refugiosAlViajar(vuelta.refugios, 1, 'refugio-capital', 2, 'refugio-corralejo').ultimo).toBe('refugio-morro');
  });
});

describe('copias locales y protección del progreso', () => {
  function preparar(g = ejemplo()) {
    const datos = new Map([['partida', serializar(g)]]);
    let fallo = '';
    const almacenamiento = {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem(k: string, v: string) {
        if (fallo === k) throw new Error('Cuota llena');
        datos.set(k, v);
      },
      removeItem(k: string) { datos.delete(k); },
    };
    const abrir = () => {
      const archivo = new ArchivoPartida('partida', () => almacenamiento);
      archivo.leer();
      return archivo;
    };
    return { archivo: abrir(), abrir, datos, bloquear: (k: string) => { fallo = k; } };
  }

  it('si no cabe un viaje, conserva el origen, avisa y permite reintentar', () => {
    const { archivo, datos, bloquear } = preparar();
    const anterior = datos.get('partida');
    const destino = { ...ejemplo(), isla: 2 };
    bloquear('partida');
    expect(archivo.guardar(destino)).toBe(false);
    expect(archivo.aviso).toContain('Exportar');
    expect(datos.get('partida')).toBe(anterior);
    bloquear('');
    expect(archivo.guardar(destino)).toBe(true);
    expect(archivo.aviso).toBe('');
    expect(archivo.copia()).toEqual(deserializar(anterior!));
  });

  it('conserva la partida anterior al importar incluso tras autoguardar y cerrar', () => {
    const { archivo, abrir } = preparar();
    const antes = { ...ejemplo(), nombre: 'Inés', dinero: 700 };
    const despues = { ...ejemplo(), isla: 3 };
    expect(archivo.sustituir(despues, antes)).toBe(true);
    const otra = abrir();
    expect(otra.guardar({ ...despues, dinero: 25 })).toBe(true);
    expect(otra.copia()).toEqual(antes);
    expect(otra.sustituir(antes)).toBe(true);
    expect(abrir().leer()).toEqual(antes);
    expect(otra.copia()?.dinero).toBe(25);
  });

  it('si falla la copia o la importación no pierde ni la actual ni la recuperable', () => {
    const { archivo, datos, bloquear } = preparar();
    expect(archivo.sustituir({ ...ejemplo(), nombre: 'Luz' })).toBe(true);
    const originales = new Map(datos);
    for (const k of ['partida:anterior', 'partida']) {
      bloquear(k);
      expect(archivo.sustituir({ ...ejemplo(), nombre: 'Sol' })).toBe(false);
      expect(datos).toEqual(originales);
    }
  });

  it('una partida nueva no elimina la copia, tampoco al volver a entrar', () => {
    const g = ejemplo();
    const { archivo, abrir } = preparar(g);
    expect(archivo.sustituir(null)).toBe(true);
    const otra = abrir();
    expect(otra.leer()).toBeNull();
    expect(otra.guardar({ ...g, nombre: 'Ada' })).toBe(true);
    expect(abrir().copia()).toEqual(g);
  });

  it('no pisa el progreso de otra pestaña al cerrar', () => {
    const { archivo, abrir } = preparar();
    const otra = abrir();
    expect(otra.guardar({ ...ejemplo(), dinero: 93 })).toBe(true);
    expect(archivo.guardar(ejemplo())).toBe(false);
    expect(abrir().leer()?.dinero).toBe(93);
    expect(archivo.aviso).toContain('pestaña');
  });

  it('no sustituye automáticamente datos ilegibles ni acepta un código incompleto', () => {
    const { datos, abrir } = preparar();
    datos.set('partida', '{roto');
    const archivo = abrir();
    expect(archivo.guardar(ejemplo())).toBe(false);
    expect(datos.get('partida')).toBe('{roto');
    const g = ejemplo();
    expect(importarCodigo(exportarCodigo(g).slice(0, -6))).toBeNull();
    expect(deserializar(JSON.stringify({ ...g, caja: [42] }))).toBeNull();
    expect(deserializar(JSON.stringify({ ...g, equipo: [null] }))).toBeNull();
    expect(deserializar(JSON.stringify({ ...g, explorar: { ...g.explorar, condiciones: null } }))).toBeNull();
  });
});
