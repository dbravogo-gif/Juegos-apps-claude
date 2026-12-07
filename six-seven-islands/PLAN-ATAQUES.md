# Plan de ataques (propuesta para aprobar)

2026-11-29. **Estado: aprobado por el autor el 2026-11-29**, con sus respuestas (al final). Falta que
elija las mecánicas nuevas.

**Respuestas del autor:**

1. **Unos 150.** No todos tienen por qué llevar efecto, como el Lanzallamas del género.
2. **Los nombres los propone Claude** y van en el Excel de criaturas, en una hoja «Ataques».
3. **MT, sí**, pero solo en tiendas especiales: en Santa Cruz, un centro comercial como El Meridiano.
4. **Mecánicas nuevas:** que Claude proponga ideas explicadas (sección «Mecánicas nuevas: ideas»).

## Qué se pide y para qué

- Una lista de ataques completa y equilibrada, con su potencia, PP, precisión y efectos.
- Las reglas de la **cólera** y la **ceguera**.
- Después, qué aprende cada criatura y a qué nivel, según la fuerza de cada forma y lo que aprende su
  Pokémon de referencia.
- Para qué: hoy los ataques no crecen (`REVISION.md`) y los jefes te tumban en dos o tres golpes.

**R8.** De Pokémon se toman los números y las mecánicas: potencia, PP, precisión, probabilidad de
cada efecto y nivel al que se aprende. Nunca nombres ni textos. Los datos de PokeAPI (CSV públicos)
solo se consultan; no entran en el juego.

## Lo que hay hoy (comprobado el 2026-11-29)

- **23 ataques; el más fuerte, de 55.** Cinco tipos no tienen ninguno: Eléctrico, Mental,
  Oscuridad, Espectral y Ancestral.
- **Estados del núcleo:** quemado, dormido, paralizado, envenenado e intoxicado.
- **No hay cólera ni ceguera.** Estaban en Leyendas de Iberia y se quitaron al copiar su núcleo
  (`core/ORIGEN.md`). En Leyendas funcionan así:
  - **Cólera:** un estado alterado que dura hasta que se cura. El 20 % de las veces, la criatura
    usa otro de sus ataques al azar en vez del elegido.
  - **Ceguera:** un efecto pasajero, como la confusión, de 2 a 5 turnos. La criatura falla un 30 %
    más.
- **Estadísticas de combate:** Fuerza, Escudo, Magia, Resistencia mágica y Celeridad. No hay
  precisión ni evasión: la ceguera hace ese papel.
- **Qué efectos admite ya un ataque:** provocar un estado (con su probabilidad), hacer retroceder,
  subir o bajar una estadística, drenar, curar, proteger, prioridad y golpear a todos los rivales.
  - **Qué no admite:** daño de rebote, varios golpes por turno, recarga ni congelación.
- **Leyendas tiene 72 ataques** con nombres del autor; se aprovechan los que encajen.

## Datos de referencia

Ataques de daño de las generaciones 1 a 4 de Pokémon (276) y niveles de aprendizaje en Platino
(493 especies). Fuente: los CSV de PokeAPI.

| Potencia | Parte de los de daño | PP típicos | Precisión | Con efecto añadido | Se aprenden (mediana; mitad central) |
| --- | --- | --- | --- | --- | --- |
| < 40 | 12 % | 20, 15, 10 | 90 (varios golpes) | 38 % | 10 (1 a 20) |
| 40 a 50 | 15 % | 30, 25, 35 | 100 | 35 % | 6 (1 a 16) |
| 55 a 65 | 18 % | 20 | 100 | 54 % | 19 (9 a 28) |
| 70 a 80 | 21 % | 15, 20 | 100 | 42 % | 36 (25 a 44) |
| 85 a 95 | 10 % | 10, 15 | 100 | 60 % | 39 (29 a 47) |
| 100 a 110 | 7 % | 5, 10 | 82 | 45 % | 47 (40 a 55) |
| 120 o más | 15 % | 5 | 90 | 32 % | 49 (39 a 57) |

- **Los de estado** son el 39 % de todos: PP de 20 o 10, dos de cada tres no fallan, y se aprenden
  hacia el nivel 18.
