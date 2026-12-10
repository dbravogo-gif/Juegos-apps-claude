# Six-seven islands: Guía de arte

- **Concepto visual en una frase:** un archipiélago de juguete bajo el sol de la tarde, con
  criaturas blanditas y de colores vivos.
- **Referencias de sensación** (no se copian):
  - las maquetas y los dioramas de modelismo,
  - las fotos con efecto *tilt-shift*,
  - los juguetes de vinilo de formas suaves,
  - el material del portfolio 2025 de Bruno Simon (licencia MIT; ver la skill `juego-3d`).
- **El elemento memorable:** las criaturas. Llevan los colores saturados de su tipo sobre un
  mundo de tonos tranquilos. La audacia va solo en ellas; el resto acompaña.

## Paleta

No se improvisan colores.

| Nombre | Hex | Uso |
| --- | --- | --- |
| Hierba menta | `#7ED6A5` | Primario: terreno y vegetación |
| Arena caramelo | `#E8B878` | Secundario: caminos, playas y madera |
| Acento coral | `#FF6B6B` | Acento, solo para lo importante: objetivos, objetos y el botón principal |
| Sombra lavanda | `#6B7BB8` | Sombra: tiñe las sombras, que nunca son negras |
| Cielo melocotón | `#FFD8B0` | Niebla y cielo cerca del horizonte |
| Agua turquesa | `#259AB1` | Mar y ríos. Oscurecida el 2026-11-11 a petición del autor; antes, `#3CC8D8` |

- **Derivados** (en `src/arte/paleta.ts`, mezclas de los de arriba): hierba honda `#5BBF8A`,
  madera tostada `#B98A5A`, piedra lavanda `#A9AFD6`, espuma `#E9FBF7`, crema `#FFF4E0`, ojo
  `#2B2340` y el relleno del cielo `#C4C6F2`.
- **Criaturas:** el color principal de cada una es el de su tipo. Se partió de los 15 colores de
  `leyendas-de-iberia/src/data/tipos.ts` y se ajustó su luminosidad en la prueba de arte (F04),
  en OKLCH, conservando el tono.
  - **Criterio:** contraste de valor con la hierba menta (L ≈ 0,81), para que se lean en gris
    al explorar. Los tipos de tono medio, a L 0,54–0,66; los claros, a 0,86–0,94.
  - **Lo aprendido:** aclararlos «para el sol de tarde» (L 0,68–0,72) los fundía con la hierba
    en gris. Los de Leyendas ya estaban casi en su sitio.
  - Común, acero y oscuridad son casi grises: se distinguen poco entre sí. Decisión pendiente
    del autor si molesta (por ejemplo, Común hacia un beige cálido).

| Tipo | Color | Tipo | Color | Tipo | Color |
| --- | --- | --- | --- | --- | --- |
| Común | `#A9A39F` | Eléctrico | `#FFC83E` | Roca | `#94775C` |
| Agua | `#3A81F5` | Hielo | `#8BF1FF` | Oscuridad | `#504C47` |
| Tierra | `#A96A17` | Infernal | `#E4312E` | Espectral | `#7C39ED` |
| Planta | `#1FA74E` | Mental | `#ED499A` | Acero | `#91A0B5` |
| Aire | `#96DCFF` | Bicho | `#6AA706` | Ancestral | `#BC5B18` |
| Veneno | `#A31DB0` | | | | |

Plasma se fundió en Eléctrico y entraron Bicho y Veneno (2026-11-08), con el mismo criterio
de luminosidad.
- **Interfaz:** fondos crema, texto oscuro cálido y el acento coral solo en la acción
  principal.

## Formas por papel

Cada una se distingue por la silueta a la distancia de juego.

- **Jugador:** una figurita de juguete con la cabeza grande (proporción 1:2), siluetada por un
  contraluz cálido. La ropa lleva los colores que elige el jugador.
