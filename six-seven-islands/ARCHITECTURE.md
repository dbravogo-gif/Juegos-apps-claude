# Six-seven islands: Contrato de arquitectura

Todo agente lo lee antes de escribir código. Es el único mecanismo de coordinación entre
agentes. El patrón viene de *Claude of Duty* (Matt Shumer, MIT).

## Pila y dependencias

| Dependencia | Por qué hace falta |
| --- | --- |
| `three` (r187) | Render 3D: `WebGPURenderer`, con vuelta a WebGL2, y TSL para los shaders (skill `juego-3d`) |
| `vite` | Desarrollo y build. La misma versión que Leyendas de Iberia |
| `typescript` | Tipos en el núcleo, que es grande. La misma que Leyendas de Iberia |
| `vitest` | Pruebas del núcleo. La misma que Leyendas de Iberia |
| `@types/three` | Los tipos de Three.js para TypeScript. Solo en desarrollo |

- **Instalar:** `npm ci`. El `npm install` desde cero falla con un error interno de npm 10.9
  (`edgesOut`). Para añadir un paquete, se parte de este `package-lock.json`.
- **El paquete pesa 900 KB (248 KB comprimido),** casi todo de Three.js con WebGPU. Se vigila en
  cada build. En F04 subió desde 822 KB (223 KB): el generador de criaturas y lo que trae de
  Three.js (geometrías de torno, tubo y extrusión, `BufferGeometryUtils` y el ruido celular de
  TSL). El reparto exacto no está medido.
- En F05 y el pase de arte con KayKit subió a 1.018 KB (283 KB comprimido): el mapa de la isla,
  el cargador glTF, `SkeletonUtils` y las animaciones. El reparto tampoco está medido.
- `BufferGeometryUtils`, `GLTFLoader` y `SkeletonUtils` (`three/addons/`) son parte de `three`:
  no son dependencias nuevas.
- **Personas de Meshy** (`arte/personas.ts`): el jugador y algunos personajes, sin la luz del
  juego, como las criaturas. Si traen esqueleto, el clip de correr se acelera según lo que va su
  pie apoyado, para que no patinen.
- **Modelos:** solo los 5 personajes de KayKit (CC0, `CREDITS.md`), 2,7 MB en
  `public/modelos/kaykit/`. Se cargan una vez con `src/arte/modelos.ts`. Los prepara
  `herramientas/recursos-kaykit.mjs`, que se ejecuta a mano con `@gltf-transform` instalado
  aparte: no es una dependencia del juego.
- **El mundo entero se hace por código,** sin descargas:
  - `arte/montaje.ts`: juntar piezas con color por vértice, azar determinista y deformaciones;
  - `mundo/canario.ts`: casas y faro;
  - `mundo/kit.ts`: plantas, rocas, muro, volcanes, nubes, boya y barca;
  - `mundo/mar.ts`: qué hay en el mar (plan puro) y su espuma, en una sola malla;
  - `core/encuentros.ts`: el sorteo de criaturas salvajes por zona (tablas en
    `data/encuentros-isla1.ts`). «partida» lo usa al pisar hierba y avisa con `encuentro:inicio`;
  - `core/economia.ts`: lo que se pierde al caer derrotado (el 10 % del dinero);
  - `mundo/terreno.ts`, `cumbres`: con `silueta` en la isla, toda la tierra de su costa que no es
    de ninguna zona, con alturas suaves (bajan junto al mar y a las zonas);
  - `mapa/`: el plano en 2D de la isla, sacado de los mismos datos (`plano.ts`, puro) y dibujado
    en un lienzo (`dibujo.ts`). Hoy, la vista `?mapa`; mañana, el mapa dentro del juego;
  - `salas/salas.ts`: los interiores.
- **Las islas son datos:** `data/isla1.ts` (Lanzarote) y `data/la-palma.ts` (guardada para la
  6). Se generan con un borrador en Python a partir de rectángulos y caminos; el mapa manda y las
  mismas pruebas de reglas vigilan las dos.
- **Los interiores salen de los edificios:** `data/interiores-isla1.ts` recorre los edificios
  del mapa y, para cada puerta, genera su sala con `data/generar-interior.ts`, del tamaño de su
  fachada y con dos plantas en las casas de balcones. Solo el nombre de la sala y quién vive en
  ella se escriben a mano.
- **Pisos de arriba (2026-11-19):** si la escalera (`e`) no tiene juguetes delante, la casa tiene
  otra sala, `<id>-arriba`, con el hueco de la escalera (`z`). Andar hacia `e` o `z` da el evento
  `escalera` del núcleo; `partida` hace el fundido y `cambiarDePiso` (`core/explorar.ts`), que
  conserva la puerta de la isla por la que se entró. Arriba se aparece al norte del hueco mirando
  al norte y abajo, delante de la escalera mirando al sur: si se sigue pulsando, no se rebota.

- Sin motor de física: el mundo es una rejilla de casillas con alturas.
- El sonido, más adelante, con Web Audio o ZzFX (MIT, menos de 1 KB).

## El núcleo: reglas de Leyendas de Iberia, código propio

De Leyendas de Iberia, obra del autor, solo se toman **reglas de juego**, nunca contenido
(indicación del autor, 2026-11-07). El detalle, archivo por archivo, está en
`src/core/ORIGEN.md`.

- **No se importa entre proyectos.** La única excepción es una prueba, que compara la lista de
  tipos con la de Leyendas.
- **El combate es nuevo y N contra N:**
  - cada lado tiene 1 o 2 huecos activos;
  - cada acción lleva su objetivo;
  - cada lado lo controla un jugador o la IA.
- **La interfaz valida antes de enviar.** Usa `validarDecisiones` con todas las acciones de su
  lado, nunca hueco a hueco, antes de emitir `combate:decision`.
- **La IA solo la llama el combate.** Consume el generador, así que llamarla sobre el estado en
  vivo desincroniza a los jugadores online.