- **Efectos añadidos más comunes:**
  - un estado al 10 % (25 ataques);
  - subir o bajar una estadística al 10 % (16);
  - un estado al 30 % (15);
  - hacer retroceder al 30 % (11).
- **Cada especie aprende por nivel unos 13 ataques** (entre 12 y 14).
- **Nuestro ritmo de niveles es el mismo:** líderes a 12, 22 y unos 30 (`EQUILIBRIO.md`), frente a
  14, 20-22 y 26-30 en Platino. Así que los niveles de aprendizaje valen casi tal cual.

## Propuesta

### Cuántos

Unos **150 ataques**:

- 17 tipos × 7 de daño = 119;
- uno o dos de estado por tipo, unos 25;
- unos 8 comunes más (prioridad, proteger, curar).

Como comparación, Pokémon rojo y azul tenía 165 ataques para 151 criaturas; aquí habrá 203 formas.

### La plantilla de cada tipo (los 7 de daño)

| Escalón | Potencia | Precisión | PP | Cuántos | Efecto añadido | Se aprende hacia |
| --- | --- | --- | --- | --- | --- | --- |
| I · Inicio | 40 | 100 | 35 | 1 (físico o mágico, según el tipo) | ninguno | 1 a 9 |
| II · Bajo | 55-60 | 100 | 25 | 2 (uno físico y uno mágico) | 10-30 %, el de su tipo | 9 a 20 |
| III · Medio | 70-75 | 100 | 20 | 1 | 20-30 % | 20 a 32 |
| IV · Fuerte | 85-90 | 100 | 15 | 2 (físico y mágico) | uno sin efecto; el otro, 10 % | 30 a 42 |
| V · Máximo | 110-120 | 80 | 5 | 1 | o bien 100 de precisión y baja una estadística propia | 40 a 50 |

Así, cada tipo tiene ataques físicos y mágicos en los escalones que más se usan. Una criatura de
Magia alta no se queda con ataques de Fuerza, y al revés.

**No todos llevan efecto** (autor). En el género, un tercio de los de daño no tiene ninguno y los
más usados, como el Lanzallamas, a menudo tampoco. Aquí, más o menos la mitad: los de inicio y uno
de cada pareja del escalón IV, sin efecto, más fiables; los demás, con el efecto de su tipo.

### PP y precisión

- **PP según la potencia:** 40 → 35; 55-60 → 25; 70-75 → 20; 85-90 → 15; 110-120 → 5.
  - **Los de estado:** de 20 a 30; los que curan o protegen, 10.
- **Precisión:**
  - **Los de daño:** hasta 90 de potencia, 100 %. Los máximos, 80 %, o 100 % con contrapartida.
  - **Los que provocan un estado,** según lo fuerte que sea: dormir 75 %, cólera 85 %, paralizar,
    envenenar y cegar 90 %.
  - **Los que solo mejoran a quien los usa** no fallan.
- **A más efecto, menos potencia:** con un 30 % de efecto, de 5 a 10 puntos menos que uno sin efecto
  del mismo escalón.

### El sabor de cada tipo

| Tipo | Efecto principal | Otros |
| --- | --- | --- |
| Común | retroceso | prioridad; bajar Fuerza o Escudo; proteger; curar |
| Agua | bajar Celeridad | uno que cura |
| Tierra | **ceguera** (arena en los ojos) | bajar Celeridad |
| Planta | drenar | dormir (esporas) |
| Aire | **ceguera** (polvo y viento) | subir la Celeridad propia; prioridad |
| Eléctrico | paralizar | subir la Celeridad propia |
| Hielo | bajar Celeridad | retroceso (no hay congelación) |
| Infernal | quemar | **cólera** (furia) |
| Lucha | retroceso | bajar Escudo; subir la Fuerza propia |
| Mental | dormir | **ceguera** (ilusión); bajar Resistencia mágica |
| Oscuridad | **ceguera** (tinieblas) | **cólera** (provocar); retroceso |
| Espectral | **cólera** (posesión) | dormir; drenar |
| Acero | subir el Escudo propio | retroceso |
| Roca | retroceso | bajar Celeridad |
| Ancestral | subir varias estadísticas propias | **cólera** |
| Bicho | drenar | envenenar |
| Veneno | envenenar | intoxicar (el fuerte, de estado) |

