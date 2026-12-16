# Generador de la isla 6, La Palma (2026-12-13; ISLA-6.md): dibuja cada zona con rectángulos y caminos y
# escribe src/data/isla6.ts con el mapa, los personajes y a qué sala lleva cada puerta.
# Fase 1: Santa Cruz de La Palma (la llegada en barco desde Valle Gran Rey), Los Tilos y Garafía.
# Fase 2: Los Llanos y Tazacorte, Fuencaliente (opcional) y la Caldera de Taburiente (el gimnasio, solo la sala).
# Fase 3: el Roque de los Muchachos, cerrado hasta vencer al gimnasio, con el observatorio y la escena del señor.
# Uso, desde six-seven-islands/: python3 herramientas/isla6.py src/data/isla6.ts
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

# La isla, de norte a sur y de oeste a este (origen en casillas, con 4 de margen para la costa):
#   Garafía (4,4) 40×30 | Los Tilos (44,4) 36×30 | Santa Cruz (80,4) 34×30
#   Los Llanos (4,34) 40×30 | la Caldera (44,34) 36×30 | el Roque (80,34) 34×30
#   Fuencaliente (24,64) 40×28, debajo de Los Llanos
# Cada zona toca a las de al lado: los pasos se abren a los dos lados, en las mismas casillas globales.

# 1. Santa Cruz de La Palma (34 × 30): donde atraca el barco de Valle Gran Rey, al este, como la capital
# de verdad: el puerto, la calle Real con balcones de madera, la iglesia y el Barco de la Virgen, entre
# palmeras. A Los Tilos se sube por una cuesta estrecha, al oeste, donde espera un estibador. Sin hierba.
z = Z(34, 30, ':'); z.borde('#')
z.r(0, 1, 6, 28, '#')                                           # la cuesta: roca a los lados
z.r(0, 14, 6, 2, ',')                                           # el camino a Los Tilos, entre peñas
z.r(24, 0, 10, 30, '~')                                         # el mar, al este
z.camino([(6,6),(22,6)], ancho=2)                               # la calle de arriba
z.camino([(6,14),(22,14)], ancho=2)                             # la calle mayor, del camino al muelle
z.camino([(6,22),(22,22)], ancho=2)                             # la calle de abajo
z.camino([(11,2),(11,27)], ancho=2)                             # la calle Real
z.camino([(21,2),(21,27)], ancho=2)                             # el paseo del mar
z.r(24, 14, 2, 1, 'P'); z.r(26, 13, 2, 2, 'B')                  # el muelle y el barco de Valle Gran Rey
z.edificio(7, 2, 4, 3, 'R', 8, 'refugio-santacruzpalma')
z.edificio(14, 2, 4, 3, 'S', 15, 'tienda-santacruzpalma')
z.edificio(7, 10, 4, 3, 'C', 8, 'casa-santacruzpalma-1')
z.edificio(14, 10, 4, 3, 'C', 15, 'casa-santacruzpalma-2')
z.edificio(7, 18, 4, 3, 'C', 8, 'casa-santacruzpalma-3')
z.r(14, 17, 5, 4, 'M')                                          # la iglesia de El Salvador (sin puerta)
z.p(19, 9, 'f')                                                 # el Barco de la Virgen
for x, y in ((23, 4), (23, 9), (23, 18), (23, 25), (20, 12), (20, 25), (9, 8), (9, 26)): z.p(x, y, 'T')
alt = alturas(z, lambda x, y, c: 0 if c in '~PB' else 1)
zonas['santacruzpalma'] = dict(nombre='Santa Cruz de La Palma', origen=(80, 4), z=z, alturas=alt, casas='balcones', arboles='palmera', flora='humeda',
                               suelo="{ ':': '#CFC6B4', ',': '#AFA697' }")

