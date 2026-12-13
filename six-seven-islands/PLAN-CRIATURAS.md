# Plan de criaturas para Meshy (propuesta)

2026-11-16. Lo genera `python3 herramientas/criaturas/plan.py`: **no se edita a mano**, se cambian los
datos del script y se vuelve a generar. El seguimiento, en `conceptos/criaturas/plan-criaturas.xlsx`.

**Qué es.** Las zonas de cada isla y las 203 criaturas, con su zona, sus tipos por forma y el Pokémon
del que copia las estadísticas (solo referencia interna: no sale en el juego, R8). Las de Lanzarote
son la propuesta 2 de `CRIATURAS.md`; las zonas de Tenerife, La Gomera, La Palma y El Hierro son
nuevas y pueden cambiar al diseñar cada isla.

**Lo que es del autor y lo que es propuesta.**

- Son del autor los tipos de las especies con lámina y de las iniciales, marcados con «A».
- Los demás segundos tipos son propuesta: CRIATURAS.md dice que los elige el autor.
- Las ideas de aspecto también son propuesta. Cada una parte de algo canario y evita el animal y la
  forma del Pokémon de referencia. Si una imagen recuerda a una criatura conocida, se descarta.

**Cómo generarlas.** En el orden de la lista: primero las iniciales y Lanzarote, que son las que se
ven antes. Cada criatura sigue `prompts-meshy.md`: imagen 2D, después Image to 3D. La imagen y el
modelo se llaman «PokN. Nombre» (autor, 2026-11-17): N es su número en esta lista, que no cambia
nunca, y el nombre es el suyo o su apodo. Se suben a `conceptos/criaturas/meshy/`. Para que Gemini te las vaya
diciendo de una en una: `conceptos/criaturas/guia-gemini.txt`, que lleva sus instrucciones arriba.

**Coste.** Faltan 48 criaturas (hay 154 hechas). A 15 créditos cada una
(Smart Topology y textura, precio comprobado el 2026-11-07), son unos 720 créditos sin
contar repeticiones. Por isla, en la tabla de abajo.

## Las cuentas

Todas cuadran: si no, el script no genera nada.

| Tipo principal | Objetivo | En el plan | Como secundario |
| --- | --- | --- | --- |
| Común | 16 | 16 | 0 |
| Agua | 21 | 21 | 9 |
| Tierra | 10 | 10 | 7 |
| Planta | 17 | 17 | 4 |
| Aire | 11 | 11 | 8 |
| Eléctrico | 10 | 10 | 1 |
| Hielo | 8 | 8 | 1 |
| Infernal | 16 | 16 | 1 |
| Lucha | 10 | 10 | 1 |
| Mental | 8 | 8 | 6 |
| Oscuridad | 8 | 8 | 4 |
| Espectral | 7 | 7 | 3 |
| Acero | 8 | 8 | 2 |
| Roca | 10 | 10 | 3 |
| Ancestral | 4 | 4 | 5 |
| Bicho | 13 | 13 | 2 |
| Veneno | 10 | 10 | 3 |

- **Sin tipo secundario:** el 68 % de las 188 de la lista (objetivo, 60 %).
- **Especies por hierba:** de 3 a 4 en Lanzarote y de 3 a 6 después, con una rara como mucho.
- **Gimnasios:** cada uno tiene al menos 3 especies de su tipo antes de llegar (Lanzarote, 1: la
  roca nueva, que la líder usa evolucionada).

| Isla | Especies nuevas | Criaturas | Por generar | Créditos |
| --- | --- | --- | --- | --- |
| Lanzarote | 42 | 42 | 1 | 15 |
| Fuerteventura | 30 | 30 | 0 | 0 |
| Gran Canaria | 37 | 37 | 0 | 0 |
| Tenerife | 39 | 39 | 6 | 90 |
| La Gomera | 20 | 23 | 13 | 195 |
| La Palma | 12 | 17 | 14 | 210 |
| El Hierro | 12 | 14 | 14 | 210 |
| **Total** | | **202** | **48** | **720** |

Lanzarote incluye las 15 iniciales. Las leyendas, desde la mitad del viaje (autor, 2026-11-20).

## Las islas y sus zonas

En cada zona, las especies que salen, con la nueva de esa zona en **negrita**. Las leyendas de los
pueblos despiertan al llegar a su escondite; las guardianas, tras la Liga. Niveles: los de `ISLA-3.md` hasta Gran Canaria; después, propuesta. En las islas del
final, una especie que se conoció antes sale ya evolucionada, según el nivel de la zona.

### Lanzarote

Gimnasio de **Roca**, en la Capital, líder 11-12.

| Zona | Niveles | Especies |
| --- | --- | --- |
| El Golfo | 3-5 | **Shimari → Shimarō** · **Ravich → Azurvan** · **Aculiso → Sierpajable** · **Dragosil → Dragombo → Dragalis** (rara) |
| Montañas del Fuego | 5-7 | Shimari → Shimarō · **Quillflare → Quillfire → Quimfernum** · **Kotono → Koloi** · Oreps → Mineps → Colossoreps (rara) |
| El Jable | 6-8 | Ravich → Azurvan · Kotono → Koloi (rara) · **Kine → Kurokin** · **Melaní → Favenir → Reginis** |
| Famara | 6-8 | Aculiso → Sierpajable · **Oreps → Mineps → Colossoreps** (rara) · **Aerund → Marwen** · **Salmito → Salmarín → Salmástil** |

Para el gimnasio, de Roca: Oreps → Mineps → Colossoreps.

### Fuerteventura

Gimnasio de **Aire**, en Morro Jable, líder 20-21.

| Zona | Niveles | Especies |
| --- | --- | --- |
| Las Dunas | 10-13 | **«Remolino de jable»** · **Lisarena → Espinduna → Calimor** · **Jablín → Rabijable** · **Chestil → Winstal** (rara) |
| Betancuria | 12-14 | Jablín → Rabijable · Chestil → Winstal · **Marach → Camwee** · **Perstin → Presin → Presarox** · **«Guirre»** |
| Ajuy | 13-15 | Aerund → Marwen · Chestil → Winstal · Perstin → Presin → Presarox · **Seacumber → Seabrune** |
| Cueva de Ajuy | 13-15 | **Pioto → Pitohui → Pitox** · **Geods → Beetlex** · «Escolopendra» (rara) |
| Tindaya (opcional) | 14-16 | Marach → Camwee · Perstin → Presin → Presarox · «Guirre» · **«Piedra de Tindaya»** (rara) |
| Sotavento | 15-17 | Aerund → Marwen · «Remolino de jable» · Lisarena → Espinduna → Calimor · Seacumber → Seabrune · **Fisilla → Polisilla** |
| Cofete (opcional) | 17-19 | Lisarena → Espinduna → Calimor · Seacumber → Seabrune · **«Escolopendra»** · **Euphi → Euphoraz** |

Para el gimnasio, de Aire: «Guirre», Lisarena → Espinduna → Calimor, Pioto → Pitohui → Pitox, Ravich → Azurvan, Aerund → Marwen, «Remolino de jable».

### Gran Canaria

Gimnasio de **Eléctrico y Lucha**, Eléctrico en Las Palmas y Lucha en Agaete; los dos líderes, 28-30, en 2 contra 2.

