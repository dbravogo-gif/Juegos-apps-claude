# El online: plan (2026-12-15)

**Aprobado por el autor el 2026-12-15**, con sus respuestas abajo («Lo que decidió el autor»). Creó el proyecto
de Firebase el mismo día; O2 espera que pegue la configuración web. Lo pidió el 2026-12-15: «hay que empezar a meter el online (para peleas entre nosotros y para unirnos en las peleas
2v2)». Las reglas del mundo compartido ya están en `DISENO.md` («Con amigos»); aquí, cómo se hace.

## Qué

Por este orden, cada paso publicado y probado con amigos antes del siguiente:

| # | Qué | Coste | Necesita del autor |
| --- | --- | --- | --- |
| O1 | **Hecho (2026-12-15).** El combate en red, sin red: la huella del estado y dos jugadores simulados que solo se pasan sus acciones (`src/core/reto.ts`, `tests/reto.test.ts`) | bajo | nada |
| O2 | **Hecho (2026-12-15).** La conexión: Firebase y ver andar a los que juegan en tu isla, con su nombre; «En línea» en el menú | medio | pegar las reglas de la base de datos (`TAREAS-AUTOR.md`) |
| O3 | **Hecho (2026-12-16).** Retos 1 contra 1: «Retar» en «En línea», el aviso al retado, el combate en red con reloj de 30 s y «Rendirse», y el contador de victorias | medio | probarlo con un amigo (`TAREAS-AUTOR.md`) |
| O4 | Intercambios | bajo | — |
| O5 | Cooperativo 2 contra 2: los tres combates de antes de la Liga, con un amigo o con la pareja floja de la máquina. **Sin red, hecho (2026-12-16):** Chinamada (Anaga) y el Teneguía (Fuencaliente), con la vecina y el farero; falta que un amigo pueda ocupar su sitio | medio | nada (decidido) |
| O6 | Ver como espectador el combate de un amigo con una salvaje | bajo | espera la entrega 1 del combate visual |

## El servicio: Firebase Realtime Database, plan gratuito (Spark)

| | Firebase (recomendado) | Supabase | WebRTC directo (PeerJS) |
| --- | --- | --- | --- |
| Cuenta | **ya la tienes** (Beep Run Club) | nueva | ninguna |
| Presencia y desconexión | **hechas** (`onDisconnect`) | hechas | a mano |
| Si no se usa | sigue ahí | **se pausa a los 7 días** sin actividad | — |
| Si se pasa del límite | **se apaga hasta el mes siguiente; no cobra** | avisa y puede suspender | — |
| Riesgo | límites de abajo | despertarlo a mano cada vez | redes que no conectan sin un servidor de paso; servidor público sin garantías |

**Límites del plan gratuito** (hecho, de la documentación oficial; Firebase anuncia cambios de precios desde el
1 de septiembre de 2026, así que se miran otra vez al crear el proyecto):

- 100 conexiones a la vez: sobra para un grupo de amigos.
- 10 GB de descarga al mes (360 MB al día).

**Mi cálculo** (inferencia, a medir en O2): 6 amigos en la misma zona, moviéndose 3 casillas por segundo, con
150 bytes por aviso y 5 que lo reciben, son unos 50 MB por hora de juego juntos. Dan para unas 100 horas al
mes, contando con que la conexión gasta más que los datos. Para no gastar de más, la posición solo se envía al
cambiar de casilla y cada uno solo escucha su zona.

**Un proyecto nuevo, no el de Beep Run Club:** así los límites no se mezclan con los del club.

## Cómo (técnico; lo decido yo)

- **Solo `src/sistemas/red/` conoce Firebase**, y se carga aparte al entrar en línea: quien juega solo no lo
  descarga. Dependencia nueva (R8): el SDK modular de Firebase (app, auth y database). Hace falta porque la
  presencia, la desconexión y la sesión sin servidor propio no se pueden hacer bien a mano. Su peso, a medir en
  O2.
- **Sin contraseñas:** sesión anónima de Firebase y el nombre y la persona de tu partida. **Sin códigos de
  grupo:** se ve a todos los que juegan (autor, 2026-12-15). Las reglas de Firebase solo dejan
  escribir a cada uno lo suyo.
