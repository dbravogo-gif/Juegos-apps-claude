# Tareas del autor

Lo único que hay que mirar: todo lo que le falta al autor está aquí, y Claude lo quita al hacerse y lo
añade al surgir. Enlace fijo, que va en cada mensaje:
https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md

Actualizado: 2026-12-10.

## 1. Decidir

- **D3, la dificultad:** se verá más adelante.
- **Quién tiene la inicial que la rama que te persigue intenta quitar.** Recomiendo **tu segundo
  amigo**: la rama va a por él, al final se la quita y la usa contra ti, y tú la recuperas. Otra
  opción: un desconocido, por ejemplo un antiguo elegido.
- **La Gomera** (`ISLA-5.md`; la fase 1 ya se puede jugar):
  - **¿Vale el recorrido?** San Sebastián → Hermigua y Agulo → Garajonay (la escena del silbo) →
    Roque de Agando → Chipude con el gimnasio → Valle Gran Rey → Los Órganos en barca, y el barco a
    La Palma desde Valle Gran Rey.
  - **El gimnasio de Mental, ¿qué mecánica?** A, **el silbo** (recomendado): cada aprendiz silba una
    secuencia de direcciones y la repites con las flechas para abrir el paso. B, **las ilusiones**:
    suelo falso que te devuelve al principio y una lente que enseña el de verdad unos segundos. C,
    **las salas que se repiten**: salidas en el orden que dicen unos grabados que hay que recordar.
- **Lanzarote:** qué entrenadores y zonas de captura hay que mejorar.
- **Galvallo** (Pok87, aún sin generar): ¿**Lucha/Eléctrico** en vez de Eléctrico/Lucha?
  Recomendado: un gallo de pelea encaja mejor en Lucha, y Eléctrico baja a +1 sobre su objetivo en
  vez de +2 (sección 7, «Los ratios»). Si no, se queda como está: +2 es asumible.

## 2. Subir

Cada cosa, a su enlace de subida, con el nombre que se indica.

| Qué | Dónde | Nombre |
| --- | --- | --- |
| Buey de la romería quieto y comiendo (solo llegó caminando; no es imprescindible: quieto puedo sacarlo del primer paso) | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Buey romeria quieto», «Buey romeria comiendo» |
| Iniciales acercándose y oliendo la mano (la escena de recibir la inicial): la cría, forma 1 de cada una | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Inicial agua oler», «Inicial roca oler»… |
| Packs de sonido de Kenney (sección 3) | [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos) | El .zip tal cual |
| Fondos de combate (sección 5) | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Fondos Combate <paisaje>» |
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
- **Fondos nuevos, opcionales** (subir con «Fondos Combate <nombre>»). Recomiendo los dos de La Gomera
  primero: es donde más se nota que se repiten. Adjunta «Fondos Combate Tenerife costa sur» como
  referencia y añade al final el bloque de estilo:

  > Hand-drawn game battle background in the same style and layout as the attached image, 16:9, at
  > least 1920 × 1080. Horizon in the upper third. An empty, flat ground area in the lower-left
  > foreground and a smaller raised flat platform in the middle-right background. No creatures, no
  > people, no text, no logos, no flags.

  | Nombre | Prompt (antes del bloque) |
  | --- | --- |
  | La Gomera puerto | A small harbour town on a steep ravine: white and ochre houses, a short square medieval stone tower in a park with palm trees, a ferry pier and a dark sand beach. |
  | La Gomera valle | A deep green valley: banana plantations and stone terraces on steep slopes, a few white houses, two tall rock pillars side by side on one side, the sea at the far end. |
  | Tenerife ciudad | A Canarian city avenue: big shady laurel trees, colourful old buildings with wooden balconies, a modern white concert hall in the distance, sea and mountains behind. |
  | Tenerife gimnasio agua | A bright sports hall with sea-water pools separated by stone walkways, large windows onto the ocean, blue and white tiles. |

## 6. Probar y puntuar de 1 a 5

En la web publicada. El modo desarrollador lleva a cualquier isla («Viajar a otra isla»).

**Nuevo (2026-12-10): estatuas, vecinos, fotos, tamaños y fondos de Tenerife.**

1. **Las seis estatuas de Meshy** en el museo (Nueva partida): de piedra clara, cada una con su placa
   del color de su tipo. Su textura salía marrón oscuro, así que se dibujan como piedra. ¿Te gustan
   así o las prefieres con su color?
2. **Los vecinos de Meshy:** el señor (vecinos), la señora (vecinas y tu madre), la abuela (una de
   cada tres vecinas y la anciana de Betancuria) y el niño, más bajito. Los paseantes, repartidos
   entre los tres adultos. Mira tu casa, Las Palmas y La Isleta. ¿Se repiten demasiado?