| Zona | Niveles | Especies |
| --- | --- | --- |
| La Isleta | 18-20 | **Ampert → Plasmon** · **Nageel → Levarok** · **Boltif → Bolterion** · **«Enredo»** · **Quantum** (rara) |
| Bandama (opcional) | 19-21 | Jablín → Rabijable · «Perdiz» · «Almendrita» · **«Bomba volcánica»** (rara) |
| Guayadeque | 20-22 | Pioto → Pitohui → Pitox · **«Tabona»** · **«Cantero»** · **Tibicán** (rara) |
| Las cumbres | 21-23 | **«Perdiz»** · **«Almendrita»** · «Cantero» · **«Burro»** · Briso → Alisor → Alisior |
| Roque Nublo | 22-24 | «Perdiz» · **Caprún → Roquén → Terracorn** · **Briso → Alisor → Alisior** · Voltecko → Ampertan |
| Tejeda y Artenara | 22-25 | «Almendrita» · «Burro» · **Voltecko → Ampertan** · **«Bailador de isa»** · **«Saltador de garrote»** |
| Maspalomas (opcional) | 22-26 | Lisarena → Espinduna → Calimor · Fisilla → Polisilla · **Galvallo** (rara) · **«Lisa de la charca»** |
| Tamadaba | 24-27 | Tibicán (rara) · «Burro» · Caprún → Roquén → Terracorn · **«Piña luchadora»** |
| Agaete | 25-27 | Seacumber → Seabrune · Ampert → Plasmon · Nageel → Levarok · «Bailador de isa» · «Saltador de garrote» |

Para el gimnasio, de Eléctrico: Briso → Alisor → Alisior, Voltecko → Ampertan, Boltif → Bolterion, Ampert → Plasmon, Quantum, Galvallo.

Para el gimnasio, de Lucha: «Burro», «Piña luchadora», Kotono → Koloi, «Bailador de isa», «Saltador de garrote», Galvallo.

### Tenerife

Gimnasio de **Agua**, en el Puerto de la Cruz, líder 36-38; la Liga, en el Teide, 58-62.

| Zona | Niveles | Especies |
| --- | --- | --- |
| Anaga | 26-29 | Ravich → Azurvan · **«Mariposa de laurisilva»** · **«Gato del monte»** · **«Hurón»** |
| La Laguna | 27-29 | Jablín → Rabijable · «Gato del monte» · **«Farol»** · **«Aldaba»** (rara) |
| Valle de La Orotava | 28-31 | Jablín → Rabijable · «Perdiz» · «Gato del monte» · «Hurón» |
| Puerto de la Cruz | 29-32 | Seacumber → Seabrune · Ampert → Plasmon · **«Tortuga boba»** · **«Vieja»** |
| Cueva del Viento | 30-33 | Pioto → Pitohui → Pitox · **«Tortuga gigante»** · **Ishiro → Ishiradon** · **«Ánima de lava»** (rara) |
| Teno y Masca | 31-34 | «Guirre» · Caprún → Roquén → Terracorn · Voltecko → Ampertan |
| Los Gigantes (costa) | 32-35 | «Tortuga boba» · **«Delfín»** · **«Morena»** · **«Calamar gigante»** (rara) |
| Las Cañadas | 33-36 | **Magmín → Lavtún → Teidrón** · **«Neverita»** · **«Escarcha»** · **«Tajinaste»** |
| El Teide, la cima (leyenda) | tras la Liga | **«Guardián del Sello»** |
| El Teide, por dentro (leyenda; al abrir el Sello) | tras la Liga | **Magecora** |
| Cueva del Viento, lo más hondo (leyenda) | tras la Liga | **«Leyenda del agua»** |
| Cueva del Hielo del Teide (leyenda) | tras la Liga | **«Guardián del hielo»** |

Para el gimnasio, de Agua: «Tortuga boba», Salmito → Salmarín → Salmástil, Aerund → Marwen, Aculiso → Sierpajable, Nageel → Levarok, «Lisa de la charca», «Morena», Seacumber → Seabrune, Fisilla → Polisilla, Boltif → Bolterion, «Delfín», Ampert → Plasmon, «Vieja», «Calamar gigante».

### La Gomera

Gimnasio de **Mental**, en Chipude, junto a La Fortaleza, líder 44-45.

| Zona | Niveles | Especies |
| --- | --- | --- |
| Hermigua y Agulo | 34-37 | «Mariposa de laurisilva» · «Hurón» · **«Silbador»** · «Caracol hipnótico» |
| Garajonay | 36-39 | «Mariposa de laurisilva» · **«Duende de laurisilva»** · **«Bruma»** · **«Coruja»** · **Esporín → Micelord** |
| Roque de Agando | 37-40 | Caprún → Roquén → Terracorn · «Silbador» · **Miralín → Reflexán** · «Mantis» |
| Valle Gran Rey | 37-40 | «Silbador» · **«Caracol hipnótico»** · **«Mantis»** · «Bucio» |
| Los Órganos (costa) | 38-41 | Aerund → Marwen · «Delfín» · «Morena» · **«Bucio»** |
| Alto de Garajonay (leyenda) | tras la Liga | **«Gara»** |
| Garajonay, el jardín de las Hespérides (leyenda) | tras la Liga | **«Leyenda verde»** |
| Entre Tenerife y La Gomera (leyenda errante) | tras la Liga | **«Jonay»** |

Para el gimnasio, de Mental: «Silbador», «Escarcha», «Caracol hipnótico», «Coruja», Miralín → Reflexán, «Piedra de Tindaya», «Mantis».

### La Palma

Gimnasio de **Planta**, en La Caldera de Taburiente, líder 50-51.

| Zona | Niveles | Especies |
| --- | --- | --- |
| Los Tilos | 40-43 | «Mariposa de laurisilva» · «Duende de laurisilva» · Esporín → Micelord · «Flor de cumbre» |
| La Caldera de Taburiente | 42-45 | Caprún → Roquén → Terracorn · **«Flor de cumbre»** · **«Pelotero»** · «Bejeque» |
| Los Llanos y Tazacorte | 42-45 | «Hurón» · **«Tunera»** · **«Cochinilla»** · **«Diablillo»** |
| Garafía | 43-46 | Dragosil → Dragombo → Dragalis · «Perdiz» · **«Bejeque»** · «Saltamontes gigante» · «Diablillo» |
| Roque de los Muchachos | 44-47 | «Escarcha» · **«Carámbano»** · **«Saltamontes gigante»** |
| Fuencaliente | 45-48 | «Bomba volcánica» · «Tunera» · «Cochinilla» · **«Tea»** |
| El observatorio del Roque (leyenda) | tras la Liga | **«Guardián de las estrellas»** |
| El fondo de La Caldera (leyenda) | tras la Liga | **«Leyenda de tierra»** |

Para el gimnasio, de Planta: Dragosil → Dragombo → Dragalis, «Duende de laurisilva», «Tajinaste», «Piña luchadora», «Almendrita», Esporín → Micelord, «Flor de cumbre», Euphi → Euphoraz, «Bejeque», «Tunera».

### El Hierro

Gimnasio de **Infernal/Ancestral**, en Valverde, al final de la Bajada, líder 54-56.

