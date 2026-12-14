# Objetos clave y saltos de secuencia (propuesta, 2026-12-14)

El autor: «necesitamos meter más objetos clave que desbloqueen zonas… deberían bloquearse cosas futuras para
que se haga algo importante». **Es una propuesta: no se construye nada hasta que el autor elija.**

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

## Lo que decide el autor

1. **¿Hacemos los objetos clave así?** Recomiendo sí, con los 13.
2. **¿El gimnasio Eléctrico de Las Palmas, obligatorio** (con el aval, #7)? Recomiendo sí: es lo único de
   Gran Canaria que hoy se salta.
3. **¿Nuevos cierres en Fuerteventura** (#4 y #5)? Recomiendo el #4 sí (es historia) y el #5 no (es nivel).
