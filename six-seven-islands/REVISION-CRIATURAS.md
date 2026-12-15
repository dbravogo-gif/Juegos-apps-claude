# Revisión de las criaturas (2026-12-15)

Pedido del autor el 2026-12-15. **Solo revisión: no se ha tocado nada del juego.** Los números salen de los
datos (`src/data/criaturas.ts`, `combate-prueba.ts`, `transformables.ts`, `encuentros-isla*.ts`) y del plan
(`PLAN-CRIATURAS.md`, estadísticas de `herramientas/criaturas/base-referencia.json`), contados con scripts
fuera del repositorio. «Total» es la suma de las seis estadísticas base.

## Lo esencial

- **No va a haber demasiados bichos:** al final, 13 formas de tipo principal Bicho (el objetivo del autor)
  y 2 de secundario, 15 de 208 (7 %). Las 4 especies que faltan son fuertes (finales de 485-500).
- **Lo que falla son dos líneas flojas puestas de relleno en las zonas de nivel 39-46:** Winstal (384) y
  Ninfast (385), las finales más flojas del juego. Ninfast evoluciona a 32 y 40 (su referencia, a 7 y 10).
  Por eso Garajonay tiene un 42 % de bichos.
- **El fuego/agua es el Guardián del Tagoro** (Pok202, por hacer): con sus tipos pega ×2 a 8 de 17.
  Recomiendo Infernal puro.
- **Un caso peor, sin pedirlo: Gorstoll**, 670 de total (Slaking) sin su pega, al nivel 36 desde una
  criatura común de Gran Canaria.
- **La leyenda eléctrica no tiene criatura** (propongo Jonay), y **El Hierro solo tiene 5 especies nuevas**.

## 1. Reparto por tipo

**Conclusión: cuadra exactamente con los objetivos del autor** (`CRIATURAS.md`, más las iniciales, la sexta
inicial y la línea que se transforma). El desequilibrio está en cuándo llega cada tipo y dónde se coloca.
208 formas: 161 en el juego (140 de `criaturas.ts`, 18 iniciales y 3 de la que se transforma) y 47 pendientes.

Formato: principal en el juego + pendientes = total (objetivo) · como secundario · formas con el tipo
(especies con el tipo en alguna forma).

| Tipo | Principal | 2.º | Con él (especies) | Tipo | Principal | 2.º | Con él (especies) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Común | 12 + 4 = 16 (16) | 0 | 16 (7) | Mental | 5 + 3 = 8 (8) | 7 | 15 (11) |
| Agua | 21 + 3 = 24 (24) | 9 | **33** (19) | Oscuridad | 6 + 2 = 8 (8) | 5 | 13 (10) |
| Tierra | 13 + 0 = 13 (13) | 7 | 20 (12) | Espectral | 5 + 2 = 7 (7) | 5 | 12 (8) |
| Planta | 11 + 9 = 20 (20) | 4 | 24 (12) | Acero | 7 + 1 = 8 (8) | 3 | 11 (8) |
| Aire | 11 + 1 = 12 (12) | 10 | 22 (13) | Roca | 12 + 1 = 13 (13) | 3 | 16 (10) |
| Eléctrico | 15 + 0 = 15 (15) | 1 | 16 (8) | Ancestral | 1 + 3 = 4 (4) | 5 | **9** (5) |
| Hielo | 7 + 1 = 8 (8) | 1 | **9** (6) | Bicho | 8 + 5 = 13 (13) | 2 | 15 (9) |
| Infernal | 8 + **11** = 19 (19) | 1 | 20 (10) | Veneno | 9 + 1 = 10 (10) | 5 | 15 (8) |
| Lucha | 10 + 0 = 10 (10) | 1 | 11 (7) | |  | |  |

