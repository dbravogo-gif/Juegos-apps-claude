# Edificios de Meshy hechos de cero (2026-12-14, la torre de la Liga y el teleférico del Teide): primero
# una imagen a partir de un texto (Text to Image, nano-banana-pro, 9 créditos) y, cuando se elige la
# buena, su modelo 3D con textura (Image to 3D, meshy-7.5, unos 30), que se aligera como los demás
# edificios (herramientas/aligerar-glb.py --edificio) y va a public/modelos/edificios/<nombre>.glb.
#
# La clave no está en ningún archivo: el proxy de la sesión la añade a las peticiones a api.meshy.ai.
# Gasta créditos del plan del autor (límite aprobado para el Teide y la Liga: 1000). Cada tarea se
# apunta en conceptos/criaturas/meshy-tareas.json para no pagar dos veces si algo se corta.
#
# Uso:
#   python3 herramientas/meshy-edificio.py imagen <nombre> <n> "<prompt>" [aspecto]   # n imágenes (3:4 si no se dice)
#   python3 herramientas/meshy-edificio.py modelo <nombre> <i> [polígonos]            # 3D de la imagen i (40000 si no se dice)
# Los pisos de la torre de la Liga (2026-12-15) van en 1:1 y con 15000 polígonos: son ocho, apilados.
# Las imágenes quedan en conceptos/edificios/<nombre>-<i>.png.
import fcntl
import json
import os
import ssl
import subprocess
import sys
import time
import urllib.request

RAIZ = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
CARPETA = os.path.join(RAIZ, 'conceptos', 'edificios')
TAREAS = os.path.join(RAIZ, 'conceptos', 'criaturas', 'meshy-tareas.json')
API = 'https://api.meshy.ai/openapi/v1'
# El proxy cambia esta cabecera por la clave de verdad.
CABECERAS = {'Authorization': 'Bearer proxy-injected', 'Content-Type': 'application/json'}
CTX = ssl.create_default_context(cafile=os.environ.get('SSL_CERT_FILE') or '/root/.ccr/ca-bundle.crt')


def pedir(metodo, ruta, cuerpo=None):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    r = urllib.request.Request(API + ruta, data=datos, headers=CABECERAS, method=metodo)
    with urllib.request.urlopen(r, context=CTX, timeout=60) as resp:
        return json.load(resp)


def bajar(url, destino):
    with urllib.request.urlopen(urllib.request.Request(url), context=CTX, timeout=300) as resp, open(destino, 'wb') as f:
        f.write(resp.read())


def apuntar(clave, valor):
    # Con cerrojo y cambio atómico: varios modelos se piden a la vez y ninguno debe perder la tarea de otro.
    with open(TAREAS + '.cerrojo', 'w') as c:
        fcntl.flock(c, fcntl.LOCK_EX)
        tareas = json.load(open(TAREAS)) if os.path.exists(TAREAS) else {}
        tareas[clave] = valor
        with open(TAREAS + '.tmp', 'w') as f:
            json.dump(tareas, f, indent=1, ensure_ascii=False)
        os.replace(TAREAS + '.tmp', TAREAS)


def esperar(ruta):
    while True:
        t = pedir('GET', ruta)
        if t['status'] in ('SUCCEEDED', 'FAILED', 'CANCELED'):
            return t
        time.sleep(10)


def imagen(nombre, n, prompt, aspecto='3:4'):
    os.makedirs(CARPETA, exist_ok=True)
    tareas = json.load(open(TAREAS)) if os.path.exists(TAREAS) else {}
    for i in range(1, n + 1):
        clave = f'edificio:{nombre}:imagen-{i}'
        destino = os.path.join(CARPETA, f'{nombre}-{i}.png')
        if os.path.exists(destino):
            print(f'{destino}: ya está')
            continue
        id_ = tareas.get(clave, {}).get('id')
        if not id_:
            id_ = pedir('POST', '/text-to-image', {'ai_model': 'nano-banana-pro', 'prompt': prompt, 'aspect_ratio': aspecto})['result']
            apuntar(clave, {'id': id_, 'prompt': prompt, 'creditos': 9})
        t = esperar(f'/text-to-image/{id_}')
        if t['status'] != 'SUCCEEDED':
            print(f'{clave}: {t["status"]} {t.get("task_error")}')
            continue
        bajar(t['image_urls'][0], destino)
        print(f'{destino}: hecha')


def modelo(nombre, i, poligonos=40000):
    tareas = json.load(open(TAREAS))
    img = tareas[f'edificio:{nombre}:imagen-{i}']['id']
    clave = f'edificio:{nombre}:modelo'
    id_ = tareas.get(clave, {}).get('id')
    if not id_:
        cuerpo = {'input_task_id': img, 'ai_model': 'meshy-7.5', 'should_remesh': True, 'target_polycount': poligonos, 'should_texture': True, 'target_formats': ['glb']}
        id_ = pedir('POST', '/image-to-3d', cuerpo)['result']
        apuntar(clave, {'id': id_, 'imagen': i, 'creditos': 30})
    t = esperar(f'/image-to-3d/{id_}')
    if t['status'] != 'SUCCEEDED':
        sys.exit(f'{clave}: {t["status"]} {t.get("task_error")}')
    crudo = os.path.join(CARPETA, f'{nombre}.glb')
    bajar(t['model_urls']['glb'], crudo)
    final = os.path.join(RAIZ, 'public', 'modelos', 'edificios', f'{nombre}.glb')
    subprocess.run([sys.executable, '-I', os.path.join(RAIZ, 'herramientas', 'aligerar-glb.py'), crudo, final, '--edificio'], check=True)
    print(f'{final}: hecho ({os.path.getsize(final) // 1024} KB)')


if __name__ == '__main__':
    if sys.argv[1] == 'imagen':
        imagen(sys.argv[2], int(sys.argv[3]), sys.argv[4], *sys.argv[5:6])
    elif sys.argv[1] == 'modelo':
        modelo(sys.argv[2], int(sys.argv[3]), *(int(a) for a in sys.argv[4:5]))
    else:
        sys.exit(__doc__)
