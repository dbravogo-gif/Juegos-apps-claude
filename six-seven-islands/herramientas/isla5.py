# Generador de la isla 5, La Gomera (2026-12-09; ISLA-5.md): dibuja cada zona con rectángulos y
# caminos y escribe src/data/isla5.ts con el mapa, los personajes y a qué sala lleva cada puerta.
# Fase 1: San Sebastián (la llegada en barco desde Los Cristianos), Hermigua y Agulo, y Garajonay.
# Fase 2 (2026-12-11): Agando y Chipude, con el gimnasio (de momento, solo la sala; autor).
# Uso, desde six-seven-islands/: python3 herramientas/isla5.py src/data/isla5.ts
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

# 1. San Sebastián (30 × 24): donde atraca el barco de Los Cristianos, al este, como el de verdad. El
# puerto y el paseo junto al mar, la playa al sur del muelle, casas bajas, la iglesia y el parque de
# la torre del Conde, entre palmeras. La carretera del norte (x 6..8) sube a Hermigua. Sin hierba.
z = Z(30, 24, ':'); z.borde('#')
z.r(6, 0, 3, 1, ',')                                            # la carretera de Hermigua, al norte
z.r(24, 0, 6, 24, '~')                                          # el mar, al este
z.camino([(6,0),(6,22)], ancho=3)                               # la carretera, de norte a sur
z.camino([(2,6),(23,6)], ancho=2)                               # la calle Real
z.camino([(2,13),(21,13)])                                      # la calle de la iglesia
z.camino([(2,19),(21,19)])                                      # la calle de abajo
z.camino([(22,2),(22,12)], ancho=2)                             # el paseo del mar
z.r(24, 9, 2, 1, 'P'); z.r(26, 8, 2, 2, 'B')                    # el muelle y el barco de Los Cristianos
z.r(19, 14, 5, 9, 'a')                                          # la playa de San Sebastián
z.edificio(10, 2, 4, 3, 'R', 11, 'refugio-sansebastian')
z.edificio(15, 2, 4, 3, 'S', 16, 'tienda-sansebastian')
z.edificio(10, 9, 4, 3, 'C', 11, 'casa-sansebastian-1')
z.edificio(15, 9, 4, 3, 'C', 16, 'casa-sansebastian-2')
z.r(2, 9, 3, 3, 'M')                                            # la iglesia de la Asunción (sin puerta)
z.edificio(1, 15, 4, 3, 'C', 2, 'casa-colon')                   # la casa donde paraban los barcos de Indias
z.r(10, 15, 8, 3, '.')                                          # el parque de la torre del Conde
for x, y in ((10, 15), (17, 15), (10, 17), (17, 17), (12, 21), (16, 21), (20, 2), (20, 4)): z.p(x, y, 'T')
z.p(13, 16, 'f')                                                # la torre del Conde
alt = alturas(z, lambda x, y, c: 0 if c in '~aPB' else 1)
zonas['sansebastian'] = dict(nombre='San Sebastián', origen=(0, 0), z=z, alturas=alt, casas='balcones', arboles='palmera',
                             suelo="{ ':': '#CFC6B4', ',': '#AFA697' }")

