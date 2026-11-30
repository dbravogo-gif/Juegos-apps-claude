# Generador de la isla 4, Tenerife (2026-11-30; ISLA-4.md): dibuja cada zona con rectángulos y
# caminos y escribe src/data/isla4.ts con el mapa, los personajes y a qué sala lleva cada puerta.
# Fase 1: Santa Cruz (la llegada en barco desde Agaete), La Laguna y los montes de Anaga, la primera
# rama, la del norte. Las zonas están donde están en la isla de verdad: La Laguna, al noroeste de
# Santa Cruz y más arriba; Anaga, al noreste, entre los dos mares.
# Uso, desde six-seven-islands/: python3 herramientas/isla4.py src/data/isla4.ts
import sys

class Z:
    def __init__(s, w, h, relleno='.'):
        s.w, s.h = w, h; s.g = [[relleno]*w for _ in range(h)]; s.puertas = []
    def r(s, x, y, w, h, c):
        for j in range(y, y+h):
            for i in range(x, x+w): s.g[j][i] = c
    def p(s, x, y, c): s.g[y][x] = c
    def borde(s, c='#'):
        s.r(0,0,s.w,1,c); s.r(0,s.h-1,s.w,1,c); s.r(0,0,1,s.h,c); s.r(s.w-1,0,1,s.h,c)
    def camino(s, pts, c=',', ancho=1):
        for (x0,y0),(x1,y1) in zip(pts, pts[1:]):
            if x0==x1:
                for y in range(min(y0,y1), max(y0,y1)+1):
                    for k in range(ancho): s.g[y][x0+k] = c
            else:
                for x in range(min(x0,x1), max(x0,x1)+1):
                    for k in range(ancho): s.g[y0+k][x] = c
    def edificio(s, x, y, w, h, letra, puerta_x, sala):
        s.r(x, y, w, h, letra); s.p(puerta_x, y+h, 'd'); s.puertas.append((puerta_x, y+h, sala))
    def filas(s): return [''.join(f) for f in s.g]

def alturas(z, f):
    """Una fila de dígitos por fila del mapa: f(x, y, letra) da la altura de cada casilla."""
    return [''.join(str(f(x, y, z.g[y][x])) for x in range(z.w)) for y in range(z.h)]

zonas = {}

