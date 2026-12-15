# Six-seven islands: Diseño

Entrevista del 2026-11-07. Se queda en el qué y el porqué; el cómo está en `ARCHITECTURE.md`.

**Vocabulario:** una **especie** es una línea evolutiva entera; una **criatura** es cada forma.

## Brief

- **Promesa, en una frase:** recorre un archipiélago de juguete capturando y criando criaturas,
  y compártelo con tus amigos: os cruzáis por las islas, os retáis y os unís contra los rivales
  más duros.
- **Sensación buscada:**
  - La intriga de qué saldrá de la hierba.
  - El apego al propio equipo.
  - El orgullo de vencer a un campeón.
  - Con amigos, una rivalidad sana.
- **Verbo principal:** capturar y combatir por turnos.
- **Verbos secundarios:** explorar, formar equipo, evolucionar y, online, intercambiar.
- **Cada 5 a 30 segundos, el jugador:** anda por la isla, cruza hierba alta, le salta un
  encuentro, elige un movimiento o lanza la captura con el teclado.
- **Cada 1 a 5 minutos, cambia:** acaba un combate (experiencia, nivel, una captura), aparece un
  entrenador, se abre una zona, se cumple un recado o evoluciona una criatura.
- **Cómo pierde, aprende y lo vuelve a intentar:**
  - Si caen todas sus criaturas, despierta en el último refugio con el equipo curado y un 10 %
    menos de dinero. Conserva capturas y progreso.
  - Aprende la tabla de tipos y a llevar un equipo variado.
  - El entrenador que le ganó sigue esperándole.
- **Qué se premia:** un equipo equilibrado por tipos, buscar criaturas de buena Valía y apuntar
  bien al capturar.
- **Qué crea riesgo:** alejarse del refugio con el equipo herido y pocas curas. Por eso la
  economía es ajustada.
- **Qué hace distinto a un jugador mejor:**
  - Domina los tipos y elige bien los movimientos.
  - Administra las curas.
  - Apunta mejor al lanzar.
  - Caza las criaturas casi perfectas que se ven en la hierba.
- **Qué decisión viene después:** a quién llevar en el equipo, a quién evolucionar, a dónde ir y
  qué comprar.

## Contrato del bucle

El jugador **explora la isla y combate por turnos** para **capturar criaturas, hacer crecer su
equipo y vencer al campeón** mientras **las criaturas salvajes y los entrenadores desgastan su
equipo lejos del refugio**. El éxito da **criaturas nuevas, experiencia, evoluciones, dinero y
la zona siguiente**. El fallo **le devuelve al refugio con menos dinero**.

**Cómo se demuestra cada parte en el juego:**

- **Entrada real:**
  - Solo teclado; el ratón no hace falta y la cámara no gira.
  - Para moverse, las flechas (WASD no: la A confirma; autor, 2026-11-19).
  - Como una consola: A (o Enter, E, Espacio) confirma, Z (o Esc) abre el menú y X (o Retroceso)
    vuelve, como el botón B. En los menús, Z y Esc también vuelven. Atajos del 1 al 4 para los
    movimientos.
  - Para capturar, una pulsación en el momento justo (ver «Captura»).
- **Objetivo visible:** la cámara de diorama deja ver el camino y, a lo lejos, el faro de la
  ciudad del campeón.
- **Presión en el primer minuto:** el primer combate, contra el amigo rival nada más elegir la
  inicial, y después la hierba alta a la salida del pueblo.
- **Recompensa que cambia el estado:** la criatura capturada entra en el equipo, y al subir de
  nivel suben sus estadísticas.
- **Reintento:** la derrota lleva al refugio, y el combate se puede repetir.

## El juego completo

- **Mundo:**
  - Un archipiélago de 6 islas, cada una con su clima y su campeón, inspiradas en Canarias y
    recorridas de este a oeste, sin saltos (autor, 2026-11-10): 1 Lanzarote, 2 Fuerteventura,
    3 Gran Canaria, 4 Tenerife, 5 La Gomera y 6 La Palma.
  - Una séptima isla secreta, desaparecida, que se descubre siguiendo el hilo del misterio:
    El Hierro. Es la última isla, con criaturas muy fuertes y ancestrales que se creían extinguidas.
  - **La Liga está en Tenerife, dentro del Teide** (autor, 2026-11-15). Las medallas son piezas de
    un aparato antiguo (el cubo de Metatrón) que abre el Teide. Hace años que nadie entra, porque
    la pieza de El Hierro era imposible de conseguir. Tras la penúltima medalla, un señor te lleva
    a El Hierro a por la última, y desde allí vuelves a Tenerife.
  - **Medallas** (autor, 2026-11-15): siete, una por isla. Gran Canaria tiene dos gimnasios
    (Eléctrico y Lucha) y cada uno da media pintadera; Tenerife, uno. Siete pintaderas más las seis
    leyendas son los trece círculos del cubo de Metatrón. La historia, en `HISTORIA.md`.
  - **Tabla de tipos en combate** (autor, 2026-11-15): la T abre lo que daña a cada criatura. Sin
    pistas en los botones de ataque: al autor no le gustaron.
  - **Gran Canaria** (autor, 2026-11-15): dos gimnasios separados. En el de Eléctrico el líder no
    está. En el terrero de Lucha llegan tres contrincantes de uno en uno, y al final los dos líderes
    juntos, para un 2 contra 2 difícil, con un amigo del juego que no sea el rival o con un colega
    en línea (los dos ganan las mitades). Se puede seguir a Tenerife sin ellas (`ISLA-3.md`).
  - **Efectos de campo en los gimnasios** (autor, 2026-11-15; hechos en el núcleo, con Roca y Aire
    ya puestos):
    - Roca: desprendimiento permanente: caen piedras (autor, 2026-11-30; antes, tormenta de arena).
    - Aire: viento a favor (más velocidad).
    - Eléctrico: campo eléctrico (sus ataques eléctricos pegan más).
    - Lucha: tus criaturas empiezan confusas, por el agarre.
    - El resto, más adelante.
  - **Tipos de gimnasio** (autor, 2026-11-15):
    - Lanzarote, Roca; Fuerteventura, Aire; Gran Canaria, Eléctrico y Lucha.
    - Tenerife, Agua; La Gomera, Mental; La Palma, Planta.
    - El Hierro, **Fuego/Ancestral**: no hay criaturas de Ancestral suficientes para un gimnasio
      entero, y así entran dragones.
