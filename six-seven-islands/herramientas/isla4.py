# Generador de la isla 4, Tenerife (2026-11-30; ISLA-4.md): dibuja cada zona con rectángulos y
# caminos y escribe src/data/isla4.ts con el mapa, los personajes y a qué sala lleva cada puerta.
# Fase 1: Santa Cruz (la llegada en barco desde Agaete), La Laguna y los montes de Anaga. Fase 2: el
# Puerto de la Cruz (con el gimnasio de Agua), La Matanza y Tegueste, que cierran la rama del norte.
# Las zonas están donde están en la isla de verdad: La Laguna, al noroeste de Santa Cruz y más
# arriba; Anaga, al noreste; el Puerto, lejos al oeste, en la costa; La Matanza, en las medianías
# entre el Puerto y La Laguna; Tegueste, al norte de La Laguna.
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

DIGITOS = '0123456789abcdefghijklmnopqrstuvwxyz'
def alturas(z, f):
    """Una fila de dígitos por fila del mapa: f(x, y, letra) da la altura de cada casilla (de 10 a 35, de la «a» a la «z»)."""
    return [''.join(DIGITOS[f(x, y, z.g[y][x])] for x in range(z.w)) for y in range(z.h)]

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
z.edificio(11, 9, 4, 3, 'C', 12, 'casa-santacruz-5')
z.edificio(16, 9, 4, 3, 'C', 17, 'casa-santacruz-1')
z.edificio(21, 9, 4, 3, 'C', 22, 'casa-santacruz-2')
z.edificio(6, 15, 4, 4, 'C', 7, 'casa-santacruz-3')
# El centro comercial Meridiano, la única tienda grande del juego (autor, 2026-12-09): los grandes
# almacenes de Meshy, con dos puertas, en un solar de 7 × 5 para que sea mayor que las casas (autor,
# 2026-12-09: «debe ser mayor. Las casas son más grandes»).
z.edificio(11, 13, 7, 5, 'S', 13, 'tienda-santacruz'); z.p(14, 18, 'd'); z.puertas.append((14, 18, 'tienda-santacruz'))
z.r(18, 13, 8, 6, '.'); z.r(20, 15, 4, 2, '~')                  # la plaza de España, con su lago
for x, y in ((18, 13), (25, 13), (18, 18), (25, 18)): z.p(x, y, 'T')
z.p(19, 15, 'f')                                                # la fuente del lago
z.edificio(6, 21, 4, 4, 'C', 7, 'casa-santacruz-4')
z.r(12, 21, 6, 3, '.')                                          # una placita con árboles
for x, y in ((12, 21), (17, 21), (14, 23)): z.p(x, y, 'T')
# El auditorio, junto al mar (Meshy; data/edificios-meshy.ts), sobre el final de la calle del puerto:
# de 8 × 6, para que sea mayor que las casas (autor, 2026-12-09).
z.r(18, 20, 8, 6, 'M')
# La parada de la 111: la marquesina (`Z`) y la guagua aparcada (`&`), junto al conductor (3, 26).
z.p(1, 26, 'Z'); z.r(1, 23, 1, 3, '&')
alt = alturas(z, lambda x, y, c: 0 if c == '~' else 1 if x <= 5 and y <= 2 else 0)
zonas['santacruz'] = dict(nombre='Santa Cruz', origen=(0, 0), z=z, alturas=alt, casas='balcones-blanca', arboles='laurel',
                          suelo="{ ':': '#C9C3BA', ',': '#A9A39B' }")

# 2. La Laguna (32 × 26): la ciudad antigua, más arriba y más fresca, con sus calles rectas, que se
# trazaron así hace más de quinientos años. Casas de colores con balcones de madera, la catedral, la
# universidad, el refugio y la tienda, y la plaza del Adelantado con su fuente. Se baja a Santa Cruz
# por abajo (x 28..30), a Anaga por la derecha (y 8..9) y al Puerto de la Cruz por la izquierda
# (y 8..9). Desde la fase 2, además: arriba, a Tegueste (x 7..8), y por la vega, a La Matanza
# (y 23..24); las dos, cortadas hasta vencer al gimnasio de Agua.
z = Z(32, 26, ':'); z.borde('#')
z.r(28, 25, 3, 1, ','); z.r(31, 8, 1, 2, ','); z.r(0, 8, 1, 2, ',')   # a Santa Cruz, a Anaga y al Puerto
z.r(7, 0, 2, 1, ','); z.r(0, 23, 1, 2, ',')                     # a Tegueste y a La Matanza
z.camino([(7,0),(7,8)], ancho=2)                                # la subida a Tegueste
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
z.r(1, 23, 10, 2, '"')                                          # la vega, con hierba (por ella se va a La Matanza)
z.p(26, 3, 'Y')                                                 # un drago en el patio del seminario
for x, y in ((4, 2), (7, 3), (17, 2), (27, 5), (13, 10), (26, 12), (26, 19), (14, 24)): z.p(x, y, 'T')
z.p(30, 8, 'f')                                                 # una escultura estrecha la salida a Anaga, que vigila la estudiante
# (era un laurel en mitad de la calle y se notaba puesto; probador, 2026-12-10)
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

# 4. El Puerto de la Cruz (36 × 26, fase 2): el pueblo de costa del norte, lejos al oeste. Se llega
# desde La Laguna por la derecha (y 12..13), entre plataneras. En la costa, la playa Jardín, de arena
# negra, las piscinas naturales de roca y el muelle de los pescadores. El gimnasio de Agua, junto a
# las piscinas, con el refugio y la tienda antes (dentro, gimnasio-agua.ts: las regatas). Sale al sur
# (x 11) a La Matanza, cortada hasta vencer al gimnasio.
z = Z(36, 26, ':'); z.borde('#')
z.r(35, 12, 1, 2, ','); z.r(11, 25, 1, 1, ',')                  # de La Laguna y a La Matanza
z.r(0, 0, 36, 4, '~')                                           # el mar del norte
z.r(1, 4, 9, 2, 'a')                                            # la playa Jardín
z.r(11, 4, 24, 2, '#')                                          # la costa de roca
for x in (13, 16, 22): z.r(x, 4, 2, 1, '~')                     # las piscinas naturales, en la roca
z.r(27, 1, 1, 5, 'P')                                           # el muelle de los pescadores
z.camino([(1,6),(34,6)])                                        # el paseo del mar
z.camino([(1,12),(35,12)], ancho=2)                             # la calle mayor, que sigue a La Laguna
z.camino([(1,19),(22,19)])
z.camino([(11,14),(11,25)])                                     # la subida a La Matanza
z.camino([(1,24),(10,24)])
z.edificio(2, 9, 4, 3, 'R', 3, 'refugio-puerto')
z.edificio(7, 9, 4, 3, 'S', 8, 'tienda-puerto')
z.edificio(13, 7, 9, 5, 'G', 17, 'gimnasio-agua')                # el gimnasio de Agua
z.edificio(23, 9, 4, 3, 'C', 24, 'casa-puerto-1')
z.r(2, 14, 8, 4, '.'); z.p(6, 15, 'f')                          # la plaza del Charco
for x, y in ((2, 14), (9, 14), (2, 17), (9, 17)): z.p(x, y, 'T')
z.edificio(13, 15, 4, 4, 'C', 14, 'casa-puerto-2')
z.edificio(18, 15, 4, 4, 'C', 19, 'casa-puerto-3')
z.edificio(2, 21, 4, 3, 'C', 3, 'casa-puerto-4')
z.r(29, 7, 5, 5, 'M')                                           # el castillo de San Felipe, en la costa (Meshy)
for y in range(15, 24):                                         # la finca de plataneras, con hierba entre las filas
    z.r(25, y, 10, 1, 'b' if y % 2 == 0 else '"')
