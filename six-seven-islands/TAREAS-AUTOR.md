# Tareas del autor

Lo único que hay que mirar: todo lo que le falta al autor está aquí, y Claude lo quita al hacerse y lo
añade al surgir. Enlace fijo, que va en cada mensaje:
https://github.com/dbravogo-gif/Juegos-apps-claude/blob/main/six-seven-islands/TAREAS-AUTOR.md

Actualizado: 2026-12-16 (noche). **No hay nada que puntuar:** pruebas cuando puedas y me dices solo lo que
falle o no te guste.

## Primero: lo que más ayuda, por orden

0. **Los fósiles nuevos (6 conceptos):** cuando quieras, sube imágenes y `.glb` a
   https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy
   y dime el tipo de cada uno en el chat; yo les doy número y los meto. Las 24 criaturas del 18 ya están en el
   juego con el tipo del plan: si alguno no te gusta al verlo, me lo dices y lo cambio (no hay que decidir nada antes).
   Los issues de GitHub son para Codex y para mí, no te tocan.
1. **Subir el .glb de Guayota** («Pok44. Guayota»): sin él no sale en su cámara del Teide. Enlace en la sección 1.
2. **Tus 4 fósiles** (8 formas: uno sin evolución, dos con una y uno con dos), como las demás criaturas
   (`Pok N. Nombre`, imagen o .glb) en la carpeta [meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy),
   y dime cuáles son. Los revive el informático del museo de Lanzarote.
