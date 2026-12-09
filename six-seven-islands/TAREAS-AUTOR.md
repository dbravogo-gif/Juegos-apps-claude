# Tareas del autor

Lo único que hay que mirar: todo lo que le falta al autor está aquí, y Claude lo quita al hacerse y lo
añade al surgir. Enlace fijo, que va en cada mensaje:
https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md

Actualizado: 2026-12-09.

## 1. Decidir

- **D3, la dificultad:** se verá más adelante.
- **Nombres de los pueblos, hechos** (los Hijos del Sol, de los Volcanes…). Quedan dos cosas:
  - la rama del Agua se llama «La Marea» y choca con «los Hijos de la Marea». ¿La llamo **«El
    Oleaje»** (recomendado) o prefieres otro nombre?
  - **quién tiene la inicial que la rama que te persigue intenta quitar.** Recomiendo **tu segundo
    amigo**: la rama va a por él, al final se la quita y la usa contra ti, y tú la recuperas. Otra
    opción: un desconocido, por ejemplo un antiguo elegido.
- **Lanzarote:** qué entrenadores y zonas de captura hay que mejorar.
- **Limpieza de GitHub** (2 minutos; Claude no puede borrar ramas): en
  [ramas](https://github.com/dbravogo-gif/Juegos-apps-claude/branches), papelera en estas seis, ya
  fusionadas: `amazing-davinci-mkfusb`, `exciting-johnson-dala9e`, `habit-rpg-building-game-tmidta`,
  `nuevo-proyecto-53mhyp`, `vibrant-franklin-1woz09` y `wizardly-albattani-tqkgs2`. ¿Y
  `compassionate-meitner-0h6dlw`, la app Chispa que nunca se fusionó? La dejo si no dices nada.

## 2. Subir

Cada cosa, a su enlace de subida, con el nombre que se indica.

| Qué | Dónde | Nombre |
| --- | --- | --- |
| Personajes: imágenes y GLB de los cuatro protagonistas, tendero, enfermera, marinero y líderes | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Dani quieto», «Lider roca reto»… (`conceptos/personajes/LEEME.md`) |
| Iniciales acercándose y oliendo la mano (la escena de recibir la inicial): la cría, forma 1 de cada una | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Inicial agua oler», «Inicial roca oler»… |
| Packs de sonido de Kenney (sección 3) | [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos) | El .zip tal cual |
| Fondos de combate (sección 5) | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Fondos Combate <paisaje>» |
| Música de Pixabay, tal cual se descarga: combates normales, importantes y ciudades | `src/assets/musica/LEEME.md` | La carpeta de cada una |

## 3. Sonido

Lo que pediste: golpes según la eficacia, inicio de combate, uno para cada gimnasio y la evolución.

- **Golpes, inicio de combate y evolución:** packs de Kenney, gratis y CC0 (libres, sin atribución
  obligatoria). Su web no deja descargar a Claude, así que bájalos tú. En cada página, «Download» y
  después «Continue without donating». Sube cada .zip tal cual a
  [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos):
  - [Impact Sounds](https://kenney.nl/assets/impact-sounds): 130 golpes;
  - [RPG Audio](https://kenney.nl/assets/rpg-audio): golpes, metal y magia;
  - [Music Jingles](https://kenney.nl/assets/music-jingles): 85 fanfarrias cortas, para el inicio
    de combate y la evolución.

  Con eso, Claude pone 3 o 4 candidatos de cada cosa en Opciones → Probar sonidos, y tú eliges.
- **Música de cada gimnasio:** de Pixabay, como el resto de la música. Búsquedas que propongo:
  Roca «tribal drums», Aire «flute wind», Eléctrico «synth arpeggio» (como tu referencia), Agua
  «ocean ambient» y Lucha «taiko». Sube cada una con el nombre del tipo («Gimnasio electrico.mp3») a
  [importante](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/src/assets/musica/importante);
  Claude la engancha a su gimnasio.
- **Tu referencia del Eléctrico** (11 s de arpegios de sintetizador): ¿de dónde es? Si es de
  Pixabay, pásame el enlace o el nombre y la pongo tal cual en el gimnasio Eléctrico.
- **Sonidos de rango**, de antes: suenan al aparecer una salvaje y al sacar una criatura, y te
  parecían «demasiado retro». Si alguno de Kenney te gusta para eso, dímelo.

## 4. Modelos de Meshy que faltan (prompts para Gemini)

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
| 1 | Enfermera (cura en los centros de salud) | A friendly nurse in her thirties, short curly dark hair, light coral scrubs with a small white heart badge on the chest, white trainers. | 5.000 | Enfermera |
| 2 | Tendero | A cheerful shopkeeper in his fifties, round belly, grey moustache, blue apron over a white shirt with rolled-up sleeves, brown trousers. | 5.000 | Tendero |
| 3 | Marinero del barco | An old sailor, short white beard, navy flat cap, thick navy jumper, dark trousers, yellow rubber boots. | 5.000 | Marinero |
| 4 | Líder de Roca (Lanzarote, ella) | A tough woman in her forties, short grey hair, warm brown work overalls with dark volcanic-stone patches on the knees, a black lava-stone pendant, sturdy boots. | 5.000 | Lider roca |
| 5 | Líder de Aire (Fuerteventura, ella) | A young windsurfer woman, sun-bleached hair in a high ponytail, light sky-blue sleeveless top, beige shorts, a long light scarf blown sideways, barefoot. | 5.000 | Lider aire |
| 6 | Líder Eléctrico (Las Palmas, él) | A young engineer, messy black hair, golden-yellow work jacket over a dark t-shirt, goggles pushed up on the forehead, a tool belt, dark trousers. | 5.000 | Lider electrico |
| 7 | Líder de Lucha (Agaete, ella) | A strong woman wrestler in the traditional Canarian wrestling outfit: white short-sleeved shirt and white shorts with rolled hems, barefoot, dark hair in a tight bun, a deep crimson sash. | 5.000 | Lider lucha |
| 8 | Líder de Agua (Puerto de la Cruz, él) | A ship captain in his sixties, white captain jacket with bright blue trim and gold buttons, white beard, blue trousers, a captain's cap. | 5.000 | Lider agua |
| 9 | Estatuas de las iniciales del museo (una por inicial) | Con la imagen de la inicial adjunta: Turn the attached creature into a weathered pale sandstone statue on a low square stone pedestal, same pose and proportions. | 5.000 | Estatua <inicial> |
| 10 | El barco entre islas | A small inter-island passenger ferry, toy-like proportions: white hull with a blue stripe, one passenger deck with round windows, a short red funnel. | 8.000 | Barco |
| 11 | La guagua | A Canarian city bus with toy-like proportions, green and white livery, big windows, rounded front, no route sign. | 8.000 | Guagua |
| 12 | Castillo de San Gabriel (Arrecife) | A small square coastal fortress of dark volcanic stone on a rocky base, thick sloping walls, a few small cannon openings, a short stone bridge stub on the left side. (Con el bloque de edificios de `EDIFICIOS.md`.) | 10.000 | Castillo san gabriel |
| 13 | Iglesia de Betancuria | A simple old white Canarian church, dark volcanic-stone corners, a single square bell tower on the left, a dark wooden door in a carved stone frame. (Bloque de edificios.) | 10.000 | Iglesia betancuria |
| 14 | Catedral de Santa Ana (Las Palmas) | A grand cathedral facade of grey stone with two tall square bell towers topped by small domes, three arched doors, a large round window in the middle. (Bloque de edificios.) | 20.000 | Catedral santa ana |
| 15 | Camello | A single dromedary camel standing in a neutral pose, sandy brown, a simple red-and-yellow saddle blanket. | 4.000 | Camello |
| 17 | Buey de la romería | A single brown ox standing in a neutral pose, short horns, a wooden yoke decorated with small flowers. | 4.000 | Buey |
| 18 | Entrenadores por oficio (uno cada vez) | Bañista: a beach-goer in a striped swimsuit and sandals with a sun hat. Excursionista: a hiker with a backpack, cap and boots. Estudiante: a teenager with a school backpack and trainers. Pastor: an old goatherd with a wide hat, waistcoat and a long wooden staff (staff held at the side). Surfista: a surfer in a short wetsuit. Pescadora: a woman in yellow waterproofs and rubber boots. | 5.000 | El oficio |

## 5. Fondos de combate

- **Ya en el juego (2026-12-09):** Guayadeque y el pinar repintados, además de la cueva de Ajuy, las
  cumbres y el gimnasio Eléctrico.
- **Repintar por R8, con letreros o marcas reales:**
  - el terrero (gc-terrero), con «Federación de Lucha», «Gimnasio Municipal» y patrocinadores;
  - la evolución de Lucha, con carteles y escudos;
  - la de Aire, con «Whirlwind» escrito;
  - la de Roca, con rótulos en inglés.
- **Los cuatro fondos de combate de Tenerife, que aún no existen** (hoy Tenerife usa los de Gran
  Canaria). Uno por paisaje, como en las otras islas:
  - **laurisilva:** el monte de Anaga, bosque de laureles con niebla;
  - **medianías:** La Laguna, La Matanza y Tegueste, huertas y casas de campo;
  - **costa:** Puerto de la Cruz, Los Gigantes y Los Cristianos;
  - **Las Cañadas:** la subida al Teide, lava y piedras de colores.

  Con el llano delante, abajo a la izquierda, y otro más pequeño detrás a la derecha, como Guayadeque.

## 6. Probar y puntuar de 1 a 5

En la web publicada. El modo desarrollador lleva a cualquier isla («Viajar a otra isla»).

**Nuevo (2026-12-09, tarde):**

1. **Cabras y gallotias** (Fuerteventura, Betancuria): las cabras comen, cada una a su ritmo; las
   gallotias toman el sol encima de algunos muros y al pie de algunos riscos. ¿Se ven bien, o más
   grandes?
2. **El visor de las estatuas** (Nueva partida, en el museo): pulsa A ante una estatua y, mientras
   lees su placa, la cámara va y viene despacio a su alrededor con la sala girando detrás. ¿Lo
   quieres más rápido, más cerca o con ← → para girarla tú?
3. **Guayadeque y el pinar** repintados, y tu criatura más abajo en la cueva de Ajuy y en Cumbres
   (en Cumbres, ahora en el camino).
4. **Hinozö y Dumbotron son Infernal/Acero** (desde la 2.ª forma): reciben ×4 de Tierra y ×2 de
   Lucha, y aguantan algo más por la compensación.
5. **El ornitorrinco ya no aprende ataques mágicos:** al 47, su forma final aprende **Zambullida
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

- Mirar si el plan de Meshy trae 3.000 o 4.000 créditos al mes y si se acumulan.
- Repasar `PLAN-CRIATURAS.md`: aspectos, segundos tipos y zonas de las islas que faltan.
- Repartir tramos de la lista entre tus amigos (`conceptos/criaturas/guia-gemini-amigos.txt`).
- La clave de Meshy que se escribió en el chat: borrarla en Meshy y crear otra (se guarda igual,
  con el formulario seguro).