- **Tono de la historia:** ligero y con humor. Se vence al campeón de cada isla para avanzar,
  mientras se investiga por qué desapareció la séptima. Eres el nuevo elegido de tu pueblo; te
  persigue la rama del pueblo que ataca al tuyo, y tu rival es tu mejor amigo (`HISTORIA.md`).
- **Contenido:**
  - 200 criaturas en 102 especies, con el reparto por tipos, quintiles de fuerza y papeles
    de `CRIATURAS.md` (autor, 2026-11-10). Cada criatura toma las estadísticas base de un
    Pokémon de referencia; el aspecto, el nombre, el tipo, algunos ataques y las habilidades
    son nuestros.
  - Líneas de 2 y de 3 formas y especies sin evolución. Las ramificadas (una base que
    evoluciona de varias maneras), más adelante.
  - Las terceras formas, más fuertes, aparecen tarde.
- **Tipos:** 17 (`src/data/tipos.ts`; tabla en `conceptos/tipos/tabla-tipos.png`). Parten de
  los 15 de Leyendas de Iberia, obra del autor: Plasma se funde en Eléctrico, entran Bicho y
  Veneno (2026-11-08), Roca sustituye a Luz (2026-11-10) y el autor rehace la tabla y añade
  Lucha (2026-11-12).
  - Lo que vigilan las pruebas: todo ataque tiene quien le resista, todo tipo tiene alguna
    debilidad, las inmunidades son las de la tabla y se cumple el ciclo de las iniciales.
  - La tabla es fija: no cambia con el nivel ni con la evolución.
- **Ancestral, tipo especial** (autor, 2026-11-10): criaturas primordiales, guardianes antiguos y
  legendarias.
  - No es mejor que los demás: es débil ante Agua, Hielo y Veneno, y resiste Eléctrico, Infernal
    y Ancestral (foto del autor, 2026-11-12).
  - Su fuerza viene de las estadísticas, los movimientos exclusivos, la evolución y lo difícil
    que es conseguirlas.
  - Hay pocas no legendarias, con progresión controlada: primera forma modesta, segunda con buen
    salto y la final de nivel pseudolegendario. Algunas ganan Ancestral al evolucionar.
  - Antes de cerrar el reparto de especies, auditar las combinaciones de dos tipos con
    Ancestral, Acero y Roca.
- **Más largo que Leyendas de Iberia.** Entre un campeón y el siguiente hay mucho más: rutas,
  entrenadores, recados, tramos de historia y salas del equipo enemigo.
- **Sesiones abiertas:** se juega todo el tiempo que se quiera, con guardado automático
  continuo. El navegador puede cerrarse en cualquier momento.

### Las cuatro historias

- Al empezar, en el museo, cuatro estatuas cuentan las historias de las cuatro criaturas
  iniciales, y el jugador elige con cuál se identifica (autor, 2026-11-10).
- La elección fija la **variante** de la partida. Cambian:
  - la historia y los uniformes del equipo enemigo, desde el principio;
  - y, más adelante, 2 salas pequeñas exclusivas.

  Todo lo demás es común.
- **Las iniciales:** 4, todas con líneas de 3 formas (autor, 2026-11-10):
  - Agua, que no acaba en Hielo: un caimán con una burbuja de agua en la cabeza;
  - Planta, que acaba en chamán (Planta/Mental): un lagarto con hojas y musgo;
  - Infernal: un mono de fuego que acaba en arquero con armadura, Infernal/Acero solo en la 3.ª y
    con estadísticas como Fennekin, Braixen y Delphox (autor, 2026-12-11; antes, un elefante). Se
    llaman Auris, Orejuz y Mimiflam (autor, 2026-12-11);
  - Roca, con Veneno en la segunda y la tercera forma: un armadillo de piedra. Sustituye a
    Planta/Veneno. Su historia se hace con el autor (la del museo es provisional).
  - **Ciclo del autor:** el agua gana a la roca, la roca al fuego, el fuego a la planta y la
    planta al agua. Con la tabla real, en las primeras formas Agua y Planta ganan además a la
    pareja de enfrente (Infernal y Roca); los segundos tipos los equilibra el autor
    (`CRIATURAS.md`).
  - Sus estadísticas son propias: las pasa el autor, no salen de la lista de `CRIATURAS.md`.
  - Modelos de Meshy de la primera forma en `public/modelos/iniciales/`, con su imagen 2D.
  - Los segundos tipos los elige el autor, cuidando que no rompan el equilibrio (2026-11-10).
