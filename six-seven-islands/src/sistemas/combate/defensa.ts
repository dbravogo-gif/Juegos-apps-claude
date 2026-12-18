import { blanco, brillo, filo, halo, limita, paleta, tau, type Dibujo } from './pincel';

const [azul, mar, agua, espuma, verde, lima, luz, bronce, oro] = paleta(
  0x123362, 0x0966b5, 0x13d7fc, 0xbaffff, 0x0d997a, 0x6fff9b, 0xfaff9c, 0xb25b20, 0xffc948,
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

// Rodela se despliega por sectores y gira hacia el rival. El borde dorado
// y el umbo sobresalen del disco, que se hace translúcido al retirarse.
export const rodela: Dibujo = (m, p, rival, dir, f) => {
  const t = f.salida, v = f.reaccion;
  const k = Math.max(0.7, Math.min(1.42, p.y / 0.62));
  const distanciaTotal = Math.hypot(rival.x - p.x, rival.z - p.z);
  // Desde la plataforma lejana, la perspectiva comprime la separación en pantalla.
  const distancia = Math.min(0.43 * distanciaTotal, Math.max(2.45 * k, distanciaTotal * (dir.z > 0 ? 0.38 : 0.21)));
  const x = p.x + dir.x * distancia, z = p.z + dir.z * distancia, y = p.y + k * 0.03;
  // El canto sigue la tangente al disco. El umbo sobresale hacia quien ataca.
  const giro = Math.max(-0.74, Math.min(0.74, -dir.x * Math.sign(dir.z)));
  const perfil = Math.sqrt(1 - giro * giro);
  const r = k * 0.69 * (0.19 + 0.81 * f.viaje) * (1 + 0.21 * v);
  const op = limita(t * 4) * (1 - v ** 2);
  halo(m, x, y, z, r * 1.27, r * 1.37, espuma, agua, op * 0.71);
  for (let i = 0; i < 12; i++) {
    for (let j = 0; j <= 6; j++) {
      const a = (i + (j / 6 - 0.5) * limita(t * 1.27)) * tau / 12 + 1.1 * (1 - f.viaje);
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      const cara = Math.cos(a + 1.8 + t * 5) > 0.68;
      const punto = (d: number, h: number, color: typeof azul, alpha = 1) =>
        m.punto(x + dx * d * perfil + dir.x * h * r * 0.6, y + dy * d, z + dir.z * h * r * 0.6 + dx * d * giro, color, op * alpha);
      punto(0, 0.5, blanco);
      punto(0.2, 0.42, oro);
      punto(0.28, 0.26, bronce);
      punto(j === 3 ? 0.75 : 0.39, 0.22, i % 3 ? agua : oro);
      punto(0.82, 0.1, cara ? mar : azul, 0.79);
      punto(0.87, 0.14, espuma);
      punto(0.91, 0.15, bronce);
      punto(0.97, 0.13, cara ? blanco : oro);
      punto(1, 0, azul);
      if (j) m.unir(9);
    }
  }
  if (!f.golpe) return;
  for (let i = 0; i < 16; i++) {
    const a = tau * i / 16, d = r * (1.04 + v * 0.41);
    const dx = Math.cos(a) * perfil, dy = Math.sin(a);
    filo(m, x + d * dx, y + d * dy, z, dx * r * 0.18, dy * r * 0.18, 0.028 * k, oro, blanco, op);
  }
  brillo(m, x - r * 0.42, y + r * 0.68, z + r * 0.25, r * 0.35, blanco, op);
};