# 2. Los Tilos (36 × 30): la laurisilva del barranco, con niebla ligera. Un camino de hierba alta entre
# laureles, de este a oeste, con ramales que acaban en objetos y una cascada. No se cruza sin pisar la
# hierba. El centro de visitantes, junto a la salida, es el refugio.
G = '"'
z = Z(36, 30, 'T'); z.borde('#')
z.camino([(35,14),(26,14)], c=G, ancho=2)                       # la entrada, desde Santa Cruz
z.camino([(26,5),(26,15)], c=G, ancho=2)                        # el barranco, hacia el norte
z.camino([(14,5),(27,5)], c=G, ancho=2)                         # y hacia el oeste
z.camino([(14,5),(14,13)], c=G, ancho=2)                        # y de nuevo hacia el sur
z.camino([(0,12),(15,12)], c=G, ancho=2)                        # la salida, hacia Garafía
z.camino([(26,10),(33,10)], c=G, ancho=2)                       # ramal del este
z.camino([(30,14),(30,26)], c=G, ancho=2)                       # ramal de la cascada
z.r(24, 24, 10, 4, ':')                                         # el pie de la cascada, despejado
z.camino([(20,1),(20,5)], c=G, ancho=2)                         # ramal del norte
z.camino([(6,12),(6,22)], c=G, ancho=2)                         # ramal del mirador
z.r(2, 20, 10, 6, ':')                                          # el mirador del barranco, despejado
z.r(3, 7, 9, 5, ':'); z.r(4, 12, 5, 2, ':')                     # el claro del centro de visitantes y su entrada
z.edificio(5, 8, 4, 3, 'R', 6, 'refugio-tilos')
z.p(28, 25, 'g'); z.p(7, 24, 'g')                               # la cascada y el mirador
alt = alturas(z, lambda x, y, c: 1 if x >= 24 else 2 if x >= 12 else 3)
zonas['tilos'] = dict(nombre='Los Tilos', origen=(44, 4), z=z, alturas=alt, hierba=True, arboles='laurel', flora='laurisilva', clima='niebla')

# 3. Garafía (40 × 30): el norte de pinares. Se entra por una garganta del este, que guarda un pastor, y se
# llega al pueblo, con refugio, tienda y casas. Al oeste, el pinar con hierba alta y un mirador sobre el
# mar. Al sur, entre peñas, baja el camino a Los Llanos (fase 2).
z = Z(40, 30, ':'); z.borde('#')
z.r(31, 1, 8, 28, '#')                                          # la peña del este
z.camino([(31,12),(39,12)], ancho=2)                            # la garganta, desde Los Tilos
z.camino([(3,12),(31,12)], ancho=2)                             # el Camino Real
z.camino([(22,3),(22,27)], ancho=2)                             # la calle larga del pueblo
z.camino([(14,6),(30,6)], ancho=2)                              # la calle de arriba
z.camino([(14,19),(30,19)], ancho=2)                            # la calle de abajo
z.edificio(15, 2, 4, 3, 'C', 16, 'casa-garafia-1')
z.r(26, 2, 4, 3, 'M')                                           # la ermita (sin puerta)
z.edificio(15, 8, 4, 3, 'R', 16, 'refugio-garafia')
z.edificio(26, 8, 4, 3, 'S', 27, 'tienda-garafia')
z.edificio(15, 15, 4, 3, 'C', 16, 'casa-garafia-2')
z.edificio(26, 15, 4, 3, 'C', 27, 'casa-garafia-3')
z.r(1, 1, 12, 10, G); z.r(1, 15, 12, 13, G)                     # el pinar, con hierba alta
z.r(14, 22, 8, 4, G); z.r(24, 22, 6, 4, G)                      # y las dehesas del sur
z.r(13, 26, 9, 3, '#'); z.r(24, 26, 7, 3, '#')                  # el barranco de la Cumbre Nueva: la calle sigue entre peñas
z.camino([(22,26),(22,29)], ancho=2)                            # y baja a Los Llanos: la guarda el guarda del pinar
z.p(3, 3, 'g')                                                  # el mirador de Garafía
for x, y in ((5, 3), (9, 7), (4, 9), (11, 3), (8, 17), (4, 20), (10, 24), (5, 26), (12, 18), (8, 5), (7, 24),
             (13, 21), (21, 4), (31, 20), (20, 9), (20, 16), (13, 8), (25, 24), (16, 25)): z.p(x, y, 'T')
# La peña del este, más alta que el paso (3) y que el pinar (2): la isla sube hacia el centro.
alt = alturas(z, lambda x, y, c: (4 if c == '#' else 3) if x >= 31 else 2)
zonas['garafia'] = dict(nombre='Garafía', origen=(4, 4), z=z, alturas=alt, casas='rural', arboles='pino', flora='humeda')

