# Continuar las animaciones de combate · guía para Claude y Codex

El autor aprobó el reparto por familias. Prioridad actual de trabajo en el juego, animaciones e IA de combate. Mantener el equipo de cada entrenador y dejar fuera los cambios de dificultad, red y contenido. No comprar ni generar modelos para estos efectos.

## Punto de partida

- Consultar `ANIMACIONES-ATAQUE.md` para la ficha de cada movimiento y esta guía para el avance y las pruebas. Las 46 acciones de contacto ya tienen gesto, estela y respuesta del receptor. Doce reciben además corte o mordisco.
- Laboratorio aislado en `?laboratorio=marejada` o `?laboratorio=tiniebla`. Sin partida, red ni combate simulado. C cambia los modelos, F recorre acierto, fallo e inmunidad, V alterna ×1, ×2 y ×0,25. Espacio pausa, coma y punto retroceden y avanzan un fotograma, R repite. Las flechas recorren los ejemplos.
- En la partida, `?combate-clasico` mantiene la comparación. Respetar esta salida mientras se valida cada familia. Conservar el acceso por teclado.
- No usar un cilindro luminoso entre los dos modelos. El autor descartó ese aspecto de rayo para la magia. El agua tiene superficie, cresta y espuma. El fuego se abre en brasas. La electricidad se ramifica y se apaga en pulsos.

## Norma visual para dar por terminado un ataque

**Oculta el nombre y mira el ataque a velocidad normal.** Tiene que poder reconocerse qué se lanza, de dónde viene, dónde golpea y cómo se deshace. Si hay que leer el nombre, explicarlo o detener la imagen para entenderlo, sigue en el laboratorio. Aplicar esta revisión a cada variante, aunque otra de la misma familia ya haya pasado.

| Qué comprobar | Qué funciona en las referencias | Cuándo rehacerlo |
|---|---|---|
| Silueta y material | Marejada tiene una cresta que se curva, transparencias en el agua y espuma en el borde. | El efecto parece un bloque, un cono, una hilera de piezas o un trazo uniforme. Cambiar solo el color o añadir más copias mantiene el problema. |
| Movimiento | El soplo se ensancha y deja brasas atrás. La velocidad, el peso y la dirección explican la trayectoria. | El objeto se desliza rígido, hay piezas suspendidas o la estela parece una cuerda. |
| Encuadre | En Dentellada se pueden seguir las dos mitades al cerrar. Se distingue qué criatura recibe el ataque. | El atacante tapa el golpe, la cámara corta la parte principal, las barras lo ocultan o se confunde con el fondo. |
| Impacto y salida | La ola rompe, el fuego se dispersa y los colmillos se separan. La reacción llega con el sonido y el cambio de Vida. | Al llegar desaparece, queda clavado, atraviesa al rival o todas las técnicas terminan con el mismo destello. Un fallo o bloqueo nunca debe parecer un acierto. |
| Proporción | Un ataque inicial es breve, con un gesto principal claro y detalles que ayudan a leerlo. | Hacen falta más brillo, más tamaño o más partículas para disimular que la acción no se entiende. |

**Prueba de aceptación.** Conservar capturas del antes y del después con la misma cámara en el avance, el contacto y la reacción. Ver el ciclo a ×1 y ×2. A ×0,25 buscar cortes, temblores y restos al repetir. Comparar en la playa y el pinar, con cuerpos de distinto tamaño y desde ambos lados del combate. Comprobar F para fallo e inmunidad. Cuando proceda, comparar B en el ensayo con esqueletos. Si falla una fase, corregirla y repetir esa comparación antes de publicar. Las pruebas automáticas verifican la geometría y los tiempos. El acabado necesita una segunda mirada en pantalla.

## Cómo construir una toma

