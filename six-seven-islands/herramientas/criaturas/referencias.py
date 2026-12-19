# Extrae de los CSV públicos de PokeAPI (licencia BSD-3, CREDITS.md; Copyright (c) © 2013–2023 Paul
# Hallett and PokéAPI contributors) lo que hace falta para el paso 4 de PLAN-ATAQUES.md: qué
# aprende por nivel cada referencia y a qué nivel evoluciona. Escribe referencias.json, pequeño,
# para que aprendizaje.py no necesite los CSV (11 MB).
#
# R8: solo números y mecánicas. De cada ataque de la referencia se guarda el nivel, la potencia, si es
# físico o especial, su tipo traducido a los nuestros (y si es uno de los de la referencia), su
# prioridad y lo que hace, nunca su nombre. Los nombres de las referencias ya están en
# estadisticas.py y PLAN-CRIATURAS.md, y no salen en el juego.
#
# Uso, desde six-seven-islands/: python3 herramientas/criaturas/referencias.py <carpeta de los CSV>
# Los CSV, de https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv: pokemon, pokemon_types,
# pokemon_moves, pokemon_species, pokemon_evolution, moves, move_changelog, move_meta y
# move_meta_stat_changes. Potencia y tipo, los de la versión de la que se toma el aprendizaje (el
# historial de cambios: Platino no es como hoy).
import csv
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import plan  # noqa: E402

SALIDA = os.path.join(os.path.dirname(__file__), 'referencias.json')
PLATINO, BLANCO_NEGRO = '9', '11'
# Las tres líneas iniciales de Platino: la curva media de nuestras iniciales (PLAN-ATAQUES, fase 2).
INICIALES_PLATINO = ['Turtwig', 'Grotle', 'Torterra', 'Chimchar', 'Monferno', 'Infernape', 'Piplup', 'Prinplup', 'Empoleon']

# Tipos de PokeAPI → los nuestros (el Hada no existe en la 4.ª generación).
TIPO = {1: 'comun', 2: 'lucha', 3: 'aire', 4: 'veneno', 5: 'tierra', 6: 'roca', 7: 'bicho', 8: 'espectral', 9: 'acero',
        10: 'infernal', 11: 'agua', 12: 'planta', 13: 'electrico', 14: 'mental', 15: 'hielo', 16: 'ancestral',
        17: 'oscuridad', 18: 'mental'}
ESTADISTICA = {2: 'fuerza', 3: 'escudo', 4: 'magia', 5: 'resMagica', 6: 'celeridad', 8: 'celeridad'}
ESTADO = {1: 'paralizar', 2: 'dormir', 4: 'quemar', 5: 'envenenar', 6: 'colera'}
CLIMA = {'rain-dance': 'lluvia', 'sunny-day': 'sol', 'sandstorm': 'arena', 'hail': 'granizo'}
PROTEGER = {'protect', 'detect'}
CURAR = {'rest'}


def leer(carpeta, nombre):
    with open(os.path.join(carpeta, f'{nombre}.csv'), encoding='utf-8') as f:
        return list(csv.DictReader(f))


def etiqueta_estado(m, meta, cambios):
    """Lo que hace un ataque de estado, con una etiqueta que aprendizaje.py sabe traducir."""
    if m['identifier'] in CLIMA:
        return f"clima:{CLIMA[m['identifier']]}"
    if m['identifier'] in PROTEGER:
        return 'proteger'
    if m['identifier'] in CURAR or int(meta.get('healing') or 0) > 0:
        return 'curar'
    if (meta.get('meta_ailment_id') or '0') in map(str, ESTADO):
        return ESTADO[int(meta['meta_ailment_id'])]
    suben = [ESTADISTICA[s] for s, c in cambios if c > 0 and s in ESTADISTICA]
    bajan = [(s, c) for s, c in cambios if c < 0]
    if len(set(suben)) >= 2:
        return 'sube:varias'
    if suben:
        return f'sube:{suben[0]}'
    if bajan:
        s = bajan[0][0]
        return 'cegar' if s == 7 else f'baja:{ESTADISTICA[s]}' if s in ESTADISTICA else None
    return None


