# Isla 5: La Gomera (propuesta de Claude; fases 1 y 2 hechas)

2026-12-09. Ya estaba decidido:
- el gimnasio, en Chipude, junto a La Fortaleza, con el líder a nivel 44-45 (era de **Mental**; su
  tipo y su mecánica se deciden más adelante, con los demás gimnasios: autor, 2026-12-11);
- las zonas y sus especies (`PLAN-CRIATURAS.md`): Hermigua y Agulo, Garajonay, Roque de Agando, Valle
  Gran Rey y la costa de Los Órganos;
- la historia de la isla (`HISTORIA.md`): en Garajonay os perdéis en la niebla y os encontráis
  silbando, con el silbo de verdad; tu segundo amigo duda, porque una rama le pide que se una a
  ella, y al final se queda con vosotros.

El recorrido concreto lo propone Claude (autor, 2026-12-09: «sigue creando mapa del juego; quiero
crear el máximo para que los amigos puedan ir probándolo»). La geografía es de memoria (confianza
media-alta) y está simplificada: paisajes y nombres de lugares reales, nada de obras.

## La idea

La Gomera es la isla redonda de los barrancos: un monte de laurisilva con niebla en el centro
(Garajonay) y valles hondos que bajan al mar como radios. Se habla silbando de un barranco a otro.
Es más pequeña y más verde que Tenerife, y se recorre en una vuelta, de este a oeste.

**Tamaño (autor, 2026-12-11): algo más pequeña que Lanzarote y Fuerteventura.** Medido en casillas
pisables: Lanzarote unas 3.900 (7 zonas, 10 entrenadores) y Fuerteventura 5.300 (9 zonas, 15). La
fase 1 ya tiene 1.430 en 3 zonas, con 9 entrenadores; Agando y Chipude suman unas 760 pisables y 5 más. Objetivo: **unas 3.200 casillas en 5 zonas y
unos 14 entrenadores**, con el 40 % obligatorios. Por eso Agando va dentro de la zona de Chipude, y
Los Órganos es una salida corta en barca desde Valle Gran Rey, no una zona entera.

## El recorrido (aprobado por el autor, 2026-12-11)

El barco de Los Cristianos llega a **San Sebastián**, al este, como el de verdad.

1. **San Sebastián:** el puerto, la torre del Conde entre palmeras, casas bajas de colores, refugio y
   tienda. Sin hierba.
2. **Hermigua y Agulo:** la carretera del norte. Un valle hondo de plataneras y bancales, con el
   roque partido y el mar al fondo; Agulo, el pueblo de casas apiñadas sobre el acantilado.
3. **Garajonay:** el monte de laurisilva con niebla cerrada. **La escena del silbo:** la niebla os
   separa a ti y a tu segundo amigo; os buscáis siguiendo silbidos (cada uno dice hacia dónde ir)
   hasta encontraros en el alto. Allí te cuenta que unos soldados le piden que se una a su rama;
   duda, y al final se queda con vosotros.
4. **Agando y Chipude** (una sola zona, unas 1.000 casillas): la subida pasa junto a los roques de
   lava de Agando, con el mirador, lo más duro antes del gimnasio; arriba, el pueblo bajo la mesa de
   La Fortaleza, con el **gimnasio** (de qué tipo, se decide con los demás; autor, 2026-12-11).
   Refugio y tienda en Chipude.
5. **Valle Gran Rey** (unas 800 casillas): el valle de palmeras y bancales que baja a la playa del
   oeste. Refugio y tienda. Desde la playa, la barca de excursiones da una vuelta corta frente a
   **Los Órganos**, los acantilados de columnas de basalto, con salvajes de mar.
6. **El barco a La Palma** sale de Valle Gran Rey (en la realidad, de San Sebastián; así no hay que
   volver).

**Fuera del recorrido:** Vallehermoso y el Roque Cano, Alajeró y la Playa de Santiago.

## El gimnasio

**Hecho el 2026-12-14 con la opción A, el silbo** (la recomendada; el autor no podía elegir y pidió
avanzar, así que se le avisó de la excepción). Tipo Mental. Un tagoror de piedra seca en tres tramos,
cada uno cerrado con un portillo; su silbador silba 3, 5 y 7 notas, cada vez más deprisa
(`src/data/gimnasio-chipude.ts`, `src/core/silbo.ts`, `src/sistemas/silbo/`). La líder lleva Mentug,
Petrowstal, Extravious y Glacient (45 a 47): de Mental solo hay cuatro criaturas a estos niveles. Si
el autor prefiere otra mecánica, estas eran las opciones:

Tiene que ser distinto de los cuatro que hay: palanca y compuertas (Roca), corrientes y aspas
(Aire), laberinto a oscuras (Eléctrico) y regatas por rumbo (Agua). Opciones:

- **A · El silbo (recomendado):** cada aprendiz silba una secuencia de direcciones, que se oye y se
  ve un momento; la repites con las flechas y se abre el paso hacia él. Cada tramo, más larga; si
  fallas, se repite. Garajonay la enseña sin riesgo (los silbidos de la niebla) y el gimnasio la
  examina.
- **B · Las ilusiones:** parte del suelo de cada sala es falso y te devuelve al principio. Una lente
  (tecla) enseña unos segundos cuál es de verdad, y tarda en recargarse.
- **C · Las salas que se repiten:** pasillos que te devuelven al principio si no coges las salidas
  en el orden que dicen unos grabados de la entrada, que hay que recordar.

Efecto de campo propuesto: tus criaturas empiezan con la mente nublada (bajan su precisión).

## Niveles (propuesta)

| | Tenerife | La Gomera |
| --- | --- | --- |
| Salvajes | 26 a 40 | 38 a 45 |
| Entrenadores | 28 a 40 | 40 a 46 |
| Líder | 36 a 38 | 44 a 46 |