3. **[Probar Marejada en el laboratorio](https://dbravogo-gif.github.io/Juegos-apps-claude/six-seven-islands/?laboratorio=marejada).**
   Elige 1 para Topetazo, 2 para la ola y 3 para Tiniebla. Con V cambias la velocidad y con F simulas fallo
   o inmunidad. Marejada y Tiniebla siguen en pruebas. La versión de agua con forma de haz se ha descartado.
4. **Probar lo nuevo** (sección 3), empezando por el online con un amigo.
5. **La clave de Meshy que se escribió en el chat:** bórrala en Meshy y crea otra; me la das con el formulario
   seguro, como la otra vez.

**Animaciones de los ataques: no tienes que hacer ninguna.** Van todas por código (`ANIMACIONES-ATAQUE.md`).

## 1. Subir

Cada cosa, a su enlace, con el nombre que se indica.

| Qué | Dónde | Nombre |
| --- | --- | --- |
| El .glb de Guayota (llegó solo la imagen) y la imagen de Euphoraz (llegó solo el .glb) | [meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy) | «Pok44. Guayota», «Pok77. Euphoraz» |
| 14 sonidos cortos de ataque (la lista, en `ANIMACIONES-ATAQUE.md`) | [ataques](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/sonidos/ataques) | El de la lista |
| Música de Pixabay, tal cual se descarga: combates normales, importantes y ciudades. Y **el enlace de Pixabay de la del gimnasio Eléctrico**, en el chat, para los créditos | `src/assets/musica/LEEME.md` | La carpeta de cada una |
| Iniciales acercándose y oliendo la mano (la cría, forma 1 de cada una) | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Inicial agua oler», «Inicial roca oler»… |
| [Plan de fondos](fondos/LEEME.md#plan-de-fondos-pendientes) · 11 legendarias con fondo propio, paisajes y combates importantes opcionales. Empezar por Quetzaón y Hieltitan. | [Subir fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | Por ejemplo, `Fondos Combate Pok148 Quetzaón.webp` |
| Fondos de combate repintados por R8, sin letreros ni marcas reales: el terrero (gc-terrero: «Federación de Lucha», «Gimnasio Municipal», patrocinadores), la evolución de Lucha (carteles y escudos), la de Aire («Whirlwind») y la de Roca (rótulos en inglés) | [fondos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos) | «Fondos Combate <paisaje>» |
| Opcional: estatua del mono para el museo, en arenisca con su pedestal bajo (mientras, sale su 3.ª forma en piedra) | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | «Estatua fuego mono» |
| Los modelos de la sección 2 (la pescadora, opcional) | [personajes](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes) | El de la tabla |

## 2. Modelos de Meshy que faltan (prompts para Gemini)

Igual que los edificios (`EDIFICIOS.md`): imagen con Gemini, Meshy *Image to 3D* en triángulos, con textura de
la misma imagen, y el GLB a la carpeta de subida.

**Bloque de estilo de personas** (va al final; adjunta además la imagen de Dani,
`public/modelos/personas/dani.webp`, «same style as the attached character»):

> Hand-drawn game concept illustration of a single character, full body, standing straight in an
> A-pose (arms held slightly away from the body, legs slightly apart), facing the viewer, plain
> white background. Clean dark outlines, flat colours with soft shading, friendly stylised
> proportions. Nothing in the hands, no text, no logos, no shadow on the ground.

| Qué | Prompt (en inglés, antes del bloque) | Triángulos | Nombre al subir |
| --- | --- | --- | --- |
| Castillo de San Gabriel (Arrecife) | A small square coastal fortress of dark volcanic stone on a rocky base, thick sloping walls, a few small cannon openings, a short stone bridge stub on the left side. (Con el bloque de edificios de `EDIFICIOS.md`.) | 10.000 | Castillo san gabriel |
| Iglesia de Betancuria | A simple old white Canarian church, dark volcanic-stone corners, a single square bell tower on the left, a dark wooden door in a carved stone frame. (Bloque de edificios.) | 10.000 | Iglesia betancuria |
| Catedral de Santa Ana (Las Palmas) | A grand cathedral facade of grey stone with two tall square bell towers topped by small domes, three arched doors, a large round window in the middle. (Bloque de edificios.) | 20.000 | Catedral santa ana |
| Pescadora (opcional; hoy sale el pescador) | A woman in yellow waterproofs and rubber boots. (Bloque de personas.) | 5.000 | Pescadora |

## 3. Probar cuando puedas

En la web publicada. Modo desarrollador → «Viajar a otra isla» lleva a cualquier sitio. Sin puntuar: dime solo
lo que falle o no te guste.

- **El online, con un amigo:** abrid el juego los dos en la misma isla; os veis andar con vuestro nombre. En Menú
  → En línea, la lista y «Retar a X»: combate 1 contra 1 al nivel 50, 30 s por turno y «Rendirse». Os ve
  cualquiera que juegue: usad un apodo si preferís. Si algo se queda en «Esperando a…» más de un minuto, dime
  qué hacíais.
- **Las reliquias** (Mochila → Objetos clave): el anciano (Lanzarote), Chinamada en Anaga y Garajonay (2 contra 2),
  Don Tanausú en el Roque. Y el 2 contra 2 de Fuencaliente (premio: el Disco de Estruendo).
- **Los objetos clave:** Mochila → ← → hasta «Objetos clave»; el derrumbe de Guayadeque en Gran Canaria.
- **Tenerife: el Teide y la Liga.** La cueva del Sello (Las Cañadas → puerta del Sello), la cumbre, la torre de
  siete pisos con el campeón, la lava y el hielo, Quetzaón en la sima de los glifos (acertijo; pista: sol, montaña,
  serpiente, viento, luna) y Hieltitan en la Cueva del Hielo (lleva una criatura Infernal). Al jugar la Liga,
  repasa su historia (`HISTORIA-DUDAS.md`).
- **El ataque especial** de tu inicial, al llegar al 34.
- **`?animaciones`** al final de la dirección: cuatro criaturas con esqueleto. Si te convence, sube esqueletos de
  Meshy (solo el *rig*) de las iniciales finales y las legendarias a
  [esqueletos](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/public/modelos/esqueletos).
- **La Gomera y La Palma enteras**, con Valle Gran Rey, y los gimnasios de Chipude (el silbo) y la Caldera (los
  brotes).
- **Las criaturas:** Z → Desarrollador → Caja de criaturas (con «✦ Brillantes: sí»). Para cambiar el estilo de
  una brillante, dime su número y letra («4A, 30C»; hoja en `conceptos/brillantes/estilos-abc.png`). Tamaños raros
  en combate, también.
- **Medidor de alturas** (Z → Desarrollador → Alturas): al acabar, «Copiar cambios de alturas» y me pegas el texto.
- **Lo de tu partida:** Óscar, la caja del refugio, la compañera a saltitos y acariciarla, el bisel del terreno,
  los pueblos tranquilos, las ciudades grises, la pesca (la redera de Famara da la caña), los discos (Meridiano
  de Santa Cruz), el barco a cualquier isla abierta y los sonidos (Z → Opciones → Probar sonidos: si uno no te
  gusta, dime su letra).
- **El ritmo:** experiencia ×2,43, tope de nivel +5 (Opciones), repartidor 60/30 y recordador a 500. Si subes
  demasiado deprisa o algo es muy caro o muy barato, dímelo.
- **Los FPS:** con `?depurar`, en tu portátil más flojo y en los de tus amigos.

## 4. Definido, pendiente de desarrollo de Codex y Claude

Tú no haces nada aquí: es lo ya decidido que me toca construir.

- **Codex y Claude · revisar los tipos al recibir cada lote de imágenes.** Quien integre el lote revisará
  cada Pok por separado, incluidas las evoluciones, variantes y sustituciones. Identificará la imagen por
  número y nombre, contrastará el diseño con la última decisión del autor, el plan y los datos del juego, y
  anotará el tipo principal y el secundario (o «sin secundario») de cada forma. Si hay dudas, dejará esa
  forma pendiente y planteará una propuesta al autor antes de cambiar sus tipos. No se heredan por defecto
  los de la criatura anterior ni los de toda la línea.
  - Al cerrar el lote, dejar aquí el resultado por Pok, con los tipos confirmados y cualquier discrepancia
    pendiente. Sincronizar la fuente del plan, sus documentos y los datos generados de las formas integradas.
    Verificar que todas las imágenes del lote tienen una entrada y que los tipos del juego coinciden con lo acordado.
  - **Primera revisión pendiente** · Pok181 y Pok182, posible sustitución de Cochinilla por dos formas
    Espectral sin secundario (propuesta). Pok187, Oscuridad/Ancestral según la tabla de esta sección.
    Contrastar las tres formas con sus imágenes cuando lleguen.
- **Fondos exclusivos.** Codex o Claude integrará cada ilustración por encuentro, con el fondo normal de la
  zona como alternativa. [Lista de fondos, escenas y comprobaciones](fondos/LEEME.md#plan-de-fondos-pendientes).
- **Fase final de rendimiento, después de las mejoras.** Medir antes de optimizar. En la compilación
  de referencia `7123eee` hay 203,45 MiB de archivos, de los que 185,72 MiB están en `modelos/`.
  La descarga inicial se mide aparte. Repetir las mediciones con el juego terminado.
  1. Comparar arranque en frío y con caché, viajes entre islas, primer combate y combates repetidos.
     Anotar bytes transferidos, tiempos de carga, tirones y memoria antes y después de repetir el recorrido.
  2. Revisar modelos, texturas, audio, fondos y código de arranque. Probar compresión en diez criaturas
     representativas. Comprobar materiales, animaciones, color de las brillantes y recuperación de cargas fallidas.
  3. Medir llamadas de dibujo, triángulos y tiempo por fotograma en la caldera del Fuego, los Roques,
     Garajonay y combates dobles. Contrastar con el presupuesto de escritorio de `ARCHITECTURE.md`.
  4. Aplicar primero los cambios con mayor beneficio medido, de uno en uno. Conservar originales y
     comparar la misma escena, resolución y calidad. Validar partidas, tiempos de juego, WebGL2 y WebGPU
     en equipos compatibles. Registrar resultados y revertir cualquier regresión.
- **El Hierro, épica:** la isla y su gimnasio, con muchas estructuras y monumentos de dioses, historias antiguas,
  dragones y ancestrales. El gimnasio no tiene mecánica especial: es difícil en sí, con acertijos bastante fáciles
  pero bonitos. Además, sus reliquias y la de Taganana, Soulbiter (antes de la Liga) y Abisnoon (Radazul, tras ella).
- **Los gimnasios: pendientes de hacer enteros por dentro.** Nos pondremos con ellos más adelante.
- **Tipos de las legendarias** (ninguna Común; solo se repiten donde lo pide la historia):

  | Legendaria | Tipos |
  | --- | --- |
  | Hieltitan, Quetzaón, Guayota, Soulbiter, Abisnoon | Hielo; Ancestral/Aire; Infernal/Mental; Tierra/Espectral; Agua/Oscuridad (como están) |
  | Leyenda verde (Pok43) | Planta/Bicho (antes Planta/Tierra) |
  | Leyenda de roca (Pok45) | Roca/Acero (antes Roca/Aire) |
  | Guardián de las estrellas (Pok187) | Oscuridad/Ancestral (antes Acero/Mental) |
  | Gara (Pok170) y Jonay (Pok171), pareja | Eléctrico y Eléctrico/Veneno; Jonay es la leyenda del Rayo |
  | Guardián del Tagoro (Pok202) | Infernal/Agua, como estaba y sin ataque de vapor: cuadra con el volcán bajo el mar y queda equilibrado (recibe 1,07 de media; Infernal/Roca recibiría ×4 de Agua y de Tierra) |

  La tabla de la sección 5 aún lleva los tipos viejos: la rehago al meterlas.
- **Guardiana del mar de nubes (Pok203):** deja de ser legendaria; criatura rara Aire/Agua.
- **Los bichos:** Ninef evoluciona a 7 y 10 y sale en Lanzarote y Fuerteventura; Winstal y Ninfast, en zonas de su
  nivel hasta Gran Canaria; en La Gomera y La Palma, solo los fuertes (Cicadread, Beetlex, Escolper).
- **Gorstoll, las «ganas»:** sigue con 670 y en la hierba. Empieza con Ataque y Velocidad al 50 % y una barra que se
  llena con cada golpe que recibe: llena al 50 % pega un 70 %, al 75 % un 85 % y al 100 % un 100 % (gradual, no
  lineal). La Velocidad sube con un tope, para que no se dispare.
- **Créditos de la música:** las cuatro de gimnasio son las que propuse (Afro percussion loop 2, Missing in wind,
  Intense Taiko War Drums y Deep Water Adventure).
- **Lo siguiente, en orden:** Guayota (con su .glb), los fósiles (con tus archivos), la revisión de los tres ataques del laboratorio y el online con un amigo en 2 contra 2 (O5).

**Cerrado sin cambios:** Óscar es solo un protagonista elegible; Corralejo, Morro Jable y Los Gigantes siguen de
pueblo; la caja de criaturas se queda como está; los números de Pokédex que cambié el 2026-12-11 valen; todo lo
que decidí por mí hasta hoy queda aprobado (reliquias, 2 contra 2 opcionales, «Sangre de drago», retos).

## 5. Meshy y criaturas

**Todas las que faltan por generar** (47 formas, de 29 líneas), por isla y en el orden del plan: las 6 de
Tenerife son el siguiente lote; después La Gomera (13), La Palma (14) y El Hierro (14). Imagen 2D y después
Image to 3D (`prompts-meshy.md`); Gemini te las va diciendo de una en una, en este mismo orden, con
`conceptos/criaturas/guia-gemini.txt`. Se suben como «PokN. Nombre» (imagen y .glb) a
[meshy](https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/criaturas/meshy).
Coste: unos 25 créditos cada una: unos 150 el lote siguiente y unos 1.175 todas. Entre comillas, apodo
provisional: el nombre lo pones tú. **Ojo:** las legendarias llevan aún los tipos viejos; valen los de la
sección 4.

**Se parece en estadísticas a:** el Pokémon del que copia las estadísticas (solo referencia interna), y entre
paréntesis su fuerza, de Q1 a Q5. **Cómo es:** lo que dicen las estadísticas de su última forma, para que su
aspecto cuadre: una lenta y dura, tosca y pesada; una muy rápida y frágil, ligera. La lista la escribe
`herramientas/criaturas/plan.py`, con las alturas en `PLAN-CRIATURAS.md`.

<!-- plan.py: criaturas por generar (no se edita a mano) -->

**Tenerife** (6)

| Pokédex | Criatura (formas) | Tipos | Dónde | Se parece en estadísticas a | Cómo es (la última forma) | Idea |
| --- | --- | --- | --- | --- | --- | --- |
| Pok44 | Guayota | Infernal/Mental | El Teide, por dentro (leyenda; al abrir el Sello) | Reshiram (Q5) | rápida (90), muy dura, mágica | [Tu lámina 1](conceptos/criaturas/lamina-1.jpg), abajo a la derecha. La leyenda infernal, del pueblo de la colada. encerrada dentro del teide, como guayota en el mito: por eso el teide está cerrado y retumba; se la encuentra al abrir el sello. |
| Pok120 | «Hurón» | Veneno | Anaga | Stunky (Q2) | rápida (84), aguante medio, física | Hurón de la caza del conejo, que suelta mal olor; la 2.ª, grande y de cola esponjada. |
| Pok133 | «Ánima de lava» | Espectral | Cueva del Viento (rara) | Spiritomb (Q4) | muy lenta (35), dura, mixta | Ánima atrapada en una lágrima de lava del tubo volcánico. |
| Pok191–193 | Magmín → Lavtún → Teidrón | Infernal | Las Cañadas | Litwick → Lampent → Chandelure (Q4) | rápida (80), dura, mágica | [Tu lámina 1](conceptos/criaturas/lamina-1.jpg), en el centro |

**La Gomera** (13)

| Pokédex | Criatura (formas) | Tipos | Dónde | Se parece en estadísticas a | Cómo es (la última forma) | Idea |
| --- | --- | --- | --- | --- | --- | --- |
| Pok43 | «Leyenda verde» | Planta/Tierra | Garajonay, el jardín de las Hespérides (leyenda) | Dialga (Q5) | rápida (90), muy dura, mágica | La leyenda verde, del pueblo del Hoyo: escondida en la laurisilva de Garajonay, el jardín de las Hespérides de los antiguos; guarda frutos de oro y sangra savia de drago. |
| Pok160–161 | «Coruja» (2) | Oscuridad → Oscuridad/Mental | Garajonay | Zorua → Zoroark (Q4) | muy rápida (105), aguante medio, mixta | Coruja (lechuza) que crea ilusiones; la 2.ª, gran lechuza de cara blanca como una máscara. |
| Pok162–163 | Miralín → Reflexán | Mental | Roque de Agando | Elgyem → Beheeyem (Q4) | lenta (40), dura, mágica | [Tu lámina 2](conceptos/criaturas/lamina-2.jpg), abajo, la tercera |
| Pok164–165 | Esporín → Micelord | Planta | Garajonay | Foongus → Amoonguss (Q3) | muy lenta (30), dura, mixta | [Tu lámina 2](conceptos/criaturas/lamina-2.jpg), abajo a la izquierda |
| Pok166 | «Mantis» | Bicho/Mental | Valle Gran Rey | Sigilyph (Q4) | rápida (97), aguante medio, mágica | Mantis que reza y lee la mente. |
| Pok167–169 | «Bucio» (3) | Común | Los Órganos (costa) | Whismur → Loudred → Exploud (Q4) | de celeridad media (68), dura, mixta | Bucio: caracola que retumba al soplar; la 2.ª, más grande; la 3.ª, enorme caracola que atruena. |
| Pok170 | «Gara» | Mental | Alto de Garajonay (leyenda) | Cresselia (Q5) | rápida (85), muy dura, mixta | Inspirada en Gara, de la leyenda de Gara y Jonay: criatura de niebla y luna del alto de la isla. |
| Pok171 | «Jonay» | Aire/Agua | Entre Tenerife y La Gomera (leyenda errante) | Latios (Q5) | muy rápida (110), dura, mágica | Inspirada en Jonay, el que cruzó el mar desde Tenerife: vuela entre las dos islas. |

**La Palma** (14)

| Pokédex | Criatura (formas) | Tipos | Dónde | Se parece en estadísticas a | Cómo es (la última forma) | Idea |
| --- | --- | --- | --- | --- | --- | --- |
| Pok172–173 | «Flor de cumbre» (2) | Planta | La Caldera de Taburiente | Petilil → Lilligant (Q4) | rápida (90), aguante medio, mágica | Capullo de flor de cumbre; la 2.ª, bailarina de pétalos. |
| Pok174 | «Pelotero» | Bicho/Tierra | La Caldera de Taburiente | Pinsir (Q4) | rápida (85), aguante medio, física | Escarabajo pelotero que empuja una bola de tierra más grande que él. |
| Pok175–176 | «Bejeque» (2) | Planta → Planta/Roca | Garafía | Lileep → Cradily (Q4) | lenta (43), muy dura, mixta | Bejeque: roseta de hojas gordas pegada a la roca; la 2.ª, gran bejeque con hojas en abanico. |
| Pok177 | «Carámbano» | Hielo | Roque de los Muchachos | Cryogonal (Q4) | muy rápida (105), dura, mágica | Carámbano: estalactita de hielo con ojos que cuelga de las rocas de la cumbre. |
| Pok178 | «Saltamontes gigante» | Bicho/Lucha | Roque de los Muchachos | Heracross (Q4) | rápida (85), dura, física | Saltamontes gigante sin alas de las cumbres, que da patadas. |
| Pok179–180 | «Tunera» (2) | Planta → Planta/Acero | Los Llanos y Tazacorte | Ferroseed → Ferrothorn (Q4) | muy lenta (20), muy dura, física | Tunera: palita de tunera con espinas de metal; la 2.ª, gran tunera que lanza espinas. |
| Pok181–182 | «Cochinilla» (2) | Bicho | Los Llanos y Tazacorte | Dwebble → Crustle (Q3) | lenta (45), dura, física | Cochinilla de la tunera, blanca y algodonosa; la 2.ª, gran bicho de caparazón rojo carmín. Sustituye a Cangrix, descartado. |
| Pok183–184 | «Diablillo» (2) | Infernal → Infernal/Oscuridad | Los Llanos y Tazacorte | Darumaka → Darmanitan (Q4) | rápida (95), aguante medio, física | Diablillo de fuegos artificiales, como el de las fiestas de Tijarafe; la 2.ª, gran diablo que escupe cohetes. |
| Pok187 | «Guardián de las estrellas» | Acero/Mental | El observatorio del Roque (leyenda) | Cobalion (Q5) | muy rápida (108), muy dura, mixta | Guardián de las estrellas, en el observatorio del Roque. |

**El Hierro** (14)

| Pokédex | Criatura (formas) | Tipos | Dónde | Se parece en estadísticas a | Cómo es (la última forma) | Idea |
| --- | --- | --- | --- | --- | --- | --- |
| Pok45 | «Leyenda de roca» | Roca/Aire | El risco de Tibataje (leyenda) | Zekrom (Q5) | rápida (90), muy dura, física | La leyenda de roca, del pueblo del Risco: de basalto y viento, escondida en el risco de Tibataje, en la isla que ocultaron las ancestrales. |
| Pok188–190 | Sanbor → Borondis → Atlantea | Agua → Agua/Ancestral | Orchilla (llegada) (rara) | Deino → Zweilous → Hydreigon (Q5) | rápida (98), dura, mágica | [Tu lámina 2](conceptos/criaturas/lamina-2.jpg), en el centro |
| Pok194 | «Curandera» | Común | El Garoé | Audino (Q3) | lenta (50), dura, mixta | Curandera: criatura redonda cubierta de hierbas medicinales que cura a las demás. |
| Pok195–197 | Guanchín → Menceyor → Achamán | Infernal → Infernal/Ancestral | La Cumbre (camino de la Bajada) | Bagon → Shelgon → Salamence (Q5) | muy rápida (100), dura, física | [Tu lámina 2](conceptos/criaturas/lamina-2.jpg), arriba en el centro |
| Pok198 | «Tostador de gofio» | Infernal/Tierra | La Cumbre (camino de la Bajada) | Torkoal (Q3) | muy lenta (20), dura, mixta | Tostador de gofio: criatura horno de barro que tuesta el grano en la tripa. |
| Pok199–201 | «Lagarto gigante» (3) | Ancestral → Ancestral/Tierra | Frontera (opcional) (rara) | Gible → Gabite → Garchomp (Q5) | muy rápida (102), muy dura, física | Lagarto gigante, que se creía extinto: cría de escamas grises; la 2.ª, con cresta; la 3.ª, enorme y antiguo, casi legendario. |
| Pok202 | «Guardián del Tagoro» | Infernal/Agua | El volcán bajo el mar de La Restinga (leyenda) | Regirock (Q5) | lenta (50), muy dura, física | Guardián del volcán que nació bajo el mar de La Restinga. |
| Pok203 | «Guardiana del mar de nubes» | Espectral/Ancestral | El mar de nubes (leyenda) | Giratina (Q5) | rápida (90), muy dura, mixta | La que guarda el mar de nubes que escondió El Hierro. |

<!-- plan.py: fin de la lista -->

**Cuando quieras, sin prisa:** mirar si tu plan de Meshy trae 3.000 o 4.000 créditos al mes y si se acumulan;
repasar `PLAN-CRIATURAS.md` (aspectos, segundos tipos y zonas de las islas que faltan); repartir tramos de la
lista entre tus amigos (`conceptos/criaturas/guia-gemini-amigos.txt`).