- **Sobrado:** Agua (33 formas, 16 %; `tipos.ts` la llama «el tipo más fuerte»). Mejor no añadir más.
- **Cortos:** Ancestral (9, solo 1 en el juego, y es tipo del gimnasio de El Hierro), Hielo (9), Lucha y
  Acero (11). Los fósiles pueden subir Ancestral (apartado 5).
- **Llegan tarde:** faltan 11 de las 19 de Infernal y 9 de las 20 de Planta. Sin segundo tipo, el 67 %
  (objetivo, 60 %).

## 2. Fuerza

**Media del total por etapa** (sin iniciales ni leyendas). Las iniciales suman 314 / 405 / 530; las
leyendas, de 580 a 680.

| 1.ª de 3 | 2.ª de 3 | 3.ª de 3 | 1.ª de 2 | 2.ª de 2 | Sin evolución | Finales (todas) |
| --- | --- | --- | --- | --- | --- | --- |
| 265 | 369 | 517 | 297 | 476 | 447 | 482 |

**Los bichos** (entre paréntesis, la media de su etapa):

| Línea | Total | Evoluciona | Dónde sale | Veredicto |
| --- | --- | --- | --- | --- |
| Cicadot → Chitick → Cicadread (Bicho, Bicho/Veneno) | 260 / 360 / 485 (265 / 369 / 517) | 22 y 30 | El Jable; Cicadread, en 5 zonas de 39-46 | Bien (celeridad 112), pero sale en demasiadas zonas tardías |
| Chestil → Winstal (Bicho) | 194 / 384 (297 / 476) | 14 | Fuerteventura; Winstal, en Tamadaba, Garajonay y Los Tilos | Floja: va bien al principio porque evoluciona pronto, mal de relleno al nivel 40 |
| Ninef → Ninflit → Ninfast (Bicho, Bicho/Aire) | 195 / 205 / 385 (265 / 369 / 517) | **32 y 40** (Wurmple, su referencia, a 7 y 10) | Anaga (27-30); Ninfast, en 4 zonas de 40-46 | **La peor:** la línea de 3 formas más floja, sin nada que lo compense |
| Beetlex (Roca/Bicho) | 495 (476) | — | Anaga y Garajonay | Bien, pero es fósil: fuera de la hierba |
| Escolper (Veneno/Bicho) | 458 (447) | — | Cofete, Abades y Garafía | Bien |
| Pendientes: Mantis, Pelotero, Saltamontes gigante y Cochinilla | 490, 500, 500, 325 / 485 | — | La Gomera y La Palma | Todas por encima de la media |

**De dónde viene la impresión.** Antes de La Gomera, los bichos son el 2-8 % de los encuentros de cada zona;
en La Gomera, el 19 %, y en La Palma, el 12 %, con picos en Garajonay (42 %), Valle Gran Rey (35 %) y Los
Tilos (32 %). La regla del 2026-12-13 («bichos en los bosques, cuando cuadren por nivel») se aplicó con las
únicas líneas que había, y esas no cuadran por nivel.

**Propuestas:**

1. **Ninef evoluciona a 30 y 33**, como excepción a la regla de `juego.py` («al menos 3 por encima del
   máximo de su zona»): en estas líneas, evolucionar pronto es la compensación. Ninfast llega al 33, donde
   385 está en la media de su zona (La Matanza, 398).
2. **Fuera Winstal y Ninfast de las zonas de nivel 38 o más**; Cicadread, solo en Garajonay y Los Tilos;
   Beetlex, fuera de toda la hierba. Con las cuatro nuevas, cada bosque tardío queda con un bicho fuerte
   (10-15 %). No hace falta retocar estadísticas.

**Gorstoll, lo más desequilibrado del juego.** Sus 670 superan a 5 de las 12 leyendas (580-600) y a las
pseudolegendarias (600). Chimpunché, su 1.ª forma, es común en 3 zonas de Gran Canaria y evoluciona a 26 y
36. Slaking actúa un turno sí y otro no; aquí no hay esa pega (ya lo avisaba `CRIATURAS.md`). Además sale
salvaje en Garafía (44-46). **Recomiendo:** su 2.ª evolución, al 50, y fuera de Garafía hasta que haya
pasivas. Alternativa: retocarlo a unas 560 (lo decide el autor).

