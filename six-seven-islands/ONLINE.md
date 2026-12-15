# El online: plan (2026-12-15)

**Aprobado por el autor el 2026-12-15**, con sus respuestas abajo («Lo que decidió el autor»). Creó el proyecto
de Firebase el mismo día; O2 espera que pegue la configuración web. Lo pidió el 2026-12-15: «hay que empezar a meter el online (para peleas entre nosotros y para unirnos en las peleas
2v2)». Las reglas del mundo compartido ya están en `DISENO.md` («Con amigos»); aquí, cómo se hace.

## Qué

Por este orden, cada paso publicado y probado con amigos antes del siguiente:

| # | Qué | Coste | Necesita del autor |
| --- | --- | --- | --- |
| O1 | **Hecho (2026-12-15).** El combate en red, sin red: la huella del estado y dos jugadores simulados que solo se pasan sus acciones (`src/core/reto.ts`, `tests/reto.test.ts`) | bajo | nada |
| O2 | La conexión: Firebase, un código de grupo y ver a los amigos andar por tu misma zona | medio | pegar el `firebaseConfig` (el proyecto ya está creado) |
| O3 | Retos 1 contra 1 | medio | nada (decidido) |
| O4 | Intercambios | bajo | — |
| O5 | Cooperativo 2 contra 2: los tres combates de antes de la Liga, con un amigo o con la pareja floja de la máquina | medio | nada (decidido) |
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
- **Sin contraseñas:** sesión anónima de Firebase y el nombre y la persona de tu partida. Los amigos entran
  con un **código de grupo** de 6 letras; todo vive bajo `grupos/<código>/`. Las reglas de Firebase solo dejan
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