1. Buscar el identificador real en `src/data/ataques.ts`. Leer la ficha con `presentacion(mov, PRESENTACION_ATAQUES)`. El lugar, el tipo, la intensidad y el gesto vienen de datos. No modificar movimientos, rivales ni estadísticas para probar una animación.
2. En `src/sistemas/combate/secuencia.ts`, `resultadoVisual` lee los eventos de una acción ya resuelta. Usar sus blancos reales. En dobles hay una trayectoria al centro de los afectados y cada barra y reacción se actualiza una sola vez. No fabricar impactos si hay fallo, bloqueo, retroceso o daño residual.
3. En `toma.ts`, `Toma.colocar` recibe puntos locales de la arena. Calcularlos al empezar el paso, cuando ya están colocados los luchadores. Origen y destino dan el sentido del ataque. Usar la altura del receptor, no una altura absoluta ni el tamaño del atacante.
4. Dibujar desde el instante de `gestoEn`. `carga` anticipa, `salida` recorre el intervalo lineal, `viaje` suaviza el avance, `reaccion` empieza tras la pausa de contacto y `sigue` vuelve a cero al final. No acumular posición, escala ni tiempo entre fotogramas. El mismo instante debe reproducirse igual al rebobinar o saltar.
5. Conservar la pausa de al menos 50 ms de reloj real incluso a ×2. En `combate.ts`, `encolarAtaque` sincroniza Vida, sonido y respuesta una vez. Nunca volver a descontar Vida ni decidir efectos desde la presentación. Para un estado secundario usar exclusivamente el evento confirmado de ese receptor, incluso en dobles.
6. Crear la geometría y los materiales una vez por escena. Reutilizar atributos dinámicos y limitar instancias. Ocultar cuando el paso termina, cambia el ejemplo o se abandona la escena. Liberar geometría y material al destruirla. `efectos-ataque.ts` reserva 128 partículas y `ola.ts` sirve de ejemplo para una superficie que cambia de forma.
7. Incorporar el mismo dibujado en el laboratorio y en la escena normal. Probar primero en los dos sentidos, sin añadir modelos ni tocar el aprendizaje. Si la animación abre una regla jugable nueva, dejarla solo como prueba visual hasta que se decida esa regla.

## Ajustes entregados por el autor

Valores del taller en el orden de las tintas de dentro hacia fuera. Los cuatro colores se convierten de sRGB con `Color` de Three.js. Cada velo tiene 40 tramos. En el giro, el signo invierte el sentido. La apertura se multiplica por la reacción al disiparse el velo.

| Estado | Ejemplo | Velos | Giro | Apertura | Tintas |
|---|---|---:|---:|---:|---|
| ceguera | Tiniebla | 3 | -5.1 | 0.1 | #180c38 #333333 #474747 #858585 |
| quemado | Tizne | 3 | -4.5 | 0.42 | #731026 #c53217 #ff751d #fff287 |
| paralizado | Calambre | 2 | -6.8 | 0.51 | #d38301 #dc9100 #ffe23d #fefb41 |
| colera | Chinchar | 2 | 3.4 | 0.54 | #570f28 #b31031 #f83845 #ffb19d |
| intoxicado | Toxina | 5 | 4.2 | 0.28 | #26063e #7a219e #be38f3 #c4fc64 |
| ahogamiento | Solo laboratorio | 5 | 8 | 0.35 | #053168 #1a0a52 #01c7fc #c1fffa |
| envenenado | Veneno normal · sin rediseñar | 2 | 3.6 | 0.31 | #351055 #7920a4 #c25ced #982abc |
| dormido | Sueño · sin rediseñar | 1 | 8 | 0.3 | #283069 #525dbe #a498f9 #fce6ff |

Conservar Veneno normal y Sueño tal como están en el taller. El autor quiere retocarlos más adelante. Veneno grave tiene ajuste propio. Ahogamiento es una previsualización, sin probabilidad ni efecto jugable. Mantener el color del tipo en el ataque y el del estado al confirmarlo. Espolón voltaico puede aplicar Veneno y Encorajinar provoca Cólera aunque sea Infernal.

## Las 20 familias y las tres bases que se aprovechan

Cada uno de los 162 movimientos tiene una sola entrada principal. El efecto secundario se superpone únicamente cuando el motor lo confirma. La columna de cantidad cuenta nombres distintos, incluidos los movimientos exclusivos.