- **Propios de este juego, sin equivalente en Leyendas:**
  - `mundo.ts`: el mapa por casillas, con los interiores como mapas aparte;
  - `explorar.ts`: andar, puertas que se cruzan andando hacia ellas, entrar y salir;
  - `guion.ts`: diálogos por datos, con variantes según las condiciones y la inicial, pregunta
    de sí o no y efectos.

## Reglas duras

1. **Cada subsistema es dueño de su carpeta.** Nadie edita carpetas ajenas.
2. **Ningún subsistema importa a otro.** Se piden en tiempo de ejecución con `ctx.get('id')`.
   `src/core/` y `src/data/` son bibliotecas puras: cualquiera las importa, pero ellas no
   importan nada de fuera. `src/arte/` es la biblioteca visual compartida: puede usar Three.js,
   `src/core/` y `src/data/`, pero ningún subsistema.
3. **Ninguna dependencia nueva** sin justificarla en este archivo.
4. **Nada de `Math.random` ni de reloj en la lógica.** Se usa `ctx.rng`, o un `fork()` propio.
   `src/core/` no conoce el DOM, ni Three.js, ni el tiempo real.
5. **Nada de crear objetos en cada fotograma.** Se reservan en `init()` y se reutilizan.
6. **`dispose()` libera todo lo creado:** geometrías, materiales, texturas y objetivos de
   render.
7. **El estado de la partida vive en el núcleo.**
   - Lo avanza el subsistema `partida`, a paso fijo de 60 Hz: posición, pasos por la hierba,
     encuentros y combate.
   - El render solo interpola y presenta.
8. **El contenido son datos** (`src/data/`): especies, movimientos, objetos, zonas,
   entrenadores y guion. Se valida con pruebas: referencias que existen, niveles coherentes y
   nombres únicos.
9. **Tras cada cambio:** `npm test`, `npm run build` y una captura con
   `herramientas/capturar.mjs`.

## Interfaz de un subsistema

```ts
export class Sistema implements Subsistema {
  static id = 'sistema';      // único: así lo piden los demás
  static deps: string[] = []; // ids que deben iniciarse antes
  async init(ctx: Ctx) {}     // crea recursos
  pasoFijo?(h: number, ctx: Ctx) {}     // lógica determinista a frecuencia fija
  actualizar?(dt: number, ctx: Ctx) {}  // una vez por fotograma
  dibujar?(ctx: Ctx) {}                 // al final del fotograma: solo el render
  redimensionar?(w: number, h: number, ctx: Ctx) {}
  dispose() {}
}
```

- **`ctx` da acceso a:** `escena`, `camara`, `config` (con el nivel de calidad), `eventos`,
  `tiempo`, `rng`, `get(id)` y `tiene(id)`.
- **La entrada** será el subsistema `entrada`, que se pide con `get`.
- **Orden de cada fotograma:** los pasos fijos que tocan, después `actualizar()` de todos y al
  final `dibujar()`. Es el código de `src/motor/motor.ts`.

## Mapa de propiedad

