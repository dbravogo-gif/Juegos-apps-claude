# Instrucciones para Codex (y otros agentes que no son Claude)

Este repositorio lo trabaja normalmente Claude Code. Sus reglas valen igual para ti: lee antes
`CLAUDE.md`, `CONSTITUCION.md` y, si tocas Six-seven islands, `six-seven-islands/CLAUDE.md` y
`six-seven-islands/ESTADO.md`. Si algo de aquí choca con ellos, mandan ellos.

## Lo esencial

- Todo en español: código, comentarios, textos y mensajes de commit.
- Toca solo la carpeta del proyecto que te pidan. Nunca `.github/`.
- Un cambio pequeño por PR, con las pruebas en verde: `npm ci` y `npm test` en la carpeta del
  proyecto. En Six-seven islands, además `npm run build` y, si tocas criaturas, niveles, ataques,
  encuentros o entrenadores, `npm run equilibrio` (reescribe `EQUILIBRIO.md`: súbelo en el PR).
- La lógica va en `src/core/`, pura y determinista: sin DOM, sin `Math.random` ni reloj. Cada
  regla nueva, con su prueba en `tests/`.
- Nada copiado de obras ajenas (nombres, personajes, arte, música). Sin dependencias nuevas.
- Ni secretos ni claves en ningún archivo.
- **No fusiones tus PR:** ábrelos contra `main` y déjalos para el autor o para Claude. Ramas
  `codex/<tema>`.
- En la descripción del PR: qué cambia, cómo lo comprobaste (la salida de las pruebas) y qué
  queda en duda. No inventes: si no lo comprobaste, dilo.

## Six-seven islands: datos de criaturas

- `src/data/criaturas.ts` **se genera**: no lo edites a mano. La fuente es
  `six-seven-islands/PLAN-CRIATURAS.md`; después se ejecuta `python3 herramientas/criaturas/juego.py`
  (desde `six-seven-islands/`), que rehace `criaturas.ts`, las miniaturas y el brillo.
- Dónde salen las salvajes: `src/data/encuentros-isla1.ts` a `encuentros-isla6.ts`
  (1 Lanzarote, 2 Fuerteventura, 3 Gran Canaria, 4 Tenerife, 5 La Gomera, 6 La Palma).
- Tipos y su tabla: `src/data/tipos.ts`. Lo que recibe de media una combinación:
  `recibidoMedio` en `src/core/tipos.ts`.

## Qué hay por hacer

Lo decidido por el autor y pendiente de construir está en
`six-seven-islands/TAREAS-AUTOR.md`, sección 4, «Definido, pendiente de desarrollo». Orden
recomendado, de menos a más riesgo, un PR cada uno:

1. Ninef evoluciona a 7 y 10 y sale en Lanzarote y Fuerteventura; Winstal y Ninfast, solo en zonas
   de su nivel hasta Gran Canaria; en La Gomera y La Palma, solo Cicadread, Beetlex y Escolper.
2. Los tipos nuevos de las legendarias (la tabla de la sección 4) y la Guardiana del mar de nubes
   (Pok203) como criatura rara Aire/Agua. Si una legendaria aún no está en el juego, basta con
   `PLAN-CRIATURAS.md`.
3. Gorstoll y sus «ganas»: necesita una pasiva nueva en el núcleo de combate (`src/core/`), con
   pruebas de la curva (barra 0 % → 50 % de Ataque y Velocidad; 50 % → 70 %; 75 % → 85 %;
   100 % → 100 %) y un tope de Velocidad. Es el más delicado: explica bien el diseño en el PR.