| Familia y cantidad | Ataques | Dirección visual |
|---|---|---|
| **1 · Cortes** (6) | Corte de ilusión, Zarpa de bruma, Tajo, Naife, Tabona, Espolón voltaico | El filo cruza en diagonal y se afina. Una sola incisión para Naife, tres surcos para Zarpa de bruma. |
| **2 · Mordiscos y pinzas** (6) | Dentellada, Colmillo sombrío, Tenaza de quitina, Mandíbula de escarabajo, Colmillo venenoso, Mordida montañera | Encías curvas y colmillos que se cruzan, o pinzas laterales. El atacante deja libre el cierre, incluso al venir hacia cámara. |
| **3 · Ondas sonoras** (10) | Silbo, Algarabía, Estruendo, Barrito, Alarido, Lamento, Tañido, Eco antiguo, Voz de los antiguos, Chirrido de élitros | Anillos de aire se ensanchan y se rompen. Silbo viaja en ondas finas y Estruendo sacude el polvo de ambos lados. |
| **4 · Impacto en arco** (5) | Terronazo, Piñazo, Lapillo, Cantazo, Bomba volcánica | El objeto gira en parábola, arrastra migas y se fragmenta al caer. El peso cambia el arco y el rebote. |
| **5 · Erupción de suelo** (4) | Pisotón, Temblor, Socavón, Columna de basalto | Una fisura avanza por el suelo y levanta placas. Temblor cruza los dos puestos juntos y el basalto sale desde abajo. |
| **6 · Brasas y colada** (6) | Soplo de brasas, Rescoldo, Colada, Hoguera, Fragua, Eco de brasas | Soplo abre un abanico de chispas. Rescoldo lanza un carbón, Colada repta, Hoguera prende bajo el rival y Fragua suelta escoria. |
| **7 · Caída de masas** (6) | Carámbano, Granizada, Alud, Lluvia de lava, Yunque, Caída de roque | Una sombra anticipa la caída. Alternar una pieza pesada con lluvia escalonada de hielo, lava o rocas. |
| **8 · Salpicadura y charco** (7) | Remojón, Savia de drago, Savia tóxica, Leche de tabaiba, Ponzoña, Ciénaga tóxica, Lixiviación | Las gotas se aplastan y dejan un charco breve. Si hay drenaje, parte del fluido regresa a quien se cura. |
| **9 · Descarga ramificada** (5) | Chispa, Descarga, Arco voltaico, Tormenta seca, Relámpago | Bifurcaciones breves saltan entre puntos. Chispa apenas salta y Relámpago cae desde arriba. |
| **10 · Ráfagas y cuchillas** (4) | Ráfaga, Ventolera, Hoz de viento, Alisio | Dos corrientes de aire levantan hojas. La hoz corta de lado y el alisio barre una franja ancha. |
| **11 · Frente de hielo** (5) | Escarcha, Aliento gélido, Helada negra, Glaciación, Permafrost | La escarcha corre sobre el suelo. Surgen cristales orientados por el avance y se agrietan al desvanecerse. |
| **12 · Polvo y esporas** (5) | Arenazo, Polvareda, Polvo de picón, Esporas de hoja, Setas del delirio | Nube irregular arrastrada por aire. El picón cae pronto, las esporas flotan y las setas abren pequeños sombreros. |
| **13 · Brotes y espinas** (3) | Monteverde, Laurisilva, Espina de tunera | Las raíces marcan el recorrido y brotan hojas bajo el rival. La espina se desprende y sale disparada. |
| **14 · Enjambre e hilos** (5) | Enjambre, Jején, Cochinilla, Plaga de langosta, Hilo de seda | Pequeñas siluetas siguen curvas distintas y se reúnen. En Hilo de seda las curvas dibujan una red que se tensa. |
| **15 · Distorsión mental** (7) | Mirada fija, Desafío, Pique, Ensueño, Tarantela, Ofuscación, Trance | Contornos concéntricos se cierran sobre la mirada. Variar la cadencia y el lugar de aparición según el blanco. |
| **16 · Sombra y aparición** (10) | Mal de ojo, Noche cerrada, Penumbra, Eclipse, Estela fantasma, Alma en pena, Mano de bruma, Aparecido, Más allá, Torbellino de ánimas | Una sombra se extiende y toma forma. Eclipse tapa la luz, Mano de bruma surge del piso y las ánimas giran hacia dentro. |
| **17 · Sellos y pulsos** (8) | Revoloteo, Electrizarse, Saludo del terrero, Plegaria, Petroglifo, Ira ancestral, Tagoror, Rito | Trazos se encienden uno a uno. Plegaria y Saludo ascienden desde los pies. Petroglifo se desprende del sello y viaja. |
| **18 · Armadura** (5) | Caparazón, Rodela, Compactar, Coraza, Escudo de plomo | Placas se encajan alrededor del usuario y se disuelven. Diferenciar piedra granulada, metal y concha. |
| **19 · Recuperación** (2) | Respiro, Remanso | El cuerpo se eleva al inspirar y recoge motas al recuperar vida. Remanso lleva ondas de agua hacia el centro. |
| **20 · Clima** (5) | Aguacero, Calima, Pedrisco, Solajero, Desprendimiento | El fondo y el suelo cambian juntos. La lluvia cae recta, la calima cruza de lado y el sol calienta las sombras. |
| **Contacto** (34) | Topetazo, Testarazo, Peso muerto, Arremetida, Arrancada, Chapoteo, Ola de cresta, Golpe de mar, Resaca, Molienda, Latigazo de musgo, Varazo, Picado, Caída del guirre, Picado en barrena, Aletazo, Calambrazo, Latigazo eléctrico, Orejazo ardiente, Cornada ardiente, Manotazo, Agarrón, Garabato, Cogida de cadera, Levantada, Pálpito, Trastada, Emboscada, Manotazo de hierro, Tapazo, Rodada de piedra, Magado, Zambullida eléctrica, Glifo alado | El cuerpo carga, salta o se concentra. Diferenciar el giro de Rodada de piedra y la caída de Picado. |
| **Ola** (4) | Marejada, Pleamar, Mar de fondo, Marea tóxica | Una cresta baja para Marejada, rotura alta para Pleamar, dos crestas para Mar de fondo y espuma violeta para Marea tóxica. |
| **Velos y estados** (10) | Tiniebla, Sopor, Calambre, Tizne, Encorajinar, Arrullo, Chinchar, Poseer, Toxina, Caja radiactiva | Los velos rodean al objetivo. Cada estado cambia el movimiento y el remate. Caja radiactiva cierra las caras de una caja alrededor de los velos. |

