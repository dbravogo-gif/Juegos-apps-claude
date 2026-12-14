# Isla 6: La Palma (plan y estado)

2026-12-13. Pedida por el autor («La Palma estaría bien que la hicieras para que luego solo quedara
definir cómo haremos El Hierro y el Teide»). Parte de lo ya decidido: `PLAN-CRIATURAS.md` (zonas, niveles
y especies), `HISTORIA.md` (sección 6) y `DISENO.md` (gimnasio de Planta; tamaño como Lanzarote y
Fuerteventura). Lo antiguo de `LA-PALMA.md` es la isla 1 que fue y solo vale de inspiración.

⚠️ Excepción R1 (anunciada): es una tarea grande y el autor pidió construirla sin plan previo, así que
este documento es el plan y se construye por fases. Lo que es suyo según su regla del 2026-11-22
(la **mecánica del gimnasio**) no se construía hasta que eligiera; el 2026-12-14 se hizo con la recomendada (fase 4).

## El recorrido (propuesta de Claude; geografía de memoria, confianza media, simplificada)

El barco de Valle Gran Rey (La Gomera) llega a **Santa Cruz de La Palma**, al este. De ahí, hacia el oeste
por el norte, y vuelta por el sur hasta la Caldera.

| # | Zona | Niveles | Qué es |
| --- | --- | --- | --- |
| 1 | Santa Cruz de La Palma | sin hierba | El puerto, la calle Real con balcones de madera, refugio, tienda y casas. Sin salvajes |
| 2 | Los Tilos | 40-43 | Laurisilva con niebla ligera, el barranco y la cascada de Los Tilos. Hierba obligatoria |
| 3 | Garafía | 43-46 | El norte de pinares y laderas, con su pueblo (refugio y tienda), el mirador y las palmeras de Tijarafe |
| 4 | Los Llanos y Tazacorte | 42-45 | El valle del oeste: plataneras, tuneras y el puerto de Tazacorte. Cruce de caminos |
| 5 | Fuencaliente | 45-48 | El sur volcánico, **opcional**: conos, viñas bajas en picón, las salinas y el faro |
| 6 | La Caldera de Taburiente | 42-45 | La caldera, el río y el **gimnasio de Planta** (líder 50-51) |
| 7 | Roque de los Muchachos | 44-47 | La cumbre, cerrada hasta vencer al líder: el observatorio y la escena del señor |

Fuencaliente es la zona opcional más dura (la de más nivel antes del gimnasio): su ruta no es obligatoria.

## La historia (`HISTORIA.md`)

Ganas la penúltima medalla. En el Roque de los Muchachos, entre las nubes, **el señor** (el antiguo elegido
de tu pueblo) se presenta: te cuenta la leyenda del Sello («No sé si será verdad…»), confirma que eres el
elegido, te enseña El Hierro desde la cumbre y te lleva en su barca. El Hierro aún no existe en el juego:
la escena queda hecha y el viaje espera a que exista la isla 7.

## El gimnasio (lo elige el autor)

Tipo **Planta**, en la Caldera; líder a nivel 50-51; efecto de campo y mecánica por decidir. Tiene que
ser distinto de los de Roca, Aire, Eléctrico, Lucha y Agua. Opciones propuestas:

- **A · Los brotes (recomendada):** la sala tiene un cauce y cortes de suelo. Plantas semillas en los
  trozos de tierra negra y a los tres pasos crecen en puente o en muro; decides dónde, y alguno se cierra
  detrás de ti. Cada aprendiz está al final de un tramo distinto.
- **B · El reloj de sol:** el suelo florece o se marchita con la luz. Una tecla adelanta el sol; algunos
  caminos solo se abren de día y otros de noche, y los aprendices vigilan uno de cada.
- **C · El invernadero:** cada sala tiene plantas que giran hacia una luz que mueves con las flechas;
  las que quedan a la sombra te cierran el paso y las iluminadas se abren.

## Niveles

| | Tenerife | La Gomera | La Palma |
| --- | --- | --- | --- |
| Salvajes | 26 a 40 | 38 a 45 | 42 a 48 |
| Entrenadores | 28 a 40 | 40 a 46 | 43 a 49 |
| Líder | 36 a 38 | 44 a 46 | 50 a 51 |

Hasta que lleguen las criaturas de la isla (`PLAN-CRIATURAS.md`), salen las que ya tienen modelo.

## Qué es de la fase 3 de La Gomera

El barco a La Palma sale de **Valle Gran Rey** (`ISLA-5.md`): se hace antes, porque es el puente. Su acceso
sigue cerrado hasta el gimnasio de Chipude (lo dijo el autor: el camino «se ha derrumbado»).

## Fases

| Fase | Qué | Coste |
| --- | --- | --- |
| 0 | Valle Gran Rey (Gomera, fase 3) y el barco a La Palma | medio |
| 1 | Santa Cruz de La Palma, Los Tilos y Garafía | alto |
| 2 | Los Llanos y Tazacorte, Fuencaliente y la Caldera (gimnasio, solo la sala) | alto |
| 3 | El Roque de los Muchachos y la escena del señor | medio |
| 4 | Pulido y revisión del probador; el gimnasio, cuando el autor elija | medio |

## Estado

Fase 0 (Valle Gran Rey y el barco), hecha (2026-12-13).