| Zona | Niveles | Especies |
| --- | --- | --- |
| Orchilla (llegada) | 47-50 | Aerund → Marwen · Seacumber → Seabrune · «Morena» · **Sanbor → Borondis → Atlantea** (rara) |
| La Dehesa | 48-51 | Perstin → Presin → Presarox · «Guirre» · «Curandera» |
| La Cumbre (camino de la Bajada) | 50-53 | Caprún → Roquén → Terracorn · Magmín → Lavtún → Teidrón · **Guanchín → Menceyor → Achamán** · **«Tostador de gofio»** |
| El Garoé | 51-53 | «Silbador» · «Duende de laurisilva» · Esporín → Micelord · **«Curandera»** |
| Frontera (opcional) | 50-54 | Guanchín → Menceyor → Achamán · «Tostador de gofio» · **«Lagarto gigante»** (rara) |
| La Restinga (opcional) | 52-55 | «Delfín» · «Morena» · «Calamar gigante» (rara) · Sanbor → Borondis → Atlantea |
| El volcán bajo el mar de La Restinga (leyenda) | tras la Liga | **«Guardián del Tagoro»** |
| El mar de nubes (leyenda) | tras la Liga | **«Guardiana del mar de nubes»** |
| El risco de Tibataje (leyenda) | tras la Liga | **«Leyenda de roca»** |

Para el gimnasio, de Infernal: Quillflare → Quillfire → Quimfernum, Magmín → Lavtún → Teidrón, Guanchín → Menceyor → Achamán, «Tea», «Diablillo», «Tostador de gofio», «Bomba volcánica».

Para el gimnasio, de Ancestral: Guanchín → Menceyor → Achamán, «Lagarto gigante», Sanbor → Borondis → Atlantea.

## La lista para generar

Una fila por criatura, en el orden en que conviene generarlas. «Pokédex»: el nombre de la imagen y
del modelo que sube el autor. «Id interno»: el del juego (el número de la lista de referencia de
`CRIATURAS.md` y la forma). «A»: tipos del autor. Entre comillas, «así», un apodo provisional: el
nombre lo pone el autor. La idea va en la primera forma de cada especie.

### Lanzarote

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok1. Cronti | inicial-agua-1 (hecha) | 1.ª | Agua A | Propias (del autor) | 0,4 m | Inicial (museo de Lanzarote) | Nombres del autor; la 1.ª forma ya está hecha. |
| Pok2. Chicront | inicial-agua-2 (hecha) | 2.ª | Agua A | Propias (del autor) | 0,9 m |  |  |
| Pok3. Krantacor | inicial-agua-3 (hecha) | 3.ª | Agua A | Propias (del autor) | 1,6 m |  |  |
| Pok4. Lisza | inicial-planta-1 (hecha) | 1.ª | Planta A | Propias (del autor) | 0,4 m | Inicial (museo de Lanzarote) | El lagarto chamán, que acaba en chamán de Planta/Mental; la 1.ª forma ya está hecha. |
| Pok5. Sporecko | inicial-planta-2 (hecha) | 2.ª | Planta A | Propias (del autor) | 0,9 m |  |  |
| Pok6. Transcecko | inicial-planta-3 (hecha) | 3.ª | Planta/Mental A | Propias (del autor) | 1,7 m |  |  |
| Pok7. Auris | inicial-infernal-1 (hecha) | 1.ª | Infernal A | Propias (del autor) | 0,4 m | Inicial (museo de Lanzarote) | El mono de fuego que acaba en arquero con armadura: Infernal/Acero solo la 3.ª; estadísticas como Fennekin, Braixen y Delphox (autor, 2026-12-11; antes, un elefante). Auris → Orejuz → Mimiflam (autor, 2026-12-11). |
| Pok8. Orejuz | inicial-infernal-2 (hecha) | 2.ª | Infernal A | Propias (del autor) | 0,9 m |  |  |
| Pok9. Mimiflam | inicial-infernal-3 | 3.ª | Infernal/Acero A | Propias (del autor) | 1,7 m |  |  |
| Pok10. Armalito | inicial-roca-1 (hecha) | 1.ª | Roca A | Propias (del autor) | 0,4 m | Inicial (museo de Lanzarote) | Lámina del autor; la 1.ª forma ya está hecha. |
| Pok11. Uralito | inicial-roca-2 (hecha) | 2.ª | Roca/Veneno A | Propias (del autor) | 1,0 m |  |  |
| Pok12. Reactolito | inicial-roca-3 (hecha) | 3.ª | Roca/Veneno A | Propias (del autor) | 1,8 m |  |  |
| Pok13. Tsubomi | inicial-tierra-1 (hecha) | 1.ª | Tierra A | Propias (del autor) | 0,4 m | Inicial (museo de Lanzarote) | Por diseñar: la inicial del pueblo de los pueblos sepultados por el volcán. Una cría de tierra y ceniza que, al evolucionar, gana un aire espectral. Que no se parezca a las otras cuatro iniciales. |
| Pok14. Tsuborei | inicial-tierra-2 (hecha) | 2.ª | Tierra/Espectral A | Propias (del autor) | 0,9 m |  |  |
| Pok15. Sunaiki | inicial-tierra-3 (hecha) | 3.ª | Tierra/Espectral A | Propias (del autor) | 1,7 m |  |  |
| Pok16. Shimari | 031-1 (hecha) | 1.ª | Común A | Zigzagoon (Q1, AF) | 0,4 m | El Golfo | Lámina del autor (civeta.jpg). |
| Pok17. Shimarō | 031-2 (hecha) | 2.ª | Común A | Linoone (Q3, AF) | 0,8 m |  |  |
| Pok18. Ravich | 032-1 (hecha) | 1.ª | Aire A | Taillow (Q1, AF) | 0,3 m | El Golfo | Hecha por el autor. |
| Pok19. Azurvan | 032-2 (hecha) | 2.ª | Aire A | Swellow (Q3, AF) | 1,2 m |  |  |
| Pok20. Aculiso | 037-1 (hecha) | 1.ª | Agua | Barboach (Q1, EN) | 0,3 m | El Golfo | Hecha por el autor. |
| Pok21. Sierpajable | 037-2 (hecha) | 2.ª | Agua/Tierra | Whiscash (Q3, EN) | 1,0 m |  |  |
| Pok22. Dragosil | 007-1 (hecha) | 1.ª | Planta A | Lotad (Q1, TE) | 0,5 m | El Golfo (rara) | Lámina del autor; hecha. |
| Pok23. Dragombo | 007-2 (hecha) | 2.ª | Planta A | Lombre (Q2, TE) | 1,4 m |  |  |
| Pok24. Dragalis | 007-3 (hecha) | 3.ª | Planta A | Ludicolo (Q4, TE) | 3,0 m |  |  |
| Pok25. Quillflare | 013-1 (hecha) | 1.ª | Infernal | Sandile (Q1, AF) | 0,3 m | Montañas del Fuego | Hecha por el autor. |
| Pok26. Quillfire | 013-2 (hecha) | 2.ª | Infernal | Krokorok (Q2, AF) | 0,7 m |  |  |
| Pok27. Quimfernum | 013-3 (hecha) | 3.ª | Infernal | Krookodile (Q4, AF) | 1,4 m |  |  |
| Pok28. Kotono | 043-1 (hecha) | 1.ª | Lucha | Riolu (Q1, AF) | 0,3 m | Montañas del Fuego | Hecha por el autor. |
| Pok29. Koloi | 043-2 (hecha) | 2.ª | Lucha | Lucario (Q4, AE) | 1,1 m |  |  |
| Pok30. Oreps | 012-1 (hecha) | 1.ª | Roca | Roggenrola (Q1, TF) | 0,4 m | Famara (rara) | Hecha por el autor. |
| Pok31. Mineps | 012-2 (hecha) | 2.ª | Roca | Boldore (Q2, TF) | 1,0 m |  |  |
| Pok32. Colossoreps | 012-3 (hecha) | 3.ª | Roca | Gigalith (Q4, TF) | 2,0 m |  |  |
| Pok33. Kine | 034-1 (hecha) | 1.ª | Tierra A | Makuhita (Q1, AF) | 0,5 m | El Jable | Hecha por el autor. |
| Pok34. Kurokin | 034-2 (hecha) | 2.ª | Tierra A | Hariyama (Q3, AF) | 1,2 m |  |  |
| Pok35. Cicadot | 005-1 (hecha) | 1.ª | Bicho A | Venipede (Q1, TF) | 0,3 m | El Jable | Lámina del autor. |
| Pok36. Chitick | 005-2 (hecha) | 2.ª | Bicho/Veneno A | Whirlipede (Q2, TF) | 0,6 m |  |  |
| Pok37. Cicadread | 005-3 (hecha) | 3.ª | Bicho/Veneno A | Scolipede (Q3, AF) | 1,5 m |  |  |
| Pok38. Gullit | 035-1 (hecha) | 1.ª | Aire A | Wingull (Q1, AE) | 0,4 m | Famara | Lámina del autor. |
| Pok39. Seaglide | 035-2 (hecha) | 2.ª | Aire/Agua A | Pelipper (Q3, TF) | 1,8 m |  |  |
| Pok40. Salmite | 018-1 (hecha) | 1.ª | Agua | Spheal (Q1, EN) | 0,5 m | Famara | Nombre del autor; el aspecto, por diseñar. |
| Pok41. Salmastar | 018-2 (hecha) | 2.ª | Agua | Sealeo (Q3, EN) | 1,1 m |  |  |
| Pok42. Koralsalm | 018-3 (hecha) | 3.ª | Agua/Hielo | Walrein (Q4, TE) | 1,8 m |  |  |

