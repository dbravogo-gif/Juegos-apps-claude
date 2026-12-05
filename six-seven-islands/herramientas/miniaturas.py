#!/usr/bin/env python3
"""Miniaturas de las criaturas para el Equipo (D8, autor 2026-11-30: «las hace Claude»).

Salen de la ilustración 2D de cada una, la misma que se dio a Meshy para su modelo: junto a cada
`.glb` de `public/modelos/` hay un `.webp` con fondo blanco. La línea que se transforma tiene la
suya en `conceptos/transformer/`. A 48 px, una ilustración con contorno se lee mejor que un render
del modelo.

Por cada una: quita las franjas oscuras del borde y el fondo (lo del color del borde que lo toca,
no lo de dentro, que el contorno separa), suaviza el canto, recorta, centra en un cuadrado y la deja en 96 × 96 (el doble
de lo que se ve, por las pantallas densas). Escribe `public/miniaturas/<carpeta>/<nombre>.webp`,
con la misma ruta que el modelo: `miniatura(especie)` la saca de `MODELO_DE`.

Uso: python3 herramientas/miniaturas.py [--hoja hoja.png]
     --hoja: además, una hoja con todas sobre fondo oscuro, para revisarlas de un vistazo.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / 'public' / 'miniaturas'
LADO = 96
TRABAJO = 320  # se trabaja a este tamaño: de sobra para 96 y mucho más rápido que a 512
MARGEN = 0.04

# La línea que se transforma: su ilustración no está junto al modelo.
TRANSFORMER = {
    '1. Papel.png': 'criaturas/x1-1',
    '2. Avion.png': 'criaturas/x1-2',
    '2. Robot.png': 'criaturas/x1-2r',
    '3. Avion.png': 'criaturas/x1-3',
    '3. Robot.png': 'criaturas/x1-3r',
}


def dilatar(m: np.ndarray) -> np.ndarray:
    """La máscara crecida una casilla en las cuatro direcciones."""
    d = m.copy()
    d[1:, :] |= m[:-1, :]
    d[:-1, :] |= m[1:, :]
    d[:, 1:] |= m[:, :-1]
    d[:, :-1] |= m[:, 1:]
    return d


def recortar_bandas(rgb: np.ndarray) -> np.ndarray:
    """Quita las franjas oscuras del borde (alguna ilustración viene con marco o bandas negras)."""
    oscuro = rgb.min(axis=2) < 90
    alto, ancho = oscuro.shape
    arriba, abajo, izquierda, derecha = 0, alto, 0, ancho
    while arriba < alto * 0.12 and oscuro[arriba, izquierda:derecha].mean() > 0.75:
        arriba += 1
    while alto - abajo < alto * 0.12 and oscuro[abajo - 1, izquierda:derecha].mean() > 0.75:
        abajo -= 1
    while izquierda < ancho * 0.12 and oscuro[arriba:abajo, izquierda].mean() > 0.75:
        izquierda += 1
    while ancho - derecha < ancho * 0.12 and oscuro[arriba:abajo, derecha - 1].mean() > 0.75:
        derecha -= 1
    # Y dos píxeles más donde había franja: su canto, a medio camino entre la franja y el fondo.
    arriba += 2 if arriba else 0
    abajo -= 2 if abajo < alto else 0
    izquierda += 2 if izquierda else 0
    derecha -= 2 if derecha < ancho else 0
    return rgb[arriba:abajo, izquierda:derecha]


def miniatura(origen: Path) -> Image.Image:
    # Las franjas, a tamaño completo: al reducir, su canto se mezcla con el fondo y deja una raya gris.
    im = Image.fromarray(recortar_bandas(np.asarray(Image.open(origen).convert('RGB')).astype(np.int16)).astype(np.uint8))
    escala = TRABAJO / max(im.size)
    if escala < 1:
        im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    rgb = np.asarray(im).astype(np.int16)
    # El color del fondo, el del borde: casi siempre blanco; alguna ilustración lo tiene negro.
    borde = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    color = np.median(borde, axis=0)
    distancia = np.abs(rgb - color).max(axis=2)
    blanco = distancia < 34
    # El fondo: lo de ese color unido al borde de la imagen, creciendo solo por ese color.
    fondo = np.zeros_like(blanco)
    fondo[0, :], fondo[-1, :], fondo[:, 0], fondo[:, -1] = blanco[0, :], blanco[-1, :], blanco[:, 0], blanco[:, -1]
    while True:
        nuevo = dilatar(fondo) & blanco
        if (nuevo == fondo).all():
            break
        fondo = nuevo
    alfa = np.where(fondo, 0, 255).astype(np.float32)
    # El canto: lo que toca el fondo y es claro (el antialias contra el blanco) se vuelve translúcido.
    canto = dilatar(fondo) & ~fondo
    claridad = np.clip(distancia / 70, 0.25, 1)
    alfa[canto] = 255 * claridad[canto]
    rgba = np.dstack([rgb.astype(np.uint8), alfa.astype(np.uint8)])
    img = Image.fromarray(rgba, 'RGBA')
    caja = img.getbbox()
    if not caja:
        raise SystemExit(f'{origen}: se ha quedado vacía')
    img = img.crop(caja)
    lado = round(max(img.size) * (1 + 2 * MARGEN))
    cuadro = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    cuadro.paste(img, ((lado - img.width) // 2, (lado - img.height) // 2))
    # Reducir con el alfa premultiplicado: si no, el blanco quitado vuelve como halo.
    return cuadro.convert('RGBa').resize((LADO, LADO), Image.LANCZOS).convert('RGBA')


def origenes() -> list[tuple[Path, str]]:
    lista = []
    for carpeta in ('criaturas', 'iniciales'):
        for f in sorted((RAIZ / 'public' / 'modelos' / carpeta).glob('*.webp')):
            lista.append((f, f'{carpeta}/{f.stem}'))
    for nombre, destino in TRANSFORMER.items():
        lista.append((RAIZ / 'conceptos' / 'transformer' / nombre, destino))
    return lista


def main() -> None:
    hechas = []
    for origen, destino in origenes():
        mini = miniatura(origen)
        ruta = SALIDA / f'{destino}.webp'
        ruta.parent.mkdir(parents=True, exist_ok=True)
        mini.save(ruta, 'WEBP', quality=88, method=6)
        hechas.append((destino, mini))
    print(f'{len(hechas)} miniaturas en {SALIDA.relative_to(RAIZ)}')
    if '--hoja' in sys.argv:
        salida = Path(sys.argv[sys.argv.index('--hoja') + 1])
        columnas = 12
        filas = -(-len(hechas) // columnas)
        hoja = Image.new('RGBA', (columnas * (LADO + 8), filas * (LADO + 8)), (40, 36, 34, 255))
        for i, (_, mini) in enumerate(hechas):
            hoja.alpha_composite(mini, ((i % columnas) * (LADO + 8) + 4, (i // columnas) * (LADO + 8) + 4))
        hoja.save(salida)
        print(f'hoja: {salida}')


if __name__ == '__main__':
    main()