| id | Carpeta | Es dueño de |
| --- | --- | --- |
| (biblioteca) | `src/core/` | Las reglas puras: generador con semilla, tipos, estadísticas, daño, combate N contra N, captura, encuentros, progreso, economía, mundo lógico (posición, colisión por casillas y zonas) y serialización del guardado |
| (biblioteca) | `src/data/` | Solo datos: especies, movimientos, tipos, objetos, zonas, entrenadores, guion y fichas de aspecto |
| (biblioteca) | `src/arte/` | La paleta, el material base compartido (`MaterialDiorama`, la receta de la skill `juego-3d`) y la escala del mundo (`escala.ts`: casilla de 1 unidad y escalón de 0,5). `modelos.ts` carga los glTF y los pasa al material del juego |
| `motor` | `src/motor/` | El bucle, `ctx`, el registro de subsistemas, el paso fijo, los eventos y los niveles de calidad |
| `render` | `src/sistemas/render/` | El renderizador, la escena, las luces, las sombras y el postproceso |
| `camara` | `src/sistemas/camara/` | La cámara de diorama: sigue al jugador en la isla, encuadra la sala entera en los interiores y, al hablar, se acerca y sube a 72° entre los dos. En combate la coloca «combate» |
| `entrada` | `src/sistemas/entrada/` | El teclado (no hay ratón): direcciones, interactuar (E, Enter o Espacio) y cancelar. Un toque corto cuenta como un paso, también si llega mientras se termina el anterior |
| `mundo` | `src/sistemas/mundo/` | La isla en 3D, toda por código: terreno en terrazas por alturas, cumbres, mar, casas canarias (`canario.ts`) y kit de naturaleza (`kit.ts`), con los estilos y colores de cada isla, instanciado por trozos de 12 × 12, pasos cerrados y objetos. Publica `tapas`, la altura de lo más alto de cada casilla. Lee «partida»; no la cambia |
| `criaturas` | `src/sistemas/criaturas/` | El generador de criaturas por piezas y su animación procedural. Se pide con `crear(aspecto)` y se anima con `accion(criatura, accion)` |
| `personaje` | `src/sistemas/personaje/` | El jugador y los personajes de la isla y de los interiores (KayKit, animados), que se giran hacia el jugador al hablar; la silueta cuando algo tapa al jugador (con las `tapas` de «mundo») y las líneas de visión; más adelante, el generador y la personalización (F12) |
| `oscuridad` | `src/sistemas/oscuridad/` | Las salas a oscuras: capa negra con un círculo de luz en el jugador y relámpagos con trueno |
| `salas` | `src/sistemas/salas/` | Los interiores en 3D, por código: dioramas pequeños lejos de la isla, con la pared de delante baja, paredes y mostradores por tramos, muebles según las letras del mapa y los pedestales del museo con el modelo de cada inicial en piedra. Una malla por sala |
| `companera` | `src/sistemas/companera/` | La inicial elegida, que va una casilla detrás del jugador por su mismo camino (`rastro.ts`). Al recibirla aparece con un rebote, y las líneas de diálogo con `gesto` la hacen actuar (`gestos.ts`, puro: olfatear y recular, acurrucarse). Lee «partida» y «personaje» |
| `combate` | `src/sistemas/combate/` | El combate, en una arena aparte: fondo pintado y las criaturas en diagonal, cada una con su sombra suave; antes del primer menú, la agarrada si la sala tiene el campo `agarre` (el terrero; la barra de la captura); fichas de vida, mensajes y menú de ataques con teclado; presenta los eventos del núcleo con sus animaciones. Por posición (lado × 2 + hueco): también el dos contra dos (los líderes del terrero de Agaete), con cuatro fichas, a cuál atacas y tu amigo como aliado del núcleo (`aliadoDesde`: lo maneja la IA y no gana experiencia). Emite `combate:fin` |
| `captura` | `src/sistemas/captura/` | El gesto, el vuelo del objeto y el resultado en pantalla |
| `interfaz` | `src/sistemas/interfaz/` | La interfaz en DOM: el cartel de zona, la caja de diálogo (quién habla, texto letra a letra y sí o no), el fundido al cruzar puertas y la ayuda; después, menús, marcador, tienda y equipo |
| `partida` | `src/sistemas/partida/` | El estado del núcleo (la isla y sus interiores), los modos (explorar, diálogo, fundido y combate; después menú) y el guardado automático. Avanza a paso fijo con la entrada |
| `depuracion` | `src/sistemas/depuracion/` | El panel de ajustes (solo en desarrollo) y los ganchos de `window.__JUEGO__` |
| (vista `?mapa`) | `src/sistemas/mapa/` | Herramienta y base del mapa del juego: el plano 2D de la isla 1 a pantalla completa, sin 3D. `?mapa=12` fija 12 píxeles por casilla |
| `inicio` | `src/sistemas/inicio/` | La portada de una partida nueva: elegir persona (las jugables de `arte/personas.ts`) y escribir el nombre. Sale mientras «partida» está en modo «titulo» |
| `sonido` | `src/sistemas/sonido/` | Con Web Audio y sin archivos. Efectos (tabla `EFECTOS`; los pasos, según el terreno: hierba alta, malpaís o arena). Música (`MUSICA`): temas escritos como datos (acordes, bajo, punteo, melodía y percusión) con eco de sala; explorar es un vals con timple y combate va en Mi menor. Música grabada (`musica-grabada.ts`, puro, y `src/assets/musica/<lista>/`): si hay pista para la situación, suena en bucle en lugar de la de código; el build incluye solo las que haya. Ambiente por zona (`AMBIENTE`: mar, viento, volcán y pájaros), casi apagado dentro de los edificios y bajo en combate. Arranca con la primera tecla y se silencia desde el menú |
| `menu` | `src/sistemas/menu/` | El menú de pausa (Z o Esc explorando): equipo (rejilla con Datos, Mover y Objeto), mochila por bolsillos (`data/bolsillos.ts`, dibujada con `arte/mochila.ts`), medallero, mapa y opciones (sonido, exportar o importar la partida, nueva partida), y la tienda. Cambia el orden del equipo y gasta objetos de «partida». Las medallas salen de `data/medallas.ts` y se dibujan con `arte/pintaderas.ts` (SVG por código, puro) |
| `estudio` | `src/sistemas/estudio/` | La vitrina 3D de la ficha (autor, 2026-11-25): un estudio lejos de la isla con un fondo degradado del color del tipo, un pedestal y la criatura girando. En Datos sale a la derecha (desplazando la imagen con `setViewOffset`); a pantalla completa lee las flechas mantenidas (girar y acercar), carga el modelo detallado de `data/modelos-detalle.ts` (textura a 2K, `herramientas/criaturas/detalle.py`) y, alejada del todo, enseña la silueta del jugador a su tamaño de verdad. Va después de `camara` y la recoloca mientras está abierto |
| (herramienta) | `herramientas/simular/` | El simulador de partida (2026-11-25): recorre cada isla (`ruta.ts`) sumando la experiencia y el dinero de salvajes y entrenadores, cuenta las casillas de encuentros del camino más corto y juega a los jefes con el núcleo (`simulador.ts`). `npm run equilibrio` escribe `EQUILIBRIO.md`. Los equipos de los entrenadores salen de `data/equipos.ts`, el mismo código que usa «combate» |
| `catalogo` | `src/sistemas/catalogo/` | Herramienta, no juego: con `?catalogo` o `?catalogo=edificios`, las piezas propias del mundo en fila, con la luz y la cámara del juego; ← → acercan la cámara a cada una |
| `animaciones` | `src/sistemas/animaciones/` | Herramienta, no juego: con `?animaciones`, la prueba de animar criaturas con los esqueletos de Meshy (`src/arte/huesos.ts`), con huesos y sin ellos, repitiendo lo que hacen en combate |
| `prueba` | `src/sistemas/prueba/` | **Temporal:** la vitrina de la prueba de arte (`F04`), con `?vitrina`. Se queda para probar los modelos de Meshy; se borra cuando las criaturas entren en el juego |
| `audio` | `src/sistemas/audio/` | El sonido generado por código. Llegará después |
| `red` | `src/sistemas/red/` | El online (ONLINE.md). Hoy, la presencia (O2): sesión anónima de Firebase (`firebase.ts`, cargado aparte), publica tu casilla al cambiar y escucha las de tu isla o edificio; las figuras las pone «personaje» (`ponerOtro`). Lo puro, en `core/presencia.ts`; las reglas, en `database.rules.json`. Después, retos y cooperativo |

## Eventos entre subsistemas

