// El encaje de las criaturas en los fondos pintados (src/sistemas/combate/encaje.ts): cada criatura
// pisa en la pantalla el punto pintado de su fondo, con el ancho pedido, en 16:9 y en 16:10.
import { describe, expect, it } from 'vitest';
import { ENCAJES, EVOLUCIONES, RADIO_LOSA, disponer, sitioEvolucion, sitiosDobles, type Sitio } from '../src/sistemas/combate/encaje';
import { TIPOS } from '../src/data/tipos';

const FOV = 30;

/** Proyecta un punto del suelo con la cámara de la disposición: dónde cae en la imagen (u, v). */
function enImagen(d: ReturnType<typeof disponer>, x: number, z: number, aspecto: number, imagen: number): [number, number] {
  const [cx, cy, cz] = d.camara;
  const [mx, my, mz] = d.mira;
  const f = [mx - cx, my - cy, mz - cz];
  const lf = Math.hypot(f[0]!, f[1]!, f[2]!);
  const fw = f.map((c) => c / lf);
  // Derecha = forward × arriba (sin balanceo); arriba = derecha × forward.
  const r = [-fw[2]!, 0, fw[0]!];
  const lr = Math.hypot(r[0]!, r[2]!);
  const rn = [r[0]! / lr, 0, r[2]! / lr];
  const up = [rn[1]! * fw[2]! - rn[2]! * fw[1]!, rn[2]! * fw[0]! - rn[0]! * fw[2]!, rn[0]! * fw[1]! - rn[1]! * fw[0]!];
  const p = [x - cx, -cy, z - cz];
  const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
  const t = Math.tan((FOV / 2) * (Math.PI / 180));
  const prof = dot(p, fw);
  const nx = dot(p, rn) / (prof * t * aspecto);
  const ny = dot(p, up) / (prof * t);
  const sx = (nx + 1) / 2;
  const sy = (1 - ny) / 2;
  return aspecto > imagen ? [sx, 0.5 + (sy - 0.5) * (imagen / aspecto)] : [0.5 + (sx - 0.5) * (aspecto / imagen), sy];
}

