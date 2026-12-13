# Generador de la isla 6, La Palma (2026-12-13; ISLA-6.md): dibuja cada zona con rectángulos y caminos y
# escribe src/data/isla6.ts con el mapa, los personajes y a qué sala lleva cada puerta.
# Fase 1: Santa Cruz de La Palma (la llegada en barco desde Valle Gran Rey), Los Tilos y Garafía.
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
# Las demás zonas (Los Llanos, la Caldera, el Roque y Fuencaliente) llegan en las fases 2 y 3.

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
# mar. Al sur seguirá el camino a Los Llanos (fase 2).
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
z.r(14, 22, 8, 6, G); z.r(24, 22, 6, 6, G)                      # y las dehesas del sur
z.p(3, 3, 'g')                                                  # el mirador de Garafía
for x, y in ((5, 3), (9, 7), (4, 9), (11, 3), (8, 17), (4, 20), (10, 24), (5, 26), (12, 18), (8, 5), (7, 24),
             (13, 21), (21, 4), (31, 20), (20, 9), (20, 16), (13, 8), (25, 24), (16, 25), (28, 26)): z.p(x, y, 'T')
# La peña del este, más alta que el paso (3) y que el pinar (2): la isla sube hacia el centro.
alt = alturas(z, lambda x, y, c: (4 if c == '#' else 3) if x >= 31 else 2)
zonas['garafia'] = dict(nombre='Garafía', origen=(4, 4), z=z, alturas=alt, casas='rural', arboles='pino', flora='humeda')

# La costa de La Palma, con sitio para las zonas que faltan (Los Llanos, la Caldera y el Roque, debajo
# de estas tres, y Fuencaliente, al sur). Lo que queda dentro y no es de ninguna zona no se pisa.
SILUETA = [(0.5,0.5),(114.5,0.5),(114.5,66.5),(70.5,66.5),(66.5,96.5),(20.5,96.5),(20.5,68.5),(0.5,68.5)]

PERSONAJES = {
 'santacruzpalma': [
   "{ id: 'marinero-santacruzpalma', x: 23, y: 13, mira: 'e', frase: 'Este barco va y viene de Valle Gran Rey, y a cualquier isla que ya hayas abierto.' }",
   # El estibador guarda la cuesta que sube a Los Tilos: ocupa media subida y ve la otra.
   "{ id: 'estibador-santacruzpalma', x: 3, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'Cargo barcos de plátanos todo el día. Para subir a Los Tilos hay que pasar por aquí, y yo no dejo pasar a quien no sabe pelear.' }",
   "{ id: 'turista-santacruzpalma', x: 19, y: 18, mira: 'e', entrenador: { vision: 3, obligatorio: false }, frase: 'Me han dicho que en esta ciudad hasta los balcones tienen historia. ¡Y tú, ahora, un combate!' }",
   "{ id: 'guia-santacruzpalma', x: 9, y: 9, mira: 's', frase: 'Esos balcones de madera los hicieron los marineros que volvían de América. Dicen que la ciudad es la más bonita de las islas.' }",
   "{ id: 'vecina-santacruzpalma', x: 16, y: 8, mira: 'n', frase: 'La Palma es la isla bonita. Arriba, entre las nubes, hay un observatorio que mira las estrellas. Eso dicen.' }",
   "{ id: 'nino-santacruzpalma', x: 13, y: 24, mira: 'n', frase: '¡En el Barco de la Virgen cabe un museo entero! Yo sueño con que navega de verdad.' }",
 ],
 'tilos': [
   # El excursionista de la entrada: ocupa media vereda y ve la otra; no se esquiva.
   "{ id: 'excursionista-tilos', x: 31, y: 14, mira: 's', entrenador: { vision: 1, obligatorio: true }, frase: 'He subido a ver la cascada y no me deja pasar nadie. ¿Tú sí? Primero, lo que me enseñas.' }",
   "{ id: 'guarda-tilos', x: 14, y: 9, mira: 'e', entrenador: { vision: 1, obligatorio: true }, frase: 'Soy el guarda de la reserva. Aquí crece el último bosque de laurisilva de verdad: quien lo pisa, que lo respete.' }",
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
                       "{ id: 'pocion-garafia', x: 24, y: 17, objeto: 'pocion' }"]}
LETREROS = {'santacruzpalma': {'19,9': 'El Barco de la Virgen: una réplica de piedra de la nao que llevó a los marinos al otro lado del océano.\nDentro hay un museo de barcos.'},
            'tilos': {'28,25': 'La cascada de Los Tilos cae del risco entre laureles. El agua baja todo el año:\npor eso el barranco es verde hasta en agosto.',
                      '7,24': 'Mirador del Barranco del Agua. Cuando la niebla se levanta, abajo se ve el mar\ny, al este, los tejados de Santa Cruz.'},
            'garafia': {'3,3': 'Mirador de Garafía: el pinar baja hasta el mar y, los días claros, se ve El Hierro.'}}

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
