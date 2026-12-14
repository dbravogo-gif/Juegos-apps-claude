# Quita de un GLB ya aligerado (un solo trozo, como los de Meshy) los triángulos que se salen de una
# caja, y los vértices que se quedan sin usar. Para lo fino que sobresale y descuadra la medida del
# edificio: los cables del teleférico (2026-12-14) subían hasta casi el doble de alto y hacia la
# cámara, y el juego escala cada modelo por su caja entera.
# Uso: python3 -I herramientas/recortar-glb.py entrada.glb salida.glb ymax=0.335 zmax=0.6
# Límites posibles: xmin, xmax, ymin, ymax, zmin, zmax (en coordenadas del modelo).
import json, struct, sys
import numpy as np

entrada, salida = sys.argv[1], sys.argv[2]
limites = {k: float(v) for k, v in (a.split('=') for a in sys.argv[3:])}
datos = open(entrada, 'rb').read()
j_len = struct.unpack_from('<I', datos, 12)[0]
g = json.loads(datos[20:20 + j_len])
binario = datos[28 + j_len:]
TIPOS = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}
ANCHO = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def leer(i):
    a = g['accessors'][i]
    bv = g['bufferViews'][a['bufferView']]
    n = ANCHO[a['type']]
    return np.frombuffer(binario, dtype=TIPOS[a['componentType']], count=a['count'] * n,
                         offset=bv.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)

assert len(g['meshes']) == 1 and len(g['meshes'][0]['primitives']) == 1, 'solo modelos de un trozo'
prim = g['meshes'][0]['primitives'][0]
pos = leer(prim['attributes']['POSITION'])
tri = leer(prim['indices']).reshape(-1, 3)
fuera = np.zeros(len(pos), bool)
for eje, i in (('x', 0), ('y', 1), ('z', 2)):
    if f'{eje}min' in limites: fuera |= pos[:, i] < limites[f'{eje}min']
    if f'{eje}max' in limites: fuera |= pos[:, i] > limites[f'{eje}max']
quedan = tri[~fuera[tri].any(1)]
usados = np.unique(quedan)
nuevo = np.full(len(pos), -1, np.int64)
nuevo[usados] = np.arange(len(usados))

# Se reescribe el binario: primero cada atributo y los índices, recortados; después, lo demás tal cual.
trozos, vistas = [], []
def anadir(arr, objetivo=None):
    desde = sum(len(t) for t in trozos)
    b = arr.tobytes()
    trozos.append(b + b'\0' * (-len(b) % 4))
    v = {'buffer': 0, 'byteOffset': desde, 'byteLength': len(b)}
    if objetivo: v['target'] = objetivo
    vistas.append(v)
    return len(vistas) - 1

usadas = set()
for nombre, i in prim['attributes'].items():
    arr = np.ascontiguousarray(leer(i)[usados])
    a = g['accessors'][i]
    usadas.add(a['bufferView'])
    a.update(bufferView=anadir(arr, 34962), count=len(arr), byteOffset=0)
    if nombre == 'POSITION': a.update(min=arr.min(0).tolist(), max=arr.max(0).tolist())
indices = nuevo[quedan].astype(np.uint32).ravel()
a = g['accessors'][prim['indices']]
usadas.add(a['bufferView'])
a.update(bufferView=anadir(indices, 34963), count=len(indices), byteOffset=0, componentType=5125)
cambio = {}
for i, bv in enumerate(g['bufferViews']):
    if i in usadas: continue
    cambio[i] = anadir(np.frombuffer(binario, np.uint8, bv['byteLength'], bv.get('byteOffset', 0)))
    for k in ('target', 'byteStride'):
        if k in bv: vistas[-1][k] = bv[k]
for img in g.get('images', []):
    if 'bufferView' in img: img['bufferView'] = cambio[img['bufferView']]
g['bufferViews'] = vistas
cuerpo = b''.join(trozos)
g['buffers'] = [{'byteLength': len(cuerpo)}]
js = json.dumps(g, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
with open(salida, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(cuerpo)))
    f.write(struct.pack('<II', len(js), 0x4E4F534A) + js)
    f.write(struct.pack('<II', len(cuerpo), 0x004E4942) + cuerpo)
print(f'{salida}: {len(tri)} -> {len(quedan)} triángulos, {len(pos)} -> {len(usados)} vértices')