- **Las otras iniciales se consiguen intercambiando con amigos.**
- **Regalo por rejugar:** si ya has completado el juego con una inicial y empiezas otra partida
  con otra, al vencer al campeón de la isla 4 te regalan la inicial con la que lo completaste.
  - El registro de partidas completadas se guarda aparte de la partida, para que sobreviva al
    empezar una nueva.
  - El momento de la isla 4 es una propuesta de Claude para lo que pediste como «un nivel medio
    alto».

### Combate

- **Por turnos, al estilo clásico:** 4 movimientos, cambiar de criatura, usar un objeto o huir
  (solo contra salvajes).
- **El motor admite 1 contra 1 y 2 contra 2 desde el principio.** El cooperativo online lo
  necesitará.
- **Reglas:** de Leyendas de Iberia, obra del autor, solo se toman reglas, nunca contenido
  (indicación del autor, 2026-11-07):
  - estadísticas con Valía (de 1 a 14) y temperamento;
  - las fórmulas de daño y captura;
  - PP, etapas, proteger y retroceso;
  - los estados quemado, dormido, paralizado, envenenado e intoxicado.
- **Las pasivas** quedan para más adelante, como contenido propio de este juego.
- **Captura:**
  - Tras debilitar a la criatura, se lanza el objeto parando con Espacio una flecha que va y
    viene sobre una barra con tres zonas: gris, blanca y una verde pequeña (decidido por el
    autor, 2026-11-08).
  - Ninguna zona asegura la captura: solo la hacen más o menos fácil. Gris ×1, blanca ×1,5 y
    verde ×2,5 sobre la probabilidad base (hecho el 2026-11-12, `core/captura.ts`). La verde
    ocupa el 10 % central y la blanca, el 30 %; la flecha cruza la barra en 1,1 s.
  - La puntería y el momento suben la probabilidad. La base depende de la Vida que le quede, de
    su estado y del objeto.

### Encuentros

- Todas las criaturas salvajes salen por sorpresa al cruzar la hierba alta, como en los juegos
  clásicos del género. Cada zona tiene su tabla de aparición.
- **Excepción, las criaturas visibles:** al entrar en un parche de hierba alta hay un 2,5 % de
  probabilidad (1 de cada 40, de media) de que camine por él una criatura que se ve, con un
  brillo sutil.
  - Siempre es una de las especies fuertes de la zona, al nivel más alto de la zona, y con
    Valía 13 o 14: estadísticas al 90 % o más.
  - Cada parche se sortea una vez por visita a la zona: salir y volver a entrar no repite el
    sorteo.
  - Online, cada jugador ve las suyas.
- **Brillantes** (autor, 2026-12-10: «por código, sin el doble de imágenes ni de Meshys»): 1 de cada
  400 salvajes (hierba y pesca) sale con otros colores. Mismo modelo y misma imagen con otros colores,
  iguales en toda la línea evolutiva (estilos A, B y C, abajo, 2026-12-11), ✦ junto al nombre y
  «¡Y brilla!» al aparecer. Se decide por su identificador, sin tiradas (`core/brillo.ts`). `?brillantes` en la
  dirección las fuerza todas, para probar.

### Personaje y nombres

- **Personaje:** cada amigo juega con su propia persona, hecha con Meshy a partir de una foto
  (autor, 2026-11-11). Al empezar, cada uno elige su nombre y su persona. Sustituye a la
  personalización por código.
- **Nombres de criaturas:**
  - La mayoría, inventados con raíces en inglés o japonés. Ejemplo del autor: a un pato no se le
    llama «Patil», sino «Duckil».
  - Algunos, pocos, son juegos de palabras en español.
  - Ninguno debe recordar a una criatura de otra obra (R8). Cada nombre se comprueba antes de
    fijarlo.

### Con amigos, en fases posteriores

1. **Presencia:** ves a los amigos que están en tu misma zona.
2. **Retos 1 contra 1 e intercambios.**
3. **Combates cooperativos 2 contra 2** contra rivales difíciles.

Cada combate es determinista con una semilla compartida: solo viajan las decisiones de cada
turno. Servicio: Firebase Realtime Database, gratis (decidido el 2026-12-15; `ONLINE.md`). Retos 1 contra 1
al nivel 50, 30 segundos por turno y solo se apuntan las victorias. Tres cooperativos 2 contra 2 antes de la
Liga (Agaete, Anaga y Fuencaliente), con un amigo o con una pareja floja de la máquina; los duros, en el
posjuego.

**Cómo se comparte el mundo** (autor, a través del análisis de ChatGPT, 2026-12-15):

- Cada uno tiene su mundo y su progreso.
- A los amigos se les ve andar por él, pero no tocan nada tuyo: ni objetos, ni entrenadores, ni
  encuentros, ni escenas.
- Si un amigo lucha con una salvaje, ves a sus dos criaturas luchar, como espectador.
- Los retos 1 contra 1 y los cooperativos 2 contra 2 son sesiones aparte de la exploración.
- Por la red solo viajan identificadores, posiciones y eventos; cada navegador carga sus modelos.

## Primera versión: la isla 1, para un jugador

- **Recorrido:**
  - Presentación de las tres historias y elección de la inicial.
  - Rutas con hierba y entrenadores rivales.
  - Un bosque.
  - Un pueblo con tienda y refugio.
  - La base del equipo enemigo. Es común a las tres variantes; cambian los uniformes y los
    diálogos.
  - La ciudad del campeón, que cierra la versión.
- **Historia con diálogos:** el arranque del misterio de la séptima isla y la primera aparición
  del equipo enemigo.