### Fuerteventura

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok48. Aerund | 044-1 (hecha) | 1.ª | Aire | Cottonee (Q1, TF) | 0,4 m | Las Dunas | Remolino de jable: bolita de arena y semillas que rueda con el viento; la 2.ª, torbellino de arena con cara. Sustituye al remolino provisional del gimnasio de Aire. |
| Pok49. Tailsan | 044-2 (hecha) | 2.ª | Aire/Tierra | Whimsicott (Q4, TF) | 1,2 m |  |  |
| Pok50. Lisarena | 009-1 (hecha) | 1.ª | Tierra | Trapinch (Q1, AF) | 0,5 m | Las Dunas | Lisa de duna: lagartija que nada bajo la arena; la 2.ª, con cresta de púas; la 3.ª, con velas que planean sobre las dunas. |
| Pok51. Espinduna | 009-2 (hecha) | 2.ª | Tierra | Vibrava (Q2, EN) | 1,1 m |  |  |
| Pok52. Calimor | 009-3 (hecha) | 3.ª | Aire | Flygon (Q4, EN) | 2,0 m |  |  |
| Pok53. Jablín | 038-1 (hecha) | 1.ª | Común | Bidoof (Q1, EN) | 0,4 m | Las Dunas | Conejo de jable, bajito, orejudo y enfadado; la 2.ª, conejo salvaje y rabioso, de garras largas. |
| Pok54. Rabijable | 038-2 (hecha) | 2.ª | Común/Oscuridad | Bibarel (Q3, AF) | 0,9 m |  |  |
| Pok55. Chestil | 029-1 (hecha) | 1.ª | Bicho | Kricketot (Q1, TF) | 0,3 m | Las Dunas (rara) | Cigarrón: langosta que llega con el viento de África; la 2.ª, grande, hace sonar las alas. |
| Pok56. Winstal | 029-2 (hecha) | 2.ª | Bicho | Kricketune (Q2, AF) | 0,8 m |  |  |
| Pok57. Marach | 054-1 (hecha) | 1.ª | Común | Deerling (Q2, AF) | 1,0 m | Betancuria | Dromedario majorero: cría torpe de patas largas; la 2.ª, dromedario adulto con alforjas. |
| Pok58. Camwee | 054-2 (hecha) | 2.ª | Común | Sawsbuck (Q3, AF) | 2,2 m |  |  |
| Pok59. Perstin | 011-1 (hecha) | 1.ª | Común | Lillipup (Q1, AF) | 0,4 m | Betancuria | Presa canario: cachorro de manchas grises; la 2.ª, perro joven y fuerte; la 3.ª, gran presa canario musculoso, con las patas como de piedra. |
| Pok60. Presin | 011-2 (hecha) | 2.ª | Común | Herdier (Q2, AF) | 0,8 m |  |  |
| Pok61. Presarox | 011-3 (hecha) | 3.ª | Común | Stoutland (Q4, AF) | 1,3 m |  |  |
| Pok62. Gare | 004-1 (hecha) | 1.ª | Aire | Starly (Q1, AF) | 0,3 m | Betancuria | Guirre: polluelo blanco; la 2.ª, joven de plumas pardas; la 3.ª, gran guirre de cara amarilla. Sustituye al guirre provisional del gimnasio de Aire. |
| Pok63. Guirral | 004-2 (hecha) | 2.ª | Aire | Staravia (Q2, AF) | 0,8 m |  |  |
| Pok64. Guirrenton | 004-3 (hecha) | 3.ª | Aire | Staraptor (Q3, AF) | 1,5 m |  |  |
| Pok65. Seacumber | 051-1 (hecha) | 1.ª | Agua | Corphish (Q2, AF) | 0,3 m | Ajuy | Erizo negro de los charcos, redondo y de púas cortas; la 2.ª, grande y de púas larguísimas. |
| Pok66. Seabrune | 051-2 (hecha) | 2.ª | Agua/Oscuridad | Crawdaunt (Q3, AF) | 0,8 m |  |  |
| Pok67. Pioto | 017-1 (hecha) | 1.ª | Veneno | Zubat (Q1, EN) | 0,3 m | Cueva de Ajuy | Polluelo insectívoro; la 2.ª, pitohui joven; la 3.ª, ave del paraíso que desprende veneno de las alas, con aguijones o garras como rasgo propio. |
| Pok68. Pitohui | 017-2 (hecha) | 2.ª | Veneno/Aire | Golbat (Q3, EN) | 0,8 m |  |  |
| Pok69. Pitox | 017-3 (hecha) | 3.ª | Veneno/Aire | Crobat (Q4, EN) | 1,5 m |  |  |
| Pok70. Geods | 061-1 (hecha) | 1.ª | Roca | Anorith (Q2, AF) | 0,5 m | Cueva de Ajuy | Geoda con forma de fósil; la 2.ª, escarabajo atlas o hércules cristalino, con geodas. **Fósil** (autor, 2026-12-13; `HISTORIA-DUDAS.md`). |
| Pok71. Beetlex | 061-2 (hecha) | 2.ª | Roca/Bicho | Armaldo (Q4, AF) | 1,4 m |  |  |
| Pok72. Escolper | 079 (hecha) | única | Veneno/Bicho | Seviper (Q3, AE) | 1,8 m | Cofete (opcional) | Escolopendra: ciempiés gigante de las piedras, con colores de aviso. |
| Pok73. Fisilla | 052-1 (hecha) | 1.ª | Veneno | Shellos (Q2, EN) | 0,4 m | Sotavento | Carabela: medusa con una vela azul que flota en la laguna; la 2.ª, colonia grande con vela de colores. |
| Pok74. Polisilla | 052-2 (hecha) | 2.ª | Veneno/Agua | Gastrodon (Q3, TE) | 1,2 m |  |  |
| Pok75. Petrowstal | 082 (hecha) | única | Roca/Mental | Lunatone (Q3, AE) | 1,0 m | Tindaya (opcional) (rara) | Piedra de la montaña sagrada: roca clara con grabados que flota y medita. |
| Pok76. Euphi | 050-1 (hecha) | 1.ª | Planta | Cacnea (Q2, AE) | 0,4 m | Cofete (opcional) | Cardón de Jandía: brote de cardón de brazos cortos; la 2.ª, gran cardón con brazos de candelabro y savia tóxica. |
| Pok77. Euphoraz | 050-2 (hecha) | 2.ª | Planta/Veneno | Cacturne (Q3, AE) | 1,8 m |  |  |

