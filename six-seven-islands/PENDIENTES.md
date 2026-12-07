# Decisiones a medias

Lo que está abierto, aparcado o esperando al autor. Cada punto lleva desde cuándo, qué falta, la
propuesta de Claude y qué frena mientras siga abierto.

**Cómo se mantiene:** al abrirse una decisión se apunta aquí con su fecha. Al cerrarse, pasa a
«Decisiones cerradas» de `DISENO.md` (o al documento de su tema) y se borra de aquí.

## Criaturas

1. **Equilibrio de las 4 iniciales** (2026-11-10).
   - El autor cerró el ciclo: Agua, Planta (Planta/Mental), Infernal y Roca (Roca/Veneno desde
     la segunda forma). El agua gana a la roca, la roca al fuego, el fuego a la planta y la
     planta al agua.
   - Queda por equilibrar, con los segundos tipos:
     - en las primeras formas, Agua y Planta ganan también a la pareja de enfrente;
     - en las finales, Infernal no gana a ninguna.
   - Lo hace el autor (`CRIATURAS.md`).
2. **Estadísticas de las 4 iniciales** (autor, 2026-11-10). Las pasa el autor; ahora el
   combate de prueba usa unas provisionales (`src/data/combate-prueba.ts`).
3. **Historias de las iniciales** (2026-11-10).
   - La de la leyenda de roca, en el museo y en boca del anciano, es provisional.
   - También queda por escribir con el autor la cuarta variante del equipo enemigo.
4. **Esculturas para los pedestales** (autor, 2026-11-10). Las pasará el autor. Hasta
   entonces, las estatuas son el modelo de cada inicial en piedra; si gustan, se quedan.
5. **El ciervo-león de la prueba de Meshy** (2026-11-10).
   - El 2026-11-08 se decidió que fuera la línea de la inicial de Planta: formas 2 y 3 de
     Meshy, con sus prompts en `prompts-meshy.md`.
   - Desde el 2026-11-10, la inicial de Planta es el lagarto con setas que acaba en chamán.
   - **Propuesta:** el ciervo-león pasa a ser una especie normal de tipo Planta de la lista,
     para no perder lo que ya está hecho.
6. **Dónde aparece cada criatura** (autor, 2026-11-10).
   - Se decide al final, con todas generadas y el tipo de cada gimnasio decidido.
   - El reparto de la isla 1 de `DISENO.md` se rehará entonces.
7. **Líneas ramificadas** (autor, 2026-11-10). Más adelante: no suelen salir al principio.
8. **Habilidades o pasivas.**
   - Serán obra nuestra (autor, 2026-11-10). Falta decidir cuándo entran.
   - **Propuesta:** después de la isla 1.
9. **Retoques de estadísticas.** Se copian exactas; el autor avisa si alguna se retoca, por
   ejemplo Slaking, cuya pega aún no existe aquí.
10. **Ojos de las criaturas de Meshy** (2026-11-08).
    - Retocarlos con «Texture Edit» o poner encima los ojos del propio juego.
    - **Propuesta:** los del juego. Parpadean, se cierran al debilitarse y son iguales en
      todas (`prompts-meshy.md`).

11. **Más ataques y la pantalla para olvidar uno** (2026-11-19). **La pantalla, hecha
    (2026-12-04):** al subir de nivel, al evolucionar y con el almendrado se elige cuál olvidar o no
    aprenderlo (`ARCHITECTURE.md`). **Qué aprende cada criatura, hecho (2026-12-04):** las 61 y las
    iniciales, generado desde su referencia (`PLAN-ATAQUES.md`, paso 4). La Tila y el Colirio ya se
    venden. Queda la dificultad (D3), con los números nuevos en `EQUILIBRIO.md`.

12. **Las leyendas, fuera de Lanzarote:** aprobado por el autor el 2026-11-20; está en `HISTORIA.md`
    («Las cinco leyendas, escondidas»). Falta hacer sus escondites cuando lleguen esas islas.

