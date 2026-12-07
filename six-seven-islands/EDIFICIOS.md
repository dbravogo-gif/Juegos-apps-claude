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

Cómo se meten: el GLB aligerado con `herramientas/aligerar-glb.py` (de unos 9 MB a 1 MB: textura de
color a 1K) va a `public/modelos/edificios/`; su solar, un `M` sin puerta en el mapa, y su línea en
`src/data/edificios-meshy.ts`. El mundo lo escala entero hasta caber en el solar, mirando al sur.

De otras islas («haremos también alguna cosa», autor, 2026-12-07). Propuesta de Claude, uno por
isla y en zonas ya hechas: el castillo de San Gabriel (Arrecife), la iglesia de Betancuria (hoy, de
código) y la catedral de Santa Ana (Las Palmas).