# 4. Los Llanos y Tazacorte (40 × 30): el valle del oeste, el cruce de caminos. Del norte baja el camino de
# Garafía; al oeste, la playa y el puerto de Tazacorte, con barco; en medio, Los Llanos, con refugio, tienda,
# casas y la iglesia; plataneras con hierba alta entre sus filas y tuneras al noreste. Al este sube el
# camino de la Caldera (un platanero lo guarda) y al sur baja el de Fuencaliente (un senderista).
z = Z(40, 30, ':'); z.borde('#')
z.r(0, 1, 10, 28, '~')                                          # el mar, al oeste
z.r(10, 2, 3, 26, 'a')                                          # la playa de Tazacorte
for y in range(2, 9): z.r(13, y, 9, 1, 'b' if y % 2 == 0 else G)    # plataneras del norte, en filas
for y in range(24, 29): z.r(13, y, 9, 1, 'b' if y % 2 == 0 else G)  # y las del sur
z.r(25, 2, 14, 7, G)                                            # las tuneras del noreste, con hierba alta
z.r(35, 9, 4, 5, '#'); z.r(35, 16, 4, 13, '#')                  # la ladera de la Caldera, a los dos lados del camino
z.r(24, 24, 6, 5, '#'); z.r(32, 24, 3, 5, '#')                  # y el barranco del sur
z.camino([(10,14),(39,14)], ancho=2)                            # la calle mayor, del muelle a la Caldera
z.camino([(22,0),(22,23)], ancho=2)                             # la calle del norte, que baja de Garafía
z.camino([(10,22),(34,22)], ancho=2)                            # la calle de abajo
z.camino([(30,22),(30,29)], ancho=2)                            # la bajada a Fuencaliente
z.r(8, 14, 2, 1, 'P'); z.r(6, 13, 2, 2, 'B')                    # el muelle y el barco de Tazacorte
z.edificio(13, 10, 3, 3, 'C', 14, 'casa-tazacorte-1')
z.edificio(17, 10, 4, 3, 'C', 18, 'casa-tazacorte-2')
z.edificio(25, 10, 4, 3, 'R', 26, 'refugio-llanos')
z.edificio(30, 10, 4, 3, 'S', 31, 'tienda-llanos')
z.edificio(13, 18, 3, 3, 'C', 14, 'casa-llanos-1')
z.edificio(17, 18, 4, 3, 'C', 18, 'casa-llanos-2')
z.r(26, 17, 5, 4, 'M')                                          # la iglesia de Los Remedios (sin puerta)
z.p(12, 16, 'g'); z.p(24, 17, 'f')                              # el puerto y la plaza de los laureles
for x, y in ((27, 3), (31, 3), (36, 4), (29, 7), (26, 6), (37, 7)): z.p(x, y, 'U')
for x, y in ((12, 3), (10, 11), (12, 12), (12, 25), (24, 20), (33, 18), (21, 16)): z.p(x, y, 'T')
alt = alturas(z, lambda x, y, c: 0 if c in '~PB' else 3 if c == '#' else 2 if y < 9 or x >= 35 else 1)
zonas['llanos'] = dict(nombre='Los Llanos y Tazacorte', origen=(4, 34), z=z, alturas=alt, casas='balcones', arboles='palmera', flora='humeda')

# 5. La Caldera de Taburiente (36 × 30): se entra por la garganta del oeste, que guarda un guarda. Dentro, el
# fondo de la caldera, con pinar y hierba alta, y el río, que solo se vadea por un sitio (lo guarda un
# senderista). Antes del río, el refugio y la tienda; después, el gimnasio de Planta (de momento, solo la
# sala: el autor elige su mecánica). Al este, la subida al Roque de los Muchachos, cerrada (X) hasta que el
# gimnasio tenga campeón.
z = Z(36, 30, ':'); z.borde('#')
z.r(1, 1, 9, 28, '#')                                           # la garganta: roca a los dos lados
z.camino([(0,14),(19,14)], ancho=2)                             # el camino, desde Los Llanos hasta el río
z.camino([(22,14),(34,14)], ancho=2)                            # y del vado al gimnasio
z.r(11, 2, 8, 7, G); z.r(11, 17, 8, 11, G)                      # el pinar de este lado, con hierba alta
z.r(23, 2, 12, 6, G); z.r(23, 17, 12, 11, G)                    # y el del otro
z.r(20, 1, 2, 28, '~'); z.r(20, 14, 2, 2, 'i')                  # el río y su vado
z.edificio(11, 10, 4, 3, 'R', 12, 'refugio-caldera')
z.edificio(15, 10, 4, 3, 'S', 16, 'tienda-caldera')
z.edificio(26, 9, 6, 4, 'G', 29, 'gimnasio-caldera')
z.p(24, 16, 'g')                                                # el letrero de la Caldera
z.r(35, 14, 1, 2, 'X')                                          # la subida al Roque, cerrada
for x, y in ((13, 4), (17, 7), (12, 21), (16, 25), (26, 4), (32, 6), (25, 21), (31, 25), (33, 19), (18, 19)): z.p(x, y, 'T')
alt = alturas(z, lambda x, y, c: 0 if c == '~' else 1 if c == 'i' else 4 if c == '#' else 2 if x in (19, 22) else 3)
zonas['caldera'] = dict(nombre='La Caldera de Taburiente', origen=(44, 34), z=z, alturas=alt, casas='rural', arboles='pino', flora='humeda',
                        cierre=('gimnasio6-vencido', 'El sendero a la cumbre está cerrado. El guarda solo deja subir con la credencial del Observatorio, que da la líder de la Caldera.'))