z.r(24, 14, 1, 10, '"'); z.r(24, 14, 11, 1, '"')
alt = alturas(z, lambda x, y, c: 0 if c in '~aP' or y <= 5 else 1 if x >= 28 else 0)
zonas['puerto'] = dict(nombre='Puerto de la Cruz', origen=(-62, -30), z=z, alturas=alt, hierba=False, casas='balcones',
                       suelo="{ ':': '#C7BBA6', ',': '#AE9F88', a: '#4A4542' }", nota_suelo='El pueblo, adoquinado, y la arena negra de la playa Jardín.')

# 5. La Matanza (36 × 22, fase 2): las medianías de viñas en bancales, con sus guachinches, casas de
# comida casera donde se juntan los vecinos. Se entra desde el Puerto (arriba, x 11) y se sale a la
# vega de La Laguna (a la derecha, y 1..2). Un barranco (x 17..19) parte la zona: se baja por los
# bancales del oeste, se cruza por abajo, junto a los guachinches, y se sube por los del este. La
# hierba corta la bajada y la subida.
z = Z(36, 22, ':'); z.borde('#')
z.r(11, 0, 1, 1, ','); z.r(35, 1, 1, 2, ',')                    # del Puerto y a La Laguna
for y in (5, 10, 15):                                           # los muros de los bancales
    z.r(1, y, 16, 1, '='); z.r(20, y, 15, 1, '=')
z.r(17, 1, 3, 15, '-')                                          # el barranco, un cauce seco hundido
z.r(2, 2, 7, 2, 'V'); z.r(2, 7, 7, 2, 'V'); z.r(13, 7, 3, 2, 'V')   # las viñas del oeste
z.r(26, 7, 6, 2, 'V'); z.r(21, 12, 6, 2, 'V')                   # y las del este
z.camino([(11,0),(11,17)])                                      # la bajada por los bancales
z.camino([(11,17),(28,17)], ancho=2)                            # el camino de abajo, por los guachinches
z.camino([(28,1),(28,18)])                                      # la subida por los bancales del este
z.camino([(28,1),(35,1)], ancho=2)                              # y la salida a La Laguna
# La hierba, después de los caminos: si no, el camino la tapa y se esquiva.
z.r(1, 11, 16, 2, '"')                                          # la hierba que corta la bajada
z.r(20, 6, 14, 1, '"'); z.r(20, 7, 6, 2, '"'); z.r(32, 7, 2, 2, '"')   # y la que corta la subida
z.edificio(4, 14, 5, 3, 'C', 6, 'guachinche-matanza-1')
z.edificio(21, 14, 5, 3, 'C', 23, 'guachinche-matanza-2')
z.edificio(21, 1, 4, 3, 'C', 22, 'casa-matanza')
for x, y in ((2, 19), (7, 20), (14, 20), (25, 20), (31, 19), (33, 13), (14, 2), (31, 4)): z.p(x, y, 'T')
# El cauce, a altura 0: los bancales de los lados (de 1 a 4) hacen de paredes y se lee como hondonada.
# Los guachinches (filas 14..16) pisan el muro de la fila 15: van enteros a la altura de su puerta (4).
alt = alturas(z, lambda x, y, c: 0 if c == '-' else 4 if c == 'C' and y >= 14 else (1 if y < 5 else 2 if y < 10 else 3 if y < 15 else 4) + (1 if c == '#' and 0 < x < 35 and 0 < y < 21 else 0))
zonas['matanza'] = dict(nombre='La Matanza', origen=(-62, -4), z=z, alturas=alt, hierba=True, casas='rural', arboles='almendro', flora='laurisilva', vid='espaldera',
                        suelo="{ V: '#6E5038' }", nota_suelo='Bajo las viñas en espaldera, tierra parda: el picón negro es de La Geria.')

# 6. Tegueste (30 × 24, fase 2): el pueblo de campo al norte de La Laguna, el día de su romería: la
# calle mayor sube desde La Laguna (abajo, x 7..8) hasta la plaza de la iglesia, donde espera el mago
# que organiza la fiesta; por la calle de arriba pasan las carretas tiradas por bueyes. A los lados, casas de campo, muros de
# piedra y huertas con hierba. Cierra la rama del norte.
z = Z(30, 24, ':'); z.borde('#')
z.r(7, 23, 2, 1, ',')                                           # de La Laguna
z.r(4, 2, 14, 4, '.')                                           # la plaza
z.r(19, 1, 6, 5, 'M')                                           # la iglesia (sin puerta)
z.camino([(7,6),(7,23)], ancho=2)                               # la calle mayor, la de la romería
z.camino([(7,6),(26,6)], ancho=2)
z.camino([(9,12),(26,12)])
# La romería: tres carretas adornadas (`r`), cada una tras su yunta de bueyes (`y`), en fila hacia la
# iglesia por la calle de arriba. Ocupan solo la fila de arriba: la de abajo se sigue pisando.
for x in (11, 14, 17):
    z.p(x, 6, 'r'); z.p(x + 1, 6, 'y')
z.edificio(10, 9, 4, 3, 'C', 11, 'casa-tegueste-1')
z.edificio(16, 9, 4, 3, 'C', 17, 'casa-tegueste-2')
z.r(22, 8, 6, 4, '"')
z.r(1, 8, 5, 1, '='); z.r(1, 9, 5, 12, '"')                     # la huerta del oeste
z.r(10, 14, 1, 7, '='); z.r(11, 14, 16, 7, '"')                 # y la del este
for x, y in ((4, 2), (17, 2), (4, 5), (17, 5), (27, 4), (2, 22), (13, 22), (27, 16)): z.p(x, y, 'T')
# Un laurel a la salida del sur: el tocador, ya fuera del pueblo, guarda el paso que queda (2026-12-15).
z.p(8, 22, 'T')
# La plaza, de fiesta (probador, 2026-12-02: «no parece de fiesta»): guirnaldas de banderitas entre los
# laureles de las esquinas, por el borde de arriba y cruzadas, y una pareja bailando la isa.
zonas['tegueste'] = dict(nombre='Tegueste', origen=(-26, -50), z=z, altura=1, hierba=False, casas='rural', arboles='laurel', flora='laurisilva',
                         guirnaldas=[(4, 2, 17, 2), (4, 2, 17, 5), (4, 5, 17, 2)])

# 7. Radazul (30 × 22, fase 3): el puerto deportivo al sur de Santa Cruz, la primera parada de la
# guagua 111. No se llega andando: la guagua te deja en la parada (arriba a la izquierda). El paseo
# baja al muelle, con sus pantalanes, el club náutico y el refugio, y al sur, tras la escollera, la
# zona de buceo (`i`): agua somera que se pisa, con salvajes de Agua. Al fondo, la instructora.
z = Z(30, 22, ':'); z.borde('#')
z.r(20, 0, 10, 22, '~')                                         # el mar, al este
for y in (4, 8, 12): z.r(20, y, 6, 1, 'P')                      # los pantalanes del puerto deportivo
z.camino([(3,1),(3,17)], ancho=2)                               # la calle de la parada
z.camino([(3,10),(19,10)], ancho=2)                             # la bajada al puerto
z.camino([(18,2),(18,15)], ancho=2)                             # el paseo del muelle
z.camino([(3,16),(19,16)])                                      # la calle de abajo, hacia la escollera
z.edificio(8, 6, 5, 3, 'C', 10, 'club-radazul')                 # el club náutico
z.edificio(8, 13, 4, 3, 'R', 9, 'refugio-radazul')
z.edificio(13, 13, 4, 3, 'S', 14, 'tienda-radazul')
z.r(20, 15, 1, 7, '#')                                          # la escollera que guarda la zona de buceo
z.r(11, 17, 9, 4, 'i')                                          # la zona de buceo
z.r(1, 18, 9, 3, '"')                                           # el solar de hierba, junto a la parada
for x, y in ((6, 3), (14, 3), (6, 20), (15, 8)): z.p(x, y, 'T')
z.p(1, 1, 'Z'); z.r(1, 4, 1, 3, '&')                            # la parada: marquesina y guagua
alt = alturas(z, lambda x, y, c: 0 if c in '~Pi' or x >= 20 else 1)
zonas['radazul'] = dict(nombre='Radazul', origen=(2, 34), z=z, alturas=alt, hierba=False, casas='balcones-blanca')