- **Criaturas:**
  - Redondas y blandas: cuerpos de esfera, cápsula, pera o gota, con ojos grandes y brillantes.
  - El tipo se lee por el color y por una pieza característica: llama, hoja, aleta, cristal…
  - La evolución se lee por el tamaño y por las piezas: la segunda forma añade crestas o
    cuernos, y la tercera es más grande y más angulosa.
  - **Las de Meshy llevan su luz pintada en la textura** y se dibujan sin la luz del juego:
    se ven igual en cualquier sitio, como en el visor de Meshy, sin ajustar luces por escena
    (autor, 2026-11-10). Proyectan sombra en el suelo. Si alguna parece una pegatina sobre el
    diorama, se le añade un contorno o un brillo de borde; no antes.
- **Peligros:**
  - La hierba alta es más alta, más oscura y se mece de otra manera.
  - El equipo enemigo viste formas angulosas.
  - La línea de visión de los entrenadores, en rojo, solo se ve en el modo desarrollador (autor,
    2026-11-19): jugando, que te vean es una sorpresa.
- **Recompensas:** objetos redondos con brillo propio. Las criaturas casi perfectas, visibles en
  la hierba, despiden un destello sutil.
- **Mundo:**
  - Bloques biselados con los bordes redondeados, como piezas de juguete.
  - La isla tiene un canto visible que cae al mar: eso es lo que la hace diorama.

## Modelos del mundo

Kit canario del 2026-11-08, aprobado por el autor:
- estilo de juguete redondeado;
- unas pocas piezas que se repiten por toda la isla;
- todo por código, y lo que no le guste lo rehace él con Meshy.

Se revisan de cerca en `?catalogo` (plantas, rocas y muro) y `?catalogo=edificios`; con
← →, la cámara se acerca a cada pieza.

- **Cómo se hacen:** geometrías con color por vértice y un solo material, con variantes por
  semilla (`montaje.ts`). Cada variante es una llamada de dibujo más por trozo de la isla, así
  que hay pocas.
- **Cada isla elige** por zona el estilo de sus casas, sus árboles y la flora de sus rocas, y
  por isla los colores del suelo y de las cumbres (`DefZona` y `DefIsla` en `core/mundo.ts`).
- **Casas** (`canario.ts`):
  - **Lanzarote** (zona inicial y La Geria de la isla 1): blanca, de una planta, lisa, con zócalo
    y carpintería verde o azul, azotea con pretil y la chimenea redonda con su sombrerete.
  - **De balcones blanca** (capital de la isla 1): como la de balcones, con la fachada de cal,
    sin cantería en las esquinas y siempre con azotea. En Lanzarote no hay teja.
  - Las azoteas de Lanzarote son blancas (`azoteaBlanca`), algo más grises que el pretil para
    que se lea su forma.
  - **Rural** (La Palma: zona inicial y pueblo): blanca, de una planta, con muros redondeados, zócalo,
    cantería en las esquinas, carpintería verde, azul o de madera, contraventanas, macetas con
    geranios y tejado de teja curva, a veces con chimenea.
  - **De balcones** (capital): fachada de color, dos plantas y balcón de madera corrido con
    tejadillo. La mitad lleva teja y la otra mitad azotea con pretil, cuarto y depósito.
  - **El refugio y la tienda se reconocen desde la cámara** (autor, 2026-11-19: «poco marcados»).
    Llevan la carpintería, el zócalo y el pretil de su color: coral el refugio, azul la tienda.
    En la azotea, un emblema pintado en blanco sobre un disco de su color: un corazón el refugio
    y una cesta la tienda (dibujo propio). Encima del pretil, un letrero redondo con el mismo
    emblema. La tienda conserva su toldo a rayas y sus cajas. El bar es una tienda por fuera, pero
    sin sus colores.
  - **Provisionales hasta que el autor los haga con Meshy:**
    - el museo, una casa de una planta del estilo de su zona, con un pórtico de cuatro
      columnas de cantería y frontón delante de la puerta;
    - el gimnasio, una casona de balcones con azotea y el emblema de su tipo pintado arriba: un
      volcán en el de Roca de Lanzarote (un sol en el de La Palma, por decidir);
    - el faro, una torre blanca con dos bandas rojas.