### Gran Canaria

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok78. Ampert | 067-1 (hecha) | 1.ª | Eléctrico | Psyduck (Q2, AE) | 0,5 m | La Isleta | Tembladera: raya eléctrica de la arena del puerto; la 2.ª, grande, con alas que chispean. |
| Pok79. Plasmon | 067-2 (hecha) | 2.ª | Eléctrico/Agua | Golduck (Q4, AE) | 1,6 m |  |  |
| Pok80. Nageel | 041-1 (hecha) | 1.ª | Agua | Magikarp (Q1, TF) | 0,4 m | La Isleta | Anguila abisal; la 2.ª, un leviatán. |
| Pok81. Levarok | 041-2 (hecha) | 2.ª | Agua | Gyarados (Q4, AF) | 4,0 m |  |  |
| Pok82. Boltif | 057-1 (hecha) | 1.ª | Eléctrico/Agua | Joltik (Q2, AE) | 0,1 m | La Isleta | Pez volador eléctrico (autor, 2026-12-09). |
| Pok83. Bolterion | 057-2 (hecha) | 2.ª | Eléctrico/Agua | Galvantula (Q3, AE) | 0,8 m |  |  |
| Pok84. Ferrox | 056-1 (hecha) | 1.ª | Acero | Trubbish (Q2, EN) | 0,6 m | La Isleta | Enredo: bola de redes de pesca viejas y plástico; la 2.ª, gran mole de redes. Sustituye a Basún, descartado. |
| Pok85. Ferronaut | 056-2 (hecha) | 2.ª | Acero | Garbodor (Q3, TF) | 1,9 m |  |  |
| Pok86. Quantum | 080 (hecha) | única | Eléctrico/Espectral | Plusle (Q3, AE) | 1,2 m | La Isleta (rara) | Electrón, energía difusa, que parece que no ocupa espacio. Energía cuántica (autor, 2026-12-09). |
| Pok87. Galvallo | 081 (hecha) | única | Lucha/Eléctrico | Minun (Q3, AE) | 0,4 m | Maspalomas (opcional) (rara) | Gallo de pelea. |
| Pok88. Piodis | 003-1 (hecha) | 1.ª | Común | Pidove (Q1, AF) | 0,3 m | Las cumbres | Perdiz moruna: polluelo; la 2.ª, perdiz de collar; la 3.ª, gran perdiz de cresta roja. |
| Pok89. Piorion | 003-2 (hecha) | 2.ª | Común/Aire | Tranquill (Q2, AF) | 0,6 m |  |  |
| Pok90. Aureopio | 003-3 (hecha) | 3.ª | Común/Aire | Unfezant (Q3, AF) | 1,2 m |  |  |
| Pok91. Amandalia | 039-1 (hecha) | 1.ª | Planta | Cherubi (Q1, AE) | 0,4 m | Las cumbres | Almendrita: capullo de almendro cerrado; la 2.ª, se abre en flor de almendro cuando hay sol. |
| Pok92. Floralmia | 039-2 (hecha) | 2.ª | Planta | Cherrim (Q3, AE) | 0,5 m |  |  |
| Pok93. Rockflare | 083 (hecha) | única | Roca/Infernal | Solrock (Q3, AF) | 1,2 m | Bandama (opcional) (rara) | Bomba volcánica: roca redonda y agrietada, con lava dentro, que salió volando del cráter. |
| Pok94. Nictorite | 071 (hecha) | única | Oscuridad/Roca | Sableye (Q2, EN) | 0,5 m | Guayadeque | Tabona: duendecillo tallado en obsidiana negra que vive en las casas cueva. |
| Pok95. Tufmace | 068-1 (hecha) | 1.ª | Tierra | Drilbur (Q2, AF) | 0,4 m | Guayadeque | Cantero: criaturita con cola de maza de piedra que pica la toba de las casas cueva; la 2.ª, gran cantero con brazos de pico de hierro. Sustituye a Tunelín, descartado. |
| Pok96. Pickace | 068-2 (hecha) | 2.ª | Tierra/Acero | Excadrill (Q4, AF) | 1,0 m |  |  |
| Pok97. Tibicena | 078 (hecha) | única | Oscuridad A | Absol (Q3, AF) | 1,6 m | Guayadeque (rara) | Lámina del autor (la leyenda del tibicena). |
| Pok98. Chimpunché | 025-1 (hecha) | 1.ª | Lucha | Slakoth (Q1, AF) | 0,8 m | Las cumbres | Burro: se pasa el día tumbado; la 2.ª, no para quieto y cocea; la 3.ª, enorme burro luchador que solo pelea cuando quiere. La 3.ª es Q5: la vigila el autor. |
| Pok99. Punchemo | 025-2 (hecha) | 2.ª | Lucha | Vigoroth (Q3, AF) | 1,4 m |  |  |
| Pok100. Gorstoll | 025-3 (hecha) | 3.ª | Lucha | Slaking (Q5, AF) | 2,2 m |  |  |
| Pok101. Caprún | 010-1 (hecha) | 1.ª | Tierra A | Shinx (Q1, AF) | 0,5 m | Roque Nublo | Lámina del autor. |
| Pok102. Terrén | 010-2 (hecha) | 2.ª | Tierra A | Luxio (Q2, AF) | 1,1 m |  |  |
| Pok103. Terracán | 010-3 (hecha) | 3.ª | Tierra A | Luxray (Q4, AF) | 2,5 m |  |  |
| Pok104. Volcel | 020-1 (hecha) | 1.ª | Eléctrico A | Tynamo (Q1, EN) | 0,4 m | Roque Nublo | Lámina del autor. |
| Pok105. Volsatur | 020-2 (hecha) | 2.ª | Eléctrico A | Eelektrik (Q3, EN) | 1,5 m |  |  |
| Pok106. Resonvolt | 020-3 (hecha) | 3.ª | Eléctrico A | Eelektross (Q4, EN) | 4,0 m |  |  |
| Pok107. Voltecko | 036-1 (hecha) | 1.ª | Eléctrico A | Electrike (Q1, AE) | 0,6 m | Tejeda y Artenara | Lámina del autor. |
| Pok108. Ampertan | 036-2 (hecha) | 2.ª | Eléctrico A | Manectric (Q3, AE) | 1,5 m |  |  |
| Pok109. Isaturn | 073 (hecha) | única | Lucha | Spinda (Q2, EN) | 1,1 m | Tejeda y Artenara | Bailador de isa que da vueltas, se marea y marea al rival. Le va al gimnasio de Lucha, el de la confusión. |
| Pok110. Pasteril | 077 (hecha) | única | Lucha | Zangoose (Q3, AF) | 1,3 m | Tejeda y Artenara | Saltador de garrote: criatura ágil que salta riscos con un palo largo, como en el salto del pastor. |
| Pok111. Carnanta | 033-1 (hecha) | 1.ª | Lucha | Shroomish (Q1, TE) | 0,4 m | Tamadaba | Piña de pino canario que rueda; la 2.ª, luchador de piña que reparte patadas. |
| Pok112. Triflorra | 033-2 (hecha) | 2.ª | Lucha/Planta | Breloom (Q3, AF) | 1,2 m |  |  |
| Pok113. Mestacul | 042-1 (hecha) | 1.ª | Agua | Feebas (Q1, TE) | 0,6 m | Maspalomas (opcional) | Lisa gris y fea de la charca del oasis; la 2.ª, gran pez precioso con velos de colores. |
| Pok114. Nefratan | 042-2 (hecha) | 2.ª | Agua | Milotic (Q4, TE) | 2,5 m |  |  |

