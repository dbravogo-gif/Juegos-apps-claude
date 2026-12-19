# Paso 4 de PLAN-ATAQUES.md (fase 2): qué aprende cada forma y a qué nivel, con los 151 ataques de
# ataques.py. Método del plan, forma por forma:
#
# 1. Su referencia (referencias.json, sacado de PokeAPI por referencias.py): qué aprende por nivel.
#    De cada ataque solo se mira el escalón (por la potencia), si es físico o especial, si es de su
#    tipo, de otro o de estado, y qué hace.
# 2. Cada hueco se cubre con uno nuestro del mismo escalón: los de su tipo, con los tipos de nuestra
#    criatura; los de otro tipo, con ese tipo; los de estado, con uno nuestro que haga lo mismo.
# 3. Los niveles, los de la referencia, encogidos o estirados entre evoluciones a las nuestras.
# 4. Físico o mágico, según su Fuerza y su Magia (las de su referencia, estadisticas.py). Si una
#    pesa claramente más que la otra (`MARCADA`), la categoría manda sobre el escalón: antes uno
#    de su categoría un escalón más abajo (o más arriba, si su nivel lo deja) que uno de la otra.
# 5. La fuerza manda: el escalón V, solo las formas finales de quintil 4 o 5.
# 6. Las iniciales (sin referencia): la curva media de las tres líneas iniciales de Platino. Lo que
#    aprenden hasta el nivel 13 no se toca (autor, 2026-11-19 y 2026-11-26, D1): solo se añade después.
#
# Las evolucionadas heredan lo de la forma anterior hasta su evolución (así los entrenadores las
# llevan bien armadas) y, si su referencia trae algo nuevo, lo aprenden al evolucionar. También los
# de daño de su tipo que la anterior aprendía después: evolucionar no hace perder ataques.
#
# Y unas reglas para que se jueguen bien (probador, 2026-12-04): nada flojo tarde (`MINIMO_A`), sin
# huecos largos sin un ataque de su tipo (`HUECO_MAX`), un ataque del tipo nuevo al evolucionar,
# cegar y cólera no antes del 12 (`DESDE_MOLESTOS`), las subidas de su categoría y el clima de su tipo.
#
# Uso, desde six-seven-islands/: python3 herramientas/criaturas/aprendizaje.py (resume y avisa).
# juego.py lo usa al escribir src/data/criaturas.ts; con «--iniciales <ruta>», escribe lo de las iniciales.
import json
import os
import statistics
import sys

sys.path.insert(0, os.path.dirname(__file__))
import ataques as AT  # noqa: E402
from estadisticas import BASE  # noqa: E402

REFS = json.load(open(os.path.join(os.path.dirname(__file__), 'referencias.json'), encoding='utf-8'))
MOV = {a['id']: a for a in AT.A}

# Desde qué nivel, cada escalón (plan: nada del III antes del 18, del IV antes del 28 ni del V antes
# del 40). El II, desde el 6: hoy ya hay ataques de 55 al 5 o 6 (Picado, Agarrón).
DESDE = {'I': 1, 'II': 6, 'III': 18, 'IV': 28, 'V': 40}
DESDE_CLIMA = AT.DESDE_NIVEL['clima']
MAX_POR_LINEA = 14
MIN_POR_LINEA = 8
MAX_A_NIVEL_1 = 4
MAX_POR_NIVEL = 2
# Nivel al que se aprende un ataque de daño que no es Común y caía al 1 en una primera forma.
NIVEL_PRIMER_TIPO = 5
# Las primeras formas, sin Lucha antes del 11 ni prioridad antes del 15 (autor, 2026-12-12: Kotono
# con Agarrón y Arrancada al 1-6 arrasaba contra tanta criatura Normal y Roca). Solo las primeras
# formas y sin pasar de su evolución, para que quien evoluciona no pierda el ataque.
DESDE_LUCHA = 11
DESDE_PRIORIDAD = 15
# Si la menor de Fuerza y Magia no llega a este tanto de la mayor, la categoría manda (paso 4).
MARCADA = 0.8
# Nada flojo tarde: desde el 25, al menos el escalón II, y desde el 35, el III (salvo los rápidos).
MINIMO_A = [(35, 'III'), (25, 'II')]
# Como mucho estos niveles seguidos sin aprender un ataque de daño de su tipo, hasta el 50.
HUECO_MAX = 14
HASTA = 50
# Los que más molestan al principio (cegar y cólera): no antes de este nivel.
DESDE_MOLESTOS = 12
MOLESTOS = ('cegar', 'colera')


def escalon(poder):
    return 'I' if poder <= 45 else 'II' if poder <= 65 else 'III' if poder <= 80 else 'IV' if poder <= 100 else 'V'


