import { blanco, brillo, halo, limita, paleta, tau, type Dibujo } from './pincel';

const [mar, agua, espuma, verde, lima, luz] = paleta(
  0x0966b5, 0x13d7fc, 0xbaffff, 0x0d997a, 0x6fff9b, 0xfaff9c,
);

// En Respiro dos corrientes suben por la espalda y vuelven al pecho.
// Remanso nace bajo los pies y se recoge en gotas desde el borde del agua.
function recuperar(charco: boolean): Dibujo {
  return (m, p, _, dir, f) => {
    const t = f.salida, v = f.reaccion;
    const k = Math.max(0.65, Math.min(1.48, p.y / 0.62));
    const op = limita(t * 5) * (1 - v ** 2);
    const reloj = t + v * 0.55;
    const r = k * (0.25 + 0.7 * limita(t * 2.4)) * (1 - v * 0.26);
    const borde = charco ? mar : verde, centro = charco ? agua : lima, tono = charco ? espuma : luz;
    halo(m, p.x, 0.032, p.z, r * 1.33, r * 1.33, tono, borde, op * 0.83, true);
    for (let i = 0; i < 3; i++) {
      const paso = (reloj * 1.5 + i / 3) % 1;
      const radio = r * (0.29 + paso * 0.81);
      m.aro(p.x, 0.05, p.z, radio, k * 0.045, tono, op * Math.sin(Math.PI * paso), true);
    }
    for (let i = 0; i < (charco ? 1 : 2); i++) {
      for (let j = 0; j <= 68; j++) {
        const u = j / 68, a = tau * u * (charco ? 1 : 0.91) + i * Math.PI + reloj * 4;
        const h = charco ? 0.13 + 0.077 * Math.sin(7 * a + reloj * 8) + 0.038 * Math.cos(13 * a)
          : u * (0.43 + 1.26 * f.viaje) + v * 0.52;
        const d = r * (charco ? 0.91 : 1 - u ** 3 * 0.61);
        const x = p.x + Math.cos(a) * d, y = 0.045 + h * k, z = p.z + Math.sin(a) * d;
        const w = charco ? h * k : Math.sin(Math.PI * u) * 0.24 * k;
        m.punto(x, y - w, z, borde, charco ? op * 0.6 : 0);
        m.punto(x, y - w * 0.35, z, centro, op * 0.63);
        m.punto(x, y, z, tono, op);
        m.punto(x, y + w * 0.27, z, centro, 0);
        if (j) m.unir(4);
      }
    }
    for (let i = 0; i < 17; i++) {
      const u = (reloj * 0.83 + i / 17) % 1, a = i * 2.4 + reloj;
      const d = r * (1 - u * 0.44);
      const x = p.x + d * Math.cos(a), y = k * (0.12 + u * 1.56), z = p.z + d * Math.sin(a);
      const s = k * Math.sin(Math.PI * u) * (0.045 + i % 4 * 0.012);
      if (charco) {
        for (let j = 0; j <= 10; j++) {
          const ang = j * tau / 10;
          const dx = Math.cos(ang) * s, dy = Math.sin(ang) * s;
          m.punto(x + dx, y + dy, z, dy < 0 ? mar : espuma, op);
          m.punto(x + dx * 0.74, y + dy * 0.74, z, agua, op * 0.66);
          m.punto(x, y, z, mar, op * 0.09);
          if (j) m.unir(3);
        }
        brillo(m, x - s * 0.55, y + s * 0.55, z, s * 0.43, blanco, op);
      } else {
        halo(m, x, y, z, s * 2.3, s * 2.3, luz, verde, op);
        brillo(m, x, y, z, s * 1.39, blanco, op);
      }
    }
    if (!f.golpe) return;
    // La cruz aparece únicamente cuando el motor confirma que ha recuperado Vida.
    const x = p.x + dir.x * 0.19, y = p.y * 1.84 + k * (0.17 + 0.34 * v), z = p.z + 0.4 * k;
    halo(m, x, y, z, k * 0.48, k * 0.44, blanco, centro, op);
    for (const eje of [0, 1]) {
      for (const lado of [-1, 1]) {
        const d = lado * k * 0.16, w = k * 0.052;
        m.punto(x + (eje ? w : d), y + (eje ? d : w), z, blanco, op);
        m.punto(x + (eje ? -w : d), y + (eje ? d : -w), z, tono, op);
        if (lado === 1) m.unir();
      }
    }
  };
}

export const respiro = recuperar(false);
export const remanso = recuperar(true);

// Campo de fuerza centrado en el usuario. Las dos semiesferas son casi
// transparentes de frente y concentran el reflejo blanco en el contorno.
export const rodela: Dibujo = (m, p, _, __, f) => {
  const t = f.salida, v = f.reaccion;
  const k = Math.max(0.46, p.y);
  const op = limita(t * 5) * (1 - v * v);
  const r = k * (0.25 + 1.16 * (1 - (1 - t) ** 3) + 0.075 * Math.sin(t * Math.PI) + 0.12 * v);
  const y = k * (0.23 + 0.77 * f.viaje);
  halo(m, p.x, 0.034, p.z, r * 1.12, r * 1.12, espuma, agua, op * 0.55, true);
  m.aro(p.x, 0.046, p.z, r * 0.75, k * 0.038, espuma, op * 0.86, true);
  for (const lado of [-1, 1]) {
    for (let i = 0; i <= 56; i++) {
      const a = i * tau / 56, dx = Math.cos(a), dy = Math.sin(a);
      const reflejo = Math.max(0, Math.cos(a - 2.2 + t * 0.27)) ** 16;
      for (let j = 0; j <= 12; j++) {
        const b = j * Math.PI / 24, u = Math.sin(b), h = Math.cos(b);
        const py = y + dy * u * r;
        const intensidad = (1 - h) ** 3;
        const alfa = (0.046 + intensidad * 0.48 + reflejo * u ** 6 * 0.24) * limita(py / (0.12 * k));
        m.punto(p.x + dx * u * r, Math.max(0.028, py), p.z + lado * h * r,
          j === 12 ? blanco : j >= 10 ? espuma : j >= 7 ? agua : mar, alfa * op);
      }
      if (i) m.unir(13);
    }
  }
  // Destellos curvados sobre el casquete y onda de cierre al confirmar la protección.
  for (let i = 0; i < 3; i++) {
    const inicio = [1.71, 2.52, -0.5][i] - t * 0.23 + v * 0.13;
    const radio = [0.85, 0.79, 0.9][i];
    for (let j = 0; j <= 22; j++) {
      const u = j / 22, a = inicio + u * (i === 0 ? 0.94 : 0.44);
      const ancho = (i === 0 ? 0.046 : 0.022) * Math.sin(u * Math.PI);
      for (const d of [radio - ancho, radio + ancho]) {
        m.punto(p.x + Math.cos(a) * d * r, y + Math.sin(a) * d * r,
          p.z + r * Math.sqrt(1 - d * d), blanco, op * 0.86);
      }
      if (j) m.unir();
    }
  }
  if (!f.golpe) return;
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12 + v * 0.24;
    const d = r * (0.97 + v * 0.32);
    if (y + Math.sin(a) * d < 0.15) continue;
    brillo(m, p.x + Math.cos(a) * d, y + Math.sin(a) * d, p.z + 0.12 * r,
      k * (i % 3 ? 0.074 : 0.17) * (1 - v), espuma, op);
  }
};