# 1. Santa Cruz (36 × 28): la capital, donde atraca el barco de Agaete. El mar al este, con el muelle
# y el barco. Para no repetir Las Palmas (ISLA-4.md): casas blancas de balcones, la Rambla con sus
# laureles de Indias de este a oeste, el parque García Sanabria arriba, con su reloj de flores, y la
# plaza de España junto al puerto, con su lago. La carretera de La Laguna sube por arriba a la
# izquierda (x 2..4). Abajo, la parada de la guagua 111 al sur, que aún no sale (fase 3).
z = Z(36, 28, ':'); z.borde('#')
z.r(2, 0, 3, 1, ',')                                            # subida a La Laguna
z.r(28, 0, 8, 28, '~')                                          # el mar, al este
z.r(28, 11, 3, 1, 'P'); z.r(31, 10, 2, 2, 'B')                  # el muelle y el barco de Agaete
z.camino([(2,0),(2,26)], ancho=3)                               # la carretera de La Laguna, de norte a sur
z.camino([(2,6),(27,6)], ancho=2)                               # la Rambla
z.camino([(2,12),(27,12)])                                      # la calle del Castillo
z.camino([(2,19),(27,19)])                                      # la calle de abajo
z.camino([(2,25),(27,25)])                                      # la calle del puerto
z.camino([(26,6),(26,25)], ancho=2)                             # el paseo del mar
for x in (7, 10, 13, 16, 19, 22): z.p(x, 5, 'T'); z.p(x, 8, 'T')   # los laureles de la Rambla
z.r(6, 1, 18, 4, '.')                                           # el parque García Sanabria
for x, y in ((7, 1), (10, 1), (18, 1), (22, 2), (8, 4), (20, 4)): z.p(x, y, 'T')
z.p(14, 2, 'f')                                                 # el reloj de flores
z.edificio(6, 9, 4, 3, 'R', 7, 'refugio-santacruz')
z.edificio(11, 9, 4, 3, 'S', 12, 'tienda-santacruz')
z.edificio(16, 9, 4, 3, 'C', 17, 'casa-santacruz-1')
z.edificio(21, 9, 4, 3, 'C', 22, 'casa-santacruz-2')
z.edificio(6, 15, 4, 4, 'C', 7, 'casa-santacruz-3')
z.r(11, 14, 6, 5, 'M')                                          # el museo de la naturaleza (sin puerta)
z.r(18, 13, 8, 6, '.'); z.r(20, 15, 4, 2, '~')                  # la plaza de España, con su lago
for x, y in ((18, 13), (25, 13), (18, 18), (25, 18)): z.p(x, y, 'T')
z.p(19, 15, 'f')                                                # la fuente del lago
z.edificio(6, 21, 4, 4, 'C', 7, 'casa-santacruz-4')
z.r(12, 21, 6, 3, '.')                                          # una placita con árboles
for x, y in ((12, 21), (17, 21), (14, 23)): z.p(x, y, 'T')
alt = alturas(z, lambda x, y, c: 0 if c == '~' else 1 if x <= 5 and y <= 2 else 0)
zonas['santacruz'] = dict(nombre='Santa Cruz', origen=(0, 0), z=z, alturas=alt, casas='balcones-blanca', arboles='laurel',
                          suelo="{ ':': '#C9C3BA', ',': '#A9A39B' }")

# 2. La Laguna (32 × 26): la ciudad antigua, más arriba y más fresca, con sus calles rectas, que se
# trazaron así hace más de quinientos años. Casas de colores con balcones de madera, la catedral, la
# universidad, el refugio y la tienda, y la plaza del Adelantado con su fuente. Se baja a Santa Cruz
# por abajo (x 28..30), a Anaga por la derecha (y 8..9) y, al oeste, la carretera del Puerto de la
# Cruz está en obras hasta la fase 2.
z = Z(32, 26, ':'); z.borde('#')
z.r(28, 25, 3, 1, ','); z.r(31, 8, 1, 2, ','); z.r(0, 8, 1, 2, ',')   # a Santa Cruz, a Anaga y al Puerto (fase 2)
z.camino([(28,8),(28,25)], ancho=3)                             # la bajada a Santa Cruz
z.camino([(0,8),(31,8)], ancho=2)                               # la calle de La Carrera, de oeste a este
z.camino([(1,15),(27,15)])
z.camino([(1,22),(27,22)])
z.camino([(8,8),(8,22)]); z.camino([(18,8),(18,22)])            # las calles de norte a sur
z.edificio(2, 5, 4, 3, 'C', 3, 'casa-laguna-1')
z.r(10, 2, 6, 6, 'M')                                           # la catedral (sin puerta)
z.edificio(20, 4, 6, 4, 'C', 22, 'universidad-laguna')
z.edificio(2, 12, 4, 3, 'R', 3, 'refugio-laguna')
z.edificio(10, 12, 4, 3, 'S', 11, 'tienda-laguna')
z.edificio(20, 11, 5, 4, 'C', 22, 'casa-laguna-2')
z.edificio(2, 18, 4, 4, 'C', 3, 'casa-laguna-3')
z.r(10, 16, 7, 6, '.'); z.p(13, 18, 'f')                        # la plaza del Adelantado, con su fuente
for x, y in ((10, 16), (16, 16), (10, 21), (16, 21)): z.p(x, y, 'T')
z.edificio(20, 18, 5, 4, 'C', 22, 'casa-laguna-4')
z.r(1, 23, 10, 2, '"')                                          # la vega, con hierba (fuera del camino)
z.p(26, 3, 'Y')                                                 # un drago en el patio del seminario
for x, y in ((4, 2), (7, 3), (17, 2), (27, 5), (13, 10), (26, 12), (26, 19), (14, 24)): z.p(x, y, 'T')
zonas['laguna'] = dict(nombre='La Laguna', origen=(-26, -26), z=z, altura=1, casas='balcones', arboles='laurel',
                       suelo="{ ':': '#C8B9A0', ',': '#B0A089' }")