- **Recados con objetos clave,** del tipo «lleva esto a esta persona».
- **Un combate 2 contra 2** contra una pareja de entrenadores.
- **Tienda y objetos.** La economía, con cuidado: al principio no se consigue nada muy valioso.
- **Criaturas** (provisional: se rehace con `CRIATURAS.md` cuando estén todas generadas): 11
  especies de la isla y las 3 iniciales, hasta 23 criaturas.
  - 5 especies sin evolución: 5 criaturas.
  - 4 especies de 2 formas: 8 criaturas.
  - 2 especies de 3 formas, solo con las dos primeras: 4 criaturas.
  - 3 iniciales de 3 formas, solo con las dos primeras: 6 criaturas.
  - No entran las terceras formas ni las evoluciones que se alcanzan por encima del nivel de la
    isla 1. Con ellas, las especies de la isla 1 sumarían 28 criaturas.

### Fuera de la primera versión

- Todo lo online: presencia, retos, cooperativo 2 contra 2 e intercambios.
- Las islas 2 a 7.
- Las terceras formas, las evoluciones tardías y las ramificadas.
- Las salas exclusivas de cada variante.
- El regalo de la inicial al rejugar: hace falta completar el juego.
- La personalización amplia del personaje.

## Plan de nivel de la isla 1

Está en `ISLA-1.md`: inspirada en Lanzarote desde el 2026-11-10. La versión de La Palma se
guarda para la isla 6 (`LA-PALMA.md`). Son seis zonas:

1. Playa Blanca con el museo y la elección.
2. Zona de combates (El Golfo).
3. Pueblo con el anciano (La Geria).
4. Zona larga (las Montañas del Fuego; en La Palma, el bosque).
5. Zona opcional de encuentros (El Jable), añadida el 2026-11-10.
6. Arrecife con el gimnasio y el puerto.

Sustituye al plan anterior (2026-11-08). De lo que aquel plan tenía y esta idea no, el autor
decidió el 2026-11-08: los rivales solo hablan, el 2 contra 2 llega más adelante, hay un recado
pequeño en el pueblo y la ruta costera se queda fuera (`LA-PALMA.md`).

## Decisiones cerradas

- 2026-11-07 · Concepto A, con amigos y por fases (`investigacion/11-conceptos-criaturas.md`).
- 2026-11-07 · Nombre: Six-seven islands.
- 2026-11-07 · Mundo: un archipiélago de 6 islas y una séptima secreta, que reaparece al final
  con la Liga.
- 2026-11-07 · Estilo visual: diorama de juguete (`ARTE.md`).
- 2026-11-07 · 200 criaturas, con evoluciones de 2 y 3 formas, algunas ramificadas, y especies
  sin evolución.
- 2026-11-07 · Los 15 tipos y la tabla de Leyendas de Iberia.
- 2026-11-07 · Combate por turnos clásico. El motor admite 2 contra 2.
- 2026-11-07 · Captura con habilidad: la puntería y el momento dan la calidad del lanzamiento.
  Desde el 2026-11-08 se hace con el teclado.
- 2026-11-07 · Derrota: vuelta al refugio, con el 10 % menos de dinero.
- 2026-11-07 · Equipo de 6 criaturas.
- 2026-11-07 · Encuentros por sorpresa en la hierba. Las únicas que se ven aparecen en 1 de
  cada 40 parches de media: fuertes y con Valía 13 o 14.
- 2026-11-07 · Tres historias de inicio, con Agua, Planta e Infernal. Cambian la historia y
  los uniformes del equipo enemigo; las 2 salas exclusivas por variante llegan más tarde.
- 2026-11-07 · Las otras iniciales, por intercambio, y de regalo al rejugar con otra.
- 2026-11-07 · Personalización básica del personaje.
- 2026-11-07 · Nombres: casi todos inventados, con raíces en inglés o japonés, y pocos juegos de
  palabras.
- 2026-11-07 · Primera versión: la isla 1 para un jugador, con el contenido de arriba. Unas
  2 horas de juego.
- 2026-11-07 · Más largo que Leyendas de Iberia: más contenido entre campeones.
- 2026-11-07 · Las criaturas, con Meshy: el generador por piezas de la prueba F04 no convenció
  al autor (`prompts-meshy.md`, `investigacion/12-arte-criaturas.md`).
- 2026-11-10 · Las 4 iniciales: Agua, Planta (Planta/Mental), Infernal y Roca (Roca/Veneno
  desde la segunda forma), con cuatro estatuas en el museo, una por inicial, y cuatro
  variantes.
- 2026-11-10 · La inicial elegida te sigue por el mapa.
- 2026-11-10 · Combate en diagonal, como en los juegos del género: tu criatura delante a la
  izquierda, de espaldas, y la rival al fondo a la derecha. Arena aparte con dos fondos pintados
  (exterior y gimnasio) para todo el juego.
- 2026-11-10 · Zonas de encuentros y de combates más grandes, con los mismos entrenadores
  (`ISLA-1.md`).
- 2026-11-10 · Un interior por edificio, generado a partir de su exterior: del tamaño de la
  casa y, en las de dos plantas, escalera con juguetes delante que no dejan subir.
- 2026-11-10 · Cubos de captura: la figura de Metatrón con los cinco sólidos platónicos, en
  cinco niveles por color (blanco, verde, azul, rojo y morado). Al combatir, el cubo cae, rebota
  y la criatura sale en un destello (`ARTE.md`).
- 2026-11-10 · Las criaturas de Meshy, con la luz pintada en la textura y sin la luz del juego:
  iguales en cualquier sitio (`ARTE.md`).