La ceguera y la cólera, cada una en cuatro tipos: no las tiene todo el mundo.

### La cólera y la ceguera en el juego

- **Reglas:** se copian las de Leyendas (arriba) al núcleo, con pruebas.
- **Combate:** sus mensajes, y que la IA las use y las evite.
- **Cura:** dos objetos en las tiendas, la Tila (cólera) y el Colirio (ceguera); los nombres, a
  falta de los tuyos. El refugio lo cura todo.
- **La ceguera** se va al cambiar de criatura y al acabar el combate.

## Mecánicas nuevas: ideas

El núcleo no las tiene. Cada una, con lo que aporta y lo que cuesta; el autor elige.

1. **Daño de rebote.** Un ataque muy fuerte (110-120) hace que quien lo usa pierda un tercio del daño
   que causa. Es el contrapeso natural de los máximos: pegas mucho, pero te cuesta vida. *Coste:*
   bajo (es lo contrario de drenar). **Recomendado.**
2. **Varios golpes.** De 2 a 5 golpes flojos (de 15 a 25 cada uno) en un mismo turno; cada golpe
   puede ser crítico. Da variedad y es bueno contra quien sube su Escudo. *Coste:* bajo. **Recomendado.**
3. **Clima de combate.** Ataques que cambian el tiempo durante 5 turnos:
   - lluvia: Agua +50 %, Infernal −50 %;
   - sol: al revés;
   - tormenta de arena: daña un poco cada turno a quien no sea Tierra, Roca o Acero;
   - granizo: lo mismo para quien no sea Hielo.

   Encaja con los efectos de campo de los fondos, que ya llueven, nievan o levantan arena: se vería
   en el combate. Ya existe el campo de los gimnasios (arena y viento), así que es ampliarlo.
   *Coste:* medio. **Recomendado.**
4. **Cargar.** Un turno se prepara (excava, vuela, se sumerge) y no le pueden dar, y al siguiente
   golpea fuerte. Da táctica, pero alarga los combates y pide animaciones. *Coste:* medio-alto.
5. **Congelación.** Un estado alterado de Hielo: no puede actuar hasta que se descongela, con un
   20 % de probabilidad cada turno. En el género frustra mucho; aquí Hielo ya baja la Celeridad.
   *Coste:* bajo. No lo recomiendo.
6. **Desquite.** Más daño si te han golpeado antes en el turno, o si el rival tiene un estado
   alterado (va bien con la cólera y la ceguera). *Coste:* bajo.
7. **Recarga.** Tras el ataque máximo, pierde el turno siguiente: otra contrapartida, en vez de
   fallar más. *Coste:* bajo. Mejor una sola contrapartida: el rebote (1).

**Mi propuesta:** 1, 2 y 3; quizá 6 más adelante.

**Elegido por el autor (2026-11-30):**

- **Daño de rebote y recarga, dos ataques de cada uno**, para que sean especiales. Propuesta:
  - rebote: uno Común físico de 120 y uno de Aire físico de 120;
  - recarga: uno Común mágico de 150 y uno de Lucha físico de 150.

  Los Comunes podrán ser MT, para que los tenga quien los busque.
- **Climas (autor, 2026-11-30):**
  - **Aire, Eléctrico y Lucha se quedan como están:** el viento solo sube la Celeridad (más sería
    demasiado fuerte), el campo eléctrico solo sube los ataques eléctricos y el agarre solo confunde.
  - **La tormenta de arena favorece a Tierra, no a Roca.** Elegida la **(b)** (autor, 2026-11-30):
    - (a) La tormenta, como en el género: daña a quien no sea Tierra, Roca ni Acero y sube el
      Escudo de los de Tierra. El gimnasio de Roca se queda con ella.
    - **(b), la elegida:** la tormenta de arena para Tierra (lo de a) y un clima nuevo para el
      gimnasio de Roca, el **desprendimiento**: caen piedras que dañan un poco a quien no sea Roca,
      y los ataques de Roca pegan ×1,3. El fondo de evolución de Roca ya tiene piedras que caen.
  - **Ataques de clima, sí:** lluvia, sol, tormenta de arena, granizo y desprendimiento, durante 5
    turnos, con el mismo sistema que los campos de los gimnasios.
  - **Más adelante, pasivas que ponen un campo** al salir la criatura.
