# Isla 1: especificación de nivel

> **Guardada para la isla 6** (2026-11-10). Fue la isla 1 hasta que el autor decidió recorrer el
> archipiélago de este a oeste: la isla 1 es ahora Lanzarote (`ISLA-1.md`). El mapa sigue en
> `src/data/la-palma.ts` y lo vigilan las mismas pruebas; sus puertas, en `PUERTAS_LA_PALMA`.
>
> **Tamaño (autor, 2026-12-11): como Lanzarote y Fuerteventura**, unas 4.000-5.300 casillas pisables
> y 7-9 zonas. El plano de hoy tiene unas 2.200 en 5 zonas: hay que agrandarlo al construirla.

2026-11-08. Sale de la idea del autor. Lo marcado **Decidido** es suyo; lo marcado
**Propuesta** espera su sí antes de construirse. Mapa: `isla-1-mapa.svg`.

## Inspiración: La Palma

Se toman ideas del paisaje, no lugares copiados. Los nombres serán inventados (pendiente del
autor).

- **El centro:** una gran caldera y las cumbres, que no se cruzan. En su borde norte, las
  cúpulas blancas de un observatorio, que se ven desde casi toda la isla y sirven de referencia.
- **El sur:** volcánico, con tierra negra (picón), conos de volcán, viñas bajas y un drago.
- **El oeste:** un valle con plataneras y una plaza con laureles.
- **El norte:** bosque de laurisilva, con niebla, musgo, helechos y una cascada.
- **El este:** la capital, con casas de colores y balcones de madera, y el puerto.
- **Cuidado:** la erupción de 2021 destruyó casas de verdad. El volcán es paisaje; ni bromas ni
  drama con eso.

## El recorrido: la vuelta a la isla

Del sur al este rodeando las cumbres: 1 → 2 → 3 → 4 → 5.

### 1. Zona inicial (sur)

- **Decidido:**
  - Dos casas iguales, un árbol y un museo.
  - **Museo:** pequeño, con una persona en un ordenador y el doctor que da la inicial.
    - Tres estatuas de las iniciales en su tercera forma. Cada una cuenta la historia de su
      leyenda y contra quiénes luchaba.
    - Se elige una. Hasta elegir, no se puede pasar a la zona siguiente.
- **Propuesta:**
  - El árbol es un drago.
  - Una de las casas es la del jugador.
  - Una persona en la salida corta el paso hasta elegir.

### 2. Zona de combates (oeste)

- **Decidido:** estrecha y algo más larga, con 2 entrenadores y 3 manchas de encuentros. De sur
  a norte (autor, 2026-11-08):
  1. playa de arena negra junto al mar;
  2. la barrera gris, con un hueco y el entrenador obligatorio justo detrás;
  3. subida por una ladera de tierra con dos manchas de malpaís, una obligatoria y otra
     opcional;
  4. ya en llano, tierra con la hierba obligatoria.
  - Alguna hierba obligatoria y algún combate obligatorio, como en Leyendas de Iberia.
- **Decidido:** el malpaís volcánico hace de hierba en algunas zonas. Valdrá también para las
  playas. Tiene que quedar claro que es zona de encuentros (ver «Terreno de encuentros»).
- El segundo entrenador es opcional, en el llano.

### 3. Pueblo (valle del oeste)

- **Decidido:**
  - Pequeño, con refugio, dos casas, tienda y el anciano.
  - El paso al bosque se cierra hasta hablar con el anciano: «tu criatura aún no te escucha;
    en el bosque os perderíais».
- **Propuesta:** plaza con laureles y plataneras alrededor.

### 4. Bosque (norte)

- **Decidido:**
  - La típica zona de bosque del inicio del género, con criaturas flojas.
  - Laurisilva con niebla.
  - Criaturas de Bicho y Aire, con alguna de Veneno.
  - Algo más largo, con un entrenador más en el camino y una bifurcación a un claro sin salida
    con otro entrenador y un objeto (autor, 2026-11-08).
  - Pocas de Planta, o ninguna: es tipo de inicial y no debe regalarse pronto.