**Fase 1, hecha (2026-12-13):** `herramientas/isla6.py` → `src/data/isla6.ts`, con sus datos (`*-isla6.ts`) y
`tests/isla6.test.ts`. El mapa tiene 3 de las 7 zonas, en fila de este a oeste: Santa Cruz de La Palma (34 × 30,
llegada en barco, calle Real con balcones, sin hierba), Los Tilos (36 × 30, laurisilva con niebla y hierba
obligatoria) y Garafía (40 × 30, pinar y pueblo). La silueta ya deja sitio para las que faltan.
- Entrenadores: 10 (Santa Cruz 2, Los Tilos 5, Garafía 3), del 43 al 47; 4 obligatorios (el estibador de la cuesta,
  el excursionista y el guarda de Los Tilos, y el pastor de la garganta de Garafía): 40 %.
- Salvajes del 42 al 46 (Los Tilos 42 a 44, Garafía 44 a 46; más bajos que lo previsto en el plan, para enlazar con
  Valle Gran Rey, 43 a 45). Pesca del 42 al 46.
- Las criaturas son las que ya tienen modelo; las de la isla (`PLAN-CRIATURAS.md`) llegan cuando estén.

**Fase 2, hecha (2026-12-13):** 6 de las 7 zonas. Garafía abre al sur un paso entre peñas con un guarda
(obligatorio) que baja a Los Llanos y Tazacorte (40 × 30: puerto con barco de vuelta, playa, plataneras,
tuneras, refugio, tienda, iglesia y cuatro casas; aspecto de ciudad). De allí, al este, la Caldera de Taburiente
(36 × 30: garganta con guarda, refugio, tienda, el río que solo se vadea por un sitio y la sala del gimnasio
vacía con su cuidadora; pinar) y, al sur, Fuencaliente (40 × 28: pueblo, paso con un geólogo, salinas blancas,
viñas en hoyos, malpaís del Teneguía, conos y faro).
- Entrenadores: 27 en la isla (17 nuevos, del 45 al 49); 11 obligatorios (41 %): los de la fase 1, el guarda del
  pinar, el platanero de la calle mayor (a la Caldera), la senderista del camino de Fuencaliente, el guarda y la
  senderista de la Caldera (el vado) y el bodeguero y el geólogo de Fuencaliente.
- Salvajes: Los Llanos 43 a 45, la Caldera 44 a 46 (con bichos del bosque) y Fuencaliente 46 a 48 (fuego y roca).
- El objetivo acaba en el gimnasio de la Caldera, cerrado hasta que el autor elija su mecánica
  (`gimnasio6-vencido`, que aún no se cumple). Fondos prestados: Los Llanos `lg-valle`, la Caldera `gc-pinar`,
  Fuencaliente `tf-canadas`.

**Fase 3, hecha (2026-12-13):** las 7 zonas. El Roque de los Muchachos (34 × 30) se sube desde el este de la
Caldera por un paso cerrado (X) hasta `gimnasio6-vencido`: corredor entre peñas con un astrónomo (obligatorio),
meseta con codesos y hierba alta (salvajes 45 a 48), tres cúpulas del observatorio (letra `@`, edificio sin
puerta, `observatorio()` en `canario.ts`) y, sobre el mar de nubes, el mirador, al que se entra pasando a una
montañera (obligatoria).
- **La escena del señor** (`guion-isla6.ts`, `viejo-roque`): es el pescador de Arrecife, con tu uniforme. Te cuenta
  la leyenda del Sello, te dice que eres el elegido, te enseña El Hierro y promete llevarte en su barca. Cumple
  `senor-roque`. Es PROVISIONAL: no dice su nombre, ni de quién desciende tu compañera, ni cómo se encienden los
  círculos de las leyendas, ni cómo cruza la barca (`HISTORIA-DUDAS.md`, puntos 1, 8, 9 y 10).
- `isla6-completada` no se cumple hasta que exista El Hierro: entonces la barca llevará a la isla 7.
- Entrenadores: 31 en la isla, 13 obligatorios (42 %). La prueba de obligatorios abre ahora las X de cada isla,
  porque una X también es una entrada de su zona.

**Fase 4, el gimnasio, hecho (2026-12-14) con la opción A, los brotes** (⚠️ excepción a la regla del
2026-11-22: el autor no podía elegir y pidió avanzar; se cambia si prefiere otra). Sala de 19 × 23
(`gimnasio-caldera.ts`) cruzada por tres ríos. Cada río tiene dos montones de tierra negra (X): uno lleva al
aprendiz de su tramo y el otro a un rincón con un premio. Un jardinero en cada tramo te da **una semilla**
(condición `semilla`; solo se lleva una). La plantas mirando a la tierra negra y, **a los tres pasos**, crece un
puente de raíces (`brote:<id>`; núcleo en `core/brotes.ts`). Así eliges qué orilla abrir primero, y para el
rincón hay que volver a por otra semilla. Setos (`=`) y pinos (`#`) separan los tramos.
- Aprendices obligatorios a 47-49 y líder de Planta a 49/50/50/51 (Floralmia, Euphoraz, Dragalis y Lizatox),
  con 3200 de premio y la medalla 6. Vencerlo cumple `gimnasio6-vencido`, que abre el Roque.
- Comprobado en el navegador: se recibe la semilla, se planta, a los tres pasos crece el puente, se cruza y
  el aprendiz te ve. Sin errores de consola.

Pendiente: la revisión del probador.