- 2026-11-10 · Reparto de las 200 criaturas por tipo principal, quintil y papel, con un
  Pokémon de referencia por criatura para copiar sus estadísticas base (`CRIATURAS.md`).
- 2026-11-07 · Sesiones abiertas con guardado automático.
- 2026-11-07 · Empate en combate (caen a la vez las últimas de los dos lados): gana el lado
  cuya última criatura cayó después, como con el daño de retroceso en el género.
- 2026-11-08 · **Solo para ordenador y solo con teclado.** El autor y sus amigos juegan en
  portátiles, algunos Mac, que mueven juegos ligeros. El ratón no hace falta y la cámara no
  gira. Pantalla apaisada, presupuesto de escritorio y desenfoque de miniatura real.
- 2026-11-08 · Captura con una barra: flecha que va y viene y zonas gris, blanca y verde
  pequeña. Ninguna asegura la captura.
- 2026-11-08 · La isla 1, inspirada en La Palma, con la idea del autor (`ISLA-1.md`): zona
  inicial con museo, zona de combates, pueblo con el anciano, bosque y capital con gimnasio y
  puerto. La inicial es rebelde hasta hablar con el anciano. La hierba y los entrenadores
  obligatorios se rigen por las reglas de Leyendas de Iberia, para todo el juego.
- 2026-11-08 · Tipos: Plasma se funde en Eléctrico y entran Bicho y Veneno, con cambios
  mínimos en la tabla de Leyendas (opción C del autor). 16 tipos.
- 2026-11-10 · Islas de este a oeste: la isla 1 es Lanzarote, hecha desde cero con la misma
  idea; La Palma se guarda para la 6 y El Hierro es la séptima. El gimnasio 1 es de Roca. De
  aquí en adelante, como mucho 4 plantas nuevas.
- 2026-11-10 · **Ampliar es alargar, no ensanchar** (autor): más contenido y más tiempo para
  completar cada isla. En Lanzarote, El Golfo pasa a 15 × 52, con el charco verde más grande, y
  se añade El Jable, de 24 × 22, entre el Fuego y la capital: muros que obligan a zigzaguear,
  hierba opcional, un entrenador opcional y una poción. El ensanche anterior se deshace. El autor
  juzga los tamaños al probarlo.
- 2026-11-12 · **Tabla de tipos nueva, con Lucha** (17 tipos): la del autor, tal cual. Ancestral
  defiende según su foto propia. Sustituye a la «C» y a sus límites de equilibrio.
- 2026-11-12 · **Final de la isla 1** (F23): tras vencer a la líder, el marinero pregunta si subes
  al barco; con un sí sale la pantalla del final (tu equipo y el gancho de la isla que no sale en
  los mapas) y luego se puede seguir explorando. Falta un bot que complete la isla entera.
- 2026-11-12 · **Sonido** (F24) por código, sin archivos: efectos para menús, hierba, puertas,
  golpes, captura, subir de nivel… y dos melodías en bucle (explorar y combate). Se silencia
  en el menú, y ahí mismo se escucha cada efecto para valorarlo.
- 2026-11-20 · **Música grabada** (autor): pistas de Pixabay que elige el autor, en tres listas
  (`src/assets/musica/`): combates normales (una al azar en cada combate), combates importantes
  (líderes, liga y jefes de la facción) y lugares (ciudades, pueblos y gimnasios; cada sitio,
  siempre la misma). Donde no hay pista, sigue la música hecha con código. Licencia de Pixabay:
  se pueden usar en un juego, también comercial, sin atribución; no se pueden vender ni repartir
  sueltas. Se apuntan en `CREDITS.md`.
- 2026-11-12 · **Portada:** una partida nueva empieza eligiendo persona (las de los amigos, con su
  foto) y escribiendo el nombre, que sale en los diálogos (`{nombre}` en un texto). Con una
  partida guardada se sigue donde se dejó.
- 2026-11-12 · **Inicial rebelde** (F25): hasta hablar con el anciano, no hace caso el 20 % de
  sus turnos (autor, 2026-12-10; antes, 45 %); la mitad de esas veces usa otro movimiento y la otra mitad se distrae. Lo decide
  el generador del combate.
- 2026-11-13 · **Tras la revisión del probador:** los entrenadores dan su consejo nada más
  vencerles (antes, solo si se les volvía a hablar) y dicen quién son; cada isla recuerda su
  último refugio; los gimnasios combaten con su fondo pintado.
- 2026-11-13 · **Fuerteventura, fase 4:** Tindaya y Cofete, opcionales, más fuertes y con una
  Superpoción cada una (solo como premio, no en tiendas); Lobos se ve desde Corralejo; rocas
  grabadas que se leen (`g`), que sirven de letrero en cualquier zona.
- 2026-11-13 · **Fuerteventura, fase 3:** Sotavento, Morro Jable y el gimnasio de Aire, con
  corrientes de viento que empujan hasta chocar y dos molinos que las invierten (`ISLA-2.md`).
- 2026-11-13 · **Fuerteventura, fase 2:** Puerto del Rosario, Betancuria y Ajuy con su cueva
  (`ISLA-2.md`). Edificio nuevo, la boca de cueva (`J`), y salas con pozas de agua.
- 2026-11-13 · **Fuerteventura, fase 1:** varias islas y viaje en barco (se recarga en la isla de
  destino), Corralejo y Las Dunas jugables, con la calima, la arqueóloga y su estatua
  (`ISLA-2.md`).
