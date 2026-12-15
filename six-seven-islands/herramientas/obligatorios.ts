// Busca cómo hacer obligatorios a más entrenadores (regla del 40 %, autor, 2026-12-10), con el mismo
// criterio que tests/obligatorios.test.ts: con lo que ve tapado, las entradas, puertas y gente de su
// zona quedan partidas, y él solo, de pie, no tapa el camino. Se ejecuta con Node:
//   npx tsx herramientas/obligatorios.ts [isla] [zona]   (con node a secas no: el núcleo importa sin extensión)
// Con SOLO=id1,id2 mira solo esos, aunque ya sean obligatorios (para recolocar uno que dejó de cortar).
// Nunca propone nada que incumpla la regla de pueblos (core/pueblos.ts, `reglaPueblos`; autor, 2026-12-15).
// Para cada entrenador evitable da dos listas:
//   - «sin obras»: girarlo, moverlo hasta 4 casillas o darle más vista (hasta 8);
//   - «con obras»: 1 a 6 obstáculos (OBRAS=n para cambiarlo) (rocas, árboles, vallas) que, junto con lo que ve, cierran el
//     paso. Primero los que ven más lejos, para no estrechar de más (sin mapas claustrofóbicos).
// Las coordenadas son las de la zona, las mismas de herramientas/islaN.py.
import { TODAS_LAS_CONDICIONES, clave, construirMundo, transitable, vision, type DefIsla, type Direccion, type Mundo, type Personaje } from '../src/core/mundo.ts';
import { reglaPueblos } from '../src/core/pueblos.ts';
import { ISLA_1 } from '../src/data/isla1.ts';
import { ISLA_2 } from '../src/data/isla2.ts';
import { ISLA_3 } from '../src/data/isla3.ts';
import { ISLA_4 } from '../src/data/isla4.ts';
import { ISLA_5 } from '../src/data/isla5.ts';
import { ISLA_6 } from '../src/data/isla6.ts';

const ISLAS: Record<number, DefIsla> = { 1: ISLA_1, 2: ISLA_2, 3: ISLA_3, 4: ISLA_4, 5: ISLA_5, 6: ISLA_6 };
const LADOS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
const SOLO = process.env.SOLO?.split(',');
const DIRS: readonly Direccion[] = ['n', 's', 'e', 'o'];
const X = (k: number) => k % 4096;
const Y = (k: number) => Math.floor(k / 4096);
const MAX_OBRAS = Number(process.env.OBRAS ?? 6);

type Pisable = (k: number) => boolean;

function puntos(m: Mundo, zona: string, pisable: Pisable): number[] {
  const z = m.zonas.get(zona)!;
  const res = new Set<number>();
  for (const [k, c] of m.casillas) {
    if (c.zona !== zona || !pisable(k)) continue;
    if (c.c === 'd' || LADOS.some(([dx, dy]) => {
      const o = clave(X(k) + dx, Y(k) + dy);
      return m.casillas.get(o) && m.casillas.get(o)!.zona !== zona && pisable(o);
    })) res.add(k);
  }
  for (const p of z.personajes) {
    if (p.entrenador) continue;
    const al = LADOS.map(([dx, dy]) => clave(z.origen.x + p.x + dx, z.origen.y + p.y + dy)).find((k) => m.casillas.get(k)?.zona === zona && pisable(k));
    if (al !== undefined) res.add(al);
  }
  return [...res];
}

function grupos(m: Mundo, zona: string, pisable: Pisable, prohibidas: ReadonlySet<number>, pts: readonly number[]): number {
  const visto = new Set<number>();
  let n = 0;
  for (const s of pts) {
    if (visto.has(s) || prohibidas.has(s)) continue;
    n++;
    const cola = [s];
    visto.add(s);
    while (cola.length) {
      const k = cola.pop()!;
      for (const [dx, dy] of LADOS) {
        const o = clave(X(k) + dx, Y(k) + dy);
        if (visto.has(o) || prohibidas.has(o) || m.casillas.get(o)?.zona !== zona || !pisable(o)) continue;
        visto.add(o);
        cola.push(o);
      }
    }
  }
  return n;
}

