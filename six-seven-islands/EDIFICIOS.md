# Edificios con imagen y Meshy

Decidido por el autor (2026-12-07): los edificios emblemáticos y los gimnasios dejan de ser
provisionales hechos por código (`src/sistemas/mundo/canario.ts`). El autor genera la imagen y el
3D en Meshy. Claude escribe los prompts, mete cada modelo en su sitio del mapa y lo prueba.

## Cómo se hacen

1. **Imagen**, con el bloque de estilo de abajo. Las tres primeras (auditorio, castillo, catedral)
   son el modelo a seguir: trazo limpio, colores planos y fondo blanco.
2. **Meshy, Image to 3D:**
   - Malla en **triángulos** (tris), no en quads. El juego y el GLB solo usan triángulos; los quads
     sirven para editar en Blender o deformar al animar, y estos edificios no hacen ninguna de las
     dos cosas.
   - Unos **20.000** triángulos los grandes (auditorio, catedral, gimnasios) y **10.000** los
     pequeños (castillo, faro).
   - Con textura, usando la misma imagen.
   - Si la imagen está de frente (la catedral), mira los laterales antes de texturizar: si salen
     planos, se rehace la imagen en tres cuartos.
3. **Subida:** el GLB, con el nombre del edificio, a
   https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/fondos.
   Claude lo pasa a `conceptos/edificios/` y lo mete en el juego.

## Bloque de estilo (va al final de cada prompt)

> Hand-drawn game concept illustration of a single building, clean dark outlines, flat colours with
> soft shading, moderate detail. Three-quarter view from the front-left and slightly above, the
> whole building visible and centred, plain white background. No ground, no people, no plants, no
> text, no letters, no signs. Chunky, simple shapes: no thin spikes, poles or wires.

## Los gimnasios

Todos comparten la misma silueta, para que se reconozcan en cualquier isla (como los del género,
pero con diseño propio), y cada uno lleva la arquitectura de su isla y el emblema de su tipo. La
cámara del juego mira desde arriba y desde el sur, así que la azotea se ve mucho y la puerta va
siempre en la fachada de delante. Los solares miden de 7 a 9 casillas de ancho por 5 o 6 de fondo.

Parte común de los cinco prompts (va antes de lo de cada uno):

> A creature-battle gym building, wide and low: about 1.6 times wider than deep, two storeys at
> most. A large double door centred on the front facade, with three steps. Above the door, a big
> round medallion showing EMBLEM (no letters). A flat roof terrace with the same EMBLEM painted
> large on it. A COLOUR band along the top of the facade.

| Gimnasio | EMBLEM | COLOUR | Lo de su isla (en inglés, tras la parte común) |
| --- | --- | --- | --- |
| Lanzarote · Roca | a stylised volcano | warm brown | Lanzarote style: white lime-washed walls, dark volcanic stone base and corners, green wooden door and windows, chunks of black lava rock built into the left corner. |
| Fuerteventura · Aire | three curved wind gusts | light sky blue | Fuerteventura style: ochre-beige stone walls, dark green wooden door. Attached to the left corner, a round traditional windmill tower with four wide, chunky sails. |
| Gran Canaria · Eléctrico (Las Palmas) | a lightning bolt | golden yellow | Old-town Las Palmas style: ochre facade, dark wooden balconies, grey stone corners. On the roof, a short sturdy metal tower with two big round insulator coils. |
| Gran Canaria · Lucha (Agaete) | two hands clasped in a wrestling grip | deep crimson | A covered wrestling arena: stadium-shaped (a rectangle with rounded ends), white walls with a crimson base, wide entrance arch, shallow roof; on the roof, a big sand-coloured circle with a crimson border instead of a terrace. |
| Tenerife · Agua (Puerto de la Cruz) | three waves | bright blue | Tenerife colonial style: white walls, dark carved wooden balconies, volcanic stone corners. The roof terrace is a shallow rooftop pool with the wave emblem on its floor. |

## Edificios emblemáticos