| Evento | Datos | Lo emite |
| --- | --- | --- |
| `zona:entrar` | `{ zonaId }` | `partida` |
| `encuentro:inicio` | `{ salvajes, visible }` | `partida` |
| `combate:evento` | un `EventoCombate` del núcleo | `partida` |
| `combate:decision` | `{ lado, hueco, accion }`; la acción lleva su objetivo | `interfaz` |
| `combate:fin` | `{ resultado }` | `partida` |
| `captura:lanzar` | `{ calidad }`, de 0 a 1 | `captura` |
| `captura:resultado` | `{ exito, sacudidas }` | `partida` |
| `dialogo:abrir` | `{ guionId }`: el id del personaje, o `aviso`, `objeto` o `puerta` | `partida` |
| `dialogo:cerrar` | `{ guionId, eleccion? }` | `partida` |
| `guardado:hecho` | `{}` | `partida` |
| `red:cambio` | `{}`: la lista de quién juega ha cambiado | `red` |
| `reto:aceptar` | `{ c }`: has dicho que sí a un reto en línea (el id de su combate) | `partida` |
| `reto:empezar` | `{ lado, equipos, semilla, nombreRival, canal }`: empieza un reto 1 contra 1 en línea | `red` |
| `entrenador:visto` | `{ id }` | `partida` |
| `drama:empieza` | `{ id, zona }` | `partida` (empieza una escena de revelación, `core/drama.ts`) |
| `drama:paso` | `{ paso, zona }` | `partida` (cada paso de la escena: luz, foco, temblor, cámara, rótulo…) |
| `drama:fin` | `{ id }` | `partida` |
| `glifos:destello` | `{ puzle, glifo }` | `partida` |
| `entrenador:acercarse` | `{ id, camino }`: las casillas por las que anda hasta tu lado | `partida` |
| `menu:abrir` | `{}` | `partida` |
| `jugador:viaja` | `{ isla }` | `partida` (justo antes de recargar en la otra isla) |
| `tienda:abrir` | `{ discos? }` (el mostrador de discos del Meridiano) | `partida` |
| `jugador:elegido` | `{ nombre, persona }` | `partida` |
| `sonido:tocar` | `{ nombre }` | `partida`, `combate`, `menu`, `inicio` |
| `sonido:alternar` | `{}` | `menu` |
| `estudio:mostrar` | `{ especie, modo, giro? }`, con `modo` `ficha` o `grande` y `giro`, el tono de las brillantes | `menu` |
| `estudio:cerrar` | `{}` | `menu` |
| `estudio:pose` | `{}` | `menu` (A en la vitrina) |
| `combate:rival` | `{ entrenador, soloEvolucion? }` | `combate` (al empezar: la música se elige por el rival) |
| `medalla:ganada` | `{ isla }` | `partida` (al volver de vencer a un líder) |
| `calidad:cambio` | `{ nivel }` | `depuracion` |
| `objeto:recogido` | `{ id, objeto }` | `partida` |
| `inicial:elegida` | `{ tipo }` | `partida` |

Un evento nuevo se añade a esta tabla en el mismo commit.

## Ganchos de prueba: `window.__JUEGO__`

- `estado()`: fotograma, modo, zona, posición, equipo resumido, dinero y fase del combate.
- `semilla(n)`: reinicia el generador.
- `poner(estado)`: carga un estado, sea una partida guardada o un escenario de prueba.
- `contadores()`: los del render en el último fotograma dibujado. Se toman al dibujar, porque
  Three.js los pone a cero al empezar cada fotograma.
- `calidad(nivel)`: cambia el nivel de calidad en vivo.
- `salvaje(especie, nivel, { fondo, dobles })`: empieza un combate contra una salvaje, para ver una
  criatura nueva y su tamaño. `fondo`, con ese fondo pintado (de cualquier isla); `dobles`, dos
  contra dos. Sin GPU, el combate tarda unos 10 segundos en verse.
- `sonidos()`: los últimos efectos de sonido pedidos (hasta 200), con las capas que suenan debajo.
  Claude no oye: así comprueba cuál suena. Las capas solo se apuntan con el audio ya creado, que
  nace con la primera tecla.

Los bots juegan con el estado, no con los píxeles (skill `juego-3d`).

**Panel de depuración:** sale en desarrollo y, en la web publicada, añadiendo `?depurar` a la
dirección. Muestra el backend, los FPS, los contadores y el selector de calidad. Sirve para que
el autor mida en su ordenador, que es donde los FPS valen. Otros parámetros: `?calidad=bajo|medio|alto`
y `?semilla=n`. Mientras exista la vitrina de F04: `?vista=combate|todas|explorar|tipos`,
`?criatura=0..3`, `?gris` y `?lento=0.1` (cámara lenta, para revisar las animaciones). En el juego,
`?abrir=todo` abre los pasos cerrados para recorrer la isla entera.
- **Dos arranques:** el juego por defecto y la vitrina con `?vitrina` (`src/main.ts`).

## Criaturas del autor en el juego

1. El autor sube la imagen y el modelo de cada criatura a `conceptos/criaturas/meshy/`, con el
   nombre «PokN. Nombre».
2. `python3 herramientas/criaturas/juego.py` hace el resto:
   - aligera cada modelo con `herramientas/aligerar-glb.py` (de unos 6 MB a menos de 1 MB);
   - lo guarda en `public/modelos/criaturas/<id interno>.glb`, con su imagen reducida al lado;
   - escribe `src/data/criaturas.ts`;
   - y hace las miniaturas del Equipo con `herramientas/miniaturas.py` (D8): la imagen sin fondo, en
     `public/miniaturas/`, con la ruta de su modelo. Una prueba exige la de cada especie.
3. `combate-prueba.ts` suma esas especies y sus modelos a los datos del juego.
4. Las formas de las iniciales solo llevan el modelo, en `public/modelos/iniciales/`, porque sus
   estadísticas son propias y las pasará el autor. Las estatuas del museo usan la forma final
   (`MODELO_FINAL_INICIAL`, en `src/arte/criaturas3d.ts`); mientras falte, la primera.

