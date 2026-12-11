#!/usr/bin/env python3
"""El color de las brillantes de cada línea evolutiva (core/brillo.ts; autor, 2026-12-11: «suelen
cambiar todos a colores muy parecidos (azules/amarillos) y el negro nunca cambia»).

Antes, cada línea giraba el tono un ángulo al azar: si casi todas son de tonos cálidos, el giro
las llevaba a casi todas a la misma zona. Ahora:

1. Mide el tono dominante de cada línea en sus miniaturas (todas sus formas juntas), en OKLab,
   que reparte los tonos como los ve el ojo: la media circular pesada por la saturación.
2. Le asigna un tono final de PALETA, lejos del suyo (al menos DISTANCIA grados), sin amarillos
   si es oscura, y repartiendo: en cada línea, el tono final menos usado hasta entonces.
3. Le da un segundo tono para lo negro y gris del estilo B (`negro`): a NEGRO_DISTANCIA grados del
   final, sin amarillos (en lo oscuro salen oliva) y repartiendo igual. Con un solo tono, la B
   salía de un solo color.
4. Le sortea un estilo (A, B o C, core/brillo.ts) entre los que no salen monocromos: con la
   misma matemática que el juego (color_brillo), mide cuánto de la criatura queda de otro color.
5. Escribe `src/data/brillo.ts`. Lo ya asignado se conserva al volver a pasarlo (también lo
   cambiado a mano tras la revisión del autor, como el estilo A, B o C de cada línea); solo las
   líneas nuevas reciben tono.

Uso: python3 herramientas/brillo.py [--todo | --estilos]
     --todo: reparte otra vez tonos y estilos de todas las líneas; --estilos: solo los estilos.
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
# El segundo tono de la B, entre estos grados del final; y, si se puede, a NEGRO_PROPIO grados al
# menos del color de la línea, para que no parezca que solo se cambian de sitio sus colores.
NEGRO_DISTANCIA = (90, 180)
NEGRO_PROPIO = 60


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


def pixeles_lineas() -> dict[str, np.ndarray]:
    """Los píxeles (sRGB, 0-1) de las miniaturas de cada línea, todas sus formas juntas."""
    pixeles: dict[str, list[np.ndarray]] = {}
    for carpeta in ('criaturas', 'iniciales'):
        for f in sorted((MINIATURAS / carpeta).glob('*.webp')):
            im = np.asarray(Image.open(f).convert('RGBA'), dtype=np.float64) / 255
            px = im.reshape(-1, 4)
            px = px[px[:, 3] > 0.9][:, :3]
            # Fuera el blanco del fondo que pudiera quedar en el canto.
            px = px[px.min(axis=1) < 0.97]
            pixeles.setdefault(linea(f.stem, carpeta), []).append(px)
    return {l: np.concatenate(partes) for l, partes in sorted(pixeles.items())}


def medir(pixeles: dict[str, np.ndarray]) -> dict[str, tuple[float, float, float]]:
    """Por línea: su tono dominante (grados), la saturación media de lo que tiene color y su luz media."""
    tonos = {}
    for l, px in pixeles.items():
        lab = oklab(lineal(px))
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


# Los umbrales de TINTE_BRILLO (core/brillo.ts): una prueba exige que sean los mismos.
TINTE = {'gris': (0.02, 0.06), 'negro': (0.1, 0.2), 'negroC': (0.35, 0.55), 'tinteC': 0.06,
         'blanco': (0.85, 0.97), 'tinte': 0.1, 'aclara': 0.1, 'oscuro': (0.25, 0.5)}


def suave(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def rgb_de_oklab(lab: np.ndarray) -> np.ndarray:
    m1 = np.array([[1, 0.3963377774, 0.2158037573], [1, -0.1055613458, -0.0638541728], [1, -0.0894841775, -1.2914855480]])
    m2 = np.array([[4.0767416621, -3.3077115913, 0.2309699292],
                   [-1.2684380046, 2.6097574011, -0.3413193965],
                   [-0.0041960863, -0.7034186147, 1.7076147010]])
    return ((lab @ m1.T) ** 3) @ m2.T


def color_brillo(rgb: np.ndarray, estilo: str, giro: float, tono: float) -> np.ndarray:
    """Lo mismo que colorBrillo (core/brillo.ts), con RGB lineal (n × 3) y ángulos en radianes. Solo
    sirve para elegir estilos: el juego pinta con la de TypeScript."""
    cos, sen = np.cos(giro), np.sin(giro)
    if estilo == 'A':
        k = 0.57735
        r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
        gris = k * (r + g + b) * k * (1 - cos)
        return np.clip(np.stack([r * cos + k * (b - g) * sen + gris, g * cos + k * (r - b) * sen + gris,
                                 b * cos + k * (g - r) * sen + gris], axis=1), 0, 1)
    T = TINTE
    c = estilo == 'C'
    negro, tinte = (T['negroC'], T['tinteC']) if c else (T['negro'], T['tinte'])
    lab = oklab(rgb)
    L, a0, b0 = lab[:, 0], lab[:, 1], lab[:, 2]
    neutro = 1 - suave(*T['gris'], np.hypot(a0, b0))
    oscuro = suave(*negro, L)
    t = neutro * oscuro * (1 - 0.5 * suave(*T['blanco'], L))
    gira = 1 - neutro * (1 - oscuro) if c else 1
    a = a0 + (a0 * cos - b0 * sen - a0) * gira + np.cos(tono) * tinte * t
    b = b0 + (a0 * sen + b0 * cos - b0) * gira + np.sin(tono) * tinte * t
    luz = L if c else L + t * T['aclara'] * (1 - suave(*T['oscuro'], L))
    return np.clip(rgb_de_oklab(np.stack([luz, a, b], axis=1)), 0, 1)


def contraste(rgb: np.ndarray) -> float:
    """Lo que no es de su grupo de color más grande. Los grupos: lo casi sin color (negros, grises y
    blancos) y cada ventana de 90 grados de tono. Cerca de 0, monocroma (el Ravich B de un solo tono:
    todo azul). Es simétrica: un cuerpo negro con detalles rojos cuenta igual que uno verde con
    detalles azules (con lo negro como «otro color», la B de dos tonos salía siempre peor)."""
    lab = oklab(rgb)
    color = np.hypot(lab[:, 1], lab[:, 2]) >= 0.035
    h = np.degrees(np.arctan2(lab[:, 2], lab[:, 1])) % 360
    tramos = np.bincount((h[color] // 30).astype(int), minlength=12)
    ventanas = tramos + np.roll(tramos, -1) + np.roll(tramos, -2)
    return float(1 - max((~color).sum(), ventanas.max()) / len(rgb))


def hash_texto(t: str) -> int:
    """FNV-1a de 32 bits, el mismo de core/brillo.ts: el desempate es estable."""
    h = 0x811C9DC5
    for ch in t:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return h


def anteriores() -> dict[str, dict[str, str]]:
    """Lo que ya hay de cada línea (objetivo, negro y estilo), para conservarlo."""
    if not SALIDA.exists():
        return {}
    return {m[0]: dict(re.findall(r"(\w+): '?(\w+)'?", m[1]))
            for m in re.findall(r"^  '([^']+)': \{ ([^}]*) \}", SALIDA.read_text(), re.M)}


# El estilo de cada línea (autor, 2026-12-11): «ponlos aleatoriamente del A al C, así cambian más,
# pero elimina las posibilidades que parezcan monocromas, como el Ravich B». Se descarta un estilo:
# - monocromo: deja menos de MONOCROMO veces el contraste de la criatura normal (si la normal ya es
#   casi de un solo color, menos de UN_COLOR, no se mira);
# - casi igual a la normal: cambia de color (más de 0,06 en a y b de OKLab) menos del PARECIDA de la
#   criatura (Geods A: solo el 3 %).
# Si no queda ninguno, el de más contraste entre los que cambian; y si ninguno cambia, el que más.
MONOCROMO = 0.5
UN_COLOR = 0.15
PARECIDA = 0.2
# Los que eligió el autor, que el sorteo no toca.
FIJOS = {'inicial-infernal': 'A'}  # «la inicial de fuego antes era mucho mejor»


def estilos_validos(l: str, px: np.ndarray, tono: int, objetivo: int, negro: int) -> list[str]:
    """Los estilos que en esta línea ni salen monocromos ni se quedan casi igual que la normal."""
    rgb = lineal(px)
    lab = oklab(rgb)
    normal = contraste(rgb)
    giro, final = np.radians(objetivo - tono), np.radians(objetivo)
    salida = {'A': color_brillo(rgb, 'A', np.radians(60 + hash_texto(l) % 241), 0),
              'B': color_brillo(rgb, 'B', giro, np.radians(negro)),
              'C': color_brillo(rgb, 'C', giro, final)}
    valor = {e: contraste(s) for e, s in salida.items()}
    cambio = {e: float((np.linalg.norm(oklab(s)[:, 1:] - lab[:, 1:], axis=1) > 0.06).mean()) for e, s in salida.items()}
    cambian = [e for e in 'ABC' if cambio[e] >= PARECIDA]
    validos = [e for e in cambian if normal < UN_COLOR or valor[e] >= MONOCROMO * normal]
    if validos:
        return validos
    if cambian:
        return [max(cambian, key=valor.get)]
    return [max(cambio, key=cambio.get)]


def main() -> None:
    pixeles = pixeles_lineas()
    tonos = medir(pixeles)
    previo = {} if '--todo' in sys.argv else anteriores()
    viejos = {l: int(d['objetivo']) for l, d in previo.items() if 'objetivo' in d}
    negros = {l: int(d['negro']) for l, d in previo.items() if 'negro' in d}
    estilos = {} if '--estilos' in sys.argv else {l: d['estilo'] for l, d in previo.items() if 'estilo' in d}
    uso = {p: 0 for p in PALETA}
    for l, o in viejos.items():
        if l in tonos and o in uso:
            uso[o] += 1
    uso_negro = {p: 0 for p in PALETA}
    for l, o in negros.items():
        if l in tonos and o in uso_negro:
            uso_negro[o] += 1
    objetivo: dict[str, int] = {}
    for l, (tono, _, luz) in tonos.items():
        if l in viejos:
            objetivo[l] = viejos[l]
            continue
        lejos = [p for p in PALETA if distancia(p, tono) >= DISTANCIA and (luz >= LUZ_AMARILLO or p not in AMARILLOS)]
        elegido = min(lejos, key=lambda p: (uso[p], (hash_texto(l) + p) % 997))
        uso[elegido] += 1
        objetivo[l] = elegido
    for l, (tono, _, _) in tonos.items():
        if l in negros:
            continue
        lejos = [p for p in PALETA if p not in AMARILLOS
                 and NEGRO_DISTANCIA[0] <= distancia(p, objetivo[l]) <= NEGRO_DISTANCIA[1]]
        lejos = [p for p in lejos if distancia(p, tono) >= NEGRO_PROPIO] or lejos
        negros[l] = min(lejos, key=lambda p: (uso_negro[p], (hash_texto(l + ':negro') + p) % 997))
        uso_negro[negros[l]] += 1
    for l, (tono, _, _) in tonos.items():
        if l in FIJOS:
            estilos[l] = FIJOS[l]
        elif l not in estilos:
            validos = estilos_validos(l, pixeles[l], tono, objetivo[l], negros[l])
            estilos[l] = validos[hash_texto(l + ':estilo') % len(validos)]

    def estilo(l: str) -> str:
        return f", estilo: '{estilos[l]}'"
    filas = '\n'.join(f"  '{l}': {{ tono: {t}, objetivo: {objetivo[l]}, negro: {negros[l]}{estilo(l)} }}, // saturación {c}, luz {z}" for l, (t, c, z) in tonos.items())
    SALIDA.write_text(f"""// Generado por herramientas/brillo.py: el color de las brillantes de cada línea (core/brillo.ts).
// `tono`, el dominante de sus miniaturas, y `objetivo`, al que se lleva, en grados de OKLab. Se puede
// cambiar un objetivo a mano: el script conserva los que ya hay y solo reparte las líneas nuevas.
// `negro`, el tono de lo negro y gris en el estilo B. `estilo` (core/brillo.ts): A, el de antes; B,
// el nuevo, a dos tonos; C, el nuevo sin tocar lo negro. Sorteado entre los que no salen
// monocromos; se puede cambiar a mano (autor, 2026-12-11).
import type {{ TonosBrillo }} from '../core/brillo';

export const TONO_BRILLO: Readonly<Record<string, TonosBrillo>> = {{
{filas}
}};
""")
    print(f'{len(tonos)} líneas → {SALIDA.relative_to(RAIZ)}')
    print('uso de la paleta:', ' '.join(f'{p}:{n}' for p, n in uso.items()))
    print('segundo tono:', ' '.join(f'{p}:{n}' for p, n in uso_negro.items()))
    print('estilos:', ' '.join(f'{e}:{list(estilos.values()).count(e)}' for e in 'ABC'))


if __name__ == '__main__':
    main()