/** Corte mínimo de casillas (a lo sumo MAX_OBRAS) entre dos grupos de casillas, sin tocar las fijas. */
function corteMinimo(m: Mundo, zona: string, pisable: Pisable, fuera: ReadonlySet<number>, fijas: ReadonlySet<number>, a: readonly number[], b: readonly number[]): number[] | null {
  // Cada casilla es dos nodos (entrada 2i, salida 2i+1) unidos con capacidad 1, o infinita si es fija.
  const ids = new Map<number, number>();
  const celdas: number[] = [];
  for (const [k, c] of m.casillas) if (c.zona === zona && pisable(k) && !fuera.has(k)) { ids.set(k, celdas.length); celdas.push(k); }
  const fuente = celdas.length * 2;
  const sumidero = fuente + 1;
  const ady: number[][] = Array.from({ length: sumidero + 1 }, () => []);
  const hacia: number[] = [];
  const cap: number[] = [];
  const arista = (u: number, v: number, c: number) => {
    ady[u].push(hacia.length); hacia.push(v); cap.push(c);
    ady[v].push(hacia.length); hacia.push(u); cap.push(0);
  };
  const INF = 1e9;
  for (const [k, i] of ids) {
    arista(2 * i, 2 * i + 1, fijas.has(k) ? INF : 1);
    for (const [dx, dy] of LADOS) {
      const j = ids.get(clave(X(k) + dx, Y(k) + dy));
      if (j !== undefined) arista(2 * i + 1, 2 * j, INF);
    }
  }
  for (const k of a) { const i = ids.get(k); if (i !== undefined) arista(fuente, 2 * i, INF); }
  for (const k of b) { const i = ids.get(k); if (i !== undefined) arista(2 * i + 1, sumidero, INF); }
  let flujo = 0;
  for (;;) {
    const previa = new Array<number>(sumidero + 1).fill(-1);
    previa[fuente] = -2;
    const cola = [fuente];
    for (let q = 0; q < cola.length && previa[sumidero] === -1; q++) {
      const u = cola[q];
      for (const e of ady[u]) if (cap[e] > 0 && previa[hacia[e]] === -1) { previa[hacia[e]] = e; cola.push(hacia[e]); }
    }
    if (previa[sumidero] === -1) break;
    for (let v = sumidero; v !== fuente; v = hacia[previa[v] ^ 1]) { cap[previa[v]] -= 1; cap[previa[v] ^ 1] += 1; }
    if (++flujo > MAX_OBRAS) return null;
  }
  if (flujo === 0) return [];
  const llega = new Array<boolean>(sumidero + 1).fill(false);
  llega[fuente] = true;
  const cola = [fuente];
  for (let q = 0; q < cola.length; q++) for (const e of ady[cola[q]]) if (cap[e] > 0 && !llega[hacia[e]]) { llega[hacia[e]] = true; cola.push(hacia[e]); }
  return celdas.filter((_, i) => llega[2 * i] && !llega[2 * i + 1]);
}

/** Las entradas de la zona, en grupos: casillas junto a otra zona y contiguas entre sí. */
function entradas(m: Mundo, zona: string, pisable: Pisable): number[][] {
  const bordes = new Set<number>();
  for (const [k, c] of m.casillas) {
    if (c.zona !== zona || !pisable(k)) continue;
    if (LADOS.some(([dx, dy]) => { const o = clave(X(k) + dx, Y(k) + dy); return m.casillas.get(o) && m.casillas.get(o)!.zona !== zona && pisable(o); })) bordes.add(k);
  }
  const res: number[][] = [];
  const visto = new Set<number>();
  for (const s of bordes) {
    if (visto.has(s)) continue;
    const g = [s];
    visto.add(s);
    for (let q = 0; q < g.length; q++) for (const [dx, dy] of LADOS) {
      const o = clave(X(g[q]) + dx, Y(g[q]) + dy);
      if (bordes.has(o) && !visto.has(o)) { visto.add(o); g.push(o); }
    }
    res.push(g);
  }
  return res;
}

