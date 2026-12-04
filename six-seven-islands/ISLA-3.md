# Isla 3: Gran Canaria (en construcción)

2026-11-13; se empezó el 2026-11-22, cuando el autor pidió seguir («ya te diré correcciones»).
Lo que no había decidido se construye como está recomendado aquí, y él lo corrige al probarlo. La geografía es de memoria (confianza media-alta) y está simplificada: se toman
paisajes y nombres de lugares reales, no obras.

## La idea

Gran Canaria es el «continente en miniatura»: ciudad, barrancos, cumbres, pinares y playas en
poco espacio. La isla contrasta con las dos primeras, que eran secas y llanas: aquí se sube a las
cumbres y se baja por los barrancos.

## El recorrido

El barco de Morro Jable llega a Las Palmas, al noreste, como el de verdad. Se cruza por el este y
el centro hasta la costa oeste, y desde Agaete sale el barco a Tenerife. Son 8 zonas en el
camino y 2 opcionales: 10, frente a las 9 de Fuerteventura.

1. **Las Palmas** (llegada): la ciudad grande. El puerto, el barrio antiguo con su catedral, el
   refugio, la tienda y la playa de la ciudad. Es la primera ciudad de verdad del juego.
2. **La Isleta:** el barrio de pescadores junto al puerto, con faro y volcanes viejos. Tiene
   entrenadores y la primera hierba.
3. **Bandama** (opcional): la caldera, un cráter enorme y redondo con una finca en el fondo.
4. **Guayadeque:** un barranco profundo con casas cueva excavadas en la pared, donde se vive y se
   come dentro de la roca. Tiene un interior cueva.
5. **Las cumbres:** la subida al centro de la isla, con almendros y caminos de piedra.
6. **Roque Nublo:** el monolito de roca en lo más alto, entre nubes que pasan por debajo. Es buen
   sitio para un trozo de la historia: desde aquí, los días claros, se ve el Teide y algo más
   allá, al oeste.
7. **Tejeda y Artenara:** pueblos de cumbre, también con casas cueva, y un mirador.
8. **Tamadaba:** el pinar del oeste, con niebla y mucha hierba alta. Es la zona más larga y la que
   tiene las salvajes más fuertes del camino.
9. **Agaete** (el puerto del oeste): el pueblo blanco, el muelle, el gimnasio y el barco a
   Tenerife. Al lado, el roque con forma de dedo que sale del mar.
10. **Maspalomas** (opcional, en el sur): la playa, el faro y la charca del oasis. Las dunas,
    pequeñas, para no repetir las de Fuerteventura.

## Los gimnasios: dos en esta isla (autor, 2026-11-15)

**Decidido:** Eléctrico en Las Palmas, la ciudad, y Lucha en Agaete, el terrero. Cada uno da
**media pintadera**: la de Gran Canaria es una sola, partida a la mitad. Así la de Tierra tiene uno
fácil y la de Roca, uno difícil, y queda compensado.

**Cómo son (decidido por el autor, 2026-11-15, segunda tanda):**
- **Están separados.** En el de Eléctrico, al vencer a sus entrenadores te dicen que el líder no
  está.
- **El de Lucha es un terrero de lucha canaria.** Los contrincantes llegan de uno en uno, tres en
  total. Cada uno te saluda y te pregunta si quieres combatir ya o prefieres un momento para curar
  a tus criaturas.
- **Al vencer a los tres, llegan los dos líderes,** Eléctrico y Lucha, con una entrada épica, y
  luchas 2 contra 2 contra ellos.
- **Se puede ir a Tenerife sin estas medallas,** para esperar a que tus colegas lleguen y luchar
  juntos. Si luchas con un colega, los dos ganáis las dos mitades.
- **Efectos de campo:** el de Eléctrico pone un campo eléctrico (sus ataques eléctricos pegan más)
  y el de Lucha, si pierdes la agarrada (C), te deja las criaturas confusas: te ha tumbado.

**Lo especial (decidido por el autor, 2026-11-15):** para pasarte el gimnasio, un combate 2 contra 2
**difícil** contra los dos líderes juntos. Eliges compañero: uno de tus amigos del juego, que no sea
el rival, o un colega en línea, cuando exista. Es difícil a propósito: con el amigo del juego, o
vas con más nivel o te cuesta; con un colega de verdad, que juega mejor, sale. El terrero de Lucha es
un terrero de lucha canaria. Con la agarrada (abajo, C), hecha el 2026-12-04.