- **Varios golpes, cargar, congelación y desquite:** no, por ahora.

## Fase 2: qué aprende cada forma y a qué nivel

**Método, forma por forma:**

1. **Su referencia** (la columna «ref» de `PLAN-CRIATURAS.md`): qué aprende por nivel en Platino.
   De cada ataque solo se mira el escalón, si es físico o mágico, y si es de su tipo, de otro tipo o
   de estado.
2. **Cada hueco se cubre con uno nuestro del mismo escalón:**
   - los de su tipo, con los tipos de nuestra criatura, que pueden no ser los de la referencia
     (Ampert es Eléctrico y su referencia, Psyduck, de Agua);
   - los de otro tipo, con un tipo que tenga sentido para ella;
   - los de estado, con uno de estado.
3. **Los niveles:** los de la referencia, ajustados a nuestras evoluciones. Si la referencia
   evoluciona a 33 y la nuestra a 24, cada tramo entre evoluciones se encoge o se estira.
4. **Físico o mágico:** según su Fuerza y su Magia (`estadisticas.py`). Si una pesa claramente más
   (la menor no llega al 80 % de la mayor), la categoría manda sobre el escalón: antes uno suyo de un
   escalón al lado que uno de la otra categoría, y nada de la otra si ya sabe uno suyo de ese tipo
   igual de bueno (probador, 2026-12-04: Colossoreps, con Fuerza 135, sacaba Arenazo, mágico).
5. **La fuerza manda (quintil):**
   - Q1 y Q2 no pasan del escalón IV;
   - el V, solo Q4 y Q5, en su forma final;
   - las legendarias, además, un ataque propio.
6. **Las iniciales** (propias, sin referencia): la curva media de las tres iniciales de Platino para
   los de otro tipo y los de estado; los de su tipo, por peldaños (2026-12-04): II o III a los 18,
   IV a los 28 y V a los 47 (la final). Con la curva, la de Agua y la de fuego no aprendían nada de
   su tipo del 18 al 41.
7. **Para que se jueguen bien** (probador, 2026-12-04):
   - evolucionar no hace perder ataques: la evolucionada aprende también los de daño de su tipo que
     la anterior aprendía después de evolucionar (Dragalis no aprendía nada pasado el 32);
   - al evolucionar a un tipo nuevo, uno de ese tipo entonces (Seaglide no tenía Agua hasta el 43);
   - sin más de 14 niveles seguidos sin uno de su tipo, hasta el 50, si queda uno nuevo que darle
     (Pitohui, del 26 al 51). Adelantar los que ya sabe se probó y se quitó: daba picos de fuerza;
   - nada flojo tarde: desde el 25, nada del escalón I, y desde el 35, nada del II;
   - cegar y la cólera, no antes del 12; las subidas, de su categoría (Saludo del terrero a las
     físicas, Plegaria a las mágicas); el clima, solo el de su tipo.

**Ejemplo real.** Lo que aprende Psyduck, la referencia de Ampert:

| Nivel | 1 | 9 | 18 | 22 | 40 | 48 |
| --- | --- | --- | --- | --- | --- | --- |
| Ataque | Normal 40 | Agua 40 | Psíquico 50 | Agua 60 | Psíquico 80 | Agua 110 |

Además aprende cinco de estado (a los niveles 5, 14, 31, 35 y 44). Golduck, la referencia de
Plasmon, aprende lo mismo hasta el 22, Psíquico 80 al 44 y Agua 110 al 56.

Aplicado a los nuestros:

- **Ampert:**

  | Nivel | 1 | 9 | 18 | 22 |
  | --- | --- | --- | --- | --- |
  | Ataque | Topetazo | Eléctrico I | Mental II (cobertura) | Eléctrico II |

