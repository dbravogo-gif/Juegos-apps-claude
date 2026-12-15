// Simplifica un GLB ya aligerado (herramientas/aligerar-glb.py) hasta unos triángulos y quita los vértices que
// sobran. Para los modelos de Meshy que se repiten mucho (los cristales de la Cueva del Hielo salían a 40 000
// triángulos cada uno, y con diez y sus sombras la sala pasaba del millón; 2026-12-15). Usa meshoptimizer, que
// ya viene con las dependencias de desarrollo (@types/three). Uso:
//   node herramientas/simplificar-glb.mjs entrada.glb salida.glb <triángulos>

import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptSimplifier } from 'meshoptimizer';

const [entrada, salida, objetivo] = process.argv.slice(2);
if (!entrada || !salida || !objetivo) throw new Error('Uso: node herramientas/simplificar-glb.mjs entrada.glb salida.glb <triángulos>');
await MeshoptSimplifier.ready;

const datos = readFileSync(entrada);
const largoJson = datos.readUInt32LE(12);
const g = JSON.parse(datos.subarray(20, 20 + largoJson).toString());
const bin = datos.subarray(20 + largoJson + 8);
const COMPONENTES = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const TIPOS = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array };

/** Los valores de un accesor, copiados (sin paso entre elementos: así los deja aligerar-glb.py). */
function leer(i) {
  const a = g.accessors[i];
  const v = g.bufferViews[a.bufferView];
  const n = COMPONENTES[a.type];
  const T = TIPOS[a.componentType];
  if (v.byteStride && v.byteStride !== n * T.BYTES_PER_ELEMENT) throw new Error(`El accesor ${i} lleva paso entre elementos`);
  const inicio = (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
  return new T(bin.buffer.slice(bin.byteOffset + inicio, bin.byteOffset + inicio + a.count * n * T.BYTES_PER_ELEMENT));
}

const nuevas = new Map(); // vista → bytes nuevos
const primitivas = g.meshes.flatMap((m) => m.primitives).filter((p) => p.indices !== undefined);
const totales = primitivas.reduce((s, p) => s + g.accessors[p.indices].count / 3, 0);
const proporcion = Math.min(1, Number(objetivo) / totales);
let quedan = 0;
for (const p of primitivas) {
  const indices = Uint32Array.from(leer(p.indices));
  const posiciones = leer(p.attributes.POSITION);
  const meta = Math.max(3, Math.floor((indices.length * proporcion) / 3) * 3);
  const [simple] = MeshoptSimplifier.simplify(indices, posiciones, 3, meta, 0.05, ['Prune']);
  // Solo los vértices que se usan, en el orden en que aparecen.
  const nuevoDe = new Int32Array(posiciones.length / 3).fill(-1);
  let n = 0;
  for (const i of simple) if (nuevoDe[i] < 0) nuevoDe[i] = n++;
  const accesorIndices = g.accessors[p.indices];
  if (nuevas.has(accesorIndices.bufferView)) throw new Error('Índices compartidos entre primitivas');
  nuevas.set(accesorIndices.bufferView, Buffer.from(Uint32Array.from(simple, (i) => nuevoDe[i]).buffer));
  Object.assign(accesorIndices, { count: simple.length, componentType: 5125, byteOffset: 0 });
  for (const ia of Object.values(p.attributes)) {
    const a = g.accessors[ia];
    const c = COMPONENTES[a.type];
    const viejos = leer(ia);
    const T = viejos.constructor;
    const compactos = new T(n * c);
    for (let i = 0; i < nuevoDe.length; i++) if (nuevoDe[i] >= 0) for (let k = 0; k < c; k++) compactos[nuevoDe[i] * c + k] = viejos[i * c + k];
    if (nuevas.has(a.bufferView)) throw new Error('Atributos compartidos entre accesores');
    nuevas.set(a.bufferView, Buffer.from(compactos.buffer));
    a.count = n;
    a.byteOffset = 0;
    if (a.min && a.type === 'VEC3') {
      a.min = [0, 1, 2].map((k) => Math.min(...Array.from({ length: n }, (_, i) => compactos[i * 3 + k])));
      a.max = [0, 1, 2].map((k) => Math.max(...Array.from({ length: n }, (_, i) => compactos[i * 3 + k])));
    }
  }
  quedan += simple.length / 3;
}

// El binario de nuevo, vista a vista y alineado a 4.
const trozos = [];
let largo = 0;
g.bufferViews = g.bufferViews.map((v, i) => {
  const bytes = nuevas.get(i) ?? bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength);
  const relleno = (4 - (largo % 4)) % 4;
  if (relleno) trozos.push(Buffer.alloc(relleno)), (largo += relleno);
  const nueva = { ...v, buffer: 0, byteOffset: largo, byteLength: bytes.length };
  trozos.push(bytes);
  largo += bytes.length;
  return nueva;
});
let binario = Buffer.concat(trozos);
if (binario.length % 4) binario = Buffer.concat([binario, Buffer.alloc(4 - (binario.length % 4))]);
g.buffers = [{ byteLength: binario.length }];
let json = Buffer.from(JSON.stringify(g));
if (json.length % 4) json = Buffer.concat([json, Buffer.alloc(4 - (json.length % 4), 0x20)]);
const cabecera = Buffer.alloc(12);
cabecera.writeUInt32LE(0x46546c67, 0);
cabecera.writeUInt32LE(2, 4);
cabecera.writeUInt32LE(12 + 8 + json.length + 8 + binario.length, 8);
const trozo = (largoTrozo, tipo) => {
  const b = Buffer.alloc(8);
  b.writeUInt32LE(largoTrozo, 0);
  b.writeUInt32LE(tipo, 4);
  return b;
};
const final = Buffer.concat([cabecera, trozo(json.length, 0x4e4f534a), json, trozo(binario.length, 0x004e4942), binario]);
writeFileSync(salida, final);
console.log(`${entrada.split('/').pop()}: ${Math.round(totales)} -> ${quedan} triángulos, ${(datos.length / 1e6).toFixed(2)} MB -> ${(final.length / 1e6).toFixed(2)} MB`);