### Tenerife

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok44. Guayota | 095 | única | Infernal/Mental A | Reshiram (Q5, AE) | 3,5 m | El Teide, por dentro (leyenda; al abrir el Sello) | Lámina del autor: la leyenda infernal, del pueblo de la Colada. Encerrada dentro del Teide, como Guayota en el mito: por eso el Teide está cerrado y retumba; se la encuentra al abrir el Sello. |
| Pok47. Abisnoon | 093 (hecha) | única | Agua/Oscuridad | Kyogre (Q5, AE) | 5,0 m | Cueva del Viento, lo más hondo (leyenda) | La leyenda del agua, del pueblo del Jameo: gran criatura blanca y ciega de los tubos de lava, escondida en lo más hondo de la Cueva del Viento. |
| Pok115. Ninef | 001-1 (hecha) | 1.ª | Bicho | Wurmple (Q1, EN) | 0,3 m | Anaga | Oruga de la laurisilva; la 2.ª, capullo colgado; la 3.ª, gran mariposa blanca y verde. |
| Pok116. Ninflit | 001-2 (hecha) | 2.ª | Bicho | Cascoon (Q1, TF) | 0,6 m |  |  |
| Pok117. Ninfast | 001-3 (hecha) | 3.ª | Bicho/Aire | Dustox (Q2, TE) | 1,0 m |  |  |
| Pok118. Hurstik | 030-1 (hecha) | 1.ª | Oscuridad | Poochyena (Q1, AF) | 0,4 m | Anaga | Gato del monte: gatito negro asilvestrado; la 2.ª, gran gato de ojos amarillos. |
| Pok119. Umbraron | 030-2 (hecha) | 2.ª | Oscuridad | Mightyena (Q3, AF) | 1,0 m |  |  |
| Pok120. Hurón | 053-1 | 1.ª | Veneno | Stunky (Q2, EN) | 0,4 m | Anaga | Hurón de la caza del conejo, que suelta mal olor; la 2.ª, grande y de cola esponjada. |
| Pok121. Toxukunk | 053-2 (hecha) | 2.ª | Veneno | Skuntank (Q3, EN) | 1,0 m |  |  |
| Pok122. Ironthorn | 065-1 (hecha) | 1.ª | Acero | Bronzor (Q2, TF) | 0,5 m | La Laguna | Farol de hierro de calle antigua con una llamita dentro; la 2.ª, farol grande que alumbra a las ánimas. |
| Pok123. Ironplasm | 065-2 (hecha) | 2.ª | Acero/Espectral | Bronzong (Q4, TF) | 1,3 m |  |  |
| Pok124. Coppernum | 072 (hecha) | única | Acero | Mawile (Q2, TF) | 0,6 m | La Laguna (rara) | Aldaba de bronce con cara, de las puertas antiguas, que muerde. |
| Pok125. Waterbob | 002-1 (hecha) | 1.ª | Agua | Azurill (Q1, TE) | 0,3 m | Puerto de la Cruz | Tortuga boba: cría recién salida del huevo; la 2.ª, tortuga marina joven; la 3.ª, gran tortuga marina. |
| Pok126. Wasertor | 002-2 (hecha) | 2.ª | Agua | Marill (Q1, EN) | 0,8 m |  |  |
| Pok127. Wasertan | 002-3 (hecha) | 3.ª | Agua | Azumarill (Q3, EN) | 1,8 m |  |  |
| Pok128. Grandmar | 074 (hecha) | única | Agua | Luvdisc (Q2, EN) | 0,6 m | Puerto de la Cruz | Vieja: pez loro rojo y redondo de los charcos. |
| Pok129. Slurpital | 063-1 (hecha) | 1.ª | Acero | Shieldon (Q2, TF) | 0,5 m | Cueva del Viento | Tortuga gigante de las islas, que se creía extinta: cría con caparazón de piedra; la 2.ª, coraza de piedra y hierro. |
| Pok130. Snailito | 063-2 (hecha) | 2.ª | Acero/Roca | Bastiodon (Q4, TF) | 1,5 m |  |  |
| Pok131. Ishiro | 062-1 (hecha) | 1.ª | Roca A | Cranidos (Q2, AF) | 0,9 m | Cueva del Viento | Lámina del autor (dino-casco-roca.jpg): dinosaurio con casco de roca. Ishiradon es la estrella de la líder de Roca. |
| Pok132. Ishiradon | 062-2 (hecha) | 2.ª | Roca A | Rampardos (Q4, AF) | 1,6 m |  |  |
| Pok133. Ánima de lava | 089 | única | Espectral | Spiritomb (Q4, EN) | 1,0 m | Cueva del Viento (rara) | Ánima atrapada en una lágrima de lava del tubo volcánico. |
| Pok135. Barskew | 059-1 (hecha) | 1.ª | Agua | Buizel (Q2, AF) | 0,8 m | Los Gigantes (costa) | Delfín mular: cría juguetona; la 2.ª, delfín acróbata. |
| Pok136. Mulartin | 059-2 (hecha) | 2.ª | Agua | Floatzel (Q4, AF) | 2,0 m |  |  |
| Pok137. Bastir | 047-1 (hecha) | 1.ª | Oscuridad | Carvanha (Q2, AF) | 0,8 m | Los Gigantes (costa) | Morena de las grietas; la 2.ª, gran morena negra. |
| Pok138. Burnet | 047-2 (hecha) | 2.ª | Oscuridad/Agua | Sharpedo (Q3, AF) | 2,5 m |  |  |
| Pok139. Squititan | 090 (hecha) | única | Hielo/Agua | Lapras (Q4, EN) | 3,5 m | Los Gigantes (costa) (rara) | Calamar gigante de las aguas profundas y frías. |
| Pok140. Foxyce | 058-1 (hecha) | 1.ª | Hielo | Snorunt (Q2, EN) | 0,5 m | Las Cañadas | Neverita: cría que guarda nieve en su caparazón, como los pozos de nieve del Teide; la 2.ª, grande y helada. |
| Pok141. Foxartic | 058-2 (hecha) | 2.ª | Hielo | Glalie (Q4, EN) | 1,5 m |  |  |
| Pok142. Wallice | 015-1 (hecha) | 1.ª | Hielo | Solosis (Q1, AE) | 0,4 m | Las Cañadas | Cristalito de escarcha de las retamas; la 2.ª, ramillete de cristales; la 3.ª, gran flor de hielo. |
| Pok143. Fortrice | 015-2 (hecha) | 2.ª | Hielo | Duosion (Q2, AE) | 1,0 m |  |  |
| Pok144. Glacient | 015-3 (hecha) | 3.ª | Hielo/Mental | Reuniclus (Q4, AE) | 2,0 m |  |  |
| Pok145. Lizyard | 019-1 (hecha) | 1.ª | Planta | Budew (Q1, AE) | 0,3 m | Las Cañadas | Tajinaste: brote; la 2.ª, con espigas de flores; la 3.ª, gran torre de flores rojas que suelta polen tóxico. |
| Pok146. Lizeven | 019-2 (hecha) | 2.ª | Veneno/Planta | Roselia (Q3, AE) | 0,8 m |  |  |
| Pok147. Lizatox | 019-3 (hecha) | 3.ª | Veneno/Planta | Roserade (Q4, AE) | 2,0 m |  |  |
| Pok148. Quetzaón | 101 (hecha) | única | Ancestral/Aire | Rayquaza (Q5, EN) | 7,0 m | El Teide, la cima (leyenda) | Guardián del Sello, que vive en lo alto del Teide. |
| Pok149. Hieltitan | 099 (hecha) | única | Hielo | Regice (Q5, TE) | 2,0 m | Cueva del Hielo del Teide (leyenda) | Guardián de la Cueva del Hielo, junto a la cima del Teide. |
| Pok191. Magmín | 016-1 | 1.ª | Infernal A | Litwick (Q1, AE) | 0,4 m | Las Cañadas | Lámina del autor. Nace del Teide: vive en Las Cañadas (autor, 2026-11-17). |
| Pok192. Lavtún | 016-2 | 2.ª | Infernal A | Lampent (Q2, AE) | 1,0 m |  |  |
| Pok193. Teidrón | 016-3 | 3.ª | Infernal A | Chandelure (Q4, AE) | 2,2 m |  |  |