11b. **Equilibrio de la tabla** (2026-11-13). Hecho lo que pidió el autor: Acero ya no resiste
    Planta, Aire ni Mental (de 9 resistencias a 6); Bicho ya no es ×2 contra Planta, e Infernal
    ya no resiste a Acero. Lucha lleva 9 criaturas.
    - **Veneno** hace ×2 también a Común, y a ningún tipo más (autor, 2026-11-13).
    - **Hecho el 2026-11-15** («como quede más compensado», autor): la Tierra hace ×2 a la Roca, que
      cierra el círculo de los cinco pueblos, y Espectral y Acero ya no resisten a Bicho, el tipo
      más flojo (su saldo pasa de −4 a −2). Las pruebas vigilan el círculo.

## Islas y mundo

- **Personas de los amigos** (autor, 2026-11-11). Cada amigo pasa una foto de cómo quiere su
  personaje y el autor lo hace con Meshy: no hace falta personalizar. Ya están Dani (el autor),
  el pescador y el informático (`public/modelos/personas/LEEME.md`).
  - Dani no trae animación de parado. Hoy se usa un fotograma de su andar; si el autor lo
    exporta con `Idle`, se cambia en un minuto.
- **Personas jugables:** la portada ya deja elegir persona y nombre (2026-11-12). Cada amigo sale
  en cuanto llega su GLB con foto: se añade en `arte/personas.ts` con `jugable`.
- **Evolución** (F20): el núcleo ya evoluciona, pero faltan las segundas formas y sus niveles
  (del autor). Con los niveles de la isla 1 (hasta el 12), nadie evolucionaría todavía.
- **Mochila y equipo** (2026-11-12): faltan los objetos que se llevan equipados (Equipar y
  Quitar en Equipo → Objeto) y las técnicas que enseñan movimientos (su bolsillo ya está). Una
  mochila de Meshy es opcional: la de ahora se dibuja por código.
- **Del probador (2026-11-12), sin arreglar:**
  - «Probar sonidos» está en el menú de todos: se quita cuando el autor valore los efectos.
  - La compañera encima del jugador tras un salto de sitio: no se ha podido reproducir.
- **Llamadas de dibujo** (2026-11-11): unas 210 mirando a Famara, frente a las 160 del reparto.
  - Lo que más gasta son los personajes de KayKit: cada uno son 5 o 6 mallas, más su sombra.
    Los de Meshy son una sola malla, así que al cambiarlos baja solo.
  - Falta medirlo en los portátiles del autor y sus amigos.
- **El autor y sus amigos, dentro del juego** (autor, 2026-11-11; para más adelante).
  - 4 o 5 personajes repartidos por el mapa en sitios concretos.
  - Al hablar con ellos, su retrato aparece encima de la pantalla, en 2 o 3 poses según lo
    que dicen.
  - Falta: quiénes son, dónde está cada uno, y sus fotos o dibujos, con su permiso.
  - **Propuesta:** retratos con el estilo del juego hechos a partir de fotos, con tres poses:
    normal, contento y sorprendido. La caja de diálogo ya existe; solo le falta el retrato.
- **La historia** (autor, 2026-11-15): la escribe Claude. Primer borrador en `HISTORIA.md`, con
  cuatro decisiones del autor al final; no entra en el juego hasta que las tome.
- **El norte de Lanzarote** queda libre para más adelante (Haría, los Jameos). Para la isla 1
  basta con Famara (autor, 2026-11-11).
- **Mapa dentro del juego**: está en el menú de pausa (Esc → Mapa), con tu posición. Falta decidir
  si las zonas sin visitar se ocultan (**propuesta:** en gris y sin nombre) y si lleva tecla
  propia (M).