def etiqueta(a):
    """Lo que hace uno de nuestros ataques de estado, con las etiquetas de referencias.py."""
    ef = a['efectos']
    if a['escalon'] == 'clima':
        return 'clima:' + ef[0]['clima']
    tipos = [e['tipo'] for e in ef]
    if 'proteger' in tipos:
        return 'proteger'
    if 'curar' in tipos:
        return 'curar'
    if 'estado' in tipos:
        e = ef[0]['estado']
        return {'dormido': 'dormir', 'paralizado': 'paralizar', 'quemado': 'quemar', 'envenenado': 'envenenar',
                'intoxicado': 'envenenar', 'colera': 'colera'}[e]
    if 'cegar' in tipos:
        return 'cegar'
    etapas = [e for e in ef if e['tipo'] == 'etapa']
    if len(etapas) >= 2:
        return 'sube:varias'
    e = etapas[0]
    return ('sube:' if e['cambio'] > 0 else 'baja:') + e['estadistica']


ESTADOS = [a for a in AT.A if a['escalon'] in ('estado', 'clima') and not a['exclusiva']]
ETIQUETA = {a['id']: etiqueta(a) for a in ESTADOS}
# Si no hay uno nuestro que haga justo eso, el más parecido.
PARECIDO = {'baja:magia': 'baja:fuerza', 'baja:resMagica': 'baja:escudo', 'baja:celeridad': 'baja:celeridad',
            'sube:fuerza': 'sube:varias', 'sube:magia': 'sube:varias', 'sube:resMagica': 'sube:varias'}


def de_danio(tipo, esc, cat):
    """Los nuestros de ese tipo y escalón (sin las MT), con los de su categoría primero."""
    c = [a for a in AT.A if a['tipo'] == tipo and a['escalon'] == esc and not a['mt'] and not a['exclusiva'] and a['categoria'] != 'estado']
    return sorted(c, key=lambda a: a['categoria'] != cat)


def de_estado(etq, tipos):
    """Los nuestros que hacen eso: primero los de sus tipos, luego los comunes, luego los demás."""
    for e in (etq, PARECIDO.get(etq)):
        c = [a for a in ESTADOS if ETIQUETA[a['id']] == e]
        if c:
            return sorted(c, key=lambda a: (a['tipo'] not in tipos, a['tipo'] != 'comun'))
    return []


ORDEN = ['I', 'II', 'III', 'IV', 'V']


def tope_al_nivel(n):
    """El escalón más alto que se puede aprender a ese nivel (DESDE)."""
    return max((e for e in ORDEN if DESDE[e] <= n), key=ORDEN.index)


def minimo_al_nivel(n):
    """El escalón más bajo que vale la pena aprender a ese nivel (MINIMO_A)."""
    return next((e for desde, e in MINIMO_A if n >= desde), 'I')


def es_danio(mid):
    return MOV[mid]['categoria'] != 'estado'


