# La lista de ataques propuesta (PLAN-ATAQUES.md, paso 3; 2026-12-02). Unos 150: siete de daño por
# tipo según la plantilla del plan (escalones I a V), uno o dos de estado por tipo, los de clima y
# los comunes especiales (rebote, recarga, prioridad, proteger y curar).
#
# PROPUESTA: los nombres los cambia el autor en la hoja «Ataques» de plan-criaturas.xlsx. Se escribe en
# src/data/ataques.ts (2026-12-04), pero ninguna criatura la aprende todavía (eso es el paso 4) y los
# 23 de hoy siguen con sus números hasta el equilibrio con el simulador (paso 5).
#
# R8: de Pokémon solo se toman los números y las mecánicas (potencia, PP, precisión, probabilidad de
# cada efecto). Los nombres son propios, con toques canarios donde encajan; los 23 ataques que ya
# hay conservan su id y su nombre, y se aprovechan nombres del autor de Leyendas de Iberia.
#
# Uso, desde six-seven-islands/: python3 herramientas/criaturas/ataques.py  (comprueba y resume);
# con «src/data/ataques.ts» detrás, además lo escribe. plan.py añade la hoja «Ataques» al Excel.
import sys

TIPOS = ['comun', 'agua', 'tierra', 'planta', 'aire', 'electrico', 'hielo', 'infernal', 'lucha', 'mental',
         'oscuridad', 'espectral', 'acero', 'roca', 'ancestral', 'bicho', 'veneno']
NOMBRE_TIPO = {'comun': 'Común', 'agua': 'Agua', 'tierra': 'Tierra', 'planta': 'Planta', 'aire': 'Aire',
               'electrico': 'Eléctrico', 'hielo': 'Hielo', 'infernal': 'Infernal', 'lucha': 'Lucha',
               'mental': 'Mental', 'oscuridad': 'Oscuridad', 'espectral': 'Espectral', 'acero': 'Acero',
               'roca': 'Roca', 'ancestral': 'Ancestral', 'bicho': 'Bicho', 'veneno': 'Veneno'}
EST = {'fuerza': 'la Fuerza', 'escudo': 'el Escudo', 'magia': 'la Magia', 'resMagica': 'la Resistencia mágica',
       'celeridad': 'la Celeridad'}

# Los efectos, con la forma de `Efecto` de src/core/modelo.ts. Rebote, recarga y clima (elegidos por el
# autor el 2026-11-30) están en el núcleo desde el 2026-12-04.
def estado(e, p): return {'tipo': 'estado', 'estado': e, 'prob': p}
def cegar(p): return {'tipo': 'cegar', 'prob': p}
def retro(p): return {'tipo': 'retroceso', 'prob': p}
def baja(est, p, c=-1): return {'tipo': 'etapa', 'a': 'objetivo', 'estadistica': est, 'cambio': c, 'prob': p}
def sube(est, p, c=1): return {'tipo': 'etapa', 'a': 'propio', 'estadistica': est, 'cambio': c, 'prob': p}
def drenar(f=0.5): return {'tipo': 'drenar', 'fraccion': f}
def curar(f=0.5): return {'tipo': 'curar', 'fraccion': f}
PROTEGER = {'tipo': 'proteger'}
def rebote(f=1 / 3): return {'tipo': 'rebote', 'fraccion': f}
RECARGA = {'tipo': 'recarga'}
def clima(c): return {'tipo': 'clima', 'clima': c}

A = []  # la lista

def at(tipo, esc, id_, nombre, cat, poder, prec, pp, efectos=(), origen='nuevo', mt=False, prioridad=0, objetivo=None, hoy=None,
       exclusiva=None):
    # exclusiva: la línea inicial que lo aprende (su clave en combate-prueba.ts); nadie más (aprendizaje.py).
    A.append(dict(tipo=tipo, escalon=esc, id=id_, nombre=nombre, categoria=cat, poder=poder, precision=prec, pp=pp,
                  efectos=list(efectos), origen=origen, mt=mt, prioridad=prioridad, objetivo=objetivo, hoy=hoy,
                  exclusiva=exclusiva))

INICIALES = ('agua', 'planta', 'infernal', 'tierra', 'roca', 'electrico')  # las claves de las líneas iniciales
EX = 'existente'   # ya está en el juego: conserva id y nombre
LY = 'Leyendas'    # nombre del autor en Leyendas de Iberia