Las opciones que se propusieron:
- **A, recomendado: la pintadera partida.**
  - Los dos gimnasios se hacen en el orden que quieras, la primera vez que eliges ruta. El primero
    que hagas tiene el equipo algo más flojo.
  - Para unir las dos mitades, los dos líderes te esperan juntos en el Roque Nublo: un combate
    2 contra 2, tú y tu segundo amigo contra los dos.
  - Es el primer combate en equipo de la historia y un ensayo de jugar con amigos. El motor ya
    admite 2 contra 2.
- **B: un solo líder con dos sedes.** Te enfrentas a sus dos equipos, uno en cada gimnasio, y al
  final, en el Roque Nublo, a los dos mezclados.
- **C, se suma a A o a B: la agarrada.** En el terrero de Lucha, antes de cada combate, una
  agarrada rápida de lucha canaria decide quién empieza. Es una barra con punto justo, como la de
  captura. **Hecha (2026-12-04):** en todo combate del terrero (su campo `agarre`), con los tres
  luchadores y con los dos líderes. En el verde se gana siempre; en el blanco, la mitad de las
  veces; en el gris, nunca. Quien gana actúa antes en el primer turno, aunque el otro sea más rápido
  o use un ataque con prioridad. Si la pierdes, además, tus criaturas quedan confusas de 2 a 4
  turnos; al empezar ya no confunde nada más (`agarrada` en `core/combate.ts`,
  `tests/agarrada.test.ts`). No se puede rehuir. El simulador de partida la juega siempre en el
  blanco, la media de un jugador normal.

Lo de abajo, las opciones de tipo con las que se eligió.

| Opción | Por qué | Para las iniciales |
| --- | --- | --- |
| **Lucha** (recomendada) | La lucha canaria es de toda Canarias y muy de Gran Canaria. El gimnasio sería un terrero de arena, el círculo donde se lucha. Además usa las 9 criaturas de Lucha que se acaban de añadir | La de Roca lo pasa mal otra vez (Lucha le hace ×2). A la de Tierra, cuando sea Espectral, no le afecta. Le hacen ×2 Aire y Mental |
| Planta | El pinar de Tamadaba | Castiga a Agua, Tierra y Roca. Le hacen ×2 Fuego, Aire, Hielo y Veneno |
| Eléctrico | La ciudad de Las Palmas, con su puerto y sus luces | Tierra no recibe daño. Agua lo pasa mal. Si el gimnasio está en la ciudad, no se cruza la isla antes de llegar a él |

Con Lucha, el gimnasio iría en Agaete, al final, como en Fuerteventura. **El mecanismo propuesto:**
el terrero tiene zonas de arena que te deslizan o te frenan, y los aprendices te retan a una
«agarrada» antes del combate. Se concreta tras aprobar.

## La historia abre el segundo gimnasio (propuesta)

El autor quería que, en las siguientes islas, la historia abriera a menudo el gimnasio. Aquí, por
ejemplo: **el líder no está en su gimnasio, sino en el Roque Nublo**, investigando algo que se ve
desde arriba hacia el oeste. Hay que subir a buscarlo y, al hablar con él, baja a Agaete y abre. El de Las Palmas está abierto desde el principio.
Así la subida a las cumbres tiene sentido y la historia de la isla secreta avanza.

## Niveles (propuesta)

| | Lanzarote | Fuerteventura | Gran Canaria |
| --- | --- | --- | --- |
| Salvajes | 3 a 8 | 10 a 17 | 18 a 25 |
| Entrenadores | hasta 10 | 12 a 19 | 20 a 27 |
| Líder | 11 y 12 | 20 y 21 | 28 a 30 |

## Lo nuevo que hace falta

1. **Ciudad grande:** calles con edificios de varias plantas y más gente; el kit canario ya tiene
   las casas de balcones de la capital de Lanzarote.
2. **Casas cueva:** puertas en la pared de un barranco (como la boca de la cueva de Ajuy) e
   interiores cueva.
3. **Pinar con niebla:** pinos canarios y una niebla baja que se mueve, como la calima.
4. **Nubes bajo el Roque Nublo:** el mar de nubes, visto desde arriba.
5. **El mecanismo del gimnasio**, en el núcleo y con pruebas, como las corrientes de viento.

## Por fases, publicando cada una

**Fase 1, hecha (2026-11-22).**
- El barco de Morro Jable sale con la pintadera de Aire. La primera vez sale la pantalla del
  final de Fuerteventura, que ya vale para cualquier isla.