### La Gomera

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok43. Leyenda verde | 094 | única | Planta/Tierra | Dialga (Q5, AE) | 4,0 m | Garajonay, el jardín de las Hespérides (leyenda) | La leyenda verde, del pueblo del Hoyo: escondida en la laurisilva de Garajonay, el jardín de las Hespérides de los antiguos; guarda frutos de oro y sangra savia de drago. |
| Pok150. Extrafil | 006-1 (hecha) | 1.ª | Mental | Ralts (Q1, AE) | 0,4 m | Hermigua y Agulo | Silbador: criaturita de orejas enormes que habla silbando, como el silbo gomero; la 2.ª, con orejas como alas; la 3.ª, alta y elegante, habla con la mente. |
| Pok151. Extravious | 006-2 (hecha) | 2.ª | Mental | Kirlia (Q1, AE) | 0,8 m |  |  |
| Pok152. Extrasion | 006-3 (hecha) | 3.ª | Mental | Gardevoir (Q4, AE) | 1,6 m |  |  |
| Pok153. Mentug | 049-1 (hecha) | 1.ª | Mental | Spoink (Q2, TE) | 0,5 m | Valle Gran Rey | Caracol de concha en espiral que hipnotiza; la 2.ª, gran caracol de concha brillante. |
| Pok154. Psitug | 049-2 (hecha) | 2.ª | Mental | Grumpig (Q3, TE) | 0,9 m |  |  |
| Pok155. Facetasm | 014-1 (hecha) | 1.ª | Espectral | Gothita (Q1, TE) | 0,4 m | Garajonay | Duende de musgo y niebla de la laurisilva; la 2.ª, más alto, con barba de líquenes; la 3.ª, guardiana del bosque. |
| Pok156. Deadtasm | 014-2 (hecha) | 2.ª | Espectral | Gothorita (Q2, TE) | 0,7 m |  |  |
| Pok157. Deadyard | 014-3 (hecha) | 3.ª | Espectral/Planta | Gothitelle (Q4, TE) | 1,5 m |  |  |
| Pok158. Muria | 046-1 (hecha) | 1.ª | Espectral | Munna (Q1, AE) | 0,6 m | Garajonay | Bruma: nubecilla de niebla con ojos que da sueño; la 2.ª, gran nube de niebla que viaja con el viento. |
| Pok159. Mormentus | 046-2 (hecha) | 2.ª | Espectral/Aire | Musharna (Q4, AE) | 1,1 m |  |  |
| Pok160. Coruja | 064-1 | 1.ª | Oscuridad | Zorua (Q2, AE) | 0,4 m | Garajonay | Coruja (lechuza) que crea ilusiones; la 2.ª, gran lechuza de cara blanca como una máscara. |
| Pok161. Coruja | 064-2 | 2.ª | Oscuridad/Mental | Zoroark (Q4, AE) | 1,2 m |  |  |
| Pok162. Miralín | 066-1 | 1.ª | Mental A | Elgyem (Q2, AE) | 0,5 m | Roque de Agando | Lámina del autor. |
| Pok163. Reflexán | 066-2 | 2.ª | Mental A | Beheeyem (Q4, AE) | 1,5 m |  |  |
| Pok164. Esporín | 040-1 | 1.ª | Planta A | Foongus (Q1, EN) | 0,4 m | Garajonay | Lámina del autor. |
| Pok165. Micelord | 040-2 | 2.ª | Planta A | Amoonguss (Q3, EN) | 1,1 m |  |  |
| Pok166. Mantis | 087 | única | Bicho/Mental | Sigilyph (Q4, AE) | 1,4 m | Valle Gran Rey | Mantis que reza y lee la mente. |
| Pok167. Bucio | 008-1 | 1.ª | Común | Whismur (Q1, EN) | 0,5 m | Los Órganos (costa) | Bucio: caracola que retumba al soplar; la 2.ª, más grande; la 3.ª, enorme caracola que atruena. |
| Pok168. Bucio | 008-2 | 2.ª | Común | Loudred (Q2, EN) | 1,0 m |  |  |
| Pok169. Bucio | 008-3 | 3.ª | Común | Exploud (Q4, EN) | 1,5 m |  |  |
| Pok170. Gara | 100 | única | Mental | Cresselia (Q5, TE) | 1,5 m | Alto de Garajonay (leyenda) | Inspirada en Gara, de la leyenda de Gara y Jonay: criatura de niebla y luna del alto de la isla. |
| Pok171. Jonay | 096 | única | Aire/Agua | Latios (Q5, AE) | 2,0 m | Entre Tenerife y La Gomera (leyenda errante) | Inspirada en Jonay, el que cruzó el mar desde Tenerife: vuela entre las dos islas. |