const isla = Number(process.argv[2] ?? 0);
const soloZona = process.argv[3];
for (const [n, def] of Object.entries(ISLAS)) {
  if (isla && Number(n) !== isla) continue;
  const m = construirMundo(def);
  const regla = reglaPueblos(m);
  const pueblo = regla.pueblo;
  const condiciones = new Set<string>(TODAS_LAS_CONDICIONES);
  const todos = [...m.zonas.values()].flatMap((z) => z.personajes.filter((p) => p.entrenador).map((p) => ({ zona: z.id, p })));
  const obligatorios = todos.filter((e) => e.p.entrenador!.obligatorio).length;
  console.log(`\n##### Isla ${n}: ${obligatorios} de ${todos.length} obligatorios; el 40 % son ${Math.round(todos.length * 0.4)}`);
  for (const { zona, p } of todos) {
    if (SOLO ? !SOLO.includes(p.id) : p.entrenador!.obligatorio || (soloZona && zona !== soloZona)) continue;
    const z = m.zonas.get(zona)!;
    const propia = clave(z.origen.x + p.x, z.origen.y + p.y);
    const libre = (q: number) => transitableSin(m, q, condiciones, propia);
    const pts = puntos(m, zona, libre);
    const base = grupos(m, zona, libre, new Set(), pts);
    const puntosSet = new Set(pts);
    const sinObras: string[] = [];
    const conObras: { texto: string; orden: number[] }[] = [];
    // Los grupos que hay que separar: las entradas, la gente y, después, cada puerta.
    const ents = entradas(m, zona, libre);
    const metas: { celdas: number[]; puerta: boolean }[] = [
      ...ents.map((celdas) => ({ celdas, puerta: false })),
      // Junto a la gente (el conductor de la guagua es la llegada de los pueblos de parada).
      ...pts.filter((c) => m.casillas.get(c)!.c !== 'd' && !ents.some((g) => g.includes(c))).map((c) => ({ celdas: [c], puerta: false })),
      ...pts.filter((c) => m.casillas.get(c)!.c === 'd').map((c) => ({ celdas: [c], puerta: true })),
    ];
    for (let dx = -4; dx <= 4; dx++) for (let dy = -4; dy <= 4; dy++) {
      const d = Math.abs(dx) + Math.abs(dy);
      if (d > 4) continue;
      const k = clave(z.origen.x + p.x + dx, z.origen.y + p.y + dy);
      if (!libre(k) || pueblo.has(k) || puntosSet.has(k) || (k !== propia && m.ocupadas.has(k))) continue;
      for (const mira of DIRS) for (let v = 1; v <= 8; v++) {
        const q: Personaje = { ...p, x: p.x + dx, y: p.y + dy, mira, entrenador: { ...p.entrenador!, vision: v } };
        const ve = vision(m, zona, q).filter((c) => c !== propia);
        if (ve.length < v) break; // más vista no ve más
        if (regla.incumple(zona, q)) continue;
        const tapa = new Set([k, ...ve]);
        // ¿Él solo, de pie, tapa algo? Entonces no sirve en esta casilla.
        if (grupos(m, zona, libre, new Set([k]), pts) > base) break;
        if (grupos(m, zona, libre, tapa, pts) > base) {
          if (sinObras.length < 6 && !sinObras.some((s) => s.startsWith(`(${p.x + dx},${p.y + dy},${mira},`))) sinObras.push(`(${p.x + dx},${p.y + dy},${mira},${v}) d${d}`);
          break;
        }
        if (v < 2) continue;
        // Con obras: el corte mínimo entre dos grupos de entradas, sin pisar lo que ve ni los puntos.
        for (let i = 0; i < metas.length; i++) for (let j = i + 1; j < metas.length; j++) {
          if (metas[i].puerta && metas[j].puerta) continue;
          const obras = corteMinimo(m, zona, libre, tapa, puntosSet, metas[i].celdas, metas[j].celdas);
          if (!obras || obras.length === 0) continue;
          const conMuro = (c: number) => libre(c) && !obras.includes(c);
          const pts2 = puntos(m, zona, conMuro);
          const base2 = grupos(m, zona, conMuro, new Set(), pts2);
          if (base2 !== base) continue; // las obras solas no pueden partir la zona
          if (grupos(m, zona, conMuro, new Set([k]), pts2) > base2) continue;
          if (grupos(m, zona, conMuro, tapa, pts2) <= base2) continue;
          const camino = obras.filter((c) => [',', ':', '_'].includes(m.casillas.get(c)!.c)).length;
          conObras.push({
            texto: `(${p.x + dx},${p.y + dy},${mira},${v}) d${d}${metas[j].puerta ? ` puerta ${X(metas[j].celdas[0]) - z.origen.x},${Y(metas[j].celdas[0]) - z.origen.y}` : ''} + ${obras.length} obras [${obras.map((c) => `${X(c) - z.origen.x},${Y(c) - z.origen.y}${m.casillas.get(c)!.c}`).join(' ')}]`,
            orden: [metas[j].puerta ? 1 : 0, obras.length, -v, camino, d],
          });
        }
      }
    }
    conObras.sort((a, b) => a.orden.reduce((r, x, i) => r || x - b.orden[i], 0));
    const vistos = new Set<string>();
    const mejores = conObras.filter((c) => !vistos.has(c.texto) && vistos.add(c.texto)).slice(0, 4).map((c) => c.texto);
    console.log(`${zona} ${p.id} (${p.x},${p.y},${p.mira},${p.entrenador!.vision}) · ${ents.length} entradas`);
    console.log(`   sin obras: ${sinObras.join('  ') || 'nada'}`);
    if (!sinObras.length) console.log(`   con obras: ${mejores.join('\n              ') || 'nada'}`);
  }
}

function transitableSin(m: Mundo, q: number, condiciones: ReadonlySet<string>, propia: number): boolean {
  // Igual que la prueba: sin él en el mapa, y quien se va tras su escena (`sin`) no tapa.
  return q === propia || (transitable(m, X(q), Y(q), { condiciones }) && !(m.ocupadas.has(q) && !m.ocupadas.get(q)!.personaje.sin));
}