# 6. Fuencaliente (40 × 28): el sur volcánico, opcional y lo más duro antes del gimnasio. Se baja de Los
# Llanos por un paso que guarda un bodeguero; arriba, el pueblo, con refugio. Por el paso del volcán (un
# geólogo) se llega a las viñas en picón, el malpaís del Teneguía, las salinas y el faro.
z = Z(40, 28, '_'); z.borde('#')
z.r(1, 1, 38, 3, '#')                                           # la sierra del norte
z.camino([(10,0),(10,7)], ancho=2)                              # la bajada desde Los Llanos
z.camino([(4,8),(36,8)], ancho=2)                               # la calle del pueblo
z.edificio(14, 4, 4, 3, 'R', 15, 'refugio-fuencaliente')
z.edificio(20, 4, 4, 3, 'C', 21, 'casa-fuencaliente-1')
z.edificio(26, 4, 4, 3, 'C', 27, 'casa-fuencaliente-2')
z.r(1, 12, 38, 2, '#')                                          # la sierra del volcán
z.camino([(20,10),(20,23)], ancho=2)                            # el paso del volcán y el camino al faro
z.r(2, 15, 14, 11, 'a')                                         # las salinas: tierra blanca y charcos de sal
z.r(3, 17, 5, 2, 'w'); z.r(9, 17, 5, 2, 'w'); z.r(3, 21, 5, 2, 'w'); z.r(9, 21, 5, 2, 'w')
for y in (16, 18, 20):
    for x in range(24, 36, 2): z.p(x, y, 'V')                   # las viñas, cada una en su hoyo de picón
z.r(25, 22, 12, 4, ';')                                         # el malpaís del Teneguía
for x, y in ((37, 15), (37, 16), (36, 16), (37, 17), (23, 19), (23, 20)): z.p(x, y, 'Q')
z.r(19, 24, 2, 2, 'F')                                          # el faro
z.p(23, 14, 'g'); z.p(16, 16, 'g')                              # el volcán y las salinas
for x, y in ((5, 5), (8, 10), (33, 10), (12, 10)): z.p(x, y, 'T')
alt = alturas(z, lambda x, y, c: 3 if c == '#' else 1)
zonas['fuencaliente'] = dict(nombre='Fuencaliente', origen=(24, 64), z=z, alturas=alt, casas='rural', flora='volcan',
                             suelo="{ a: '#E6E1D6', w: '#CFE3E8' }", nota_suelo='Las salinas, blancas de sal.')

# 7. El Roque de los Muchachos (34 × 30): la cumbre de la isla, por encima del mar de nubes. Se sube desde la
# Caldera por un corredor entre peñas (un astrónomo); arriba, la meseta con codesos y hierba alta, las cúpulas
# del observatorio al norte y, al sureste, el mirador sobre las nubes, al que se entra pasando a una montañera.
# Allí espera el señor (HISTORIA.md, parte 6).
z = Z(34, 30, '_'); z.borde('#')
z.r(27, 1, 6, 28, 'x'); z.r(1, 25, 26, 4, 'x')                  # el mar de nubes, al este y al sur
z.r(1, 1, 10, 13, '#'); z.r(1, 16, 10, 9, '#')                  # las peñas del corredor de subida
z.camino([(0,14),(10,14)], ancho=2)                             # el corredor, desde la Caldera
z.r(11, 17, 11, 7, '"')                                         # codesos y hierba alta
z.r(13, 3, 2, 2, '@'); z.r(17, 2, 3, 3, '@'); z.r(22, 3, 2, 2, '@')   # las cúpulas del observatorio
z.r(22, 16, 2, 9, '#'); z.r(26, 16, 1, 2, '#')                  # las peñas del mirador, con su entrada
z.p(26, 19, 'g'); z.p(16, 6, 'g')                               # el mirador y el observatorio
for x, y in ((12, 9), (21, 9), (25, 11), (26, 23), (31, 0)): z.p(x, y, 'I') if z.g[y][x] in '_' else None
alt = alturas(z, lambda x, y, c: 1 if c == 'x' else 7 if c == '#' else 3 if x <= 3 else 4 if x <= 10 else 5)
zonas['roque'] = dict(nombre='Roque de los Muchachos', origen=(80, 34), z=z, alturas=alt, flora='volcan')