## Antes de entregar una familia

- Desde `six-seven-islands`, ejecutar `npm ci`, `npm test` y `npm run build`. Ejecutar también `npm run equilibrio` si se cambian datos del juego. Comprobar el diff de cualquier archivo generado antes de incluirlo.
- Con `npm run dev -- --port 5179`, abrir `http://localhost:5179/?laboratorio=tiniebla`. Comparar un fotograma de avance, otro de impacto y el final. Revisar criatura baja y alta, fondo claro y oscuro, los dos lados, dobles y saltos con el teclado. Verificar el efecto también en una partida de prueba aislada.
- Probar que el efecto desaparece al final, no quedan transformaciones en los modelos, y el orden de los eventos y los sonidos se conserva. Anotar por separado lo comprobado en WebGL2 y lo que falte comprobar en WebGPU o hardware real.
- Actualizar el apartado de avance de esta guía con los nombres comprobados. Mantener cada entrega reversible y revisar los cambios de otros autores en la rama principal antes de publicar.

## Avance para el relevo

- En partida se muestran siete señales de estado al confirmar el evento. Cada señal dura lo que su mensaje. La ceguera no ocupa el hueco de estado persistente.
- En `tiniebla.ts`, editar la entrada de `ESTILOS` de cada estado. `SenalEstado` dibuja velos y remates en una malla dinámica de `trazos.ts`. El caso más grande usa menos de 3072 vértices. En `laboratorio.ts` se puede ensayar el mismo efecto con las flechas desde la tecla 3. Enlace directo con `?laboratorio=ahogamiento`.
- Verificados los ocho ejemplos en Chromium con WebGL2 y Caja radiactiva en una partida de prueba. Pendiente comprobar WebGPU en equipo real.
- Familias 1 a 6 en partida y laboratorio. Se asignan por identificador en `familias.ts` y se dibujan en `acabado.ts`. `Toma.posar` sirve a las dos escenas. Mantener `efectos-ataque.ts` como propietario de las mallas. En los golpes de área se lanza un solo cuerpo y cada blanco afectado tiene su estallido. Marejada también está activa en combate.
- Familias 7 a 12 en `elementos.ts`. Incluyen caídas, salpicaduras, descargas, viento, hielo y polvo. `ola.ts` comparte una geometría entre los cuatro ataques de ola. Pleamar crece en la llegada, Mar de fondo trae otra cresta y Marea tóxica cambia de paleta.
- El laboratorio tiene 85 ejemplos. G y H cambian de grupo. Del 4 al 9 se accede directamente a las seis primeras familias. Las flechas recorren los ejemplos. Comprobar `tests/familias-visuales.test.ts` cada vez que se amplíe el reparto.
- Probado en combate doble con Temblor y Barrito. Para continuar, familias 13 a 17, el resto de armadura, clima y la caja de Caja radiactiva. Conservar los valores de Veneno normal y Sueño hasta que el autor los revise.

## Revisión visual de mordiscos y fuego