class Linea:
    """Lo que aprende una línea evolutiva: una lista por forma.

    Un mismo ataque de la referencia se traduce al mismo nuestro en todas las formas (`mapa`): así
    la evolucionada aprende, más tarde, lo mismo que la anterior no llegó a aprender, como en el
    género. Ataques distintos de la referencia, a ataques distintos nuestros mientras queden.
    """

    def __init__(self, ids, tipos, cats, finales_fuertes, proporciones=None):
        self.ids, self.tipos, self.cats = ids, tipos, cats
        # Por forma: la menor de Fuerza y Magia entre la mayor (1, igualadas).
        self.proporciones = proporciones or [1] * len(ids)
        self.fuertes = finales_fuertes  # por forma: si puede aprender el escalón V
        self.listas = [[] for _ in ids]
        self.mapa = {}  # clave del ataque de la referencia → el nuestro
        self.vistos = {}  # firma → veces que ha salido en la lista de la forma en curso

    def usados(self):
        return {x[1] for lista in self.listas for x in lista}

    def marcada(self, k):
        return self.proporciones[k] < MARCADA

    def sabe(self, k, mid):
        return any(x[1] == mid for x in self.listas[k])

    def empezar(self, k):
        self.vistos = {}

    def clave(self, e):
        f = firma(e)
        i = self.vistos.get(f, 0)
        self.vistos[f] = i + 1
        return (f, i)

    def elegir(self, k, clave, cands):
        """El primero libre en la línea; si no queda, uno de otra forma que esta aún no sabe."""
        if clave in self.mapa and any(a['id'] == self.mapa[clave] for a in cands):
            return None if self.sabe(k, self.mapa[clave]) else self.mapa[clave]
        usados = self.usados()
        libre = next((a['id'] for a in cands if a['id'] not in usados), None)
        libre = libre or next((a['id'] for a in cands if not self.sabe(k, a['id'])), None)
        if libre and clave is not None:
            self.mapa[clave] = libre
        return libre

    def danio(self, k, nivel, poder, tipo, prioridad=0, clave=None, otra_categoria=False):
        # El escalón, el de la potencia, sin bajar del que vale la pena a su nivel, sin pasar del que
        # permite ni del IV si no es fuerte.
        esc = min(max(escalon(poder), minimo_al_nivel(nivel), key=ORDEN.index), tope_al_nivel(nivel), key=ORDEN.index)
        if esc == 'V' and not self.fuertes[k]:
            esc = 'IV'
        if prioridad > 0 and tipo in ('comun', 'aire'):
            cands = [MOV['arrancada' if tipo == 'comun' else 'aletazo']]
        else:
            # Si en ese escalón no queda, los de debajo que aún valgan y el de encima si su nivel lo
            # permite. Los flojos para su nivel, nunca: mejor no aprender nada.
            i, m = ORDEN.index(esc), ORDEN.index(minimo_al_nivel(nivel))
            debajo = [e for e in ORDEN[:i][::-1] if ORDEN.index(e) >= m]
            encima = [e for e in ORDEN[i + 1:i + 2] if DESDE[e] <= nivel and (e != 'V' or self.fuertes[k])]
            cands = [a for e in [esc] + debajo + encima for a in de_danio(tipo, e, self.cats[k])]
            if self.marcada(k):
                # La categoría manda: los suyos antes que los de la otra.
                cands.sort(key=lambda a: a['categoria'] != self.cats[k])
            # Lo que ya se tradujo antes se repite, salvo que a este nivel ya sea flojo.
            if clave in self.mapa and ORDEN.index(MOV[self.mapa[clave]]['escalon']) < m:
                clave = None
        mid = self.elegir(k, clave, cands)
        if mid and not otra_categoria and self.marcada(k) and MOV[mid]['categoria'] != self.cats[k] and self.tiene_bueno(k, MOV[mid]['tipo'], esc):
            return None  # de la otra categoría, y ya sabe uno suyo de ese tipo que vale lo mismo
        return self.poner(k, nivel, mid) if mid else None

    def tiene_bueno(self, k, tipo, esc):
        """Si sabe uno de daño de ese tipo y de su categoría, de un escalón menos que `esc` o más."""
        i = ORDEN.index(esc) - 1
        return any(MOV[x[1]]['tipo'] == tipo and MOV[x[1]]['categoria'] == self.cats[k]
                   and MOV[x[1]]['escalon'] in ORDEN and ORDEN.index(MOV[x[1]]['escalon']) >= i for x in self.listas[k])

    def estado(self, k, nivel, etq, clave=None):
        if not etq:
            return None
        if etq in ('sube:fuerza', 'sube:magia', 'sube:varias'):
            cands = self.subidas(k)
        else:
            cands = de_estado(etq, self.tipos[k])
        if etq.startswith('clima:'):
            # El clima, solo el de su tipo: un erizo de fuego no levanta una calima (autor, 2026-11-20).
            cands = [a for a in cands if a['tipo'] in self.tipos[k]]
        mid = self.elegir(k, clave, cands)
        if not mid:
            return None
        if MOV[mid]['escalon'] == 'clima':
            nivel = max(nivel, DESDE_CLIMA)
        if ETIQUETA[mid] in MOLESTOS:
            nivel = max(nivel, DESDE_MOLESTOS)
        return self.poner(k, nivel, mid)

    def subidas(self, k):
        """Las que suben varias, con la de su categoría (Fuerza o Magia): una física no aprende a
        subirse la Magia. La que lo sube todo, solo las de su tipo."""
        stat = 'fuerza' if self.cats[k] == 'fisico' else 'magia'
        c = [a for a in ESTADOS if ETIQUETA[a['id']] == 'sube:varias'
             and any(e.get('estadistica') == stat for e in a['efectos'])
             and (len(a['efectos']) < 5 or a['tipo'] in self.tipos[k])]
        return sorted(c, key=lambda a: (a['tipo'] not in self.tipos[k], a['tipo'] != 'comun'))

    def poner(self, k, nivel, mid):
        if not self.sabe(k, mid):
            self.listas[k].append([nivel, mid])
        return mid

    def cambiar(self, viejo, nuevo):
        """Cambia un ataque por otro en la forma en curso y en lo que aprendan las siguientes."""
        for c, v in self.mapa.items():
            if v == viejo:
                self.mapa[c] = nuevo


def tramos(puntos):
    """Encoge o estira los niveles de la referencia entre evoluciones: puntos (de la ref., nuestro)."""
    def nivel(n):
        for (a, x), (b, y) in zip(puntos, puntos[1:]):
            if n <= b:
                return max(1, round(x + (n - a) * (y - x) / (b - a)))
        a, x = puntos[-1]
        return max(1, n + x - a)
    return nivel


def tipo_de(entrada, ref_tipos, tipos):
    """El tipo nuestro de un ataque de la referencia: los de su tipo, a los de nuestra criatura."""
    _, _, _, _, tipo, lado = entrada[:6]
    if lado == 0:
        return tipos[0]
    if lado == 1 and len(tipos) > 1:
        return tipos[1]
    return tipo


def firma(e):
    return tuple(e[1:5]) if e[1] == 'dano' else (e[1], e[2])


