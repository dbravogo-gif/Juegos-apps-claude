import { enjambre, jejen } from './enjambre-taller';
import { chispa } from './chispa-taller';
import { OLAS } from './ola';
// ?laboratorio monta solo el render y esta escena. No crea una partida ni inicia la red.
import { CircleGeometry, Mesh, MeshBasicNodeMaterial, SRGBColorSpace, TextureLoader, Vector3, type Group, type Texture } from 'three/webgpu';
import { figuraCriatura } from '../../arte/criaturas3d';
import { Esqueleto } from '../../arte/huesos';
import { postura } from './postura';
import { sueloY } from '../../arte/material';
import { presentacion } from '../../core/presentacion';
import { DATOS_COMBATE_PRUEBA as datos, MODELO_DE } from '../../data/combate-prueba';
import { PRESENTACION_ATAQUES } from '../../data/presentacion-ataques';
import { TIPOS } from '../../data/tipos';
import type { Ctx, Subsistema } from '../../motor/motor';
import { ENCAJES, disponer } from './encaje';
import { EfectosAtaque } from './efectos-ataque';
import type { Desenlace } from './secuencia';
import { FAMILIAS, familiaDe, pendienteDeRevision } from './familias';
import { ESTILOS, SenalEstado, type Senal } from './tiniebla';
import { Toma } from './toma';
import './laboratorio.css';

// Los dos ejemplos sin ataque propio toman solo el gesto de Tiniebla. No se crean movimientos.
const ESTADOS: Record<string, Senal> = {
  tiniebla: 'ceguera', tizne: 'quemado', calambre: 'paralizado', chinchar: 'colera', toxina: 'intoxicado',
  ahogamiento: 'ahogamiento', veneno: 'envenenado', sopor: 'dormido',
};
const INSECTOS = { enjambre, jejen };
const grupos = [...Object.values(FAMILIAS), Object.keys(INSECTOS)];
const ATAQUES = ['topetazo', ...OLAS, ...Object.keys(ESTADOS), ...grupos.flat()];
const INICIOS = ['topetazo', 'marejada', 'tiniebla', ...grupos.map((lista) => lista[0])];
const ejemplo = (id: string) => datos.movimientos[id] ?? datos.movimientos.tiniebla;
const MODELOS = ['c054-2', 'c025-2', 'c017-2'];
// Solo se descargan en la prueba explícita. Los GLB de las partidas no cambian.
const CON_HUESOS = ['inicial-infernal-3', 'inicial-planta-3', 'inicial-roca-3', 'c034-2'];
const ENSAYOS: Record<string, string> = {
  'inicial-planta-3': 'esqueletos/inicial-planta-3.glb',
  'inicial-roca-3': 'esqueletos/inicial-roca-3.glb',
  'c034-2': 'esqueletos/034-2.glb',
};
const RESULTADOS: Desenlace[] = ['acierto', 'fallo', 'inmune'];

export class Laboratorio implements Subsistema {
  static readonly id = 'laboratorio';
  static readonly deps = ['render'];

  private capa = document.createElement('section');
  private figuras: Group[] = [];
  private sombra = new MeshBasicNodeMaterial({ color: 0x372030, transparent: true, opacity: 0.22, depthWrite: false });
  private circulo = new CircleGeometry(1, 48);
  private sombras = [new Mesh(this.circulo, this.sombra), new Mesh(this.circulo, this.sombra)];
  private ctx!: Ctx;
  private fondos!: Record<string, Texture>;
  private escenario = 'combate-exterior';
  private sitios = [new Vector3(), new Vector3()];
  private escalas = [1, 1];
  private efectos = new EfectosAtaque();
  private toma!: Toma;
  private senal = new SenalEstado();
  private indice = Math.max(0, ATAQUES.indexOf(new URLSearchParams(location.search).get('laboratorio') ?? ''));
  private ensayar = new URLSearchParams(location.search).has('esqueletos');
  private modelos = this.ensayar ? CON_HUESOS : MODELOS;
  private modelo = this.ensayar ? 0 : 1;
  private moverHuesos = true;
  private huesos: (Esqueleto | null)[] = [];
  private desenlace = 0;
  private velocidad = 1;
  private tiempo = 0;
  private pausa = false;