- **Plantas** (`kit.ts`):
  - **Laurel**, en el bosque. Los que tienen un camino justo al norte son bajos, para no tapar
    la última fila.
  - **Palmera canaria**, en las plazas y paseos.
  - **Platanera**, en las plantaciones (La Palma).
  - **Viña en su hoyo** de picón, con su muro en media luna (La Geria).
  - **Tunera**, la chumbera.
  - **Drago.**
  - **En las rocas (`#`), según la flora de la zona:**
    - en el secano, cardón, tabaiba y tunera;
    - en lo húmedo, tajinaste azul gigante, endémico de La Palma;
    - en el volcán, escorias, basalto y órganos.
  - **De aquí en adelante, como mucho 4 plantas nuevas** (autor, 2026-11-10).
- **Rocas y muros:** roca basáltica, órganos de basalto, escoria roja, lajas del malpaís y muro
  de piedra seca.
- **Coladas de lava** (no se pisan): lajas altas en negros y grises, sobre un escalón alto. El
  malpaís, que sí se pisa, es rojizo y de lajas bajas: así no se confunden (probador,
  2026-11-10).
- **Conos volcánicos** (`Q` en el mapa): cada grupo de casillas es un volcán a su medida, que
  sale de entre las coladas de las Montañas del Fuego.
- **Suelos de Lanzarote:** jable gris claro; playa dorada (`a`) con guijarros; picón negro en La
  Geria; en las Montañas del Fuego, el picón y la tierra con manchas negras, óxido y ocre, como
  en Timanfaya. Bajo una planta, el suelo es el de alrededor.
- **Objetos del suelo:** un frasco que flota y gira hasta que se recoge.
- **Interiores** (`data/generar-interior.ts`): uno por edificio, del tamaño de su fachada, con
  muebles según el tipo (casa, refugio, tienda, gimnasio o museo): camas, cocina, mesa, sofá,
  estanterías y plantas. En las casas de dos plantas, una escalera de madera con peldaños de canto
  claro, zancas, barandilla y el hueco oscuro arriba (autor, 2026-11-19: «no parecen escaleras»).
  En una de cada tres, juguetes delante (cubos, pelota y un osito) que no dejan subir; por las
  demás se sube a un dormitorio, con el hueco de la escalera y su barandilla. En el refugio y la
  tienda, la escalera es del personal: siempre tapada.
- **Silueta del jugador** cuando algo lo tapa: coral, que se ve sobre la cal y sobre el picón.
- **La compañera:** la inicial elegida va detrás del jugador, a 0,6 de alto (las personas, 1,25),
  con saltitos al andar.
- **Las estatuas del museo:** el modelo de cada inicial en piedra, con la luz del juego, sobre su
  pedestal, hasta que lleguen las esculturas del autor.

## Menús (autor, 2026-11-12)

- **Menú de pausa:** un degradado oscuro de izquierda a derecha, de menos a más transparente,
  que deja ver el juego. A la derecha, las opciones en una sola columna, como pastillas color
  crema; la elegida, blanca, con una franja coral y adelantada. A la izquierda, sobre lo oscuro,
  el contenido: el equipo en seis huecos, la ficha de una criatura, un objeto, el medallero, el
  mapa…
- **Equipo:** el menú de equipo de siempre, seis tarjetas en dos columnas (nombre, nivel, vida,
  estado y cuál sale primera). Al elegir una: Datos (estadísticas, experiencia, temperamento y
  movimientos), Mover (cambiarla de sitio) y Objeto (usarle algo del botiquín).
- **Mochila:** una mochila dibujada por código (`arte/mochila.ts`) cuyos bolsillos son sus
  secciones: la solapa, los objetos clave; el de delante, el botiquín; los laterales, los cubos y
  las técnicas. El elegido se pinta en coral y salta al cambiar; ← y → cambian de bolsillo. Si
  un día llega una mochila de Meshy, se cambia ahí sin tocar el menú.
- **Tienda y menús de su estilo** (confirmar una compra): todo transparente salvo las opciones, a
  la izquierda, con el título y la nota en etiquetas oscuras.