# 3. Anaga (34 × 28): los montes de laurisilva del noreste, con niebla y caminos estrechos, y las
# salvajes más raras del norte. Se entra por la izquierda (y 12..13, desde La Laguna). La senda sube
# al mirador (desde él se ven las dos costas y el Teide), baja entre dos crestas y llega a la playa
# de Benijo, con los roques en el mar. La hierba corta la senda tres veces (no se esquiva). Por el
# camino, Chinamada: un caserío de casas cueva al pie de la roca. El monte es bosque cerrado: las
# crestas son laureles, no roca pelada (la primera versión parecía tierra seca; 2026-11-30).
z = Z(34, 28, '.'); z.borde('#')
z.r(0, 12, 1, 2, ',')                                           # de La Laguna
z.r(0, 0, 34, 3, '~'); z.r(1, 3, 21, 2, '#'); z.r(22, 3, 11, 2, 'a')   # el mar del norte, los riscos y la playa de Benijo
for x, y in ((24, 1), (27, 1), (30, 2)): z.p(x, y, 'I')         # los roques de Anaga, en el agua
z.r(1, 5, 27, 1, '#')                                           # el borde de los riscos
z.r(13, 8, 6, 10, 'T'); z.r(23, 7, 4, 12, 'T')                  # las dos crestas, de laurisilva
z.r(27, 6, 1, 14, 'T'); z.r(29, 6, 4, 15, 'T'); z.r(29, 5, 4, 1, '#')   # la última bajada, entre el bosque
z.r(4, 18, 9, 4, '#'); z.r(13, 18, 1, 9, '#')                   # la roca de Chinamada
z.camino([(0,12),(10,12)], ancho=2)                             # la senda: entra hacia el este,
z.camino([(10,6),(10,13)], ancho=2)                             # sube al mirador,
z.camino([(10,6),(20,6)])                                       # sigue por la loma,
z.camino([(20,6),(20,21)], ancho=2)                             # baja entre las crestas
z.camino([(20,20),(28,20)], ancho=2)                            # y cruza al este,
z.camino([(28,5),(28,21)])                                      # hasta la playa, por un paso estrecho
z.p(15, 5, 'g')                                                 # el mirador
z.p(29, 9, '.')                                                 # el claro del guarda, en el bosque
z.camino([(2,13),(2,24)]); z.camino([(2,24),(11,24)])           # el desvío a Chinamada
z.r(3, 22, 10, 3, ':')
z.r(5, 20, 3, 2, 'J'); z.p(6, 22, 'd'); z.puertas.append((6, 22, 'casa-cueva-chinamada-1'))
z.r(9, 20, 3, 2, 'J'); z.p(10, 22, 'd'); z.puertas.append((10, 22, 'casa-cueva-chinamada-2'))
z.r(7, 6, 2, 12, '"')                                           # la hierba que corta la entrada
z.r(19, 13, 4, 3, '"')                                          # la de entre las crestas
z.r(24, 19, 2, 8, '"')                                          # y la de la bajada
z.r(15, 21, 4, 4, '"'); z.r(1, 15, 1, 6, '"')
import random as _r
_g = _r.Random(4)
for _ in range(110):
    x, y = _g.randrange(1, 33), _g.randrange(6, 27)
    if z.g[y][x] == '.' and (x, y) != (29, 9): z.p(x, y, 'T')   # la laurisilva