def construir(formas, evoluciones):
    """formas: [{'id', 'ref', 'tipos', 'quintil'}] en orden; evoluciones: nuestros niveles de evolución."""
    refs = [REFS[f['ref']] for f in formas]
    cats = ['fisico' if BASE[f['ref']][1] >= BASE[f['ref']][3] else 'magico' for f in formas]
    props = [min(BASE[f['ref']][1], BASE[f['ref']][3]) / max(BASE[f['ref']][1], BASE[f['ref']][3]) for f in formas]
    ultima = len(formas) - 1
    fuertes = [k == ultima and f['quintil'] in ('Q4', 'Q5') for k, f in enumerate(formas)]
    L = Linea([f['id'] for f in formas], [f['tipos'] for f in formas], cats, fuertes, props)
    puntos = [(1, 1)]
    for k, o in enumerate(evoluciones[:ultima]):
        e = refs[k]['evoluciona'] or o
        puntos.append((max(e, puntos[-1][0] + 1), max(o, puntos[-1][1] + 1)))
    nivel = tramos(puntos)
    for k, (f, r) in enumerate(zip(formas, refs)):
        L.empezar(k)
        if k > 0:
            # Hereda lo de la anterior hasta su evolución; lo nuevo de su referencia, al evolucionar.
            o = evoluciones[k - 1]
            L.listas[k] = [list(x) for x in L.listas[k - 1] if x[0] <= o]
            antes = {firma(e) for e in refs[k - 1]['aprende']}
            nuevos = [e for e in r['aprende'] if e[0] <= 1 and firma(e) not in antes and e[1] == 'dano']
            for e in sorted(nuevos, key=lambda e: -e[2])[:1]:
                L.danio(k, o, e[2], tipo_de(e, r['tipos'], f['tipos']), e[6], ('evolucion', k))
            desde = puntos[k][0]
        else:
            desde = 0
        for e in r['aprende']:
            clave = L.clave(e)
            if e[0] <= desde:
                continue
            n = nivel(e[0])
            if e[1] == 'estado':
                L.estado(k, n, e[2], clave)
            else:
                L.danio(k, n, e[2], tipo_de(e, r['tipos'], f['tipos']), e[6], clave)
        if k > 0:
            # Lo de daño de su tipo que la anterior aprendía después de evolucionar, al mismo nivel.
            o = evoluciones[k - 1]
            for x in L.listas[k - 1]:
                if x[0] > o and es_danio(x[1]) and MOV[x[1]]['tipo'] in f['tipos']:
                    L.poner(k, x[0], x[1])
        reglas_forma(L, k, evoluciones)
    for k, f in enumerate(formas):
        if f['id'] in ESPECIAL_LEYENDA:
            nivel, mid = ESPECIAL_LEYENDA[f['id']]
            L.poner(k, nivel, mid)
            if len(L.usados()) > MAX_POR_LINEA:
                # Sobra el de estado más temprano que también aprendan otras: al nivel de captura no se ve.
                viejo = next(x for x in sorted(L.listas[k]) if MOV[x[1]]['categoria'] == 'estado' and not MOV[x[1]]['exclusiva'])
                L.listas[k].remove(viejo)
            L.listas[k].sort(key=lambda x: x[0])
    reglas_linea(L, evoluciones)
    return L


PODER = {'I': 40, 'II': 55, 'III': 70, 'IV': 85, 'V': 110}