- **Medallas:** la pintadera de cada isla, el sello de barro de los antiguos canarios. Seis
  diseños propios por código (`arte/pintaderas.ts`): Lanzarote, un sol de triángulos;
  Fuerteventura, un damero; Gran Canaria, círculos y cruz; Tenerife, un triángulo con zigzag;
  La Gomera, cheurones, y La Palma, una espiral. Toman el estilo, no copian ninguna pieza (R8).
  Ganadas, en barro; sin ganar, en gris.

## Combate

- **En diagonal, como en los juegos del género** (autor, 2026-11-10): tu criatura en la esquina
  de delante a la izquierda y la rival en la del fondo a la derecha, giradas la una hacia la
  otra (la tuya, de tres cuartos de espaldas; la rival, de tres cuartos de frente).
- **Arena aparte** con la cámara quieta: un fondo pintado detrás (`src/assets/fondos/`) y las
  criaturas sin la luz del juego, cada una con una sombra suave. Sin plataformas 3D: tapaban el
  suelo pintado (autor, 2026-12-04).
- **Un fondo por paisaje** (autor, 2026-11-22), pintado por él: cada isla dice cuál usa cada zona
  (`fondos` en `src/data/islas.ts`). Sin el suyo, el exterior o el gimnasio de Lanzarote. La lista
  de los que faltan, con lo que se ve en cada uno, está en `src/assets/fondos/LEEME.md`.
- **Salida:** el cubo de captura cae girando en su plataforma, rebota una vez, tiembla y se
  abre en un destello de luz con chispas doradas, del que sale la criatura con un rebote
  (autor, 2026-11-10).
- **Cubos de captura** (`src/arte/cubos.ts`, `?catalogo=cubos`): la figura de Metatrón, con la
  red de 13 esferas y los cinco sólidos platónicos uno dentro de otro, con aristas gruesas y
  vértices redondos de juguete. El nivel va por color: blanco, verde, azul, rojo y morado. En la
  imagen va completo; al lanzarlo, solo el dodecaedro con el icosaedro macizo dentro.
- **Animaciones:** embiste al atacar, parpadea y tiembla al
  recibir, suelta chispas del color del tipo del ataque y se hunde al debilitarse. La vida baja
  con animación: verde, amarilla y roja.
- **Interfaz:** ficha de la rival arriba a la izquierda, la tuya a la derecha y abajo la caja
  de mensajes con los 4 ataques en 2 × 2, cada uno con su tipo y sus PP.
- **Charco verde** de El Golfo: agua verde, más alta que el mar.
- **Volcanes** en las cumbres (pequeños, juntos y a más de tres casillas de las zonas) y
  **nubes** solo sobre el mar del norte, para que no tapen: el paisaje ya no usa KayKit.
- **Luz sobre lo horizontal:** arriba les da el sol y el relleno, y los colores claros se queman
  hasta casi blanco. Azoteas y suelos llevan colores medios (`azotea`, `solPintado`).
- **De KayKit** (CC0, Kay Lousberg; `CREDITS.md`) solo quedan las personas, sin armas, a 1,25
  casillas de alto y animadas: jugador `Rogue`, anciano y doctora `Mage`, entrenadores y líder
  `Knight` y `Barbarian`, y el resto `Rogue_Hooded`.
  - Quaternius no se puede descargar desde la red de trabajo.
- **Personas, más adelante (F12):** gente normal y personalizable, sin pícaros ni magos
  (decisión del autor, 2026-11-08).
- **Silueta del jugador:** clara (espuma, al 70 %), y solo cuando algo le tapa el pecho. Lo
  calcula «personaje» con la altura de lo que hay en las casillas al sur, entre él y la cámara.
  Encendida siempre, se pintaba sobre el propio jugador.
- **Con Meshy (el autor):** los edificios singulares que quiera, las tres estatuas del museo y
  las criaturas.