# 8. Abades (32 × 24, fase 3): la segunda parada de la guagua, en la costa del sureste, entre
# cardones. El sanatorio, que se construyó para cuidar a enfermos de lepra y nunca llegó a abrir, es
# hoy una ruina sin techo: muros altos de cal (`%`) al fondo, a los lados y en las esquinas, y el de
# delante y los tabiques, de la misma cal pero derrumbados (`^`, bajos para que no tapen a quien
# entra; probador, 2026-12-02: «se lee como muretes de huerta»). Dentro ha crecido la hierba. Alrededor hay
# leyendas, así que es la zona de misterio de la isla; se trata con respeto (ISLA-4.md). La iglesia,
# las casas de los pescadores y la playa. La parada, arriba a la izquierda; la guardesa, en la playa.
z = Z(32, 24, ':'); z.borde('#')
z.r(24, 0, 8, 24, '~'); z.r(21, 2, 3, 20, 'a')                  # el mar y la playa
z.camino([(3,1),(3,12)], ancho=2)                               # la calle de la parada
z.camino([(3,12),(20,12)], ancho=2)                             # el camino a la playa
z.camino([(13,10),(13,11)])                                     # la entrada al sanatorio
z.r(8, 2, 12, 8, '"')                                           # dentro del sanatorio, la hierba
z.r(8, 9, 12, 1, '^')                                           # el muro de delante, derrumbado
z.r(8, 2, 12, 1, '%'); z.r(8, 2, 1, 8, '%'); z.r(19, 2, 1, 8, '%')   # los muros que siguen en pie
z.r(13, 3, 1, 4, '^'); z.r(9, 6, 3, 1, '^'); z.r(15, 5, 3, 1, '^')   # tabiques de lo que fueron salas
z.p(13, 9, ':')                                                 # el hueco de la puerta
z.r(9, 15, 5, 4, 'M')                                           # la iglesia (sin puerta)
z.p(11, 19, 'g')                                                # la placa
z.camino([(5,20),(20,20)])
z.edificio(16, 15, 4, 3, 'C', 17, 'casa-abades-1')
z.camino([(17,19),(17,20)])                                     # de la puerta de la casa al camino de abajo
# Tuneras sueltas, del sur seco (las peñas sueltas salían a veces como cubos grises pelados).
for x, y in ((6, 15), (2, 17), (7, 22), (14, 22), (19, 22), (5, 6), (2, 9)): z.p(x, y, 'U')
z.p(1, 1, 'Z'); z.r(1, 4, 1, 3, '&')                            # la parada: marquesina y guagua
z.p(7, 1, 'U')                                                  # una tunera cierra la parada contra el muro: el cofrade vigila la calle
alt = alturas(z, lambda x, y, c: 0 if c in '~a' or x >= 21 else 1)
zonas['abades'] = dict(nombre='Abades', origen=(0, 60), z=z, alturas=alt, hierba=False, casas='majorera')

# 9. Buzanada (26 × 20, fase 3): el pueblo pequeño del interior de Arona, la tercera parada de la
# guagua, de paso hacia el sur. Refugio y tienda, la plaza, huertas de tomateros con hierba y un
# corral de cabras entre tuneras. La parada, arriba a la izquierda; el pastor, junto al corral.
z = Z(26, 20, ':'); z.borde('#')
z.camino([(3,1),(3,14)], ancho=2)                               # la calle de la parada
z.camino([(3,9),(22,9)], ancho=2)                               # la calle mayor
z.edificio(7, 5, 4, 3, 'R', 8, 'refugio-buzanada')
z.edificio(12, 5, 4, 3, 'S', 13, 'tienda-buzanada')
z.edificio(17, 5, 4, 3, 'C', 18, 'casa-buzanada')
z.r(7, 12, 6, 3, '.'); z.p(9, 13, 'Y')                          # la plaza, con su drago
z.r(15, 12, 9, 6, '"')                                          # las huertas de tomateros
z.r(1, 16, 9, 3, '=')                                           # el corral, de piedra
z.r(2, 17, 7, 1, ':')
for x in (3, 5, 7): z.p(x, 17, 'A')                             # las cabras
for x, y in ((22, 2), (1, 3), (12, 2), (24, 14), (13, 17)): z.p(x, y, 'U')
z.p(1, 1, 'Z'); z.r(1, 4, 1, 3, '&')                            # la parada: marquesina y guagua
alt = alturas(z, lambda x, y, c: 2)
zonas['buzanada'] = dict(nombre='Buzanada', origen=(-40, 60), z=z, alturas=alt, hierba=False, casas='rural', flora='seca')

# 10. Los Cristianos (34 × 24, fase 4): el puerto del sur, donde termina la guagua 111. El muelle con
# el barco a la siguiente isla (no sale hasta terminar Tenerife), la playa, el paseo con palmeras, el
# refugio y la tienda. La parada, arriba a la izquierda. Desde aquí se sube al Teide (fase 4).
z = Z(34, 24, ':'); z.borde('#')
z.r(0, 18, 34, 6, '~'); z.r(12, 15, 20, 3, 'a')                  # el mar del sur y la playa
z.r(4, 15, 2, 7, 'P'); z.r(6, 20, 2, 2, 'B')                    # el muelle y el barco
z.camino([(3,1),(3,14)], ancho=2)                               # la calle de la parada
z.camino([(1,13),(32,13)], ancho=2)                             # el paseo marítimo
z.camino([(3,7),(30,7)])                                        # la calle de arriba
z.edificio(7, 3, 4, 3, 'C', 8, 'casa-cristianos-1')
z.edificio(14, 3, 4, 3, 'C', 15, 'casa-cristianos-2')
z.edificio(7, 9, 4, 3, 'R', 8, 'refugio-cristianos')
z.edificio(12, 9, 4, 3, 'S', 13, 'tienda-cristianos')
z.edificio(20, 9, 5, 3, 'C', 22, 'casa-cristianos-3')
z.r(26, 9, 6, 3, '"')                                           # un solar con hierba, al este
z.r(0, 9, 1, 2, ','); z.camino([(0,9),(3,9)], ancho=2)          # al oeste, el camino de Los Gigantes
for x in (9, 15, 21, 27): z.p(x, 15, 'T')                       # palmeras en la playa
for x, y in ((24, 2), (29, 4), (2, 10)): z.p(x, y, 'T')
z.p(1, 1, 'Z'); z.r(1, 4, 1, 3, '&')                            # la parada: marquesina y guagua
z.p(19, 12, 'T')                                                # una palmera junto a la casa del este: la surfista vigila la calle
alt = alturas(z, lambda x, y, c: 0 if c in '~aPB' or y >= 15 else 1)
zonas['cristianos'] = dict(nombre='Los Cristianos', origen=(-50, 88), z=z, alturas=alt, hierba=False, casas='balcones-blanca')