- **Propuesta:** un entrenador obligatorio a la salida.

### 5. Capital (costa este)

- **Decidido:**
  - Un poco de historia de los rivales: alguien te habla, sin combate. Dónde se combate contra
    ellos se decide más adelante.
  - El gimnasio es de tipo **Luz**: la isla de las estrellas, por el observatorio. Es neutro
    contra las tres iniciales.
  - Refugio, gimnasio (que se vea claramente que lo es), varias casas y el puerto.
  - El puerto lleva a la isla 2 cuando se vence al gimnasio.
- **Propuesta:**
  - El gimnasio, el edificio más grande y con el emblema de su tipo en la fachada.
  - Un faro en el puerto, que es la referencia de la capital en el plan aprobado.

## Reglas para todas las zonas

**Decidido** (como Leyendas de Iberia). Valen también para las cuevas y las zonas futuras. Las
vigilan pruebas automáticas que recorren el mapa:

- **Una zona con hierba obligatoria no se cruza sin pisar hierba alta.**
- **Un entrenador obligatorio no se puede esquivar:** su casilla y lo que ve cortan todos los
  caminos.
- **Cada paso cerrado** se abre solo con su condición: elegir la inicial, el anciano o el
  gimnasio.

## La inicial rebelde

- **Decidido:** al principio no hace mucho caso en los ataques. Deja de ser rebelde cuando un
  anciano del pueblo te cuenta más de su historia y te ayuda a conectar con ella.
- **Decidido:** desobedece en un 20 % de los turnos (2026-12-10: el autor lo bajó desde el 45 %,
  que había pedido del 40 al 50 %, porque había combates enteros sin hacer caso). Dura poco
  y tiene que notarse y molestar.
- **Decidido:** el paso al bosque se cierra hasta hablar con el anciano.
  - Cuando no obedece, la mitad de las veces usa otro de sus movimientos y la otra mitad se
    distrae y pierde el turno.
  - Sale un aviso: «No te hace caso…».
  - Lo decide el generador del combate, así que es reproducible y vale para el online.

## Terreno de encuentros

**Decidido:** además de la hierba alta, hacen de «hierba» el malpaís volcánico y, más adelante,
las dunas de playa.

**Propuesta:** todos comparten las mismas señales, para que se reconozcan sin aprenderlos uno a
uno:

- más altos y más oscuros que el suelo de alrededor;
- con un borde marcado;
- y se mueven al pisarlos (la hierba se mece; el malpaís suelta polvo o arenilla).

El suelo por el que se camina tranquilo es siempre más claro y liso.

## Cámara y paisaje

La cámara de explorar sigue alta (unos 50°), para ver bien por dónde se camina: así se ve
sobre todo el suelo, como en los juegos del género. Corrección: con esa cámara, el
observatorio y el volcán **no** se ven desde casi toda la isla, como se dijo antes. El paisaje
se enseña de tres formas:

1. **En combate:** la cámara es baja y se combate sobre el terreno real, así que al fondo sale
   el paisaje de la zona. Se orienta para que salga su referencia: el volcán en el sur, el
   observatorio en el norte, el mar y el faro en la capital.
2. **Miradores**, como los de La Palma: en algunos puntos del camino la cámara baja despacio y
   enseña la vista. Al seguir andando, vuelve a su sitio.
3. **Al entrar en una zona por primera vez,** un plano corto de presentación de unos dos
   segundos.

Los acantilados de las cumbres bordean el camino y se ven en el borde de arriba de la
pantalla.

## Captura

**Decidido:**

- Una barra con una flecha que va y viene, y tres zonas: gris, blanca y una verde pequeña.
- Se pulsa Espacio para pararla.
- Ninguna zona asegura la captura: solo la hacen más o menos fácil.

**Propuesta:** la zona multiplica la probabilidad base. Gris ×1, blanca ×1,5 y verde ×2,5.

## Decisiones técnicas (las toma Claude)