def reglas_forma(L, k, evoluciones):
    """Las reglas de cada forma (tests/aprendizaje.test.ts), antes de que la siguiente herede."""
    lista = L.listas[k]
    # Un ataque de su tipo antes del nivel 12 (la primera forma) o al evolucionar (las demás).
    tope = 11 if k == 0 else evoluciones[k - 1]
    if not any(x[0] <= tope and MOV[x[1]]['tipo'] in L.tipos[k] and MOV[x[1]]['categoria'] != 'estado' for x in lista):
        temprano = next((x for x in lista if MOV[x[1]]['tipo'] in L.tipos[k] and MOV[x[1]]['escalon'] in ('I', 'II')), None)
        if temprano and k == 0:
            temprano[0] = 9
        else:
            n = 9 if k == 0 else tope
            L.danio(k, n, PODER[tope_al_nivel(n)], L.tipos[k][0], clave=('propio', k))
    # Su segundo tipo, también: si no hay ninguno, el primero de otro tipo que aprenda de nuevo pasa a ser de él.
    if len(L.tipos[k]) > 1 and not any(MOV[x[1]]['tipo'] == L.tipos[k][1] and MOV[x[1]]['categoria'] != 'estado' for x in lista):
        heredados = {x[1] for x in (L.listas[k - 1] if k else [])}
        otro = next((x for x in lista if x[1] not in heredados and MOV[x[1]]['categoria'] != 'estado'
                     and MOV[x[1]]['tipo'] not in L.tipos[k] + ['comun']), None)
        usados = L.usados()
        nuevo = otro and next((a['id'] for a in de_danio(L.tipos[k][1], MOV[otro[1]]['escalon'], L.cats[k])
                               if a['id'] not in usados), None)
        if nuevo:
            L.cambiar(otro[1], nuevo)
            otro[1] = nuevo
        else:
            n = evoluciones[k - 1] if k else 9
            L.danio(k, n, PODER[tope_al_nivel(n)], L.tipos[k][1], clave=('segundo', k))
    # Al evolucionar a un tipo nuevo, uno de daño de ese tipo entonces (o poco después).
    if k > 0:
        o = evoluciones[k - 1]
        for t in L.tipos[k]:
            if t not in L.tipos[k - 1] and not any(x[0] <= o + 3 and es_danio(x[1]) and MOV[x[1]]['tipo'] == t for x in lista):
                L.danio(k, o, PODER['II' if o < 25 else 'III'], t, clave=('nuevo', k, t))
    rellenar_huecos(L, k, evoluciones)
    if k == 0:
        # Las primeras formas empiezan con ataques comunes (y al menos uno que hace daño). Va después
        # de las de tipo, que pueden cambiar uno.
        for x in lista:
            if x[0] == 1 and MOV[x[1]]['categoria'] != 'estado' and MOV[x[1]]['tipo'] != 'comun':
                x[0] = NIVEL_PRIMER_TIPO
        tope_forma = evoluciones[0] if evoluciones and len(L.listas) > 1 else HASTA
        for x in lista:
            m = MOV[x[1]]
            desde = max(DESDE_LUCHA if m['tipo'] == 'lucha' else 1, DESDE_PRIORIDAD if m.get('prioridad', 0) > 0 else 1)
            x[0] = max(x[0], min(desde, tope_forma))
        if not any(x[0] == 1 and MOV[x[1]]['categoria'] != 'estado' for x in lista):
            hay = next((x for x in lista if x[1] == 'topetazo'), None)
            if hay:
                hay[0] = 1
            else:
                L.poner(0, 1, 'topetazo')
    # Como mucho cuatro al nivel 1 y dos en cualquier otro (sin tres preguntas seguidas de qué olvidar):
    # se quedan antes los de daño de su tipo, luego los de daño; los demás, al nivel siguiente.
    def prioridad(x):
        m = MOV[x[1]]
        return (m['categoria'] == 'estado', m['tipo'] not in L.tipos[k])
    lista.sort(key=lambda x: x[0])
    for x in sorted((x for x in lista if x[0] == 1), key=lambda x: MOV[x[1]]['categoria'] != 'estado')[MAX_A_NIVEL_1:]:
        x[0] = 3
    cambiado = True
    while cambiado:
        cambiado = False
        for n in sorted({x[0] for x in lista if x[0] > 1}):
            mismos = sorted((x for x in lista if x[0] == n), key=prioridad)
            for x in mismos[MAX_POR_NIVEL:]:
                x[0] = n + 1
                cambiado = True
    lista.sort(key=lambda x: x[0])


def rellenar_huecos(L, k, evoluciones):
    """Sin más de HUECO_MAX niveles seguidos sin un ataque de daño de su tipo: desde el primero que
    aprende hasta su evolución (las finales, hasta el 50). En medio del hueco, uno nuevo del tipo suyo
    del que sabe menos, del escalón que permita su nivel; si no queda ninguno, el hueco se queda."""
    lista = L.listas[k]
    hasta = evoluciones[k] if k < len(evoluciones) and k < len(L.listas) - 1 else HASTA
    imposibles = set()
    for _ in range(8):
        propios = sorted((x for x in lista if es_danio(x[1]) and MOV[x[1]]['tipo'] in L.tipos[k]), key=lambda x: x[0])
        niveles = [x[0] for x in propios if x[0] <= hasta]
        if not niveles:
            return
        hueco = next(((a, b) for a, b in zip(niveles, niveles[1:] + [hasta]) if b - a > HUECO_MAX and (a, b) not in imposibles), None)
        if not hueco:
            return
        n = (hueco[0] + hueco[1]) // 2
        cuantos = {t: sum(1 for x in lista if es_danio(x[1]) and MOV[x[1]]['tipo'] == t) for t in L.tipos[k]}
        t = min(L.tipos[k], key=lambda t: cuantos[t])
        # Si ya sabe todos los de sus tipos, el hueco se queda: adelantar el siguiente daba picos de
        # fuerza (Kurokin con Terronazo al 18 dejaba al comandante imposible; EQUILIBRIO.md).
        if not L.danio(k, n, PODER[min(tope_al_nivel(n), 'IV', key=ORDEN.index)], t, clave=('hueco', k, n)):
            imposibles.add(hueco)