- Abrir `?laboratorio=dentellada&esqueletos` o `?laboratorio=soplo-de-brasas&esqueletos`. C recorre Mimiflam, Transcecko, Reactolito y Kurokin. Espacio pausa, B alterna entre la pose original y los huesos animados sin mover el reloj. Comparar la carga, la salida, el impacto y la recuperación. V dos veces baja la velocidad a un cuarto.
- En `postura.ts`, hacer coincidir el máximo de la inclinación con el cierre del mordisco. Para disparar, girar los hombros y soltar antes, limitando la flexión para que el arco siga apuntando al frente. Aplicar la reacción únicamente si se recibió el golpe. La prueba está aislada en el laboratorio. Mantener los modelos de las partidas hasta validar cada silueta. No hay una articulación de mandíbula identificada en todos los GLB.
- En `mandibula.ts`, las dos mitades comparten una curva en profundidad. La raíz de cada colmillo sigue la encía y los caninos se intercalan al cerrar. En `toma.ts`, reservar ancho de pantalla antes de calcular el avance. Comprobar ambos lados y los rivales pequeños en los fondos estrechos.
- En `llamas.ts`, el material de Three.js genera las turbulencias con una textura de ruido calculada al primer uso. `fuego.ts` distribuye hasta 96 volutas en la escena. El soplo se abre, Rescoldo arrastra un carbón, Eco separa tres parábolas y Fragua proyecta limaduras. Hoguera deja libre el frente, Colada tiene relieve y Lluvia de lava comparte las llamas conservando su grupo. Terminar cada superficie antes de intercalar chispas. En `Trazos`, `unir` conecta siempre las dos últimas filas.
- Ejecutar `npm test -- tests/mordisco-fuego.test.ts` y comprobar además pausa, retroceso fotograma a fotograma y repetición en Chromium. Una imagen quieta no permite juzgar el ritmo. Conservar los estados y las olas en esta revisión.
- Las familias 13 a 20 siguen fuera de la versión publicada. Antes de integrarlas, revisar Mirada fija e Hilo de seda en el mínimo de una estadística y Remanso y Respiro con la Vida llena. Una variación nula o la ausencia del evento de curación no deben producir un acierto visual.

## Ejemplos revisados con esta norma

`detalles.ts` registra los dibujos que necesitan su propia trayectoria dentro de una familia. Se usan en partida y laboratorio con el mismo reloj. Para revisar una variante, abrir `?laboratorio=` seguido de su identificador.

| Ataque | Qué se veía antes | Qué se debe distinguir en movimiento |
|---|---|---|
| `terronazo` | Un poliedro con piedritas en fila | Tierra compactada que gira, pierde grava y se desmorona en polvo. |
| `carambano` | Un rombo azul suspendido | Una punta de hielo que se condensa, acelera hacia abajo y se astilla. |
| `remojon` | Gotas idénticas que seguían agrupadas al golpear | Una masa de agua con espuma que se abre en una salpicadura y vuelve al suelo. |
| `chispa` | Una línea en zigzag de grosor constante | Una carga que avanza, se bifurca y descarga arcos cortos en el contacto. |
| `escarcha` | Conos aislados en el suelo | Una superficie que se hiela, con vaho, pequeñas ramificaciones y cristales en los pies. |
| `silbo` | Tres aros casi invisibles | Tres pulsos de aire de distinta amplitud con vibración entre ellos. |

## Recuperación y protección

En `defensa.ts`, Respiro levanta dos corrientes de aire, Remanso recoge el agua desde los pies y Rodela envuelve a quien la usa en una esfera blanco azulada. En partida, la cruz requiere un evento inmediato de curación positiva sobre el usuario y el campo requiere la confirmación de protección. Probar también el fallo con F. El laboratorio permite comparar los tres gestos con los cuatro esqueletos. Quedan pendientes los demás movimientos de armadura.

## Revisión del autor en el taller

Abrir `?laboratorio=respiro&esqueletos` y avanzar con → para revisar Respiro, Remanso, Rodela, Monteverde, Laurisilva y Espina de tunera. Están activos en partida. La etiqueta «Pendiente de revisión» solo informa en el taller. Al recibir el visto bueno, retirar los identificadores correspondientes de `pendientes` en `familias.ts` sin quitar los ataques del catálogo.

