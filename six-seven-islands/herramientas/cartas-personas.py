# Las cartas de la elección de personaje (autor, 2026-12-11: «que todos los personajes en la
# selección se vean iguales»). Las imágenes de los amigos venían con encuadres distintos: Dani y
# Aarón, pequeños en una imagen ancha; Héctor y Jorge, de lado a lado; el fondo de Jorge, gris
# claro. Aquí se recorta cada figura a su silueta, se blanquea el fondo y se pone a la misma altura
# en un lienzo de 360 × 400 (Jorge, con los brazos en cruz, cabe a la misma altura).
#
# Uso: python3 herramientas/cartas-personas.py  (escribe public/modelos/personas/carta-<id>.webp)
import os

from PIL import Image

RAIZ = os.path.normpath(os.path.join(os.path.dirname(__file__), '..'))
CARPETA = os.path.join(RAIZ, 'public', 'modelos', 'personas')
AMIGOS = ['dani', 'hector', 'jorge', 'aaron', 'oscar']
ANCHO, ALTO = 360, 400
# La figura ocupa este alto del lienzo (o el ancho, si con los brazos abiertos no cabe).
ALTO_FIGURA = 0.92
# Por encima de este valor en los tres canales, es fondo.
CASI_BLANCO = 232


def carta(origen: str) -> Image.Image:
    im = Image.open(origen).convert('RGB')
    # Fondo a blanco puro: lo casi blanco (el gris claro de alguna foto) pasa a 255.
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if min(px[x, y]) >= CASI_BLANCO:
                px[x, y] = (255, 255, 255)
    mascara = im.convert('L').point(lambda v: 255 if v < 250 else 0)
    caja = mascara.getbbox()
    if caja:
        im = im.crop(caja)
    escala = min(ALTO * ALTO_FIGURA / im.height, ANCHO * 0.96 / im.width)
    im = im.resize((max(1, round(im.width * escala)), max(1, round(im.height * escala))), Image.LANCZOS)
    lienzo = Image.new('RGB', (ANCHO, ALTO), (255, 255, 255))
    # Centrada en horizontal y con los pies a la misma altura en todas.
    lienzo.paste(im, ((ANCHO - im.width) // 2, ALTO - round(ALTO * (1 - ALTO_FIGURA) / 2) - im.height))
    return lienzo


if __name__ == '__main__':
    for id_ in AMIGOS:
        salida = os.path.join(CARPETA, f'carta-{id_}.webp')
        carta(os.path.join(CARPETA, f'{id_}.webp')).save(salida, 'WEBP', quality=88)
        print('escrita', os.path.relpath(salida, RAIZ))
