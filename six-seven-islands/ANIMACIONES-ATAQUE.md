# El combate visual: plan (2026-12-15)

Pedido del autor (2026-12-15): animaciones para los ataques, «2 o 3 para los de fuego, otras 2 o 3 para los
físicos…». Después pasó un análisis de ChatGPT con sus comentarios. Este plan junta las dos cosas,
corregido contra el código.

## Decidido (autor y ChatGPT; pendiente de su sí final)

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

## Lo que ya hay

Lo que ChatGPT llamaba «Fase 0» (auditoría) está hecho. Resultado:

- **El motor ya da los eventos y la presentación ya va aparte.**
  - `resolverTurno` (`src/core/combate.ts`) resuelve el turno entero y devuelve una lista de `Evento`
    (`usa`, `danio`, `falla`, `etapa`, `entrada`, `retirada`, `clima`, `protege`…).
  - `src/sistemas/combate/combate.ts` los pone en una cola de pasos (`encolar`, con `duracion`,
    `empezar`, `animar(t)` y sonido).
  - La pausa del golpe, por tanto, nunca puede tocar las reglas: el turno ya está calculado.
- **La velocidad ×1,5 y ×2 ya escala todo.** Es `ctx.tiempo.escala` (`src/sistemas/menu/velocidad.ts`),
  global, así que los efectos nuevos se aceleran solos.
- **Movimiento que ya existe:**
  - reposo: respiración del 2,5 % (`respira`);
  - preparación y embestida: el mismo para todos los ataques que no son de estado, incluidos los
    mágicos;
  - estado: un saltito;
  - al recibir: parpadeo, temblor y chispas del color del tipo;
  - con golpe muy eficaz o crítico: sacudida de cámara (trauma², tope 0,12).
- **Lo que falta:**
  - proyectil, chorro, vertical y aura;
  - la forma de cada tipo;
  - la pausa del golpe y el acercamiento de cámara;
  - salto, victoria y derrota;
  - reutilizar las partículas: hoy cada chispa crea su malla y su material (`chispas`), y eso hay que
    cambiarlo.
- **Esqueletos:**
  - las criaturas del combate no tienen clips: todo es procedural, sobre `extra` (un desplazamiento
    aparte de su sitio);
  - `AnimationMixer` solo se usa en el mundo y en el estudio;
  - la prueba de los 4 esqueletos de Meshy (`?animaciones`, `public/modelos/esqueletos/`) espera tu
    nota.

## Correcciones al análisis de ChatGPT

1. **No hace falta un sistema nuevo**: se amplía la cola que ya funciona y los efectos van a
   `src/arte/efectos/`. Rehacerla sería justo lo que su propio texto prohíbe.
2. **Los tipos son 17, no 15:** Común más 16. Su tabla se dejaba Bicho y Veneno.
3. **Los ataques son 161, no 151:** 156 normales y 5 exclusivos. Son 60 físicos, 66 mágicos y 30 de
   estado.
4. **El laboratorio, solo con teclado** (regla del 2026-11-08) y con la URL `?laboratorio`, como
   `?animaciones`. Nada de botones ni selectores con ratón.
5. **«15-25 horas, 3 o 4 semanas con tus 7 horas»** mezcla tu tiempo de probar con el de programar.
   - Programo yo.
   - El límite real es el uso del plan: unas 3 o 4 sesiones.
   - Tu parte es mirar y puntuar al final de cada entrega.
6. **La prueba de esqueletos de Meshy ya existe** (`?animaciones`): no hay que hacerla otra vez.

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
| 1 | El laboratorio (`?laboratorio`) y los 8 movimientos, probados con 3 criaturas: una de cuatro patas, una de dos y una voladora | medio |
| 2 | El motor de efectos con partículas reutilizadas, las 5 formas y los 2 añadidos, y varios objetivos | medio |
| 3 | Las 17 formas de tipo, la pausa del golpe, el acercamiento de cámara, el destello y el sonido por forma | medio |
| 4 | La tabla de los 161 ataques: forma e intensidad sacadas de los datos, con los dudosos marcados para ti | bajo-medio |

**Pruebas:**

- Que la presentación no cambia el resultado: el mismo combate con efectos y sin ellos.
- Que las partículas no pasan del tope y se liberan al acabar.
- Que todo ataque tiene una forma.

**Aceptación:**

- La lista de 16 pruebas de ChatGPT, en el laboratorio.
- Las llamadas de dibujo y los FPS con cuatro criaturas, antes y después.
- WebGPU y Safari solo se pueden ver en tu equipo.

## Lo que puedes hacer tú

1. **Ahora:** abre el juego con `?animaciones` y puntúa de 1 a 5 si los esqueletos de Meshy se ven bien.
   Si no compensan, todo será procedural (lo previsto); si sí, la entrega 1 los usa en las criaturas que
   los tengan.
2. **Ahora:** corrige la tabla de formas por tipo si algo no te convence.
3. **Tras la entrega 4:** revisa los ataques marcados como dudosos.
