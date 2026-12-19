import { deserializar, serializar, type Guardado } from '../../core/guardado';

type Almacen = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const FALLO = 'No se pudo guardar. Antes de salir, usa Opciones → Exportar partida.';
const CONFLICTO = 'Otra pestaña cambió la partida. Exporta tus avances antes de recargar.';

/** La clave principal sigue siendo compatible con las versiones anteriores. */
export class ArchivoPartida {
  private leido: string | null | undefined;
  private inicioDeSesion = true;
  aviso = '';

  constructor(private clave: string, private almacen: () => Almacen = () => localStorage) {}

  leer(): Guardado | null {
    try {
      this.leido = this.almacen().getItem(this.clave);
      const g = deserializar(this.leido);
      if (!g && this.leido !== null) this.aviso = 'Partida ilegible. Se conserva el original. Busca una copia en la portada.';
      return g;
    } catch {
      this.aviso = 'No se puede leer el almacenamiento. Los avances podrían perderse.';
      return null;
    }
  }

  get ilegible(): boolean {
    return this.leido != null && !deserializar(this.leido);
  }

  copia(): Guardado | null {
    try {
      const a = this.almacen();
      // La copia previa a importar o empezar de cero tiene preferencia sobre la de sesión.
      return deserializar(a.getItem(this.clave + ':anterior')) ?? deserializar(a.getItem(this.clave + ':sesion'));
    } catch {
      return null;
    }
  }

  guardar(g: Guardado): boolean {
    return this.escribir(g, false);
  }

  /** Solo tras confirmar. Desde el menú se incluye el progreso aún sin guardar. */
  sustituir(g: Guardado | null, actual?: Guardado): boolean {
    return this.escribir(g, true, actual);
  }

  private escribir(g: Guardado | null, sustituir: boolean, actual?: Guardado): boolean {
    try {
      const a = this.almacen();
      const previo = a.getItem(this.clave);
      if (this.leido === undefined || previo !== this.leido) {
        this.aviso = this.leido === undefined ? FALLO : CONFLICTO;
        return false;
      }
      const nuevo = g && serializar(g);
      if (nuevo !== null && !deserializar(nuevo)) throw new Error('Partida incompleta');
      if (sustituir) {
        const valido = deserializar(previo);
        if (previo !== null && !valido) a.setItem(this.clave + ':ilegible', previo);
        const respaldo = actual ? serializar(actual) : valido && previo;
        this.reemplazar(a, nuevo, respaldo);
      } else if (nuevo !== null && nuevo !== previo) {
        if (this.inicioDeSesion && this.ilegible) return false;
        a.setItem(this.clave, nuevo);
        // No arriesgar la partida principal si solo hay espacio para una.
        if (this.inicioDeSesion && previo) {
          try {
            if (!a.getItem(this.clave + ':anterior')) a.setItem(this.clave + ':sesion', previo);
          } catch { /* La principal ya está guardada. */ }
        }
      }
      if (sustituir || previo !== nuevo) this.inicioDeSesion = false;
      this.leido = nuevo;
      this.aviso = '';
      return true;
    } catch {
      this.aviso = FALLO;
      return false;
    }
  }

  private reemplazar(a: Almacen, nuevo: string | null, respaldo: string | null): void {
    const claveCopia = this.clave + ':anterior';
    const anterior = a.getItem(claveCopia);
    if (respaldo) {
      if (!deserializar(respaldo)) throw new Error('Copia incompleta');
      a.setItem(claveCopia, respaldo);
    }
    try {
      if (nuevo === null) a.removeItem(this.clave);
      else a.setItem(this.clave, nuevo);
    } catch (error) {
      // Si el código importado no cabe, mantener también la copia recuperable.
      if (respaldo) {
        if (anterior === null) a.removeItem(claveCopia);
        else a.setItem(claveCopia, anterior);
      }
      throw error;
    }
  }
}