11. **Tipo de cada gimnasio.**
    - Lanzarote es de Roca y Fuerteventura, de Aire. Gran Canaria, Eléctrico y Lucha, y La Palma,
      Planta (autor, 2026-11-15).
    - Tenerife, Agua; La Gomera, Mental; El Hierro, Fuego/Ancestral, con dragones (autor,
      2026-11-15).
    - **Efectos de campo** (autor, 2026-11-15):
      - Roca: desprendimiento permanente (antes, tormenta de arena).
      - Aire: viento a favor.
      - Eléctrico: campo eléctrico.
      - Lucha: confusión por el agarre (desde 2026-12-04, solo si pierdes la agarrada).
      - **Hechos en el núcleo** (2026-11-15, `Campo` en `core/combate.ts`). Ya los tienen el gimnasio
        de Roca (arena) y el de Aire (viento); los de Eléctrico y Lucha, al hacer Gran Canaria.
      - Falta el efecto visual: arena o viento en pantalla durante el combate.
    - Siete medallas (autor, 2026-11-15): la de Gran Canaria es una pintadera partida en dos
      mitades, una por gimnasio. El medallero ya muestra las siete; las mitades se pintan al hacer
      Gran Canaria.
    - El emblema del gimnasio de La Palma era un sol, del tipo Luz, que ya no existe.
    - **Frena:** dónde dar las criaturas que les hacen frente (punto 6).
12. **Formato de la Liga** (en Tenerife, dentro del Teide; autor, 2026-11-15).
13. **Nombres:** de los cubos de captura (ahora, por su color), del equipo enemigo (uno por
    variante), de las islas y sus lugares, de los personajes y de las criaturas. Claude los
    propone antes de la tanda 3.
14. **Kit por código.** El autor puntúa de 1 a 5 las piezas en `?catalogo` y en la isla; lo que
    no llegue a 4 lo rehace con Meshy. Están por llegar del autor las estatuas, las iniciales,
    el drago y las rocas del malpaís.
15. **Colores de Común, Acero y Oscuridad:** son casi grises y se distinguen poco. Se cambian
    solo si al autor le molesta; por ejemplo, Común hacia un beige cálido (`ARTE.md`).

## Online

16. **Servicio de tiempo real** para jugar con amigos. El autor creará una cuenta gratuita en el
    que se elija, en la fase online.

## Tareas del autor que no son decisiones

Aprobado por el autor el 2026-11-29 y pendiente de Claude, en este orden: los ataques (`PLAN-ATAQUES.md`),
la agarrada de lucha canaria antes de los combates del terrero (hecha el 2026-12-04), Tenerife por
fases con sus dos ramas (`ISLA-4.md`; la fase 1, hecha el 2026-11-30) y D7, D5 y D8
(hechas el 2026-12-04 y 05) y D4 (tiendas; las MT, solo en una tienda especial de Santa Cruz).

Lista viva (2026-11-13). Lo de arriba son decisiones; esto es trabajo suyo:

- **Contestado el 2026-11-26:** las decisiones D1 a D8 y T1 a T3 (`RESUMEN-ISLAS.md`). Queda D9
  (lo que parece de prototipo).
- **Probar, cuando se publique** (2026-12-05), puntuando de 1 a 5:
  - el gimnasio de Aire nuevo (D5): cuatro molinos, y uno te echa al sitio equivocado si no lo
    vuelves a girar;
  - las miniaturas del Equipo (Z → Equipo), también con una criatura debilitada;
  - la escena de recibir la inicial (D8), en una partida nueva: en el museo y con el anciano;
  - los discos (D4, 2026-12-07): en el centro comercial Meridiano de Santa Cruz, la dependienta de la
    izquierda; cómpralos de un uso o para siempre y enséñalos desde la mochila (Técnicas).
  - los edificios de Meshy en Tenerife (2026-12-07): el auditorio (Santa Cruz, junto al mar), la
    catedral de La Laguna y el castillo de San Felipe (Puerto de la Cruz, en la costa).