def reglas_linea(L, evoluciones):
    """Como mucho 14 ataques distintos por línea. Sobran antes los que solo aprende una forma no
    final después de su evolución (quien evoluciona no los ve) y después los de estado del final."""
    def sobrante():
        finales = {x[1] for x in L.listas[-1]}
        for k, lista in enumerate(L.listas[:-1]):
            for x in reversed(lista):
                if x[0] > evoluciones[k] and x[1] not in finales and not any(
                        L.sabe(j, x[1]) for j in range(len(L.listas)) if j != k):
                    return x[1]
        # Sin estado que quitar (las de Q5 con la lista de la referencia entera): el que se aprende más tarde.
        return next((x[1] for x in reversed(L.listas[-1]) if MOV[x[1]]['categoria'] == 'estado'),
                    L.listas[-1][-1][1] if len(L.listas[-1]) > 1 else None)
    while len(L.usados()) > MAX_POR_LINEA:
        mid = sobrante()
        if not mid:
            break
        for lista in L.listas:
            lista[:] = [x for x in lista if x[1] != mid]
    # Y al menos MIN_POR_LINEA: las de referencia que aprenden poco (Cherubi, Feebas) se quedaban en 6
    # o 7 (lote del 2026-12-11). En el hueco más largo de la última forma, uno de daño del tipo suyo del
    # que sabe menos (o Común, si de los suyos no queda); también lo aprenden las formas anteriores que a
    # ese nivel aún no han evolucionado.
    ultima = len(L.listas) - 1
    for _ in range(MIN_POR_LINEA):
        if len(L.usados()) >= MIN_POR_LINEA:
            break
        niveles = sorted({x[0] for x in L.listas[ultima]} | {1, HASTA})
        cuantos = {t: sum(1 for x in L.listas[ultima] if es_danio(x[1]) and MOV[x[1]]['tipo'] == t) for t in L.tipos[ultima]}
        antes, mid = len(L.usados()), None
        # Del hueco más largo al más corto, hasta que en alguno quepa uno nuevo.
        for a, b in sorted(zip(niveles, niveles[1:]), key=lambda p: p[0] - p[1]):
            n = (a + b) // 2
            for t in sorted(L.tipos[ultima], key=lambda t: cuantos[t]) + ['comun']:
                # Aunque sea de la otra categoría: mejor eso que una línea con tan pocos.
                mid = L.danio(ultima, n, PODER[min(tope_al_nivel(n), 'IV', key=ORDEN.index)], t, clave=('minimo', n), otra_categoria=True)
                if mid and len(L.usados()) > antes:  # (si ya lo sabía, `poner` no lo repite)
                    break
                mid = None
            if mid:
                break
        if not mid:
            break
        for j in range(ultima):
            if n <= evoluciones[j]:
                L.poner(j, n, mid)
        for lista in L.listas:
            lista.sort(key=lambda x: x[0])


# ── Las iniciales ─────────────────────────────────────────────────────────────────────────────────
# Lo que ya aprenden hasta el nivel 13 (src/data/combate-prueba.ts): no se toca.
INICIALES_HOY = {
    'agua': ['topetazo', 'chapoteo', 'remojon', 'ola-de-cresta'],
    'planta': ['topetazo', 'mirada-fija', 'latigazo-de-musgo', 'esporas-de-hoja'],
    'infernal': ['topetazo', 'barrito', 'soplo-de-brasas', 'trompazo-de-hierro'],
    'tierra': ['topetazo', 'mirada-fija', 'arenazo', 'pisoton'],
    'roca': ['topetazo', 'caparazon', 'rodada-de-piedra', 'pisoton'],
    'electrico': ['topetazo', 'mirada-fija', 'calambrazo', 'trastada'],  # el ornitorrinco (2026-12-08)
}
# Su carácter (combate-prueba.ts, FORMAS_INICIALES) y el tipo de sus ataques de otro tipo: el
# segundo tipo de sus formas, o uno que les pega (la de Agua, mordiscos; la de fuego, su Acero).
CATEGORIA_INICIAL = {'agua': 'fisico', 'planta': 'magico', 'infernal': 'magico', 'tierra': 'magico', 'roca': 'fisico', 'electrico': 'fisico'}
COBERTURA_INICIAL = {'agua': 'oscuridad', 'planta': 'mental', 'infernal': 'acero', 'tierra': 'espectral', 'roca': 'veneno', 'electrico': 'oscuridad'}
EVOLUCION_INICIAL = [16, 34]
LINEAS_PLATINO = [['Turtwig', 'Grotle', 'Torterra'], ['Chimchar', 'Monferno', 'Infernape'], ['Piplup', 'Prinplup', 'Empoleon']]
DESDE_INICIAL = 14  # lo de antes, ya está
# Los de su tipo, escalón a escalón (probador, 2026-12-04: con la curva de Platino, la de Agua y la de
# fuego no aprendían nada de su tipo del 18 al 41). Sustituyen a los «propio» de la curva media.
ESCALERA_INICIAL = [(18, 'II'), (25, 'III'), (34, 'IV'), (47, 'V')]
# Los suyos, a mano y antes que la curva (no se recortan): los exclusivos (ataques.py) y, al
# ornitorrinco, el disco Latigazo eléctrico, el único eléctrico físico del IV (sin él, su IV a los 28
# sería mágico, y es físico).
FIRMA_INICIAL = {
    'roca': [(21, 'escudo-de-plomo'), (24, 'caja-radiactiva'), (32, 'lixiviacion')],
    'electrico': [(22, 'espolon-voltaico'), (28, 'latigazo-electrico'), (47, 'zambullida-electrica')],
}
# Los especiales nuevos (ATAQUES-ESPECIALES.md, autor 2026-12-15): solo la forma final, al evolucionar.
# Los de Roca y del ornitorrinco ya estaban arriba y conservan su nivel.
ESPECIAL_INICIAL = {'agua': 'mordida-montanera', 'planta': 'setas-del-delirio', 'infernal': 'eco-de-brasas',
                    'tierra': 'torbellino-de-animas'}