Hasta que lleguen las criaturas de la isla (`PLAN-CRIATURAS.md`), salen las que ya tienen modelo,
como se hizo en Tenerife.

## Lo nuevo que hace falta

1. **Barrancos hondos** que bajan al mar, con bancales: las alturas por casilla ya lo permiten.
2. **La niebla cerrada** de Garajonay (el clima `niebla` ya existe) y los silbidos que orientan.
3. **La torre del Conde**, los roques de Agando y la mesa de La Fortaleza: piezas del kit o edificios
   de Meshy, si el autor los genera.
4. **La barca de excursiones** a Los Órganos y el barco a La Palma.
5. **Fondos de combate:** mientras no haya propios, los de Tenerife y Gran Canaria que más se
   parecen.

## Por fases, publicando cada una

| Fase | Qué | Coste |
| --- | --- | --- |
| 1 | El barco desde Los Cristianos, San Sebastián, Hermigua y Agulo, y Garajonay con la escena del silbo | alto |
| 2 | Agando y Chipude, con el gimnasio | alto |
| 3 | Valle Gran Rey, la vuelta en barca a Los Órganos y el barco a La Palma | medio |
| 4 | Pulido y revisión del probador | medio |

## Estado

Propuesta del 2026-12-09; el recorrido, aprobado por el autor el 2026-12-11.

**Fase 1, hecha (2026-12-09):** `herramientas/isla5.py` → `src/data/isla5.ts`, con sus datos
(`*-isla5.ts`) y `tests/isla5.test.ts`.
- El barco de Los Cristianos zarpa tras ver la puerta del Sello (`isla4-completada`) y deja en el
  muelle de San Sebastián; el de San Sebastián vuelve a Tenerife.
- San Sebastián: la torre del Conde es una escultura del kit con su letrero, hasta que haya modelo.
- Hermigua y Agulo: plataneras con hierba alta entre filas, bancales y los roques de San Pedro. El
  silbador de Agulo guarda la subida al monte.
- Garajonay: laberinto de laurisilva con niebla y hierba obligatoria; un silbador en cada cruce
  dice hacia dónde seguir (la mecánica A del gimnasio, sin riesgo). Los ramales sin salida acaban en
  objetos. En el Alto, tu segundo amigo: escena del silbo y de la duda (`silbo-garajonay`).
- Salvajes del 38 al 41 y entrenadores del 39 al 42, con criaturas que ya existen.

**Fase 2, hecha (2026-12-11):** Agando y Chipude, una zona de 40 × 30 al sur de Garajonay.
- La niebla cierra la bajada (`X` con `cierre: silbo-garajonay`) hasta la escena del silbo; tu amigo
  dice entonces que se ha abierto hacia el sur.
- Bajada: un malpaís con cinco roques (`I`) y el mirador, que no se puede esquivar; el pastor de la
  entrada y la escaladora de la vereda estrecha son obligatorios (prueba en `tests/isla5.test.ts`).
- Chipude: bancales de trigo con hierba, la mesa de La Fortaleza al oeste (altura 8, sin entrar) y el
  pueblo con refugio, tienda, tres casas y el **gimnasio**, de momento solo la sala con una cuidadora
  que dice que la líder está de viaje. Sin emblema en la azotea hasta elegir el tipo.
- Salvajes del 41 al 44 y entrenadores del 42 al 43. Ambiente de viento y pocos pájaros. Fondo de
  combate: las cumbres de Gran Canaria, hasta que haya uno propio.
- La salida al oeste (Valle Gran Rey, fase 3) queda cerrada; el objetivo dice que el gimnasio está
  cerrado hasta que vuelva su líder.
- **Arreglos tras el probador (2026-12-11):** una vecina en el Alto de Garajonay que cura y guarda el
  punto de vuelta (antes eran 95 pasos sin refugio desde Agulo); un letrero en los Roques y un objetivo
  que guían hasta el mirador; la escaladora, a la vista en la entrada del pueblo; La Fortaleza cierra
  la franja que quedaba detrás; árbol y roque fuera del camino; textos que cuadran con la escena; sala
  del gimnasio vacía y personas propias para los oficios nuevos.
- **Queda:** el presupuesto de render (hasta 0,9 millones de triángulos en los Roques y en Garajonay,
  por encima de los 750 000), La Fortaleza aún no se lee como mesa, el suelo a cuadros de la sala y la
  sospecha (confianza baja) de que salen salvajes más a menudo que el 10 % configurado.

**Fase 3, hecha (2026-12-13):** Valle Gran Rey, una zona de 40 × 28 al sur de Chipude.
- La carretera de Chipude baja por un derrumbe (`X`, `cierre: gimnasio5-vencido`): sigue cerrada hasta
  que el gimnasio tenga campeón (condición nueva; aún no se cumple, el autor elige su mecánica). Para
  probarlo: Viajar a otra isla → La Gomera, o poner la condición a mano.
- Desfiladero (el guarda, obligatorio) → La Calera (refugio, tienda, casa, ermita) → palmeral de
  Borbalán (hierba alta, 43 a 45) → playa al norte (letrero de Los Órganos, sin excursión) y puerto de
  Vueltas al sur, solo por un paso donde espera un pescador obligatorio. 4 entrenadores (43 y 44), 2 de
  ellos obligatorios: 8 de 18 en la isla.
- El marinero del puerto: la primera vez ofrece La Palma y, al subir, se cumple `isla5-completada`; luego,
  el barco a cualquier isla abierta. De vuelta de La Palma se llega a este muelle.
- Los Órganos: solo un letrero en la playa (decisión de Claude: la excursión en barca no aporta jugabilidad
  y costaba otra zona).