- **Plasmon** evoluciona a 24, no a 33 como Golduck, así que los niveles se ajustan:

  | Nivel | hacia 34 | hacia 42 | hacia 48 |
  | --- | --- | --- | --- |
  | Ataque | Agua III | Eléctrico IV | Eléctrico V (es Q4) |

**Reglas que vigilará una prueba:**

- las primeras formas empiezan con ataques comunes (ya está; Cronti sigue con Chapoteo);
- como mucho 4 ataques a nivel 1;
- cada forma tiene un ataque de su tipo antes del nivel 12, o del nivel al que se captura;
- nada del escalón III antes del 18, del IV antes del 28 ni del V antes del 40, salvo las legendarias;
- entre 8 y 14 ataques por línea evolutiva;
- ni salvajes ni entrenadores con un ataque que todavía no les toca;
- y las del punto 7, con su prueba cada una.

**Con qué ataques salen** salvajes y entrenadores (`movimientosIniciales`, 2026-12-04): de lo
aprendido, los tres de daño que más valen (potencia, su tipo y su categoría; no más de dos del mismo
tipo) y el último de estado, con uno de su tipo siempre que lo sepa. Antes, los cuatro últimos:
Kurokin salía sin Tierra y Levarok sin Agua. Las salvajes eligen al azar, pero no uno de estado que
ya no hace nada (`tests/movimientos-iniciales.test.ts`, `tests/ia.test.ts`).

**Salida:**

- `herramientas/criaturas/ataques.py` propone la tabla y se repasa a mano.
- `juego.py` la escribe en el juego.
- El Excel lleva una hoja «Ataques» para que la revises.

## Fase 3: equilibrio

- `npm run equilibrio`, con los objetivos de la skill `rpg`:
  - una criatura del mismo nivel cae en 2 a 4 golpes;
  - aguantas de 5 a 8;
  - los jefes no te tumban en 2.
- Se ajustan los entrenadores si hace falta.
- Revisión del probador.

## Orden y coste

1. **Tú:** aprobar este plan y contestar las cuatro preguntas.
2. **Núcleo:** cólera y ceguera, con pruebas, mensajes, IA y curas. Coste medio. **Hecho
   (2026-12-02):**
   - `core/combate.ts`, con las reglas de Leyendas: cólera, estado `colera` con `PROB_ARREBATO` del
     20 %; ceguera, `volatil.ceguera` con efecto `cegar` y `FALLO_CEGADO` del 30 %.
   - Los mensajes del combate y la IA ya cuentan con ellas.
   - La Tila y el Colirio están en los datos, sin precio hasta que haya ataques que las provoquen.
   - Pruebas en `tests/colera-ceguera.test.ts`.
3. **La lista de unos 150 ataques**, con nombres propuestos que puedes cambiar en el Excel. Coste
   medio-alto. **Propuesta hecha (2026-12-02):** 151 ataques en `herramientas/criaturas/ataques.py`,
   que se comprueban solos (ids y nombres únicos, plantilla, los 23 de hoy dentro).
   - **Dónde revisarla:** en la hoja «Ataques» de `conceptos/criaturas/plan-criaturas.xlsx`.
   - **Qué hay:** 123 de daño y 28 de estado o clima; 23 ya existen, 50 llevan nombres de Leyendas
     y 2 son MT.
   - **Los nombres:** con toques canarios donde encajan (Silbo, Calima, Solajero, Mar de fondo,
     Alisio, Garabato, Naife, Jején, Leche de tabaiba…).
   - **Lo de los antiguos canarios** (Tabona, Magado, Tagoror) va tratado con respeto.
   - **Ataques de hoy:** la columna «Hoy» dice cómo están ahora y cambian a la plantilla.
   - **En los datos del juego (2026-12-04):** `src/data/ataques.ts`, generado por `ataques.py`. Los
     23 de hoy mandan sobre la lista con sus números.
   - **Las tres mecánicas nuevas, hechas en el núcleo (2026-12-04):** rebote, recarga y los cinco
     climas, con la IA, los mensajes, lo que se ve al caer (piedras, lluvia, granizo) y pruebas
     (`ARCHITECTURE.md`, «Rebote, recarga y climas»). El gimnasio de Roca ya tiene desprendimiento.
     **Efecto medido:** con la inicial de Tierra, el líder de Roca baja de 14 % a 1 % en el mejor
     caso sin entrenar (ya no aguanta las piedras y la Roca pega ×1,3); con las demás iniciales ya
     estaba en 0 % en ese modelo. Se mira en el paso 5.
   - **Al pasar los ataques al juego:** el menú se salta el turno de la que se recupera de una
     recarga (`debeRecargar`); hoy le preguntaría y su elección no contaría.