3. **Las fotos de Héctor y Jorge** en su carta al elegir personaje. A Jorge le quité las marcas
   (Michelin, adidas, uhlsport, Dekra, Sachs y «Robert Electric Motor») de la foto y de la ropa del
   3D, que llevaba las mismas: ahora es una sudadera lisa. ¿Se ve bien?
4. **Las grandes, enormes:** Levarok como rival sale ya unas dos veces más alto que tu Nageel (antes,
   casi igual). Las rivales grandes crecen más que las tuyas, que están delante y la taparían.
   ¿Alguna otra que se vea de tamaño raro?
5. **Los cinco fondos de Tenerife** en sus zonas: laurisilva (Anaga), medianías (La Laguna, La Matanza,
   Tegueste), costa norte (Santa Cruz, Puerto de la Cruz, Radazul y el gimnasio de Agua), costa sur
   (Los Gigantes, Los Cristianos, Abades) y Las Cañadas. La Gomera los usa de momento. ¿Pisan bien
   las criaturas en cada uno?
6. **Revisar las brillantes, todas seguidas:** modo desarrollador, Z → Desarrollador → Caja de criaturas →
   «✦ Brillantes: sí» (abajo de la lista). Cada criatura sale con su tono de brillante en la ficha y
   en 3D (→); con ↑ ↓ pasas a la siguiente. Cada línea evolutiva lleva el mismo tono. Apunta las que
   se repitan o queden feas y les cambio el tono (no hace falta rehacer nada). Tus brillantes del
   equipo ya se ven también brillantes en la vitrina 3D.

**Nuevo (2026-12-09, última hora): casas con cosas, barcos y edificios.**

1. **Papeleras y baúles:** en muchas casas, A delante de la papelera, el baúl, la estantería o la
   maceta. La primera vez sale un objeto; después, lo que hay. Prueba en tu casa (el baúl junto a la
   cama), en Arrecife, Betancuria o La Laguna. ¿Apetece registrar? ¿Hay demasiado o muy poco?
2. **Pistas de la historia:** estanterías con libros, fotos y radios (arriba, en las casas de dos
   plantas de Arrecife, Las Palmas y el Puerto de la Cruz). Las radios cambian con lo que has hecho.
   ¿Se entienden como pistas o despistan?
3. **Barcos:** ahora miden unas cuatro barcas (antes, poco más de una). Míralos en San Sebastián,
   Los Cristianos o Corralejo.
4. **Edificios de Agulo:** el refugio y la tienda ya no están enterrados; tampoco los dos
   guachinches de La Matanza.
5. **Cambiador de motes:** en Arrecife, «La casa de los motes». Habla con él, di que sí y elige
   criatura: escribes el mote (hasta 12 letras), Enter para aceptar, Esc para volver. Vacío, le
   quita el mote.
6. **Recordador de ataques:** en Las Palmas, «La casa del recordador». Por 500 de dinero cada uno,
   una criatura recupera un ataque que pudo aprender a su nivel; si ya sabe cuatro, eliges cuál
   olvida. ¿Te parece bien el precio?
7. **Caña y pesca:** la redera de Famara te da la caña al devolverle la red (gana al pescador y al
   pulpero de Famara; si ya lo hiciste, ya la tienes). Mirando al mar, A echa la caña; cuando salga
   «¡Ha picado algo!» y el «!», A otra vez, rápido. Cada isla pesca lo suyo. ¿La ventana para tirar
   (0,6 s) es justa, fácil o difícil? ¿Se ve bien el corcho?
8. **Entrenadores obligatorios (40 %):** ya en las cinco islas: Lanzarote 4 de 10, Fuerteventura
   6 de 15, Gran Canaria 8 de 19, Tenerife 15 de 40 y La Gomera 4 de 9. Unos miran a otro lado,
   otros ven más lejos (hasta 8) y en Tenerife hay cuatro pasos estrechados con un árbol o una
   tunera (salida de La Laguna a Anaga, parada de Abades, Los Cristianos, senda de Los Gigantes).
   En La Gomera, el pescador te reta al bajar del barco. ¿Se nota que hay que pelear para pasar,
   sin que agobie?