En `brotes.ts`, Monteverde abre helechos bajos y Laurisilva cierra una bóveda más alta. Comprobar el hueco central de las ramas y la silueta del rival. Espina de tunera abre tres trayectorias que vuelven a juntarse al impactar. Usar F para comprobar que se desvían al fallar.

## Animaciones exclusivas de ataques especiales

El autor ha decidido que algunos [ataques especiales](ATAQUES-ESPECIALES.md) tendrán una animación propia. La selección concreta sigue abierta. Registrar cada uno por su identificador en `detalles.ts` y mantenerlo accesible en el taller, aunque comparta familia con otros ataques. Antes de diseñarlo, comprobar la identidad de la criatura y el efecto real del movimiento. Distinguir el gesto o la trayectoria además del color.

La posible ampliación del repertorio es una decisión aparte que sigue pendiente. Este acuerdo visual no añade movimientos ni cambia efectos, estadísticas o aprendizaje.

## Comprobación de profundidad y silueta

- Rodela sigue centrada en quien la usa. Comprobar que el centro es transparente, el borde está iluminado y el efecto desaparece al concluir. En dobles solo protege visualmente a su usuario.
- Monteverde y Laurisilva quedan pendientes de arte. Antes de sustituir las versiones actuales, probar una estructura vegetal con volumen y textura en cada ataque. Evitar el follaje de polígonos planos y los troncos simétricos.
- La Chispa experimental de `chispa-taller.ts` separa el canal principal de las ramificaciones frías. Carámbano converge desde arriba, mientras Escarcha avanza por el suelo y cristaliza en seis direcciones. Comprobar también fallo e inmunidad. Los dos ataques de hielo quedan marcados para revisión. Chispa lleva la etiqueta «Solo taller» y el combate conserva la versión anterior.

## Arte pendiente de Monteverde y Laurisilva

Validar las dos siluetas en imágenes antes de gastar créditos de Meshy. El encuadre del juego es bajo y en tres cuartos. Para empezar basta una imagen por ataque. Dejar aire alrededor de la silueta, con fondo uniforme, sin personaje, partículas, sombra proyectada ni texto. La luz del escenario y los efectos de impacto se añaden en el motor.

### Laurisilva · Un laurel canario antiguo

Una sola pieza asimétrica. Tronco grueso y retorcido, corteza gris parda surcada, raíces expuestas, musgo húmedo, helechos epífitos y ramas que se curvan hacia la derecha. Copa irregular de hojas anchas agrupadas en masas con huecos. Verdes profundos, brotes claros y luz suave. Estilo de aventura 3D con texturas pintadas. Mostrar entero desde las raíces hasta la copa. Evitar la silueta de palmera y las hojas individuales flotantes.

Animación prevista con el modelo aprobado. Hacer que las raíces surjan en un lateral y la copa pase por detrás del objetivo. Usar niebla y hojas sueltas del motor para acompañar el movimiento. Mantener el rostro del rival despejado.

### Monteverde · Un fragmento de ladera volcánica

Una sola pieza baja y ancha con silueta diagonal. Basalto oscuro de fractura irregular, estratos de piedra porosa, musgo verde vivo que desborda la cornisa, matas de helechos y unas pocas flores rojas. Contraste entre la cara de roca rota y la cubierta vegetal. Misma dirección artística que el laurel. Sin árbol, suelo rectangular ni pedestal.

Animación prevista con el modelo aprobado. Levantar fragmentos de suelo en progresión desde el atacante, con giros y escalas diferentes. Dejar el centro abierto al impacto. Revisar el lado inverso en el taller.

Si la imagen funciona a tamaño de combate, probar un solo GLB texturizado por diseño, sin esqueleto. Comprobar peso, normales, silueta y materiales antes de pedir variantes. Para la descarga eléctrica se prueba primero la geometría dinámica del taller.

## Ensayos de insectos

En `?laboratorio=enjambre&esqueletos`, usar → para ver Jején. Ambos pertenecen al grupo del taller y mantienen la presentación previa en partida. Enjambre concentra insectos de abdomen anillado alrededor del blanco. Jején describe un arco más alto y devuelve una estela de energía al atacante al acertar. Probar también F para verificar que el fallo y la inmunidad no muestran drenaje. Antes de activar Jején en partida, vincular el retorno de energía a la recuperación efectiva que confirme el motor.

Para ensayar otro ataque sin familia de combate, añadirlo al catálogo del laboratorio y registrar su dibujo en la instancia local de `acabado.ensayos`. Evitar cambios en el mapa compartido hasta que se apruebe.
