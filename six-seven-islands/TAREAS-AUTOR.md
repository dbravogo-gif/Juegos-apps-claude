# Tareas del autor

Lo único que hay que mirar: todo lo que le falta al autor está aquí, y Claude lo quita al hacerse y lo
añade al surgir. Enlace fijo, que va en cada mensaje:
https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md

Actualizado: 2026-12-11.

## 1. Decidir

- **D3, la dificultad:** se verá más adelante.
- **La Gomera, más pequeña** (`ISLA-5.md`): ¿vale este recorrido? San Sebastián → Hermigua y Agulo →
  Garajonay (hechas) → Agando y Chipude, con el gimnasio, en una sola zona → Valle Gran Rey, con una
  vuelta corta en barca a Los Órganos, y el barco a La Palma. Unas 3.200 casillas y 14 entrenadores
  (Lanzarote tiene unas 3.900 y 10; Fuerteventura, 5.300 y 15). El gimnasio, más adelante.
- **Lanzarote:** qué entrenadores y zonas de captura hay que mejorar.

## 2. Subir

Cada cosa, a su enlace de subida, con el nombre que se indica.

| Qué | Dónde | Nombre |
| --- | --- | --- |
| Buey de la romería quieto y comiendo (solo llegó caminando; no es imprescindible: quieto puedo sacarlo del primer paso) | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Buey romeria quieto», «Buey romeria comiendo» |
| Iniciales acercándose y oliendo la mano (la escena de recibir la inicial): la cría, forma 1 de cada una | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Inicial agua oler», «Inicial roca oler»… |
| Packs de sonido de Kenney (sección 3) | [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos) | El .zip tal cual |
| Fondos de combate repintados (sección 5) | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Fondos Combate <paisaje>» |
| Música de cada gimnasio (sección 3) | [gimnasios](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/src/assets/musica/gimnasios) | Tal cual se descarga; Claude la renombra |
| Música de Pixabay, tal cual se descarga: combates normales, importantes y ciudades | `src/assets/musica/LEEME.md` | La carpeta de cada una |

## 3. Sonido

Lo que pediste: golpes según la eficacia, inicio de combate, uno para cada gimnasio y la evolución.
Estos son los que quiero, en concreto. Las pistas de Pixabay no las he podido escuchar (Claude no
oye): si alguna no te gusta, cámbiala por otra de la misma búsqueda.