- **D9, lo que parece de prototipo:** elegir de la lista de candidatas (2026-11-30): pasos cerrados de
  bloques lisos; vacíos de Sotavento, Ajuy y Cofete; jardines de Puerto del Rosario y Morro Jable sin
  nada encima; gimnasio de Aire por dentro; edificios provisionales (museo, gimnasios, faro); gente y
  estatuas de KayKit; criaturas sin animación; golpes sin animación de ataque; chispas y partículas
  de bolitas y píldoras; luz sin contorno.
- **La línea que se transforma** (Planin → Helivolt → Estratojet; nombres del autor, 2026-12-07, y
  cada forma de avión y de robot se llama igual): faltan sus **tipos** (provisionales: Aire y
  Eléctrico/Aire) y si valen sus estadísticas. **Dónde (autor, 2026-12-07):** te la dan en una pelea
  opcional bastante fuerte, «mejor en uno de los dos aeropuertos»: Claude elige el del sur, cerca de
  Los Cristianos, que llega al final de la isla y pega con una pelea fuerte.
- **Edificios con Meshy** (autor, 2026-12-07; `EDIFICIOS.md`): el auditorio, el castillo de San Felipe
  y la catedral de La Laguna, ya en el juego. **Los gimnasios, igual:** generar las cinco imágenes con los
  prompts de `EDIFICIOS.md` y pasarlas a 3D. Y algún edificio de otras islas.
- **Pasar los nombres de Pok50 a Pok54** cuando los tenga (autor, 2026-11-29: «ya te pasaré el
  nombre»).
- **Probar Tenerife** (2026-11-30; el autor lo probará todo junto), puntuando de 1 a 5. Con el modo
  desarrollador, «Viajar a otra isla» → Tenerife.
  - Fase 1: el barco de Agaete tras el terrero, Santa Cruz, La Laguna y el monte de Anaga hasta la
    playa de Benijo.
  - Fase 2a (2026-12-02): la carretera del oeste al Puerto de la Cruz (plataneras, playa negra,
    plaza del Charco), y los cortes de La Matanza y Tegueste, que se abren al vencer al gimnasio.
  - Fase 2b (2026-12-02): **las regatas del gimnasio de Agua**. Puntúa sobre todo si se entiende
    sin explicación, si el rumbo con ← y → responde bien, si la dificultad de los tres tramos es
    justa y si el canal visto desde arriba te gusta o lo prefieres en 3D.
  - Fase 2c (2026-12-02): la romería de Tegueste (carretas, bueyes y magos).
  - Fase 3a (2026-12-02): la guagua 111 desde Santa Cruz (sale tras vencer al mago de Tegueste) y
    Radazul, con su zona de buceo. Puntúa si bucear se entiende y se ve bien.
  - Fase 3b (2026-12-02): Abades (la guagua sigue desde Radazul tras vencer a la instructora). Dime
    si el tono del sanatorio te parece respetuoso.
  - Fase 3c (2026-12-02): Buzanada (la guagua sigue desde Abades tras vencer a la guardesa).
  - Fase 4a (2026-12-02): Los Cristianos, el puerto del sur (la guagua baja tras vencer al pastor de
    Buzanada).
  - Fases 4b y 4c (2026-12-02): a pie, de Los Cristianos a Los Gigantes y a Las Cañadas del Teide,
    con la puerta del Sello, el líder de Agua y la silueta.
  - Arreglos del probador (2026-12-02), para mirar de paso: la regata (flecha del rival, barra con
    «Meta», avisos al chocar, Esc para abandonar, dificultad más justa en los tramos 2 y 3); el
    buceo de Radazul (ahora te hundes hasta el pecho, con ondas); la parada y la guagua en cada
    pueblo; el pinar entre zonas; el barranco hundido y las viñas en filas de La Matanza; los
    magos de Tegueste y los bueyes; los acantilados de Los Gigantes; la ola en el gimnasio del Puerto;
    el sanatorio en ruinas de Abades; la plaza de Tegueste de fiesta, con guirnaldas y bailadores.