**Más relleno flojo en zonas tardías:** Grandmar (330) en el lago del Teide (54-56) y Nictorite (380) en el
Roque y el Teide. Y primeras formas que llegan tarde: Extrafil (198), Facetasm (290), Muria (292) y Lavax
(305), más las pendientes Bucio (240), Flor de cumbre (280), Esporín (294), Tunera (305), Diablillo (315),
Cochinilla (325), Coruja (330), Miralín (335) y Bejeque (355), que con la regla actual evolucionan entre el
44 y el 53. **Propuesta:** desde La Gomera, una 1.ª forma evoluciona como mucho 2 niveles por encima del
máximo de su zona, y su 2.ª sale como rara en la misma hierba.

## 3. El fuego/agua potente: el Guardián del Tagoro

**Pok202:** Infernal/Agua, legendaria de El Hierro sin hacer, con las estadísticas de Regirock (80 / 100 /
200 / 50 / 100 / 50 = 580). Medido con la tabla del juego (`tipos.ts`):

| | Infernal | Agua | Infernal/Agua |
| --- | --- | --- | --- |
| Le hacen ×2 | Agua, Tierra, Roca | Planta, Eléctrico | Tierra, Roca, Eléctrico |
| Resiste | Planta, Hielo, Infernal, Bicho | Agua, Infernal | Infernal (×¼), Hielo, Bicho |
| Daño medio que recibe | 1,059 | 1,059 | 1,074 |
| Tipos a los que pega ×2 con su tipo | 4 | 4 | **8** |
| Tipos que resisten los dos ataques de su tipo | 4 | 2 | **1** (solo Agua) |

- **En defensa no es un problema en esta tabla.** El autor le quitó al Agua las resistencias a Acero y
  Hielo, así que la pareja no defiende mejor que un tipo solo: es la 18.ª de las 54 combinaciones dobles.
- **En ataque, sí:** pega ×2 a 8 tipos, empatado con las mejores (la media es 5,5), y solo el Agua le resiste
  los dos ataques. Con 200 de Escudo, Tierra y Roca físicos apenas le hacen nada. Y la idea choca.
- El autor tiene razón, más por el ataque que por la defensa. El Tostador de gofio (Infernal/Tierra,
  pendiente) también pega ×2 a 8 tipos, pero suma 470 y no preocupa.

**Arreglos:**

- **A (recomendado): Infernal puro, con un ataque propio de Agua (vapor) que no sea su tipo.** Queda en la
  media; hace pareja con Hieltitan (Hielo puro, con las de Regice) y su despertar puede ser su espejo.
- **B: Infernal/Roca**, la lava que el mar enfría. Recibe ×4 de Agua y Tierra: la peor defensa del juego
  (1,338). Repite la combinación de Rockflare y de la guardiana del primer piso de la Liga.
- **C: Infernal/Agua, pero sin poder capturarlo.** Sigue el problema en el combate, y el jugador pierde una
  leyenda.

## 4. Las zonas que quedan

**Conclusión: en La Gomera, La Palma y Tenerife no hacen falta más especies.** Sus 33 formas pendientes
sustituyen el relleno provisional (los encuentros de La Gomera y La Palma lo dicen: «PROVISIONAL»). **El
Hierro sí necesita más.** Especies nuevas por isla: Lanzarote 11, Fuerteventura 14, Gran Canaria 20,
Tenerife 18, La Gomera 9, La Palma 9 y El Hierro **5**. Propongo 2 o 3 propias más (por ejemplo, una sabina
doblada por el viento, Planta/Aire, y algo del Mar de las Calmas, Agua), con referencias de estadísticas
fuera de la lista, como la sexta inicial.