# El mar y la playa, abajo; los riscos de la costa y el borde, un escalón por encima de la senda, y
# las crestas, dos. La senda baja a la playa de uno en uno. Delante de la playa, la orilla de piedra
# va a ras de la arena: con los riscos altos, la playa no se veía desde la senda (2026-11-30).
alt = alturas(z, lambda x, y, c: 0 if c in '~aI' or (y == 5 and x >= 22) else 3 if c == '#' and 0 < x < 33 and 5 < y < 27 else 2 if c in '#g' else 1)
zonas['anaga'] = dict(nombre='Anaga', origen=(6, -30), z=z, alturas=alt, hierba=True, arboles='laurel', clima='niebla', flora='laurisilva',
                      suelo="{ '.': '#54804A', ',': '#9A8462', ':': '#8C7B5E' }", nota_suelo='El monte: hierba de sombra, verde oscuro, y la senda de tierra húmeda.')

# Toda la isla, desplazada para que no haya coordenadas negativas (la silueta entera cabe). Las fases
# siguientes crecen al oeste y al sur: si cambia, las partidas guardadas se reubican (reubicar).
DESPLAZAMIENTO = 36
DESPLAZAMIENTO_Y = 34
for v in zonas.values(): v['origen'] = (v['origen'][0] + DESPLAZAMIENTO, v['origen'][1] + DESPLAZAMIENTO_Y)

# La costa del noreste de Tenerife, solo el trozo construido (como en Gran Canaria, crece con cada
# fase): en casillas, sin desplazar. El mar de Santa Cruz y el del norte de Anaga quedan fuera; al
# oeste de La Laguna, tierra hacia el Puerto de la Cruz, para que su carretera no dé al mar.
SILUETA = [(-34.5,-26.5),(5.5,-26.5),(5.5,-27.5),(39.5,-27.5),(39.5,-2.5),(27.5,-2.5),(27.5,27.5),
           (-0.5,27.5),(-0.5,-0.5),(-34.5,-0.5)]
mover = lambda pts: [(x + DESPLAZAMIENTO, y + DESPLAZAMIENTO_Y) for x, y in pts]
SILUETA = mover(SILUETA)

