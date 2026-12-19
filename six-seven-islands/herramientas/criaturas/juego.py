# Mete en el juego las criaturas que el autor ya ha subido (conceptos/criaturas/meshy, «PokN.
# Nombre»): aligera cada modelo a public/modelos/criaturas/<id interno>.glb, reduce su imagen y
# escribe src/data/criaturas.ts con sus especies (nombre, tipos, estadísticas de su referencia,
# altura, evolución y ataques). Las iniciales no: siguen en src/data/combate-prueba.ts.
#
# Uso: python3 herramientas/criaturas/juego.py [--solo-datos | --forzar]
# Aligera solo los modelos que aún no están en public/; con --forzar, todos otra vez. Con
# --solo-datos, solo reescribe src/data/criaturas.ts, sin tocar los modelos.
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(__file__))
import plan  # noqa: E402
from estadisticas import BASE  # noqa: E402

RAIZ = plan.RAIZ
SALIDA_MODELOS = os.path.join(RAIZ, 'public', 'modelos', 'criaturas')
SALIDA_INICIALES = os.path.join(RAIZ, 'public', 'modelos', 'iniciales')
SALIDA_DATOS = os.path.join(RAIZ, 'src', 'data', 'criaturas.ts')
ALIGERAR = os.path.join(RAIZ, 'herramientas', 'aligerar-glb.py')

ID_TIPO = {'Común': 'comun', 'Agua': 'agua', 'Tierra': 'tierra', 'Planta': 'planta', 'Aire': 'aire',
           'Eléctrico': 'electrico', 'Hielo': 'hielo', 'Infernal': 'infernal', 'Lucha': 'lucha',
           'Mental': 'mental', 'Oscuridad': 'oscuridad', 'Espectral': 'espectral', 'Acero': 'acero',
           'Roca': 'roca', 'Ancestral': 'ancestral', 'Bicho': 'bicho', 'Veneno': 'veneno'}

# Experiencia que da y facilidad de captura, por quintil de fuerza (como las de relleno: 50 y 200).
POR_QUINTIL = {'Q1': (55, 200), 'Q2': (75, 150), 'Q3': (140, 90), 'Q4': (170, 60), 'Q5': (250, 3)}

# Nivel al que evoluciona cada forma a la siguiente, por línea (número de la lista de referencia).
EVOLUCION = {31: [20], 32: [22], 37: [30], 7: [14, 32], 62: [30], 13: [18, 36], 43: [20], 12: [16, 34], 34: [24], 5: [22, 30], 35: [25], 18: [32, 44], 44: [24],
             9: [20, 32], 38: [15], 29: [14], 54: [22], 11: [16, 30],
             4: [14, 30], 51: [24], 17: [20, 32], 61: [26], 52: [24], 67: [24], 41: [20],
             36: [24], 57: [24],
             # Lote del 2026-12-11: el nivel de su referencia, pero al menos 3 por encima del máximo de su
             # zona (que no salga ya a punto de evolucionar) y la 2.ª, al menos 8 después de la 1.ª.
             50: [32], 56: [36], 3: [26, 34], 39: [26], 68: [31], 25: [26, 36], 10: [27, 35], 20: [39, 49],
             33: [30], 42: [31], 1: [32, 40], 30: [32], 53: [34], 65: [33], 2: [37, 45], 63: [36], 59: [38],
             47: [38], 58: [42], 19: [41, 51], 15: [39, 47],
             # Lote del 2026-12-13 (La Gomera y La Palma), con la misma regla: al menos 3 por encima del máximo de
             # su zona. Silbador (Hermigua y Agulo, Garajonay), duende y bruma (Garajonay): zonas de 38 a 41.
             # El caracol (Valle Gran Rey, 42 a 45 por ahora) y la tea (La Palma, aún sin diseñar) son provisionales.
             6: [44, 52], 49: [48], 14: [44, 52], 46: [44], 48: [53],
             # Lote del 2026-12-18 (subido por el autor), misma regla: 3 por encima del máximo de su zona.
             64: [42], 66: [43], 40: [42], 8: [44, 52], 45: [48], 60: [49], 70: [48], 69: [48]}