# 11. Los Gigantes (32 × 24, fase 4): los acantilados enormes del oeste, que caen a pico sobre el mar,
# con una playa de arena negra a sus pies. Se llega a pie desde Los Cristianos (por la derecha, y
# 17..18). El pueblo, las laderas con hierba y, al norte (x 14..15), la subida a Las Cañadas.
z = Z(32, 24, ':'); z.borde('#')
z.r(31, 17, 1, 2, ','); z.r(14, 0, 2, 1, ',')                   # de Los Cristianos y a Las Cañadas
z.r(0, 0, 4, 24, '~')                                           # el mar, al oeste
# Los acantilados, en escalones hacia el sur: cada escalón enseña su pared a la cámara (de un bloque,
# no se leían; probador, 2026-12-02).
z.r(4, 0, 6, 4, '#'); z.r(4, 4, 5, 4, '#'); z.r(4, 8, 4, 3, '#'); z.r(4, 11, 3, 3, '#')
z.r(4, 14, 3, 8, 'a')                                           # la playa negra a sus pies
z.camino([(7,17),(31,17)], ancho=2)                             # el camino del pueblo, a la playa
z.camino([(14,0),(14,17)], ancho=2)                             # la subida a Las Cañadas
z.edificio(18, 13, 4, 3, 'C', 19, 'casa-gigantes-1')
z.edificio(24, 13, 4, 3, 'C', 25, 'casa-gigantes-2')
z.edificio(18, 19, 4, 3, 'C', 19, 'casa-gigantes-3')
z.r(10, 2, 4, 10, '"'); z.r(16, 2, 6, 8, '"')                   # las laderas con hierba
z.r(14, 5, 2, 2, '"')                                           # la que corta la subida
for x, y in ((24, 3), (27, 7), (11, 20), (28, 21)): z.p(x, y, 'U')
z.p(14, 1, 'I')                                                 # una roca caída en la boca de la senda: el montañero la vigila desde abajo
# (era una tunera sola en el camino y se notaba puesta; probador, 2026-12-10)
alt = alturas(z, lambda x, y, c: 0 if c in '~a' else (9 if x <= 6 else 8 if x == 7 else 7) if c == '#' and 3 < x < 10 else 1 if y >= 13 else 2 if y >= 7 else 3)
zonas['gigantes'] = dict(nombre='Los Gigantes', origen=(-82, 80), z=z, alturas=alt, hierba=True, casas='balcones-blanca')

# 12. Las Cañadas del Teide (40 × 30, fase 4): la subida al Teide. Un desierto de lava y piedras de
# colores dentro de la caldera, con coladas (`L`) que no se pisan, malpaís con criaturas (`;`), conos
# y los roques. Al norte, el Teide: un volcán enorme hecho con el propio relieve (la altura sube
# hasta 9). A su pie, la puerta del Sello (`s`), sellada, con el líder de Agua y la silueta. Se entra
# por abajo (x 22..23, desde Los Gigantes); hay refugio y la guagua del Teide, que baja a Los
# Cristianos.
z = Z(40, 30, '_'); z.borde('#')
z.r(22, 29, 2, 1, ',')                                          # de Los Gigantes
cx, cy = 20, 3                                                  # la cumbre del Teide
for y in range(1, 14):
    for x in range(1, 39):
        if ((x - cx) ** 2 + ((y - cy) * 1.6) ** 2) ** 0.5 < 13: z.p(x, y, '#')
z.camino([(22,29),(22,15)], ancho=2)                            # la subida por la caldera
z.camino([(8,22),(23,22)], ancho=2)                             # al refugio y a la guagua
z.camino([(20,15),(23,15)]); z.camino([(20,12),(20,15)])        # hasta la puerta
z.p(20, 11, 's')                                                # la puerta del Sello, en la falda del Teide
z.p(20, 12, 'd'); z.puertas.append((20, 12, 'teide-vestibulo'))  # se entra al corazón del Teide (TEIDE-Y-LIGA.md)
z.edificio(9, 18, 5, 3, 'R', 11, 'refugio-canadas')
for x, y, w, h in ((3, 15, 5, 2), (27, 18, 6, 2), (13, 25, 6, 2), (30, 24, 5, 3)): z.r(x, y, w, h, 'L')   # coladas
z.r(25, 15, 10, 2, ';'); z.r(24, 20, 2, 7, ';'); z.r(2, 24, 9, 4, ';'); z.r(19, 17, 3, 3, ';')   # malpaís
for x, y in ((27, 22), (29, 22), (31, 21)): z.p(x, y, 'I')      # los roques
for x, y in ((6, 20), (35, 20), (16, 27)): z.p(x, y, 'Q')       # conos
def h_canadas(x, y, c):
    d = ((x - cx) ** 2 + ((y - cy) * 1.6) ** 2) ** 0.5
    if c == '#' and d < 13: return max(4, min(9, int(9 - d * 0.4)))
    return 3
z.p(7, 21, 'Z'); z.r(4, 22, 3, 1, '&')                          # la parada de la guagua del Teide
# La estación de abajo del teleférico (TEIDE-Y-LIGA.md), al este de la falda: sube a la cumbre cuando
# Chano ha huido por dentro del Teide. El modelo es de Meshy (data/edificios-meshy.ts).
z.r(31, 8, 5, 4, 'M')
alt = alturas(z, h_canadas)
zonas['canadas'] = dict(nombre='Las Cañadas del Teide', origen=(-90, 50), z=z, alturas=alt, hierba=False, flora='humeda',
                        suelo="{ _: '#B98E6A', ',': '#C9B08A' }", nota_suelo='Piedras de colores: picón ocre y la senda clara. El malpaís, con su rojizo de siempre: oscurecido, no se distinguía de las coladas, que no se pisan.')