- **Id de especie:** `c` más el id interno del plan (`c031-1`: la 1.ª forma de la línea 31). No
  cambia aunque cambie el nombre, para no romper las partidas guardadas.
- **Estadísticas:** las exactas de su referencia, en `herramientas/criaturas/estadisticas.py`.
  Las demás cosas salen así:
  - la experiencia y la captura, de su quintil;
  - la evolución, de la tabla de `juego.py`, y solo si la forma siguiente ya está;
  - los ataques, de entre los que existen.
- **Sin criaturas de relleno (2026-11-19):** donde falta la criatura prevista, sale otra del autor
  que ya tiene modelo. Las iniciales solo las llevan tú y tu amigo, y su modelo es solo suyo
  (`tests/reparto.test.ts`).
- **La evolución está en el núcleo pero aún no en el juego:** las formas evolucionadas se ven en
  equipos de entrenadores.

## Modo desarrollador y portada

- **La portada** ofrece «Continuar» (si hay partida), «Partida nueva» y «Código». El menú de pausa
  tiene «Menú principal»: guarda y vuelve a la portada (`?portada`).
- **El código** abre el modo desarrollador. En el juego no está escrito, solo su huella
  (`core/desarrollador.ts`).
- **Partida aparte:** el modo se guarda en `sessionStorage`, así que sobrevive a los viajes en barco y
  se pierde al cerrar la pestaña o al volver al menú. Su partida va en otra clave de `localStorage`.
- **Menú «Desarrollador»** (pausa): viajar a una zona o a otra isla, añadir una criatura al nivel que
  se quiera, diez almendrados (suben un nivel; si llega al de su evolución, evoluciona al ganar el
  próximo combate), curar y quitar la última del equipo.
- **La vista roja de los entrenadores** solo se dibuja en este modo.

## Aprender ataques y olvidar uno (2026-12-04)

- **Qué aprende:** al subir de nivel, los ataques que su especie enseña a ese nivel
  (`movimientosDelNivel`, en `core/progreso.ts`); al evolucionar, los de la forma nueva a ese nivel.
  `repartirMovimientos` los pone mientras quepan (hasta cuatro) y deja los demás pendientes.
- **Olvidar uno:** por cada pendiente, el jugador elige cuál de sus cuatro olvida o no lo aprende,
  con un «¿seguro?» antes de olvidar (`aprenderMovimiento`). X lleva a «No aprender», no decide sola.
  - **En combate y tras evolucionar:** menú `olvidar` de `sistemas/combate/combate.ts`. Un paso de la
    cola espera sin límite (`maximo: Infinity`) hasta que se decide, y el mensaje del resultado entra
    delante de la cola. La que aprende puede no estar luchando (el repartidor).
  - **Con el almendrado:** pantalla `olvidar` del menú de pausa; después, si toca, evoluciona.
- **Prueba en el juego:** `window.__JUEGO__.ensenar(especie, nivel, ataque)` hace que una especie
  enseñe un ataque a un nivel.

## Qué aprende cada criatura (2026-12-04)

Lo genera `herramientas/criaturas/aprendizaje.py` (`PLAN-ATAQUES.md`, fase 2); no se escribe a mano.

- **Las referencias:** `referencias.py` saca de los CSV de PokeAPI (`CREDITS.md`) qué aprende cada
  referencia por nivel y lo guarda en `referencias.json`: solo números (nivel, potencia, clase, tipo,
  prioridad) y lo que hace cada uno de estado, nunca nombres.
- **El método:** cada ataque de la referencia se cambia por uno de los 151 nuestros del mismo
  escalón y del tipo que le toca. Los niveles se encogen o estiran entre evoluciones. El escalón baja
  si el nivel aún no lo permite: el III desde el 18, el IV desde el 28 y el V desde el 40 (solo las
  formas finales de quintil 4 o 5).
  - **Las formas de una línea:** un mismo ataque de la referencia da el mismo nuestro. Así la
    evolucionada aprende más tarde lo que la anterior no llegó a aprender. Además hereda lo que la
    anterior aprendía hasta su evolución, y los de daño de su tipo que aprendía después.
  - **La categoría, el escalón y los huecos:** las reglas del punto 4 y del 7 de `PLAN-ATAQUES.md`
    (fase 2), con sus constantes al principio de `aprendizaje.py`.
  - **Reglas encima:** ver `tests/aprendizaje.test.ts`.
- **Al juego:** `juego.py` lo escribe en `src/data/criaturas.ts`. Las iniciales no tienen referencia:
  hasta el 13 no se toca (D1), y del 14 en adelante sigue la curva media de las tres líneas iniciales
  de Platino (`src/data/aprendizaje-iniciales.ts`, con `--iniciales`), salvo los de su tipo, que van
  por peldaños (`ESCALERA_INICIAL`). Su ataque del escalón V, solo la tercera forma.
- **El escalón de cada ataque**, para las pruebas: `ESCALON_ATAQUE` en `src/data/ataques.ts`.
- **Entrenadores y salvajes** salen con los tres de daño que más valen de lo aprendido (no más de
  dos del mismo tipo), el último de estado y siempre uno de su tipo si lo saben
  (`movimientosIniciales`). Las salvajes eligen al azar, pero no uno de estado que ya no hace nada.
- **Recarga en la interfaz:** si la tuya tiene que recuperarse, el combate no pregunta (`debeRecargar`).

## Evolución

- **Cuándo:** al ganar un combate, la que ha subido de nivel en él y ya tiene el de su evolución
  (`evolucionesTrasCombate`, en `core/progreso.ts`). Si se para con Esc, lo intenta al volver a
  subir.
- **Fuera de combate (2026-11-20):** si un almendrado deja a una criatura en su nivel, el menú se
  cierra y `combate` la evoluciona con la misma escena (`evolucionarFuera`, evento
  `evolucion:fuera`), con un estado mínimo que solo tiene el equipo.
