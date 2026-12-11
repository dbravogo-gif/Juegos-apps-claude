#!/usr/bin/env python3
"""El color de las brillantes de cada línea evolutiva (core/brillo.ts; autor, 2026-12-11: «suelen
cambiar todos a colores muy parecidos (azules/amarillos) y el negro nunca cambia»).

Antes, cada línea giraba el tono un ángulo al azar: si casi todas son de tonos cálidos, el giro
las llevaba a casi todas a la misma zona. Ahora:

1. Mide el tono dominante de cada línea en sus miniaturas (todas sus formas juntas), en OKLab,
   que reparte los tonos como los ve el ojo: la media circular pesada por la saturación.
2. Le asigna un tono final de PALETA, lejos del suyo (al menos DISTANCIA grados), sin amarillos
   si es oscura, y repartiendo: en cada línea, el tono final menos usado hasta entonces.
3. Escribe `src/data/brillo.ts`. Lo ya asignado se conserva al volver a pasarlo (también lo
   cambiado a mano tras la revisión del autor, como el estilo A, B o C de cada línea); solo las
   líneas nuevas reciben tono.

Uso: python3 herramientas/brillo.py [--todo]   (--todo: reparte otra vez todas las líneas)
"""
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
MINIATURAS = RAIZ / 'public' / 'miniaturas'
SALIDA = RAIZ / 'src' / 'data' / 'brillo.ts'

# Tonos finales, en grados de OKLab: rojo, naranja, dorado, amarillo, verde, esmeralda, cian,
# celeste, azul, violeta, magenta y rosa (unos 30 grados entre cada dos).
PALETA = [25, 55, 85, 110, 140, 170, 200, 235, 265, 295, 325, 355]
DISTANCIA = 80
# El amarillo y el dorado solo se ven así en colores claros: en una criatura oscura salen oliva o
# marrón. Por debajo de esta luz media (OKLab), no se le dan.
AMARILLOS = {85, 110}
LUZ_AMARILLO = 0.62


def lineal(c: np.ndarray) -> np.ndarray:
    """sRGB (0-1) a lineal."""
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def oklab(rgb: np.ndarray) -> np.ndarray:
    """RGB lineal (n × 3) a OKLab (n × 3), con las matrices de Björn Ottosson."""
    m1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929],
                   [0.2119034982, 0.6806995451, 0.1073969566],
                   [0.0883024619, 0.2817188376, 0.6299787005]])
    m2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468],
                   [1.9779984951, -2.4285922050, 0.4505937099],
                   [0.0259040371, 0.7827717662, -0.8086757660]])
    return np.cbrt(rgb @ m1.T) @ m2.T


def linea(nombre: str, carpeta: str) -> str:
    """La línea de una miniatura: «criaturas/031-2» → c031, «iniciales/inicial-agua-3» → inicial-agua."""
    base = re.sub(r'-\d+[a-z]?$', '', nombre)
    return base if carpeta == 'iniciales' else 'c' + base


def medir() -> dict[str, tuple[float, float, float]]:
    """Por línea: su tono dominante (grados), la saturación media de lo que tiene color y su luz media."""
    pixeles: dict[str, list[np.ndarray]] = {}
    for carpeta in ('criaturas', 'iniciales'):
        for f in sorted((MINIATURAS / carpeta).glob('*.webp')):
            im = np.asarray(Image.open(f).convert('RGBA'), dtype=np.float64) / 255
            px = im.reshape(-1, 4)
            px = px[px[:, 3] > 0.9][:, :3]
            # Fuera el blanco del fondo que pudiera quedar en el canto.
            px = px[px.min(axis=1) < 0.97]
            pixeles.setdefault(linea(f.stem, carpeta), []).append(px)
    tonos = {}
    for l, partes in sorted(pixeles.items()):
        lab = oklab(lineal(np.concatenate(partes)))
        a, b = lab[:, 1], lab[:, 2]
        c = np.hypot(a, b)
        peso = np.where(c > 0.03, c, 0)
        if peso.sum() == 0:
            tonos[l] = (0.0, 0.0, round(float(lab[:, 0].mean()), 2))
            continue
        h = np.degrees(np.arctan2((np.sin(np.arctan2(b, a)) * peso).sum(), (np.cos(np.arctan2(b, a)) * peso).sum())) % 360
        tonos[l] = (round(float(h)), round(float(c[c > 0.03].mean()), 3), round(float(lab[:, 0].mean()), 2))
    return tonos


def distancia(a: float, b: float) -> float:
    d = abs(a - b) % 360
    return min(d, 360 - d)


def hash_texto(t: str) -> int:
    """FNV-1a de 32 bits, el mismo de core/brillo.ts: el desempate es estable."""
    h = 0x811C9DC5
    for ch in t:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def anteriores() -> tuple[dict[str, int], dict[str, str]]:
    """Los objetivos y los estilos (A, B o C, core/brillo.ts) que ya hay, para conservarlos."""
    if not SALIDA.exists():
        return {}, {}
    texto = SALIDA.read_text()
    objetivos = {m[0]: int(m[1]) for m in re.findall(r"'([^']+)': \{ tono: -?\d+, objetivo: (\d+)", texto)}
    estilos = {m[0]: m[1] for m in re.findall(r"'([^']+)': \{ tono: -?\d+, objetivo: \d+, estilo: '([ABC])'", texto)}
    return objetivos, estilos


def main() -> None:
    tonos = medir()
    viejos, estilos = ({}, {}) if '--todo' in sys.argv else anteriores()
    uso = {p: 0 for p in PALETA}
    for l, o in viejos.items():
        if l in tonos and o in uso:
            uso[o] += 1
    objetivo: dict[str, int] = {}
    for l, (tono, _, luz) in tonos.items():
        if l in viejos:
            objetivo[l] = viejos[l]
            continue
        lejos = [p for p in PALETA if distancia(p, tono) >= DISTANCIA and (luz >= LUZ_AMARILLO or p not in AMARILLOS)]
        elegido = min(lejos, key=lambda p: (uso[p], (hash_texto(l) + p) % 997))
        uso[elegido] += 1
        objetivo[l] = elegido
    def estilo(l: str) -> str:
        return f", estilo: '{estilos[l]}'" if l in estilos else ''
    filas = '\n'.join(f"  '{l}': {{ tono: {t}, objetivo: {objetivo[l]}{estilo(l)} }}, // saturación {c}, luz {z}" for l, (t, c, z) in tonos.items())
    SALIDA.write_text(f"""// Generado por herramientas/brillo.py: el color de las brillantes de cada línea (core/brillo.ts).
// `tono`, el dominante de sus miniaturas, y `objetivo`, al que se lleva, en grados de OKLab. Se puede
// cambiar un objetivo a mano: el script conserva los que ya hay y solo reparte las líneas nuevas.
// `estilo` (core/brillo.ts): A, el de antes; B, sin poner, el nuevo; C, el nuevo sin tocar lo negro.
// Los elige el autor por línea (2026-12-11: la inicial de fuego, la de antes).
import type {{ EstiloBrillo }} from '../core/brillo';

export const TONO_BRILLO: Readonly<Record<string, {{ tono: number; objetivo: number; estilo?: EstiloBrillo }}>> = {{
{filas}
}};
""")
    print(f'{len(tonos)} líneas → {SALIDA.relative_to(RAIZ)}')
    print('uso de la paleta:', ' '.join(f'{p}:{n}' for p, n in uso.items()))


if __name__ == '__main__':
    main()