- 2026-11-13 · **Quinta inicial, de Tierra** (autor: se une otro amigo): acaba siendo
  Tierra/Espectral. Museo con cinco pedestales en el orden del círculo; estadísticas y modelo
  provisionales hasta que lleguen los suyos (en combate y de compañera, el de Roca).
- 2026-11-13 · **Cinco naciones enfrentadas en círculo** (autor): el fuego ataca a la roca, la
  roca avanza sobre la tierra, la tierra lucha con el agua, el agua con la planta y la planta
  odia al fuego (`PROMPT-HISTORIA.md`). Las placas del museo ya lo cuentan, provisionales.
- 2026-11-13 · **Tabla de tipos:** Acero ya no resiste Planta, Aire ni Mental; Bicho ya no gana
  a Planta; Infernal ya no resiste a Acero (autor). Veneno, por decidir (`PENDIENTES.md`).
- 2026-11-13 · **Fuerteventura aprobada** (`ISLA-2.md`): gimnasio de Aire, sin zona de agua, el
  recorrido del boceto y una calima de pocas partículas que no molesta (autor).
- 2026-11-13 · **Veneno** hace ×2 también a Común, y a nada más (autor). **203 criaturas** con la
  quinta inicial (autor).
- 2026-11-13 · **Correr, fluido:** el jugador se dibuja entre los dos últimos pasos fijos. **La
  inicial de fuego,** aclarada hasta el gris carbón de su dibujo (`RETOQUE`).
- 2026-11-13 · **Mochila por bolsillos también en combate:** botiquín y cubos, con ← y →.
- 2026-11-13 · **Fuerteventura, propuesta** en `ISLA-2.md`, por aprobar: 7 zonas y 2 opcionales,
  desierto en Las Dunas, agua en Sotavento y gimnasio de Aire con corrientes de viento.
- 2026-11-13 · **Gimnasio de Roca de verdad** (autor): terrazas, compuertas de basalto, tres
  aprendices que no se esquivan, una palanca y la ceremonia de la pintadera (`ISLA-1.md`). El
  núcleo admite compuertas por casilla (`cierres`) y palancas (`p`); vencer a cualquiera cumple
  `vencido:<id>` y una palanca, `palanca:<id>`. Sirve para todos los gimnasios.
- 2026-11-12 · **Menús revisados por el probador:** título y pie de teclas en etiquetas oscuras
  (se leen sobre casas blancas), opciones apagadas opacas, listas que dan la vuelta y mantener
  una flecha repite, la pausa responde al instante (la espera de 0,4 s queda solo en la tienda),
  Tab ya no bloquea Exportar e Importar, «Probar sonidos» con nombres para el jugador y la
  elegida siempre a la vista, mapa más grande a 1366 × 768, y «Sale primera» marca a la primera
  criatura en pie.
- 2026-11-12 · **Equipo y mochila como siempre** (autor): el equipo es la rejilla de seis con
  Datos, Mover y Objeto; la mochila, una pantalla con la mochila dibujada y un bolsillo por
  clase de objeto (botiquín, cubos, objetos clave y técnicas). Los objetos se usan desde la
  mochila (eligiendo a quién) o desde Equipo → Objeto. Equipar objetos y las técnicas, más
  adelante.
- 2026-11-12 · **Menús nuevos y medallero** (autor): pausa con degradado y opciones en una
  columna a la derecha; tienda transparente con las opciones a la izquierda; las medallas son las
  pintaderas de cada isla (`ARTE.md`, «Menús»). Sonido, exportar, importar y nueva partida van
  dentro de «Opciones».
- 2026-11-12 · **Arreglos tras el probador:** la tienda pide confirmar cada compra (×1 o ×5) y no
  hace caso a E durante 0,4 s al abrirse; perder ya cuesta el 10 % del dinero; atajos del 1 al 9
  en los menús del combate; el final no se salta en 1,5 s; Esc andando abre el menú al acabar el
  paso; los entrenadores vencidos ya no enseñan su visión; «Nueva partida» en el menú, con
  confirmación; cada partida nueva con su propio azar; en El Golfo, la criatura de Planta sale
  1 de cada 10 veces y a nivel 3 (con la inicial de Agua era muy difícil empezar).
- 2026-11-12 · **Tienda** (F17) en La Geria: al hablar con el tendero. Poción a 300 y cubo blanco
  a 200; el dinero solo sale de los entrenadores (de 100 a 600), así que al principio alcanza
  para poco, como pidió el autor.
- 2026-11-12 · **Menú de pausa** con Esc mientras se explora: Equipo (la primera es la que sale
  a combatir), Mochila (pociones fuera de combate), Mapa (con tu posición) y Exportar e Importar
  la partida como código (para Safari, que borra lo guardado tras 7 días).
- 2026-11-12 · **Entrenadores** (F16): al pisar su línea de visión les sale una exclamación,
  hablan y retan; también si se les habla. Vencidos, no vuelven a retar y dan dinero (de 100 a
  600). Equipos provisionales, con niveles que suben con el recorrido (`entrenadores-isla1.ts`).
  La líder de Roca (niveles 11 y 12) abre el barco. Desde el 2026-12-10, tras la exclamación andan
  hasta tu lado y, vencidos, vuelven a su sitio (de lejos te retaban fuera de cuadro; probador).