- **Las Palmas:**
  - Arriba, el istmo: Las Canteras al oeste y el puerto al este, con el barco y el parque de
    Santa Catalina.
  - Abajo, Triana: el refugio, la tienda y el gimnasio Eléctrico.
  - Vegueta: la catedral y la plaza de los perros de bronce.
  - Suelo adoquinado y casas de balcones.
  - La carretera de las cumbres está cortada, con un obrero que lo explica, hasta la fase 2.
- **La Isleta:**
  - El barrio de pescadores y dos calas.
  - Volcanes viejos con malpaís.
  - Hierba alta que no se esquiva para llegar al faro, y una farera que habla de la isla que
    aparece al oeste.
- **Gimnasio Eléctrico** (`gimnasio-electrico.ts`), rehecho el mismo día. El de Roca y el de Aire
  se parecían, y el primer Eléctrico repetía palancas. El autor eligió «a oscuras con relámpagos»:
  - Un laberinto de muros bajos de chapa, a oscuras. Solo se ve un círculo alrededor del
    jugador y, con cada relámpago, todo durante un instante, con su trueno (subsistema
    «oscuridad»).
  - Sin palancas.
  - Los tres aprendices esperan en recovecos junto al camino y no se esquivan.
  - El líder no está: se fue a Agaete y te espera con la de Lucha.
  - Tiene campo eléctrico.
- **Sin pantalla de final de isla** (autor, 2026-11-22): el barco zarpa sin más.
- **Arreglos tras el probador:**
  - el barco de vuelta llega a Morro Jable;
  - el marinero y la estudiante ya no quedan tapados;
  - la catedral tiene dos torres y el tejado a dos aguas, que salía en V (también el de
    Betancuria);
  - las casas de La Isleta miran a la calle;
  - la isla solo ocupa lo construido, sin llanura vacía detrás.
- **Provisional:** todavía no hay criaturas Eléctricas con modelo. La Isleta y los aprendices
  sacan criaturas de Aire, Agua y Bicho hasta que lleguen Tembladera, Chispa de cable, Farito y
  Voltéro (`PLAN-CRIATURAS.md`).
- **Queda para las fases siguientes:**
  - conocer al segundo amigo;
  - el comandante en el Roque Nublo;
  - la agarrada (C): hecha el 2026-12-04.

| Fase | Qué | Coste |
| --- | --- | --- |
**Fase 2, hecha (2026-11-22).**
- Se abre la carretera del sur de Las Palmas.
- **Guayadeque:** el barranco, entre paredes altas.
  - Tres casas cueva con su puerta al pie de la roca, una de ellas el restaurante.
  - Un refugio en la curva y hierba que cruza el camino.
- **Las cumbres:** la subida en terrazas, con muros de piedra, almendros en flor y tajinastes.
  La hierba del último paso no se esquiva.
- **El Roque Nublo:** la cima, con el monolito (pieza `roque`) y el mar de nubes por debajo
  (`x`). Hay dos miradores que hablan del Teide, de la isla que desaparece y de los trece círculos.
- **La historia:**
  - En el paso estrecho de la cima te para el comandante de la rama que te persigue, con un
    soldado, y luchas contra él con criaturas de su pueblo.
  - Al vencerlo se van y llega el segundo amigo, al que le pones nombre.
  - El amigo lleva la primera de las iniciales que quedan y te espera en Agaete para el dos
    contra dos.
- El camino del oeste, a Tejeda, se abre en la fase 3.

**Fase 3a, hecha (2026-11-22).**
- **Tejeda:** el pueblo de la cumbre, con casas blancas, refugio, tienda, dos casas cueva (una de
  Artenara), la plaza con drago y el mirador del Bentayga.
- **Tamadaba:** el pinar de pinos canarios (pieza nueva) con niebla (`clima: 'niebla'`), mucha
  hierba alta y las salvajes más fuertes del camino (24 a 27). Tres entrenadores.
- **Agaete:** el pueblo blanco, con el muelle, el barco a Tenerife (aún no sale), el refugio, la
  tienda, el Dedo de Dios en el agua y el terrero, con su círculo pintado en la azotea. Allí te
  espera el segundo amigo.
- **El terrero** (`gimnasio-lucha.ts`): arena con gradas de madera.
  - Tres luchadores salen de uno en uno.
  - Cada uno te pregunta si luchas ya o prefieres curarte (`pregunta` del entrenador): con «No»,
    no hay combate.
  - Dentro, antes de luchar, la agarrada: si la pierdes, te confunde.
