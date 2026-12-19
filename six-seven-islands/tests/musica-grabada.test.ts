import { describe, expect, it } from 'vitest';
import { SALAS_LIGA } from '../src/data/liga';
import { ISLA_1 } from '../src/data/isla1';
import { ISLA_2 } from '../src/data/isla2';
import { ISLA_3 } from '../src/data/isla3';
import { ZONAS_CON_MUSICA, agrupar, elegirPista, esCombateImportante, gimnasioDe, listaPara, porGimnasio, semillaDe } from '../src/sistemas/sonido/musica-grabada';
import { EFECTOS, type NombreEfecto } from '../src/sistemas/sonido/sonido';
import { EFECTOS_CANDIDATOS, ELEGIDOS, candidatos, urlsElegidas } from '../src/sistemas/sonido/efectos-grabados';

describe('música grabada', () => {
  it('los líderes, la liga y los jefes tienen la música de los combates importantes', () => {
    expect(esCombateImportante('lider-gimnasio')).toBe(true);
    expect(esCombateImportante('lider-aire')).toBe(true);
    expect(esCombateImportante('jefe-faccion')).toBe(true);
    expect(esCombateImportante('aprendiz-roca-1')).toBe(false);
    expect(esCombateImportante(null)).toBe(false);
    expect(listaPara({ modo: 'combate', entrenador: 'lider-gimnasio' })).toBe('importante');
    expect(listaPara({ modo: 'combate', entrenador: 'pescador-famara' })).toBe('combate');
    expect(listaPara({ modo: 'combate', entrenador: null })).toBe('combate');
  });

  it('reserva la música importante para los siete pisos y la final de la Liga', () => {
    const rivales = SALAS_LIGA.flatMap(s => s.personajes.filter(p => p.entrenador).map(p => p.id));
    expect(rivales).toHaveLength(8);
    for (const entrenador of rivales) {
      expect(listaPara({ modo: 'combate', entrenador }), entrenador).toBe('importante');
    }
    for (const entrenador of ['aspirante-cumbre-1', 'aspirante-cumbre-2', 'amigo-muelle', 'reto']) {
      expect(listaPara({ modo: 'combate', entrenador }), entrenador).toBe('combate');
    }
  });

  it('con el almendrado no cambia lo que suena', () => {
    expect(listaPara({ modo: 'combate', entrenador: null, soloEvolucion: true, zona: 'capital' })).toBe('igual');
  });

  it('las ciudades y los gimnasios tienen su música; el campo, la hecha con código', () => {
    expect(listaPara({ modo: 'explorar', entrenador: null, zona: 'capital' })).toBe('lugares');
    expect(listaPara({ modo: 'explorar', entrenador: null, zona: 'capital', dentro: 'casa-capital-1' })).toBe('lugares');
    expect(listaPara({ modo: 'explorar', entrenador: null, zona: 'fuego', dentro: 'gimnasio-roca' })).toBe('lugares');
    expect(listaPara({ modo: 'explorar', entrenador: null, zona: 'fuego' })).toBeNull();
  });

  it('las zonas con música existen (si se renombra una, se queda sin su canción)', () => {
    const zonas = new Set([...ISLA_1.zonas, ...ISLA_2.zonas, ...ISLA_3.zonas].map((z) => z.id));
    for (const z of ZONAS_CON_MUSICA) expect(zonas, z).toContain(z);
  });

  it('elige siempre la misma pista para la misma semilla y reparte entre todas', () => {
    const pistas = ['a.mp3', 'b.mp3', 'c.mp3'];
    expect(elegirPista(pistas, 4)).toBe(elegirPista(pistas, 4));
    expect(elegirPista([], 4)).toBeUndefined();
    const vistas = new Set(Array.from({ length: 30 }, (_, i) => elegirPista(pistas, i)));
    expect(vistas.size).toBe(3);
    expect(semillaDe('capital')).toBe(semillaDe('capital'));
  });

  it('reparte los archivos del build por su carpeta y no se inventa listas', () => {
    const listas = agrupar({
      '../../assets/musica/combate/b.mp3': '/b.mp3',
      '../../assets/musica/combate/a.mp3': '/a.mp3',
      '../../assets/musica/lugares/rap.mp3': '/rap.mp3',
      '../../assets/musica/otra/x.mp3': '/x.mp3',
    });
    expect(listas).toEqual({ combate: ['/a.mp3', '/b.mp3'], importante: [], lugares: ['/rap.mp3'] });
  });
});

describe('música de cada gimnasio', () => {
  it('sabe de qué tipo es cada gimnasio, y fuera de ellos no hay', () => {
    expect(gimnasioDe('gimnasio')).toBe('roca');
    expect(gimnasioDe('gimnasio-electrico')).toBe('electrico');
    expect(gimnasioDe('museo')).toBeNull();
    expect(gimnasioDe(null)).toBeNull();
  });

  it('reparte las pistas de la carpeta gimnasios por tipo, y no las mezcla con las listas', () => {
    const rutas = { '../../assets/musica/gimnasios/electrico.mp3': 'u1', '../../assets/musica/lugares/a.mp3': 'u2' };
    expect(porGimnasio(rutas)).toEqual({ electrico: 'u1' });
    expect(agrupar(rutas)).toEqual({ combate: [], importante: [], lugares: ['u2'] });
  });

  it('los cinco gimnasios hechos tienen la pista del autor', () => {
    // Con import.meta.glob de Vite, sin los tipos de Node.
    const pistas = Object.keys(import.meta.glob('../src/assets/musica/gimnasios/*.mp3'));
    for (const tipo of ['roca', 'aire', 'electrico', 'agua', 'lucha']) expect(pistas).toContain(`../src/assets/musica/gimnasios/${tipo}.mp3`);
  });
});

describe('efectos grabados candidatos', () => {
  it('ordena por efecto y por letra, y no admite carpetas desconocidas', () => {
    const rutas = { '../../assets/efectos/evolucion/a.mp3': 'e', '../../assets/efectos/golpe/b.mp3': 'gb', '../../assets/efectos/golpe/a.mp3': 'ga', '../../assets/efectos/otra/a.mp3': 'x' };
    expect(candidatos(rutas).map((c) => `${c.efecto} ${c.letra} ${c.url}`)).toEqual(['golpe A ga', 'golpe B gb', 'evolucion A e']);
  });

  it('cada efecto pedido tiene al menos tres candidatos', () => {
    const lista = candidatos(import.meta.glob<string>('../src/assets/efectos/*/*.mp3', { eager: true, query: '?url', import: 'default' }));
    for (const efecto of Object.keys(EFECTOS_CANDIDATOS)) expect(lista.filter((c) => c.efecto === efecto).length).toBeGreaterThanOrEqual(3);
  });

  it('cada efecto elegido existe como efecto de código (el respaldo) y como archivo grabado', () => {
    const lista = candidatos(import.meta.glob<string>('../src/assets/efectos/*/*.mp3', { eager: true, query: '?url', import: 'default' }));
    const urls = urlsElegidas(lista);
    for (const nombre of Object.keys(ELEGIDOS)) {
      expect(nombre in EFECTOS, nombre).toBe(true);
      expect(urls.has(nombre as NombreEfecto), nombre).toBe(true);
    }
  });
});