- **La escena** (`encolarEvolucion`, en `sistemas/combate/combate.ts`) va en la arena, antes del
  fundido de vuelta. Los modelos de la forma siguiente se cargan al empezar el combate, para que no
  haya esperas. La criatura cambia de especie con `evolucionar`, y la que vuelve a la isla ya es la
  nueva.
- **Las iniciales** evolucionan a los niveles 16 y 34 (`NIVELES_EVOLUCION_INICIAL`). Sus formas 2.ª
  y 3.ª llevan estadísticas provisionales: las de la 1.ª por 1,3 y por 1,7.
- **La que te sigue** es tu inicial tal como esté: si evoluciona, sale su forma nueva.
- **Para probarla:** `poner({ anadir: [{ especie, nivel, casiSube: true }] })` la deja a un punto de
  subir. Después, `salvaje(...)` y ganar. O `probarEvolucion(tipo)`, que la prepara con la escena de
  ese tipo.
- **Fondos pintados (2026-11-29):** el tipo de la forma nueva elige `evolucion-<tipo>.webp`
  (`src/assets/fondos/`), que se pide al encolar la escena. Con él, la criatura y el Sello van sobre
  su plataforma pintada (`EVOLUCIONES` y `sitioEvolucion` en `encaje.ts`, con la cámara de su
  horizonte) y del escenario de su tipo solo queda lo que cae (`sinIsla`). Si no ha llegado, la isla
  de siempre sobre el blanco roto. En la Espectral, los tres fantasmas del autor
  (`public/modelos/fantasmas/`) rondan a la criatura.

## Formas alternas: la línea que se transforma

- **Datos:** `src/data/transformables.ts`, escrito a mano (no lo genera `juego.py`). Cada forma que se
  transforma es una especie con `formaAlterna` apuntando a la otra, con sus estadísticas y su modelo;
  al evolucionar, cada una va a la de su misma forma.
- **Núcleo** (`core/combate.ts`): `transformar` en la acción de movimiento la aplica al empezar el
  turno, antes de ordenar (cambia la Celeridad), y no gasta el turno. `ESPERA_TRANSFORMACION` (3)
  turnos entre una y otra, por criatura (`EstadoCombate.transformaciones`). `transformarCriatura`
  conserva el porcentaje de vida, los ataques, el estado y las etapas. Pruebas en
  `tests/transformar.test.ts`.
- **Combate:** el botón «Transformar» bajo los otros cuatro (o «En N turnos»), y después se elige el
  ataque. La animación (`arte/despiece.ts`) trocea la figura por celdas de una rejilla, separa las
  piezas girando, las cambia por las de la otra forma con un destello y las vuelve a montar. La figura
  de la otra forma se carga al empezar el combate.
- **Fuera de combate:** Equipo → la criatura → «Transformar».
- **Para grabarla** (dura 1,6 s y aquí cada captura tarda segundos): `page.clock.install()` y
  `runFor(100)` entre captura y captura.

## Combate: los fondos pintados

Cada fondo de combate lleva su encaje (`sistemas/combate/encaje.ts`): el horizonte y dónde pisa cada
criatura en la imagen, con su ancho, para 1 contra 1 y 2 contra 2. `disponer` calcula con eso la
cámara (la inclinación sale del horizonte), el sitio 3D (el rayo de la cámara hasta el suelo) y la
escala de cada criatura, con el tamaño real de la pantalla: pisan su sitio pintado en 16:9 y en 16:10.
Sin encaje (el exterior de Lanzarote, las salas de los gimnasios sin fondo), la cámara y los sitios
de siempre. En todos, una sombra suave bajo cada criatura: las losas de jable 3D se quitaron el
2026-12-04 (tapaban el suelo pintado). Las pruebas (`tests/encaje.test.ts`) vigilan, con
las medidas en píxeles de la interfaz, que nada tape a las criaturas en 1280 × 800 y 1280 × 720.

## Islas y viajes

- `data/islas.ts` reúne lo propio de cada isla (mapa, puertas, interiores, encuentros,
  entrenadores, guion, objetivos, curanderos, tenderos, refugio y llegada en barco). «partida»,
  «combate» y el menú leen `partida.datos`, la isla actual.
- **Viajar en barco** (efecto de diálogo `viaje`): fundido a negro, se guarda la partida en la isla
  de destino, junto a su muelle, y se recarga la página. Así cada isla se monta desde cero con
  todos los subsistemas, sin tener que desmontar la anterior. El guardado lleva `isla`.

## Gimnasios: compuertas, palancas, viento, oscuridad y regatas

Todo en el núcleo (`core/mundo.ts` y `core/explorar.ts`), igual en zonas e interiores:
- **Compuertas** (`cierres`, por casilla `"x,y"`): cerradas hasta cumplir su condición. Se dibujan
  claras y con un aspa de lava, para que se vean. Los puentes sobre la lava son `u`.
- **Palancas** (`p`): cumplen `palanca:<id>` al usarlas.
- **Corrientes de viento** (`W`, `corrientes`): al acabar un paso sobre una, el jugador queda
  empujado en su dirección (`empuje`) hasta que la casilla siguiente no se pueda pisar. Con
  `alterna` y `aspas`, la dirección cambia mientras se cumple `aspas:<id>`.
- **Aspas de molino** (`H`, `aspas`): no se pisan; usarlas abre una pregunta y, con «Sí», el
  efecto `aspas` pone o quita `aspas:<id>`. Varias corrientes y varios molinos pueden compartir id
  (las aspas T del gimnasio de Aire). Su color, el de `MOLINOS` (`gimnasio-aire.ts`), tiñe sus aspas
  y el suelo de sus corrientes (`aspasDeCorriente`).
- **Salas a oscuras** (`oscura` del interior; el gimnasio Eléctrico): solo se dibujan así. El
  subsistema «oscuridad» pone una capa negra bajo la interfaz, con un círculo de luz en el jugador
  y relámpagos cada pocos segundos (`ENTRE_RAYOS`). Sus muros bajos de chapa son `=`.