4. **El aprendizaje** de las 61 criaturas que ya están y de las iniciales. Coste alto. Las demás, al
   entrar cada una, con `juego.py`.
   - **Hecho antes (2026-12-04):** la pantalla para olvidar un ataque. Sin ella, ninguna podía
     aprender más de cuatro.
   - **Hecho (2026-12-04):** `herramientas/criaturas/aprendizaje.py` aplica el método de la fase 2 a
     cada línea, y `juego.py` lo escribe en el juego (`ARCHITECTURE.md`, «Qué aprende cada criatura»).
     - **Cuántos:** de 9 a 14 ataques distintos por línea.
     - **Las iniciales:** hasta el 13 como estaban. Después aprenden 8 ataques del 17 al 47: uno de
       cobertura, el II de su tipo al 18, una cura al 29, el IV al 41 y el V al 47 (solo la tercera
       forma).
     - **Ajustes al método:**
       - si el nivel aún no permite el escalón, baja de escalón en vez de retrasarse: así no se
         amontonan ataques al 18, al 28 y al 40;
       - como mucho dos ataques nuevos por nivel.
     - **Reglas:** en `tests/aprendizaje.test.ts`.
     - **El menú** ya se salta el turno de recarga.
     - **La Tila y el Colirio** ya se venden (200 y 150), porque las salvajes provocan cólera y
       ceguera.
5. **Equilibrio** con el simulador, y probador. Coste medio.
   - **Medido (2026-12-04),** con la inicial por delante:
     - **Más fácil:**
       - la líder de Agua: de 18 a 99 % con la de Agua, de 0 a 72 % con la de Tierra y de 75 a 100 %
         con la de Planta;
       - la de Aire: de 53 a 100 % con la de Roca y de 0 a 32 % con la de Fuego.
     - **Más difícil:** el 2 contra 2 de Agaete. Con la de Agua, de 89 a 71 %; con la de Planta, de 48
       a 25 %; con la de Fuego, de 11 a 5 %. Con la de Tierra, en cambio, sube de 3 a 77 %.
   - **A la primera** sigues perdiendo casi todos los combates de jefe: 25 de 30 por debajo del
     20 %, porque llegas con 2 a 4 niveles menos. Eso no es de los ataques: es la decisión D3, que el
     autor dejó para más adelante.
   - **No se tocan los entrenadores:** en conjunto el juego queda más fácil, y la dificultad es
     del autor (D3).

## Preguntas para el autor (contestadas: ver arriba)

1. **¿Cuántos ataques?** (a) Unos 150 (recomendado); (b) unos 110, más justo; (c) unos 200.
2. **¿Los nombres?** (a) Los propongo yo, en español y con toques canarios donde encajen, y tú los
   cambias en el Excel (recomendado); (b) los pones tú.
3. **¿Discos para enseñar ataques en las tiendas (MT, decisión D4)?** (a) Sí: unos 20 ataques que
   no se aprenden por nivel (recomendado); (b) no. **Hecho (2026-12-07):** 20 discos en el
   mostrador del centro comercial Meridiano (Santa Cruz); al comprar se elige de un uso (1000, 2000 o
   3000, según la fuerza) o para siempre por el triple (autor). Se enseñan desde la mochila
   (`src/data/tecnicas.ts`).
4. **¿Mecánicas nuevas** (daño de rebote, varios golpes, congelación)? (a) No, con lo que hay basta
   (recomendado); (b) sí, alguna; dime cuál.
