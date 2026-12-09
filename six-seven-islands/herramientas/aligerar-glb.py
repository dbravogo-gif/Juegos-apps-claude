# Deja un GLB de Meshy solo con su textura de color, reducida a 1K: la luz va pintada en ella y
# el juego no usa relieve ni metal. Además, da la vuelta a las caras con los vértices al revés de su
# normal: Meshy deja algunas (media azotea en una tienda) y, con doble cara, three.js las alumbra
# como si miraran al otro lado y se ven negras (2026-12-08). Con --edificio, además, las caras del
# 40 % de arriba que miran abajo se giran hacia arriba: la cámara siempre mira desde arriba y Meshy
# deja capas de azotea del revés, que el juego pintaba negras. Uso: python3 -I herramientas/aligerar-glb.py entrada.glb salida.glb [lado]
# Con `lado` (2048), la versión detallada de la vitrina de la ficha (herramientas/criaturas/detalle.py).
# Con --clips=Running,Walking, solo se quedan esas animaciones (Meshy junta en el GLB todas las que se
# le han pedido al personaje; 2026-12-09).
import io, json, struct, sys
import numpy as np
from PIL import Image

edificio = '--edificio' in sys.argv
clips = next((a.split('=', 1)[1].split(',') for a in sys.argv if a.startswith('--clips=')), None)
args = [a for a in sys.argv[1:] if a != '--edificio' and not a.startswith('--clips=')]
entrada, salida = args[0], args[1]
lado = int(args[2]) if len(args) > 2 else 1024
datos = open(entrada, 'rb').read()
j_len, _ = struct.unpack_from('<II', datos, 12)
g = json.loads(datos[20:20 + j_len])
b_len, _ = struct.unpack_from('<II', datos, 20 + j_len)
binario = datos[28 + j_len: 28 + j_len + b_len]

# Las animaciones que sobran: sus accesores se quedan sin datos (glTF los da por ceros y nadie los lee).
if clips is not None and g.get('animations'):
    quedan = [a for a in g['animations'] if a['name'] in clips]
    usados = {sm[k] for a in quedan for sm in a['samplers'] for k in ('input', 'output')}
    for a in g['animations']:
        if a in quedan: continue
        for sm in a['samplers']:
            for k in ('input', 'output'):
                if sm[k] not in usados:
                    g['accessors'][sm[k]].pop('bufferView', None)
                    g['accessors'][sm[k]].pop('byteOffset', None)
    if quedan: g['animations'] = quedan
    else: del g['animations']

def vista(i):
    bv = g['bufferViews'][i]
    o = bv.get('byteOffset', 0)
    return binario[o:o + bv['byteLength']]

mat = g['materials'][0]
pbr = mat['pbrMetallicRoughness']
tex_color = pbr['baseColorTexture']['index']
img_color = g['textures'][tex_color]['source']
# Material: solo color, sin metal ni relieve.
for k in ('metallicRoughnessTexture',):
    pbr.pop(k, None)
pbr['metallicFactor'] = 0
pbr['roughnessFactor'] = 1
mat.pop('normalTexture', None)
mat.pop('occlusionTexture', None)
mat.pop('emissiveTexture', None)
for m in g['materials'][1:]:
    raise SystemExit('más de un material: revisar a mano')
# Textura de color a 1K (o al lado pedido) en JPEG.
im = Image.open(io.BytesIO(vista(g['images'][img_color]['bufferView']))).convert('RGB')
im = im.resize((lado, lado), Image.LANCZOS)
buf = io.BytesIO(); im.save(buf, 'JPEG', quality=88, optimize=True)
nueva_img = buf.getvalue()