- **Regatas** (el gimnasio de Agua, `data/gimnasio-agua.ts`). Un diálogo con efecto
  `{ regata: '<tramo>' }` pasa la partida al modo `regata` al cerrarse (evento `regata:empezar`).
  - El subsistema «regata» juega `core/regata.ts` a paso fijo y lo dibuja en un lienzo 2D a
    pantalla completa. Mientras tanto pone `render.pausa`, porque el mundo 3D quedaba tapado y le
    robaba fotogramas.
  - Al acabar llama a `partida.terminarRegata(tramo, gana)`. Si ganas, te lleva a `llegada`,
    delante del aprendiz, que te reta con el mismo aviso que al verte. Si pierdes, te quedas donde
    estabas.
  - Las regatas de una isla van en `DatosIsla.regatas`.
  - Para probar: `window.__JUEGO__.pilotoRegata(true)` pone al piloto experto a llevar el rumbo.
- **Guagua** (Tenerife). Un diálogo con efecto `{ guagua: '<parada>' }` lleva, con un fundido
  (`cruce.salto`), a la parada de `DatosIsla.paradas`, en coordenadas de su zona. Las zonas del sur
  no se tocan con las del norte: solo se llega en guagua.
- **Agua de buceo** (`i`, Radazul): agua somera que se pisa y da encuentros, como la hierba, con su
  sonido (`agua`).
- Vencer a cualquiera cumple `vencido:<id>`. Las salas los dibujan en vivo (`salas.ts`).
- **Rocas grabadas y esculturas** (`g` y `f`, `letreros`): no se pisan; al mirarlas se lee su texto
  (cada línea, una caja). Sirven de letreros en cualquier zona: los pies grabados de Tindaya y
  las esculturas de Puerto del Rosario.
- **Islotes** (`islotes` de la isla, como la silueta): tierra que se ve y no se pisa (Lobos), con
  su volcán en medio.
- **Mar abierto** (`mundo/mar.ts`, `marAbierto`): el agua unida a lo que está lejos de la costa o
  fuera de la isla. Las barcas, boyas y rocas solo van ahí; una prueba vigila que el mar de cada
  zona de costa lo sea.

## Personajes de la historia

- **Con condiciones** (`con` y `sin` del personaje, `presente()` en `core/mundo.ts`): solo está si se
  cumple `con` y no `sin`. Si no está, no ocupa su casilla, no ve, no habla y «personaje» lo esconde.
  `alcanzables`, que solo revisa mapas, no cuenta como bloqueo a los que se van (`sin`): su escena
  los quita al verte.
- **Escena** (`escena: { vision }`): ve como un entrenador y, al verte, habla; sin combate.
- **Uniforme**: el color del pueblo que te persigue (`'perseguidor'`, los soldados, con la figura de
  armadura) o el tuyo (`'tuyo'`, Chano). La cabeza no se tiñe, y el color se mezcla con la ropa (no
  se multiplica, que oscurecía la ropa oscura). Se hace al conocer tu inicial.
- **Soldados de la rama** (`rama` del entrenador): luchan con la especie de su pueblo
  (`ESPECIE_RAMA`, provisional). Quien tiene `escena` solo te para la primera vez.
- **Silueta** (`silueta: true`): la figura en negro (el jefe, antes de descubrirse).
- En los textos: `{nombre}`, `{amigo}`, `{inicial}`, `{inicialRival}` y `{rama}`.
- **Tu rival** (`rival` del entrenador): saca la inicial del pueblo al que ataca el tuyo, al nivel que
  diga. El amigo del bar y el del muelle comparten nombre (`AMIGOS`, en `data/textos-isla1.ts`).
- **Recados** (`core/recados.ts`, puro; `recados` de cada isla): un personaje pide una especie en el
  equipo o vencer a unos entrenadores, da un premio y cumple `recado:<id>`.

## Combate: el campo de los gimnasios

`Campo` (`core/combate.ts`), que lo pone el gimnasio donde se lucha (`campos` de cada isla en
`data/islas.ts`, por sala) y dura todo el combate:
- clima (`Clima`, en `core/modelo.ts`): el de Roca, desprendimiento (1/16 al final del turno a
  quien no sea Roca, y Roca ×1,3);
- campo eléctrico: ×1,3 a los ataques eléctricos;
- viento a favor de un lado: velocidad ×2;
- agarre: antes del primer turno hay agarrada (`agarrada`, con la barra de la captura). Quien la
  gana empieza; si la pierde el lado 0, sus criaturas quedan confusas de 2 a 4 turnos. Una criatura
  confusa se golpea a sí misma un 33 % de las veces, y la confusión se quita al cambiarla. El
  simulador la juega en el blanco.

Con pruebas en `tests/campo.test.ts`.

## Combate: rebote, recarga y climas de los ataques

Efectos de `Movimiento` (PLAN-ATAQUES.md, paso 3), con pruebas en `tests/rebote-recarga-clima.test.ts`:
- `rebote`: quien ataca pierde esa fracción del daño que hace (`retroceso`). El Empujón (sin PP) es
  un rebote de un cuarto.
- `recarga`: si alcanza, `Volatil.recarga`; el turno siguiente no elige (`debeRecargar`, la
  decisión se ignora y puede ser `null`) y pierde el turno (`noSeMueve`, motivo `recarga`).
- `clima`: `EstadoCombate.clima` durante `TURNOS_CLIMA` (5, contando el suyo); tapa el del campo
  y al acabar vuelve (`climaAcaba`). `climaActual()` da el que manda. Lluvia y sol cambian la
  potencia del Agua y del Infernal (`POTENCIA_CLIMA`); arena, granizo y desprendimiento dañan 1/16
  a quien no los aguanta (`INMUNES_CLIMA`); en la arena, los de Tierra aguantan los golpes físicos
  ×1,5. `multEntorno()` junta campo y clima para el golpe y para la IA.