def main(carpeta):
    pokemon = {r['identifier']: r for r in leer(carpeta, 'pokemon')}
    tipos = {}
    for r in leer(carpeta, 'pokemon_types'):
        tipos.setdefault(r['pokemon_id'], []).append((int(r['slot']), int(r['type_id'])))
    movs = {r['id']: r for r in leer(carpeta, 'moves')}
    # Cada fila del historial dice cómo era el ataque ANTES de esa versión.
    historial = {}
    for r in leer(carpeta, 'move_changelog'):
        historial.setdefault(r['move_id'], []).append(r)

    def en_version(mid, vg):
        m = dict(movs[mid])
        for campo in ('power', 'type_id'):
            antes = [r for r in historial.get(mid, []) if int(r['changed_in_version_group_id']) > int(vg) and r[campo]]
            if antes:
                m[campo] = min(antes, key=lambda r: int(r['changed_in_version_group_id']))[campo]
        return m
    meta = {r['move_id']: r for r in leer(carpeta, 'move_meta')}
    cambios = {}
    for r in leer(carpeta, 'move_meta_stat_changes'):
        cambios.setdefault(r['move_id'], []).append((int(r['stat_id']), int(r['change'])))
    especies = {r['id']: r for r in leer(carpeta, 'pokemon_species')}
    evolucion = {}
    for r in leer(carpeta, 'pokemon_evolution'):
        desde = especies[r['evolved_species_id']]['evolves_from_species_id']
        if r['minimum_level'] and desde not in evolucion:
            evolucion[desde] = int(r['minimum_level'])
    aprende = {}
    for r in leer(carpeta, 'pokemon_moves'):
        if r['pokemon_move_method_id'] == '1' and r['version_group_id'] in (PLATINO, BLANCO_NEGRO):
            aprende.setdefault((r['pokemon_id'], r['version_group_id']), []).append((int(r['level']), int(r['order'] or 0), r['move_id']))
    filas = plan.criaturas()
    refs = sorted({f['ref'] for f in filas if f['tiene_modelo'] and not f['inicial']} | set(INICIALES_PLATINO))
    salida = {}
    for ref in refs:
        clave = ref.lower().replace('. ', '-').replace(' ', '-')
        # Las que tienen formas (Darmanitan) van en PokeAPI con un sufijo: la primera es la normal.
        p = pokemon.get(clave) or pokemon[next(k for k in pokemon if k.startswith(clave + '-'))]
        pid = p['id']
        propios = [t for _, t in sorted(tipos[pid])]
        vg = PLATINO if (pid, PLATINO) in aprende else BLANCO_NEGRO
        lista = []
        for nivel, _, mid in sorted(aprende[(pid, vg)]):
            m, mm = en_version(mid, vg), meta.get(mid, {})
            if mm.get('meta_category_id') == '9':
                continue  # los de un golpe: aquí no hay
            if m['damage_class_id'] == '1':
                lista.append([nivel, 'estado', etiqueta_estado(m, mm, cambios.get(mid, []))])
            else:
                t = int(m['type_id'])
                lado = propios.index(t) if t in propios else -1
                # Los de potencia variable (según el peso, la vida…), como un escalón II.
                lista.append([nivel, 'dano', int(m['power'] or 60), 'fis' if m['damage_class_id'] == '2' else 'mag', TIPO[t], lado,
                              int(m['priority'] or 0)])
        salida[ref] = {'tipos': [TIPO[t] for t in propios], 'evoluciona': evolucion.get(p['species_id']),
                       'version': 'platino' if vg == PLATINO else 'blanco-negro', 'aprende': lista}
    with open(SALIDA, 'w', encoding='utf-8') as f:
        json.dump(salida, f, ensure_ascii=False, indent=0, separators=(',', ':'))
        f.write('\n')
    print(f'{len(salida)} referencias en {os.path.relpath(SALIDA)}')


if __name__ == '__main__':
    main(sys.argv[1])