- **La configuración web de Firebase no es secreta** (va en el código de todas las webs que lo usan). La
  seguridad la ponen las reglas y, más adelante, App Check, como en Beep Run Club.
- **Combates en paso a paso (lockstep):** los dos parten del mismo estado (los dos equipos y una semilla
  común) y en cada turno solo viaja la acción de cada uno. Cada navegador resuelve el turno con el mismo motor
  y publica la **huella** del estado (un resumen de 32 bits). Si no coinciden, el combate se corta con un
  aviso, sin dar a nadie por ganador. El motor ya es puro y con semilla, y ya prevé los retos sin experiencia
  (`experiencia` en `EstadoCombate`).
- **Igual en todos los navegadores:** el núcleo no usa potencias ni funciones trigonométricas o logarítmicas,
  que el estándar no obliga a calcular igual en Safari y en Chrome; solo sumas, productos, divisiones y raíces
  cuadradas, que sí. Lo vigila `tests/nucleo-puro.test.ts` (salvo el color de las brillantes).
- **Decidir no toca el estado:** lo que elige cada jugador sale de la pantalla, no del azar del combate. La IA,
  que sí lo usa, solo decide dentro del turno, igual en los dos navegadores.
- **En el 2 contra 2**, cada jugador manda una criatura. Hoy el motor deja manejar al aliado solo a la IA: O5
  le añade un aliado manejado por otro jugador. La IA rival es la misma en los dos navegadores: el
  mismo estado da la misma decisión.
- **Lo que no se protege:** un amigo que trucase su partida podría llevar un equipo inventado. Se comprueba
  que especies, niveles, valía, temperamento y ataques existan (`problemasEquipo`), pero no que cada especie
  pueda aprender cada ataque; más no hace falta entre amigos.
- **Pruebas:** O1, con dos jugadores simulados en memoria. Desde O2, contra el emulador de Firebase, como en
  Beep Run Club, y por último con dos navegadores de verdad.

## Lo que decidió el autor (2026-12-15)

1. **El servicio:** Firebase, un proyecto nuevo (`six-seven-islands`), ya creado.
2. **Retos 1 contra 1:** todas las criaturas al nivel 50.
3. **Tiempo por turno: 30 segundos.** Si se acaba, se usa el primer ataque con PP (lo decido yo: es lo más
   previsible y no necesita azar).
4. **Premio:** solo se apuntan las victorias.
5. **Cooperativo 2 contra 2,** tres combates antes de la Liga, ninguno obligatorio en línea:
   - el de los líderes de Lucha y Eléctrico en el terrero de Agaete (ya existe);
   - Tenerife: en Anaga, contra dos de tu rama que desentierran una reliquia;
   - La Palma: en el volcán de Fuencaliente, contra dos vulcanólogos.

   Si no juegas con un amigo, te acompaña una pareja de la máquina con criaturas flojas: algo difícil, nunca
   imposible.
6. **Los 2 contra 2 duros, en el posjuego:** una isla o zona tipo torre de combates. Se diseña al terminar el
   juego.

## O2, cómo quedó (2026-12-15)

- **Qué se ve** (autor): a todos los que juegan y están en tu isla; dentro de un edificio, solo a los del mismo.
  Con su persona y su nombre encima. Se conecta solo al empezar a jugar; en Opciones (o en «En línea») se puede
  jugar sin conexión, y se recuerda en el navegador. «En línea», en el menú, dice quién juega y dónde.
- **Los datos:** `quien/<uid>` (nombre, persona, sitio y «Lanzarote · Arrecife»; cambia al cambiar de zona) y
  `pos/<uid>` (sitio, zona, casilla relativa a la zona y hacia dónde mira; cambia al pisar otra casilla). Cada
  uno escucha solo las `pos` de su sitio (`orderByChild('l')`, con su índice en las reglas). Al cerrar la pestaña
  se borran solas (`onDisconnect`), y se vuelven a pedir al reconectar.
