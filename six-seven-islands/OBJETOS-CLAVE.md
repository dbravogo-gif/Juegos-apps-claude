# Objetos clave y saltos de secuencia (2026-12-14; decidido el 2026-12-15)

El autor: «necesitamos meter más objetos clave que desbloqueen zonas… deberían bloquearse cosas futuras para
que se haga algo importante». **Decidido el 2026-12-15** (abajo, «Lo que decidió el autor»): se construye.

## Lo que hay hoy (auditoría de un subagente, comprobado con una simulación de las 6 islas)

- **Arreglado ya:** se podía elegir la inicial sin haber hablado con el amigo ni haberle puesto nombre. Ahora
  las estatuas y la doctora te mandan antes al bar (condición `amigo-conocido`, `tests/historia.test.ts`).
- **Salir de Playa Blanca sin inicial no se puede:** la reja de la salida es el único paso (comprobado).
- **No hay ningún salto grave** en las islas 2 a 6, el Teide ni la Liga: ninguna zona, gimnasio, barco ni
  escena posterior se alcanza sin lo anterior. Sí hay saltos menores:

| # | Isla | Qué se salta o atasca | Gravedad |
| --- | --- | --- | --- |
| S2 | Tenerife | La guagua al sur sale tras vencer al mago de Tegueste, que se puede esquivar; el conductor no lo nombra. Quien lo esquive no sabe por qué no sale | Media-baja (atasco) |
| S3 | Fuerteventura | La arqueóloga (la pista de los trece círculos del Sello) es opcional, y el Teide la da por sabida | Media |
| S4 | Gran Canaria | El gimnasio Eléctrico de Las Palmas se puede saltar, aunque `ISLA-3.md` quería lo contrario | Decide el autor |
| S5 | Tenerife | Anaga se puede dejar para después del Puerto de la Cruz | Baja |
| S6 | Fuerteventura | Tindaya y Cofete se alcanzan pronto (criaturas de más nivel) | Baja |

- **Objeto clave:** el bolsillo «Objetos clave» existe, pero ningún paso lo mira; todo se abre con
  condiciones. Las pintaderas, la caña y la semilla son condiciones, no objetos que se vean.

## La propuesta: cada llave, el espejo visible de una condición

La condición sigue mandando (así las partidas guardadas no se rompen y las rejas que hay siguen igual); el
objeto aparece en la mochila, con su descripción, y el aviso de la reja lo nombra («Necesitas el Pase de las
Montañas del Fuego»). Al cargar una partida vieja, se le dan las llaves que ya se ganó. Coste del núcleo:
bajo (unas decenas de líneas y una prueba).

| # | Llave | Isla | Quién la da | Qué abre | Tipo |
| --- | --- | --- | --- | --- | --- |
| 1 | Entradas del museo | Lanzarote | Tu amigo, al desayunar | Las estatuas (o la puerta del museo) | Hace visible lo arreglado |
| 2 | Pase de las Montañas del Fuego | Lanzarote | El anciano, tras su historia | La reja de La Geria | Visible |
| 3 | Caña de Famara | Lanzarote | La redera, al devolverle la red | Pescar | Visible |
| 4 | Calco del grabado | Fuerteventura | La arqueóloga, tras defender la estatua | **Nuevo cierre:** el camino de Betancuria a Ajuy | Arregla S3 |
| 5 | Salvoconducto de Cofete | Fuerteventura | El líder de Aire, al vencerle | **Nuevo cierre:** la pista de Cofete | Arregla S6 (opcional) |
| 6 | Cinta de luchador | Gran Canaria | Tu segundo amigo, en el Roque Nublo | Las cumbres y el terrero de Agaete | Visible |
| 7 | Aval del líder de Triana | Gran Canaria | El último aprendiz del gimnasio Eléctrico | **Nuevo cierre:** de Guayadeque a las cumbres | Arregla S4 (si lo quieres) |
| 8 | Bono de la 111 | Tenerife | El mago de Tegueste, al vencerle | La guagua al sur (el conductor lo pide y lo nombra) | Arregla S2 |
| 9 | Billete del teleférico | Tenerife | El operario, cuando Chano huye | El teleférico a la cumbre | Visible |
| 10 | Silbato del Alto | La Gomera | Tu segundo amigo, en la niebla de Garajonay | El paso de la niebla | Visible |
| 11 | Credencial del Observatorio | La Palma | La líder de la Caldera, con la pintadera | La subida al Roque de los Muchachos | Visible |
| 12 | El Sello incompleto | La Palma | El viejo del Roque, tras la leyenda | Que Chano te espere en la puerta del Sello | Visible |
| 13 | Estuche de pintaderas | Todas | Con la primera pintadera | La puerta del Sello pide seis; la Liga, siete | Visible |

