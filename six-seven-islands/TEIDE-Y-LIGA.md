# El Teide y la Liga: plan (2026-12-14)

Pedido por el autor el 2026-12-14. No podía aprobar el plan, así que se construye por fases pequeñas y publicadas
(⚠️ excepción R1). Lo de historia está marcado como **propuesta**: el autor la cierra con ChatGPT
(`HISTORIA-DUDAS.md`) y se cambia en un solo archivo de guion.

## El recorrido

1. **Las Cañadas** (ya hecho): la puerta del Sello al pie del cono.
2. **La puerta del Sello se abre** con las pintaderas. Ahí se descubre Chano y lucháis dos contra dos,
   tú con tu segundo amigo contra Chano y su comandante.
3. **El corazón del Teide:** una cueva grande, de varias salas que suben por dentro del volcán hacia la
   cumbre. Está hecha de salas encadenadas, cada una con su paisaje:
   - **El vestíbulo del Sello:** pintaderas grabadas en la roca y la primera boca del Sello, sin riesgo.
   - **Las galerías de lava:** ríos de lava, las bocas del Sello por parejas y los soldados de Chano.
   - **El lago de la Guardiana:** un lago subterráneo con un objeto y criaturas de agua y de hielo.
   - **La Cueva del Hielo,** un ramal: la sala de Hieltitan, cerrada hasta ganar la Liga.
   - **La cámara de Magecora,** al fondo: la leyenda encerrada, que retumba; se abre tras la Liga.
   - **La estación vieja:** el túnel de servicio del teleférico, con refugio y tienda antes del pico.
4. **El teleférico:** de la estación vieja a La Rambleta, con un fundido como la guagua.
5. **La cumbre:** el cráter con sus fumarolas, el mar de nubes alrededor, la estación de arriba y la
   **torre de la Liga** (modelo de Meshy).
6. **La Liga, por dentro:** se entra a un vestíbulo con enfermera y tienda. Después, un piso por
   guardián, cada uno con su sala, y la escalera al siguiente solo se abre al vencerle. Arriba, el
   campeón.

## La mecánica nueva: las bocas del Sello

Son anillos de luz con el dibujo de una pintadera, por parejas del mismo color. Al pisar una, apareces
en su pareja. Ningún gimnasio tiene algo parecido (regla del 2026-11-22). Se enseñan sin riesgo en el
vestíbulo, con una sola pareja y el camino a la vista. En las galerías se combinan con la lava, que
corta el paso, y con soldados que vigilan la salida de una boca.

## La historia (propuesta)

- **Qué quiere Chano** (duda 7): despertar a Magecora, la leyenda infernal encerrada, y atarla a él con
  el Sello. Con ella, su pueblo mandaría sobre los otros cinco, como antes del pacto.
- **En la puerta:** «Gracias por juntarlas todas». Pierde y se mete en el Teide antes de que se cierre.
- **En la cueva:** sus soldados te cierran el paso. En la cámara de Magecora el Sello no se completa: le
  faltan las leyendas. Chano, furioso, rompe el suelo y huye por el teleférico.
- **En la cumbre:** el operario del teleférico vio subir a Chano. La Liga lo ha retenido en la torre: los
  guardianes no dejan pasar a nadie que no les gane.
- **La Liga:** siete guardianes de dos tipos, uno por piso, y el campeón arriba (autor, 2026-12-14: «mínimo 7
  peleas y que cada entrenador tenga 2 tipos»; la dificultad ya no cuenta). El campeón es **tu rival**, el
  amigo, que llegó antes; ganarle cierra la historia de los dos (como el rival de la primera generación
  de Pokémon: la idea, no la obra). Alternativa: un campeón nuevo, y el rival, antes del primer piso.
- **Tras la Liga:** el pacto se renueva en lo alto de la torre, y despiertan las leyendas que faltan: la
  de la sima de los glifos (Quetzaón), Hieltitan en la Cueva del Hielo y Magecora en su cámara. Chano, ya sin
  poder, se queda en la cumbre, arrepentido.

**Mientras no exista El Hierro,** la puerta se abre con la pintadera de La Palma (`gimnasio6-vencido`)
y la escena del señor (`isla6-completada`). Al hacer El Hierro se cambia por su condición.

