# El combate visual: plan (2026-12-15)

**Aprobado por el autor el 2026-12-15**, después de lo corto de la Liga y los pueblos y antes del online.

Pedido del autor (2026-12-15): animaciones para los ataques, «2 o 3 para los de fuego, otras 2 o 3 para los
físicos…». Después pasó un análisis de ChatGPT con sus comentarios. Este plan junta las dos cosas,
corregido contra el código.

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
- **Los ataques son 161, no 151:** 156 normales y 5 exclusivos (60 físicos, 66 mágicos y 30 de estado).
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
| 0 | La tabla de los 161 ataques, sacada de los datos: forma, intensidad y sonido, con los dudosos marcados para ti | bajo |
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
src/data/presentacion-ataques.ts   la tabla de los 161 (entrega 0)
src/sistemas/laboratorio/          ?laboratorio, cargado aparte
```

## Lo que puedes hacer tú (y me ahorra créditos)

1. **Ahora, la segunda opinión de ChatGPT.** Me pidió que le lleváramos tres cosas: el informe, una captura del
   combate actual y la estructura de carpetas. Las tres están aquí: este archivo, con la revisión y la
   estructura, y la foto, que te paso en el chat. Pégale este archivo y la foto. Lo que te conteste,
   pásamelo antes de la entrega 1.
2. **Ahora: `?animaciones`, de 1 a 5.** Ahora la pregunta es más pequeña. Ninguna de las 163 criaturas tiene
   esqueleto, así que todo irá con movimiento procedural. Tu nota solo decide si vale la pena ponérselo a
   unas pocas especiales (las iniciales finales y las legendarias). Eso lo harías tú en Meshy: según su
   documentación, el esqueleto de humanoides y cuadrúpedos es gratis.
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