- **Código:** `src/core/presencia.ts` (puro: qué se envía y qué se acepta de otro; `tests/presencia.test.ts`),
  `src/sistemas/red/` (la conexión, cargada aparte: 69 KB comprimidos, solo al conectarse) y las figuras de los
  demás en «personaje» (`ponerOtro`), que andan hacia su casilla y saltan si están a más de 4.
- **Reglas:** `database.rules.json`. Cada uno escribe solo lo suyo y con la forma del juego; sin sesión no se
  lee nada. Probadas en el emulador (`pruebas-red/`, `npm test` allí: 4 pruebas).
- **Prueba con dos navegadores** (`pruebas-red/dos-navegadores.mjs`, contra el emulador): los dos se conectan,
  cada uno ve al otro y, al cerrar uno, el otro deja de verlo.
- **En duda:** el gasto real, a medir con el uso (la consola de Firebase, «Uso»); y si muchos desconocidos
  encontraran la web, el plan gratuito admite 100 conexiones a la vez (al pasarse, se apaga hasta el mes siguiente,
  sin cobrar). Si hiciera falta, se vuelve a los códigos de grupo.
- **Avisos de `npm audit` (2026-12-15):** 4 «altos» en `@grpc/grpc-js`, que solo usa Firestore en Node. El juego
  no lo carga (en el trozo publicado solo aparece su nombre). Se arreglan con `firebase` 13.5.1, de un día de vida:
  se queda la 13.4.0 y se sube cuando tenga dos semanas.

## O3, cómo quedó (2026-12-16)

- **Lo de dentro:**
  - `src/core/reto.ts`: las reglas del 1 contra 1 (`REGLAS_1C1`, nivel 50; `SEGUNDOS_TURNO`, 30). Al acabarse el
    tiempo sale sola `jugadaPorTiempo`: el primer ataque con PP o, si hay que sacar a otra, la primera del
    banquillo. `leerJugada` y `leerEquipo` leen sin fiarse lo que llega por la red. En un reto no se usan objetos.
    Pruebas: `tests/reto.test.ts`.
  - Las reglas de la base de datos ya llevan los retos, y también lo que necesitarán el cooperativo (O5) y los
    intercambios (O4), para que el autor las pegue **una sola vez**. Probadas en el emulador: 6 pruebas.
- **Los datos:**
  - `retos/<retado>/<retador>`: nombre, id del combate y versión. Lo escribe quien reta. El retado lo lee y solo puede
    borrarlo, al aceptar o al rechazar.
  - `combates/<id>/p`: los dos que juegan (`a` y `b`) y el modo (reto, coop o trato). En el cooperativo, `r` es el
    rival de la máquina. Lo escribe `a`, una sola vez.
  - `combates/<id>/j/<uid>`: nombre, equipo y versión, una vez cada uno. `t/<paso>/<uid>`: la jugada de cada paso, una vez.
  - `combates/<id>/f/<uid>`: rendido, fuera (lo deja Firebase al cerrarse la pestaña) o desincronizado.
  - Lo lee cualquiera con sesión: el id es aleatorio, y así podrá mirar un espectador (O6). Lo borra entero
    cualquiera de los dos al acabar.
  - `quien/<uid>/g`: las victorias, para enseñarlas en «En línea».
- **Decisiones técnicas (mías):**
  - La clave de cada jugada es el paso, no el turno: tras caer una criatura, un mismo turno lleva dos jugadas
    (sacar otra y atacar).
  - La semilla del combate es su id.
  - El campo `v` del aviso y del equipo incluye la huella de los datos y la versión del protocolo (2).
    Si difieren, hay que recargar para que ambos apliquen el mismo margen de reconexión.
  - Al detectar un corte en combate se esperan 20 segundos de reloj real con la pestaña abierta. Si el rival
    sigue fuera y tú sigues conectado, ganas. Si tú pierdes la conexión, nunca se te da la victoria por la
    ausencia del otro. El reloj de elección sigue corriendo. Rendirse y rechazar un reto siguen siendo inmediatos.
  - Al volver, se rearma `onDisconnect`, se retira la marca propia y se continúa en el mismo paso. Cada orden
    enviada espera confirmación y cada paso del rival se entrega una sola vez. Un rechazo de escritura anula
    el reto. Con la red disponible, el límite de espera de la jugada del rival sigue siendo 120 segundos.
  - Pendiente de una solución persistente quedan la recuperación tras cerrar o recargar y la limpieza de
    sesiones abandonadas por ambos. Las reglas de Firebase y el formato de la partida guardada se mantienen.