| Zona | Niveles | Qué entra | Propuesta |
| --- | --- | --- | --- |
| Tenerife, Anaga | 27-30 | La 1.ª forma del hurón (Pok120); hoy su 2.ª sale sola en Tegueste | Ninef, con su evolución a 30 y 33; Beetlex, fuera |
| Tenerife, Las Cañadas | 38-40 | Magmín → Lavtún → Teidrón | Lavtún común y Magmín raro; Teidrón hacia el 44 |
| Tenerife, la Cueva del Viento | — | Ánima de lava (rara) | Esa zona no existe: a las ruinas de Abades (35-37), la zona de misterio |
| La Gomera (4 zonas) | 38-45 | Coruja y Esporín (Garajonay), Miralín (Chipude, que incluye Agando), Mantis y Bucio (Valle Gran Rey, en la playa) | Sustituyen a Winstal, Ninfast, Beetlex y medio Cicadread |
| La Palma (6 zonas) | 42-48 | Flor de cumbre y Pelotero (la Caldera), Bejeque (Garafía), Tunera, Cochinilla y Diablillo (Los Llanos; el Diablillo, también en Fuencaliente), Carámbano y Saltamontes (el Roque) | Sustituyen el relleno; Gorstoll, fuera de Garafía |
| El Hierro (6 zonas del plan) | 50-56 | 11 formas de 5 especies y 3 leyendas | Abajo |
| El Teide: la cueva y la cumbre | 53-60 | Hecho | Grandmar, fuera del lago |
| Después de la Liga | 58-70 | Leyendas | Apartado 6 |

**El Hierro:**

- **Niveles.** El plan dice 47-55 y `TEIDE-Y-LIGA.md` deja sitio para 52-56. Como La Palma acaba en 48 y su
  líder está en 49-51, encaja que las zonas vayan de 50 a 55 y el líder, de 54 a 56.
- **Las tres pseudolegendarias** (Sanbor, Guanchín y Lagarto gigante, 600) salen del nivel 50 en adelante:
  con la regla actual, solo serían finales después de la Liga. Mejor su 2.ª forma como rara (5-10 %), con la
  final hacia el 58-60, y la 1.ª en huevo (ya pensado en `PLAN-INTERIORES.md`).
- **El lagarto gigante** encaja con un dato real: el de El Hierro se creía extinto y reapareció en el risco
  de Tibataje (de memoria, confianza media-alta).

## 5. Fósiles

**Decidido** (autor, 2026-12-13; `HISTORIA-DUDAS.md` §3): Geods (Roca → Beetlex) es fósil, y hay 4 nuevos
(uno sin evolución, dos con una y uno con dos: 8 formas). Van en sitios con sentido arqueológico; el primero
lo da la arqueóloga en Las Dunas al salvarla, y no se reviven hasta más tarde, a cambio de piezas.

**Hecho en el juego: nada.** No hay datos ni código de fósiles. Geods ya no sale en la hierba; Beetlex sí.

**Lo que falta, en orden:**

1. **Que el autor cierre `HISTORIA-DUDAS.md` §3:** qué son, dónde, quién los revive y con qué piezas. La
   propuesta es fauna canaria extinguida: ratón del malpaís, pardela de las dunas, codorniz de las cumbres
   y rata gigante de Tenerife (de memoria, confianza media; se comprueba antes).
2. **Los datos de las 8 formas.** La lista de 102 referencias está entera: van fuera, como la sexta inicial,
   y el juego pasa de 209 a 217 formas. Referencias propuestas, solo para las estadísticas: para los de 2
   formas, las de los fósiles clásicos de Q2 a Q4 (de 355-362 a 495-521); para el de 3, una línea de fuera
   de unos 250 / 450 / 530; para el único, uno de Q4, rápido y físico. **Ancestral como segundo tipo de las
   finales** (son «las que se creían extinguidas»): Ancestral pasa de 9 a unas 13 formas. Ninguno de Bicho.