### La Palma

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok46. Soulbiter | 091 (hecha) | única | Tierra/Espectral | Groudon (Q5, AF) | 4,5 m | El fondo de La Caldera (leyenda) | La leyenda de tierra, del pueblo del Llano: duerme en el fondo de La Caldera de Taburiente. |
| Pok172. Flor de cumbre | 045-1 | 1.ª | Planta | Petilil (Q1, AE) | 0,5 m | La Caldera de Taburiente | Capullo de flor de cumbre; la 2.ª, bailarina de pétalos. |
| Pok173. Flor de cumbre | 045-2 | 2.ª | Planta | Lilligant (Q4, AE) | 1,1 m |  |  |
| Pok174. Pelotero | 086 | única | Bicho/Tierra | Pinsir (Q4, AF) | 1,4 m | La Caldera de Taburiente | Escarabajo pelotero que empuja una bola de tierra más grande que él. |
| Pok175. Bejeque | 060-1 | 1.ª | Planta | Lileep (Q2, TE) | 0,8 m | Garafía | Bejeque: roseta de hojas gordas pegada a la roca; la 2.ª, gran bejeque con hojas en abanico. |
| Pok176. Bejeque | 060-2 | 2.ª | Planta/Roca | Cradily (Q4, TE) | 1,5 m |  |  |
| Pok177. Carámbano | 088 | única | Hielo | Cryogonal (Q4, TE) | 1,1 m | Roque de los Muchachos | Carámbano: estalactita de hielo con ojos que cuelga de las rocas de la cumbre. |
| Pok178. Saltamontes gigante | 085 | única | Bicho/Lucha | Heracross (Q4, AF) | 1,5 m | Roque de los Muchachos | Saltamontes gigante sin alas de las cumbres, que da patadas. |
| Pok179. Tunera | 070-1 | 1.ª | Planta | Ferroseed (Q2, TF) | 0,6 m | Los Llanos y Tazacorte | Tunera: palita de tunera con espinas de metal; la 2.ª, gran tunera que lanza espinas. |
| Pok180. Tunera | 070-2 | 2.ª | Planta/Acero | Ferrothorn (Q4, TF) | 1,0 m |  |  |
| Pok181. Cochinilla | 055-1 | 1.ª | Bicho | Dwebble (Q2, TF) | 0,3 m | Los Llanos y Tazacorte | Cochinilla de la tunera, blanca y algodonosa; la 2.ª, gran bicho de caparazón rojo carmín. Sustituye a Cangrix, descartado. |
| Pok182. Cochinilla | 055-2 | 2.ª | Bicho | Crustle (Q3, TF) | 1,4 m |  |  |
| Pok183. Diablillo | 069-1 | 1.ª | Infernal | Darumaka (Q2, AF) | 0,6 m | Los Llanos y Tazacorte | Diablillo de fuegos artificiales, como el de las fiestas de Tijarafe; la 2.ª, gran diablo que escupe cohetes. |
| Pok184. Diablillo | 069-2 | 2.ª | Infernal/Oscuridad | Darmanitan (Q4, AF) | 1,3 m |  |  |
| Pok185. Lavax | 048-1 (hecha) | 1.ª | Infernal | Numel (Q2, AE) | 0,7 m | Fuencaliente | Tea: tronquito de pino resinoso con una llama; la 2.ª, gran tocón de tea ardiendo. |
| Pok186. Malpax | 048-2 (hecha) | 2.ª | Infernal | Camerupt (Q3, AE) | 1,9 m |  |  |
| Pok187. Guardián de las estrellas | 098 | única | Acero/Mental | Cobalion (Q5, TF) | 2,0 m | El observatorio del Roque (leyenda) | Guardián de las estrellas, en el observatorio del Roque. |

### El Hierro

| Pokédex | Id interno | Forma | Tipos | Estadísticas de | Altura | Zona | Idea |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pok45. Leyenda de roca | 092 | única | Roca/Aire | Zekrom (Q5, AF) | 4,0 m | El risco de Tibataje (leyenda) | La leyenda de roca, del pueblo del Risco: de basalto y viento, escondida en el risco de Tibataje, en la isla que ocultaron las ancestrales. |
| Pok188. Sanbor | 028-1 | 1.ª | Agua A | Deino (Q2, AF) | 1,0 m | Orchilla (llegada) (rara) | Lámina del autor. |
| Pok189. Borondis | 028-2 | 2.ª | Agua/Ancestral A | Zweilous (Q3, AF) | 4,0 m |  |  |
| Pok190. Atlantea | 028-3 | 3.ª | Agua/Ancestral A | Hydreigon (Q5, AE) | 9,0 m |  |  |
| Pok194. Curandera | 084 | única | Común | Audino (Q3, EN) | 1,1 m | El Garoé | Curandera: criatura redonda cubierta de hierbas medicinales que cura a las demás. |
| Pok195. Guanchín | 026-1 | 1.ª | Infernal A | Bagon (Q2, AF) | 0,6 m | La Cumbre (camino de la Bajada) | Lámina del autor. |
| Pok196. Menceyor | 026-2 | 2.ª | Infernal/Ancestral A | Shelgon (Q3, TF) | 1,4 m |  |  |
| Pok197. Achamán | 026-3 | 3.ª | Infernal/Ancestral A | Salamence (Q5, AF) | 2,5 m |  |  |
| Pok198. Tostador de gofio | 076 | única | Infernal/Tierra | Torkoal (Q3, TF) | 1,0 m | La Cumbre (camino de la Bajada) | Tostador de gofio: criatura horno de barro que tuesta el grano en la tripa. |
| Pok199. Lagarto gigante | 027-1 | 1.ª | Ancestral | Gible (Q2, AF) | 0,7 m | Frontera (opcional) (rara) | Lagarto gigante, que se creía extinto: cría de escamas grises; la 2.ª, con cresta; la 3.ª, enorme y antiguo, casi legendario. |
| Pok200. Lagarto gigante | 027-2 | 2.ª | Ancestral/Tierra | Gabite (Q3, AF) | 1,6 m |  |  |
| Pok201. Lagarto gigante | 027-3 | 3.ª | Ancestral/Tierra | Garchomp (Q5, AF) | 2,4 m |  |  |
| Pok202. Guardián del Tagoro | 097 | única | Infernal/Agua | Regirock (Q5, TF) | 2,5 m | El volcán bajo el mar de La Restinga (leyenda) | Guardián del volcán que nació bajo el mar de La Restinga. |
| Pok203. Guardiana del mar de nubes | 102 | única | Espectral/Ancestral | Giratina (Q5, EN) | 6,0 m | El mar de nubes (leyenda) | La que guarda el mar de nubes que escondió El Hierro. |

