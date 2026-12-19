import { expect, it } from 'vitest';
import { GuiaCriaturas, catalogo } from '../src/sistemas/menu/guia-criaturas';
import { DATOS_COMBATE_PRUEBA as datos } from '../src/data/combate-prueba';

it('incluye cada forma una vez y oculta fichas ajenas al registro', () => {
  expect(new Set(catalogo.map(e => e.id))).toEqual(new Set(Object.keys(datos.especies)));
  const g = new GuiaCriaturas(new Set());
  expect(g.actual).toBeUndefined();
  g.mover('o');
  expect(g.indice).toBe(catalogo.length - 1);
  g.mover('e');
  expect(g.indice).toBe(0);
});

it('filtra las obtenidas sin duplicar registros ni revelar desconocidas', () => {
  const g = new GuiaCriaturas(new Set([catalogo[0].id, 'retirada']));
  g.mover('n'); g.mover('e'); g.mover('s');
  expect(g.lista).toEqual([catalogo[0]]);
  g.mover('s');
  expect(g.actual).toBe(catalogo[0]);
  g.mover('n'); g.mover('e');
  expect(g.lista).toEqual([catalogo[0]]);
});

it('alcanza todas las páginas y conserva los números oficiales', () => {
  const g = new GuiaCriaturas(new Set(catalogo.map(e => e.id)));
  for (const e of catalogo) { expect(g.actual).toBe(e); g.mover('e'); }
  expect(g.indice).toBe(0);
  expect(catalogo.find(e => e.pok === 44)?.nombre).toBe('Guayota');
});

it('abre los filtros desde la primera fila de la segunda página', () => {
  const g = new GuiaCriaturas(new Set());
  g.indice = 24;
  g.mover('n');
  expect(g.enFiltro).toBe(true);
  g.mover('s');
  expect(g.indice).toBe(24);
});