# 2. Hermigua y Agulo (34 × 26): la carretera del norte sube por el valle de Hermigua, de plataneras,
# hasta el mar; los roques de San Pedro salen del agua. Agulo, arriba a la izquierda, sobre el
# acantilado: casas apiñadas, refugio y tienda. Por Agulo se sube al monte de Garajonay (al oeste).
z = Z(34, 26, ':'); z.borde('#')
z.r(0, 0, 34, 3, '~')                                           # el mar, al norte
z.r(18, 3, 10, 1, 'a')                                          # la playa de Hermigua
for x, y in ((21, 1), (24, 0)): z.p(x, y, 'I')                  # los roques de San Pedro
z.camino([(30,25),(30,12)], ancho=3)                            # la carretera de San Sebastián
z.camino([(8,12),(32,12)], ancho=2)                             # la calle de Hermigua
z.camino([(8,7),(8,13)], ancho=2)                               # la subida a Agulo
z.camino([(0,7),(16,7)], ancho=2)                               # la calle de Agulo, que sale al monte
z.camino([(24,4),(24,11)])                                      # la bajada a la playa
z.edificio(2, 3, 4, 3, 'R', 3, 'refugio-agulo')
z.edificio(11, 3, 4, 3, 'S', 12, 'tienda-agulo')
z.edificio(11, 9, 4, 3, 'C', 12, 'casa-agulo')
z.edificio(18, 8, 4, 3, 'C', 19, 'casa-hermigua-1')
z.edificio(26, 8, 3, 3, 'C', 27, 'casa-hermigua-2')
# La finca de plataneras: filas de plataneras con hierba alta entre ellas.
for y in range(15, 23): z.r(12, y, 16, 1, 'b' if y % 2 else '"')
# Los bancales de la ladera oeste, con sus muros y la hierba alta.
z.r(1, 15, 9, 8, '"')
for y in (17, 20): z.r(1, y, 9, 1, '='); z.p(3 if y == 17 else 7, y, '"')
for x, y in ((6, 4), (8, 4), (31, 5), (20, 13), (14, 23), (25, 23), (2, 24)): z.p(x, y, 'T')
def h_hermigua(x, y, c):
    # La playa a ras del mar; Agulo, entero en la meseta (el refugio y la tienda empiezan en la fila 3).
    if c in '~Ia': return 0
    return 2 if x <= 16 and y <= 8 else 1
alt = alturas(z, h_hermigua)
zonas['hermigua'] = dict(nombre='Hermigua y Agulo', origen=(-24, -26), z=z, alturas=alt, casas='rural', arboles='palmera', flora='humeda')

# 3. Garajonay (36 × 30): el monte de laurisilva, con niebla cerrada. Un laberinto de veredas entre
# laureles, con hierba alta: no se cruza sin pisarla. En cada cruce, alguien silba hacia dónde seguir
# (lo enseña sin riesgo, para el gimnasio de Mental). Los ramales equivocados acaban en objetos. Al
# final, el Alto de Garajonay, donde te espera tu segundo amigo (HISTORIA.md).
z = Z(36, 30, 'T'); z.borde('#')
z.camino([(28,4),(35,4)], c='"', ancho=2)                       # la entrada, desde Agulo
z.camino([(28,1),(28,13)], c='"', ancho=2)                      # cruce 1: al norte, ramal sin salida
z.camino([(18,12),(29,12)], c='"', ancho=2)
z.camino([(18,6),(18,25)], c='"', ancho=2)                      # cruce 2: al norte, ramal sin salida
z.camino([(18,24),(31,24)], c='"', ancho=2)                     # cruce 3: al este, ramal sin salida
z.camino([(6,24),(19,24)], c='"', ancho=2)
z.camino([(6,8),(6,25)], c='"', ancho=2)                        # la subida al Alto
z.r(2, 2, 9, 6, ':')                                            # el Alto de Garajonay, despejado
z.p(4, 3, 'g')                                                  # la piedra del mirador
for x, y in ((2, 2), (10, 2), (2, 7)): z.p(x, y, 'T')
# La bajada a Agando (fase 2), por el sur: la niebla la cierra hasta que encuentras a tu amigo en el Alto.
z.camino([(6,26),(6,29)], ancho=2)
z.r(6, 27, 2, 1, 'X')
alt = alturas(z, lambda x, y, c: 4 if x <= 10 and y <= 7 else 3)
zonas['garajonay'] = dict(nombre='Garajonay', origen=(-60, -23), z=z, alturas=alt, hierba=True, arboles='laurel',
                          flora='laurisilva', clima='niebla',
                          cierre=('silbo-garajonay', 'La niebla es tan cerrada que no te atreves a seguir. Desde el Alto, alguien silba sin parar.'))