3. **Los modelos:** 8 formas de Meshy, unos 200 créditos (25 cada una, precio de `TAREAS-AUTOR.md`).
4. **En el juego:** el objeto fósil y las piezas en la mochila; una función pura `revivir` en el núcleo, con
   su prueba; quién revive (recomiendo el informático del museo de Lanzarote, desde la cuarta medalla: el
   barco ya lleva a cualquier isla); el regalo en la escena de la arqueóloga, que ya existe, y los sitios:
   Las Dunas, la playa de Ajuy (Geods), El Jable, una cueva de Tenerife (la del Viento no existe: las
   galerías del Teide o Abades) y el Roque de los Muchachos.
5. **Beetlex, fuera de Anaga y Garajonay**: es lo coherente con el fósil, y baja los bichos tardíos.

## 6. Legendarios

| # | Leyenda | Tipos · referencia · total | Papel | Sitio | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | Hieltitan | Hielo · Regice · 580 | guardián | Cueva del Hielo del Teide (fuego contra el permafrost) | Hecho |
| 2 | Quetzaón | Ancestral/Aire · Rayquaza · 680 | guardián | jeroglíficos en la sima de los glifos, junto a la estación vieja del teleférico | Hecho |
| 3 | Magecora (Pok44; en el plan, «Guayota») | Infernal/Mental · Reshiram · 680 | leyenda de los Volcanes | cámara de lava del Teide | Decidido; faltan datos y el .glb |
| 4 | Soulbiter | Tierra/Espectral · Groudon · 670 | leyenda de la Calima | cementerio de Taganana, tras El Hierro, con un vecino que avisa | Decidido; sin hacer |
| 5 | Abisnoon | Agua/Oscuridad · Kyogre · 670 | leyenda de la Marea | **sin sitio** | Propuesta abajo |
| 6 | Leyenda verde (Pok43) | Planta/Tierra · Dialga · 680 | leyenda del Sol | Garajonay (plan) | Sin hacer |
| 7 | Gara (Pok170) | Mental · Cresselia · 580 | guardiana | alto de Garajonay (plan) | Sin hacer |
| 8 | Jonay (Pok171) | Aire/Agua · Latios · 600 | errante | entre Tenerife y La Gomera (plan) | Sin hacer |
| 9 | Guardián de las estrellas (Pok187) | Acero/Mental · Cobalion · 580 | guardián | observatorio del Roque (plan) | Sin hacer |
| 10 | Leyenda de roca (Pok45) | Roca/Aire · Zekrom · 680 | leyenda de los Estratos | risco de Tibataje (plan) | Sin hacer |
| 11 | Guardián del Tagoro (Pok202) | Infernal/Agua · Regirock · 580 | guardián | La Restinga (plan) | Sin hacer; tipo a cambiar |
| 12 | Guardiana del mar de nubes (Pok203) | Espectral/Ancestral · Giratina · 680 | guardiana | el mar de nubes (plan) | Sin hacer |
| — | Leyenda eléctrica | **ninguna criatura** | leyenda del Rayo | Los Órganos (`HISTORIA.md`) | **Hueco** |
| — | El campeón | sorpresa | — | cima de la Liga | Decidido |

**Propuestas para las que no tienen sitio.** Sin repetir mecánicas ya usadas (palanca, corrientes,
oscuridad con relámpagos, regatas, silbo, semillas puente, bocas del Sello, jeroglíficos, fuego contra el
permafrost y apagón):