- 2026-11-12 · **Combate jugable** (F06, F07 y F09): pisar hierba o malpaís saca una criatura
  1 de cada 10 pasos, de la tabla de su zona. El menú tiene Luchar, Mochila, Equipo y Huir. Al
  perder, se vuelve curado al último sitio donde te curaron (al principio, tu casa). Curan la
  madre y las enfermeras. Las salvajes son las criaturas del autor (las de relleno se quitaron el
  2026-11-19).
- 2026-11-11 · **La isla con forma de Lanzarote** (autor, opción 1 del boceto): silueta
  alrededor de las zonas, que no cambian; tierra volcánica que no se pisa y el norte libre.
  **Famara**, zona opcional: playa con bañistas (uno, un guiri quemado) y dos entrenadores que
  pescan o cogen pulpos. Para la primera isla, suficiente.
- 2026-11-11 · **Personas de Meshy en vez de personalizar** (autor): cada amigo tendrá su
  personaje, hecho con Meshy a partir de una foto; al empezar, cada uno elige nombre y persona.
  Dani, el del autor, es el jugador desde ya.
- 2026-11-11 · **Objetos: al principio, pocos y flojos** (autor). Una poción, no una hiperpoción a
  un equipo de nivel 6. En la isla 1, solo pociones y 4 como mucho en el suelo; lo vigila una
  prueba. Las recompensas de los recados, igual de modestas.
- 2026-11-11 · Los entrenadores opcionales miran al camino: quien va por él se los encuentra, y
  esquivarlos cuesta un rodeo. Las rocas y boyas del mar, a dos casillas de agua de la costa como
  mínimo (autor).
- 2026-11-11 · Mar más oscuro (`#259AB1`, autor). El mapa de la isla se dibuja en 2D desde los
  mismos datos del mundo; lo usarán la vista `?mapa` y el mapa del juego.
- 2026-11-10 · El mar nunca queda liso junto a donde se camina (autor): espuma en la orilla,
  olas, rocas, boyas frente a las playas y barcas en el puerto (`mar.ts`).
- 2026-11-10 · Tabla de tipos «C» revisada: Roca sustituye a Luz. Claude corrige sus
  contradicciones y los extremos (5 debilidades o resistencias). Reglas de Ancestral.
- 2026-11-08 · Isla 1, segunda vuelta con el autor:
  - el malpaís y las dunas también son zona de encuentros, y deben reconocerse como tal;
  - la inicial desobedece en un 45 % de los turnos hasta el anciano (20 % desde el 2026-12-10);
  - el gimnasio es de Luz (cambiado el 2026-11-10: la isla 1 es Lanzarote, con gimnasio de Roca);
  - los rivales solo hablan en la isla 1;
  - el 2 contra 2 no va en esta isla; llegará más adelante;
  - el paso al bosque se cierra hasta hablar con el anciano.
- 2026-11-08 · Zona de combates estrecha y más larga, de sur a norte: arena negra, barrera con
  su entrenador, subida con dos manchas de malpaís (una obligatoria) y hierba obligatoria en
  llano. El bosque, más largo, con otro entrenador y una bifurcación a un claro con otro
  entrenador y un objeto.
- 2026-11-08 · Línea de la inicial de Planta: una bestia del bosque, ciervo-león con astas de
  madera, collar de hojas y cola de hoja. Tres formas: cría, joven (forma 2) y majestuosa
  (forma 3). Las imágenes de las formas 2 y 3 las generó el autor; prompts y notas en
  `prompts-meshy.md`. En esta especie no hay diferencias entre hembra y macho. **Sustituida**
  el 2026-11-10: la inicial de Planta es el lagarto chamán; qué hacer con el ciervo-león, en
  `PENDIENTES.md`.
- 2026-11-17 · Solo te sigue la inicial; cada criatura tiene su altura y se ve comprimida en combate (ARTE.md).
- 2026-11-19 · Evolución propia: el Sello se dibuja bajo la criatura, que late entre sus dos formas hasta un destello; Esc la para (ARTE.md).
- 2026-11-19 · Fuera las criaturas de relleno: usaban el modelo de una inicial. Las iniciales solo las llevan tú y tu amigo; Fuerteventura usa de momento las criaturas del autor que ya hay (prueba en `tests/reparto.test.ts`).
- 2026-11-19 · Las primeras formas empiezan solo con ataques comunes (uno de daño y uno de estado); el de su tipo llega a los pocos niveles. Las iniciales: al 7 y al 13; la de fuego, el de Acero al 9 (autor; `tests/ataques.test.ts`).
- 2026-11-19 · Teclas de consola (autor): flechas para andar y elegir, A para confirmar, Z para abrir el menú (como Esc) y X para volver, como el botón B. WASD ya no anda, porque la A confirma (`tests/entrada.test.ts`).
- 2026-12-10 · Controles configurables (autor): Opciones › Controles; S muestra las estadísticas en combate. Sin textos de teclas en pantalla; solo un aviso con los controles al empezar (`src/sistemas/entrada/controles.ts`).
- 2026-11-19 · Gimnasio de Roca (autor): fuera las dos compuertas que abrían los aprendices (ya había que vencerlos); queda la de la palanca, ahora bien visible. La puerta del gimnasio se dibuja doble, sobre sus dos casillas: la de la izquierda parecía pared y te metía dentro.
- 2026-11-19 · Combate (autor): el cursor vuelve al último ataque de cada criatura; las fichas llevan los tipos bajo el nombre; el ataque marcado se explica a la izquierda: un cuadradito propio con su categoría (pesa, física; destello, mágica; flechas, de estado) y debajo potencia, PP y efectos. Con qué estadística pega no se dice, porque es lo normal; la precisión, solo si no es 100 (`core/describir.ts`).
- 2026-11-19 · Evolución más currada (autor): una isla flotante esculpida por tipo, con lo de su tipo encima y lo que cae con peso y forma, en vez de un disco plano y confeti (ARTE.md).
- 2026-11-19 · Refugios y tiendas marcados (carpintería, pretil y emblema de su color en la azotea) y escaleras de verdad: juguetes solo en una de cada tres casas; por las demás se sube a un dormitorio (autor).
- 2026-11-19 · Sonido nuevo (autor): pasos según el terreno (hierba alta, malpaís, arena), música más profunda y con más voces (vals con timple al explorar; Mi menor con percusión en combate) y ambiente por zona. Todo generado por código, propio; lo valora el autor.
- 2026-11-20 · Cada tipo tiene su escenario de evolución, con partes que se mueven: el muñeco de entrenamiento de Lucha, las burbujas de Veneno, los arcos de Eléctrico… (autor; ARTE.md). «Probar evolución» en el modo desarrollador.
- 2026-11-25 · **La vitrina 3D de cada criatura** (autor, elegido entre opciones):
  - En Datos, la criatura sale en 3D a la derecha de la ficha, girando despacio. Cambiar de
    criatura pasa a ↑ ↓.
  - Con → ocupa la pantalla: ← → girar, ↑ ↓ acercar, A pose (un saltito con un aro del color de su
    tipo) y X volver.
  - El fondo es un estudio con un degradado del color de su tipo y un pedestal.
  - Alejada del todo, la silueta del jugador a su tamaño de verdad (por la `altura` de la especie).
  - A pantalla completa usa el modelo detallado (textura a 2K) si su original de Meshy lo tiene
    (`herramientas/criaturas/detalle.py`; 31 modelos, 28,6 MB, que solo se descargan al mirarlas).
  - Subsistema `estudio`.