# 4. Agando y Chipude (40 × 30): de la niebla de Garajonay se baja al malpaís de los Roques, los
# pitones de lava de Agando, Ojila y La Zarcita, con su mirador: lo más duro antes del gimnasio, y no
# se cruza sin pisarlo. Una vereda estrecha baja al pueblo de Chipude, bajo la mesa de La Fortaleza:
# refugio, tienda, casas y el gimnasio. Al noroeste, bancales con hierba alta (opcionales). Al oeste
# seguirá Valle Gran Rey (fase 3).
z = Z(40, 30, ':'); z.borde('#')
z.camino([(8,0),(8,4)], ancho=2)                                # desde Garajonay
z.camino([(8,4),(22,4)], ancho=2)                               # hacia los Roques
z.r(22, 1, 17, 12, ';')                                         # el malpaís de los Roques
# Agando, Ojila, La Zarcita...; ninguno justo al sur de donde se pasa, que taparía al jugador (probador).
for x, y in ((26, 3), (30, 2), (33, 6), (23, 11), (35, 3)): z.p(x, y, 'I')
z.p(37, 10, 'g')                                                # el mirador de los Roques
z.p(21, 3, 'g')                                                 # el letrero: la bajada, junto al mirador
z.camino([(34,13),(34,18)])                                     # la vereda estrecha que baja al pueblo
z.r(33, 13, 1, 5, '#'); z.r(35, 13, 4, 5, '#')                  # entre riscos
# La cresta que separa lo de arriba del pueblo: solo se baja por la vereda (y por el malpaís).
z.r(1, 14, 32, 1, '#'); z.r(22, 13, 11, 1, '#')
# Los bancales del noroeste: hierba alta entre muros, a un lado del camino.
z.r(2, 7, 17, 7, '"')
for y in (9, 12): z.r(2, y, 17, 1, '='); z.p(4 if y == 9 else 15, y, '"')
z.camino([(10,6),(10,7)])                                       # la entrada a los bancales
# Chipude: la calle de arriba, con refugio, tienda y una casa; la de abajo, con el gimnasio y dos
# casas; las une un callejón. La mesa de La Fortaleza, al oeste.
z.camino([(10,18),(35,18)], ancho=2)
z.camino([(10,25),(36,25)], ancho=2)
z.camino([(31,19),(31,25)], ancho=2)
z.edificio(13, 15, 4, 3, 'R', 14, 'refugio-chipude')
z.edificio(19, 15, 4, 3, 'S', 20, 'tienda-chipude')
z.edificio(25, 15, 3, 3, 'C', 26, 'casa-chipude-1')
z.edificio(17, 21, 6, 4, 'G', 20, 'gimnasio-chipude')
z.edificio(11, 22, 4, 3, 'C', 12, 'casa-chipude-2')
z.edificio(26, 22, 3, 3, 'C', 27, 'casa-chipude-3')
# La mesa de La Fortaleza, pegada a la cresta: con un hueco en la fila 15, el jugador andaba
# escondido detrás de la mesa (probador, 2026-12-11).
z.r(1, 15, 8, 14, '#')
z.p(9, 20, 'g')                                                 # su piedra, con la historia
for x, y in ((12, 20), (24, 20), (34, 21), (36, 27), (14, 27), (20, 7), (3, 5)): z.p(x, y, 'T')
def h_chipude(x, y, c):
    # La Fortaleza, una mesa de roca muy por encima del pueblo: alta, para que se vea su pared.
    return 8 if c == '#' and 1 <= x <= 8 and 15 <= y <= 28 else 3
alt = alturas(z, h_chipude)
zonas['chipude'] = dict(nombre='Agando y Chipude', origen=(-62, 7), z=z, alturas=alt, hierba=True, casas='rural', arboles='pino',
                        flora='volcan')

# Toda la isla, desplazada para que no haya coordenadas negativas. Las fases siguientes crecen al
# sur y al oeste (Agando, Chipude, Valle Gran Rey).
DESPLAZAMIENTO = 82
DESPLAZAMIENTO_Y = 34
for v in zonas.values(): v['origen'] = (v['origen'][0] + DESPLAZAMIENTO, v['origen'][1] + DESPLAZAMIENTO_Y)

