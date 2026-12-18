import { Color, type Vector3 } from 'three/webgpu';
import type { gestoEn } from './secuencia';
import type { Trazos } from './trazos';

const paleta = (...tonos: number[]) => tonos.map((tono) => new Color(tono));
const miel = paleta(0x441829, 0xab3e24, 0xff9124, 0xffdf6c, 0xfffae4);
const noche = paleta(0x130b2e, 0x401064, 0x984ced, 0xfa8dff, 0xffebff);
const toxina = paleta(0x290d47, 0x780c90, 0xce49e9, 0xb4ff54, 0xf4ffda);
const marea = paleta(0x0b2056, 0x1064bd, 0x14dae3, 0x9bfffc, 0xf4ffff);
const quitina = paleta(0x172b32, 0x335824, 0x9cd120, 0xffed66, 0xffffcc);
const marfil = new Color(0xfff8de);
const reflejo = new Color(0xffffff);
const limitar = (t: number) => Math.min(1, Math.max(0, t));

// Las dos mitades comparten la misma curva para la encía y la raíz de los dientes.
// La cámara ve los colmillos de cerca y las comisuras se alejan al rodear el cuerpo.
export function mandibula(m: Trazos, id: string, c: Vector3, f: ReturnType<typeof gestoEn>, k: number, sentido: number) {
  const pinza = id === 'tenaza-de-quitina' || id === 'mandibula-de-escarabajo';
  const [borde, oscuro, tono, luz, brillo] = pinza ? quitina : id === 'colmillo-venenoso' ? toxina
    : id === 'colmillo-sombrio' ? noche : id === 'mordida-montanera' ? marea : miel;
  const t = limitar((f.salida - 0.21) / 0.79);
  if (!t || f.reaccion >= 1) return;
  const aparece = limitar(t * 3);
  const cierra = limitar((t - 0.51) / 0.49) ** 2.5;
  const abre = 1 - cierra + 0.55 * f.reaccion ** 2;
  const op = aparece * (1 - f.reaccion ** 1.7);
  const angulo = sentido * (0.25 - cierra * 0.14 - 0.11 * f.reaccion) + (pinza ? Math.PI / 2 : 0);
  const cos = Math.cos(angulo), sen = Math.sin(angulo);
  const escala = k * (0.55 + 0.45 * aparece + 0.12 * f.reaccion);
  const punto = (u: number, v: number, z: number, color: Color, alfa = 1) =>
    m.punto(c.x + escala * (u * cos - v * sen), c.y + escala * (u * sen + v * cos), c.z + k * z, color, alfa * op);
  const ancho = pinza ? 0.72 : 0.79;
  const curva = (u: number) => Math.sqrt(Math.max(0, 1 - (u / ancho) ** 2));
  const alto = (u: number) => (pinza ? 0.19 : 0.18) + curva(u) * (0.092 + abre * 0.55) - (pinza ? 0.14 * u : 0);
  const fondo = (u: number) => 0.35 + curva(u) * 0.46;
  for (const lado of [-1, 1]) {
    // Barrido exterior: queda rezagado al cerrar y se disuelve tras el chasquido.
    for (let j = 0; j <= 34; j++) {
      const a = j * Math.PI / 34;
      const u = -Math.cos(a) * ancho;
      const h = Math.sin(a);
      const v = alto(u), z = fondo(u);
      const d = h * (pinza ? 0.23 : 0.14);
      punto(u, lado * (v - d * 0.52), z, borde);
      punto(u, lado * (v - d * 0.22), z + 0.04, oscuro);
      punto(u, lado * (v + d * 0.21), z + 0.06, tono);
      punto(u, lado * (v + d * 0.49), z + 0.04, brillo);
      punto(u, lado * (v + d * 0.67), z, luz);
      punto(u, lado * (v + d * 0.86), z - 0.04, oscuro, 0.9);
      punto(u, lado * (v + d * (2.1 + cierra * 1.7)), z - 0.12, tono, 0);
      if (j) m.unir(7);
    }

    // Los caninos largos se cruzan por los lados de los de la otra mitad.
    const n = pinza ? 4 : lado > 0 ? 8 : 7;
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * (pinza ? 0.29 : 0.174);
      const canino = i === 1 || i === n - 2;
      const largo = pinza ? 0.14 + 0.085 * i : canino ? (lado > 0 ? 0.47 : 0.39) : 0.19 + 0.06 * curva(u);
      const r = (pinza ? 0.14 : canino ? 0.119 : 0.089);
      for (let j = 0; j <= 6; j++) {
        const a = j / 6;
        const x = u - (pinza ? -0.15 : 0.28 * u) * a ** 2;
        const v = alto(u) + 0.018 - largo * a;
        const w = r * (1 - a ** 1.55);
        const z = fondo(u) + 0.045 + 0.14 * a * (1 - a);
        punto(x - w, lado * v, z, borde);
        punto(x - w * 0.78, lado * v, z + w * 0.4, pinza ? tono : marfil);
        punto(x - w * 0.28, lado * v, z + w * 0.7, reflejo);
        punto(x + w * 0.38, lado * v, z + w * 0.52, brillo);
        punto(x + w * 0.79, lado * v, z + w * 0.25, tono);
        punto(x + w, lado * v, z, borde);
        if (j) m.unir(6);
      }
    }
    // Brillo que recorre el filo, asimétrico para que no parezca una rueda.
    const u = lado * (t - 0.5) * 1.05;
    const v = lado * (alto(u) + 0.08);
    for (const eje of [0, Math.PI / 2]) {
      const x = Math.cos(eje), y = Math.sin(eje);
      for (let j = -1; j <= 1; j++) {
        const d = j * (0.09 + 0.12 * Math.sin(t * Math.PI));
        const w = j ? 0 : 0.028;
        punto(u + x * d + w * y, v + y * d - w * x, 0.98, reflejo);
        punto(u + x * d - w * y, v + y * d + w * x, 0.98, reflejo);
        if (j > -1) m.unir();
      }
    }
  }
  if (!f.golpe) return;
  // Astillas que salen por los costados del cierre.
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, x = Math.cos(a), y = Math.sin(a);
    const d = 0.45 + f.reaccion * (0.5 + (i % 7) * 0.073);
    const r = (i % 3 ? 0.12 : 0.31) * (1 - f.reaccion);
    for (let j = -1; j <= 1; j++) {
      const w = j ? 0 : r * 0.18;
      const u = (d + j * r) * x * 1.4, v = (d + j * r) * y * 0.87;
      punto(u + w * y, v - w * x, 0.98, j ? tono : brillo);
      punto(u - w * y, v + w * x, 0.98, j ? tono : luz);
      if (j > -1) m.unir();
    }
  }
}