9. **Criaturas brillantes (shiny):** 1 de cada 400 salvajes sale con otros colores, sin modelos ni
   imágenes nuevas. Para verlas sin esperar, abre el juego con `?brillantes` al final de la dirección
   (https://dbravogo-gif.github.io/Juegos-apps-claude/six-seven-islands/?brillantes): todas las
   salvajes saldrán brillantes, y las que captures se quedan así en esa partida. ¿Te gustan los
   colores? Puntúa de 1 a 5.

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
Coste: unos 615 créditos (15 cada una, sin repeticiones). Entre comillas, apodo provisional: el
nombre lo pones tú. La misma lista, con alturas y referencias, en `PLAN-CRIATURAS.md` y en
`conceptos/criaturas/plan-criaturas.xlsx`.

| Pokédex | Criatura (formas) | Tipos | Dónde | Idea |
| --- | --- | --- | --- | --- |
| Pok76–77 | Euphi → Euphoraz | Planta → Planta/Veneno | Cofete | Cardón de Jandía: brote de brazos cortos; gran cardón de candelabro con savia tóxica |
| Pok84–85 | «Enredo» (2) | Acero | La Isleta | Bola de redes de pesca viejas y plástico; gran mole de redes |
| Pok87 | Galvallo | Eléctrico/Lucha (ver «Decidir») | Maspalomas, rara | Gallo de pelea |
| Pok88–90 | «Perdiz» (3) | Común → Común/Aire | Las cumbres | Polluelo; perdiz de collar; gran perdiz de cresta roja |
| Pok91–92 | «Almendrita» (2) | Planta | Las cumbres | Capullo de almendro cerrado; se abre en flor con el sol |
| Pok93 | «Bomba volcánica» | Roca/Infernal | Bandama, rara | Roca redonda y agrietada, con lava dentro, que salió volando del cráter |
| Pok94 | «Tabona» | Oscuridad/Roca | Guayadeque | Duendecillo de obsidiana negra que vive en las casas cueva |
| Pok95–96 | «Cantero» (2) | Tierra → Tierra/Acero | Guayadeque | Cola de maza de piedra que pica la toba; gran cantero con brazos de pico de hierro |
| Pok97 | Tibicán | Oscuridad | Guayadeque, rara | Tu lámina (el tibicena) |
| Pok98–100 | «Burro» (3) | Lucha | Las cumbres | Tumbado todo el día; no para quieto y cocea; enorme burro luchador |
| Pok101–103 | Caprún → Roquén → Terracorn | Tierra | Roque Nublo | Tu lámina |
| Pok104–106 | Briso → Alisor → Alisior | Eléctrico | Roque Nublo | Tu lámina |
| Pok109 | «Bailador de isa» | Lucha | Tejeda y Artenara | Da vueltas, se marea y marea al rival |
| Pok110 | «Saltador de garrote» | Lucha | Tejeda y Artenara | Salta riscos con un palo largo, como en el salto del pastor |
| Pok111–112 | «Piña luchadora» (2) | Lucha → Lucha/Planta | Tamadaba | Piña de pino canario que rueda; luchador de piña que reparte patadas |
| Pok113–114 | «Lisa de la charca» (2) | Agua | Maspalomas | Lisa gris y fea del oasis; gran pez precioso con velos de colores |
| Pok44 | Magecora | Infernal/Mental | Dentro del Teide (leyenda) | Tu lámina |
| Pok47 | «Leyenda del agua» | Agua/Oscuridad | Cueva del Viento (leyenda) | Gran criatura blanca y ciega de los tubos de lava |
| Pok115–117 | «Mariposa de laurisilva» (3) | Bicho → Bicho/Aire | Anaga | Oruga; capullo colgado; gran mariposa blanca y verde |
| Pok118–119 | «Gato del monte» (2) | Oscuridad | Anaga | Gatito negro asilvestrado; gran gato de ojos amarillos |
| Pok120–121 | «Hurón» (2) | Veneno | Anaga | Hurón de caza que suelta mal olor; grande y de cola esponjada |
| Pok122–123 | «Farol» (2) | Acero → Acero/Espectral | La Laguna | Farol de hierro con una llamita; farol grande que alumbra a las ánimas |

**Los ratios** (comprobados el 2026-12-10 con el plan y con los datos del juego): siguen
cuadrando. Todos los tipos quedan a medio punto de su objetivo menos **Eléctrico**: con la sexta
inicial y la línea que se transforma pasa de 11 a 13 en la lista (16 con las iniciales: el 7,7 %
del total, frente al 5,9 % previsto). Aire, +1. Sin segundo tipo, el 67 % (objetivo, 60 %). Lo de
Eléctrico se corrige a medias con Galvallo (sección 1).


- Mirar si el plan de Meshy trae 3.000 o 4.000 créditos al mes y si se acumulan.
- Repasar `PLAN-CRIATURAS.md`: aspectos, segundos tipos y zonas de las islas que faltan.
- Repartir tramos de la lista entre tus amigos (`conceptos/criaturas/guia-gemini-amigos.txt`).
- La clave de Meshy que se escribió en el chat: borrarla en Meshy y crear otra (se guarda igual,
  con el formulario seguro).