# La costa de La Gomera, solo el trozo construido: el mar de San Sebastián y el del norte de
# Hermigua quedan fuera. Garajonay, en el centro de la isla, con tierra alrededor: al norte, la costa
# sube en diagonal hacia Vallehermoso; al oeste y al sur, el resto de la isla (fases 2 y 3). Con la
# costa pegada al Alto, parecía un monte junto al mar.
SILUETA = [(-80.5,-33.5),(-45.5,-33.5),(-24.5,-23.5),(9.5,-23.5),(23.5,-9.5),(23.5,23.5),(-5.5,31.5),(-18.5,42.5),(-80.5,42.5)]
SILUETA = [(x + DESPLAZAMIENTO, y + DESPLAZAMIENTO_Y) for x, y in SILUETA]

PERSONAJES = {
 'sansebastian': [
   "{ id: 'marinero-sansebastian', x: 23, y: 8, mira: 'e', frase: 'Este barco va y viene de Los Cristianos.' }",
   "{ id: 'guia-sansebastian', x: 9, y: 4, mira: 's', frase: 'Para ir a Hermigua, coge la carretera del norte. Arriba, en el monte, siempre hay niebla.' }",
   "{ id: 'pescador-sansebastian', x: 21, y: 9, mira: 'e', entrenador: { vision: 2, obligatorio: true }, frase: 'Desde este muelle se ve el Teide, enfrente. ¿Vienes de allí? ¡A ver qué has aprendido!' }",
   "{ id: 'paseante-torre', x: 14, y: 14, mira: 's', entrenador: { vision: 2, obligatorio: false }, frase: 'Paseo cada tarde alrededor de la torre del Conde. Hoy, con combate incluido.' }",
   "{ id: 'vecina-sansebastian', x: 4, y: 12, mira: 's', frase: 'En La Gomera la gente se habla silbando de un barranco a otro. Se oye a kilómetros.' }",
   "{ id: 'nino-sansebastian', x: 21, y: 16, mira: 'o', frase: 'Dicen que con una caña se pescan criaturas desde el muelle. Yo nunca he cogido ninguna.' }",
 ],
 'hermigua': [
   "{ id: 'platanero-hermigua', x: 13, y: 16, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Entre las plataneras se esconden criaturas que no salen en Tenerife. ¡Y yo me escondo con ellas!' }",
   "{ id: 'senderista-hermigua', x: 29, y: 24, mira: 'e', entrenador: { vision: 3, obligatorio: true }, frase: 'Subo andando desde San Sebastián. Me sobran fuerzas para un combate.' }",
   "{ id: 'pescadora-hermigua', x: 22, y: 4, mira: 's', entrenador: { vision: 2, obligatorio: false }, frase: 'Desde esta playa se ven los roques de San Pedro. Dicen que son dos hermanos que se quedaron de piedra.' }",
   # El silbador de Agulo guarda la subida al monte: enseña lo que es el silbo.
   "{ id: 'silbador-agulo', x: 1, y: 8, mira: 'n', entrenador: { vision: 1, obligatorio: true }, frase: '¡Fiu, fiuuu! Así te he oído venir desde abajo. Si quieres subir al monte, aprende a escuchar.' }",
   "{ id: 'vecina-hermigua', x: 21, y: 13, mira: 's', frase: 'Todo el valle es de plátanos. Bajan en camiones hasta el muelle y de allí, en barco, a todas partes.' }",
   "{ id: 'vecino-agulo', x: 9, y: 6, mira: 's', frase: 'Agulo está colgado del acantilado. Desde aquí arriba, los días claros, se ve el Teide flotando sobre las nubes.' }",
 ],
 'garajonay': [
   "{ id: 'silbador-garajonay-1', x: 29, y: 5, mira: 'o', frase: '¡Fiu-fiuuu, fiu! El silbo dice: «al sur, no al norte». Por el norte solo hay laureles.' }",
   "{ id: 'silbador-garajonay-2', x: 18, y: 13, mira: 'o', frase: '¡Fiuuu, fi-fiu! El silbo dice: «baja hacia el sur». Por arriba la vereda se acaba.' }",
   "{ id: 'silbador-garajonay-3', x: 18, y: 25, mira: 'n', frase: '¡Fi-fiuuu! El silbo dice: «al oeste, y luego arriba». Alguien silba desde el Alto: te está buscando.' }",
   "{ id: 'buscador-garajonay', x: 23, y: 12, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'Busco las criaturas que solo salen con niebla. ¡Contigo ya he encontrado una!' }",
   "{ id: 'excursionista-garajonay', x: 12, y: 24, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Llevo una hora dando vueltas. ¿Tú sabes salir de aquí? Primero, un combate.' }",
   # El guarda del monte, en la subida al Alto: ocupa media vereda y ve la otra mitad; no se esquiva.
   "{ id: 'guarda-garajonay', x: 6, y: 13, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Soy el guarda del parque. Al Alto solo sube quien respeta el monte. Demuéstramelo.' }",
   # Tu segundo amigo, en el Alto: se ha perdido en la niebla y os encontráis silbando (HISTORIA.md).
   "{ id: 'amigo2-garajonay', x: 6, y: 5, mira: 's', uniforme: 'amigo2' }",
   # Cura antes de lo más duro (Agando): de Agulo hasta aquí no hay refugio (probador, 2026-12-11).
   "{ id: 'vecina-alto', x: 9, y: 6, mira: 'o', frase: 'Subo cada día del caserío de El Cedro con agua de la fuente. Bebe, y que beban tus criaturas: lo que queda hasta Chipude es duro.' }",
 ],
 'chipude': [
   # Ve las dos casillas de la vereda que sale de la niebla: no se esquiva.
   "{ id: 'pastor-agando', x: 10, y: 1, mira: 'o', entrenador: { vision: 2, obligatorio: true }, frase: 'Bajas de la niebla como mis cabras: despistado. A ver si peleas mejor de lo que te orientas.' }",
   "{ id: 'geologo-agando', x: 30, y: 6, mira: 's', entrenador: { vision: 3, obligatorio: false }, frase: 'Estos roques son las chimeneas de volcanes viejos: la lava se enfrió dentro y el resto se lo llevó el tiempo.' }",
   # Al pie de la vereda estrecha, a la entrada del pueblo: ve donde acaba, no se esquiva. Arriba, la
   # cresta la tapaba y solo asomaba el casco (probador, 2026-12-11).
   "{ id: 'escaladora-agando', x: 35, y: 18, mira: 'o', entrenador: { vision: 2, obligatorio: true }, frase: 'He subido al Roque de Agando con cuerdas. Si has bajado esa vereda sin caerte, a ver si también sabes pelear.' }",
   "{ id: 'pastora-bancales', x: 17, y: 13, mira: 'o', entrenador: { vision: 3, obligatorio: false }, frase: 'En estos bancales se sembraba trigo para el gofio. Ahora crece hierba, y entre la hierba, criaturas.' }",
   "{ id: 'alfarera-chipude', x: 36, y: 24, mira: 'o', entrenador: { vision: 2, obligatorio: false }, frase: 'Hago loza como mi abuela: sin torno, a mano, con barro de aquí. ¿Y tus criaturas, de qué barro son?' }",
   "{ id: 'guia-chipude', x: 11, y: 17, mira: 's', frase: 'Esa mesa de roca es La Fortaleza. Arriba se refugiaban los antiguos gomeros cuando llegaban barcos.' }",
   "{ id: 'vecina-chipude', x: 24, y: 19, mira: 'n', frase: 'El gimnasio está cerrado: la líder anda de viaje. Dicen que vuelve pronto.' }",
   "{ id: 'nino-chipude', x: 29, y: 26, mira: 'n', frase: '¡Desde el mirador de los Roques se ve el Teide! Yo silbo desde allí y me contesta el eco.' }",
 ],
}
OBJETOS = {'sansebastian': ["{ id: 'pocion-playa-gomera', x: 23, y: 21, objeto: 'pocion' }"],
           'hermigua': ["{ id: 'superpocion-platanera-gomera', x: 27, y: 22, objeto: 'superpocion' }", "{ id: 'cubo-bancal', x: 1, y: 22, objeto: 'cubo-blanco' }"],
           'garajonay': ["{ id: 'superpocion-garajonay-1', x: 28, y: 1, objeto: 'superpocion' }",
                         "{ id: 'cubo-garajonay', x: 18, y: 6, objeto: 'cubo-blanco' }",
                         "{ id: 'superpocion-garajonay-2', x: 31, y: 25, objeto: 'superpocion' }"],
           'chipude': ["{ id: 'superpocion-bancales', x: 3, y: 13, objeto: 'superpocion' }",
                       "{ id: 'cubo-roques', x: 38, y: 1, objeto: 'cubo-blanco' }",
                       "{ id: 'pocion-chipude', x: 35, y: 26, objeto: 'pocion' }"]}