| Leyenda | Sitio | Drama antes de verla | Mecánica para despertarla |
| --- | --- | --- | --- |
| Abisnoon | Dos Aguas, el fondo de la Caldera de Taburiente (La Palma). El guía ya dice «en el fondo de la Caldera duerme algo muy antiguo» (`isla6.ts`) y hoy no lleva a nada | El río deja de sonar y la Cascada de Colores se vuelve negra | **La crecida:** al bajar el barranco, el agua sube una fila cada pocos pasos; hay que llegar a la poza por las piedras altas o vuelves arriba. Alternativa junto al mar: la Cueva Bonita de Tijarafe, en barca |
| Leyenda verde | La Laguna Grande, el claro de Garajonay | La niebla se cierra, se callan los pájaros y cae el primer fruto de oro de un árbol que nadie había visto | **Los frutos de oro:** en la niebla solo se ven sus luces; si se apaga uno, el bosque te devuelve al borde |
| Jonay, que pasa a ser la leyenda eléctrica (Eléctrico/Roca, mismas estadísticas) | Los Órganos, la salida en barca desde Valle Gran Rey que ya prevé `ISLA-5.md` | Una tormenta cruza el mar cada noche desde Tenerife, y sus rayos hacen sonar las columnas como un órgano | **Contar la tormenta:** tras cada relámpago, cuentas los golpes que tarda el trueno (también se ven en pantalla) y acercas la barca hasta que luz y trueno coinciden |
| Gara | Los Chorros de Epina, la fuente de siete caños (en la leyenda, Gara vio en su agua un mal presagio; de memoria, confianza media) | El agua se enturbia y tu reflejo deja de imitarte | Solo aparece si llevas a Jonay en el equipo: eran los dos amantes |
| Guardián de las estrellas | El Roque de los Muchachos, de noche (la zona ya está hecha) | Las cúpulas del observatorio giran solas hacia el mismo punto | **La estrella que se mueve:** con el telescopio y las flechas buscas, entre las fijas, la que se desplaza; al centrarla, cae como un meteoro sobre el Roque |
| Leyenda de roca | El risco de Tibataje (El Golfo), subiendo desde El Sabinar | La rama del Basalto pica la roca; de golpe para el viento y el risco respira | **Leer el viento:** las sabinas torcidas señalan entre la niebla el camino a una cornisa; los lagartos gigantes guardan la subida |
| Guardián del Tagoro | Bajo el mar de La Restinga, buceando desde la barca del señor | El mar hierve y se vuelve verde, como en la erupción de 2011, con un brillo rojo abajo | El espejo de Hieltitan: hace falta una criatura de Agua o Hielo con fuerzas para enfriar la costra (la pregunta empieza en «No») |
| Guardiana del mar de nubes | Malpaso, la cumbre de El Hierro, sobre el mar de nubes | Tu sombra gigante aparece en las nubes con un halo (el espectro de Brocken, que existe) y te imita… hasta que deja de hacerlo | Sigues a la sombra cuando ya no te copia; tras la Liga y con las siete pintaderas |

- **Jonay como leyenda eléctrica** tapa el hueco sin una 13.ª legendaria. Eléctrico/Roca (por las columnas
  de basalto) aún no existe y queda equilibrada: recibe 1,19 de daño medio.
- **Cuándo:** todas tras la Liga, como dice el plan, menos Soulbiter, que el autor quiere antes. Ojo: suma
  670, y capturarla antes facilita mucho la Liga.

## 7. Historia por concretar

Los puntos 1 a 13 vienen de `HISTORIA-DUDAS.md` (D1 a D13), que sigue pendiente del autor.