  async init(ctx: Ctx): Promise<void> {
    this.efectos.acabado.ensayos.set('chispa', chispa);
    for (const [id, dibujo] of Object.entries(INSECTOS)) this.efectos.acabado.ensayos.set(id, dibujo);
    sueloY.value = 0;
    this.ctx = ctx;
    const cargar = new TextureLoader();
    const [playa, pinar] = await Promise.all([
      cargar.loadAsync(new URL('../../assets/fondos/combate-exterior.webp', import.meta.url).href),
      cargar.loadAsync(new URL('../../assets/fondos/gc-pinar.webp', import.meta.url).href),
    ]);
    this.fondos = { 'combate-exterior': playa, 'gc-pinar': pinar };
    for (const fondo of Object.values(this.fondos)) fondo.colorSpace = SRGBColorSpace;
    ctx.escena.fog = null;
    this.figuras = await Promise.all(this.modelos.map((id) => figuraCriatura(ENSAYOS[id] ?? MODELO_DE[id], 'color', 1.16)));
    if (this.ensayar) this.huesos = this.figuras.map((figura) => Esqueleto.de(figura));
    for (const sombra of this.sombras) sombra.rotation.x = -Math.PI / 2;
    ctx.escena.add(...this.figuras, ...this.sombras, this.efectos.malla, this.efectos.ola.grupo, this.efectos.acabado.malla, this.senal.malla);
    this.capa.className = 'laboratorio-ataques';
    this.capa.innerHTML = `
      <header><span>Laboratorio de combate</span><strong></strong><small></small></header>
      <nav aria-label="Controles del laboratorio">
        <button data-tecla="ArrowLeft" aria-label="Ataque anterior">←</button>
        <button data-tecla="ArrowRight" aria-label="Ataque siguiente">→</button>
        <button data-tecla="Digit1">1 · Contacto</button><button data-tecla="Digit2">2 · Ola</button>
        <button data-tecla="Digit3">3 · Estado</button><button data-tecla="KeyG">G · Grupo +</button><button data-tecla="KeyH">H · Grupo −</button><button data-tecla="KeyC">C · Criatura</button>
        ${this.ensayar ? '<button data-tecla="KeyB">B · Huesos</button>' : ''}
        <button data-tecla="KeyF"></button><button data-tecla="KeyV"></button>
        <button data-tecla="Space"></button>
        <button data-tecla="Comma" aria-label="Fotograma anterior (coma)" title="Fotograma anterior (coma)">−1 fot.</button>
        <button data-tecla="Period" aria-label="Fotograma siguiente (punto)" title="Fotograma siguiente (punto)">+1 fot.</button><button data-tecla="KeyR">R · Repetir</button>
      </nav>`;
    this.capa.querySelectorAll('button').forEach((boton) => {
      boton.onclick = () => this.accion(boton.dataset.tecla!);
    });
    document.body.append(this.capa);
    this.redimensionar(innerWidth, innerHeight, ctx);
    window.addEventListener('keydown', this.tecla);
  }