## Los siete guardianes y el campeón (hecho, 2026-12-14)

Cada guardián lleva seis criaturas finales, todas de uno de sus dos tipos (`tests/liga.test.ts`).

| Piso | Guardián | Tipos | Sala | Niveles |
| --- | --- | --- | --- | --- |
| 1 | La guardiana del volcán | Infernal y Roca | ríos de lava y basalto | 57-58 |
| 2 | El guardián de la tormenta | Agua y Eléctrico | pozas de mar, columnas con rayos | 58-59 |
| 3 | La guardiana de la laurisilva | Planta y Veneno | bosque de laureles con helechos | 58-59 |
| 4 | El guardián del mar de nubes | Aire y Hielo | nubes por el suelo | 59-60 |
| 5 | La guardiana de los antiguos | Espectral y Tierra | piedras grabadas | 60 |
| 6 | El guardián del terrero | Acero y Lucha | círculo de lucha canaria, muros de hierro | 60-61 |
| 7 | El guardián de las estrellas | Mental y Oscuridad | a oscuras, suelo estrellado | 61-62 |
| Cima | El campeón, tu amigo | Variado (su inicial y el Koloi del muelle) | dorada, alfombra roja | 62-64 |

Cueva: salvajes 53-56 y soldados 55-57. Legendarias tras la Liga, a nivel 65 (Magecora, 70). Los niveles
dejan sitio a El Hierro (52-56), que va entre La Palma y el Teide.

## El drama antes de cada revelación (hecho salvo Soulbiter, 2026-12-14)

Autor: «la liga, la cueva y los lugares de los legendarios deben ser especiales, épicos, y mejor si conseguimos
dar algo de drama o incertidumbre al momento antes de ver lo que hay». Herramienta común: las escenas
(`core/drama.ts`, datos en `data/escenas.ts`, se pintan en el subsistema «drama»): luz que baja o sube,
focos, temblor, cámara hacia alguien, figura que surge, crece o baja del cielo, y rótulo grande. Cada
legendaria, distinta (autor). La Liga: pisos a media luz y la cima con el campeón sorpresa (hecho).

- **Quetzaón, los jeroglíficos** (autor, 2026-12-14: «que sean los jeroglíficos, pega más»; hecho). Cinco
  estelas con un glifo cada una (sol, montaña, serpiente, viento, luna; `data/glifos.ts`) y una inscripción
  que cuenta el orden con acertijos: «el ojo de fuego», «la que nunca se mueve», «la que no tiene patas», «el
  que nadie ve», «el ojo de plata». Cada estela dice lo que tiene tallado, no su nombre: hay que descifrarlo.
  Bien tocado, el glifo se enciende en oro y echa un haz al cielo; fuera de orden, se apagan todos
  (`core/glifos.ts`). Antes de la Liga, la piedra está fría. Con los cinco, arden a la vez, se oscurece, sopla
  el viento y Quetzaón baja. **Dónde** (autor, 2026-12-15: «debe estar en otro lado, a lo mejor en la zona de
  cueva previa al teleférico»): en la **sima de los glifos** (`teide-glifos`), una sala nueva por la puerta del
  fondo de la estación vieja, abierta al cielo, con un chorro de luz en medio del corro de estelas por el que
  baja. El cráter de la cumbre se queda con su lago de lava y las fumarolas.
- **Hieltitan, el permafrost** (autor, 2026-12-14: «llevar un pokemon tipo fuego y usarlo para quemar un
  permafrost»; hecho). Al fondo de la Cueva del Hielo, una pared de hielo azul con una sombra dentro tapa una
  gruta. La historia: los neveros sacaban hielo de esa cueva para la isla, y contaban que esa pared no la abría
  ningún pico, solo el fuego de una criatura; la guardiana de la cima te lo recuerda al ganar la Liga. Con una
  criatura Infernal con fuerzas en el equipo, se le pide (la pregunta empieza en «No»): llamarada, el hielo cruje,
  se calienta y se deshace en vapor, y Hieltitan se despereza en la gruta.
- **Soulbiter, el apagón en un cementerio** (pendiente): las luces se apagan, ambiente de miedo por algún suceso,
  tras El Hierro y antes de la Liga, con alguien que avisa de que algo ha despertado y dónde.