- La IA cuenta el coste del rebote y de la recarga, y pone un clima si le sube algún ataque o si
  daña a los rivales y a ella no.

## Combate: tabla de tipos

La T (acción `tabla` de «entrada») abre un panel con lo que le hace mucho, poco o nada a cada una de
las dos criaturas (`gruposContra`, en `core/tipos.ts`, puro y con pruebas). Con el panel abierto, Esc
solo lo cierra. Los botones de ataque no llevan pistas: el autor no las quiso.

## Guardado

- **Automático** (hecho el 2026-11-12): al cambiar de zona, al cruzar una puerta, al acabar cada
  combate, cada 5 segundos explorando y al cerrar u ocultar la pestaña (`pagehide` y
  `visibilitychange`; en combate no). «Nueva partida», en el menú de pausa, lo borra y vuelve a la
  portada. Cada partida nueva tiene su propio azar; `?semilla=N` lo fija para las pruebas. Va en `localStorage` (`six-seven-islands:partida`), con
  versión de formato (`core/guardado.ts`). Guarda también dónde empezaban la zona actual y la de
  la puerta (`origenes`, desde el 2026-11-13): si después se mueve una zona o un interior, la
  posición se mueve con ella (`reubicar`). Si aun así la casilla no se pisa o es de otra zona, se
  vuelve a casa conservando el equipo y los avances. `?nueva` empieza sin cargar.
- **Registro de partidas completadas:** con qué iniciales se ha terminado el juego. Va en una
  clave aparte, que sobrevive al empezar una partida nueva, porque lo necesita el regalo por
  rejugar (`DISENO.md`).
- **Riesgo si se juega en Safari (Mac):**
  - WebKit borra el almacenamiento de las webs que llevan 7 días sin visitarse. Fuente: el blog
    de WebKit, «Full Third-Party Cookie Blocking and More», marzo de 2020. Confianza media
    sobre cómo se aplica hoy.
  - Mitigación: pedir `navigator.storage.persist()` y ofrecer exportar e importar la partida
    como código. En Chrome y Edge no aplica.

## Calidad y presupuesto

- **Solo ordenador** (2026-11-08). Se usa el presupuesto de escritorio de la skill.
- **Niveles de calidad:**
  - **medio por defecto:** son portátiles que mueven juegos ligeros, a menudo con gráfica
    integrada y, en los Mac, pantalla de densidad 2;
  - alto si van holgados; bajo para los flojos.
  - Se ajustan cuando se midan los FPS en sus equipos con `?depurar`.
- **Densidad de píxeles:** como mucho 2.
- **Presupuesto:** `.claude/skills/juego-3d/referencias/rendimiento.md`, columna de escritorio
  (≤ 300 llamadas y ≤ 750.000 triángulos). Reparto:

| Parte | Llamadas de dibujo | Notas |
| --- | --- | --- |
| `mundo` | ≤ 160 | Hierba y kit instanciados, troceados por zona |
| `criaturas` y `personaje` | ≤ 80 | Piezas fusionadas por hueso (ver abajo). Medido en F04: 36 para las 4 criaturas de la prueba |
| `combate` y `captura` | ≤ 40 | Efectos instanciados |
| Postproceso | 2 pasadas | *Bloom* y desenfoque de profundidad (*tilt-shift*). En calidad baja, solo *bloom* a media resolución |

- **Sombras:** una luz con sombra, de 2048 (1024 en calidad baja).
- **El pase de sombras cuenta:** cada malla que proyecta sombra es una llamada más en
  `llamadas`. Una criatura es una malla por hueso (cuerpo, cabeza, ojos, copete, cola y dos
  apéndices, como mucho 7); los ojos y la cara pintada no proyectan sombra. Coste medido: de 6 a
  11 llamadas por criatura. Una prueba comprueba que 4 criaturas del generador caben en 40,
  la mitad de su reparto.

- **Medido con el kit canario** (2026-11-08, todo el juego en calidad media):
  - el peor punto es el claro del bosque, con 211 llamadas y 623.000 triángulos;
  - el pueblo, 197 llamadas y 473.000 triángulos;
  - la zona inicial, 92 llamadas y 100.000 triángulos.
  - Para bajar llamadas, las piezas del kit tienen 1 a 3 variantes y la decoración del suelo
    (flores, matas y lajas) no proyecta sombra. Con el kit entero llegaban a 268.
  - Lo que más pesa en triángulos son los laureles (300 cada uno) y las plataneras: la primera
    rebaja sería una variante ligera para el interior del bosque, que solo enseña la copa.
  - No está medido por subsistema.
- **Medido en combate** (2026-11-10): 12 llamadas y 60.000 triángulos, con dos criaturas de
  Meshy de unos 15.000 triángulos cada una.
- **Medido en Lanzarote** (2026-11-10, calidad media, con conos, coladas altas y guijarros):
  - el peor punto es la caldera de las Montañas del Fuego, con 250 llamadas y 295.000
    triángulos: es lo que más lajas de colada ve a la vez;
  - La Geria, 191 llamadas y 283.000 triángulos (las viñas);
  - la zona inicial, 92 llamadas y 82.000 triángulos.
  - Los volcanes de las cumbres y las nubes van en trozos de 48 casillas, no de 12: están
    lejos y dispersos, y así cuestan pocas llamadas.
  - Queda por debajo del tope de 300, pero el reparto de `mundo` (≤ 160) se supera en la
    caldera. La primera rebaja sería una colada más ligera (menos lajas por casilla).

Ningún subsistema supera su parte sin documentarlo aquí.

**Objetos clave** (2026-12-16, `OBJETOS-CLAVE.md`): `core/llaves.ts` (puro) saca las llaves de las condiciones cumplidas y
las migraciones de los cierres nuevos; los datos, en `data/llaves.ts`. «partida» las da a «menu» (`llaves()`) y migra al cargar;
«mundo» dibuja cada casilla X según su cierre (barrera o derrumbe).
