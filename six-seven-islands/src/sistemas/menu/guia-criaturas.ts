import { ESTADISTICAS, type Especie } from '../../core/modelo';
import { DATOS_COMBATE_PRUEBA as datos } from '../../data/combate-prueba';
import { TIPOS } from '../../data/tipos';
import { rutaMiniatura } from '../../arte/miniaturas';
import type { Direccion } from './pantalla-caja';
import './guia-criaturas.css';

const columnas = 6, pagina = 24;
const todas = Object.values(datos.especies);
const orden = (e: Especie) => e.pok ?? (e.id.startsWith('inicial-') ? 0 : Infinity);
export const catalogo = [...todas].sort((a,b) => orden(a) - orden(b) || a.id.localeCompare(b.id));
const numero = (e: Especie) => e.pok ? 'N.º ' + String(e.pok).padStart(3, '0') : e.id.startsWith('cx') ? 'Dual' : 'Inicial';
const nombre = (e: Especie) => e.nombre + (e.formaAlterna ? e.id.endsWith('r') ? ' · Robot' : ' · Avión' : '');
const tipo = (id: string) => TIPOS.find(t => t.id === id)!;
function nodo(clase: string, texto = '') {
  const div = document.createElement('div');
  div.className = 'guia-' + clase;
  div.textContent = texto;
  return div;
}
function imagen(e: Especie) {
  const img = document.createElement('img');
  img.src = rutaMiniatura(e.id);
  img.alt = nombre(e);
  return img;
}

export class GuiaCriaturas {
  indice = 0;
  filtro = 0;
  enFiltro = false;
  readonly obtenidas: Especie[];
  readonly filtros: string[];
  constructor(private registro: ReadonlySet<string>) {
    this.obtenidas = catalogo.filter(e => registro.has(e.id));
    this.filtros = ['Todas', ...(this.obtenidas.length ? ['Obtenidas'] : []),
      ...TIPOS.filter(t => this.obtenidas.some(e => e.tipos.includes(t.id))).map(t => t.nombre)];
    this.indice = Math.max(0, catalogo.findIndex(e => registro.has(e.id)));
  }
  get lista() {
    const filtro = this.filtros[this.filtro];
    if (!this.filtro) return catalogo;
    return filtro === 'Obtenidas' ? this.obtenidas : this.obtenidas.filter(e => e.tipos.some(id => tipo(id).nombre === filtro));
  }
  get actual() {
    const e = this.lista[this.indice];
    return this.registro.has(e.id) ? e : undefined;
  }
  mover(dir: Direccion) {
    if (this.enFiltro) {
      if (dir === 's') this.enFiltro = false;
      if (dir === 'e' || dir === 'o') {
        this.filtro = (this.filtro + (dir === 'e' ? 1 : -1) + this.filtros.length) % this.filtros.length;
        this.indice = 0;
      }
      return;
    }
    const n = this.lista.length;
    if (dir === 'n' && this.indice % pagina < columnas) this.enFiltro = true;
    else if (dir === 'n') this.indice -= columnas;
    else if (dir === 's') this.indice = Math.min(n - 1, this.indice + columnas);
    else this.indice = (this.indice + n + (dir === 'e' ? 1 : -1)) % n;
  }
  dibujar() {
    const lista = this.lista, e = this.actual;
    const raiz = nodo('panel');
    const cab = nodo('cab');
    cab.append(nodo('titulo','Guía insular'), nodo('cuenta',this.obtenidas.length + ' / ' + catalogo.length + ' obtenidas'));
    const cuerpo = nodo('cuerpo'), ficha = nodo('ficha'), izq = nodo('indice');
    const inicio = Math.floor(this.indice / pagina) * pagina, cuadricula = nodo('rejilla');
    const filtro = nodo('filtro' + (this.enFiltro ? ' activa' : ''), '◀   ' + this.filtros[this.filtro] + '   ▶');
    for (const [i,forma] of lista.slice(inicio,inicio+pagina).entries()) {
      const celda = nodo('forma' + (!this.enFiltro && inicio+i === this.indice ? ' activa' : ''));
      if (this.registro.has(forma.id)) celda.append(imagen(forma));
      else celda.append(nodo('duda','?'));
      celda.append(nodo('numero', numero(forma)));
      cuadricula.append(celda);
    }
    izq.append(filtro,cuadricula,nodo('pagina', 'Página ' + (1 + inicio/pagina) + ' de ' + Math.ceil(lista.length/pagina) + '   ·   ' + lista.length + ' formas'));
    if (e) {
      ficha.style.setProperty('--acento', '#' + tipo(e.tipos[0]).color.toString(16).padStart(6,'0'));
      const retrato = nodo('retrato'), datosFicha = nodo('datos');
      retrato.append(imagen(e));
      datosFicha.append(nodo('numero',numero(e)),nodo('nombre',nombre(e)),
        nodo('tipos', e.tipos.map(t => tipo(t).nombre).join(' / ') + (e.altura ? '  ·  ' + e.altura.toLocaleString('es') + ' m' : '')));
      retrato.append(datosFicha);
      ficha.append(retrato);
      const etiquetas = ['Vida','Fuerza','Escudo','Magia','Res. mágica','Celeridad'];
      const stats = nodo('stats');
      for (const [i,id] of ESTADISTICAS.entries()) {
        const f = nodo('fila'), barra = nodo('barra'), valor = nodo('valor');
        valor.style.width = Math.min(100,e.base[id]/1.8) + '%';
        barra.append(valor);
        f.append(nodo('etiqueta',etiquetas[i]),barra,nodo('cantidad',String(e.base[id])));
        stats.append(f);
      }
      ficha.append(nodo('rotulo','Estadísticas base'),stats);
      const evoluciones = e.evoluciona?.map(ev => (this.registro.has(ev.a) ? nombre(datos.especies[ev.a]) : '???') + ' · Nv. ' + ev.nivel);
      ficha.append(nodo('rotulo','Evolución'),nodo('texto',evoluciones?.join(' / ') || 'Sin evolución posterior'));
      if (e.descripcion) ficha.append(nodo('descripcion',e.descripcion));
    } else ficha.append(nodo('duda','?'),nodo('nombre',numero(lista[this.indice])),nodo('texto','Consigue esta criatura para descubrir su ficha.'));
    cuerpo.append(izq,ficha);
    raiz.append(cab,cuerpo,nodo('pie', this.enFiltro ? '← →  Filtrar por tipo entre las obtenidas     ·     ↓  Ver lista' :
      '↑  Filtros desde la primera fila     ·     ← →  Recorrer' + (e ? '     ·     Confirmar para ver en 3D' : '')));
    return raiz;
  }
}
