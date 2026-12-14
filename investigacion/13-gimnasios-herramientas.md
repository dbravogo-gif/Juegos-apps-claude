# 13 · Herramientas y método para hacer bien los gimnasios

Fecha: 2026-12-14. Encargo del autor: «No termines los gimnasios pero estudia si hay forma de hacerlos
bien con apps u otras cosas». No se ha tocado el juego. Marcas: **[H]** hecho con fuente, **[I]**
inferencia, **[O]** opinión. Búsquedas en modo estándar; ninguna página se leyó entera (los resúmenes
de la búsqueda no son lectura directa), así que lo de licencias y precios hay que reconfirmarlo.

## Conclusión

Lo que más sube la calidad no es una app de dibujo, sino **un comprobador automático de puzles** (búsqueda
en anchura sobre estados) sobre nuestros mapas de texto, más una **plantilla de ritmo** (enseñar, practicar,
giro, examen) que se rellena antes de dibujar el mapa. Para lo visual, la IA sirve como **concepto 2D** y
para **pocos props con firma**; el resto, geometría por código y CC0. Un editor externo (LDtk) es
opcional y de poco retorno con salas tan pequeñas.

## 1. Herramientas gratis para diseñar

| Herramienta | Qué da | Encaje con mapas de texto | Veredicto |
| --- | --- | --- | --- |
| [LDtk](https://ldtk.io) | Editor 2D gratis y de código abierto. Capas IntGrid (una cifra por casilla); «Super Simple export» saca un CSV por capa IntGrid y un JSON por nivel [H: [docs](https://ldtk.io/go/simple), [devlog](https://deepnight.itch.io/ldtk/devlog/364343/110-introducing-super-simple-export)] | Un script de ~40 líneas convierte el CSV en letras (1→`\|`, 2→`m`…) [I] | Útil si se quiere pintar a ratón; para 17×16 casillas, escribir texto es igual de rápido [O] |
| [Tiled](https://www.mapeditor.org) | Editor gratis y libre; exporta JSON y CSV, propiedades personalizadas en mapas, capas y objetos [H: [formato JSON](https://doc.mapeditor.org/en/stable/reference/json-map-format), [propiedades](https://doc.mapeditor.org/en/latest/manual/custom-properties/)]. El CSV solo vale para capas de casillas [H] | Igual que LDtk, con script de conversión [I] | Más general y menos cómodo para cuadrículas lógicas; LDtk gana aquí [O] |
| Vista previa propia | `la-palma-casillas.svg` e `isla-1-casillas.svg` ya existen: se generan los mapas a SVG desde el texto [H: archivos del repo] | Nativo | Hacer lo mismo para cada gimnasio: ver el mapa con colores y números de paso sin salir del repo [O] |
| Hoja de cálculo | Ya se usa `criaturas-plantilla.xlsx` [H: repo] | Una celda por casilla, letra dentro | Sirve para esbozar, sin instalar nada [O] |

Nota de licencia [H]: Tiled es BSD/GPL; LDtk es de código abierto. Se usan como herramienta, no se
distribuye su código.

## 2. Comprobar puzles automáticamente

- **Ya tenemos la mitad [H: repo]:** `alcanzables(mapa, entradas, {condiciones, prohibidas})` en
  `src/core/mundo` y pruebas como `tests/gimnasio-caldera.test.ts` («sin la palanca no se llega al
  líder; con ella, sí»). Eso comprueba alcance con condiciones puestas a mano.
- **Lo que falta [I]:** una búsqueda en anchura (BFS) sobre el **estado completo** (posición + palancas,
  semillas, etapas del silbo, corrientes) que (a) dice si hay solución, (b) da el **mínimo de pasos** y
  (c) lista los estados sin salida o atajos (llegar al líder sin usar la mecánica). Es técnica estándar:
  BFS devuelve la solución más corta, y se limita el número de estados para acotar el coste
  [H: [generador de Sokoban con BFS](https://ojs.aaai.org/index.php/AIIDE/article/download/12859/12706/16375)].
  Nuestros gimnasios tienen estados pequeños (cientos o pocos miles), así que el coste es mínimo [I].
- **Generar desde la solución hacia atrás** (partir del estado resuelto y deshacer movimientos) garantiza
  que haya solución [H: [ejemplo](https://dev.to/yurukusa/i-built-a-procedural-sokoban-generator-in-one-day-heres-why-it-kept-making-unsolvable-levels-5191), el método se atribuye a Taylor y Parberry, 2011]. Útil solo si se quisiera
  generar variantes; los gimnasios se hacen a mano, así que no hace falta [O].
- **Trampa conocida [H, anécdota de un desarrollador]:** un BFS que ignora otros objetos móviles da
  resultados falsos. Cada elemento que cambia (compuerta, semilla) debe ir en la clave del estado.
- Coste de un comprobador genérico: dos sesiones cortas; la interfaz sería «cada gimnasio declara su
  estado y sus acciones»; la prueba comprueba `pasosMinimos` dentro de un rango objetivo [I].

## 3. IA para lo visual

- **Meshy** [H: [precios y créditos](https://docs.meshy.ai/en/webapp/pricing), [plan gratis](https://intercom.help/meshy/en/articles/15696428-what-is-included-on-the-free-plan)]: plan gratis de 100 créditos al mes con salida CC BY 4.0 (uso comercial citando a Meshy); los planes de pago dan propiedad sin atribución. Imagen a 3D cuesta unos 20 créditos en Meshy 6 y 7.1; la búsqueda **no encontró** un precio actual de texto a 3D. Otra fuente indica que los modelos de Meshy 6 y 7 hechos en el plan gratis **no se pueden descargar** sin pagar. Esto choca con lo que anota `six-seven-islands/prompts-meshy.md` (5 + 10 créditos con Meshy T2); **hay que reconfirmar en la cuenta del autor antes de planificar gasto** [I].
- **Presupuesto [I]:** con ~1000 créditos aprobados y ~20–30 por prop con textura, caben 30–45 piezas en total, y las criaturas ya compiten por ellos. Para 13+ gimnasios, 2–3 props de firma por gimnasio ya serían 26–40 piezas: no cabe todo [O].
- **Cuándo merece la pena frente a geometría por código [O]:** sí para piezas únicas y reconocibles (estatua del líder, emblema, un elemento gigante de fondo); no para suelos, paredes, compuertas, lava, agua, palancas ni columnas, que son repetitivas, necesitan colisión exacta en la cuadrícula y ya funcionan por código. Un modelo de IA de ~10–50 mil triángulos también pesa más que un cubo en WebGL2 por software/iPhone.
- **Arte conceptual 2D:** barato para fijar el aspecto de la sala antes de construirla. OpenArt está conectado a la sesión (5 créditos y la imagen cuesta poco, según `prompts-meshy.md`); un concepto por gimnasio, aprobado por el autor, evita rehacer geometría [I].
- **Texturas:** [Poly Haven](https://polyhaven.com/license) declara todo CC0 (texturas PBR, HDRI, modelos) [H]; [ambientCG](https://ambientcg.com) se describe como CC0 en listas de terceros, **sin confirmar en su web** [H débil]; Kenney, CC0 con GLB y PNG (el Furniture Kit sirve de interiores; no se encontró un pack «mazmorra», mirar kenney.nl) [H, según [guía](https://app.cinevva.com/guides/game-assets-guide)]. Toda textura se apunta en `CREDITS.md` (R8).
- **Riesgo R8 [I]:** pedir a la IA «gimnasio estilo X» arriesga parecerse a una obra ajena; los prompts describen materiales y formas, no marcas.

## 4. Principios de diseño de gimnasios (la idea, no la obra)

- **Cuatro tiempos: introducir, desarrollar, giro, cierre.** Hayashida (Super Mario 3D Land / 3D World) lo toma del
  kishōtenketsu de los cómics: se presenta una idea, se profundiza, se altera en el tercer tiempo y se
  resuelve [H: [Nintendo Life](https://www.nintendolife.com/news/2015/03/video_nintendos_four_step_stage_design_is_why_you_love_super_mario_games_so_much), [MCV](https://www.mcvuk.com/development/video-nintendos-level-design-secrets-in-four-steps), [Kotaku](https://kotaku.com/1691977047)]. Son fuentes secundarias (vídeo de Mark Brown); la primaria sería la entrevista de Gamasutra de 2012, **sin abrir**.
- **Mapeo a nuestro caso [I]:** aprendiz 1 = introduce la mecánica con riesgo nulo; aprendiz 2 = la
  desarrolla con una complicación; aprendiz 3 o la sala previa = giro (una condición inesperada, p. ej.
  que la solución obvia falle); líder = examen que combina todo. Coincide con la skill `level-design`
  del repo («enseñar una mecánica antes de examinarla»).
- **Los gimnasios de criaturas suelen ser puzle + combates** y los mejores atan mecánica y tema:
  tipos de puzle habituales (laberinto, teletransportes, casillas móviles, preguntas, interruptores);
  se critican los demasiado oscuros o rebuscados [H, de [Fandomspot](https://www.fandomspot.com/iconic-pokemon-gym-puzzles/) y
  [TheGamer](https://www.thegamer.com/pokemon-nintendo-hardest-gym-puzzles/); la búsqueda no halló un marco formal, solo opinión de prensa].
- **Duración [O]:** 5–10 minutos de puzle más 3 combates; si el puzle pasa de ~60–80 pasos mínimos o
  exige probar a ciegas, se simplifica. Esa cifra es una propuesta a validar con el comprobador y
  con el autor, no un dato de fuente.
- **Teclado solo [H: ESTADO.md]:** nada que pida ratón ni precisión de tiempo estricta.

## 5. Las 3 mejores opciones

### A. Plantilla de ritmo + comprobador BFS por gimnasio (recomendada)
- **Flujo:** (1) ficha de una página por gimnasio: mecánica, qué enseña cada aprendiz, giro, examen, pasos
  objetivo; (2) mapa de texto; (3) test que hace BFS sobre estados y falla si no hay solución, si hay
  atajo sin mecánica o si los pasos mínimos salen del rango; (4) vista SVG de la sala.
- **Coste:** 0 créditos. Tiempo: ~2 sesiones para el módulo genérico, ~30 min por gimnasio después.
  Se aprovecha `alcanzables` y las pruebas actuales.
- **Riesgos:** estados de mecánicas complejas (semillas, silbo) piden modelarlas bien; si el modelo del
  comprobador difiere del juego real, falsa seguridad (mitigar usando el mismo núcleo puro del juego).
- **Del autor:** nada salvo aprobar el rango de pasos y una prueba de 5 min por gimnasio (puntuar 1–5
  claridad y diversión).

### B. Concepto 2D por gimnasio + geometría por código + CC0
- **Flujo:** un concepto (OpenArt u otra IA 2D) por gimnasio, aprobado; luego paleta y materiales con
  texturas CC0 (Poly Haven/ambientCG) sobre la geometría de `salas.ts`; props de Kenney.
- **Coste:** ~5–20 créditos de OpenArt por gimnasio (a confirmar con `model_cost`); ~1 sesión por gimnasio. Sin créditos de Meshy.
- **Riesgos:** estilo inconsistente entre salas (fijar una guía en `ARTE.md`); parecido con obras ajenas (R8).
- **Del autor:** elegir entre 2–3 conceptos por gimnasio (1–5).

### C. Props de firma con Meshy
- **Flujo:** imagen 2D aprobada, a 3D, 1–2 props por gimnasio (estatua del líder, emblema), con malla
  reducida; colisión por código.
- **Coste:** ~20–30 créditos por prop; 13 gimnasios × 1 prop ≈ 260–400 créditos, compitiendo con las criaturas.
- **Riesgos:** licencia CC BY en plan gratis y bloqueo de descarga (a confirmar); peso en iPhone; resultados desiguales.
- **Del autor:** aprobar el gasto de créditos y reconfirmar el plan de Meshy.

**Recomendación [O]:** A ya, B después, C solo para los cuatro o cinco gimnasios más importantes y
con créditos que sobren tras las criaturas. LDtk/Tiled: no hacen falta ahora; se reconsideran si el
autor quiere pintar mapas a ratón.

## Lo que no sé
- El precio actual de texto a 3D en Meshy y si el plan gratis permite descargar hoy; la licencia
  exacta de ambientCG; si existe un pack «mazmorra» de Kenney; el texto original de Hayashida.