- **La pantalla (`src/sistemas/red/retos.ts`, el modo reto de `src/sistemas/combate/combate.ts`):**
  - En «En línea», cada uno que juega sale como «Retar a X», con su sitio y sus victorias. Al retar se cierra el menú
    y un aviso dice que, si acepta, el combate empieza solo. Elegirlo otra vez cancela el reto; a los 90 s sin
    respuesta se cancela solo.
  - Al retado le sale «¡Te reto a un combate 1 contra 1!…» y «¿Aceptas el reto?», con «No» marcado de salida (que
    nadie acepte sin querer). Si está en un combate o hablando, se le pregunta al acabar.
  - El combate empieza en cada navegador cuando su jugador está libre. Cada uno ve su lado abajo (`espejo`), con el
    nombre del rival sobre su ficha. Arriba, el reloj de 30 s (en rojo los 10 últimos); si se acaba, sale sola la
    jugada por tiempo. «Mochila» sale apagada («No en retos») y «Huir» es «Rendirse». Tras mandar tu jugada,
    «Esperando a X…».
  - No da experiencia, ni dinero, ni evoluciones, ni toca tu equipo; si pierdes no vuelves al refugio.
  - Las victorias se cuentan en este navegador y se enseñan a los demás en `quien/<uid>/g`.
  - Borra el combate quien gana, al momento; quien pierde, a los 10 s (para que al otro le llegue antes cómo acabó).
    Un reto rechazado lo borra quien lo creó.
  - Los uid de las criaturas llevan delante su lado (`0-…`, `1-…`): con la misma inicial, los dos equipos traían el
    mismo y las figuras se pisaban.
- **Decisiones técnicas mías de la pantalla:** sin rival 120 s (no 90) tras mandar tu jugada, ganas; si el combate
  desaparece de la base de datos mientras juegas (lo cerró el otro), queda en nada; lo que ya llegó se resuelve antes.
- **Probado:** `pruebas-red/reto-en-linea.mjs`, con el emulador y dos navegadores: un reto entero con dos cortes seguidos, el primero con una jugada pendiente de envío
  (cada uno con su lado abajo y la misma inicial), un segundo al revés en el que Ana se rinde, y un tercero que Bea
  rechaza. Comprueba que solo suma el que gana, que la lista de «En línea» lo enseña y que no queda ningún combate
  en la base de datos.
- **En duda:** los combates que se queden a medias (si los dos cierran a la vez) se quedan en la base de datos. Ocupan
  unos 4 KB cada uno; si se acumulan, se borran a mano en la consola.

## O5 sin red, cómo quedó (2026-12-16)

- **Los combates:** `soldado-chinamada-1` y `-2` (Anaga; `entrenadores-isla4.ts`) y `vulcanologa-teneguia` y
  `vulcanologo-teneguia` (Fuencaliente; `entrenadores-isla6.ts`). La pareja de la máquina va en `pareja.aliado`
  (nombre y equipo).
  - Fuera de un pueblo, las dos parejas te miran a una casilla: te paras delante y te hablan.
  - Si pierdes, vuelven a preguntar (como en Agaete).
- **Cuando haya O5 en línea:** el amigo ocupará el sitio de `pareja.aliado`. Hará falta un aliado manejado por
  otro jugador en el motor; la IA rival ya decide igual en los dos navegadores.
- **Equilibrio** (`EQUILIBRIO.md`): se gana a la primera el 76 al 100 %. Ojo: el simulador llega muy por encima
  de nivel (75 en el Teneguía) porque no modela el tope de nivel. Con el tope, serán más duros: a probar.
- **Pruebas:** `tests/parejas.test.ts`.

