# Reparto de tareas por modelo y esfuerzo

Para gastar lo justo (R9, plan Pro): cada tarea pendiente, con el modelo y el esfuerzo con que se hace bien.
Es una **recomendación mía, no una medida** (confianza media): la regla es empezar por lo más barato que
cumpla y subir si el resultado falla las pruebas o la revisión. Fable no se usa. Lo de ChatGPT Plus, al final.

Cambias de modelo con `/model` al empezar la sesión (el esfuerzo se elige en el mismo menú; compruébalo en
tu versión). Una tarea por sesión (constitución, «Modos de gasto»). Todas empiezan con «Lee `ESTADO.md` y
`TAREAS-AUTOR.md`, sección 4».

## Lo que pides a Claude

| # | Tarea | Modelo | Esfuerzo | Por qué |
| --- | --- | --- | --- | --- |
| 1 | Ninef a 7 y 10 y repartir los bichos por zona y nivel (`PLAN-CRIATURAS.md`, `juego.py`, encuentros, `npm run equilibrio`) | Sonnet | medio | Cambio de datos con pruebas que lo vigilan |
| 2 | Tipos nuevos de las legendarias y Pok203 como criatura rara Aire/Agua | Sonnet | bajo | Datos y una tabla; sin diseño |
| 3 | Gorstoll y sus «ganas» (pasiva nueva en `src/core/`) | **Opus** | alto | Toca el núcleo del combate: determinismo, serialización, red y simulador |
| 4 | Meter el .glb de Guayota y mirarlo en combate (`herramientas/combate.mjs`) | Sonnet | bajo | Rutina con foto |
| 5 | Fósiles: revivir, esquirlas, informático del museo, sitios | Sonnet | medio | Hay un patrón (función pura + datos + prueba) |
| 6 | Plan de El Hierro épica (mapa, monumentos, historia, líder) | **Opus** | alto | Decisión de diseño grande (R1: L); sin construir |
| 7 | Construir El Hierro por fases, con el plan aprobado | Sonnet | alto | Sigue el patrón de las islas 1 a 6; Opus solo si falla la revisión |
| 8 | Gimnasio de El Hierro (acertijos bonitos y fáciles) | **Opus** | medio | Diseño de puzles; construirlo después con Sonnet alto |
| 9 | Gimnasios «enteros por dentro» (uno por sesión) | Opus (diseño) y Sonnet alto (obra) | medio / alto | Cada uno, una mecánica nueva (regla del 2026-11-22) |
| 10 | Soulbiter y el cementerio de Taganana | Sonnet | alto | Mezcla datos, escena y cierre; con el patrón de Quetzaón |
| 11 | Abisnoon y el buceo de Radazul | **Opus** | medio | Mecánica nueva (buceo) |
| 12 | Combate visual, entrega 1 (con la opinión de ChatGPT) | **Opus** | alto | Render y arquitectura; lo más fácil de estropear |
| 13 | Combate visual, entrega 2 (aspecto de cada ataque) | Sonnet | alto | Muchas filas de una tabla ya decidida |
| 14 | Online O5: 2 contra 2 con un amigo | **Opus** | alto | Sincronía en red; ya hay retos 1 contra 1 como base |
| 15 | Aplicar el drama (#84) y el aspecto de casas (#32) | Sonnet | medio | Herramientas ya hechas |
| 16 | Revisión completa (#81) | **Opus** | alto | Hay que juzgar; Sonnet puede preparar la lista de huecos |
| 17 | Revisar los PR de Codex | Sonnet | medio | Leer el diff y las pruebas; si toca el núcleo, Opus |
| 18 | Estudiar Everything Claude Code y proponer cambios a la constitución | **Opus** | medio | Juicio crítico (R12); leer es barato, decidir no |
| 19 | Subir tus archivos, actualizar `TAREAS-AUTOR.md` y `ESTADO.md`, retoques de texto | Haiku | bajo | Mecánico |

## Lo que pides a ChatGPT Plus (este mes)

| Tarea | Con qué | Por qué compensa |
| --- | --- | --- |
| Los tres primeros PR de `AGENTS.md`: bichos (1), tipos de leyendas (2) y, con mucho cuidado, Gorstoll (3) | Codex | Es código con pruebas. **Gorstoll, solo como PR abierto para que lo revise Opus** |
| Segunda opinión del combate visual, con `ANIMACIONES-ATAQUE.md` y la foto | Chat (modelo más fuerte) | Ya pedida; desbloquea la entrega 1 |
| Mitología herreña con fuentes (Garoé, Eraoranzan y Moneiba, bimbaches, Tibataje) para los monumentos de El Hierro | Investigación a fondo | Ahorra lectura a Claude; yo solo la compruebo (R2, R8: ideas, no obras) |
| 10 o 15 ideas de acertijos fáciles y bonitos para el gimnasio de El Hierro | Chat | Lluvia de ideas; yo elijo y encajo |
| Imágenes de los prompts de Meshy (castillo, iglesia, catedral, pescadora) | Imágenes | Hoy usas Gemini; vale cualquiera de las dos |

**Lo que no debe ir a ChatGPT:** el núcleo del combate sin revisión mía (3), la red (14), el render (12) y todo lo
que toque `.github/`. Codex no ve mis reglas salvo por `AGENTS.md`: si un PR suyo choca con ellas, manda la
constitución.

## Orden recomendado (más ahorro por token)

1. Codex hace 1 y 2 hoy; tú los pruebas. 2. Sonnet bajo: 4 al subir Guayota. 3. Opus alto: 6 (plan de El Hierro),
y a partir de ahí 7 con Sonnet. 4. Opus medio: 18, cuando quieras mejorar las reglas.