describe('encaje de las criaturas en los fondos', () => {
  for (const aspecto of [16 / 9, 16 / 10]) {
    it(`cada criatura pisa su punto pintado, con su ancho (pantalla ${aspecto.toFixed(2)})`, () => {
      for (const [nombre, e] of Object.entries(ENCAJES)) {
        for (const lista of [e.uno, e.dos ?? sitiosDobles(e.uno)] as readonly (readonly Sitio[])[]) {
          const d = disponer(lista, e.horizonte, aspecto, 1376 / 768, FOV);
          expect(d.sitios[0]!.escala, nombre).toBeCloseTo(1, 6);
          lista.forEach((st, i) => {
            const { x, z, escala } = d.sitios[i]!;
            const [u, v] = enImagen(d, x, z, aspecto, 1376 / 768);
            expect(u, `${nombre} ${i} u`).toBeCloseTo(st.u, 3);
            expect(v, `${nombre} ${i} v`).toBeCloseTo(st.v, 3);
            const [u1] = enImagen(d, x - RADIO_LOSA * escala, z, aspecto, 1376 / 768);
            const [u2] = enImagen(d, x + RADIO_LOSA * escala, z, aspecto, 1376 / 768);
            expect(u2 - u1, `${nombre} ${i} ancho`).toBeCloseTo(st.ancho, 3);
            // Ninguna criatura gigante ni diminuta: si sale, el fondo no vale tal cual.
            expect(escala, `${nombre} ${i} escala`).toBeGreaterThan(0.5);
            expect(escala, `${nombre} ${i} escala`).toBeLessThan(4);
          });
        }
      }
    });
  }

  it('en ventanas de portátil y reducidas, nadie se sale de la pantalla ni queda bajo el cuadro de texto o una ficha', () => {
    // La interfaz grande mide píxeles fijos (estilo.css): el cuadro de texto, 880 de ancho centrado y unos
    // 150 de alto desde abajo (120 + bottom 28), también con los ataques abiertos (medido en el juego
    // el 2026-12-04: antes medía 188 y el menú tapaba las patas, probador); tus fichas, 270 de ancho a 32 de la derecha, la tuya a
    // 196 de abajo y la del amigo a 322, de unos 105 de alto. En 1280 × 720 (un portátil 1080p al
    // 150 %) todo ocupa más: ahí tapaba la plataforma de Las Palmas (probador, 2026-11-29).
    const MEDIO_ANCHO = 0.05; // media criatura, en fracción de pantalla
    for (const [ancho, alto] of [[1280, 800], [1280, 720], [1152, 648], [1024, 640], [960, 540], [860, 520]] as const) {
      const aspecto = ancho / alto;
      const imagen = 1376 / 768;
      const enPantalla = (st: Sitio): [number, number] =>
        aspecto > imagen ? [st.u, 0.5 + (st.v - 0.5) / (imagen / aspecto)] : [0.5 + (st.u - 0.5) / (aspecto / imagen), st.v];
      const compacta = ancho < 1280 || alto < 720;
      const anchoCaja = compacta ? 880 * 0.82 : 880;
      const caja = { izq: (ancho - anchoCaja) / 2 / ancho, der: (ancho + anchoCaja) / 2 / ancho, arriba: (alto - (compacta ? 106 : 150)) / alto };
      const ficha = (abajo: number) => ({ izq: (ancho - 302) / ancho, arriba: (alto - abajo - 105) / alto, abajo: (alto - abajo) / alto });
      // En compacto, la ficha con estadísticas mide 92 px y la caja de ataques ocupa hasta 106 px desde abajo.
      // La aliada pasa arriba, a la misma distancia del borde derecho.
      const tuya = compacta ? { izq: 1 - 0.235, arriba: 0.78 - 92 / alto } : ficha(196);
      const amigo = ficha(322);
      for (const [nombre, e] of Object.entries(ENCAJES)) {
        const dos = e.dos ?? sitiosDobles(e.uno);
        const todos: [Sitio, string][] = [...e.uno.map((st, i): [Sitio, string] => [st, `uno ${i}`]), ...dos.map((st, i): [Sitio, string] => [st, `dos ${i}`])];
        for (const [st, cual] of todos) {
          const [x, y] = enPantalla(st);
          const donde = `${nombre} ${cual} en ${ancho}×${alto} (${x.toFixed(2)}, ${y.toFixed(2)})`;
          expect(x, `${donde}: se sale`).toBeGreaterThan(0.07);
          expect(x, `${donde}: se sale`).toBeLessThan(0.93);
          // Los pies, por encima del cuadro de texto si la criatura cae a su altura.
          if (x + MEDIO_ANCHO > caja.izq && x - MEDIO_ANCHO < caja.der) expect(y, `${donde}: bajo el cuadro de texto`).toBeLessThan(caja.arriba - 0.02);
        }
        // La rival del 1 contra 1, entera por encima de tu ficha si llega a su altura.
        const [rx, ry] = enPantalla(e.uno[1]);
        if (rx + MEDIO_ANCHO > tuya.izq) expect(ry, `${nombre} rival junto a tu ficha en ${ancho}×${alto}`).toBeLessThan(tuya.arriba);
        // En el dos contra dos, las rivales a la izquierda de tus dos fichas (la del amigo va más arriba).
        for (const st of dos.slice(2)) {
          const [x, y] = enPantalla(st);
          if (compacta || y > amigo.arriba - 0.25) expect(x + MEDIO_ANCHO, `${nombre} rival del dos contra dos en ${ancho}×${alto}`).toBeLessThan(tuya.izq);
        }
      }
    }
  });

  it('cada tipo tiene su fondo de evolución, con la plataforma por debajo del horizonte', async () => {
    const { existsSync } = (await import('node:fs' as string)) as { existsSync(ruta: string): boolean };
    for (const { id } of TIPOS) {
      const e = EVOLUCIONES[id];
      expect(e, id).toBeDefined();
      expect(existsSync(`src/assets/fondos/evolucion-${id}.webp`), id).toBe(true);
      expect(e!.plataforma.v, id).toBeGreaterThan(e!.horizonte + 0.03);
      const sitio = sitioEvolucion(id)!.sitio;
      // La criatura y el Sello caben en la plataforma.
      expect(sitio.ancho, id).toBeLessThanOrEqual(e!.plataforma.ancho);
      const d = disponer([sitio], e!.horizonte, 16 / 10, 1376 / 768, FOV);
      expect(d.sitios[0]!.escala, id).toBeCloseTo(1, 6);
    }
  });

  it('todos los sitios pisan por debajo del horizonte y dentro de la imagen', () => {
    for (const [nombre, e] of Object.entries(ENCAJES)) {
      for (const st of [...e.uno, ...(e.dos ?? sitiosDobles(e.uno))]) {
        expect(st.v, nombre).toBeGreaterThan(e.horizonte + 0.03);
        expect(st.u, nombre).toBeGreaterThan(0.05);
        expect(st.u, nombre).toBeLessThan(0.95);
      }
    }
  });
});