  private tecla = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.code === 'Space') e.preventDefault();
    this.accion(e.code);
  };

  private accion(tecla: string): void {
    if (tecla === 'Comma' || tecla === 'Period') {
      this.pausa = true;
      this.tiempo = Math.max(0, Math.min(this.toma.reloj.total + 0.35, this.tiempo + (tecla === 'Comma' ? -1 : 1) / 30));
      this.efectos.limpiar();
      this.etiquetas();
      return;
    }
    if (tecla === 'Space') {
      this.pausa = !this.pausa;
      this.etiquetas();
      return;
    }
    if (tecla === 'KeyB' && this.ensayar) {
      this.moverHuesos = !this.moverHuesos;
      if (!this.moverHuesos) for (const h of this.huesos) h?.restaurar();
      this.etiquetas();
      this.actualizar(0);
      return;
    }
    if (tecla === 'KeyC') {
      this.modelo = (this.modelo + 1) % this.modelos.length;
      // El pelaje claro de Camwee se pierde contra el jable. Usamos el pinar cuando sale.
      this.escenario = this.ensayar || this.modelo === 1 ? 'combate-exterior' : 'gc-pinar';
      this.pausa = false;
      this.redimensionar(innerWidth, innerHeight, this.ctx);
      return;
    }
    else if (tecla === 'KeyF') this.desenlace = (this.desenlace + 1) % RESULTADOS.length;
    else if (tecla === 'KeyV') this.velocidad = this.velocidad === 1 ? 2 : this.velocidad === 2 ? 0.25 : 1;
    else if (tecla === 'ArrowRight' || tecla === 'ArrowLeft') this.indice = (this.indice + ATAQUES.length + (tecla === 'ArrowRight' ? 1 : -1)) % ATAQUES.length;
    else if (/^Digit[1-9]$/.test(tecla)) this.indice = ATAQUES.indexOf(INICIOS[Number(tecla.slice(-1)) - 1]);
    else if (tecla === 'KeyG' || tecla === 'KeyH') {
      const grupo = INICIOS.filter((inicio) => ATAQUES.indexOf(inicio) <= this.indice).length - 1;
      const siguiente = (grupo + (tecla === 'KeyG' ? 1 : -1) + INICIOS.length) % INICIOS.length;
      this.indice = ATAQUES.indexOf(INICIOS[siguiente]);
    }
    else if (tecla !== 'KeyR' && tecla !== 'Escape') return;
    this.pausa = tecla === 'Escape';
    this.reiniciar();
  }

  private etiquetas(): void {
    const id = ATAQUES[this.indice];
    const mov = ejemplo(id);
    this.capa.querySelector('strong')!.textContent = id === 'ahogamiento' ? 'Ahogamiento · prueba visual' : id === 'veneno' ? 'Veneno' : mov.nombre;
    const familia = ESTADOS[id] === 'colera' ? 'cólera' : ESTADOS[id] ?? familiaDe(id) ?? (id in INSECTOS ? 'enjambre' : OLAS.includes(id) ? 'ola' : 'contacto');
    const grupo = INICIOS.filter((inicio) => ATAQUES.indexOf(inicio) <= this.indice).length;
    const pose = this.huesos[this.modelo] ? (this.moverHuesos ? ' · con esqueleto' : ' · pose fija') : '';
    this.capa.querySelector('small')!.textContent = `${datos.especies[this.modelos[this.modelo]].nombre}${pose} ${this.efectos.acabado.ensayos.has(id) ? '· Solo taller ' : pendienteDeRevision(id) ? '· Pendiente de revisión ' : ''}· grupo ${grupo} · ${familia} · ${this.indice + 1} de ${ATAQUES.length}`;
    const etiqueta = (tecla: string, texto: string) => {
      this.capa.querySelector(`[data-tecla="${tecla}"]`)!.textContent = texto;
    };
    etiqueta('KeyV', `V · ×${this.velocidad.toLocaleString('es-ES')}`);
    etiqueta('KeyF', 'F · ' + ['Acierto', 'Fallo', 'Inmune'][this.desenlace]);
    etiqueta('Space', this.pausa ? 'Espacio · Seguir' : 'Espacio · Pausa');
    this.capa.querySelectorAll('button').forEach((b) => {
      const huesos = b.dataset.tecla === 'KeyB';
      if (huesos) b.setAttribute('aria-pressed', String(this.moverHuesos));
      b.classList.toggle('activo', huesos ? this.moverHuesos : b.dataset.tecla === (grupo > 3 ? 'KeyG' : 'Digit' + grupo));
    });
  }

  redimensionar(ancho: number, alto: number, ctx: Ctx): void {
    const e = ENCAJES[this.escenario];
    const fondo = this.fondos[this.escenario];
    ctx.escena.background = fondo;
    const img = fondo.image as HTMLImageElement;
    const aspecto = ancho / alto;
    const imagen = img.width / img.height;
    const r = fondo.repeat.set(Math.min(1, aspecto / imagen), Math.min(1, imagen / aspecto));
    fondo.offset.set((1 - r.x) / 2, (1 - r.y) / 2);
    const d = disponer(e.uno, e.horizonte, aspecto, imagen, ctx.camara.fov);
    ctx.camara.position.set(...d.camara);
    ctx.camara.lookAt(...d.mira);
    this.sitios = d.sitios.map((s) => new Vector3(s.x, 0, s.z));
    this.escalas = d.sitios.map((s) => s.escala);
    this.reiniciar();
  }

  private reiniciar(): void {
    this.efectos.limpiar();
    this.tiempo = 0;
    const id = ATAQUES[this.indice];
    const mov = ejemplo(id);
    const p = presentacion(mov, PRESENTACION_ATAQUES);
    const color = datos.movimientos[id] ? TIPOS.find((t) => t.id === mov.tipo)?.color ?? 0xffffff : ESTILOS[ESTADOS[id]].tintas[2].getHex();
    this.toma = new Toma(p, RESULTADOS[this.desenlace], color, this.velocidad, id, id in INSECTOS);
    const [a, b] = this.sitios.map((s, i) => s.clone().setY(0.62 * this.escalas[i]));
    this.senal.colocar(b);
    this.toma.colocar(a, p.sobre === 'propio' ? a : p.sobre === 'campo' ? b.lerp(a, 0.5) : b);
    this.etiquetas();
    this.actualizar(0);
  }

  actualizar(dt: number): void {
    const paso = this.pausa ? 0 : dt * this.velocidad;
    this.tiempo += paso;
    if (this.tiempo >= this.toma.reloj.total + 0.92) return this.reiniciar();
    const t = Math.max(0, this.tiempo - 0.35);
    const fase = this.toma.posar(t, this.efectos);
    const estado = ESTADOS[ATAQUES[this.indice]];
    if (estado && this.toma.resultado === 'acierto') this.senal.animar(estado, fase);
    else this.senal.malla.visible = false;
    const dano = ejemplo(ATAQUES[this.indice]).categoria !== 'estado' && this.toma.resultado === 'acierto';
    this.figuras.forEach((f, i) => {
      const lado = (i - this.modelo + this.modelos.length) % this.modelos.length;
      f.visible = lado < 2;
      if (!f.visible) return;
      const huesos = this.huesos[i];
      if (huesos && this.moverHuesos) postura(huesos, ATAQUES[this.indice], fase, lado === 0, dano, this.tiempo);
      const k = this.escalas[lado];
      const y = 1 + (lado === 0 ? fase.estira : dano ? -fase.retroceso * 0.38 : 0);
      f.position.copy(this.sitios[lado]);
      if (lado === 0) f.position.add(this.toma.avance);
      else if (dano) f.position.add(this.toma.rechazo);
      f.rotation.y = lado ? -0.75 : 2.4;
      f.scale.set(k / Math.sqrt(y), k * y, k / Math.sqrt(y));
      this.sombras[lado].position.copy(f.position).setY(0.01);
      this.sombras[lado].scale.set(k * 0.66, k * 0.55, 1);
    });
    this.efectos.pintar(paso);
  }

  dispose(): void {
    window.removeEventListener('keydown', this.tecla);
    this.capa.remove();
    this.efectos.dispose();
    this.senal.dispose();
    this.circulo.dispose();
    this.sombra.dispose();
    for (const fondo of Object.values(this.fondos)) fondo.dispose();
    for (const f of [...this.figuras, ...this.sombras]) f.removeFromParent();
  }
}