# 13. La cumbre del Teide (40 × 22, TEIDE-Y-LIGA.md): solo se llega en teleférico, desde la estación vieja
# (dentro del Teide) o desde Las Cañadas. Una meseta de picón muy por encima del mar de nubes, con la
# estación de arriba al suroeste, el cráter con sus fumarolas en el centro y, en lo más alto, la torre de la
# Liga (`G`, ocho pisos de Meshy apilados). Del cráter salen dos coladas de lava (`L`) que cruzan las
# coladas del este, malpaís con criaturas, y bajan por la ladera hasta perderse en las nubes. Alrededor, las
# laderas de picón (`#`) bajan hasta el mar de nubes (`x`). Un aspirante vigila la explanada de la torre.
# Tras ganar la Liga, Chano espera, arrepentido.
# Autor, 2026-12-15: «la zona de la cumbre es muy pequeña… queda feo que el resto sea así blanco»: crece al
# este (el origen no se mueve: las coordenadas de antes valen) y sube cuatro escalones, para que el mar de
# nubes tape los tejados de abajo.
z = Z(40, 22, '_')
z.r(0, 0, 40, 22, 'x')                                          # el mar de nubes, alrededor
z.r(1, 0, 34, 20, '#')                                          # las laderas de picón
z.r(3, 1, 28, 17, '_')                                          # la meseta
z.r(4, 12, 5, 4, 'M')                                           # la estación de arriba del teleférico
z.camino([(4,16),(13,16)], ancho=2); z.camino([(12,16),(12,10)], ancho=2)   # de la estación a la explanada de la torre
z.r(9, 0, 7, 4, '#')                                            # el pico, detrás de la torre
z.edificio(10, 4, 5, 5, 'G', 12, 'liga-vestibulo')              # la torre de la Liga, con la puerta al sur
z.r(16, 3, 6, 6, ';')                                           # el cráter: picón caliente con criaturas
for x, y in ((17, 4), (20, 5), (18, 7)): z.p(x, y, 'Q')         # las fumarolas
z.r(18, 5, 2, 2, 'L')                                           # el lago de lava del corazón del cráter (con el charco de Meshy)
for x, y in ((5, 4), (16, 15), (21, 12), (11, 9), (13, 9)): z.p(x, y, 'I')   # dos, a los lados de la puerta
z.p(3, 8, 'g')                                                  # el mirador del oeste: las otras islas
# Las coladas del este: dos lenguas de lava que salen del cráter y bajan por la ladera, con malpaís entre ellas.
z.r(24, 9, 6, 6, ';')
for x in range(23, 35): z.p(x, 4 + (x - 23) // 5, 'L')         # la colada del norte, que rebosa del cráter
for x in range(23, 35): z.p(x, 7 + (x - 23) // 3, 'L')         # la del sur, que baja más
z.camino([(21,15),(30,15)])                                     # la senda que bordea las coladas
for x, y in ((26, 2), (29, 6), (27, 16)): z.p(x, y, 'I')        # roques
z.p(28, 12, 'Q')                                                # un cono que humea
def h_cumbre(x, y, c):
    if c == 'x': return 6
    if c == '#' and 9 <= x <= 15 and y <= 3: return 13          # el pico
    if c in '#L':
        # Las laderas: un escalón menos por casilla desde la meseta, hasta perderse en las nubes.
        d = min(max(3 - x, x - 30, 1 - y, y - 17, 0), 3)
        if d > 0: return 11 - d
    return 12 if y <= 10 else 11
alt = alturas(z, h_cumbre)
zonas['cumbre'] = dict(nombre='La cumbre del Teide', origen=(-90, 24), z=z, alturas=alt, hierba=False, flora='volcan', lava='viva',
                       suelo="{ _: '#A8876A', ',': '#CDBFA8' }", nota_suelo='Picón claro de la cumbre y la senda de lajas; el malpaís del cráter, rojizo.')

# Toda la isla, desplazada para que no haya coordenadas negativas (la silueta entera cabe). Las fases
# siguientes crecen al oeste y al sur: si cambia, las partidas guardadas se reubican (reubicar).
DESPLAZAMIENTO = 94
DESPLAZAMIENTO_Y = 60
for v in zonas.values(): v['origen'] = (v['origen'][0] + DESPLAZAMIENTO, v['origen'][1] + DESPLAZAMIENTO_Y)

# La costa del norte de Tenerife, solo el trozo construido (como en Gran Canaria, crece con cada
# fase): en casillas, sin desplazar. El mar de Santa Cruz, el del norte de Anaga y el del Puerto
# quedan fuera. Al sur de La Matanza y al norte de Tegueste, tierra: los dos están tierra adentro
# (con el mar justo detrás, parecían de costa; 2026-12-02).
# Al sur de Santa Cruz, Radazul y Abades (fase 3) y Los Cristianos (fase 4), con su mar fuera; al
# oeste, Los Gigantes, con el mar al pie de los acantilados, y Las Cañadas, en el centro. Al norte de Las
# Cañadas, la cumbre del Teide, entre pinares.
SILUETA = [(-63.5,-26.5),(-26.5,-26.5),(-26.5,-57.5),(4.5,-57.5),(4.5,-27.5),(39.5,-27.5),(39.5,-2.5),
           (27.5,-2.5),(27.5,27.5),(21.5,33.5),(21.5,84.5),(-16.5,84.5),(-16.5,105.5),(-51.5,105.5),
           (-51.5,103.5),(-78.5,103.5),(-78.5,79.5),(-91.5,79.5),(-91.5,19.5),(-63.5,19.5)]
mover = lambda pts: [(x + DESPLAZAMIENTO, y + DESPLAZAMIENTO_Y) for x, y in pts]
SILUETA = mover(SILUETA)

PERSONAJES = {
 'santacruz': [
   "{ id: 'marinero-santacruz', x: 27, y: 10, mira: 'e', frase: 'Este barco va y viene de Agaete.' }",
   "{ id: 'guia-santacruz', x: 24, y: 5, mira: 's', frase: 'Para subir a La Laguna, coge la carretera de la izquierda, la que sale junto al parque.' }",
   "{ id: 'paseante-rambla', x: 12, y: 4, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Paseo por la Rambla todas las tardes, a la sombra de los laureles. ¿Me acompañas con un combate?' }",
   "{ id: 'pescador-darsena', x: 27, y: 3, mira: 'n', entrenador: { vision: 2, obligatorio: false }, frase: 'En la dársena pican las mejores criaturas de la isla. ¡Mira lo que he sacado hoy!' }",
   "{ id: 'vecina-santacruz', x: 16, y: 18, mira: 's', frase: 'Por la noche, la Rambla huele a flores. Y en carnaval no se puede ni pasar.' }",
   "{ id: 'nino-santacruz', x: 22, y: 18, mira: 'n', frase: '¡En carnaval esta plaza se llena de comparsas! Yo voy de criatura de agua.' }",
   "{ id: 'paseante-auditorio', x: 17, y: 25, mira: 'e', frase: 'El auditorio parece una ola blanca a punto de romper contra el mar. Dentro dan conciertos.' }",
   # La guagua 111 al sur (fase 3): el conductor espera en la parada.
   "{ id: 'conductor-guagua', x: 3, y: 26, mira: 'n', frase: 'La guagua 111 baja al sur por la autopista, parando en cada pueblo, hasta Los Cristianos.' }",
 ],
 'laguna': [
   "{ id: 'guia-laguna', x: 16, y: 7, mira: 's', frase: 'Esta es la catedral de La Laguna. La ciudad entera es patrimonio de la humanidad.' }",
   "{ id: 'paseante-laguna', x: 10, y: 19, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Las calles de aquí son rectas: no hay donde esconderse de un combate.' }",
   "{ id: 'tuno-laguna', x: 15, y: 19, mira: 'o', entrenador: { vision: 1, obligatorio: false }, frase: '¡La tuna de la universidad nunca pierde una ronda! Ni un combate.' }",
   "{ id: 'vecino-laguna', x: 6, y: 16, mira: 's', frase: 'Aquí siempre hace más fresco que en Santa Cruz. Llévate chaqueta, que en La Laguna llueve cuando quiere.' }",
   # Fase 2: el camino viejo de La Matanza, en obras, y la calle de Tegueste, cortada por la romería,
   # hasta vencer al gimnasio de Agua (si no, se llegaba a los entrenadores de después del gimnasio).
   "{ id: 'obrero-laguna-1', x: 1, y: 23, mira: 'e', sin: 'gimnasio4-vencido', frase: 'El camino viejo de La Matanza está en obras. Para ir al oeste, coge la carretera del Puerto.' }",
   "{ id: 'obrero-laguna-2', x: 1, y: 24, mira: 'e', sin: 'gimnasio4-vencido', frase: 'Esto lo terminamos cuando el Puerto tenga campeón. Bueno, eso dice el capataz.' }",
   "{ id: 'romero-laguna-1', x: 7, y: 1, mira: 's', sin: 'gimnasio4-vencido', frase: 'La calle de Tegueste está cortada: estamos preparando la romería. Ve antes al Puerto, que allí hay gimnasio.' }",
   "{ id: 'romero-laguna-2', x: 8, y: 1, mira: 's', sin: 'gimnasio4-vencido', frase: '¡Qué ganas de que empiece la romería! En cuanto pasen las carretas, abrimos.' }",
 ],
 'anaga': [
   # La estudiante de La Laguna espera a la entrada de Anaga, ya fuera de la ciudad (autor, 2026-12-15: ningún
   # entrenador en los pueblos).
   "{ id: 'estudiante-laguna', x: 10, y: 11, mira: 'n', entrenador: { vision: 5, obligatorio: true }, frase: 'Estudio criaturas en la universidad. ¡Hoy toca práctica de campo contigo!' }",
   "{ id: 'excursionista-anaga', x: 11, y: 10, mira: 'n', entrenador: { vision: 4, obligatorio: true }, frase: 'Con esta niebla, el monte parece de otro mundo. Las criaturas de aquí no salen en ningún otro sitio.' }",
   "{ id: 'buscador-anaga', x: 19, y: 9, mira: 'e', entrenador: { vision: 3, obligatorio: true }, frase: 'Busco las criaturas raras de la laurisilva. ¡Tú tienes cara de haber visto alguna!' }",
   "{ id: 'pastor-anaga', x: 21, y: 18, mira: 's', entrenador: { vision: 7, obligatorio: true }, frase: 'Mis cabras conocen cada vereda de Anaga. Mis criaturas, cada truco.' }",
   "{ id: 'guarda-anaga', x: 29, y: 9, mira: 'o', entrenador: { vision: 1, obligatorio: true }, frase: 'Soy el guarda del monte. A la playa de Benijo solo baja quien sabe respetar la laurisilva.' }",
   "{ id: 'vecina-chinamada', x: 8, y: 23, mira: 's', frase: 'En Chinamada vivimos dentro de la roca, como los antiguos. Solo se llega andando.' }",
   # El 2 contra 2 de Chinamada (ONLINE.md, O5): desde que has visto el Sello, dos de tu rama cavan junto a la roca.
   # Miran a la plaza (vista 1) y se van al vencerlos.
   "{ id: 'soldado-chinamada-1', x: 12, y: 22, mira: 'o', uniforme: 'perseguidor', entrenador: { vision: 1, obligatorio: false }, con: 'sello-visto', sin: 'vencido:soldado-chinamada-1' }",
   "{ id: 'soldado-chinamada-2', x: 12, y: 23, mira: 'o', uniforme: 'perseguidor', con: 'sello-visto', sin: 'vencido:soldado-chinamada-1' }",
   "{ id: 'banista-benijo', x: 25, y: 4, mira: 'n', frase: 'Esos roques del agua son los de Anaga. Al atardecer se ponen rojos.' }",
   # Un respiro entre el pastor y el guarda: eran cinco combates seguidos sin curar (probador,
   # 2026-12-10). Cura como una enfermera (curanderos, en src/data/islas.ts).
   "{ id: 'aguadora-anaga', x: 26, y: 22, mira: 'n', frase: 'Bebed de mi fuente, que el monte cansa. El agua de Anaga lo cura todo.' }",
 ],
}
PERSONAJES['puerto'] = [
   "{ id: 'guia-puerto', x: 30, y: 13, mira: 'o', frase: '¡Bienvenido al Puerto de la Cruz! El gimnasio de Agua está junto a las piscinas, en la costa.' }",
   "{ id: 'nadadora-puerto', x: 20, y: 13, mira: 'n', frase: 'Dentro del gimnasio hay piscinas de agua de mar. ¡Y regatas! Yo nunca he ganado ninguna.' }",
   "{ id: 'surfista-jardin', x: 4, y: 4, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'La arena de la playa Jardín es negra: quema los pies, pero las olas son buenísimas.' }",
   "{ id: 'pescador-muelle', x: 29, y: 17, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Desde este muelle salían los barcos cargados de plátanos. Hoy salgo yo, a por criaturas.' }",
   "{ id: 'paseante-charco', x: 7, y: 16, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Vengo a la plaza del Charco a ver pasar a la gente. ¡Y a retar a quien pase!' }",
   "{ id: 'vecina-puerto', x: 5, y: 18, mira: 's', frase: 'Los días claros, desde el paseo se ve el Teide entero, con nieve arriba en invierno.' }",
   # El camino de La Matanza, cortado por la vendimia hasta vencer al gimnasio.
   "{ id: 'vendimiador-puerto', x: 11, y: 24, mira: 'n', sin: 'gimnasio4-vencido', frase: 'Arriba, en La Matanza, estamos de vendimia y el camino está lleno de cajas. Ve antes al gimnasio.' }",
]
PERSONAJES['matanza'] = [
   "{ id: 'vendimiadora-matanza', x: 13, y: 6, mira: 'o', entrenador: { vision: 2, obligatorio: true }, frase: 'Llevo desde el alba cortando uvas. ¡Un combate me despeja!' }",
   "{ id: 'bodeguero-matanza', x: 14, y: 4, mira: 'o', entrenador: { vision: 3, obligatorio: true }, frase: 'Mi vino lo prueban en todos los guachinches de La Matanza. ¿Y mis criaturas? ¡Pruébalas!' }",
   "{ id: 'cantador-matanza', x: 30, y: 4, mira: 'n', entrenador: { vision: 3, obligatorio: true }, frase: 'En el guachinche se canta y se lucha. Hoy toca lo segundo.' }",
   "{ id: 'cazador-matanza', x: 29, y: 3, mira: 'n', entrenador: { vision: 2, obligatorio: true }, frase: 'Mi podenco y yo conocemos cada bancal. Mis criaturas, también.' }",
   "{ id: 'vecina-matanza', x: 9, y: 16, mira: 's', frase: 'Un guachinche es una casa donde se vende el vino de la cosecha, con comida casera. Solo abren unos meses al año.' }",
]
PERSONAJES['tegueste'] = [
   # El mago que organiza la romería: el último entrenador de la rama del norte.
   "{ id: 'mago-tegueste', x: 8, y: 3, mira: 'n', entrenador: { vision: 2, obligatorio: false }, frase: 'Aquí, a la gente del campo nos dicen magos. Y este mago organiza la romería: si quieres verla de cerca, gánatelo.' }",
   "{ id: 'romera-tegueste', x: 5, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: false }, frase: '¡Llevo el traje de maga de mi abuela! Y sus criaturas, que son de las de antes.' }",
   "{ id: 'tocador-tegueste', x: 9, y: 21, mira: 'o', entrenador: { vision: 6, obligatorio: true }, frase: 'Toco el timple en la carreta de mi barrio. ¿Bailas? Mejor, luchamos.' }",
   "{ id: 'vecino-tegueste', x: 12, y: 7, mira: 's', frase: 'En la romería, las carretas van adornadas con flores y frutas, tiradas por bueyes. Y la gente reparte comida a todo el que pasa.' }",
   "{ id: 'nina-tegueste', x: 14, y: 4, mira: 's', frase: '¡Mira la iglesia! Cuando acabe la romería, tiran voladores desde la plaza.' }",
   "{ id: 'maga-tegueste', x: 16, y: 5, mira: 's', frase: 'De la carreta te dan de todo: papas, pescado salado, vino… ¡Coge, coge, que es romería!' }",
   "{ id: 'boyero-tegueste', x: 20, y: 7, mira: 'o', frase: 'Los bueyes van despacito, que llevan la carreta llena. En la romería nadie tiene prisa.' }",
   "{ id: 'bailador-tegueste', x: 11, y: 3, mira: 'e', frase: 'La isa se baila en filas que se cruzan y se vuelven a juntar. Si pierdes el paso, sonríe y sigue, que nadie se fija.' }",
   "{ id: 'bailadora-tegueste', x: 12, y: 3, mira: 'o', frase: 'Mi abuela aprendió la isa en esta plaza, y yo con ella. Cuando el tocador vuelva a empezar, ¡te toca bailar a ti!' }",
]
PERSONAJES['radazul'] = [
   # La parada: el conductor de la 111, que lleva de vuelta a Santa Cruz y, más adelante, a Abades.
   "{ id: 'conductor-radazul', x: 2, y: 2, mira: 'e', frase: 'Parada de Radazul. La 111 sigue hacia el sur.' }",
   "{ id: 'regatista-radazul', x: 24, y: 4, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: '¿Tú eres quien ganó las regatas del Puerto? ¡Aquí, en el mar de verdad, a ver qué tal!' }",
   "{ id: 'pescadora-escollera', x: 25, y: 8, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Desde la escollera se pescan las criaturas que salen de la zona de buceo. ¡Y a quien pase!' }",
   "{ id: 'buceador-radazul', x: 13, y: 20, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Con las gafas puestas, el fondo se ve como si no hubiera agua. ¡Y mis criaturas también!' }",
   # La instructora de buceo, al fondo de la zona de buceo: vencerla abre la guagua siguiente.
   "{ id: 'instructora-radazul', x: 19, y: 20, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Soy la instructora del club. Aquí abajo viven criaturas que no salen en ningún otro sitio de la isla. Demuéstrame que sabes tratarlas.' }",
   "{ id: 'vecino-radazul', x: 15, y: 11, mira: 'n', frase: 'Los barcos de vela de aquí salen a ver ballenas y delfines. Se ven casi todo el año.' }",
]
PERSONAJES['abades'] = [
   "{ id: 'conductor-abades', x: 2, y: 2, mira: 'e', frase: 'Parada de Abades. Aquí la guagua para poco: a la gente le da respeto.' }",
   "{ id: 'vecina-abades', x: 6, y: 13, mira: 'n', frase: 'El sanatorio se hizo para cuidar a enfermos de lepra, pero nunca llegó a abrir. Hoy quedan las paredes… y las historias que se cuentan de él.' }",
   # Los cofrades vienen a rezar por quienes nunca llegaron; luchan, pero con respeto (ISLA-4.md).
   "{ id: 'cofrade-abades-1', x: 7, y: 3, mira: 'o', entrenador: { vision: 6, obligatorio: true }, frase: 'Venimos cada año a recordar a quienes iban a cuidarse aquí. Si quieres pasar, lucha con respeto.' }",
   "{ id: 'cofrade-abades-2', x: 17, y: 7, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Dicen que de noche se oyen pasos en estas salas vacías. Yo solo oigo el viento… y a mis criaturas.' }",
   "{ id: 'estudiosa-abades', x: 1, y: 20, mira: 'n', entrenador: { vision: 3, obligatorio: false }, frase: 'Recojo las leyendas de Abades para que no se pierdan. Esta la escribo contigo: la del combate junto a la iglesia.' }",
   "{ id: 'pescador-abades', x: 21, y: 7, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'En esta playa se pesca desde siempre. Lo del sanatorio, mejor ni mencionarlo después de que anochezca.' }",
   # La guardesa cuida del lugar: vencerla abre la guagua siguiente.
   "{ id: 'guardesa-abades', x: 21, y: 6, mira: 'n', entrenador: { vision: 2, obligatorio: false }, frase: 'Cuido de este lugar para que nadie lo maltrate. Si has venido con respeto, enséñamelo en un combate.' }",
]
PERSONAJES['buzanada'] = [
   "{ id: 'conductor-buzanada', x: 2, y: 2, mira: 'e', frase: 'Parada de Buzanada. De aquí, la guagua baja a Los Cristianos.' }",
   "{ id: 'agricultor-buzanada', x: 14, y: 12, mira: 's', entrenador: { vision: 1, obligatorio: false }, frase: 'Aquí se plantaban tomates para medio mundo. Ahora planto menos… y lucho más.' }",
   "{ id: 'cabrera-buzanada', x: 12, y: 15, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Mis cabras no se asustan de nada. Mis criaturas, todavía menos.' }",
   # El pastor, junto al corral: vencerlo abre la guagua a Los Cristianos (fase 4).
   "{ id: 'pastor-buzanada', x: 10, y: 17, mira: 'n', entrenador: { vision: 2, obligatorio: false }, frase: 'Desde aquí se ve el mar del sur y, detrás, el Teide. Antes de bajar a la costa, demuéstrame lo que vales.' }",
   "{ id: 'vecina-buzanada', x: 6, y: 11, mira: 's', frase: 'Buzanada es pequeñito, pero aquí la guagua para siempre. Es el pueblo de paso de todo el sur.' }",
]
PERSONAJES['cristianos'] = [
   "{ id: 'conductor-cristianos', x: 2, y: 2, mira: 'e', frase: 'Parada de Los Cristianos, final de la 111.' }",
   "{ id: 'marinero-cristianos', x: 3, y: 16, mira: 'e', frase: 'Este barco va a La Gomera.' }",
   "{ id: 'surfista-cristianos', x: 18, y: 16, mira: 'e', entrenador: { vision: 6, obligatorio: false }, frase: 'Aquí abajo el sol sale todos los días del año. ¡Y yo salgo a luchar todos los días también!' }",
   "{ id: 'turista-cristianos', x: 11, y: 16, mira: 's', entrenador: { vision: 1, obligatorio: false }, frase: 'He venido de vacaciones y me he traído a mis criaturas. ¡Un combate es lo mejor del viaje!' }",
   "{ id: 'pescadora-cristianos', x: 6, y: 16, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'De este muelle salen los barcos a La Gomera. Y yo, a pescar lo que se cruce.' }",
   "{ id: 'vecino-cristianos', x: 25, y: 12, mira: 's', frase: 'Desde la playa se ve La Gomera, enfrente. Y si miras hacia arriba, el Teide.' }",
]
PERSONAJES['gigantes'] = [
   "{ id: 'escaladora-gigantes', x: 11, y: 13, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'He escalado estos acantilados de abajo arriba. ¡Seiscientos metros! Un combate no me asusta.' }",
   "{ id: 'pescador-gigantes', x: 6, y: 16, mira: 'e', entrenador: { vision: 1, obligatorio: false }, frase: 'Esta playa solo se ve entera con la marea baja. Y a mí, solo me ves si vienes a luchar.' }",
   # El que guarda la subida a Las Cañadas.
   "{ id: 'montanero-gigantes', x: 15, y: 8, mira: 'n', entrenador: { vision: 8, obligatorio: true }, frase: 'Por aquí se sube al Teide. Arriba hace frío y las criaturas son de piedra. ¿Seguro que estás preparado?' }",
   "{ id: 'vecina-gigantes', x: 24, y: 18, mira: 'n', frase: 'Los antiguos llamaban a estos acantilados «la muralla del infierno». Desde un barco parecen todavía más altos.' }",
]
PERSONAJES['canadas'] = [
   # La guagua del Teide: baja a Los Cristianos, donde sale el barco.
   "{ id: 'conductor-canadas', x: 7, y: 22, mira: 'e', frase: 'Esta guagua baja del Teide a Los Cristianos.' }",
   "{ id: 'geologa-canadas', x: 26, y: 28, mira: 'o', entrenador: { vision: 6, obligatorio: true }, frase: 'Cada color de estas piedras es una erupción distinta. ¡Y cada criatura de aquí, más dura que la anterior!' }",
   "{ id: 'astronomo-canadas', x: 12, y: 28, mira: 'e', entrenador: { vision: 2, obligatorio: false }, frase: 'Subo por las noches a mirar las estrellas. Hoy he subido de día… a luchar.' }",
   "{ id: 'guarda-canadas', x: 20, y: 28, mira: 'e', entrenador: { vision: 4, obligatorio: true }, frase: 'Soy guarda del parque. Para llegar a la puerta del Teide, antes tienes que pasar por mí.' }",
   # La puerta del Sello, de vuelta con seis pintaderas (guion-teide.ts): Chano y su comandante, al oeste de su boca
   # (20,13) para no tapar la vista de la geóloga ni la del guarda; a tu lado, tu segundo amigo.
   "{ id: 'chano-sello', x: 19, y: 13, mira: 'e', uniforme: 'tuyo', entrenador: { vision: 3, obligatorio: true }, con: 'senor-roque', sin: 'sello-abierto' }",
   "{ id: 'comandante-sello', x: 18, y: 13, mira: 'e', uniforme: 'perseguidor', con: 'senor-roque', sin: 'sello-abierto' }",
   "{ id: 'amigo2-sello', x: 21, y: 14, mira: 'o', uniforme: 'amigo2', con: 'senor-roque' }",
   # Junto a la puerta del Sello, el líder de Agua: te explica por qué nadie entra (HISTORIA.md).
   "{ id: 'lider-agua-teide', x: 19, y: 12, mira: 'e', con: 'gimnasio4-vencido' }",
   # Y la silueta, que vuelve a aparecer junto a la puerta y se va al verte (HISTORIA.md).
   "{ id: 'silueta-teide', x: 21, y: 12, mira: 'o', escena: { vision: 1 }, sin: 'sello-visto', silueta: true }",
   # El teleférico, abajo: parado hasta que Chano huye por dentro del Teide (guion-teide.ts).
   "{ id: 'operario-canadas', x: 33, y: 12, mira: 's', frase: 'El teleférico sube a la cumbre del Teide.' }",
]
PERSONAJES['cumbre'] = [
   "{ id: 'operario-cumbre', x: 6, y: 16, mira: 's', frase: 'La cabina baja a Las Cañadas cuando quieras.' }",
   # Sin entrenadores en la cumbre (autor, 2026-12-15): los aspirantes esperan en la estación vieja.
   # Tras la Liga (TEIDE-Y-LIGA.md), Chano, arrepentido. Quetzaón y sus glifos están en la sima de la cueva
   # (data/cueva-teide.ts; autor, 2026-12-15).
   "{ id: 'chano-cumbre', x: 15, y: 10, mira: 'o', uniforme: 'tuyo', con: 'liga-vencida' }",
]
OBJETOS = {'santacruz': ["{ id: 'superpocion-sanabria', x: 23, y: 1, objeto: 'superpocion' }"],
           'laguna': ["{ id: 'pocion-vega', x: 6, y: 24, objeto: 'pocion' }"],
           'anaga': ["{ id: 'superpocion-chinamada', x: 12, y: 25, objeto: 'superpocion' }", "{ id: 'cubo-benijo', x: 32, y: 3, objeto: 'cubo-blanco' }"],
           'puerto': ["{ id: 'superpocion-platanera', x: 34, y: 23, objeto: 'superpocion' }", "{ id: 'pocion-jardin', x: 1, y: 4, objeto: 'pocion' }"],
           'matanza': ["{ id: 'superpocion-bancal', x: 33, y: 11, objeto: 'superpocion' }"],
           'tegueste': ["{ id: 'cubo-huerta', x: 26, y: 20, objeto: 'cubo-blanco' }"],
           'radazul': ["{ id: 'superpocion-buceo', x: 11, y: 20, objeto: 'superpocion' }", "{ id: 'pocion-solar', x: 1, y: 20, objeto: 'pocion' }"],
           'abades': ["{ id: 'superpocion-sanatorio', x: 18, y: 3, objeto: 'superpocion' }"],
           'buzanada': ["{ id: 'superpocion-tomateros', x: 23, y: 17, objeto: 'superpocion' }"],
           'cristianos': ["{ id: 'superpocion-playa', x: 30, y: 16, objeto: 'superpocion' }"],
           'gigantes': ["{ id: 'superpocion-acantilado', x: 4, y: 21, objeto: 'superpocion' }"],
           'canadas': ["{ id: 'superpocion-canadas', x: 3, y: 27, objeto: 'superpocion' }"],
           'cumbre': ["{ id: 'superpocion-cumbre', x: 21, y: 15, objeto: 'superpocion' }"]}
LETREROS = {'santacruz': {'14,2': 'Un reloj hecho de flores, en medio del parque.\nY marca la hora de verdad.',
                          '19,15': 'La fuente del lago de la plaza de España.\nCuando el agua está quieta, refleja la ciudad y el cielo.'},
            'laguna': {'13,18': 'La fuente de la plaza del Adelantado.\nLas calles de La Laguna se trazaron rectas hace más de quinientos años, y así siguen.',
                       '30,8': 'La puerta del monte, donde empieza el camino viejo a Anaga.\nLos que suben a la niebla pasan la mano por el aro para volver con bien.'},
            'anaga': {'15,5': 'Mirador. Desde aquí se ven las dos costas de Anaga.\nY al sur, por encima de las nubes, el Teide.'},
            'canadas': {'20,11': 'Una puerta enorme de piedra, al pie del Teide, sellada. En el centro, trece círculos grabados:\nuno en medio, seis alrededor y seis más afuera. Algunos huecos esperan una pieza.'},
            'cumbre': {'3,8': 'Mirador de la cumbre. Por encima del mar de nubes asoman La Gomera, La Palma y, muy al fondo,\nuna isla pequeña que casi nadie nombra: El Hierro.'},
            'abades': {'11,19': 'Una placa junto a la iglesia: «Este lugar se levantó para cuidar.\nQue se recuerde con respeto».'},
            'puerto': {'6,15': 'La plaza del Charco. Dicen que, con la marea alta, el mar llegaba hasta aquí\ny dejaba un charco lleno de camarones.'}}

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
    if v.get('lava'): t+=f"      lava: '{v['lava']}',\n"
    if v.get('clima'): t+=f"      clima: '{v['clima']}',\n"
    if v.get('suelo'): t+=f"      // {v.get('nota_suelo', 'La ciudad, adoquinada.')}\n      suelo: {v['suelo']},\n"
    if zid in LETREROS:
        t+="      letreros: {\n"+''.join(f"        '{k}': '{txt.replace(chr(10), chr(92)+'n')}',\n" for k, txt in LETREROS[zid].items())+"      },\n"
    t+=bloque(PERSONAJES.get(zid,[]),'personajes') if PERSONAJES.get(zid) else "      personajes: [],\n"
    t+=bloque(OBJETOS.get(zid,[]),'objetos')
    if v.get('arboles'): t+=f"      arboles: '{v['arboles']}',\n"
    if v.get('vid'): t+=f"      vid: '{v['vid']}',\n"
    if v.get('guirnaldas'): t+="      guirnaldas: ["+", ".join(f"[{', '.join(map(str, g))}]" for g in v['guirnaldas'])+"],\n"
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
"  // El gimnasio de Agua, en el Puerto de la Cruz: olas pintadas en la azotea.\n  gimnasio: 'agua',\n"
"  // El norte, verde y húmedo: cumbres pardas y la hierba alta, verde oscuro, como la laurisilva.\n"
"  colores: {\n    cumbre: '#8A8064',\n    ladoCumbre: '#6A604A',\n    matas: '#4E7A3A',\n  },\n"
"  // Pinar sobre la tierra entre zonas: lisa, era media pantalla de llano caqui (probador, 2026-12-02).\n  bosque: 'pino',\n"
"  // La costa de Tenerife, solo lo construido (herramientas/isla4.py).\n"
"  silueta: [\n"+''.join(f"    [{x}, {y}],\n" for x, y in SILUETA)+"  ],\n"
"  zonas: [\n"+''.join(partes)+"  ],\n};\n\n"
"/** A qué sala lleva cada puerta, por zona y casilla de la puerta (en coordenadas de la zona). */\n"
"export const PUERTAS_ISLA4: Readonly<Record<string, Readonly<Record<string, string>>>> = "+pu(puertas)+";\n")
open(sys.argv[1],'w').write(ts)
for k,v in zonas.items():
    print(k, v['origen'], v['z'].w, 'x', v['z'].h); print('\n'.join(f'{i:2} '+f for i,f in enumerate(v['z'].filas()))); print()