# La costa de La Palma, con sitio para las zonas que faltan (Los Llanos, la Caldera y el Roque, debajo
# de estas tres, y Fuencaliente, al sur). Lo que queda dentro y no es de ninguna zona no se pisa.
SILUETA = [(0.5,0.5),(114.5,0.5),(114.5,66.5),(70.5,66.5),(66.5,96.5),(20.5,96.5),(20.5,68.5),(0.5,68.5)]

PERSONAJES = {
 'santacruzpalma': [
   "{ id: 'marinero-santacruzpalma', x: 23, y: 13, mira: 'e', frase: 'Este barco va y viene de Valle Gran Rey, y a cualquier isla que ya hayas abierto.' }",
   # El estibador guarda la cuesta que sube a Los Tilos: ocupa media subida y ve la otra.
   "{ id: 'estibador-santacruzpalma', x: 2, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Cargo barcos de plátanos todo el día. Para subir a Los Tilos hay que pasar por aquí, y yo no dejo pasar a quien no sabe pelear.' }",
   "{ id: 'turista-santacruzpalma', x: 23, y: 19, mira: 's', entrenador: { vision: 3, obligatorio: false }, frase: 'Me han dicho que en esta ciudad hasta los balcones tienen historia. ¡Y tú, ahora, un combate!' }",
   "{ id: 'guia-santacruzpalma', x: 9, y: 9, mira: 's', frase: 'Esos balcones de madera los hicieron los marineros que volvían de América. Dicen que la ciudad es la más bonita de las islas.' }",
   "{ id: 'vecina-santacruzpalma', x: 16, y: 8, mira: 'n', frase: 'La Palma es la isla bonita. Arriba, entre las nubes, hay un observatorio que mira las estrellas. Eso dicen.' }",
   "{ id: 'nino-santacruzpalma', x: 13, y: 24, mira: 'n', frase: '¡En el Barco de la Virgen cabe un museo entero! Yo sueño con que navega de verdad.' }",
 ],
 'tilos': [
   # El excursionista de la entrada: ocupa media vereda y ve la otra; no se esquiva.
   "{ id: 'excursionista-tilos', x: 31, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'He subido a ver la cascada y no me deja pasar nadie. ¿Tú sí? Primero, lo que me enseñas.' }",
   "{ id: 'guarda-tilos', x: 16, y: 6, mira: 'n', entrenador: { vision: 1, obligatorio: true }, frase: 'Soy el guarda de la reserva. Aquí crece el último bosque de laurisilva de verdad: quien lo pisa, que lo respete.' }",
   "{ id: 'botanica-tilos', x: 33, y: 10, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Llevo un año catalogando estas plantas y aún no he llegado a las criaturas. ¡Empiezo por ti!' }",
   "{ id: 'entomologo-tilos', x: 20, y: 2, mira: 's', entrenador: { vision: 2, obligatorio: false }, frase: 'Las mariposas de la laurisilva solo salen con niebla. Las he visto, y a ti también te veo.' }",
   "{ id: 'fotografo-tilos', x: 26, y: 26, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'La cascada sale mejor en las fotos que en persona, pero hay que verla. Y luego, a combatir.' }",
   "{ id: 'guia-tilos', x: 10, y: 9, mira: 'o', frase: 'Esto es el Barranco del Agua: llueve casi todo el año, y por eso el bosque es tan verde. Descansa en el refugio.' }",
 ],
 'garafia': [
   "{ id: 'pastor-garafia', x: 34, y: 12, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Guardo la garganta con mis cabras y mis criaturas. Para entrar a Garafía, a ver cómo peleas.' }",
   "{ id: 'lenador-garafia', x: 7, y: 5, mira: 's', entrenador: { vision: 3, obligatorio: false }, frase: 'Llevo la leña de los pinos al pueblo. Hoy, de paso, llevo un combate.' }",
   "{ id: 'cabrero-garafia', x: 6, y: 22, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Mis cabras trepan donde nadie llega. Mis criaturas, también. ¡Ven!' }",
   "{ id: 'guia-garafia', x: 20, y: 14, mira: 'n', frase: 'Garafía es el norte de la isla: pinares, laderas y pueblos colgados. Desde el mirador, los días claros, se ve El Hierro.' }",
   "{ id: 'vecina-garafia', x: 24, y: 10, mira: 'o', frase: 'Aquí arriba se hace el pan y el queso, y todo lo demás sube en guagua. Por eso nos conocemos todos.' }",
   "{ id: 'nino-garafia', x: 13, y: 20, mira: 'n', frase: 'En el pinar hay criaturas que vuelan, y otras que se esconden en las agujas del suelo.' }",
   # El guarda del pinar, en la bajada a Los Llanos: ocupa media calle y ve la otra.
   "{ id: 'guarda-pinar', x: 22, y: 27, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Por aquí se baja a Los Llanos, entre peñas. Yo cuido el pinar, y el que baja, pelea conmigo.' }",
 ],
 'llanos': [
   "{ id: 'marinero-llanos', x: 11, y: 13, mira: 'o', frase: 'Este barco sale de Tazacorte a cualquier isla que ya hayas abierto.' }",
   # El camino de la Caldera, entre la ladera: el platanero ocupa media vereda y ve la otra.
   "{ id: 'platanero-llanos', x: 38, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Arriba está la Caldera, y el gimnasio. Yo subo cada día con los plátanos; tú, primero, me ganas.' }",
   "{ id: 'senderista-cumbre', x: 30, y: 26, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Este camino baja a Fuencaliente, al volcán. Es duro: si no me ganas a mí, allí no duras nada.' }",
   "{ id: 'platanero-plantacion', x: 20, y: 5, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Entre las plataneras siempre se esconde algo. Hoy, yo.' }",
   "{ id: 'agricultor-tuneras', x: 33, y: 5, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Las tuneras pinchan, pero dan higos. Mis criaturas pinchan y no dan nada.' }",
   "{ id: 'pescador-tazacorte', x: 11, y: 25, mira: 's', entrenador: { vision: 3, obligatorio: false }, frase: 'En Tazacorte se pesca desde que hay barcos. ¿Y tú, qué sabes pescar?' }",
   "{ id: 'surfista-tazacorte', x: 11, y: 5, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Las olas de aquí son de arena negra. ¡Igual que mis criaturas: duras!' }",
   "{ id: 'guia-llanos', x: 20, y: 16, mira: 'n', frase: 'Los Llanos es el pueblo más grande del oeste. Arriba, la Caldera; abajo, el volcán; y al mar, Tazacorte.' }",
   "{ id: 'vecina-llanos', x: 25, y: 16, mira: 'o', frase: 'Los laureles de la plaza dan sombra a todo el pueblo. Hay quien dice que son más viejos que la iglesia.' }",
   "{ id: 'nino-llanos', x: 16, y: 16, mira: 's', frase: '¡Mi padre dice que en la Caldera hay un gimnasio, pero que el líder no está nunca!' }",
   "{ id: 'pescadora-tazacorte', x: 12, y: 19, mira: 'o', frase: 'Al atardecer, desde la playa, se ve el sol meterse en el mar. Es lo más bonito de la isla.' }",
 ],
 'caldera': [
   "{ id: 'guarda-caldera', x: 5, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Esto es la Caldera de Taburiente, parque protegido. Para entrar, demuestra que cuidas a tus criaturas.' }",
   "{ id: 'senderista-caldera', x: 3, y: 15, mira: 'e', entrenador: { vision: 3, obligatorio: true }, frase: 'El río solo se vadea por aquí, y el agua está fría. ¡Antes de mojarte, un combate!' }",
   "{ id: 'botanica-caldera', x: 14, y: 20, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Aquí crecen plantas que no hay en ningún otro sitio del mundo. Y criaturas también.' }",
   "{ id: 'escaladora-caldera', x: 30, y: 4, mira: 'n', entrenador: { vision: 3, obligatorio: false }, frase: 'He subido a todos los picos de la Caldera. Ahora quiero subirte a ti el nivel… ¡perdiendo!' }",
   "{ id: 'montanero-caldera', x: 28, y: 22, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Del fondo de la Caldera a la cumbre hay casi dos mil metros. Yo los subo con mis criaturas.' }",
   "{ id: 'guia-caldera', x: 13, y: 16, mira: 'n', frase: 'Dicen que en el fondo de la Caldera duerme algo muy antiguo. Yo solo he visto pinos… y el gimnasio, cerrado.' }",
   "{ id: 'vecino-caldera', x: 25, y: 16, mira: 'n', frase: 'El líder del gimnasio se fue a buscar semillas a la cumbre. Dicen que vuelve pronto.' }",
 ],
 'roque': [
   # El astrónomo guarda el corredor de subida; la montañera, la entrada del mirador.
   "{ id: 'astronomo-roque', x: 6, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Subo cada noche a mirar las estrellas, y cada noche alguien quiere pelear. ¡Esta vez, tú!' }",
   "{ id: 'montanera-roque', x: 24, y: 16, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Al mirador se entra por aquí. Desde allí se ven las nubes por debajo de los pies. Pero primero, un combate.' }",
   "{ id: 'excursionista-roque', x: 16, y: 20, mira: 'n', entrenador: { vision: 3, obligatorio: false }, frase: 'He subido desde la costa a pie. Tengo las piernas muertas, pero las criaturas, frescas.' }",
   "{ id: 'fotografo-roque', x: 20, y: 7, mira: 's', entrenador: { vision: 3, obligatorio: false }, frase: 'Espero la foto de las cúpulas con la Vía Láctea detrás. Mientras tanto, ¡lucha!' }",
   "{ id: 'guia-roque', x: 15, y: 7, mira: 's', frase: 'Estas cúpulas miran las estrellas. Aquí arriba, por encima de las nubes, el cielo está más limpio que en casi ningún sitio.' }",
   # El señor que te vigila (HISTORIA.md): el pescador de Arrecife. Su escena, en guion-isla6.ts.
   "{ id: 'viejo-roque', x: 25, y: 21, mira: 's', uniforme: 'tuyo', frase: 'Mira al sur, entre las nubes.' }",
 ],
 'fuencaliente': [
   "{ id: 'bodeguero-fuencaliente', x: 13, y: 11, mira: 'e', entrenador: { vision: 8, obligatorio: true }, frase: 'Bajas a Fuencaliente, tierra de volcanes y de vino. Para pasar, a ver qué cosecha traes.' }",
   "{ id: 'geologo-fuencaliente', x: 20, y: 12, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Al otro lado está el Teneguía, el volcán más joven de la isla. Ahí las criaturas queman.' }",
   "{ id: 'vendimiadora-fuencaliente', x: 30, y: 17, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Las viñas de aquí crecen en el picón, cada una en su hoyo. ¡Y mis criaturas, en la lava!' }",
   "{ id: 'salinero-fuencaliente', x: 14, y: 19, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'La sal de estas salinas la hace el sol y el viento. Lo mío lo hacen mis criaturas.' }",
   "{ id: 'farero-fuencaliente', x: 22, y: 23, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Desde el faro se ven pasar los barcos y, los días claros, El Hierro. ¿No me crees? ¡Lucha!' }",
   # El 2 contra 2 del Teneguía (ONLINE.md, O5): dos vulcanólogos guardan el malpaís; el farero va contigo.
   "{ id: 'vulcanologa-teneguia', x: 26, y: 23, mira: 'o', entrenador: { vision: 1, obligatorio: false } }",
   "{ id: 'vulcanologo-teneguia', x: 26, y: 24, mira: 'o' }",
   "{ id: 'guia-fuencaliente', x: 17, y: 16, mira: 'e', frase: 'Las salinas, el faro y el volcán: aquí se acaba la isla. Más al sur solo queda el mar… y El Hierro.' }",
   "{ id: 'vecina-fuencaliente', x: 18, y: 9, mira: 'n', frase: 'Aquí la tierra es negra y caliente. Las uvas salen dulces, y las criaturas, con mal genio.' }",
 ],
}
OBJETOS = {'santacruzpalma': ["{ id: 'pocion-santacruzpalma', x: 9, y: 25, objeto: 'pocion' }",
                             "{ id: 'cubo-santacruzpalma', x: 18, y: 25, objeto: 'cubo-blanco' }"],
           'tilos': ["{ id: 'superpocion-tilos-1', x: 33, y: 11, objeto: 'superpocion' }",
                     "{ id: 'cubo-tilos', x: 21, y: 1, objeto: 'cubo-blanco' }",
                     "{ id: 'superpocion-tilos-2', x: 24, y: 27, objeto: 'superpocion' }",
                     "{ id: 'pocion-tilos', x: 3, y: 24, objeto: 'pocion' }"],
           'garafia': ["{ id: 'superpocion-pinar', x: 2, y: 2, objeto: 'superpocion' }",
                       "{ id: 'cubo-garafia', x: 2, y: 27, objeto: 'cubo-blanco' }",
                       "{ id: 'pocion-garafia', x: 24, y: 17, objeto: 'pocion' }"],
           'llanos': ["{ id: 'pocion-llanos', x: 14, y: 9, objeto: 'pocion' }",
                      "{ id: 'superpocion-tuneras', x: 38, y: 2, objeto: 'superpocion' }",
                      "{ id: 'cubo-llanos', x: 21, y: 27, objeto: 'cubo-blanco' }",
                      "{ id: 'pocion-tazacorte', x: 11, y: 27, objeto: 'pocion' }"],
           'caldera': ["{ id: 'superpocion-caldera', x: 12, y: 27, objeto: 'superpocion' }",
                       "{ id: 'cubo-caldera', x: 34, y: 2, objeto: 'cubo-blanco' }",
                       "{ id: 'superpocion-rio', x: 34, y: 27, objeto: 'superpocion' }"],
           'roque': ["{ id: 'superpocion-roque', x: 12, y: 23, objeto: 'superpocion' }",
                     "{ id: 'cubo-roque', x: 25, y: 1, objeto: 'cubo-blanco' }"],
           'fuencaliente': ["{ id: 'superpocion-fuencaliente', x: 35, y: 14, objeto: 'superpocion' }",
                            "{ id: 'cubo-fuencaliente', x: 3, y: 16, objeto: 'cubo-blanco' }",
                            "{ id: 'superpocion-teneguia', x: 30, y: 23, objeto: 'superpocion' }"]}
