# Personajes del autor

Aquí sube el autor las imágenes y los GLB de Meshy de los personajes, tal cual salen. Claude los
aligera (`herramientas/aligerar-glb.py`), junta las animaciones de cada uno en un solo GLB y los
pasa a `public/modelos/personas/`.

Enlace de subida: https://github.com/dbravogo-gif/Juegos-apps-claude/upload/main/six-seven-islands/conceptos/personajes

## Nombres de los archivos

Un archivo por animación, con el nombre del personaje delante. La imagen, con cualquier extensión.

| Quién | Imagen | GLB |
| --- | --- | --- |
| Los protagonistas: Dani, Héctor, Jorge, Aarón y Óscar (falta Germán) | `Dani.webp` | `Dani quieto.glb`, `Dani caminando.glb`, `Dani corriendo.glb` y `Dani acariciar.glb` |
| Tendero, enfermera y marinero | `Tendero.webp` | `Tendero quieto.glb` |
| Líderes: lucha, aire (volador), eléctrico, agua y roca | `Lider lucha.webp` | `Lider lucha quieto.glb` y `Lider lucha reto.glb` |

- **Mismo esqueleto en todas las animaciones de un personaje**, como sale de Meshy al animar el
  mismo modelo: así se juntan sin descuadrarse.
- **Triángulos:** unos 15.000 los protagonistas (se ven de cerca todo el rato) y unos 5.000 los
  demás.
- Si se suben con otro nombre, no pasa nada: Claude los busca aquí antes de nada.

## Qué animación lleva cada uno

- **Protagonistas:** quieto, caminando, corriendo y acariciar (la de arrodillarse y tender la mano,
  para la escena de recibir la inicial).
- **Líderes:** quieto y **una de reto**, que hacen al retarte antes del combate. La que más se
  parezca en la biblioteca de animaciones de Meshy:
  - Roca: cruzarse de brazos o un pisotón.
  - Aire: un gesto amplio con el brazo, como quien señala el viento.
  - Eléctrico: un puño arriba o señalarte.
  - Lucha: el saludo antes de la luchada (inclinarse o tender la mano).
  - Agua: el saludo militar del capitán.
- **Tendero, enfermera y marinero:** solo quieto. Si sobra tiempo, la enfermera con una
  inclinación al curar, pero no hace falta.

## Las iniciales oliendo la mano (2026-12-09)

Para la escena de recibir la inicial: Dani se arrodilla y ofrece la mano (`Acariciar_perro`, ya en
el juego), y la cría se acerca y la huele. Una por inicial, la forma 1, con el nombre «Inicial
<tipo> oler.glb» (agua, infernal, planta, roca, tierra, electrico). Que acabe parada delante, mirando
hacia arriba: el juego la junta con la animación de Dani.