| # | Qué falta | Propuesta breve |
| --- | --- | --- |
| 1 | De qué pueblo es Chano (D1) | De otro pueblo: era su elegido y lo echaron tras la traición |
| 2 | Cuántos elegidos de entonces siguen vivos (D2) | «Alguno sigue vivo… y no todos son de fiar» |
| 3 | Qué enciende los seis círculos de las leyendas (D3). Contradicción nueva: `TEIDE-Y-LIGA.md` dice que al Sello «le faltan las leyendas», pero estas despiertan después de la Liga | La historia principal se abre con 7 pintaderas y 6 iniciales. **El objetivo de después de la Liga es encender los 6 círculos con las 6 leyendas de los pueblos**, y con eso llega el final verdadero: el pacto renovado y Magecora en calma |
| 4 | De qué pueblo es el segundo amigo (D4) | De uno de los otros tres; duda porque la rama de su pueblo le llama |
| 5 | Dónde está el gimnasio de El Hierro (D5) | El líder habla en el Garoé; el gimnasio está en Valverde, donde acaba la Bajada |
| 6 | Quiénes son los seis elegidos de hoy (D6) | Tú, tu rival, el segundo amigo y tres comandantes arrepentidos |
| 7 | Qué quiere Chano (D7) | Ya propuesto en `TEIDE-Y-LIGA.md`: despertar a Magecora y atarla a él. Falta el sí del autor |
| 8 | «¿Sabes de quién desciende?» (D8) | Tu compañera desciende de la criatura del señor; te lo dice en el Roque |
| 9 | El señor: nombre y si vuelve (D9) | Vuelve en la cima de la Liga, para el pacto |
| 10 | Las ancestrales y cómo cruza la barca el mar de nubes (D10) | La Guardiana te reconoce y deja pasar la barca (apartado 6) |
| 11 | Las otras cinco ramas (D11) | Cada una, donde duerme la leyenda de su pueblo: Guacimara en la Caldera, Domingo en Garajonay, Candelaria en Tibataje, Kevin en Taganana, Airam en Los Órganos y Yeray en el Teide. La que te persigue no sale en la suya: ya la has vencido |
| 12 | La Liga (D12) | Hecha con la propuesta (siete guardianes y tu rival de campeón); falta darla por cerrada |
| 13 | El Hierro entero (D13) | Qué cuenta el líder, las zonas, el gimnasio (una mecánica nueva que elige el autor, regla del 2026-11-22), la Bajada como recorrido en procesión y el Garoé |
| 14 | La inicial robada: en los guiones no encuentro ni el robo ni la recuperación (búsqueda de texto) | Te la roban en La Gomera, cuando el amigo duda, y la recuperas de un soldado en la cueva del Teide |
| 15 | El final | Qué pasa tras ganar al campeón, qué es de Chano («arrepentido», según la propuesta) y del señor, los créditos y la meta de después de la Liga (punto 3) |
| 16 | Lo demás | La tabla de leyendas de `HISTORIA.md` está desfasada (la de tierra ya está en Taganana; la eléctrica, sin criatura); los fósiles en la historia (apartado 5); los amigos del autor dentro del juego (`PENDIENTES.md`) |

## 8. Preguntas para el autor

1. **El Guardián del Tagoro (fuego/agua):** **A, Infernal puro con un ataque de vapor (recomendada)**;
   B, Infernal/Roca; C, Infernal/Agua pero sin poder capturarlo.
2. **Los bichos flojos:** **A, Ninef evoluciona a 30 y 33, y Winstal, Ninfast y Beetlex salen de las zonas
   de nivel 38 o más al llegar las nuevas (recomendada)**; B, además, subirles las estadísticas; C, dejarlo.
3. **La leyenda eléctrica:** **A, Jonay pasa a serlo, como Eléctrico/Roca en Los Órganos (recomendada)**;
   B, una 13.ª legendaria nueva; C, que el sexto pueblo no tenga criatura legendaria.
4. **Gorstoll (670 y sin pega):** **A, su 2.ª evolución al 50 y fuera de la hierba hasta que haya pasivas
   (recomendada)**; B, bajarle las estadísticas a unas 560; C, dejarlo.

Con las respuestas, el trabajo es corto y de coste bajo: cambios de datos en `juego.py` y en los encuentros,
con las pruebas y `npm run equilibrio`. Los sitios de las leyendas, El Hierro y los fósiles se diseñan
después, cada uno en su paso.