## Meshy (hasta 1000 créditos; saldo al empezar: 3240)

Gastados, según `conceptos/criaturas/meshy-tareas.json`: **564** (2026-12-15). Imágenes con nano-banana-pro
(9 créditos) y 3D con textura (30), aligerados con `herramientas/aligerar-glb.py` y, los que se repiten
mucho, simplificados con `herramientas/simplificar-glb.mjs`.

| Qué | Piezas | Dónde |
| --- | --- | --- |
| Teleférico | estación y cabina | cumbre y Las Cañadas |
| Torre de la Liga | entrada y un piso por guardián (8) | cumbre; corona de oro por código |
| Lava | textura que corre (`arte/lava.ts`), charco y cascada | salas con `L`, cámara de Magecora, piso del volcán, cráter |
| Hielo | permafrost (9 000 triángulos) y cristales (3 500) | Cueva del Hielo |

**La torre** (autor, 2026-12-15: «debe ser enorme… casi salirse de la visión»; «algunos que estén por encima
sobresalen de los inferiores»): los pisos se apilan sobre el eje de su cuerpo (sin el porche de la entrada) y
ninguno es más ancho que la cima del de abajo (`radiosTorre`, `tests/torre.test.ts`): se afila como una aguja de
unas 20 casillas de alto. Las medidas, con `herramientas/medir-glb.py`.

## Fases

1. **Gimnasios de Chipude (el silbo) y de la Caldera (los brotes)**, con las mecánicas recomendadas
   (⚠️ excepción a la regla de elegir: el autor no podía).
2. **La puerta del Sello y el corazón del Teide**, con las bocas del Sello y las salas de las leyendas.
3. **El teleférico, la cumbre y la torre**, con los modelos de Meshy.
4. **La Liga por dentro**, con los siete guardianes, el campeón y las leyendas tras ganarla. Hecho.
5. **La revisión completa** (`REVISION-2026-12.md`): código, rendimiento, casillas y herramientas
   gratis de IA.

En el modo desarrollador, **«Abrirlo todo»** da todas las pintaderas y condiciones para probar el Teide
y la Liga sin jugar antes las islas.

## Hecho

**Fase 2, la puerta del Sello y el corazón del Teide (2026-12-14).**

- **La puerta:** en Las Cañadas, tras la escena del señor en La Palma (`senor-roque`), Chano y su
  comandante vigilan la boca de la puerta; tu segundo amigo, a tu lado. 2 contra 2 (Chano 57-59); al
  ganarle, `sello-abierto` y la puerta deja pasar (antes, su aviso).
- **Seis salas** (`src/data/cueva-teide.ts`), unidas por túneles (`enlaces`: cada escalera lleva a otra
  sala y casilla): vestíbulo (una boca roja que cruza la lava, sin riesgo), galerías de lava (seis
  parejas; la blanca, apagada hasta vencer a su soldado), lago de la Guardiana (una boca a la isla del
  lago), Cueva del Hielo (Hieltitan, nivel 65, tras la Liga), cámara de Magecora (Chano huye por la
  costra y la abre) y estación vieja (enfermera, tienda y el operario, aún sin cabina).
- **Las bocas** (`DefBoca`, `bocaEn` en `core/mundo.ts`): por parejas, con `con` para las apagadas; las
  tiene en cuenta `alcanzables`, y `construirMundo` exige parejas de dos sobre suelo.
- **Las legendarias en el mapa:** un personaje con `leyenda` se ve con su modelo de Meshy y, al hablarle
  y aceptar, se combate como salvaje; capturada, se va; si no, sigue esperando.
- **Soldados de la rama:** cinco obligatorios (54-57) y uno opcional. Los de la rama ya solo
  evolucionan a formas que siguen siendo débiles a tu inicial (`formaDeRama`): Sierpajable
  (Agua/Tierra) no recibía daño Eléctrico.
- **Pruebas:** `tests/teide.test.ts` (bocas, túneles con vuelta, subida con y sin cada condición, cada
  soldado obligatorio corta su sala, niveles y legendaria).

**Pendiente de esta fase:** Magecora en la cámara (le faltan datos y modelo), Soulbiter y Abisnoon (sin
sitio aún), y «Abrirlo todo» en el modo desarrollador.