LETREROS = {'sansebastian': {'13,16': 'La torre del Conde, de piedra roja, entre palmeras.\nLa levantaron hace más de quinientos años para defender el puerto.'},
            'chipude': {'21,3': 'Roques de Agando. Para bajar a Chipude, cruza el malpaís hasta el mirador:\njunto a él empieza la vereda.',
                        '37,10': 'Mirador de los Roques: Agando, Ojila, La Zarcita y Carmona, pitones de lava de volcanes muy viejos.\nLos días claros, al fondo, el Teide.',
                        '9,20': 'La Fortaleza de Chipude, una mesa de roca que se ve desde media isla.\nArriba se refugiaban los antiguos gomeros, y allí guardaban su ganado.'},
            'garajonay': {'4,3': 'El Alto de Garajonay, el punto más alto de La Gomera.\nCon niebla no se ve nada; sin ella, se ven Tenerife y el Teide, y al oeste La Palma y El Hierro.'}}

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

ts=("// Isla 5, inspirada en La Gomera (2026-12-09): el mapa por casillas (ISLA-5.md). Lo genera\n"
"// herramientas/isla5.py; las pruebas lo vigilan. Fase 1: San Sebastián, Hermigua y Agulo, y Garajonay.\n"
"// Fase 2 (2026-12-11): Agando y Chipude, con el gimnasio (solo la sala, hasta que el autor elija).\n"
"// Una letra por casilla, con la leyenda de src/core/mundo.ts. Las coordenadas de personajes y\n"
"// objetos son de su zona: x hacia el este, y hacia el sur. Los interiores van aparte.\n"
"import type { DefIsla } from '../core/mundo';\n\n"
"export const ISLA_5: DefIsla = {\n  id: 'gomera',\n  inicio: { zona: 'sansebastian', x: 24, y: 9 },\n"
"  // El gimnasio de Chipude: su tipo y su mecánica, los elige el autor con los demás (ISLA-5.md).\n"
"  // La isla verde de los barrancos: cumbres pardas y la hierba alta, verde oscuro, de laurisilva.\n"
"  colores: {\n    cumbre: '#7E7A5C',\n    ladoCumbre: '#5E5A44',\n    matas: '#46723A',\n  },\n"
"  bosque: 'pino',\n"
"  // La costa de La Gomera, solo lo construido (herramientas/isla5.py).\n"
"  silueta: [\n"+''.join(f"    [{x}, {y}],\n" for x, y in SILUETA)+"  ],\n"
"  zonas: [\n"+''.join(partes)+"  ],\n};\n\n"
"/** A qué sala lleva cada puerta, por zona y casilla de la puerta (en coordenadas de la zona). */\n"
"export const PUERTAS_ISLA5: Readonly<Record<string, Readonly<Record<string, string>>>> = "+pu(puertas)+";\n")
open(sys.argv[1],'w').write(ts)
for k,v in zonas.items():
    print(k, v['origen'], v['z'].w, 'x', v['z'].h); print('\n'.join(f'{i:2} '+f for i,f in enumerate(v['z'].filas()))); print()