# Lo que aprende cada forma lo genera aprendizaje.py (PLAN-ATAQUES.md, paso 4) desde su referencia.
_APRENDE = {}


def aprende(id_forma):
    if not _APRENDE:
        import aprendizaje
        for L in aprendizaje.lineas_del_juego().values():
            for k, i in enumerate(L.ids):
                _APRENDE[i] = L.listas[k]
    return _APRENDE[id_forma]

# Nombres provisionales de las formas que aún no tienen el suyo (el autor los pone).
PROVISIONAL: dict[str, str] = {}


def id_juego(archivo):
    return f'c{archivo}'


def importar_modelo(fila, origen, carpeta=SALIDA_MODELOS):
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, f"{fila['archivo']}.glb")
    subprocess.run([sys.executable, '-I', ALIGERAR, origen, destino], check=True)
    # La imagen puede ser .webp, .png o .jpg (autor, 2026-11-19): se guarda en .webp y reducida.
    # El autor a veces escribe «Pok 44.» y a veces «Pok44.»: se prueban las dos en la imagen.
    bases = {origen[:-4], re.sub(r'/Pok (\d)', r'/Pok\1', origen[:-4]), re.sub(r'/Pok(\d)', r'/Pok \1', origen[:-4])}
    imagenes = [b + ext for b in sorted(bases) for ext in ('.webp', '.png', '.jpg', '.jpeg', '.WEBP', '.PNG', '.JPG', '.JPEG')]
    imagen = next((i for i in imagenes if os.path.exists(i)), None)
    if imagen:
        from PIL import Image
        im = Image.open(imagen)
        im.thumbnail((512, 512))
        im.save(os.path.join(carpeta, f"{fila['archivo']}.webp"), 'WEBP', quality=85)


# Estadísticas, experiencia y captura propias, fuera de su referencia (decisión del autor).
PROPIAS = {
    # Quantum (2026-12-09): «fuerza similar a la de un zeraora (600), rápido y de ataque especial
    # potente». Rara de La Isleta: difícil de capturar, sin ser legendaria.
    '080': dict(base=(85, 70, 75, 130, 90, 150), exp=250, captura=25),
    # Oreps (autor, 2026-12-13: «parece muy fuerte» al principio): Escudo 85 → 78, lo demás de su referencia.
    '012-1': dict(base=(55, 75, 78, 25, 25, 15), exp=55, captura=200),
}


def especie_ts(f, siguiente):
    n = f['n']
    i = ['1.ª', '2.ª', '3.ª'].index(f['forma']) if f['forma'] != 'única' else 0
    vida, fuerza, escudo, magia, res, cel = BASE[f['ref']]
    exp, captura = POR_QUINTIL[f['quintil']]
    propia = PROPIAS.get(f['archivo'])
    if propia:
        vida, fuerza, escudo, magia, res, cel = propia['base']
        exp, captura = propia['exp'], propia['captura']
    tipos = ', '.join(f"'{ID_TIPO[t]}'" for t in f['tipos'].split('/'))
    nombre = PROVISIONAL.get(f['archivo'], f['especie'].strip('«»'))
    ataques = ', '.join(f"{{ nivel: {nv}, movimiento: '{m}' }}" for nv, m in aprende(id_juego(f['archivo'])))
    evo = ''
    if siguiente:
        evo = f", evoluciona: [{{ a: '{id_juego(siguiente)}', nivel: {EVOLUCION[n][i]} }}]"
    # Las legendarias (forma única de quintil 5) llevan la marca: tienen sus propios sonidos
    # (src/core/rango.ts, autor 2026-11-27).
    leyenda = ', legendaria: true' if f['forma'] == 'única' and f['quintil'] == 'Q5' else ''
    return (f"  // Pok{f['orden']}: {f['ref']} ({f['quintil']}, {f['papel']}).\n"
            f"  {{ id: '{id_juego(f['archivo'])}', nombre: '{nombre}', tipos: [{tipos}], "
            f"base: base({vida}, {fuerza}, {escudo}, {magia}, {res}, {cel}), expBase: {exp}, ratioCaptura: {captura}, "
            f"aprende: [{ataques}]{evo}, altura: {f['altura']}, pok: {f['orden']}{leyenda}, descripcion: '' }},")