- **Cambiar una pieza del kit por un modelo de Meshy:**
  - El modelo se pasa por un normalizador:
    - lo pone a la escala de la pieza y con la base a ras de suelo;
    - le quita la luz pintada de su textura y le pone nuestro material;
    - ajusta sus colores a la paleta.
  - **Una pieza que sale pocas veces** (el drago, un edificio) es casi cambiar una por otra. Basta
    con unos 5.000 a 8.000 polígonos.
  - **Una que se repite en cada casilla** (el malpaís, unas 150 a la vista) tiene que ser ligera,
    unos 300 triángulos. Hay dos caminos:
    - reducir el modelo de Meshy;
    - mejor: usarlo como 2 o 3 rocas grandes de lava sueltas, de 1.000 a 1.500 polígonos, y dejar
      las lajas por código como suelo.
  - Con Meshy gratis, la licencia es CC BY: se cita en `CREDITS.md`.

## Generador de criaturas

Es el mayor riesgo del proyecto: 200 criaturas sin artistas. Su calidad se decide en la prueba
de arte, antes de construir contenido.

- **Una ficha de datos por criatura** combina un kit de piezas:
  - cuerpo, cabeza opcional y ojos (siempre);
  - orejas, cuernos, aletas, alas, cola y extremidades;
  - un patrón de manchas, rayas o degradado;
  - y el color del tipo más uno secundario.
- **Las evoluciones reutilizan la ficha base:** más escala, más piezas y formas más angulosas.
- **Animación procedural** de cada pieza, sin esqueleto:
  - reposo (respirar, con *squash and stretch*),
  - ataque,
  - recibir un golpe,
  - debilitarse.
- **Hecho en F04** (`src/sistemas/criaturas/`):
  - Kit: cuerpo (esfera, cápsula, pera o gota), cabeza, ojos con dos brillos fijos, boca
    (sonrisa o colmillos), mejillas, tripa, orejas, cuernos, copete (hoja, llama, aleta o
    cristal), aletas, brazos, patas, cola (punta, aleta u hoja) y cresta en el lomo. Patrones:
    liso, manchas, rayas y degradado, pintados por fragmento (nítidos de cerca, sin texturas).
  - Falta: alas. Se añaden cuando una especie las pida.
  - Las piezas se fusionan por «hueso» (cuerpo, cabeza, ojos, copete, cola y dos apéndices):
    como mucho 7 mallas por criatura.
  - La evolución se deriva con `evolucionar(base, cambio)`: crece, gana angulosidad y piezas, y
    hereda forma, colores y patrón. En la prueba, la forma 2 de Planta añade hojas a los lados,
    una corona de tres hojas, cresta y brazos.
  - Para revisar las animaciones: `?lento=0.1`.
- **Plan B:** paquetes CC0 de monstruos animados, con la licencia comprobada y apuntada en
  `CREDITS.md`.
- **Plan C:** criaturas ilustradas en 2D dentro del mundo 3D.

## Luz

- **Luz principal:** un sol de tarde, cálido (`#FFE2B8`, intensidad 2,3), que entra de lado a
  unos 48°. A 35°, las casas de KayKit tapaban media calle con su sombra.
  - El relleno es la luz del cielo, azul lavanda (`#C4C6F2`, intensidad 1,5). Es lo único que
    queda en la sombra, así que es lo que la tiñe.
  - Un contraluz cálido separa al jugador y a las criaturas del fondo.
- **Mapeo tonal y exposición:**
  - Mapeo tonal neutro (`NeutralToneMapping`), que respeta los colores de la paleta mejor que el
    ACES.
  - La exposición se ajusta en partida, no en la pantalla de título.
- **Brillo (*bloom*):** solo en lo emisivo y sutil: el faro, el destello de las casi perfectas y
  los efectos de los ataques.

## Materiales

- Un material base compartido, con la receta de la skill `juego-3d`: mate, como de plástico o
  arcilla, con el color de la paleta.
- Sombras de color lavanda.
- Rebote del color del suelo.
- Niebla hacia el melocotón del cielo.
- Las criaturas tienen además un brillo especular suave, y los ojos un punto de luz fijo.
- **Valores de la prueba de arte** (`src/arte/material.ts`):
  - Mundo: sombra propia con `smoothstep(-0,02, 0,32)` sobre N·L, casi una banda.
  - Criaturas: `smoothstep(-0,3, 0,55)`, especular 0,14 con dureza 14 y contraluz 0,25. Con
    más especular y contraluz parecían de gelatina.