- **La isla es un único mapa por casillas, dividido en zonas.** Cada zona tiene su nombre, su
  tabla de aparición y su música. La cámara sigue al jugador sin cortes entre zonas.
- **Los interiores** (museo, casas, refugio, tienda, gimnasio) son dioramas pequeños aparte. Se
  entra por la puerta con un fundido.
  - **Hechos el 2026-11-08** (`src/data/interiores-isla1.ts` y `guion-isla1.ts`).
  - Se entra andando hacia el edificio desde su puerta, no al pasar por delante, y se sale
    andando hacia el sur por la alfombra.
  - Las casas comparten una sala, y los dos refugios otra; la del jugador es la primera casa de
    la zona inicial.
  - Los diálogos se pasan con E, Enter o Espacio.
  - Elegir una estatua del museo fija la inicial y abre la zona inicial; hablar con el anciano
    abre el bosque.
  - Las estatuas son provisionales hasta que lleguen las de Meshy.
  - La partida empieza dentro de casa, y arriba a la izquierda siempre se ve el objetivo: el
    museo, después el anciano y después la capital.
  - Las preguntas empiezan en «No», para no elegir la inicial sin querer machacando la tecla.
  - Al hablar, la cámara se acerca y sube a 72° para que el jugador no tape a quien le habla.
- **Los mapas se escriben como texto**, una letra por casilla, como en Leyendas. Así se leen y
  se prueban fácilmente.
- **Alturas por casilla,** en escalones. Entre dos casillas que se pisan nunca hay más de un
  escalón: las laderas son suaves y los cortados solo están donde no se anda. La playa y la
  zona inicial están a 0, el pueblo a 4, el bosque baja de 4 a 1 hacia el este y la capital
  está a 1.

## Tamaños orientativos

| Zona | Casillas (ancho × fondo) |
| --- | --- |
| 1. Zona inicial | 24 × 18 |
| 2. Zona de combates | 15 × 44 |
| 3. Pueblo | 28 × 22 |
| 4. Bosque | 48 × 26 |
| 5. Capital | 34 × 28 |

## Qué del plan aprobado no está en esta idea

**Pendiente del autor.** El plan anterior de la isla 1 incluía:

- la base del equipo enemigo,
- un combate 2 contra 2 contra una pareja de entrenadores,
- una ruta costera,
- y recados.

**Propuesta:**

**Decidido** (el autor aceptó la propuesta, 2026-11-08):

- En la isla 1, los rivales solo hablan. Los combates contra ellos se colocan más adelante.
- El 2 contra 2 no va en esta isla: llegará más adelante.
- Un recado pequeño en el pueblo.
- La ruta costera se queda fuera.

## Plan de construcción

Cada paso deja algo jugable y con pruebas.

1. **El mapa de la isla en texto**, con las pruebas de las reglas: hierba obligatoria,
   entrenadores ineludibles, pasos cerrados y que todo se conecta.
   - **Hecho (2026-11-08):** `src/data/isla1.ts`, la lógica en `src/core/mundo.ts` y 23 pruebas
     en `tests/mundo.test.ts`.
   - Dibujo para revisar: `node herramientas/mapa.ts` escribe `isla-1-casillas.svg`.
2. **Maqueta jugable con formas simples (F05):** recorrer la isla entera con el teclado, con
   colisiones, la cámara de diorama, el cambio de zona y los pasos cerrados.
   - **Hecho (2026-11-08):** subsistemas `entrada`, `partida`, `mundo`, `personaje`, `camara` e
     `interfaz`; un bot cruza la isla con la lógica del juego. `?abrir=todo` abre los pasos.
3. **Interiores y diálogos (F15):** museo, estatuas, elección de la inicial (F14) y anciano.
4. **Encuentros, combate y captura (F06–F08)**, con criaturas provisionales, y la rebeldía.
5. **Entrenadores (F16), refugio (F09), tienda (F17) y guardado (F10).**
6. **Arte del mundo (F11 y F22):**
   - kits CC0 repintados con la paleta;
   - piezas protagonistas de Meshy: el museo, el gimnasio, el refugio y el faro.