def main():
    filas = plan.criaturas()
    plan.comprobar(filas)
    listas = [f for f in filas if f['tiene_modelo'] and not f['inicial']]
    por_archivo = {f['archivo']: f for f in filas}
    origenes = {}
    for nombre in os.listdir(plan.CARPETA_AUTOR):
        # Solo «PokN. Nombre.glb»: las del ornitorrinco («Pok X. …») se importaron a mano.
        numero = re.match(r'Pok\s?(\d+)\.', nombre)
        if nombre.lower().endswith('.glb') and numero:
            origenes[int(numero.group(1))] = os.path.join(plan.CARPETA_AUTOR, nombre)
    # Las formas de las iniciales: solo el modelo, en public/modelos/iniciales (sus estadísticas son
    # propias y las pasará el autor). Las que ya están no se tocan.
    # «--salida <ruta>»: solo escribe los datos ahí (tests/generados.test.ts compara con el del juego).
    salida = sys.argv[sys.argv.index('--salida') + 1] if '--salida' in sys.argv else None
    solo_datos = '--solo-datos' in sys.argv or salida is not None
    for f in filas:
        if solo_datos:
            break
        if f['inicial'] and f['tiene_modelo'] and not os.path.exists(os.path.join(SALIDA_INICIALES, f"{f['archivo']}.glb")):
            importar_modelo(f, origenes[f['orden']], SALIDA_INICIALES)
    entradas, modelos = [], []
    for f in sorted(listas, key=lambda x: x['orden']):
        # Solo las que aún no están en public/ (con --forzar, todas otra vez).
        if not solo_datos and ('--forzar' in sys.argv or not os.path.exists(os.path.join(SALIDA_MODELOS, f"{f['archivo']}.glb"))):
            importar_modelo(f, origenes[f['orden']])
        base_id, _, forma = f['archivo'].partition('-')
        sig = f'{base_id}-{int(forma) + 1}' if forma and f'{base_id}-{int(forma) + 1}' in por_archivo else None
        if sig and not por_archivo[sig]['tiene_modelo']:
            sig = None  # la siguiente forma aún no está: de momento no evoluciona
        entradas.append(especie_ts(f, sig))
        modelos.append(f"  '{id_juego(f['archivo'])}': 'criaturas/{f['archivo']}.glb',")
    ts = ("// GENERADO por herramientas/criaturas/juego.py desde PLAN-CRIATURAS.md: no se edita a mano.\n"
          "// Las criaturas del autor que ya tienen modelo. Estadísticas exactas de su referencia\n"
          "// (herramientas/criaturas/estadisticas.py), altura en metros (ARTE.md, «Escala de las criaturas»).\n\n"
          "import type { Especie, Estadisticas } from '../core/modelo';\n\n"
          "const base = (vida: number, fuerza: number, escudo: number, magia: number, resMagica: number, celeridad: number): Estadisticas => ({\n"
          "  vida,\n  fuerza,\n  escudo,\n  magia,\n  resMagica,\n  celeridad,\n});\n\n"
          "export const ESPECIES_CRIATURAS: readonly Especie[] = [\n" + '\n'.join(entradas) + "\n];\n\n"
          "/** El modelo de cada una, en public/modelos/. */\n"
          "export const MODELO_CRIATURA: Readonly<Record<string, string>> = {\n" + '\n'.join(modelos) + "\n};\n")
    with open(salida or SALIDA_DATOS, 'w', encoding='utf-8') as fh:
        fh.write(ts)
    print(f'{len(listas)} criaturas en el juego: ' + ', '.join(PROVISIONAL.get(f["archivo"], f["especie"]) for f in listas))
    # Y sus miniaturas del Equipo (D8), desde la imagen que se acaba de dejar junto a cada modelo, y
    # con ellas el color de las brillantes de las líneas nuevas (brillo.py).
    if not solo_datos:
        herramientas = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
        subprocess.run([sys.executable, os.path.join(herramientas, 'miniaturas.py')], check=True)
        subprocess.run([sys.executable, os.path.join(herramientas, 'brillo.py')], check=True)


if __name__ == '__main__':
    main()