# ── Común: retroceso; prioridad; bajar Fuerza o Escudo; proteger; curar ──────────────────────────
at('comun', 'I', 'topetazo', 'Topetazo', 'fisico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('comun', 'II', 'dentellada', 'Dentellada', 'fisico', 55, 100, 25, [retro(30)], origen=LY)
at('comun', 'II', 'silbo', 'Silbo', 'magico', 55, 100, 25, [baja('fuerza', 10)])
at('comun', 'III', 'testarazo', 'Testarazo', 'fisico', 70, 100, 20, [retro(20)], origen=LY)
at('comun', 'IV', 'peso-muerto', 'Peso muerto', 'fisico', 90, 100, 15, origen=LY)
at('comun', 'IV', 'algarabia', 'Algarabía', 'magico', 85, 100, 15, [baja('escudo', 10)])
# El máximo común es el de rebote (autor, 2026-11-30): MT para quien lo busque.
at('comun', 'V', 'arremetida', 'Arremetida', 'fisico', 120, 100, 5, [rebote()], mt=True)
at('comun', 'esp', 'estruendo', 'Estruendo', 'magico', 150, 90, 5, [RECARGA], mt=True)
at('comun', 'esp', 'arrancada', 'Arrancada', 'fisico', 40, 100, 30, prioridad=1)
at('comun', 'estado', 'mirada-fija', 'Mirada fija', 'estado', 0, 100, 30, [baja('escudo', 100)], origen=EX, objetivo='rivales', hoy='igual')
at('comun', 'estado', 'barrito', 'Barrito', 'estado', 0, 100, 30, [baja('fuerza', 100)], origen=EX, objetivo='rivales', hoy='igual')
at('comun', 'estado', 'caparazon', 'Caparazón', 'estado', 0, None, 20, [sube('escudo', 100)], origen=EX, hoy='igual')
at('comun', 'estado', 'rodela', 'Rodela', 'estado', 0, None, 10, [PROTEGER], origen=LY)
at('comun', 'estado', 'respiro', 'Respiro', 'estado', 0, None, 10, [curar()])

# ── Agua: bajar Celeridad; uno que cura ───────────────────────────────────────────────────────
at('agua', 'I', 'chapoteo', 'Chapoteo', 'fisico', 40, 100, 35, origen=EX, hoy='30 · 100 · 35')
at('agua', 'I', 'remojon', 'Remojón', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('agua', 'II', 'ola-de-cresta', 'Ola de cresta', 'fisico', 55, 100, 25, [baja('celeridad', 10)], origen=EX, hoy='55 sin efecto')
at('agua', 'II', 'marejada', 'Marejada', 'magico', 55, 100, 25, [baja('celeridad', 10)], origen=LY)
at('agua', 'III', 'golpe-de-mar', 'Golpe de mar', 'fisico', 70, 100, 20, [baja('celeridad', 20)], origen=LY)
at('agua', 'IV', 'resaca', 'Resaca', 'fisico', 85, 100, 15, [baja('celeridad', 10)], origen=LY)
at('agua', 'IV', 'pleamar', 'Pleamar', 'magico', 90, 100, 15, origen=LY)
at('agua', 'V', 'mar-de-fondo', 'Mar de fondo', 'magico', 110, 100, 5, [sube('magia', 100, -2)])
at('agua', 'estado', 'remanso', 'Remanso', 'estado', 0, None, 10, [curar()], origen=LY)
at('agua', 'clima', 'aguacero', 'Aguacero', 'estado', 0, None, 5, [clima('lluvia')])

# ── Tierra: ceguera (arena en los ojos); bajar Celeridad ──────────────────────────────────────
at('tierra', 'I', 'arenazo', 'Arenazo', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('tierra', 'II', 'pisoton', 'Pisotón', 'fisico', 55, 100, 25, [baja('celeridad', 10)], origen=EX, hoy='50 sin efecto')
at('tierra', 'II', 'polvareda', 'Polvareda', 'magico', 55, 100, 25, [cegar(20)], origen=LY)
at('tierra', 'III', 'terronazo', 'Terronazo', 'fisico', 70, 100, 20, [baja('celeridad', 20)], origen=LY)
at('tierra', 'IV', 'molienda', 'Molienda', 'fisico', 85, 100, 15, [cegar(10)], origen=LY)
at('tierra', 'IV', 'temblor', 'Temblor', 'magico', 85, 100, 15, origen=LY, objetivo='rivales')
at('tierra', 'V', 'socavon', 'Socavón', 'fisico', 120, 80, 5)
at('tierra', 'estado', 'compactar', 'Compactar', 'estado', 0, None, 20, [sube('escudo', 100, 2)], origen=LY)
at('tierra', 'clima', 'calima', 'Calima', 'estado', 0, None, 5, [clima('arena')])

# ── Planta: drenar; dormir ────────────────────────────────────────────────────────────────────
at('planta', 'I', 'latigazo-de-musgo', 'Latigazo de musgo', 'fisico', 40, 100, 35, origen=EX, hoy='45 · 100 · 35')
at('planta', 'II', 'varazo', 'Varazo', 'fisico', 60, 100, 25, origen=LY)
at('planta', 'II', 'esporas-de-hoja', 'Esporas de hoja', 'magico', 55, 100, 25, [estado('dormido', 10)], origen=EX, hoy='50 sin efecto')
at('planta', 'III', 'savia-de-drago', 'Savia de drago', 'magico', 70, 100, 20, [drenar()], origen=LY)
at('planta', 'IV', 'pinazo', 'Piñazo', 'fisico', 90, 100, 15, origen=LY)
at('planta', 'IV', 'monteverde', 'Monteverde', 'magico', 85, 100, 15, [estado('dormido', 10)])
at('planta', 'V', 'laurisilva', 'Laurisilva', 'magico', 120, 80, 5)
at('planta', 'estado', 'sopor', 'Sopor', 'estado', 0, 75, 15, [estado('dormido', 100)], origen=LY)

# ── Aire: ceguera (polvo y viento); subir la Celeridad propia; prioridad ──────────────────────
at('aire', 'I', 'rafaga', 'Ráfaga', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('aire', 'II', 'picado', 'Picado', 'fisico', 55, 100, 25, [sube('celeridad', 10)], origen=EX, hoy='55 sin efecto')
at('aire', 'II', 'ventolera', 'Ventolera', 'magico', 55, 100, 25, [cegar(20)], origen=LY)
at('aire', 'III', 'hoz-de-viento', 'Hoz de viento', 'fisico', 70, 100, 20, [sube('celeridad', 20)], origen=LY)
at('aire', 'IV', 'caida-del-guirre', 'Caída del guirre', 'fisico', 90, 100, 15)
at('aire', 'IV', 'alisio', 'Alisio', 'magico', 85, 100, 15, [cegar(10)])
# El máximo de Aire es el de rebote (autor, 2026-11-30).
at('aire', 'V', 'picado-en-barrena', 'Picado en barrena', 'fisico', 120, 100, 5, [rebote()])
at('aire', 'esp', 'aletazo', 'Aletazo', 'fisico', 40, 100, 30, origen=LY, prioridad=1)
at('aire', 'estado', 'revoloteo', 'Revoloteo', 'estado', 0, None, 20, [sube('celeridad', 100, 2)], origen=LY)

# ── Eléctrico: paralizar; subir la Celeridad propia ───────────────────────────────────────────
at('electrico', 'I', 'chispa', 'Chispa', 'magico', 40, 100, 35)
at('electrico', 'II', 'calambrazo', 'Calambrazo', 'fisico', 55, 100, 25, [estado('paralizado', 20)])
at('electrico', 'II', 'descarga', 'Descarga', 'magico', 55, 100, 25, [estado('paralizado', 10)], origen=LY)
at('electrico', 'III', 'arco-voltaico', 'Arco voltaico', 'magico', 70, 100, 20, [estado('paralizado', 20)])
at('electrico', 'IV', 'latigazo-electrico', 'Latigazo eléctrico', 'fisico', 85, 100, 15, [estado('paralizado', 10)])
at('electrico', 'IV', 'tormenta-seca', 'Tormenta seca', 'magico', 90, 100, 15)
at('electrico', 'V', 'relampago', 'Relámpago', 'magico', 120, 80, 5)
at('electrico', 'estado', 'calambre', 'Calambre', 'estado', 0, 90, 20, [estado('paralizado', 100)], origen=LY)
at('electrico', 'estado', 'electrizarse', 'Electrizarse', 'estado', 0, None, 20, [sube('celeridad', 100, 2)])

# ── Hielo: bajar Celeridad; retroceso (no hay congelación) ─────────────────────────────────────
at('hielo', 'I', 'escarcha', 'Escarcha', 'magico', 40, 100, 35, origen=EX, hoy='50 · 100 · 30')
at('hielo', 'II', 'carambano', 'Carámbano', 'fisico', 55, 100, 25, [retro(20)], origen=LY)
at('hielo', 'II', 'aliento-gelido', 'Aliento gélido', 'magico', 55, 100, 25, [baja('celeridad', 10)])
at('hielo', 'III', 'granizada', 'Granizada', 'magico', 70, 100, 20, [baja('celeridad', 20)])
at('hielo', 'IV', 'alud', 'Alud', 'fisico', 90, 100, 15, origen=LY)
at('hielo', 'IV', 'helada-negra', 'Helada negra', 'magico', 85, 100, 15, [baja('celeridad', 10)])
at('hielo', 'V', 'glaciacion', 'Glaciación', 'magico', 120, 80, 5)
at('hielo', 'clima', 'pedrisco', 'Pedrisco', 'estado', 0, None, 5, [clima('granizo')])

# ── Infernal: quemar; cólera (furia) ──────────────────────────────────────────────────────────
at('infernal', 'I', 'soplo-de-brasas', 'Soplo de brasas', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('infernal', 'II', 'orejazo-ardiente', 'Orejazo ardiente', 'fisico', 55, 100, 25, [estado('quemado', 10)], origen=EX, hoy='55 sin efecto')
at('infernal', 'II', 'rescoldo', 'Rescoldo', 'magico', 55, 100, 25, [estado('quemado', 20)], origen=LY)
at('infernal', 'III', 'cornada-ardiente', 'Cornada ardiente', 'fisico', 70, 100, 20, [estado('quemado', 20)], origen=LY)
at('infernal', 'IV', 'colada', 'Colada', 'fisico', 90, 100, 15, origen=LY)
at('infernal', 'IV', 'hoguera', 'Hoguera', 'magico', 85, 100, 15, [estado('quemado', 10)], origen=LY)
at('infernal', 'V', 'lluvia-de-lava', 'Lluvia de lava', 'magico', 120, 80, 5)
at('infernal', 'estado', 'tizne', 'Tizne', 'estado', 0, 85, 15, [estado('quemado', 100)], origen=LY)
at('infernal', 'estado', 'encorajinar', 'Encorajinar', 'estado', 0, 85, 15, [estado('colera', 100)])
at('infernal', 'clima', 'solajero', 'Solajero', 'estado', 0, None, 5, [clima('sol')])

# ── Lucha: retroceso; bajar Escudo; subir la Fuerza propia. Mañas de la lucha canaria ───────────
at('lucha', 'I', 'manotazo', 'Manotazo', 'fisico', 40, 100, 35)
at('lucha', 'II', 'agarron', 'Agarrón', 'fisico', 55, 100, 25, [retro(20)], origen=EX, hoy='50 sin efecto')
at('lucha', 'II', 'desafio', 'Desafío', 'magico', 55, 100, 25, [baja('escudo', 10)])
at('lucha', 'III', 'garabato', 'Garabato', 'fisico', 70, 100, 20, [baja('escudo', 20)])
at('lucha', 'IV', 'cogida-de-cadera', 'Cogida de cadera', 'fisico', 90, 100, 15)
at('lucha', 'IV', 'pique', 'Pique', 'magico', 85, 100, 15, [baja('escudo', 10)])
# El máximo de Lucha es el de recarga (autor, 2026-11-30).
at('lucha', 'V', 'levantada', 'Levantada', 'fisico', 150, 90, 5, [RECARGA])
at('lucha', 'estado', 'saludo-del-terrero', 'Saludo del terrero', 'estado', 0, None, 20, [sube('fuerza', 100), sube('escudo', 100)])

# ── Mental: dormir; ceguera (ilusión); bajar Resistencia mágica ────────────────────────────────
at('mental', 'I', 'ensueno', 'Ensueño', 'magico', 40, 100, 35)
at('mental', 'II', 'palpito', 'Pálpito', 'fisico', 55, 100, 25, [cegar(10)])
at('mental', 'II', 'alarido', 'Alarido', 'magico', 55, 100, 25, [baja('resMagica', 20)], origen=LY)
at('mental', 'III', 'tarantela', 'Tarantela', 'magico', 70, 100, 20, [cegar(20)], origen=LY)
at('mental', 'IV', 'corte-de-ilusion', 'Corte de ilusión', 'fisico', 85, 100, 15)
at('mental', 'IV', 'ofuscacion', 'Ofuscación', 'magico', 90, 100, 15, [baja('resMagica', 10)], origen=LY)
at('mental', 'V', 'trance', 'Trance', 'magico', 120, 80, 5)
at('mental', 'estado', 'arrullo', 'Arrullo', 'estado', 0, 75, 15, [estado('dormido', 100)])
at('mental', 'estado', 'plegaria', 'Plegaria', 'estado', 0, None, 20, [sube('magia', 100), sube('resMagica', 100)], origen=LY)

# ── Oscuridad: ceguera (tinieblas); cólera (provocar); retroceso ───────────────────────────────
at('oscuridad', 'I', 'trastada', 'Trastada', 'fisico', 40, 100, 35, origen=LY)
at('oscuridad', 'II', 'emboscada', 'Emboscada', 'fisico', 55, 100, 25, [retro(20)], origen=LY)
at('oscuridad', 'II', 'mal-de-ojo', 'Mal de ojo', 'magico', 55, 100, 25, [cegar(20)], origen=LY)
at('oscuridad', 'III', 'noche-cerrada', 'Noche cerrada', 'magico', 70, 100, 20, [cegar(20)], origen=LY)
at('oscuridad', 'IV', 'colmillo-sombrio', 'Colmillo sombrío', 'fisico', 90, 100, 15, origen=LY)
at('oscuridad', 'IV', 'penumbra', 'Penumbra', 'magico', 85, 100, 15, [estado('colera', 10)])
at('oscuridad', 'V', 'eclipse', 'Eclipse', 'magico', 120, 80, 5)
at('oscuridad', 'estado', 'chinchar', 'Chinchar', 'estado', 0, 85, 15, [estado('colera', 100)])
at('oscuridad', 'estado', 'tiniebla', 'Tiniebla', 'estado', 0, 90, 15, [cegar(100)], origen=LY)

# ── Espectral: cólera (posesión); dormir; drenar ──────────────────────────────────────────────
at('espectral', 'I', 'estela-fantasma', 'Estela fantasma', 'magico', 40, 100, 35, origen=LY)
at('espectral', 'II', 'zarpa-de-bruma', 'Zarpa de bruma', 'fisico', 55, 100, 25, [estado('colera', 10)])
at('espectral', 'II', 'lamento', 'Lamento', 'magico', 55, 100, 25, [estado('dormido', 10)], origen=LY)
at('espectral', 'III', 'alma-en-pena', 'Alma en pena', 'magico', 70, 100, 20, [drenar()])
at('espectral', 'IV', 'mano-de-bruma', 'Mano de bruma', 'fisico', 90, 100, 15)
at('espectral', 'IV', 'aparecido', 'Aparecido', 'magico', 85, 100, 15, [estado('colera', 10)])
at('espectral', 'V', 'mas-alla', 'Más allá', 'magico', 120, 80, 5)
at('espectral', 'estado', 'poseer', 'Poseer', 'estado', 0, 85, 15, [estado('colera', 100)])

# ── Acero: subir el Escudo propio; retroceso ──────────────────────────────────────────────────
at('acero', 'I', 'trompazo-de-hierro', 'Manotazo de hierro', 'fisico', 40, 100, 35, origen=EX, hoy='35 · 100 · 35')
at('acero', 'II', 'tajo', 'Tajo', 'fisico', 55, 100, 25, [retro(20)], origen=LY)
at('acero', 'II', 'tanido', 'Tañido', 'magico', 55, 100, 25, [sube('escudo', 10)])
at('acero', 'III', 'naife', 'Naife', 'fisico', 70, 100, 20, [retro(20)])
at('acero', 'IV', 'tapazo', 'Tapazo', 'fisico', 90, 100, 15, origen=LY)
at('acero', 'IV', 'fragua', 'Fragua', 'magico', 85, 100, 15, [sube('escudo', 10)])
at('acero', 'V', 'yunque', 'Yunque', 'fisico', 120, 80, 5)
at('acero', 'estado', 'coraza', 'Coraza', 'estado', 0, None, 20, [sube('escudo', 100, 2)], origen=LY)

# ── Roca: retroceso; bajar Celeridad ──────────────────────────────────────────────────────────
at('roca', 'I', 'polvo-de-picon', 'Polvo de picón', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('roca', 'II', 'rodada-de-piedra', 'Rodada de piedra', 'fisico', 55, 100, 25, [retro(20)], origen=EX, hoy='50 sin efecto')
at('roca', 'II', 'lapillo', 'Lapillo', 'magico', 55, 100, 25, [baja('celeridad', 10)])
at('roca', 'III', 'cantazo', 'Cantazo', 'fisico', 70, 100, 20, [retro(20)], origen=LY)
at('roca', 'IV', 'columna-de-basalto', 'Columna de basalto', 'fisico', 90, 100, 15)
at('roca', 'IV', 'bomba-volcanica', 'Bomba volcánica', 'magico', 85, 100, 15, [retro(10)])
at('roca', 'V', 'caida-de-roque', 'Caída de roque', 'fisico', 120, 80, 5)
at('roca', 'clima', 'desprendimiento', 'Desprendimiento', 'estado', 0, None, 5, [clima('desprendimiento')])

# ── Ancestral: subir varias estadísticas propias; cólera. Lo de los antiguos canarios, con respeto ─
at('ancestral', 'I', 'eco-antiguo', 'Eco antiguo', 'magico', 40, 100, 35)
at('ancestral', 'II', 'tabona', 'Tabona', 'fisico', 55, 100, 25, [estado('colera', 10)])
at('ancestral', 'II', 'petroglifo', 'Petroglifo', 'magico', 55, 100, 25, [sube('magia', 10)])
at('ancestral', 'III', 'ira-ancestral', 'Ira ancestral', 'magico', 70, 100, 20, [estado('colera', 20)], origen=LY)
at('ancestral', 'IV', 'magado', 'Magado', 'fisico', 90, 100, 15)
at('ancestral', 'IV', 'tagoror', 'Tagoror', 'magico', 85, 100, 15, [sube('resMagica', 10)])
at('ancestral', 'V', 'voz-de-los-antiguos', 'Voz de los antiguos', 'magico', 120, 80, 5)
at('ancestral', 'estado', 'rito', 'Rito', 'estado', 0, None, 5, [sube(e, 100) for e in ('fuerza', 'escudo', 'magia', 'resMagica', 'celeridad')])

# ── Bicho: drenar; envenenar ──────────────────────────────────────────────────────────────────
at('bicho', 'I', 'chirrido-de-elitros', 'Chirrido de élitros', 'magico', 40, 100, 35, origen=EX, hoy='45 · 100 · 35')
at('bicho', 'II', 'tenaza-de-quitina', 'Tenaza de quitina', 'fisico', 60, 100, 25, origen=EX, hoy='55 sin efecto')
at('bicho', 'II', 'enjambre', 'Enjambre', 'magico', 55, 100, 25, [estado('envenenado', 20)])
at('bicho', 'III', 'jejen', 'Jején', 'magico', 70, 100, 20, [drenar()])
at('bicho', 'IV', 'mandibula-de-escarabajo', 'Mandíbula de escarabajo', 'fisico', 90, 100, 15)
at('bicho', 'IV', 'cochinilla', 'Cochinilla', 'magico', 85, 100, 15, [estado('envenenado', 10)])
at('bicho', 'V', 'plaga-de-langosta', 'Plaga de langosta', 'fisico', 120, 80, 5)
at('bicho', 'estado', 'hilo-de-seda', 'Hilo de seda', 'estado', 0, 95, 20, [baja('celeridad', 100, -2)])

# ── Veneno: envenenar; intoxicar ──────────────────────────────────────────────────────────────
at('veneno', 'I', 'savia-toxica', 'Savia tóxica', 'magico', 40, 100, 35, origen=EX, hoy='40 · 100 · 35')
at('veneno', 'II', 'espina-de-tunera', 'Espina de tunera', 'fisico', 55, 100, 25, [estado('envenenado', 20)])
at('veneno', 'II', 'leche-de-tabaiba', 'Leche de tabaiba', 'magico', 55, 100, 25, [estado('envenenado', 20)])
at('veneno', 'III', 'ponzona', 'Ponzoña', 'magico', 70, 100, 20, [estado('envenenado', 20)], origen=LY)
at('veneno', 'IV', 'colmillo-venenoso', 'Colmillo venenoso', 'fisico', 85, 100, 15, [estado('intoxicado', 10)], origen=LY)
at('veneno', 'IV', 'cienaga-toxica', 'Ciénaga tóxica', 'magico', 90, 100, 15)
at('veneno', 'V', 'marea-toxica', 'Marea tóxica', 'magico', 120, 80, 5)
at('veneno', 'estado', 'toxina', 'Toxina', 'estado', 0, 90, 10, [estado('intoxicado', 100)])

# ── Exclusivos de las iniciales ──────────────────────────────────────────────────────────────
# La de Roca, de desgaste y con química (autor, 2026-12-09: «ataques de stalleo… algo relacionado
# con la química, como una caja radiactiva»): intoxicar sin fallar, blindarse y curarse pegando.
at('veneno', 'estado', 'caja-radiactiva', 'Caja radiactiva', 'estado', 0, None, 10, [estado('intoxicado', 100)], exclusiva='roca')
at('roca', 'estado', 'escudo-de-plomo', 'Escudo de plomo', 'estado', 0, None, 15, [sube('escudo', 100), sube('resMagica', 100)], exclusiva='roca')
at('veneno', 'especial', 'lixiviacion', 'Lixiviación', 'fisico', 80, 100, 10, [drenar()], exclusiva='roca')  # su especial (abajo)
# El ornitorrinco (2026-12-09): es físico y el Eléctrico no tenía de su categoría entre el 55 y el
# disco. El espolón venenoso de los machos de verdad.
at('electrico', 'especial', 'espolon-voltaico', 'Espolón voltaico', 'fisico', 80, 100, 10, [estado('envenenado', 40)], exclusiva='electrico')  # su especial (abajo)
# El V físico del ornitorrinco: no hay otro eléctrico físico de ese escalón (autor, 2026-12-09: que no
# necesite los mágicos). Se lanza al agua cargado, como el ornitorrinco caza. Sin rebote: el autor
# eligió solo dos (tests/lista-ataques.test.ts); falla como los demás del V.
at('electrico', 'V', 'zambullida-electrica', 'Zambullida eléctrica', 'fisico', 120, 80, 5, exclusiva='electrico')

# ── Los especiales: uno por inicial y uno por leyenda (ATAQUES-ESPECIALES.md) ───────────────────
# El autor (2026-12-15): «que tengan algún efecto especial pero tengan algo menos de fuerza… 80 de
# potencia con 10 PP y una probabilidad mayor de la normal de ejercer su efecto secundario,
# relacionado con cómo es el personaje físicamente»; el efecto, al 40 %. Las iniciales lo aprenden al
# llegar a su forma final; la de Roca y la del ornitorrinco ya tenían el suyo (Lixiviación y Espolón
# voltaico, arriba), que pasa a la regla sin cambiar de nivel. `exclusiva`: la línea inicial o, en
# las leyendas, el id de su especie.
at('agua', 'especial', 'mordida-montanera', 'Mordida montañera', 'fisico', 80, 100, 10, [baja('escudo', 40)], exclusiva='agua')
at('planta', 'especial', 'setas-del-delirio', 'Setas del delirio', 'magico', 80, 100, 10, [cegar(40)], exclusiva='planta')
# Las orejas enormes de Mimiflam oyen dónde está el rival: no falla nunca.
at('infernal', 'especial', 'eco-de-brasas', 'Eco de brasas', 'magico', 80, None, 10, [estado('quemado', 40)], exclusiva='infernal')
at('tierra', 'especial', 'torbellino-de-animas', 'Torbellino de ánimas', 'magico', 80, 100, 10, [baja('celeridad', 40)], exclusiva='tierra')
at('hielo', 'especial', 'permafrost', 'Permafrost', 'magico', 80, 100, 10, [baja('celeridad', 40)], exclusiva='c099')  # Hieltitan
at('ancestral', 'especial', 'glifo-alado', 'Glifo alado', 'fisico', 80, 100, 10, [sube('celeridad', 40)], exclusiva='c101')  # Quetzaón
ESPECIAL = (80, 10, 40)  # potencia, PP y probabilidad del efecto (comprobar)

# ── La plantilla: el escalón decide la potencia, el PP y desde qué nivel se aprende ──────────────
ESCALONES = {'I': (40, 40, 35), 'II': (55, 60, 25), 'III': (70, 75, 20), 'IV': (85, 90, 15), 'V': (110, 120, 5)}
DESDE_NIVEL = {'I': 1, 'II': 9, 'III': 18, 'IV': 28, 'V': 40, 'esp': 1, 'estado': 1, 'clima': 18, 'especial': 1}
CLIMAS = {'lluvia': 'Lluvia: Agua ×1,5 e Infernal ×0,5', 'sol': 'Sol: Infernal ×1,5 y Agua ×0,5',
          'arena': 'Tormenta de arena: daña a quien no sea Tierra, Roca ni Acero y sube el Escudo de los de Tierra',
          'granizo': 'Granizo: daña a quien no sea Hielo',
          'desprendimiento': 'Desprendimiento: caen piedras que dañan a quien no sea Roca, y Roca ×1,3'}

def texto_efecto(f):
    t = f['tipo']
    p = lambda s: s if f.get('prob', 100) >= 100 else f"{s} ({f['prob']} %)"
    if t == 'estado':
        verbo = {'quemado': 'Quema', 'dormido': 'Duerme', 'paralizado': 'Paraliza', 'envenenado': 'Envenena',
                 'intoxicado': 'Intoxica', 'colera': 'Enfurece (cólera)'}[f['estado']]
        return p(verbo)
    if t == 'cegar': return p('Ciega')
    if t == 'retroceso': return p('Hace retroceder')
    if t == 'etapa':
        quien = 'tu' if f['a'] == 'propio' else 'del rival'
        verbo = 'Sube' if f['cambio'] > 0 else 'Baja'
        mucho = ' mucho' if abs(f['cambio']) > 1 else ''
        est = EST[f['estadistica']]
        return p(f"{verbo}{mucho} {quien} {est.split(' ', 1)[1]}" if quien == 'tu' else f"{verbo}{mucho} {est} {quien}")
    if t == 'drenar': return 'Recupera la mitad del daño'
    if t == 'curar': return 'Recupera la mitad de tu Vida'
    if t == 'proteger': return 'Te protege este turno'
    if t == 'rebote': return 'Pierdes un tercio del daño que haces'
    if t == 'recarga': return 'El turno siguiente descansa'
    if t == 'clima': return CLIMAS[f['clima']] + ', 5 turnos'
    return t

# Los discos de técnicas (MT; D4, 2026-12-05): unos 20 que casi nadie aprende por nivel, de un tipo
# cada uno. Quién aprende cada uno y su precio están en src/data/tecnicas.ts; una prueba exige que las
# dos listas coincidan.
MT = ['arremetida', 'estruendo', 'aguacero', 'sopor', 'aliento-gelido', 'alud', 'latigazo-electrico', 'tizne',
      'solajero', 'desafio', 'trance', 'mal-de-ojo', 'penumbra', 'mano-de-bruma', 'tapazo', 'coraza',
      'desprendimiento', 'petroglifo', 'enjambre', 'marea-toxica']
for _a in A:
    _a['mt'] = _a['id'] in MT
assert len({a['id'] for a in A if a['mt']}) == len(MT), 'Un MT que no está en la lista'

def texto(a):
    partes = [texto_efecto(f) for f in a['efectos']]
    if a['prioridad']: partes.insert(0, 'Ataca primero')
    if a['objetivo'] == 'rivales': partes.append('a todos los rivales')
    return '; '.join(partes) or '—'

def comprobar():
    """Lo que vigila la propuesta: ids y nombres únicos, plantilla, y los 23 de hoy dentro."""
    errores = []
    ids = [a['id'] for a in A]
    nombres = [a['nombre'] for a in A]
    if len(set(ids)) != len(ids): errores.append('ids repetidos: ' + str({i for i in ids if ids.count(i) > 1}))
    if len(set(nombres)) != len(nombres): errores.append('nombres repetidos: ' + str({n for n in nombres if nombres.count(n) > 1}))
    hoy = ['topetazo', 'mirada-fija', 'chapoteo', 'remojon', 'ola-de-cresta', 'latigazo-de-musgo', 'esporas-de-hoja',
           'soplo-de-brasas', 'orejazo-ardiente', 'barrito', 'rodada-de-piedra', 'polvo-de-picon', 'trompazo-de-hierro',
           'agarron', 'chirrido-de-elitros', 'tenaza-de-quitina', 'savia-toxica', 'escarcha', 'rafaga', 'picado',
           'pisoton', 'arenazo', 'caparazon']
    for i in hoy:
        if i not in ids: errores.append(f'falta el que ya hay: {i}')
    for a in A:
        if a['escalon'] in ESCALONES:
            lo, hi, pp = ESCALONES[a['escalon']]
            con = any(f.get('prob', 0) for f in a['efectos'] if f['tipo'] not in ('rebote',))
            # Con efecto, hasta 10 menos que la plantilla; el V con contrapartida puede ser 110.
            # Los de recarga van a 150 (autor, 2026-11-30): pegan más porque pierdes el turno siguiente.
            tope = 150 if any(f['tipo'] == 'recarga' for f in a['efectos']) else hi
            if not (lo - (10 if con else 0) <= a['poder'] <= tope): errores.append(f"{a['id']}: potencia {a['poder']} fuera del escalón {a['escalon']}")
            if a['pp'] != pp: errores.append(f"{a['id']}: PP {a['pp']} (el escalón {a['escalon']} lleva {pp})")
        if a['escalon'] == 'especial':
            probs = [f['prob'] for f in a['efectos'] if 'prob' in f]
            if (a['poder'], a['pp']) != ESPECIAL[:2] or any(p != ESPECIAL[2] for p in probs) or not a['exclusiva']:
                errores.append(f"{a['id']}: un especial va a {ESPECIAL[0]} de potencia, {ESPECIAL[1]} PP, efecto al {ESPECIAL[2]} % y con dueña")
    for t in TIPOS:
        dano = [a for a in A if a['tipo'] == t and a['escalon'] in ESCALONES]
        cats = {a['categoria'] for a in dano if a['escalon'] in ('II', 'IV')}
        if len(dano) < 7: errores.append(f'{t}: {len(dano)} de daño (faltan)')
        if cats != {'fisico', 'magico'}: errores.append(f'{t}: los escalones II y IV deben tener físico y mágico')
    return errores

def hoja(wb):
    """La hoja «Ataques» de plan-criaturas.xlsx, para que el autor cambie nombres y números."""
    from openpyxl.styles import Alignment, Font, PatternFill
    ws = wb.create_sheet('Ataques')
    cab = ['Tipo', 'Escalón', 'Nombre', 'Id', 'Categoría', 'Potencia', 'Precisión', 'PP', 'Efecto', 'Desde nivel', 'MT', 'Origen', 'Hoy']
    ws.append(cab)
    for c in ws[1]:
        c.font = Font(name='Arial', bold=True, color='FFFFFF')
        c.fill = PatternFill('solid', fgColor='3B2A20')
    for a in A:
        ws.append([NOMBRE_TIPO[a['tipo']], a['escalon'], a['nombre'], a['id'],
                   {'fisico': 'Físico', 'magico': 'Mágico', 'estado': 'Estado'}[a['categoria']],
                   a['poder'] or '—', a['precision'] if a['precision'] is not None else 'no falla', a['pp'], texto(a),
                   DESDE_NIVEL[a['escalon']], 'sí' if a['mt'] else '', a['origen'], a['hoy'] or ''])
    for fila in ws.iter_rows(min_row=2):
        for c in fila: c.font = Font(name='Arial')
    for col, ancho in zip('ABCDEFGHIJKLM', (11, 9, 24, 24, 10, 9, 10, 5, 62, 11, 5, 11, 16)):
        ws.column_dimensions[col].width = ancho
    for fila in ws.iter_rows(min_row=1):
        for c in fila: c.alignment = Alignment(vertical='top', wrap_text=c.column_letter == 'I')
    ws.freeze_panes = 'C2'
    ws.auto_filter.ref = ws.dimensions
    return ws

def js(v):
    """Un valor de Python escrito como en TypeScript: claves sin comillas y cadenas con comilla simple."""
    if isinstance(v, dict): return '{ ' + ', '.join(f'{k}: {js(x)}' for k, x in v.items()) + ' }'
    if isinstance(v, (list, tuple)): return '[' + ', '.join(js(x) for x in v) + ']'
    if isinstance(v, str): return "'" + v.replace('\\', '\\\\').replace("'", "\\'") + "'"
    if v is None: return 'null'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, float) and abs(v - 1 / 3) < 1e-9: return '1 / 3'
    return repr(v)

def ts(ruta):
    """src/data/ataques.ts: la lista con la forma de `Movimiento`, y aparte cuáles son MT."""
    filas = []
    for a in A:
        m = {k: a[k] for k in ('id', 'nombre', 'tipo', 'categoria', 'poder', 'precision', 'pp')}
        if a['prioridad']: m['prioridad'] = a['prioridad']
        if a['objetivo']: m['objetivo'] = a['objetivo']
        if a['efectos']: m['efectos'] = a['efectos']
        filas.append('  ' + js(m) + ',')
    mt = [a['id'] for a in A if a['mt']]
    texto = ('// La lista de ataques (PLAN-ATAQUES.md, paso 3). La escribe herramientas/criaturas/ataques.py:\n'
             '// no se edita a mano; los nombres se cambian allí (o en la hoja «Ataques» del Excel) y se vuelve a\n'
             '// escribir. Qué aprende cada criatura lo genera aprendizaje.py (paso 4); los 23 de hoy mandan con\n'
             '// sus números (src/data/combate-prueba.ts) hasta el equilibrio (paso 5).\n'
             "import type { Movimiento } from '../core/modelo';\n\n"
             'export const ATAQUES: readonly Movimiento[] = [\n' + '\n'.join(filas) + '\n];\n\n'
             '/** Los que se podrán comprar como MT (D4: en la tienda especial de Santa Cruz). */\n'
             'export const ATAQUES_MT: readonly string[] = ' + js(mt) + ';\n\n'
             '/** Los exclusivos de una línea inicial (su clave): nadie más los aprende (tests/aprendizaje.test.ts). */\n'
             'export const ATAQUES_EXCLUSIVOS: Readonly<Record<string, string>> = ' + js({(a['id'] if a['id'].isidentifier() else f"'{a['id']}'"): a['exclusiva'] for a in A if a['exclusiva'] and a['exclusiva'] in INICIALES}) + ';\n\n'
             '/** El especial de cada leyenda (ATAQUES-ESPECIALES.md): solo lo aprende esa especie (tests/aprendizaje.test.ts). */\n'
             'export const ATAQUES_DE_LEYENDA: Readonly<Record<string, string>> = ' + js({(a['id'] if a['id'].isidentifier() else f"'{a['id']}'"): a['exclusiva'] for a in A if a['exclusiva'] and a['exclusiva'] not in INICIALES}) + ';\n\n'
             '/** Los especiales: 80 de potencia, 10 PP y el efecto al 40 % (ATAQUES-ESPECIALES.md). */\n'
             'export const ATAQUES_ESPECIALES: readonly string[] = ' + js([a['id'] for a in A if a['escalon'] == 'especial']) + ';\n\n'
             '/** El escalón de cada uno de daño (I a V): desde qué nivel se puede aprender (tests/aprendizaje.test.ts). */\n'
             'export const ESCALON_ATAQUE: Readonly<Record<string, string>> = ' + js({(a['id'] if a['id'].isidentifier() else f"'{a['id']}'"): a['escalon'] for a in A if a['escalon'] in ESCALONES}) + ';\n')
    with open(ruta, 'w', encoding='utf-8') as f: f.write(texto)

if __name__ == '__main__':
    errores = comprobar()
    por_tipo = {t: sum(1 for a in A if a['tipo'] == t) for t in TIPOS}
    print(f"{len(A)} ataques: {sum(1 for a in A if a['categoria'] != 'estado')} de daño, {sum(1 for a in A if a['categoria'] == 'estado')} de estado o clima;"
          f" {sum(1 for a in A if a['origen'] == EX)} ya existen, {sum(1 for a in A if a['origen'] == LY)} con nombre de Leyendas, {sum(1 for a in A if a['mt'])} MT.")
    print(', '.join(f'{NOMBRE_TIPO[t]} {n}' for t, n in por_tipo.items()))
    if errores:
        print('\n'.join(errores))
        sys.exit(1)
    if len(sys.argv) > 1:
        ts(sys.argv[1])
        print('escrito', sys.argv[1])
