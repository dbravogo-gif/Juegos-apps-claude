# Quita de las tiendas de Meshy lo que se parece a una marca real (R8: ni nombres ni arte ajenos).
# El autor las hizo inspiradas en supermercados de Canarias (2026-12-08); en el juego son tiendas
# sin nombre. Se pasa después de herramientas/aligerar-glb.py, sobre el GLB ya aligerado, cuya
# imagen es la última vista del binario.
#   verde: la mascota del medallón de la fachada -> una bolsa de la compra.
#   roja:  el verde de los medallones (el árbol en un círculo) -> azul.
# A la verde, además, se le iguala la luz de la azotea: Meshy dejó varias capas de azotea casi
# juntas y la de arriba, con media azotea en sombra, se veía negra en el juego.
# Uso: python3 -I herramientas/tiendas-sin-marca.py verde|roja modelo.glb
import io, json, struct, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

cual, ruta = sys.argv[1], sys.argv[2]
datos = open(ruta, 'rb').read()
j_len, _ = struct.unpack_from('<II', datos, 12)
g = json.loads(datos[20:20 + j_len])
b_len, _ = struct.unpack_from('<II', datos, 20 + j_len)
binario = datos[28 + j_len: 28 + j_len + b_len]
iv = g['images'][0]['bufferView']
if iv != len(g['bufferViews']) - 1:
    raise SystemExit('la imagen no es la última vista: ¿está aligerado?')
v = g['bufferViews'][iv]
im = Image.open(io.BytesIO(binario[v['byteOffset']:v['byteOffset'] + v['byteLength']])).convert('RGB')
if im.size != (1024, 1024):
    raise SystemExit('se esperaba la textura a 1K')

def accesor(i):
    a = g['accessors'][i]
    v = g['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    tipo = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    x = np.frombuffer(binario, tipo, a['count'] * n, o)
    return x.reshape(a['count'], n) if n > 1 else x


def igualar_azotea(im):
    """Iguala la luz de las caras que miran arriba en lo alto del edificio, sin borrar su dibujo."""
    prim = g['meshes'][0]['primitives'][0]
    pos, uv = accesor(prim['attributes']['POSITION']), accesor(prim['attributes']['TEXCOORD_0'])
    tri = accesor(prim['indices']).reshape(-1, 3)
    p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    nor = np.cross(p1 - p0, p2 - p0)
    nor /= np.linalg.norm(nor, axis=1, keepdims=True) + 1e-12
    alto = (p0[:, 1] + p1[:, 1] + p2[:, 1]) / 3
    y0, y1 = pos[:, 1].min(), pos[:, 1].max()
    # También las que miran abajo: alguna capa de arriba está del revés y se ve desde encima.
    arriba = (np.abs(nor[:, 1]) > 0.85) & (alto > y0 + 0.6 * (y1 - y0))
    lado = im.size[0]
    mascara = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(mascara)
    for t in tri[arriba]:
        d.polygon([(float(uv[k, 0]) * lado, float(uv[k, 1]) * lado) for k in t], fill=255)
    m = np.asarray(mascara).astype(np.float32) / 255
    a = np.asarray(im).astype(np.float32)
    # La luz de cada sitio: la media borrosa de lo que es azotea, sin mezclar lo de alrededor.
    borrosa = lambda x: np.asarray(Image.fromarray(x.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(28))).astype(np.float32)
    peso = np.maximum(borrosa(m * 255) / 255, 1e-3)
    luz = np.stack([borrosa(a[..., c] * m) / peso for c in range(3)], axis=-1)
    sel = m > 0.5
    lum = a[sel].mean(axis=1)
    objetivo = np.median(a[sel][lum >= np.median(lum)], axis=0)
    plana = a * objetivo / np.maximum(luz, 1)
    a = a * (1 - m[..., None]) + plana * m[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


if cual == 'verde':
    # El medallón (centro 50, 697; radio 25 en la textura de 1K): aro amarillo, fondo blanco y una
    # bolsa verde con su asa.
    d = ImageDraw.Draw(im)
    cx, cy = 50, 697
    d.ellipse((cx - 26, cy - 26, cx + 26, cy + 26), fill=(236, 196, 64))
    d.ellipse((cx - 21, cy - 21, cx + 21, cy + 21), fill=(250, 250, 246))
    d.rectangle((cx - 10, cy - 4, cx + 10, cy + 13), fill=(28, 120, 64))
    d.arc((cx - 7, cy - 14, cx + 7, cy + 2), 180, 360, fill=(28, 120, 64), width=3)
    im = igualar_azotea(im)
elif cual == 'roja':
    a = np.asarray(im).astype(np.int16)
    r, gg, b = a[..., 0], a[..., 1], a[..., 2]
    verde = (gg > r + 25) & (gg > b + 5)
    a[verde] = np.stack([r, b, gg], axis=-1)[verde]  # cambia el verde por azul
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
else:
    raise SystemExit('verde o roja')

buf = io.BytesIO(); im.save(buf, 'JPEG', quality=88, optimize=True)
nueva = buf.getvalue()
bin_total = binario[:v['byteOffset']] + nueva
while len(bin_total) % 4: bin_total += b'\0'
v['byteLength'] = len(nueva)
g['buffers'] = [{'byteLength': len(bin_total)}]
js = json.dumps(g, separators=(',', ':')).encode()
while len(js) % 4: js += b' '
total = 12 + 8 + len(js) + 8 + len(bin_total)
out = struct.pack('<III', 0x46546C67, 2, total) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_total), 0x004E4942) + bin_total
open(ruta, 'wb').write(out)
print(f'{ruta.split("/")[-1]}: sin marca ({cual})')