- Las casas cueva, ahora con su sala por dentro, encalada (antes no se podía entrar). Una prueba
  vigila que cada puerta de cada isla lleve a una sala.
**Fase 3b, hecha (2026-11-23).** Al vencer al tercer luchador entran los dos líderes y tu segundo
amigo.
- La de Lucha te pregunta si estáis listos. Con un «Sí», empieza el **dos contra dos**: tú y tu
  amigo contra los dos líderes a la vez, en el terrero, con la agarrada.
- Tu amigo lleva la primera de las iniciales que quedan, ya evolucionada (nivel 29), y un
  Azurvan. La IA juega por él y saca sus criaturas cuando caen. Tú solo mandas y sacas las tuyas.
  Sus criaturas no ganan experiencia.
- En los ataques a una sola criatura eliges a cuál de las dos rivales.
- Al ganar: las dos mitades de la pintadera de Gran Canaria (`gimnasio3-vencido`) y el dinero de
  la líder de Lucha. El líder Eléctrico no lucha solo.
- **Queda:** el barco a Tenerife. Aún no sale: la isla 4 está sin diseñar.

**Fase 4, hecha (2026-11-23).** Las dos opcionales, que no hacen falta para llegar al terrero:
- **Bandama:** desde Guayadeque, por el este. La caldera es un cráter redondo: la senda sube al
  borde y baja al fondo, que tiene hierba, una finca con su casa y una Superpoción.
- **Maspalomas:** desde las cumbres, bajando al sur. Tiene dunas pequeñas con calima, la charca del
  oasis con palmeras, el faro, la playa y una Superpoción.
- Las dos tienen salvajes un poco más fuertes (23 a 27) y entrenadores.

**Revisión del probador, arreglada (2026-11-23).**
- **El dos contra dos se bloqueaba** al caer todas tus criaturas: ahora tu amigo sigue solo hasta el
  final. Los relevos ya dicen el líder correcto, y las fichas, de quién es cada criatura.
- **El Roque Nublo se podía saltar:** dos soldados de la rama cortan la carretera de Tejeda hasta
  que conoces a tu amigo. Al vencer al comandante, tu amigo llega solo: dice algo, le pones nombre
  y habla. Antes había que ir a buscarlo y pedía el nombre sin haber dicho nada.
- **El objetivo** es el siguiente al último cumplido: si te saltas el gimnasio Eléctrico, no se
  queda atrasado.
- **Las preguntas** son de sí o no («¿Luchamos ya?»). Si pierdes contra quien pregunta, vuelve a
  preguntar. Tras la victoria, los líderes y tu amigo se despiden.
- **Caras:** tu amigo, siempre con la misma figura y el color de su inicial. Los líderes, con el
  color de su tipo, y la de Lucha con figura de luchadora.
- **Aspecto:**
  - el comandante ya no queda tapado por el muro de la cima;
  - detrás del Roque Nublo, un mar de nubes en vez del mar;
  - la casa cueva, de roca encalada, sin ventanas y con suelo de barro;
  - el terrero, con suelo de arena;
  - la niebla de Tamadaba, más espesa;
  - en el gimnasio Eléctrico, negro del todo; el relámpago alumbra solo lo de alrededor.
  - el Roque Nublo, de tres bloques de roca abollados con la cima redonda (era un prisma liso).
- Tu amigo, dos niveles por encima de los líderes: con dos criaturas contra cinco caía enseguida.
- **Queda, sin arreglar:**
  - los interiores siguen siendo una sala flotando sobre fondo beige, como en todas las islas;
  - el borde de Bandama da al mar, y está bien: está junto a la costa este.

| 1 | Las Palmas y La Isleta, con el barco desde Morro Jable (**hecha**, 2026-11-22) | alto |
| 2 | Guayadeque con sus casas cueva, las cumbres y el Roque Nublo, con la historia (**hecha**, 2026-11-22) | alto |
| 3 | Tejeda, Tamadaba y Agaete con el gimnasio | alto |
| 4 | Bandama y Maspalomas (**hechas**, 2026-11-23), pulido y revisión del probador | medio |

## Lo que puede corregir el autor al probarlo

El recorrido, los niveles y que la historia mande al líder Eléctrico a Agaete se han tomado tal
como estaban recomendados. Los gimnasios, Eléctrico y Lucha, los decidió él el 2026-11-15.