PERSONAJES = {
 'santacruz': [
   "{ id: 'marinero-santacruz', x: 27, y: 10, mira: 'e', frase: 'Este barco va y viene de Agaete.' }",
   "{ id: 'guia-santacruz', x: 24, y: 5, mira: 's', frase: 'Para subir a La Laguna, coge la carretera de la izquierda, la que sale junto al parque.' }",
   "{ id: 'paseante-rambla', x: 12, y: 5, mira: 's', entrenador: { vision: 2, obligatorio: false }, frase: 'Paseo por la Rambla todas las tardes, a la sombra de los laureles. ¿Me acompañas con un combate?' }",
   "{ id: 'pescador-darsena', x: 27, y: 20, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'En la dársena pican las mejores criaturas de la isla. ¡Mira lo que he sacado hoy!' }",
   "{ id: 'vecina-santacruz', x: 14, y: 13, mira: 's', frase: 'Por la noche, la Rambla huele a flores. Y en carnaval no se puede ni pasar.' }",
   "{ id: 'nino-santacruz', x: 22, y: 18, mira: 'n', frase: '¡En carnaval esta plaza se llena de comparsas! Yo voy de criatura de agua.' }",
   # La guagua 111 al sur (fase 3): el conductor espera en la parada.
   "{ id: 'conductor-guagua', x: 3, y: 26, mira: 'n', frase: 'La guagua 111 baja al sur por la autopista, hasta Los Cristianos. Hoy no sale: están arreglando la carretera.' }",
 ],
 'laguna': [
   "{ id: 'guia-laguna', x: 16, y: 7, mira: 's', frase: 'Esta es la catedral de La Laguna. La ciudad entera es patrimonio de la humanidad.' }",
   "{ id: 'estudiante-laguna', x: 22, y: 10, mira: 'n', entrenador: { vision: 2, obligatorio: false }, frase: 'Estudio criaturas en la universidad. ¡Hoy toca práctica de campo contigo!' }",
   "{ id: 'paseante-laguna', x: 9, y: 18, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Las calles de aquí son rectas: no hay donde esconderse de un combate.' }",
   "{ id: 'tuno-laguna', x: 19, y: 16, mira: 'o', entrenador: { vision: 1, obligatorio: false }, frase: '¡La tuna de la universidad nunca pierde una ronda! Ni un combate.' }",
   "{ id: 'vecino-laguna', x: 6, y: 16, mira: 's', frase: 'Aquí siempre hace más fresco que en Santa Cruz. Llévate chaqueta, que en La Laguna llueve cuando quiere.' }",
   # La carretera del Puerto de la Cruz, en obras hasta la fase 2.
   "{ id: 'obrero-laguna-1', x: 1, y: 8, mira: 'e', frase: 'La carretera del Puerto de la Cruz está en obras. Vuelve en unos días.' }",
   "{ id: 'obrero-laguna-2', x: 1, y: 9, mira: 'e', frase: 'Por aquí no se pasa hasta que terminemos. Mientras, sube a Anaga: merece la pena.' }",
 ],
 'anaga': [
   "{ id: 'excursionista-anaga', x: 12, y: 10, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Con esta niebla, el monte parece de otro mundo. Las criaturas de aquí no salen en ningún otro sitio.' }",
   "{ id: 'buscador-anaga', x: 19, y: 9, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Busco las criaturas raras de la laurisilva. ¡Tú tienes cara de haber visto alguna!' }",
   "{ id: 'pastor-anaga', x: 22, y: 19, mira: 's', entrenador: { vision: 2, obligatorio: false }, frase: 'Mis cabras conocen cada vereda de Anaga. Mis criaturas, cada truco.' }",
   "{ id: 'guarda-anaga', x: 29, y: 9, mira: 'o', entrenador: { vision: 1, obligatorio: false }, frase: 'Soy el guarda del monte. A la playa de Benijo solo baja quien sabe respetar la laurisilva.' }",
   "{ id: 'vecina-chinamada', x: 8, y: 23, mira: 's', frase: 'En Chinamada vivimos dentro de la roca, como los antiguos. Solo se llega andando.' }",
   "{ id: 'banista-benijo', x: 25, y: 4, mira: 'n', frase: 'Esos roques del agua son los de Anaga. Al atardecer se ponen rojos.' }",
 ],
}
OBJETOS = {'santacruz': ["{ id: 'superpocion-sanabria', x: 23, y: 1, objeto: 'superpocion' }"],
           'laguna': ["{ id: 'pocion-vega', x: 1, y: 24, objeto: 'pocion' }"],
           'anaga': ["{ id: 'superpocion-chinamada', x: 12, y: 25, objeto: 'superpocion' }", "{ id: 'cubo-benijo', x: 32, y: 3, objeto: 'cubo-blanco' }"]}
LETREROS = {'santacruz': {'14,2': 'Un reloj hecho de flores, en medio del parque.\nY marca la hora de verdad.',
                          '19,15': 'La fuente del lago de la plaza de España.\nCuando el agua está quieta, refleja la ciudad y el cielo.'},
            'laguna': {'13,18': 'La fuente de la plaza del Adelantado.\nLas calles de La Laguna se trazaron rectas hace más de quinientos años, y así siguen.'},
            'anaga': {'15,5': 'Mirador. Desde aquí se ven las dos costas de Anaga.\nY al sur, por encima de las nubes, el Teide.'}}

def bloque(lista, nombre):
    if not lista: return ''
    if len(lista)==1: return f"      {nombre}: [{lista[0]}],\n"
    return f"      {nombre}: [\n" + ''.join(f"        {e},\n" for e in lista) + "      ],\n"