# El de cada leyenda, antes del nivel al que se captura (65, cueva-teide.ts), para que lo traiga puesto.
ESPECIAL_LEYENDA = {'c099': (57, 'permafrost'), 'c101': (55, 'glifo-alado')}
# Sin ataques de daño de la otra categoría: el ornitorrinco (autor, 2026-12-09: «debe tener suficientes
# ataques físicos buenos para no tener que tener esos mágicos»). Las demás, no: marcadas todas, a la de
# Roca y a la de fuego les entraba Respiro en sus cuatro últimos y perdían en Agaete (53 → 38 % y
# 61 → 47 % en el simulador).
SOLO_SU_CATEGORIA = {'electrico'}
# Cuántos niveles se puede retrasar un peldaño para subir de escalón.
RETRASO_MAX = 6


def curva_media():
    """Los huecos de las tres líneas iniciales de Platino, con el nivel mediano de cada uno."""
    lineas = []
    for nombres in LINEAS_PLATINO:
        refs = [REFS[n] for n in nombres]
        puntos = [(1, 1)]
        for k, o in enumerate(EVOLUCION_INICIAL):
            puntos.append((refs[k]['evoluciona'], o))
        nivel = tramos(puntos)
        huecos = {'propio': [], 'otro': [], 'estado': []}
        vistos = set()
        for k, r in enumerate(refs):
            desde = puntos[k][0] if k else 0
            for e in r['aprende']:
                if e[0] <= desde or firma(e) in vistos:
                    continue
                vistos.add(firma(e))
                if e[1] == 'estado':
                    if e[2]:
                        huecos['estado'].append((nivel(e[0]), e[2]))
                else:
                    huecos['propio' if e[5] == 0 else 'otro'].append((nivel(e[0]), escalon(e[2])))
        lineas.append(huecos)
    curva = []
    for clase in ('propio', 'otro', 'estado'):
        cuantos = round(statistics.median(len(h[clase]) for h in lineas))
        for i in range(cuantos):
            en = [h[clase][i] for h in lineas if len(h[clase]) > i]
            nivel = round(statistics.median(x[0] for x in en))
            if clase == 'estado':
                curva.append((nivel, clase, en[0][1]))
            else:
                curva.append((nivel, clase, ORDEN[round(statistics.median(ORDEN.index(x[1]) for x in en))]))
    return sorted(curva)


def peldano(L, tipo, cat, nivel, esc):
    """Un ataque de su tipo y de su categoría de ese escalón; si ya lo sabe, del siguiente (no el V),
    cuando su nivel lo permita sin retrasarlo más de RETRASO_MAX. Si no hay de su categoría, el de la
    otra, solo si aún no sabe uno suyo de ese escalón o más (el V, siempre)."""
    propios = [a for a in AT.A if a['tipo'] == tipo and not a['mt'] and not a['exclusiva'] and a['categoria'] != 'estado']
    sabe = L.usados()
    i = ORDEN.index(esc)
    for e in ORDEN[i:i + 1] + [x for x in ORDEN[i + 1:i + 2] if x != 'V']:
        n = max(nivel, DESDE[e])
        libre = next((a for a in propios if a['escalon'] == e and a['categoria'] == cat and a['id'] not in sabe), None)
        if libre and n <= nivel + RETRASO_MAX:
            return L.poner(0, n, libre['id'])
    ya = any(MOV[m]['tipo'] == tipo and MOV[m]['categoria'] == cat and ORDEN.index(MOV[m]['escalon']) >= i
             for m in sabe if MOV[m]['escalon'] in ORDEN)
    otro = next((a for a in propios if a['escalon'] == esc and a['id'] not in sabe), None)
    if otro and not ya:  # el V de la otra categoría, solo si no tiene uno suyo (su exclusivo)
        return L.poner(0, nivel, otro['id'])
    return None