- **Golpes, inicio de combate y evolución:** tres packs de Kenney, gratis y CC0 (libres, sin
  atribución). Su web no deja descargar a Claude. En cada página, «Download» y después «Continue
  without donating»; sube cada .zip tal cual a
  [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos):
  - [Impact Sounds](https://kenney.nl/assets/impact-sounds): 130 golpes;
  - [RPG Audio](https://kenney.nl/assets/rpg-audio): golpes, metal y magia;
  - [Music Jingles](https://kenney.nl/assets/music-jingles): fanfarrias cortas, para el inicio de
    combate y la evolución.

  Con eso pongo 3 o 4 candidatos de cada cosa en Opciones → Probar sonidos, y tú eliges. Si alguno
  te sirve para los **sonidos de rango** (salvaje que aparece, criatura que sale), dímelo.
- **Música de cada gimnasio** (la del Eléctrico ya suena). Sube cada MP3 tal cual a
  [gimnasios](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/src/assets/musica/gimnasios)
  y dime de qué gimnasio es:
  - **Roca** (Lanzarote): [Afro percussion loop 2](https://pixabay.com/sound-effects/musical-afro-percussion-loop-2-98bpm-164717/),
    tambores en bucle. Otras: [tribal drums](https://pixabay.com/music/search/drum%20loops/).
  - **Aire** (Fuerteventura): [Missing in wind](https://pixabay.com/music/world-missing-in-wind-japanese-ancient-flute-simulate-wind-sound-166932/),
    flauta que imita el viento.
  - **Lucha** (Agaete): [Intense Taiko War Drums](https://pixabay.com/music/adventure-intense-taiko-war-drums-for-epic-action-and-cinematic-trailers-428826/),
    tambores con mucha fuerza. Otras: [taiko](https://pixabay.com/music/search/taiko/).
  - **Agua** (Puerto de la Cruz): [Deep Water Adventure](https://pixabay.com/music/ambient-deep-water-adventure-ambient-underwater-music-167787/).
    Ojo: es tranquila y el gimnasio es de regatas; si la quieres con más ritmo, busca «sea
    adventure».
- **El enlace de Pixabay de la del Eléctrico**, para apuntarla en los créditos.

## 4. Modelos de Meshy que faltan (prompts para Gemini)

Ya llegaron y están en el juego o a punto: los cuatro amigos, oficios, entrenadores, líderes,
vecinos (señor, señora, abuela y niño), las seis estatuas, camello, buey, barco, guagua y grandes
almacenes (el Meridiano de Santa Cruz). Falta solo esto:

Igual que los edificios (`EDIFICIOS.md`): imagen con Gemini, Meshy *Image to 3D* en triángulos,
con textura de la misma imagen, y el GLB a la carpeta de subida. Los triángulos, para que vaya bien en
portátiles.

**Bloque de estilo de personas** (va al final; adjunta además la imagen de Dani,
`public/modelos/personas/dani.webp`, «same style as the attached character»):

> Hand-drawn game concept illustration of a single character, full body, standing straight in an
> A-pose (arms held slightly away from the body, legs slightly apart), facing the viewer, plain
> white background. Clean dark outlines, flat colours with soft shading, friendly stylised
> proportions. Nothing in the hands, no text, no logos, no shadow on the ground.

**Bloque de estilo de objetos y animales:**

> Hand-drawn game concept illustration, clean dark outlines, flat colours with soft shading,
> chunky simple shapes. Three-quarter view from the front-left and slightly above, the whole subject
> visible and centred, plain white background. No ground, no people, no text, no logos, no flags.

| # | Qué | Prompt (en inglés, antes del bloque) | Triángulos | Nombre al subir |
| --- | --- | --- | --- | --- |
| 2 | Castillo de San Gabriel (Arrecife) | A small square coastal fortress of dark volcanic stone on a rocky base, thick sloping walls, a few small cannon openings, a short stone bridge stub on the left side. (Con el bloque de edificios de `EDIFICIOS.md`.) | 10.000 | Castillo san gabriel |
| 3 | Iglesia de Betancuria | A simple old white Canarian church, dark volcanic-stone corners, a single square bell tower on the left, a dark wooden door in a carved stone frame. (Bloque de edificios.) | 10.000 | Iglesia betancuria |
| 4 | Catedral de Santa Ana (Las Palmas) | A grand cathedral facade of grey stone with two tall square bell towers topped by small domes, three arched doors, a large round window in the middle. (Bloque de edificios.) | 20.000 | Catedral santa ana |
| 5 | Pescadora (la única entrenadora por oficio que falta; opcional, hoy sale el pescador) | A woman in yellow waterproofs and rubber boots. | 5.000 | Pescadora |

## 5. Fondos de combate

- **Ya en el juego (2026-12-09):** Guayadeque y el pinar repintados, además de la cueva de Ajuy, las
  cumbres y el gimnasio Eléctrico.
- **Repintar por R8, con letreros o marcas reales:**
  - el terrero (gc-terrero), con «Federación de Lucha», «Gimnasio Municipal» y patrocinadores;
  - la evolución de Lucha, con carteles y escudos;
  - la de Aire, con «Whirlwind» escrito;
  - la de Roca, con rótulos en inglés.
- **Ya en el juego (2026-12-10):** los cinco de Tenerife (laurisilva, medianías, costa norte, costa
  sur y Las Cañadas). La Gomera usa de momento los de Tenerife: San Sebastián, la costa sur; Hermigua,
  las medianías; y Garajonay, la laurisilva, que le va perfecta.
- **Ya en el juego (2026-12-11):** los dos de La Gomera (puerto, en San Sebastián; valle, en Hermigua),
  Tenerife ciudad (Santa Cruz) y el gimnasio de Agua. Al de la ciudad le borré el rótulo rojo del
  ferry, que parecía de una naviera real.

## 6. Probar y puntuar de 1 a 5

En la web publicada. El modo desarrollador lleva a cualquier isla («Viajar a otra isla»).

**Nuevo (2026-12-11):**

1. **Las brillantes, mira cómo han quedado.** Cada línea lleva al azar uno de tres estilos, quitando
   los que salen de un solo color (como la B de Ravich) o casi igual que la normal. En
   [esta hoja](conceptos/brillantes/estilos-abc.png) sale cada línea normal y en los tres estilos; el
   recuadro verde ✓ es el que lleva y los ✗ apagados, los descartados:
   - **A**, la de antes (la inicial de fuego va siempre con esta);
   - **B**, colores repartidos para que no se repitan, y lo negro también cambia, a un segundo
     color (nuevo: así ya no sale de un solo color y la llevan muchas más);
   - **C**, como B pero el negro se queda.

   Si quieres cambiar alguna, dime su número y su letra, por ejemplo «4A, 30C». Se ven en el juego
   en Z → Desarrollador → Caja de criaturas → «✦ Brillantes: sí». Puntúa de 1 a 5 cómo te gustan.
2. **Las estatuas del museo,** con su color de roca.
3. **Los barcos,** de unas seis barcas (San Sebastián, Los Cristianos, Corralejo).
4. **La selección de personaje:** las cuatro cartas, iguales de tamaño y de fondo.
5. **Los fondos nuevos** (sección 5), y las rivales un poco más a la derecha en los de Tenerife. ¿Pisan
   bien?
6. **Papeleras y baúles:** objeto solo en un 15 % y nunca uno clave.
7. **El recordador** se queda en **500** por ataque. Con el simulador: al llegar a Gran Canaria habrás
   ganado unos 12.000, y sus entrenadores pagan 19.500 más. 500 es menos que dos pociones y la mitad
   del disco más barato (1.000). Si lo quieres más caro, dime cuánto.

**Del 2026-12-10, cuando puedas (dijiste que lo mirarías):**

1. **Tamaños:** Levarok como rival ya sale unas dos veces más alto que tu Nageel. ¿Alguna otra se ve de
   tamaño raro?
2. **Los cinco fondos de Tenerife** en sus zonas: laurisilva (Anaga), medianías (La Laguna, La Matanza,
   Tegueste), costa norte (Santa Cruz, Puerto de la Cruz, Radazul), costa sur (Los Gigantes, Los
   Cristianos, Abades) y Las Cañadas. ¿Pisan bien las criaturas en cada uno?

**Del 2026-12-09, aún por probar:**

1. **Edificios de Agulo:** el refugio y la tienda ya no están enterrados; tampoco los dos
   guachinches de La Matanza.
2. **Caña y pesca:** la redera de Famara te da la caña al devolverle la red (gana al pescador y al
   pulpero de Famara). **No hace falta el menú:** mirando al agua, A echa la caña. Cuando salga
   «¡Ha picado algo!» y el «!», A otra vez, rápido. Cada isla pesca lo suyo. ¿La ventana para tirar
   (0,6 s) es justa, fácil o difícil? ¿Se ve bien el corcho?

**Nuevo (2026-12-09, más tarde): La Gomera, fase 1.** Viajar a otra isla → La Gomera, o, en tu
partida, el marinero de Los Cristianos tras ver la puerta del Teide.

1. **San Sebastián:** el muelle, el paseo, la playa y el parque de la torre del Conde.
2. **Hermigua y Agulo:** el valle de plataneras, los bancales y Agulo sobre el acantilado.
3. **Garajonay:** el laberinto de laurisilva con niebla. En cada cruce, alguien silba hacia dónde
   seguir. ¿Te orientas? ¿Te pierdes demasiado?
4. **El Alto:** tu segundo amigo y la escena de la duda. ¿Te emociona o hace falta más?

**Nuevo (2026-12-09, noche):**

1. **Los cuatro amigos** (Nueva partida): al elegir personaje salen Dani, Héctor, Jorge y Aarón; Héctor
   y Jorge, con su inicial hasta que subas sus fotos. Juega un rato con cada uno: ¿corren bien?
2. **La gente de Meshy:** tendero y enfermera (en cualquier tienda y centro de salud), marinero (el
   barco), entrenadores bañista, excursionista, estudiante, pastor y surfista, y los cinco líderes:
   el Eléctrico habla por el móvil, la de Lucha hace flexiones y el de Agua mira al horizonte.
3. **La música del gimnasio Eléctrico** (Las Palmas): tu pista de Pixabay, en bucle mientras estás
   dentro.
4. **La estatua de Agua** ya apoya los pies en el pedestal al elegirla.
5. **Hinozö y Dumbotron son Infernal/Acero** (desde la 2.ª forma): reciben ×4 de Tierra y ×2 de
   Lucha, y aguantan algo más por la compensación.
6. **Animales y vehículos de Meshy:** dos camellos comiendo en el mirador de las Montañas del Fuego
   (junto al excursionista), el barco nuevo en cada muelle, la guagua en las paradas de Tenerife y
   dos bueyes delante de cada carreta de Tegueste. Ya corregidos tras la revisión: el barco atraca
   junto al muelle sin pisarlo, los bueyes son mayores y no se meten en la carreta, los camellos
   están de pie y la guagua es más alta que tú. ¿Tamaños bien?
7. **El Meridiano y el auditorio, más grandes** (Santa Cruz): solares mayores y algo más altos que
   las casas de balcones. ¿Basta o los quieres aún mayores?
8. **La silueta coral** (cuando una casa te tapa): ya no pinta la cabeza de tu personaje cuando se
   ve entero; tapado, sale una sola figura.

**Nuevo (2026-12-09, tarde):**

1. **El visor de las estatuas** (Nueva partida, en el museo): pulsa A ante una estatua y, mientras
   lees su placa, la cámara va y viene despacio a su alrededor con la sala girando detrás. ¿Lo
   quieres más rápido, más cerca o con ← → para girarla tú?
2. **Guayadeque y el pinar** repintados, y tu criatura más abajo en la cueva de Ajuy y en Cumbres
   (en Cumbres, ahora en el camino).
3. **El ornitorrinco ya no aprende ataques mágicos:** al 47, su forma final aprende **Zambullida
   eléctrica**, físico y solo suyo.

**Nuevo (2026-12-09, mañana):**

1. **Las Eléctricas de Gran Canaria** (Viajar a otra isla → Gran Canaria):
   - en La Isleta, Boltif y, muy rara (3 %), **Quantum**: puntúa de 1 a 5 si está guapo;
   - en Tejeda y el Nublo, Voltecko (al 24 evoluciona en Ampertan).
2. **El gimnasio de Lucha de Meshy**, en Agaete.
3. **Los fondos nuevos:** la cueva de Ajuy (Fuerteventura), las cumbres y el gimnasio Eléctrico.
4. **Cuando juegues con ellas:** la inicial de Roca aprende Escudo de plomo (21), Caja radiactiva (24)
   y Lixiviación (32); el ornitorrinco, Espolón voltaico (22).

**Del 2026-12-08, todo en una partida nueva:**

1. Guarda la tuya: Z → Opciones → Exportar partida, y copia el código.
2. Z → Opciones → Nueva partida.
3. De casa al bar (tu amigo) y al museo: **seis estatuas** ahora. Elige el **ornitorrinco** (la
   estatua amarilla, la 5.ª).
4. **La escena de recibir la inicial (D8):** la cría te huele la mano y da un respingo. Luego, el
   anciano de la plaza te cuenta su historia y la cría se acurruca contra ti.
5. El **centro de salud** de Meshy, el refugio de cada pueblo.
6. Con el ornitorrinco, tu rival lleva la de Tierra. Para volver a tu partida: Opciones → Importar
   partida.

**De antes, sin puntuar:**

- **Los discos:** en el centro comercial Meridiano de Santa Cruz, la dependienta de la izquierda.
  Cómpralos de un uso o para siempre, y enséñalos desde la mochila (Técnicas).
- **Los edificios de Tenerife:** el auditorio, la catedral de La Laguna y el castillo de San Felipe.
- **El gimnasio de Aire nuevo (D5):** cuatro molinos; uno te echa al sitio equivocado si no lo
  vuelves a girar.
- **Tenerife entero, por fases** (detalle en `ISLA-4.md`):
  - Santa Cruz, La Laguna y Anaga;
  - el Puerto de la Cruz y las regatas del gimnasio de Agua: si se entienden, el rumbo con ← y →, y
    la dificultad de los tres tramos;
  - la romería de Tegueste;
  - la guagua 111 a Radazul (buceo), Abades (¿es respetuoso el tono del sanatorio?) y Buzanada;
  - Los Cristianos, Los Gigantes y Las Cañadas con el líder de Agua.
- **Los fondos de Fuerteventura y Gran Canaria**, el dos contra dos del terrero y la evolución de
  cada tipo («Probar evolución»).
- **Gran Canaria entera:** de Las Palmas al terrero de Agaete, y si el dos contra dos final es justo.
- **Los sonidos:** pasos, ambiente de cada zona, choque, fallo y pintadera (Opciones → Probar
  sonidos).
- **De la revisión de noviembre:**
  - capturar con el cubo;
  - la sacudida del golpe muy eficaz;
  - los jardines de Puerto del Rosario y Morro Jable;
  - «Partida nueva» con una guardada.
- **Los FPS:** medirlos con `?depurar` en tu portátil más flojo y en los de tus amigos.

## 7. Meshy y criaturas

**Las 40 siguientes por generar** (41, para no partir el farol), en el orden del plan: las 2 que
faltan de Fuerteventura, las 28 de Gran Canaria y las 11 primeras de Tenerife. Imagen 2D y después
Image to 3D (`prompts-meshy.md`); Gemini te las va diciendo de una en una, en este mismo orden, con
`conceptos/criaturas/guia-gemini.txt`. Se suben como «PokN. Nombre» (imagen y .glb) a
[meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy).
Coste: unos 1.000 créditos (unos 25 cada una con los precios de Meshy de diciembre, sin repeticiones). Entre comillas, apodo provisional: el
nombre lo pones tú. La misma lista, con alturas y referencias, en `PLAN-CRIATURAS.md` y en
`conceptos/criaturas/plan-criaturas.xlsx`.

| Pokédex | Criatura (formas) | Tipos | Dónde | Idea |
| --- | --- | --- | --- | --- |
| Pok76–77 | Euphi → Euphoraz | Planta → Planta/Veneno | Cofete | Cardón de Jandía: brote de brazos cortos; gran cardón de candelabro con savia tóxica |
| Pok84–85 | «Enredo» (2) | Acero | La Isleta | Bola de redes de pesca viejas y plástico; gran mole de redes |
| Pok87 | Galvallo | Lucha/Eléctrico | Maspalomas, rara | Gallo de pelea |
| Pok88–90 | «Perdiz» (3) | Común → Común/Aire | Las cumbres | Polluelo; perdiz de collar; gran perdiz de cresta roja |
| Pok91–92 | «Almendrita» (2) | Planta | Las cumbres | Capullo de almendro cerrado; se abre en flor con el sol |
| Pok93 | «Bomba volcánica» | Roca/Infernal | Bandama, rara | Roca redonda y agrietada, con lava dentro, que salió volando del cráter |
| Pok94 | «Tabona» | Oscuridad/Roca | Guayadeque | Duendecillo de obsidiana negra que vive en las casas cueva |
| Pok95–96 | «Cantero» (2) | Tierra → Tierra/Acero | Guayadeque | Cola de maza de piedra que pica la toba; gran cantero con brazos de pico de hierro |
| Pok97 | Tibicán | Oscuridad | Guayadeque, rara | [Tu lámina 1](conceptos/criaturas/lamina-1.jpg), abajo en el centro (el tibicena) |
| Pok98–100 | «Burro» (3) | Lucha | Las cumbres | Tumbado todo el día; no para quieto y cocea; enorme burro luchador |
| Pok101–103 | Caprún → Roquén → Terracorn | Tierra | Roque Nublo | [Tu lámina 1](conceptos/criaturas/lamina-1.jpg), arriba a la izquierda |
| Pok104–106 | Briso → Alisor → Alisior | Eléctrico | Roque Nublo | [Tu lámina 2](conceptos/criaturas/lamina-2.jpg), arriba a la izquierda |
| Pok109 | «Bailador de isa» | Lucha | Tejeda y Artenara | Da vueltas, se marea y marea al rival |
| Pok110 | «Saltador de garrote» | Lucha | Tejeda y Artenara | Salta riscos con un palo largo, como en el salto del pastor |
| Pok111–112 | «Piña luchadora» (2) | Lucha → Lucha/Planta | Tamadaba | Piña de pino canario que rueda; luchador de piña que reparte patadas |
| Pok113–114 | «Lisa de la charca» (2) | Agua | Maspalomas | Lisa gris y fea del oasis; gran pez precioso con velos de colores |
| Pok44 | Magecora | Infernal/Mental | Dentro del Teide (leyenda) | [Tu lámina 1](conceptos/criaturas/lamina-1.jpg), abajo a la derecha |
| Pok47 | «Leyenda del agua» | Agua/Oscuridad | Cueva del Viento (leyenda) | Gran criatura blanca y ciega de los tubos de lava |
| Pok115–117 | «Mariposa de laurisilva» (3) | Bicho → Bicho/Aire | Anaga | Oruga; capullo colgado; gran mariposa blanca y verde |
| Pok118–119 | «Gato del monte» (2) | Oscuridad | Anaga | Gatito negro asilvestrado; gran gato de ojos amarillos |
| Pok120–121 | «Hurón» (2) | Veneno | Anaga | Hurón de caza que suelta mal olor; grande y de cola esponjada |
| Pok122–123 | «Farol» (2) | Acero → Acero/Espectral | La Laguna | Farol de hierro con una llamita; farol grande que alumbra a las ánimas |

**Los ratios** (comprobados el 2026-12-10 con el plan y con los datos del juego): siguen
cuadrando. Todos los tipos quedan a medio punto de su objetivo menos **Eléctrico**: con la sexta
inicial y la línea que se transforma pasa de 11 a 13 en la lista (16 con las iniciales: el 7,7 %
del total, frente al 5,9 % previsto). Aire, +1. Sin segundo tipo, el 67 % (objetivo, 60 %). Con
Galvallo ya Lucha/Eléctrico, Eléctrico queda a +1.


- Mirar si el plan de Meshy trae 3.000 o 4.000 créditos al mes y si se acumulan.
- Repasar `PLAN-CRIATURAS.md`: aspectos, segundos tipos y zonas de las islas que faltan.
- Repartir tramos de la lista entre tus amigos (`conceptos/criaturas/guia-gemini-amigos.txt`).
- La clave de Meshy que se escribió en el chat: borrarla en Meshy y crear otra (se guarda igual,
  con el formulario seguro).