Orden recomendado: el núcleo y una prueba de orden más estricta; después las «visibles» (no tocan mapas);
después S2 y S3 (#8 y #4); lo opcional (#5, #7), solo si el autor lo quiere.

## Lo que decidió el autor (2026-12-15)

1. **Sí a los objetos clave, pero no solo llaves que abren puertas.** Un paso puede cerrarse por un
   derrumbe, y hay que salvar a la persona que lo despeja, o cosas así. Los que yo quiera, **sin cargar el
   mapa** de estos cierres.
2. **El gimnasio Eléctrico de Las Palmas, obligatorio:** el aval (#7) abre de Guayadeque a las cumbres.
3. **Fuerteventura: solo el calco de la arqueóloga** (#4, de Betancuria a Ajuy). El de Cofete (#5), no.

**Cómo lo aplico** (lo decido yo): de los 13, los visibles se quedan como llaves. Cambian dos para que no
todo sea una puerta:
- **#8, la guagua al sur:** no sale porque un desprendimiento corta la autopista, y el mago de Tegueste es
  quien sabe despejarlo con sus criaturas: lo vences y te ayuda. El conductor lo dice. Arregla S2 igual.
- **#7, el aval:** el paso de Guayadeque a las cumbres lo tapa un derrumbe en la cueva; el último aprendiz
  del gimnasio Eléctrico lo abre con una descarga cuando le das la medalla a ver. Mismo cierre, otra forma.

Así quedan dos cierres «de rescate o ayuda» y uno de historia (#4); el resto, llaves que ya existen como
condiciones y solo se hacen visibles. Ningún cierre nuevo en zonas sin historia.

## Cómo quedó (2026-12-16)

- **Ocho llaves en la mochila** (bolsillo «Objetos clave»): Entrada del museo, Pase de las Montañas del Fuego,
  Estuche de pintaderas (cuenta cuántas llevas de 7), Caña de Famara, Calco del grabado, Cinta de luchador,
  Silbato del Alto y Credencial del Observatorio. Cada una sale de la condición que ya existía
  (`src/core/llaves.ts`, `src/data/llaves.ts`), así que las partidas guardadas las tienen solas. Quien la da lo
  dice en su diálogo.
- **Fuera de la lista:** el billete del teleférico y el Sello incompleto (no abrían nada que no abra ya la
  historia; el Sello puede volver con El Hierro) y el salvoconducto de Cofete (no lo quisiste).
- **S3, el calco:** la arqueóloga te lo da tras defender la estatua; sin él, la entrada de Ajuy está
  acordonada. Nuevo objetivo en pantalla: «En las dunas, ayuda a la arqueóloga con su estatua».
- **S4, el derrumbe de Guayadeque:** tapa la salida a las cumbres (se ve como piedras) hasta vencer al último
  aprendiz del gimnasio Eléctrico, que lo abre de una descarga. El de Valle Gran Rey (La Gomera) también se
  ve ya como piedras.
- **S2, la autopista:** el conductor de la 111 cuenta el desprendimiento y que lo despeja el mago de Tegueste;
  el mago, al perder, dice que sus criaturas ya apartan las piedras.
- **Partidas guardadas más allá de un cierre nuevo:** al cargar, reciben su condición y no se quedan al otro
  lado (`MIGRACIONES`). Lo vigila `tests/llaves.test.ts`, que también prueba que los dos cierres cortan el paso.

## Las reliquias (2026-12-16)

Las seis reliquias de los pueblos (`RELIQUIAS`, en `src/data/pueblos.ts`) son llaves como las demás. Cada una
sale con su condición `reliquia:<pueblo>`. Dónde, aprobado por el autor el 2026-12-16 (`repartoReliquias` en
`src/data/pueblos.ts`, por orden de viaje):

| Sitio | Quién | Cuál |
| --- | --- | --- |
| Lanzarote | el anciano, al contarte la historia de tu compañera | la de tu pueblo |
| Anaga, Chinamada | la vecina, tras el 2 contra 2 | la de la rama que te persigue |
| La Gomera, el Alto de Garajonay | tu segundo amigo, tras el 2 contra 2 con él | la del pueblo de tu amigo |
| La Palma, el Roque | Don Tanausú, al presentarse | la del pueblo de tu rival, que le dio aquel elegido |
| El Hierro, el Garoé | sin hacer | la siguiente libre |
| Taganana, el cementerio de Soulbiter | sin hacer | la que queda |

Si la preferida de un sitio ya sale antes, da la siguiente libre del círculo: pasa con la inicial Infernal, cuyo
segundo amigo es del pueblo que te persigue. Las partidas de antes reciben al cargar las de los sitios por los que
ya pasaron (`reliquiasDebidas`). Los círculos, que piden las seis, llegan con El Hierro y Taganana.

