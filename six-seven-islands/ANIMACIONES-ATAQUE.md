# El combate visual: plan (2026-12-15)

[Guía de implementación, ajustes del autor y reparto de los 162 ataques](GUIA-ANIMACIONES.md)

**Aprobado por el autor el 2026-12-15**, después de lo corto de la Liga y los pueblos y antes del online.

Pedido del autor (2026-12-15): animaciones para los ataques, «2 o 3 para los de fuego, otras 2 o 3 para los
físicos…». Después pasó un análisis de ChatGPT con sus comentarios. Este plan junta las dos cosas,
corregido contra el código.

Antes de terminar cualquier ataque, aplicar la [norma visual de revisión](GUIA-ANIMACIONES.md#norma-visual-para-dar-por-terminado-un-ataque) a cada variante en movimiento.

## Primera prueba jugable · 17 de diciembre

[Abrir el laboratorio en Marejada](https://dbravogo-gif.github.io/Juegos-apps-claude/six-seven-islands/?laboratorio=marejada).
Solo carga la escena de prueba con Punchemo, Pitohui y Camwee. La criatura y el ataque se eligen por separado
para comprobar las animaciones. La prueba no altera los movimientos que aprende cada una, no lee la partida
ni se conecta a Firebase.

| Control | Qué se ve |
| --- | --- |
| 1 · Topetazo | El cuerpo se recoge, embiste y vuelve. Al impactar, la rival retrocede. |
| 2 · Marejada | Una ola translúcida avanza por el suelo, rompe y deja espuma. Si hay inmunidad se abre antes del contacto. |
| 3 · Tiniebla | Tres velos oscuros giran alrededor de la cabeza de la rival sin producir daño. |
| C y F | Cambiar de criatura y alternar acierto, fallo e inmunidad. |
| V | Alternar velocidad normal, doble y cámara lenta a un cuarto de velocidad. |
| Espacio, coma y punto | Pausar o continuar y revisar la escena en pasos de 1/30 de segundo. |
| R y Esc | Repetir y volver al reposo. |

En combate se activan los **ataques de contacto**. La animación lee los eventos del turno ya resuelto.
El sonido del golpe y la barra de vida coinciden con el impacto. Pálpito conserva la concentración antes de
embestir. [Comparar con el movimiento anterior](https://dbravogo-gif.github.io/Juegos-apps-claude/six-seven-islands/?combate-clasico).
Este enlace abre el juego normal.

**Marejada y las señales de estado ya están en combate.** G cambia de grupo en el laboratorio y las teclas 4 a 9 abren las seis primeras familias. La primera versión de agua en forma de haz queda
descartada por el autor. La escena de laboratorio es silenciosa. Quedan la validación del aspecto y los
sonidos, el trabajo por tipo, los gestos por vértice, los modelos con esqueleto y las pruebas en WebGPU.
La tabla de abajo sigue describiendo el plan de cada ataque. La etiqueta de familia «chorro» de Marejada
se interpreta como una ola tanto en la prueba como en la partida.

## Decidido (autor y ChatGPT)

- **Que el combate se sienta vivo sin animaciones hechas a mano.** Se consigue con movimiento
  procedural de las criaturas, efectos 3D, partículas, cámara y sonido.
- **Ocho movimientos que valen para cualquier criatura:** reposo, preparación, embestida, salto,
  retroceso, sacudida, victoria y derrota. Se combinan entre sí.
- **Cinco formas de ataque:**
  - contacto;
  - proyectil;
  - chorro;
  - vertical (cae de arriba o brota del suelo);
  - aura.

  Además, dos añadidos que reutilizan el mismo motor: **campo** (lo que se queda en la arena) e
  **interacción** (curar, drenar, escudos y estados).
- **Lo visual va aparte de la mecánica.** Cada ataque lleva su presentación en datos:
  - forma;
  - intensidad de 1 a 3;
  - impacto;
  - sacudida.

  Lo que no la lleve, la saca de su tipo y su categoría. Ningún ataque se queda sin nada.
- **Varios objetivos desde el principio:** uno, todos los rivales, el compañero o el campo, para el
  2 contra 2.
- **El golpe, en cinco tiempos:**

  | Tiempo | Duración |
  | --- | --- |
  | Preparación | 150-220 ms |
  | Ejecución | 200-400 ms |
  | Pausa del golpe | 50-80 ms |
  | Reacción | 150-220 ms |
  | Vuelta | 100-180 ms |

  Va con tres intensidades. La cámara no cambia de ángulo: solo se sacude, se acerca un poco y vuelve.
- **Cada tipo, con su forma y no solo su color** (tabla abajo).
- **Partículas propias, reutilizadas y con un tope.** Nada de librerías nuevas, de postprocesado ni de
  modelos nuevos de Meshy para esta fase.
- **Un laboratorio de combate** para probar cada ataque sin jugar.

## Revisión contra el análisis de ChatGPT (2026-12-15)

Proceso por proceso, medido en el código. ✅ cumple · ⚠️ a medias · ❌ no cumple. Lo que no cumple
cambia el plan de abajo.

| # | Lo que pide ChatGPT | Cómo está | Qué cambia |
| --- | --- | --- | --- |
| 1 | Motor → adaptador de eventos → presentación aparte, reutilizable en el online | ⚠️ El motor ya da eventos (`resolverTurno`, `src/core/combate.ts`) y nunca depende de la presentación. Pero la presentación vive dentro de `src/sistemas/combate/combate.ts` (2.774 líneas): cada paso de la cola es un cierre que mueve criaturas, cámara y textos a la vez | Mi corrección anterior («no hace falta un sistema nuevo») se quedaba corta. No hace falta otra cola, pero sí sacar la presentación a `src/sistemas/combate/presentacion/`: recibe un evento y devuelve pasos. La usarán el combate, el laboratorio y el espectador online. Va en la entrega 1, sin cambiar lo que se ve |
| 2 | Tres grupos de modelos: sin esqueleto, con esqueleto y defectuosos; mover «sus piezas» | ❌ Las 163 criaturas del juego (145 y 18 iniciales) son **una sola malla sin huesos ni clips**. La única con esqueleto, `inicial-infernal-3`, no tiene clips. No hay piezas que mover: solo el cuerpo entero | Riesgo: 8 movimientos de cuerpo rígido parecen de juguete. Alternativa que ChatGPT no propone: **deformar en el vértice** (TSL). Doblar, estirar, aplastar y ondular según la altura, para las 163 sin tocar los modelos y en WebGPU y WebGL2. Entra en la entrega 1 |
| 3 | La auditoría con 3 criaturas de prueba y su GLB | ❌ No las nombraba | Cuadrúpeda: Camwee (`public/modelos/criaturas/054-2.glb`, 2,2 m). Bípeda: Punchemo (`025-2.glb`, gorila). Voladora: Pitohui (`017-2.glb`, pájaro de pie; el vuelo, procedural) |
| 4 | Datos de presentación por ataque: familia, tipo, intensidad, velocidad, objetivo, impacto, sacudida, sonido, partículas y duración. Ninguno sin nada | ⚠️ Mi lista solo tenía forma, intensidad, impacto y sacudida | Se añaden velocidad, sonido, proyectil y duración. El objetivo sale de la mecánica, no se repite. Lo que falte, por tipo y categoría |
| 5 | Objetivos: uno, todos los rivales, varios, el compañero, todo el campo | ⚠️ El motor solo tiene `uno`, `rivales` y `propio` (`src/core/modelo.ts:56`) y prohíbe atacar a tu lado (`combate.ts:423`). En los datos, solo 3 ataques dan a los dos rivales | El efecto recibe una lista de objetivos, así que vale para los cinco. En combate real solo se prueban los tres que existen; los otros dos, en el laboratorio |
| 6 | El golpe en 5 tiempos, que a ×1,5 y ×2 se acorte **sin perder el impacto** | ❌ Yo decía «se aceleran solos». A ×2, la pausa de 50-80 ms baja a 25-40 ms: uno o dos fotogramas, y se pierde | La pausa del golpe se mide en tiempo real y nunca baja de 50 ms. El resto sí se acelera |
| 7 | Intensidad según lo visual, **no según el daño** | ⚠️ Hoy la sacudida sale del resultado: muy eficaz o crítico (`sacudirCamara`). Mi entrega 4 la iba a sacar de la potencia | Cada ataque lleva su intensidad en datos. Por defecto sale de la categoría y la potencia, marcada para revisar. El crítico y el muy eficaz solo suben un punto |
| 8 | Cámara: sacudida, acercamiento, un poco hacia el atacante y vuelta suave; sin cambiar de ángulo | ⚠️ Faltaba el desplazamiento hacia el atacante | Se añade |
| 9 | Partículas reutilizadas, con tope, materiales sencillos y pocas transparencias; nada de crear y destruir | ❌ Cada impacto crea 14 mallas, 14 geometrías y **un material nuevo** (`chispas`, `combate.ts:2535`). Las geometrías se liberan, pero los materiales se acumulan toda la sesión hasta cerrar el juego: una fuga pequeña que crece con cada golpe | Un único bloque de partículas instanciadas, reservado una vez, con un material por tipo. Ojo con lo que propone ChatGPT: en WebGPU los `Points` miden siempre 1 píxel, así que se usan cuadrados instanciados, que valen en los dos |
| 10 | Sonido por ataque e impacto, con volumen ajustable | ❌ Opciones solo tiene «Sonido: activado/silenciado» (`menu.ts:711`). Los efectos grabados son golpe, eficaz, poco eficaz, inicio de combate y evolución (`src/assets/efectos/`): nada por forma ni por tipo | Volumen de efectos y de música en Opciones (entrega 3). Sonidos por forma y por tipo: puedes ayudarme tú (abajo) |
| 11 | Laboratorio fuera de la versión publicada | ⚠️ Choca con cómo pruebas: tú juegas en la web publicada, no en local | Va publicado pero escondido tras `?laboratorio` y cargado aparte, así no pesa en el juego. Todo con teclado |
| 12 | Pruebas: independencia del motor, reproducción, interrupción, velocidad, área, varios objetivos, limpieza y modelos sin esqueleto | ⚠️ Yo tenía 3 de 8 | Se ponen las 8 (abajo). La de interrupción ya tiene base: cada paso deja las criaturas en su sitio al acabar (`combate.ts:1589`) |
| 13 | Rendimiento: FPS y llamadas de dibujo antes y después, con cuatro criaturas | ⚠️ Faltaba la medida de partida | Medida hoy, con dos criaturas: 14 llamadas de dibujo y 85.841 triángulos. Es WebGL2 por software, así que los FPS de aquí no valen. Criterio: con cuatro criaturas y efectos, como mucho 10 llamadas más y ningún material nuevo por golpe |
| 14 | La tabla de ataques, preparada **antes** de empezar | ❌ Yo la dejaba para el final, y tu revisión de los dudosos quedaba esperando a todo lo demás | Pasa a ser la entrega 0, de coste bajo. La revisas mientras hago las entregas 1 a 3 |
| 15 | Poca documentación: un registro de decisiones, no informes | ⚠️ Autocrítica: llevamos 4 informes en dos días | El combate vive solo en este archivo |
| 16 | Online en 3 capas: presencia, combate ajeno visto y combate propio con estado autoritativo | ⚠️ `DISENO.md` recoge las reglas, pero no quién manda en un 1 contra 1 | Sin servidor propio, lo que encaja con el motor determinista es esto: los dos ejecutan el mismo motor con la misma semilla y solo se mandan las acciones, con una huella del estado en cada turno para detectar si se desincronizan. El espectador necesita el punto 1 |
| 17 | No gastar Meshy en esta fase | ✅ Cero créditos | — |
| 18 | Una criatura con la secuencia completa antes de extender | ✅ Es la entrega 1 | — |

Correcciones que siguen en pie:

- **Los tipos son 17, no 15.**
- **Los ataques son 156, no 151:** 151 normales y 5 exclusivos (60 físicos, 66 mágicos y 30 de estado). Antes
  ponía 161: conté dos veces los exclusivos (corregido el 2026-12-15, al hacer la tabla).
- **Programo yo.** Las «3 o 4 semanas con tus 7 horas» mezclan tu tiempo con el mío: el límite real es el uso
  del plan, unas 3 o 4 sesiones.

## Las formas de cada tipo

| Tipo | Forma y movimiento | Color |
| --- | --- | --- |
| Común | golpe seco, polvo, estrella blanca | crema |
| Agua | gotas, burbujas, ondas | azul, turquesa |
| Tierra | polvo, ondas que recorren el suelo | ocre |
| Planta | hojas que giran, semillas, raíces | verde |
| Aire | espirales y líneas curvas | blanco, celeste |
| Eléctrico | descargas ramificadas en zigzag | amarillo |
| Hielo | cristales y escarcha | azul pálido |
| Infernal | brasas que suben y llamas | rojo, naranja |
| Lucha | ondas de choque | naranja, marrón |
| Mental | ondas concéntricas | violeta |
| Oscuridad | sombra que absorbe | negro, morado |
| Espectral | niebla translúcida | lila |
| Acero | chispas y esquirlas | gris |
| Roca | fragmentos angulares | gris, marrón |
| Ancestral | glifos y geometría | dorado |
| Bicho | motas, alas y enjambre | verde lima |
| Veneno | gotas, humo y burbujas | morado, verde ácido |

## Entregas

Cada entrega se publica y tú la puntúas.

| # | Qué | Coste |
| --- | --- | --- |
| 0 | La tabla de los 156 ataques, sacada de los datos: forma, intensidad y sonido, con los dudosos marcados para ti | bajo |
| 1 | Sacar la presentación de `combate.ts` (misma foto antes y después). El laboratorio (`?laboratorio`). Los 8 movimientos con deformación en el vértice, probados en Camwee, Punchemo y Pitohui | medio |
| 2 | El motor de efectos con partículas instanciadas y un tope, las 5 formas y los 2 añadidos, y una lista de objetivos | medio |
| 3 | Las 17 formas de tipo. La pausa del golpe con su mínimo, el acercamiento y el desplazamiento de cámara y el destello. El sonido por forma y el volumen en Opciones | medio |
| 4 | Aplicar tu revisión de la tabla y las 16 pruebas de aceptación | bajo |

**Pruebas automáticas:**

1. El mismo combate da el mismo resultado con efectos y sin ellos.
2. Cada movimiento y cada forma se reproducen y acaban.
3. Interrumpir o saltar a media animación deja cada criatura en su sitio.
4. A ×1,5 y ×2 todo se acorta menos la pausa del golpe, que no baja de 50 ms.
5. El ataque a los dos rivales crea un solo efecto de área, no dos.
6. Varios objetivos: un proyectil por objetivo, sin repetir partículas.
7. Limpieza: las partículas no pasan del tope y no se crea ningún material por golpe.
8. Ninguna criatura falla por no tener esqueleto (no lo tiene ninguna).

**Aceptación:**

- La lista de 16 pruebas de ChatGPT, en el laboratorio.
- Las llamadas de dibujo con cuatro criaturas, contra la medida de hoy (14 llamadas con dos).
- WebGPU y Safari solo se pueden ver en tu equipo.

## Estructura propuesta

```
src/sistemas/combate/presentacion/
  presentar.ts     evento del motor → pasos de la cola (lo único que conoce los eventos)
  movimientos.ts   los 8 movimientos, sobre el desplazamiento aparte de cada criatura
  deformar.ts      la deformación en el vértice (TSL)
  camara.ts        sacudida, acercamiento, hacia el atacante y vuelta
src/arte/efectos/
  particulas.ts    bloque instanciado con tope, un material por tipo
  formas.ts        contacto, proyectil, chorro, vertical, aura, campo e interacción
  tipos.ts         la forma y el color de los 17 tipos
src/data/presentacion-ataques.ts   los retoques de la tabla de los 156 (entrega 0; la regla, en src/core/presentacion.ts)
src/sistemas/combate/laboratorio.ts   ?laboratorio, cargado aparte
```

## Lo que puedes hacer tú (y me ahorra créditos)

1. **Prueba visual.** El laboratorio permite revisar los tres ejemplos sin avanzar la aventura.
2. **Esqueletos.** La comparación en `?animaciones` sigue separada de las pruebas de ataques.
3. **Ahora: corrige la tabla de formas por tipo** si algo no te convence.
4. **Cuando puedas, 14 sonidos cortos** (menos de 1,5 s; de Pixabay o CC0), uno por cosa:
   - proyectil: un silbido corto;
   - chorro: un chorro de un segundo;
   - vertical: un retumbo del suelo;
   - aura: una carga de energía;
   - campo: un brillo mágico;
   - curar;
   - drenar;
   - fuego: una llamarada;
   - agua: una salpicadura;
   - eléctrico: un chispazo;
   - hielo: un cristal que cruje;
   - viento: una ráfaga;
   - veneno: un burbujeo;
   - roca: piedras que caen.

   Súbelos aquí: https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos/ataques,
   cada uno con el nombre de su cosa (`proyectil.mp3`…). Sin ellos, uso sonidos hechos por código.
5. **Tras la entrega 0:** revisa los ataques marcados como dudosos.

## Entrega 0: la tabla de los 156 (2026-12-15)

Hecha. La presentación sale de una regla (`src/core/presentacion.ts`) y solo se escribe a mano lo que el
nombre pide y la regla no da (`src/data/presentacion-ataques.ts`, 55 retoques). La prueba
`tests/presentacion.test.ts` comprueba que ninguno se queda sin nada y que esta tabla es la de los datos.

**La regla:**

- **Forma.** Los climas son campo. Los físicos, contacto. Los mágicos, la forma de su tipo (agua, aire,
  eléctrico, hielo e infernal, chorro; tierra, vertical; común, lucha, mental, oscuridad, acero y ancestral,
  aura; el resto, proyectil). Los de estado: curar, protegerse y escudos son interacción; subirse algo, aura;
  un estado alterado al rival, interacción, y bajarle algo, un aura que intimida.
- **Gesto de quien ataca.** Contacto, embestida; vertical físico, salto; sobre sí mismo, sacudida; lo demás,
  preparación.
- **Intensidad.** Poder de 110 o más, 3; de 60 a 109, 2; el resto y los de estado, 1; los climas, 2. De ella
  salen el tamaño, la sacudida, la pausa del golpe y lo largo de cada uno de los cinco tiempos.
- **Sonido.** Lo de contacto, los golpes grabados. Curar, su sonido. Los tipos con sonido propio (fuego, agua,
  eléctrico, hielo, viento, veneno y roca), el suyo. Lo demás, el de su forma. Son los 14 de «Lo que puedes
  hacer tú»; sin ellos, hechos por código.
- **A quién alcanza** sale de la mecánica: uno, los rivales (un solo efecto de área), sí mismo o el campo.
- **Drenar** no cambia la forma: la entrega 2 le añade la vuelta de la vida a quien ataca, como capa aparte.

**Los 13 dudosos, decididos (autor, 2026-12-15):** Pálpito se concentra con un destello mental antes de embestir,
y Tagoror pasa a una onda dorada (el aura de Ancestral). Los otros 11 se quedan como estaban. Si alguna fila no te
cuadra al verla, dime su nombre y lo que quieres.

<!-- tabla de ataques: la escribe tests/presentacion.test.ts -->

**Los 162, por forma:** contacto 46, aura 25, interacción 16, proyectil 25, chorro 17, vertical 28, campo 5.

### Todos

Gesto: lo que hace quien ataca. Int.: intensidad de 1 a 3. Sobre: a quién alcanza. ⚠️: dudoso.

| Ataque | Tipo | Categoría | Forma | Gesto | Int. | Sobre | Sonido |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Topetazo | Común | Físico | contacto | embestida | 1 | uno | golpe |
| Dentellada | Común | Físico | contacto | embestida | 1 | uno | golpe |
| Silbo | Común | Mágico | aura | preparación | 1 | uno | aura |
| Testarazo | Común | Físico | contacto | embestida | 2 | uno | golpe |
| Peso muerto | Común | Físico | contacto | salto | 2 | uno | golpe |
| Algarabía | Común | Mágico | aura | preparación | 2 | uno | aura |
| Arremetida | Común | Físico | contacto | embestida | 3 | uno | golpe |
| Estruendo | Común | Mágico | aura | preparación | 3 | uno | aura |
| Arrancada | Común | Físico | contacto | embestida | 1 | uno | golpe |
| Mirada fija | Común | Estado | aura | preparación | 1 | los rivales | aura |
| Barrito | Común | Estado | aura | preparación | 1 | los rivales | aura |
| Caparazón | Común | Estado | interacción | sacudida | 1 | sí | aura |
| Rodela | Común | Estado | interacción | sacudida | 1 | sí | aura |
| Respiro | Común | Estado | interacción | sacudida | 1 | sí | curar |
| Chapoteo | Agua | Físico | contacto | embestida | 1 | uno | golpe |
| Remojón | Agua | Mágico | proyectil | preparación | 1 | uno | agua |
| Ola de cresta | Agua | Físico | contacto | embestida | 1 | uno | golpe |
| Marejada | Agua | Mágico | chorro | preparación | 1 | uno | agua |
| Golpe de mar | Agua | Físico | contacto | embestida | 2 | uno | golpe |
| Resaca | Agua | Físico | contacto | embestida | 2 | uno | golpe |
| Pleamar | Agua | Mágico | vertical | preparación | 2 | uno | agua |
| Mar de fondo | Agua | Mágico | vertical | preparación | 3 | uno | agua |
| Remanso | Agua | Estado | interacción | sacudida | 1 | sí | curar |
| Aguacero | Agua | Estado | campo | preparación | 2 | el campo | agua |
| Arenazo | Tierra | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Pisotón | Tierra | Físico | vertical | salto | 1 | uno | vertical |
| Polvareda | Tierra | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Terronazo | Tierra | Físico | proyectil | preparación | 2 | uno | proyectil |
| Molienda | Tierra | Físico | contacto | embestida | 2 | uno | golpe |
| Temblor | Tierra | Mágico | vertical | preparación | 2 | los rivales | vertical |
| Socavón | Tierra | Físico | vertical | salto | 3 | uno | vertical |
| Compactar | Tierra | Estado | interacción | sacudida | 1 | sí | aura |
| Calima | Tierra | Estado | campo | preparación | 2 | el campo | campo |
| Latigazo de musgo | Planta | Físico | contacto | embestida | 1 | uno | golpe |
| Varazo | Planta | Físico | contacto | embestida | 2 | uno | golpe |
| Esporas de hoja | Planta | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Savia de drago | Planta | Mágico | chorro | preparación | 2 | uno | chorro |
| Piñazo | Planta | Físico | proyectil | preparación | 2 | uno | proyectil |
| Monteverde | Planta | Mágico | vertical | preparación | 2 | uno | vertical |
| Laurisilva | Planta | Mágico | vertical | preparación | 3 | uno | vertical |
| Sopor | Planta | Estado | interacción | preparación | 1 | uno | aura |
| Ráfaga | Aire | Mágico | chorro | preparación | 1 | uno | viento |
| Picado | Aire | Físico | contacto | salto | 1 | uno | golpe |
| Ventolera | Aire | Mágico | chorro | preparación | 1 | uno | viento |
| Hoz de viento | Aire | Físico | proyectil | preparación | 2 | uno | viento |
| Caída del guirre | Aire | Físico | contacto | salto | 2 | uno | golpe |
| Alisio | Aire | Mágico | chorro | preparación | 2 | uno | viento |
| Picado en barrena | Aire | Físico | contacto | salto | 3 | uno | golpe |
| Aletazo | Aire | Físico | contacto | embestida | 1 | uno | golpe |
| Revoloteo | Aire | Estado | aura | sacudida | 1 | sí | viento |
| Chispa | Eléctrico | Mágico | proyectil | preparación | 1 | uno | electrico |
| Calambrazo | Eléctrico | Físico | contacto | embestida | 1 | uno | golpe |
| Descarga | Eléctrico | Mágico | chorro | preparación | 1 | uno | electrico |
| Arco voltaico | Eléctrico | Mágico | chorro | preparación | 2 | uno | electrico |
| Latigazo eléctrico | Eléctrico | Físico | contacto | embestida | 2 | uno | golpe |
| Tormenta seca | Eléctrico | Mágico | vertical | preparación | 2 | uno | electrico |
| Relámpago | Eléctrico | Mágico | vertical | preparación | 3 | uno | electrico |
| Calambre | Eléctrico | Estado | interacción | preparación | 1 | uno | electrico |
| Electrizarse | Eléctrico | Estado | aura | sacudida | 1 | sí | electrico |
| Escarcha | Hielo | Mágico | chorro | preparación | 1 | uno | hielo |
| Carámbano | Hielo | Físico | vertical | preparación | 1 | uno | hielo |
| Aliento gélido | Hielo | Mágico | chorro | preparación | 1 | uno | hielo |
| Granizada | Hielo | Mágico | vertical | preparación | 2 | uno | hielo |
| Alud | Hielo | Físico | vertical | preparación | 2 | uno | hielo |
| Helada negra | Hielo | Mágico | vertical | preparación | 2 | uno | hielo |
| Glaciación | Hielo | Mágico | vertical | preparación | 3 | uno | hielo |
| Pedrisco | Hielo | Estado | campo | preparación | 2 | el campo | hielo |
| Soplo de brasas | Infernal | Mágico | chorro | preparación | 1 | uno | fuego |
| Orejazo ardiente | Infernal | Físico | contacto | embestida | 1 | uno | golpe |
| Rescoldo | Infernal | Mágico | proyectil | preparación | 1 | uno | fuego |
| Cornada ardiente | Infernal | Físico | contacto | embestida | 2 | uno | golpe |
| Colada | Infernal | Físico | chorro | preparación | 2 | uno | fuego |
| Hoguera | Infernal | Mágico | vertical | preparación | 2 | uno | fuego |
| Lluvia de lava | Infernal | Mágico | vertical | preparación | 3 | uno | fuego |
| Tizne | Infernal | Estado | interacción | preparación | 1 | uno | fuego |
| Encorajinar | Infernal | Estado | interacción | preparación | 1 | uno | fuego |
| Solajero | Infernal | Estado | campo | preparación | 2 | el campo | fuego |
| Manotazo | Lucha | Físico | contacto | embestida | 1 | uno | golpe |
| Agarrón | Lucha | Físico | contacto | embestida | 1 | uno | golpe |
| Desafío | Lucha | Mágico | aura | preparación | 1 | uno | aura |
| Garabato | Lucha | Físico | contacto | embestida | 2 | uno | golpe |
| Cogida de cadera | Lucha | Físico | contacto | embestida | 2 | uno | golpe |
| Pique | Lucha | Mágico | aura | preparación | 2 | uno | aura |
| Levantada | Lucha | Físico | contacto | embestida | 3 | uno | golpe |
| Saludo del terrero | Lucha | Estado | aura | sacudida | 1 | sí | aura |
| Ensueño | Mental | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Pálpito | Mental | Físico | contacto | preparación | 1 | uno | golpe |
| Alarido | Mental | Mágico | aura | preparación | 1 | uno | aura |
| Tarantela | Mental | Mágico | aura | preparación | 2 | uno | aura |
| Corte de ilusión | Mental | Físico | contacto | embestida | 2 | uno | golpe |
| Ofuscación | Mental | Mágico | aura | preparación | 2 | uno | aura |
| Trance | Mental | Mágico | aura | preparación | 3 | uno | aura |
| Arrullo | Mental | Estado | interacción | preparación | 1 | uno | aura |
| Plegaria | Mental | Estado | aura | sacudida | 1 | sí | aura |
| Trastada | Oscuridad | Físico | contacto | embestida | 1 | uno | golpe |
| Emboscada | Oscuridad | Físico | contacto | embestida | 1 | uno | golpe |
| Mal de ojo | Oscuridad | Mágico | chorro | preparación | 1 | uno | chorro |
| Noche cerrada | Oscuridad | Mágico | aura | preparación | 2 | uno | aura |
| Colmillo sombrío | Oscuridad | Físico | contacto | embestida | 2 | uno | golpe |
| Penumbra | Oscuridad | Mágico | aura | preparación | 2 | uno | aura |
| Eclipse | Oscuridad | Mágico | vertical | preparación | 3 | uno | vertical |
| Chinchar | Oscuridad | Estado | interacción | preparación | 1 | uno | aura |
| Tiniebla | Oscuridad | Estado | interacción | preparación | 1 | uno | aura |
| Estela fantasma | Espectral | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Zarpa de bruma | Espectral | Físico | contacto | embestida | 1 | uno | golpe |
| Lamento | Espectral | Mágico | aura | preparación | 1 | uno | aura |
| Alma en pena | Espectral | Mágico | proyectil | preparación | 2 | uno | proyectil |
| Mano de bruma | Espectral | Físico | vertical | preparación | 2 | uno | vertical |
| Aparecido | Espectral | Mágico | vertical | preparación | 2 | uno | vertical |
| Más allá | Espectral | Mágico | vertical | preparación | 3 | uno | vertical |
| Poseer | Espectral | Estado | interacción | preparación | 1 | uno | aura |
| Manotazo de hierro | Acero | Físico | contacto | embestida | 1 | uno | golpe |
| Tajo | Acero | Físico | contacto | embestida | 1 | uno | golpe |
| Tañido | Acero | Mágico | aura | preparación | 1 | uno | aura |
| Naife | Acero | Físico | contacto | embestida | 2 | uno | golpe |
| Tapazo | Acero | Físico | contacto | embestida | 2 | uno | golpe |
| Fragua | Acero | Mágico | chorro | preparación | 2 | uno | chorro |
| Yunque | Acero | Físico | vertical | salto | 3 | uno | vertical |
| Coraza | Acero | Estado | interacción | sacudida | 1 | sí | aura |
| Polvo de picón | Roca | Mágico | proyectil | preparación | 1 | uno | roca |
| Rodada de piedra | Roca | Físico | contacto | embestida | 1 | uno | golpe |
| Lapillo | Roca | Mágico | proyectil | preparación | 1 | uno | roca |
| Cantazo | Roca | Físico | proyectil | preparación | 2 | uno | roca |
| Columna de basalto | Roca | Físico | vertical | preparación | 2 | uno | roca |
| Bomba volcánica | Roca | Mágico | vertical | preparación | 2 | uno | roca |
| Caída de roque | Roca | Físico | vertical | preparación | 3 | uno | roca |
| Desprendimiento | Roca | Estado | campo | preparación | 2 | el campo | roca |
| Eco antiguo | Ancestral | Mágico | aura | preparación | 1 | uno | aura |
| Tabona | Ancestral | Físico | contacto | embestida | 1 | uno | golpe |
| Petroglifo | Ancestral | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Ira ancestral | Ancestral | Mágico | aura | preparación | 2 | uno | aura |
| Magado | Ancestral | Físico | contacto | embestida | 2 | uno | golpe |
| Tagoror | Ancestral | Mágico | aura | preparación | 2 | uno | aura |
| Voz de los antiguos | Ancestral | Mágico | aura | preparación | 3 | uno | aura |
| Rito | Ancestral | Estado | aura | sacudida | 1 | sí | aura |
| Chirrido de élitros | Bicho | Mágico | aura | preparación | 1 | uno | aura |
| Tenaza de quitina | Bicho | Físico | contacto | embestida | 1 | uno | golpe |
| Enjambre | Bicho | Mágico | proyectil | preparación | 1 | uno | proyectil |
| Jején | Bicho | Mágico | proyectil | preparación | 2 | uno | proyectil |
| Mandíbula de escarabajo | Bicho | Físico | contacto | embestida | 2 | uno | golpe |
| Cochinilla | Bicho | Mágico | proyectil | preparación | 2 | uno | proyectil |
| Plaga de langosta | Bicho | Físico | chorro | preparación | 3 | uno | chorro |
| Hilo de seda | Bicho | Estado | proyectil | preparación | 1 | uno | proyectil |
| Savia tóxica | Veneno | Mágico | proyectil | preparación | 1 | uno | veneno |
| Espina de tunera | Veneno | Físico | proyectil | preparación | 1 | uno | veneno |
| Leche de tabaiba | Veneno | Mágico | chorro | preparación | 1 | uno | veneno |
| Ponzoña | Veneno | Mágico | proyectil | preparación | 2 | uno | veneno |
| Colmillo venenoso | Veneno | Físico | contacto | embestida | 2 | uno | golpe |
| Ciénaga tóxica | Veneno | Mágico | vertical | preparación | 2 | uno | veneno |
| Marea tóxica | Veneno | Mágico | chorro | preparación | 3 | uno | veneno |
| Toxina | Veneno | Estado | interacción | preparación | 1 | uno | veneno |
| Caja radiactiva | Veneno | Estado | vertical | preparación | 1 | uno | veneno |
| Escudo de plomo | Roca | Estado | interacción | sacudida | 1 | sí | roca |
| Lixiviación | Veneno | Físico | chorro | preparación | 2 | uno | veneno |
| Espolón voltaico | Eléctrico | Físico | contacto | embestida | 2 | uno | golpe |
| Zambullida eléctrica | Eléctrico | Físico | contacto | salto | 3 | uno | golpe |
| Mordida montañera | Agua | Físico | contacto | embestida | 2 | uno | golpe |
| Setas del delirio | Planta | Mágico | proyectil | preparación | 2 | uno | proyectil |
| Eco de brasas | Infernal | Mágico | proyectil | preparación | 2 | uno | fuego |
| Torbellino de ánimas | Tierra | Mágico | vertical | preparación | 2 | uno | vertical |
| Permafrost | Hielo | Mágico | vertical | preparación | 2 | uno | hielo |
| Glifo alado | Ancestral | Físico | contacto | embestida | 2 | uno | golpe |

<!-- fin de la tabla de ataques -->