| Edificio | Isla y zona | Dónde va | Estado |
| --- | --- | --- | --- |
| Auditorio | Tenerife, Santa Cruz | Junto al paseo del mar, solar de 7 × 5 | En el juego (2026-12-07) |
| Catedral | Tenerife, La Laguna | En lugar de la de bloques, 6 × 6 | En el juego (2026-12-07) |
| Castillo de San Felipe | Tenerife, Puerto de la Cruz | En la costa, al este, 5 × 5 | En el juego (2026-12-07) |

Cómo se meten: el GLB aligerado con `python3 -I herramientas/aligerar-glb.py --edificio` (de unos
9 MB a 1 MB: textura de color a 1K; `--edificio` gira hacia arriba las capas de azotea que Meshy deja
del revés, que se veían negras) va a `public/modelos/edificios/`; su solar, un `M` sin puerta en el
mapa, y su línea en `src/data/edificios-meshy.ts`. El mundo lo escala entero hasta caber en el solar,
mirando al sur.

**Tiendas y gimnasios** (2026-12-08), en `src/data/edificios-meshy.ts`:

- Las tres tiendas del autor (`tienda-verde`, `tienda-teja`, `tienda-roja`) salen al azar, siempre la
  misma en cada sitio. Estaban hechas a partir de supermercados reales: `herramientas/tiendas-sin-marca.py`
  cambia la mascota del medallón por una bolsa y el árbol del logotipo de verde a azul (R8).
- Gimnasios de Lanzarote, Fuerteventura, Las Palmas y Puerto de la Cruz, **provisionales**: el autor
  rehará algunos. El de Lucha (Agaete) llegó el 2026-12-09: ya están los cinco.
- Con puerta, el modelo se apoya en la fachada del solar y se corre hacia la puerta (las tiendas de
  4 casillas la tienen en la segunda).
- El centro de salud (`centro-salud`, 2026-12-08) es el refugio de todas las islas.

De otras islas («haremos también alguna cosa», autor, 2026-12-07). Propuesta de Claude, uno por
isla y en zonas ya hechas: el castillo de San Gabriel (Arrecife), la iglesia de Betancuria (hoy, de
código) y la catedral de Santa Ana (Las Palmas).

## Lo siguiente con Meshy (propuesta de Claude, 2026-12-07)

Por lo que más se nota, con el presupuesto de cada modelo para que vaya bien en portátiles:

| # | Qué | Cuántos | Triángulos | Por qué |
| --- | --- | --- | --- | --- |
| 1 | Los gimnasios | 5 | 20.000 | El objetivo de cada isla; los 5 en el juego (2026-12-09) |
| 2 | Refugio (centro de salud) y tienda | 2, para todas las islas | 8.000 | Hechos: en el juego |
| 3 | Gente importante: enfermera, tendero, los 5 líderes, el marinero | 8 | 5.000 | Hoy, 5 muñecos genéricos teñidos; Meshy les pone esqueleto y andar gratis |
| 4 | Las estatuas de las iniciales del museo | 4 | 5.000 | Lo primero que se ve al empezar; salen de las imágenes que ya hay |
| 5 | El barco entre islas y la guagua 111 | 2 | 8.000 | Hoy de bloques; se ven en cada viaje |
| 6 | Un emblemático por isla: castillo de San Gabriel, iglesia de Betancuria, catedral de Santa Ana | 3 | 10.000 a 30.000 | Cada isla reconocible |
| 7 | Animales de ambiente: camellos, cabras y los bueyes de la romería | 3 | 4.000 | Dan vida; Meshy anima gratis los cuadrúpedos |
| 8 | Entrenadores por oficio (bañista, excursionista, estudiante, pastor...) | 6 a 8 | 5.000 | Se reutilizan en todas las islas |

**Mejor por código, no con Meshy:** las casas normales, los árboles, las rocas, el suelo y el mar, que
se repiten cientos de veces y por código se dibujan juntos de una vez; y animar las criaturas, porque
Meshy solo anima humanoides y cuadrúpedos.

**Para que vaya en el PC:** textura a 1K y unos 1 MB por modelo (lo hace Claude al aligerarlo), y
reutilizar modelos entre islas. Esta máquina no tiene GPU: los FPS se miden en el portátil más flojo
del autor con `?depurar` (Santa Cruz es de las zonas más cargadas).
