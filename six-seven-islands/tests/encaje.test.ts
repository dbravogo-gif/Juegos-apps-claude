// El encaje de las criaturas en los fondos pintados (src/sistemas/combate/encaje.ts): cada criatura
// pisa en la pantalla el punto pintado de su fondo, con el ancho pedido, en 16:9 y en 16:10.
import { describe, expect, it } from 'vitest';
import { DERECHA_LIBRE_DOBLES, ENCAJES, EVOLUCIONES, RADIO_LOSA, disponer, sitioEvolucion, sitiosDobles, type Sitio } from '../src/sistemas/combate/encaje';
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

  it('el cuadro de texto no tapa los pies de nadie, ni las fichas a las rivales del dos contra dos', () => {
    // El cuadro de texto: 880 px centrados y su borde de arriba al 81 % en un portátil de 1280 × 800
    // (estilo.css, .combate-caja). En Guayadeque tapaba tu criatura (2026-11-29).
    for (const aspecto of [16 / 9, 16 / 10]) {
      const rx = Math.min(1, aspecto / (1376 / 768));
      for (const [nombre, e] of Object.entries(ENCAJES)) {
        for (const st of [...e.uno, ...(e.dos ?? sitiosDobles(e.uno))]) {
          const x = 0.5 + (st.u - 0.5) / rx;
          if (x > 0.15 && x < 0.85) expect(st.v, `${nombre} (${st.u}, ${st.v})`).toBeLessThanOrEqual(0.8);
        }
        // Tu ficha del 1 contra 1, abajo a la derecha (desde el 66 % de alto): la rival, por encima.
        const rival = e.uno[1];
        if (0.5 + (rival.u - 0.5) / rx > 0.68) expect(rival.v, `${nombre} rival junto a tu ficha`).toBeLessThanOrEqual(0.63);
        const dos = e.dos ?? sitiosDobles(e.uno);
        for (const st of dos.slice(2)) expect(st.u, `${nombre} rival del dos contra dos`).toBeLessThanOrEqual(DERECHA_LIBRE_DOBLES);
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