def iniciales():
    """Lo que añade cada inicial desde el nivel 14: {tipo: [[nivel, ataque]]}."""
    curva = curva_media()
    salida = {}
    for tipo, hoy in INICIALES_HOY.items():
        # Las de SOLO_SU_CATEGORIA, marcadas (proporción 0): su categoría manda, y uno de la otra no
        # entra si ya saben uno suyo de ese tipo que valga lo mismo.
        marca = [0] if tipo in SOLO_SU_CATEGORIA else None
        L = Linea([tipo], [[tipo, COBERTURA_INICIAL[tipo]]], [CATEGORIA_INICIAL[tipo]], [True], marca)
        L.listas[0] = [[1, m] for m in hoy]  # lo de hoy (sus niveles reales están en combate-prueba.ts)
        firma = FIRMA_INICIAL.get(tipo, []) + ([(EVOLUCION_INICIAL[-1], ESPECIAL_INICIAL[tipo])] if tipo in ESPECIAL_INICIAL else [])
        for nivel, m in firma:
            L.poner(0, nivel, m)
        for nivel, clase, x in curva:
            if nivel < DESDE_INICIAL or clase == 'propio':
                continue
            if clase == 'estado':
                L.estado(0, nivel, x)
            else:
                L.danio(0, nivel, PODER[x], COBERTURA_INICIAL[tipo])
        for nivel, esc in ESCALERA_INICIAL:
            peldano(L, tipo, CATEGORIA_INICIAL[tipo], nivel, esc)
        # Que no pasen de 14 en total: sobran antes los de estado del final.
        while len(L.usados()) > MAX_POR_LINEA:
            suyos = {m for _, m in firma}
            sobra = (next((x for x in reversed(L.listas[0]) if MOV[x[1]]['categoria'] == 'estado' and x[1] not in suyos), None)
                     or next(x for x in reversed(L.listas[0]) if x[1] not in suyos))
            L.listas[0].remove(sobra)
        salida[tipo] = sorted(x for x in L.listas[0] if x[1] not in hoy)
    return salida


def iniciales_ts(ruta):
    """Escribe lo de las iniciales. El escalón V, solo la forma final (plan: la fuerza manda)."""
    def ts(filtro):
        entradas = []
        for tipo, lista in iniciales().items():
            pares = ', '.join(f"[{n}, '{m}']" for n, m in lista if filtro(MOV[m]['escalon'] == 'V' or m in ESPECIAL_INICIAL.values()))
            entradas.append(f"  {tipo}: [{pares}],")
        return '\n'.join(entradas)
    tipo_ts = 'Readonly<Record<string, readonly (readonly [number, string])[]>>'
    texto = ("// GENERADO por herramientas/criaturas/aprendizaje.py (PLAN-ATAQUES.md, paso 4): no se edita a mano.\n"
             "// Lo que aprenden las iniciales desde el nivel 14, con la curva media de las tres líneas\n"
             "// iniciales de Platino. Lo de antes está en combate-prueba.ts y no se toca (D1).\n\n"
             "/** Las tres formas. */\n"
             f"export const APRENDE_INICIALES_DESPUES: {tipo_ts} = {{\n{ts(lambda v: not v)}\n}};\n\n"
             "/** Solo la forma final: su ataque del escalón V y su especial (ATAQUES-ESPECIALES.md). */\n"
             f"export const APRENDE_INICIALES_FINAL: {tipo_ts} = {{\n{ts(lambda v: v)}\n}};\n")
    with open(ruta, 'w', encoding='utf-8') as f:
        f.write(texto)


# ── Las del juego ─────────────────────────────────────────────────────────────────────────────────
def lineas_del_juego():
    """{n: Linea} de las criaturas con modelo (no las iniciales), con sus tipos e ids del juego."""
    import juego
    import plan
    filas = [f for f in plan.criaturas() if f['tiene_modelo'] and not f['inicial']]
    por_n = {}
    for f in sorted(filas, key=lambda f: f['orden']):
        por_n.setdefault(f['n'], []).append(f)
    salida = {}
    for n, fs in por_n.items():
        formas = [{'id': juego.id_juego(f['archivo']), 'ref': f['ref'], 'quintil': f['quintil'],
                   'tipos': [juego.ID_TIPO[t] for t in f['tipos'].split('/')]} for f in fs]
        salida[n] = construir(formas, juego.EVOLUCION.get(n, []))
    return salida


def resumen():
    avisos = []
    for n, L in lineas_del_juego().items():
        print(f"\n{n}: {len(L.usados())} ataques")
        for k, lista in enumerate(L.listas):
            print(f"  {L.ids[k]} {L.tipos[k]} {L.cats[k][:3]}: " + ', '.join(f"{x[0]} {x[1]}" for x in lista))
        if not MIN_POR_LINEA <= len(L.usados()) <= MAX_POR_LINEA:
            avisos.append(f'{n}: {len(L.usados())} ataques')
    print('\nIniciales (desde el 14):')
    for tipo, lista in iniciales().items():
        print(f"  {tipo}: " + ', '.join(f"{n} {m}" for n, m in lista))
    print('\nCurva media:', curva_media())
    print('\nAvisos:', avisos or 'ninguno')


if __name__ == '__main__':
    if '--iniciales' in sys.argv:
        iniciales_ts(sys.argv[sys.argv.index('--iniciales') + 1])
    else:
        resumen()