LETREROS = {'santacruzpalma': {'19,9': 'El Barco de la Virgen: una réplica de piedra de la nao que llevó a los marinos al otro lado del océano.\nDentro hay un museo de barcos.'},
            'tilos': {'28,25': 'La cascada de Los Tilos cae del risco entre laureles. El agua baja todo el año:\npor eso el barranco es verde hasta en agosto.',
                      '7,24': 'Mirador del Barranco del Agua. Cuando la niebla se levanta, abajo se ve el mar\ny, al este, los tejados de Santa Cruz.'},
            'garafia': {'3,3': 'Mirador de Garafía: el pinar baja hasta el mar y, los días claros, se ve El Hierro.'},
            'llanos': {'12,16': 'Puerto de Tazacorte. Aquí atracan los barcos de pesca y los que cargan plátanos.',
                       '24,17': 'La plaza de Los Llanos, a la sombra de sus laureles de Indias.'},
            'caldera': {'24,16': 'La Caldera de Taburiente: un cráter enorme, rodeado de cumbres y de pinos.\nPor su fondo baja el agua que riega media isla.'},
            'roque': {'26,19': 'Roque de los Muchachos: 2426 metros, la cumbre de la isla.\nAl sur, entre las nubes, los días claros se ve El Hierro.',
                      '16,6': 'Observatorio del Roque de los Muchachos. Por encima del mar de nubes, el cielo es de los más limpios del mundo.'},
            'fuencaliente': {'23,14': 'El Teneguía, el volcán más joven de esta punta: la última vez que despertó fue en 1971.',
                             '16,16': 'Las salinas de Fuencaliente: el mar entra en los charcos, el sol lo seca y queda la sal.'}}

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
    if v.get('cierre'): t+=f"      cierre: {{ condicion: '{v['cierre'][0]}', aviso: '{v['cierre'][1]}' }},\n"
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