- 2026-12-11 · **Respuestas del autor a TAREAS** (lote del día):
  - La inicial que la rama que te persigue intenta quitar es de **un anciano, el antiguo elegido de
    ese pueblo**. Te contacta para aconsejarte y avisarte de que son peligrosos, y te pide que, si se
    la quitan, la recuperes y te la quedes (`HISTORIA.md`, sección 3).
  - **El 2 contra 2, solo en:** los dos líderes de Lucha y Eléctrico (hecho), unos pocos
    entrenadores y **un legendario jefe en dos partes**: vencidas las dos, se unen y reviven en uno
    solo. El gimnasio de Agua no lleva 2 contra 2.
  - **Tamaño de las islas:** La Gomera, algo más pequeña que Lanzarote y Fuerteventura; La Palma,
    como ellas; El Hierro, pequeña como La Gomera y con el contenido más concentrado. Medido hoy en
    casillas pisables: Lanzarote unas 3.900 (7 zonas, 10 entrenadores), Fuerteventura 5.300 (9, 15),
    Gran Canaria 5.700 (11, 19), Tenerife 6.900 (12, 40). La Gomera se queda en unas 3.200
    (`ISLA-5.md`).
  - El gimnasio de La Gomera se decide más adelante, junto con los demás.
  - Los vecinos de Meshy se quedan así por ahora.
  - **Nada importante escondido** («es un Pokémon, no un Dark Souls»): objetos en un 15 % de
    papeleras y baúles, nunca uno clave; los textos de los muebles son adorno.
  - Galvallo, Lucha/Eléctrico. Estatuas de Meshy con su color de roca. Barcos de unas 6 barcas.
  - **Brillantes:** cada línea, a uno de 12 tonos repartidos y lejos del suyo; los negros, grises y
    blancos también se tiñen (`core/brillo.ts`, `herramientas/brillo.py`). Como algunas quedaban peor
    que antes (la inicial de fuego), cada línea lleva al azar A (la de antes), B (la nueva) o C (la
    nueva sin tocar lo negro), sin los que salen de un solo color o casi iguales a la normal (autor:
    «elimina las que parezcan monocromas»). La B tiñe lo negro de un segundo tono, a 90-180 grados
    del de su color, para que lo negro cambie sin quedar de un solo color (autor: «están bien los
    shiny como propones»). La de fuego, siempre A. El autor cambia la que quiera en
    `src/data/brillo.ts`.
  - **Animar criaturas con esqueletos de Meshy: en prueba** (autor, 2026-12-11: «puedes probarlo en
    las que ya tienes el esqueleto? Si sale bien subo el resto»). Los huesos de Meshy no traen nombre,
    así que cada uno se reconoce por su sitio (piernas, tronco y lo suelto: `src/arte/huesos.ts`) y se
    mueve por código: respirar, atacar, recibir un golpe y caer. Se ve en `?animaciones` con las
    cuatro que hay (tres iniciales y Kurokin). Si al autor le gusta, sube el resto y entra en combate.

## Decisiones abiertas

Están todas en `PENDIENTES.md`, con la propuesta de Claude para cada una. No se diseñan sin el
autor.

## Criterios de calidad

- **Jugabilidad:** funciona, se entiende y se siente bien. La puntúa el agente `probador`.
- **Visual:** la rúbrica de la skill `juego-3d`. Premium: ninguna categoría por debajo de 2 y
  media de al menos 2,3.
- **Rendimiento:** el presupuesto de la skill `juego-3d`, medido con contadores y en el ordenador
  del autor y de sus amigos.
- **Online:** un combate repetido con la misma semilla y las mismas decisiones da exactamente el
  mismo resultado. Lo comprueba una prueba.