partes=[]; puertas={}
for zid, v in zonas.items():
    z=v['z']; ox,oy=v['origen']
    t=f"    {{\n      id: '{zid}',\n      nombre: '{v['nombre']}',\n      origen: {{ x: {ox}, y: {oy} }},\n      hierbaObligatoria: {'true' if v.get('hierba') else 'false'},\n"
    if v.get('casas'): t+=f"      casas: '{v['casas']}',\n"
    if v.get('flora'): t+=f"      flora: '{v['flora']}',\n"
    if v.get('clima'): t+=f"      clima: '{v['clima']}',\n"
    if v.get('suelo'): t+=f"      // {v.get('nota_suelo', 'La ciudad, adoquinada.')}\n      suelo: {v['suelo']},\n"
    if zid in LETREROS:
        t+="      letreros: {\n"+''.join(f"        '{k}': '{txt.replace(chr(10), chr(92)+'n')}',\n" for k, txt in LETREROS[zid].items())+"      },\n"
    t+=bloque(PERSONAJES.get(zid,[]),'personajes') if PERSONAJES.get(zid) else "      personajes: [],\n"
    t+=bloque(OBJETOS.get(zid,[]),'objetos')
    if v.get('arboles'): t+=f"      arboles: '{v['arboles']}',\n"
    if v.get('alturas'): t+="      alturas: [\n"+''.join(f"        '{f}',\n" for f in v['alturas'])+"      ],\n"
    else: t+=f"      altura: {v['altura']},\n"
    t+="      mapa: [\n"+''.join(f"        '{f}',\n" for f in z.filas())+"      ],\n    },\n"
    partes.append(t)
    if z.puertas: puertas[zid]={f"{x},{y}": sala for (x,y,sala) in z.puertas}

def pu(d):
    s="{\n"
    for zid, m in d.items():
        s+=f"  {zid}: {{ "+", ".join(f"'{k}': '{v}'" for k,v in m.items())+" },\n"
    return s+"}"

ts=("// Isla 4, inspirada en Tenerife (2026-11-30): el mapa por casillas (ISLA-4.md). Lo genera\n"
"// herramientas/isla4.py; las pruebas lo vigilan. Fase 1: Santa Cruz, La Laguna y Anaga.\n"
"// Una letra por casilla, con la leyenda de src/core/mundo.ts. Las coordenadas de personajes y\n"
"// objetos son de su zona: x hacia el este, y hacia el sur. Los interiores van aparte.\n"
"import type { DefIsla } from '../core/mundo';\n\n"
"export const ISLA_4: DefIsla = {\n  id: 'tenerife',\n  inicio: { zona: 'santacruz', x: 29, y: 11 },\n"
"  // El norte, verde y húmedo: cumbres pardas y la hierba alta, verde oscuro, como la laurisilva.\n"
"  colores: {\n    cumbre: '#8A8064',\n    ladoCumbre: '#6A604A',\n    matas: '#4E7A3A',\n  },\n"
"  // La costa de Tenerife, solo lo construido (herramientas/isla4.py).\n"
"  silueta: [\n"+''.join(f"    [{x}, {y}],\n" for x, y in SILUETA)+"  ],\n"
"  zonas: [\n"+''.join(partes)+"  ],\n};\n\n"
"/** A qué sala lleva cada puerta, por zona y casilla de la puerta (en coordenadas de la zona). */\n"
"export const PUERTAS_ISLA4: Readonly<Record<string, Readonly<Record<string, string>>>> = "+pu(puertas)+";\n")
open(sys.argv[1],'w').write(ts)
for k,v in zonas.items():
    print(k, v['origen'], v['z'].w, 'x', v['z'].h); print('\n'.join(f'{i:2} '+f for i,f in enumerate(v['z'].filas()))); print()