# Caras al revés de su normal: se intercambian dos vértices.
cambiadas = {}
girar = 0
for malla in g['meshes']:
    for prim in malla['primitives']:
        if 'NORMAL' not in prim['attributes'] or 'indices' not in prim:
            continue
        def accesor(i):
            a = g['accessors'][i]
            n = {'SCALAR': 1, 'VEC3': 3}[a['type']]
            tipo = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
            o = a.get('byteOffset', 0)
            return np.frombuffer(cambiadas.get(a['bufferView'], vista(a['bufferView'])), tipo, a['count'] * n, o).reshape(-1, n)
        pos, nor = accesor(prim['attributes']['POSITION']), accesor(prim['attributes']['NORMAL'])
        ia = g['accessors'][prim['indices']]
        tri = accesor(prim['indices']).reshape(-1, 3).copy()
        p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
        al_reves = (np.cross(p1 - p0, p2 - p0) * nor[tri].sum(axis=1)).sum(axis=1) < 0
        tri[al_reves] = tri[al_reves][:, [0, 2, 1]]
        girar += int(al_reves.sum())
        if edificio:
            p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
            cara = np.cross(p1 - p0, p2 - p0)
            cara /= np.linalg.norm(cara, axis=1, keepdims=True) + 1e-12
            alto = (p0[:, 1] + p1[:, 1] + p2[:, 1]) / 3
            y0, y1 = pos[:, 1].min(), pos[:, 1].max()
            techo = (cara[:, 1] < -0.85) & (alto > y0 + 0.6 * (y1 - y0))
            tri[techo] = tri[techo][:, [0, 2, 1]]
            girar += int(techo.sum())
            na = g['accessors'][prim['attributes']['NORMAL']]
            nueva = nor.copy()
            nueva[np.unique(tri[techo])] = (0, 1, 0)
            bvn = bytearray(cambiadas.get(na['bufferView'], vista(na['bufferView'])))
            on = na.get('byteOffset', 0)
            bvn[on:on + nueva.nbytes] = nueva.astype(np.float32).tobytes()
            cambiadas[na['bufferView']] = bytes(bvn)
        bv = bytearray(cambiadas.get(ia['bufferView'], vista(ia['bufferView'])))
        o = ia.get('byteOffset', 0)
        nuevos = tri.tobytes()
        bv[o:o + len(nuevos)] = nuevos
        cambiadas[ia['bufferView']] = bytes(bv)

# Vistas que se quedan: las de los accesores y la de la imagen nueva.
usadas = sorted({a['bufferView'] for a in g['accessors'] if 'bufferView' in a})
trozos = []; nuevas_vistas = []; remap = {}
def anadir(bytes_, base=None):
    while sum(len(t) for t in trozos) % 4: trozos.append(b'\0')
    off = sum(len(t) for t in trozos)
    trozos.append(bytes_)
    v = dict(base or {}); v.pop('byteOffset', None); v['buffer'] = 0; v['byteOffset'] = off; v['byteLength'] = len(bytes_)
    nuevas_vistas.append(v)
    return len(nuevas_vistas) - 1
for i in usadas:
    remap[i] = anadir(cambiadas.get(i, vista(i)), g['bufferViews'][i])
iv = anadir(nueva_img)
for a in g['accessors']:
    if 'bufferView' in a: a['bufferView'] = remap[a['bufferView']]
g['bufferViews'] = nuevas_vistas
g['images'] = [{'bufferView': iv, 'mimeType': 'image/jpeg'}]
tex = g['textures'][tex_color]; tex['source'] = 0
g['textures'] = [tex]
pbr['baseColorTexture']['index'] = 0
bin_total = b''.join(trozos)
while len(bin_total) % 4: bin_total += b'\0'
g['buffers'] = [{'byteLength': len(bin_total)}]
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
total = 12 + 8 + len(js) + 8 + len(bin_total)
out = struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_total), 0x004E4942) + bin_total
open(salida, 'wb').write(out)
print(f'{entrada.split("/")[-1]} -> {salida.split("/")[-1]}: {len(datos)/1e6:.1f} MB -> {len(out)/1e6:.2f} MB, {girar} caras giradas')
