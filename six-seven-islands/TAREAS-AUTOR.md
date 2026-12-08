# Tareas del autor

Lo único que hay que mirar: todo lo que le falta al autor está aquí, y Claude lo quita al hacerse y lo
añade al surgir. Enlace fijo, que va en cada mensaje:
https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md

Actualizado: 2026-12-08.

## 1. Decidir

- **Aprobar [`PLAN-SEXTA-INICIAL.md`](PLAN-SEXTA-INICIAL.md)** (el ornitorrinco como sexta inicial
  y la compensación de las iniciales, como elegiste el 2026-12-08). Hay que decir sí o qué cambiar:
  - dónde entra en el círculo: entre el Agua y la Planta;
  - el Sello, con 7 pintaderas y 6 leyendas: los trece círculos se mantienen;
  - sus estadísticas, un 3 % por debajo de las demás porque sus tipos son muy buenos;
  - cobertura de Planta para Roca e Infernal hacia el nivel 30.
- **Los transformables:** tipos (provisionales: Aire, y Eléctrico/Aire desde la 2.ª forma) y si
  valen las estadísticas (300, 420 y 540, con más magia que fuerza).
- **D3, la dificultad:** se verá más adelante.
- **D9, lo que parece de prototipo:** elegir de la lista:
  - pasos cerrados de bloques lisos;
  - vacíos de Sotavento, Ajuy y Cofete;
  - jardines de Puerto del Rosario y Morro Jable sin nada encima;
  - gimnasio de Aire por dentro;
  - edificios provisionales: museo y faro (los gimnasios y las tiendas ya son de Meshy);
  - gente y estatuas de KayKit;
  - criaturas y golpes sin animación;
  - chispas y partículas de bolitas;
  - luz sin contorno.
- **Fondos casi fotográficos de Gran Canaria:** si pasan a dibujo como los demás (pinar, gimnasio
  Eléctrico, terrero y los tres que se cambian).
- **Nombres:**
  - las tres formas del ornitorrinco;
  - el sexto pueblo, su rama, su comandante y el escondite de su leyenda (propuestas: los de la
    Salina, La Corriente, Airam y Los Órganos de La Gomera);
  - Pok50 a Pok54 (la lisa de duna y el conejo de jable);
  - las que van con apodo («Guirre», «Basalto»…);
  - si valen los de los pueblos, las ramas y el aparato (`HISTORIA.md`).
- **Lanzarote:** qué entrenadores y zonas de captura hay que mejorar.

## 2. Subir

Cada cosa, a su enlace de subida, con el nombre que se indica.

| Qué | Dónde | Nombre |
| --- | --- | --- |
| Centro de salud (el refugio): imagen y GLB. **No llegó** el 2026-12-08 | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Centro de salud» |
| Gimnasio de Lucha (Agaete): imagen y GLB, con el prompt de `EDIFICIOS.md` | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Gimnasio agaete» |
| Ornitorrinco: las tres imágenes 2D (los GLB ya están) | [criaturas/meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy) | «Pok X. Inicial ornitorrinco 1», 2 y 3 |
| Criaturas Eléctricas de Gran Canaria: Pok107-108 Voltéro y Raigón, Pok82-83 Chispa de cable y Pok86 Farito | [criaturas/meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy) | «PokN. Nombre» |
| Los modelos de la sección 4 | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | El de la tabla |
| Sonido de referencia (sección 3) | [sonidos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos) | El que tenga |
| Fondos de combate (sección 5) | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Fondos Combate <paisaje>» |
| Música de Pixabay, tal cual se descarga: combates normales, importantes y ciudades | `src/assets/musica/LEEME.md` | La carpeta de cada una |
| Amigos jugables: foto y GLB, y 2 o 3 poses para los retratos | [personas](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/public/modelos/personas) | Su nombre |

## 3. Sonido de referencia

Los **sonidos de rango** suenan al aparecer una salvaje y al sacar una criatura. Son más épicos cuanto
mejor es la criatura: rangos 1 a 4, y uno para las legendarias. Te parecían «demasiado retro, poco
currados» (2026-11-28).

- Pasa uno o dos que te gusten, como referencia del estilo: un archivo o un enlace de Pixabay o de
  freesound (con licencia CC0).
- Con eso, Claude los rehace por código en ese estilo, o usa el archivo si su licencia lo permite
  (se apunta en `CREDITS.md`).

Se prueban en Opciones → Probar sonidos.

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
| 16 | Cabra | A single Canarian goat standing in a neutral pose, dark brown coat, long backward-curving horns. | 4.000 | Cabra |
| 17 | Buey de la romería | A single brown ox standing in a neutral pose, short horns, a wooden yoke decorated with small flowers. | 4.000 | Buey |
| 18 | Entrenadores por oficio (uno cada vez) | Bañista: a beach-goer in a striped swimsuit and sandals with a sun hat. Excursionista: a hiker with a backpack, cap and boots. Estudiante: a teenager with a school backpack and trainers. Pastor: an old goatherd with a wide hat, waistcoat and a long wooden staff (staff held at the side). Surfista: a surfer in a short wetsuit. Pescadora: a woman in yellow waterproofs and rubber boots. | 5.000 | El oficio |

## 5. Fondos de combate

Se ven todos en la hoja del 2026-12-08 (un combate en cada fondo).

- **Cambiar (autor, 2026-12-08):** fv-cueva (Cueva de Ajuy), gc-cumbres y gc-barranco (Guayadeque).
- **Repintar por R8, con letreros o marcas reales:**
  - el terrero (gc-terrero), con «Federación de Lucha», «Gimnasio Municipal» y patrocinadores;
  - la evolución de Lucha, con carteles y escudos;
  - la de Aire, con «Whirlwind» escrito;
  - la de Roca, con rótulos en inglés.
- **Volver a subir** el de la evolución Infernal.
- **Pintar los cuatro de Tenerife** (`src/assets/fondos/LEEME.md`): laurisilva, medianías, costa y Las
  Cañadas.

## 6. Probar y puntuar de 1 a 5

En la web publicada. El modo desarrollador lleva a cualquier isla («Viajar a otra isla»).

**Nuevo (2026-12-08):**

- el primer entrenador de El Golfo, que ya no saca una inicial (en partida nueva);
- las miniaturas del Equipo (Z → Equipo), ahora sobre blanco con el aro del tipo;
- las tiendas y los gimnasios de Meshy, en cada pueblo de las cuatro islas.

**De antes, sin puntuar:**

- **La escena de recibir la inicial (D8):** en una partida nueva. En el museo, la cría te olfatea la
  mano y da un respingo; con el anciano, se te acerca y se acurruca contra ti.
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