- **Los ataques (olvidar uno, lo que aprende cada una, la Tila y el Colirio, la hoja «Ataques»):** los
  revisa Claude (autor, 2026-12-07: «revísalo tú, con eso me vale; cuando lo pruebe bien jugable te
  diré más»).
- **Pintar los cuatro fondos de Tenerife** (`src/assets/fondos/LEEME.md`): laurisilva, medianías,
  costa y Las Cañadas. Se suben a `six-seven-islands/fondos/` como «Fondos Combate <paisaje>».
- **Repintar fondos** (autor, 2026-11-29: «ya te haré los fondos de nuevo, recuérdamelo de vez en
  cuando»): Guayadeque y Cumbres; el terrero y la evolución de Lucha (sin carteles ni escudos);
  la evolución de Aire (sin «Whirlwind») y la de Roca (sin rótulos); volver a subir el de Infernal.
  Y decidir si los cinco casi fotográficos de Gran Canaria pasan a dibujo.
- **Un sonido de referencia** (2026-11-28): los de rango no le gustan del todo, «demasiado retro,
  poco currados». Manda uno de referencia y se rehacen desde ahí.
- **Probar los fondos nuevos** (2026-11-29), puntuando de 1 a 5:
  - combates en Fuerteventura y Gran Canaria (cada paisaje tiene el suyo), y el dos contra dos del
    terrero de Agaete;
  - la evolución, con «Probar evolución» del modo desarrollador: cada tipo, sobre su fondo, y la
    Espectral con los fantasmas.
- **Opcional, repintar** (`src/assets/fondos/LEEME.md`): Guayadeque y Cumbres (plataformas muy abajo
  y la del fondo demasiado grande), el terrero y la evolución de Lucha (carteles con texto y escudos
  reales), Aire («Whirlwind» escrito) y Roca (rótulos en inglés).
- **Probar lo de la revisión** (2026-11-25, `REVISION.md`), puntuando de 1 a 5:
  - los tres sonidos nuevos en Opciones → Probar sonidos (choque, fallo y pintadera). El choque
    no se oía (2026-11-25: era demasiado grave para un portátil); ya está más agudo;
  - la sacudida al acertar un golpe muy eficaz;
  - Puerto del Rosario y Morro Jable, ahora con jardines y esculturas;
  - capturar una salvaje (Mochila → Cubos): ahora se ve el cubo volar, sacudirse y cerrarse;
  - en la portada, «Partida nueva» con una guardada: ahora pregunta antes de borrar.
- **Imágenes de criaturas** (2026-11-26): el autor las hace (ChatGPT o Gemini) y las envía o las
  sube como «PokN. Nombre»; Claude las pasa a 3D con la API de Meshy (créditos de su plan) y las
  mete en el juego (`prompts-meshy.md`, «El flujo con la API»). Hechas Pok50 a Pok75 (2026-11-27) y
  Pok78-81 (2026-11-29, en La Isleta y Agaete).
  Camwee se queda con dos jorobas (autor). Pendiente:
  - **Ataques eléctricos:** van en el plan de ataques (`PLAN-ATAQUES.md`).
  - **Los nombres de Pok50 a Pok54** (la lisa de duna y el conejo de jable): en el juego salen con el
    apodo, porque sus imágenes llegaron por el chat sin nombre.
  - **Subir las imágenes a `conceptos/criaturas/meshy/`**, no a `conceptos/criaturas/`. La clave de
  Meshy ya está guardada en el entorno; la escrita en el chat conviene borrarla en Meshy y crear
  otra, que se guarda igual.
- **Puntuar de 1 a 5** las criaturas nuevas (la lisa de duna y el conejo de jable) en Las Dunas,
  y Chano con el repartidor al llegar a Las Palmas.
- **Meshy y fondos** (decidido el 2026-11-25): él dice cuándo crear criaturas y aprueba antes las
  imágenes de concepto (las hace gratis con ChatGPT o Gemini); los fondos los pinta él; la música
  la sube él.