## Escala y cámara

- **Explorar:**
  - Cámara alta, a unos 50°, con un campo de visión estrecho (unos 30°). Ángulo alto con lente
    larga: así se ve una miniatura.
  - El jugador mide alrededor del 9 % del alto de la pantalla, unos 70 px en 1280 × 800
    (pantalla apaisada; el juego es solo para ordenador).
- **Interiores:** la cámara encuadra la sala entera, quieta.
- **Diálogos:** la cámara se acerca y sube a 72°, entre el jugador y quien habla. A 50°, el
  jugador, que habla desde el sur, le tapaba.
- **Combate:** cámara más cerca, sobre el mismo terreno. Las criaturas ocupan entre un tercio y
  la mitad del alto.
- **Efecto *tilt-shift*:** desenfoque de profundidad real arriba y abajo. En la calidad baja,
  para ordenadores flojos, se simula con niebla por distancia y un degradado de color en los
  bordes, que cuesta casi nada.
- **Qué detalle se ve a esa distancia:**
  - Explorando, solo siluetas y grandes manchas de color.
  - Las caras y los patrones de las criaturas solo cuentan en combate.
  - Lo que queda más pequeño es ruido.

## Escala de las criaturas (2026-11-17)

Que un renacuajo no sea del tamaño de un dragón (autor).

- **Cada criatura tiene su altura en metros**, en el plan (`PLAN-CRIATURAS.md`, columna «Altura»).
  Las decide Claude (las de lámina, de la lámina); el autor no las toca y avisa al probar si
  alguna está mal (autor, 2026-11-17). Una evolución nunca es más baja que la forma anterior; lo
  comprueba `plan.py`.
- **No se dimensiona en Meshy.** El juego mide cada modelo y lo escala al cargarlo
  (`figuraCriatura`, en `src/arte/criaturas3d.ts`), así que el tamaño que salga de Meshy da igual.
- **Hecho (2026-11-17)** en `src/arte/escala-criaturas.ts`, con sus pruebas: una de 0,6 m se ve al
  tamaño de siempre, y la escala va de 0,85 a 3,2 veces ese tamaño en la rival y a 2,2 en la tuya,
  que está delante y taparía a la rival (el mínimo era 0,6; D7, 2026-12-04: las de 0,3 m se veían
  muy pequeñas; el máximo era 2 en las dos, y Levarok, de 4 m, salía como rival casi del alto de tu
  Nageel de 0,4 m; autor, 2026-12-10). Sin altura, no cambia.
- **La diferencia se comprime**, para que las dos criaturas de un combate se vean bien:
  - el tamaño en pantalla va con la altura elevada a 0,6 (era la raíz cuadrada): una de 0,4 m
    frente a una de 4 m se ve 1 a 3,7, en vez de 1 a 10;
  - con un mínimo y un máximo, para que la pequeña no desaparezca y la grande quepa en el plano.
- **Solo te sigue la inicial** (autor, 2026-11-17), con la misma compresión respecto al jugador.
  Así no hay problemas de escala con las criaturas muy grandes. Mide al menos 0,65, algo más de
  media persona (D7, 2026-12-04: con 0,49 apenas se veía).

## Evolución (2026-11-19)