ts=("// Isla 6, inspirada en La Palma (2026-12-13): el mapa por casillas (ISLA-6.md). Lo genera\n"
"// herramientas/isla6.py; las pruebas lo vigilan. Fase 1: Santa Cruz de La Palma, Los Tilos y Garafía.\n"
"// Fase 2: Los Llanos y Tazacorte, la Caldera de Taburiente (el gimnasio, solo la sala) y Fuencaliente.\n"
"// Fase 3: el Roque de los Muchachos, con el observatorio y la escena del señor.\n"
"// Una letra por casilla, con la leyenda de src/core/mundo.ts. Las coordenadas de personajes y\n"
"// objetos son de su zona: x hacia el este, y hacia el sur. Los interiores van aparte.\n"
"import type { DefIsla } from '../core/mundo';\n\n"
"export const ISLA_6: DefIsla = {\n  id: 'lapalma',\n  inicio: { zona: 'santacruzpalma', x: 24, y: 14 },\n"
"  // La isla bonita: cumbres verdes y oscuras, y la hierba alta, verde de pinar y laurisilva.\n"
"  colores: {\n    cumbre: '#6E7A5A',\n    ladoCumbre: '#4E5A40',\n    matas: '#3F6B38',\n  },\n"
"  bosque: 'pino',\n"
"  // La costa de La Palma, con sitio para las zonas que faltan (herramientas/isla6.py).\n"
"  silueta: [\n"+''.join(f"    [{x}, {y}],\n" for x, y in SILUETA)+"  ],\n"
"  zonas: [\n"+''.join(partes)+"  ],\n};\n\n"
"/** A qué sala lleva cada puerta, por zona y casilla de la puerta (en coordenadas de la zona). */\n"
"export const PUERTAS_ISLA6: Readonly<Record<string, Readonly<Record<string, string>>>> = "+pu(puertas)+";\n")
open(sys.argv[1],'w').write(ts)
for k,v in zonas.items():
    print(k, v['origen'], v['z'].w, 'x', v['z'].h); print('\n'.join(f'{i:2} '+f for i,f in enumerate(v['z'].filas()))); print()