- **Criaturas con Meshy (`PLAN-CRIATURAS.md`, 2026-11-16):**
  - repasar el plan: las ideas de aspecto que no le gusten, los segundos tipos y las zonas de
    Tenerife, La Gomera, La Palma y El Hierro;
  - mirar en Meshy si su plan trae 3.000 o 4.000 créditos al mes y si se acumulan de un mes a
    otro: el plan entero son unos 3.000 (2.985 sin repeticiones);
  - generarlas en el orden de la lista, con Gemini guiando (`conceptos/criaturas/guia-gemini.txt`),
    y subir la imagen y el `.glb` de cada una, como «PokN. Nombre», a `conceptos/criaturas/meshy/`;
  - revisar las estadísticas propuestas para las iniciales (`src/data/combate-prueba.ts`);
  - revisar las estadísticas copiadas de memoria (`herramientas/criaturas/estadisticas.py`);
  - poner nombre a las que van con apodo («Guirre», «Basalto»…);
  - repartir tramos de la lista entre sus amigos, con `conceptos/criaturas/guia-gemini-amigos.txt`.
- **Entrenadores y zonas de captura de Lanzarote** que hay que mejorar: decir cuáles.
- **La historia (`HISTORIA.md`, borrador 4):** está cerrada. Cuando pueda: si le valen los nombres
  de los pueblos, de las ramas y del aparato.
- **Amigos:** sus fotos y GLB de Meshy para las personas jugables, y sus 2 o 3 poses para los
  retratos de diálogo.
- **Dani con `Idle`** en el GLB (opcional).
- **Criaturas Eléctricas de Gran Canaria** (2026-11-22): ya están Ampert y Plasmon (Pok78-79).
  Faltan, por orden, Pok107-108 Voltéro y Raigón, Pok82-83 Chispa de cable y Pok86 Farito
  (`PLAN-CRIATURAS.md`): sus imágenes.
- **Puntuar de 1 a 5** lo último publicado (2026-11-19 a 25):
  - la vitrina 3D: «funciona bien» (autor, 2026-11-25);
  - Gran Canaria entera: el barco desde Morro Jable, Las Palmas, La Isleta, el gimnasio
    Eléctrico a oscuras (ahora el relámpago solo alumbra lo de alrededor), Guayadeque, las
    cumbres, el Roque Nublo (el comandante y el segundo amigo, que llega solo), Tejeda, el pinar
    de Tamadaba, Agaete y el terrero con el dos contra dos final (si es justo de dificultad);
  - la evolución con la bola de luz, sin silueta, y con el almendrado sin ver la arena;
  - el combate: qué hace cada ataque, tipos bajo el nombre y el cursor en el último ataque;
  - las teclas A, Z y X (WASD ya no anda);
  - el gimnasio de Roca: puerta doble, sin las dos compuertas y la de la palanca visible;
  - hierbas y entrenadores sin «iniciales», y las iniciales empezando con ataques comunes (en
    partida nueva: la tuya guardada conserva sus cuatro ataques de antes).
  - refugios y tiendas (coral con corazón, azul con cesta) y las escaleras: en unas casas de la
    capital hay juguetes y en otras se sube al dormitorio;
  - el sonido: los pasos en hierba alta, malpaís y dunas («Probar sonidos» del menú), la música
    nueva al explorar y en combate, y el ambiente de cada zona (mar en Famara, viento en el Jable,
    volcán en las Montañas del Fuego, pájaros en La Geria).

- **Música (2026-11-20):** descargar de Pixabay las pistas que le gustan y subirlas, tal cual se
  descargan, a su carpeta: combates normales (`combate`), combates importantes (`importante`) y
  ciudades (`lugares`). Enlaces en `src/assets/musica/LEEME.md`.
- Medir los FPS en los ordenadores del autor y de sus amigos.