Propia, no la del género (R8). De la idea común se quedan la anticipación, el latido y el
destello. Lo nuestro (revisado con el probador y el autor):
- **fondo blanco roto** y una **isla flotante según el tipo principal** de la forma nueva
  (`sistemas/combate/escenario-evolucion.ts`; rehecha el 2026-11-19 porque al autor le pareció muy
  pobre la primera, de discos planos y confeti):
  - suelo con relieve y manchas de tres tonos (liso en el centro, para el Sello), canto en estratos
    tallados y un peñón que se afila hacia abajo, con luz y sombra, y peñascos que flotan al lado;
  - encima, lo de su tipo, sobre todo detrás de la criatura. Planta: briznas, flores, setas, raíces
    que cuelgan; Roca: columnas de basalto gris, peñascos y grietas; Agua: un foso alrededor del
    centro, con ondas, nenúfares y juncos; Infernal: agujas de lava, grietas encendidas y charquitos;
    Tierra: arena ondulada, piedras y matas secas; Hielo: nieve, cristales y carámbanos; Aire: nubes
    bajo el canto; los demás, cristales de su color o piedras;
  - lo que cae, alrededor de la criatura y con su peso: hojas que planean y se posan, piedras que
    rebotan y levantan polvo, gotas que salpican; las brasas, burbujas y motas suben;
  - la luz de abajo de la escena es la del suelo verde de la isla del juego: la isla lleva luz propia
    (más en las caras que miran abajo) para que el peñón no salga negro y verdoso;
  - los demás tipos, con su escenario (autor, 2026-11-20, con sus cambios; `decorados-evolucion.ts`):
    - Lucha: un terrero de lucha canaria; la criatura en la arena, con su borde de madera, y
      detrás las gradas con el público, que se levanta a oleadas, y banderines;
    - Veneno: ciénaga violeta oscura con charcos en los que nacen burbujas grandes que crecen y
      revientan;
    - Eléctrico: base metálica, fondo de tormenta, bobinas con arcos y rayos que caen detrás y,
      uno de cada tres, sobre la criatura, con un fogonazo y su restallido;
    - Acero: chapa con remaches, engranajes que giran y un martillo que golpea un yunque: chispas y
      el sonido del metal en cada golpe; tuercas que caen;
    - Mental: anillos grabados, prismas que orbitan por detrás y ondas mentales que salen de la
      criatura, tumbadas y de pie;
    - Espectral: losas viejas, faroles con llama azul, bruma y espectros que suben y bajan;
    - Oscuridad: el fondo empieza casi negro y se aclara mientras evoluciona; en la oscuridad,
      ojos brillantes que parpadean por todo el fondo;
    - Ancestral: un templo de seis columnas con frontón y sol de oro, escalinata, estatuas
      guardianas, braseros encendidos y ofrendas (ánforas, frutas y pétalos);
    - Bicho: el jardín con tallos altos, dos telarañas, un avispero con avispas y luciérnagas;
    - sin peñascos flotando en Veneno, Eléctrico, Mental, Espectral y Bicho (autor);
    - en el modo desarrollador, «Probar evolución» enseña el de cualquier tipo;
  - tras la revisión del probador (2026-11-19):
    - el Sello, al 78 %, cabe entero en el suelo liso;
    - las criaturas pequeñas se ven al menos de 1,15 de alto;
    - lo que cae no pasa por delante de la criatura;
    - el destello suma luz y lanza una onda por el suelo;
    - la forma nueva se ve 2,4 s antes de poder pasar;
    - Infernal (roca rojiza y lava), Aire (isla azulada y nubes con luz propia) y Común (corro de
      piedras y hierba seca) tienen más carácter;
- **el Sello de la historia se dibuja sobre la plataforma,** en claro: los trece círculos del cubo
  de Metatrón, que se tocan, y después las líneas que unen sus centros;
- **sin silueta** (autor, 2026-11-20): la criatura, tal cual, crece y mengua cinco veces, cada vez
  más deprisa, y cada vez que mengua la tapa una bola de luz blanca (con el borde del color del
  tipo); a la quinta se queda dentro y la bola crece;
- con el fogonazo, la bola revienta, el Sello sale despedido y la nueva sale de dentro; se ve casi
  dos segundos antes de poder pasar el mensaje;
- fuera de combate (almendrado o caramelo), se pasa del negro directamente a la evolución, sin ver
  la arena de combate (autor, 2026-11-20);
- textos propios: «¡El Sello reacciona a X! (X: pararlo)», «¡X es ahora Y!» y, si se para, «X se
  aparta del Sello y sigue igual».

## Pruebas de la guía

- La escena se lee en escala de grises.
- Cada papel se reconoce solo por su silueta.
- En combate, el tipo de cada criatura se reconoce por su color y su pieza característica.
- Una criatura y su evolución se reconocen como de la misma especie.
