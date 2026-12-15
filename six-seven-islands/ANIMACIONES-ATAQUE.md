# Animaciones de los ataques (propuesta, 2026-12-15)

Pedido del autor (2026-12-15): «¿haremos animaciones para los ataques? Tampoco una por ataque, pero a lo
mejor 2 o 3 entre todos los ataques de fuego, otras 2 o 3 para los físicos, otros tantos para los de agua…».
**Pendiente del sí del autor.**

## Lo que hay hoy

Al atacar, la criatura da una embestida (0,75 s) y la que recibe parpadea, tiembla y le saltan chispas del
color del tipo (`sistemas/combate/combate.ts`). Los de estado, un saltito. Nada viaja de una a otra.

## Propuesta: un motor de efectos con 5 formas, vestidas por tipo

Cada ataque usa una **forma**, y su **tipo** pone la partícula, el color y el sonido. Con 15 tipos y 2 o 3
formas por tipo salen entre 35 y 45 animaciones distintas, sin hacer una por ataque.

| Forma | Para qué ataques | Cómo se ve |
| --- | --- | --- |
| Contacto | físicos cuerpo a cuerpo | embestida y, en el golpe, un estallido del tipo |
| Proyectil | mágicos a distancia | una bola o ráfaga que viaja y revienta |
| Chorro | aliento, rayos, chorros | un haz continuo de una a otra (como el aliento del permafrost) |
| Desde arriba o desde el suelo | de área | cae (rocas, granizo, rayo) o brota (raíces, pinchos, géiser) |
| Aura | de estado | anillos o halo alrededor de quien lo usa |

Por defecto: físicos, contacto; mágicos, proyectil; de estado, aura. Los que piden otra forma la llevan en
sus datos (`efecto` en el ataque). El vestido de cada tipo:

| Tipo | Partícula | Tipo | Partícula |
| --- | --- | --- | --- |
| Infernal | llamas y humo | Agua | gotas y espuma |
| Planta | hojas y esporas | Eléctrico | zigzag y chispas |
| Hielo | cristales y escarcha | Roca | piedras |
| Tierra | polvo y terrones | Aire | remolinos |
| Veneno | burbujas moradas | Mental | ondas y anillos |
| Oscuridad | humo negro | Espectral | llamas fantasma |
| Acero | destellos metálicos | Lucha | impactos y estrellas |
| Bicho | enjambre y pinchos | Ancestral | glifos y runas |
| Común | estallido blanco | | |

## Cómo, y qué cuesta

- **Técnica:** partículas instanciadas con TSL, como el aliento de fuego que ya hay (`arte/aliento.ts`): un
  solo dibujo por efecto y menos de 2000 partículas. Funciona igual en WebGPU y WebGL2.
- **Recursos gratis:** las texturas de partículas del Particle Pack de Kenney (llama, humo, chispa,
  estrella, círculo), con licencia CC0. Hay que comprobar la licencia al bajarlo y apuntarla en
  `CREDITS.md`. No hace falta Meshy ni gastar dinero.
- **Fases:**
  1. El motor y las 5 formas, solo con el color del tipo: todos los ataques tienen ya algo.
  2. El vestido de los seis tipos más usados.
  3. El vestido del resto, y el sonido por forma.

  Coste: medio-alto, unas tres sesiones.
- **Velocidad:** con ×1,5 y ×2 en el menú, los efectos se aceleran igual; el que salta el texto, salta
  también el efecto.
