# Six-seven islands

Juego de criaturas en 3D: explorar un archipiélago, capturar y combatir por turnos, y más
adelante jugar con amigos. Stack: Vite + TypeScript + Three.js (WebGPU con vuelta a WebGL2) +
Vitest.

## Antes de tocar nada

- Lee `ESTADO.md`, `DISENO.md` (las decisiones cerradas), `PENDIENTES.md` (las abiertas) y
  `ARCHITECTURE.md`.
- Para lo visual, lee `ARTE.md` y la skill `juego-3d`.
- Para diseñar criaturas, lee `CRIATURAS.md`: el reparto y el Pokémon de referencia de cada una.
- **Vocabulario:** una especie es una línea evolutiva entera; una criatura es cada forma.
- El núcleo viene copiado de `leyendas-de-iberia/src/core/`. Leyendas de Iberia no se toca
  desde aquí.

## Comprobar

- `npm test`
- `npm run build`
- `npm run equilibrio`: el simulador de partida (`herramientas/simular/`, skill `rpg`) juega las
  islas con el núcleo y escribe `EQUILIBRIO.md`: niveles, dinero y probabilidad de ganar a cada
  jefe. Se pasa tras tocar niveles, ataques, experiencia o entrenadores. Un entrenador nuevo va en
  `herramientas/simular/ruta.ts` (una prueba lo exige).
- `node ../herramientas/capturar.mjs <carpeta o url> --dispositivo escritorio --pasos "..."`
- `node herramientas/combate.mjs <tuya> <rival> [salida.png]`, con `npx vite --port 5179` abierto: foto de
  un combate real. Cada modelo nuevo de criatura se mira así en los dos lados (en el tuyo no debe verse
  de espaldas; si se ve, `giro` en `RETOQUE`).
- `npx tsx herramientas/obligatorios.ts [isla] [zona]`: cómo hacer obligatorio a cada entrenador evitable
  (girarlo, moverlo, más vista o un obstáculo), con el criterio de `tests/obligatorios.test.ts`.
- `node herramientas/mapa.ts`: dibuja el mapa por casillas de la isla 1 (`isla-1-casillas.svg`)
  para revisar el diseño de nivel; con `la-palma-casillas.svg la-palma`, el de La Palma.
- `?mapa` (o `?mapa=12`) en el juego: el plano en 2D de la isla 1, el mismo del mapa del juego.
  Para sacarlo en imagen: `capturar.mjs` con `--consulta "mapa=12" --ancho 1320 --alto 1512`.
- El online (`ONLINE.md`): en `pruebas-red/`, `npm test` prueba `database.rules.json` en el emulador de Firebase
  (necesita Java). Con `npm run emulador` ahí y `npx vite --port 5179`, `node dos-navegadores.mjs` juega con dos
  navegadores contra el emulador (el juego, con `?emulador`), y `node reto-en-linea.mjs` juega tres retos 1 contra 1.
  Las reglas se pegan a mano en la consola.
- `python3 herramientas/miniaturas.py`: rehace las miniaturas del Equipo desde las imágenes de las
  criaturas (lo llama `herramientas/criaturas/juego.py`; una prueba exige la de cada especie).
- `python3 herramientas/brillo.py`: el color de las brillantes de las líneas nuevas (`src/data/brillo.ts`),
  medido en sus miniaturas; también lo llama `juego.py`. Los ya asignados se conservan.
- `python3 herramientas/isla1.py src/data/isla1.ts`: regenera el mapa de Lanzarote desde sus
  rectángulos y caminos. Igual `isla2.py` (Fuerteventura), `isla3.py` (Gran Canaria), `isla4.py` (Tenerife) e
  `isla5.py` (La Gomera).

## Reglas propias

Las que surjan de errores observados (regla R6) o de decisiones del autor, cada una con la fecha
y el porqué.

- **2026-12-15 · Ningún entrenador que te busque en los pueblos** (autor). Pueblo, en `src/core/pueblos.ts`: tres
  o más edificios (sin contar faros ni cúpulas) y lo que queda a 4 casillas; ni el entrenador ni lo que ve caen
  dentro. Una casa suelta, lo mismo a 8 casillas (el autor pidió 10 «o menos»; con 10 no cabían). Libres: al que
  hay que hablarle (vista 0) y los combates de la historia (amigo, Chano, la rama). Lo vigila
  `tests/pueblos.test.ts`, y `herramientas/obligatorios.ts` no propone nada que la incumpla. Los de la Liga no te
  buscan y la cumbre del Teide no tiene entrenadores.
- **2026-12-13 · Cada pueblo con su aspecto: las ciudades, grises, y los bosques, con su suelo** (autor:
  «las casillas de suelo y paredes de Santa Cruz o Los Cristianos deben ser grises, parecer de ciudad y no
  ser todas marrones; lo mismo con las zonas de bosque»). Y los bichos, en parte en los bosques, cuando
  cuadren por nivel con ese momento del juego.
- **2026-12-10 · Unos 40 % de entrenadores obligatorios en cada isla, sin contar los gimnasios**
  (autor: «debe haber entrenadores obligatorios en todo el juego»). Obligatorio quiere decir que el
  mapa no deja esquivarlo de camino a lo importante, y evitable, que sí se rodea
  (`tests/evitables.test.ts`). Cómo (autor, mismo día): estrechando algunos caminos, sin mapas
  claustrofóbicos, y con entrenadores que ven más lejos (hasta 7 u 8 casillas) en los pasos anchos.
- **2026-11-22 · Cada gimnasio, una mecánica que no se parezca a ninguna anterior** (autor: los de
  Roca y Aire se parecían). Antes de construir uno, se le proponen opciones y elige. Hechas:
  palanca y compuertas (Roca), corrientes y aspas (Aire), laberinto a oscuras con relámpagos
  (Eléctrico), regatas por rumbo en piscinas (Agua), el silbo que se repite con las flechas (Mental, Chipude),
  semillas que a los tres pasos crecen en puente (Planta, la Caldera).
- **2026-11-22 · Generaciones caras, las justas** (autor). Fondos de combate, uno por paisaje y no
  por zona (`src/assets/fondos/LEEME.md`); nada de pantallas de final de isla.
- **2026-11-13 · En cada mensaje, la lista de lo que le toca al autor** (autor). Al final de cada
  respuesta, aunque sea corta. Desde el 2026-12-08, todo vive en `TAREAS-AUTOR.md` y cada mensaje
  lleva su enlace fijo (https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md);
  se quita lo hecho y se añade lo nuevo. Cuando el autor no puede revisar, se sigue adelantando y
  revisando para que luego lo vea todo seguido.
- **2026-11-11 · Publicar cada paso jugable en cuanto esté** (autor). El autor prueba según
  llega. Si el uso diario o semanal puede acabarse antes de terminar, se publica antes lo que
  ya funcione, con las pruebas en verde.
- **2026-11-08 · Solo para ordenador y solo con teclado.** Lo decide el autor: él y sus amigos
  juegan en portátiles, algunos Mac. Dentro de esta carpeta manda sobre la convención «móvil
  primero» de la raíz:
  - pantalla apaisada;
  - nada de diseño táctil ni vertical;
  - **ninguna función necesita el ratón**, y la cámara no gira (salvo sola, en el visor de las
    estatuas del museo; autor, 2026-12-09);
  - capturas con `--dispositivo escritorio` y pasos con `tecla:`.
  - Sigue sin hacer falta un mando.
