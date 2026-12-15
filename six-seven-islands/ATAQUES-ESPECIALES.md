# Ataques especiales: uno por inicial y uno por leyenda (2026-12-15)

Lo pidió el autor: «deberemos hacer además ataques especiales que sean específicos de algún legendario y uno
de cada inicial». **Aprobado por el autor el mismo día**, con el efecto al 40 % y otro nombre para el de
fuego. **En el juego:** los de las cuatro iniciales nuevas, los de Roca y Eléctrico ajustados, y los de Hieltitan y
Quetzaón. Los de las demás leyendas entran al crear cada una.

## La regla (autor, 2026-12-15)

- **Algo menos de fuerza, con un efecto especial:** poder 80, 10 PP y un efecto secundario más probable de lo
  normal (**40 %**, autor; los normales van del 10 al 30 %). Lo vigilan `ataques.py` y `tests/aprendizaje.test.ts`.
- **El efecto sale de cómo es la criatura** (sus setas, sus orejas, sus fantasmas, su excursión).
- **Las iniciales lo aprenden al llegar a su forma final** (al evolucionar, nivel 34).
- **Nadie más lo aprende** (lo vigila `tests/aprendizaje.test.ts`, como los exclusivos de ahora).
- Con 80 de poder quedan por debajo de los mejores de cada tipo (90 a 120): son otra opción, no la obligada.

## Iniciales

Roca y Eléctrico ya tienen exclusivos; se marca uno de los suyos como especial y se ajusta a la regla.

| Línea (forma final) | Su aspecto | Ataque | Tipo · clase | Efecto (40 %) | Cómo se ve |
| --- | --- | --- | --- | --- | --- |
| Agua (Krantacor) | Cocodrilo excursionista: mochila, bastones y un muslo de pollo | **Mordida montañera** | Agua · físico | Baja 1 el Escudo del rival (los dientes le rompen la coraza) | Embestida con las fauces abiertas y una salpicadura |
| Planta (Transcecko) | Setas psicodélicas en la espalda | **Setas del delirio** | Planta · mágico | Ciega al rival 2 a 5 turnos: ve cosas que no hay y falla más | Una nube de esporas de colores sobre el rival |
| Infernal (Mimiflam) | Orejas enormes y arco de fuego | **Eco de brasas** (nombre nuevo: el autor no quiso «Flecha al oído»; espera su sí) | Infernal · mágico | Quema al rival. **No falla nunca:** sus orejas oyen dónde está | Tensa el arco, la oreja se gira y vuela una flecha de fuego |
| Tierra (Sunaiki) | Fantasma cósmico que sale de un remolino de arena | **Torbellino de ánimas** | Tierra · mágico | Baja 1 la Celeridad del rival: las ánimas lo agarran de los tobillos | Un remolino de arena con caras que sube alrededor del rival |
| Roca (Reactolito) | — | **Lixiviación** (ya existe, se sigue aprendiendo al 32) | Veneno · físico | Drena la mitad del daño (sin cambio); pasa de 75 a 80 y de 20 a 10 PP | La de ahora |
| Eléctrico (Umbrayo) | El espolón del ornitorrinco | **Espolón voltaico** (ya existe, se sigue aprendiendo al 22) | Eléctrico · físico | Envenena: del 30 al 40 %; pasa de 70 a 80 y de 20 a 10 PP | La de ahora |

## Leyendas

Con la misma regla. Hieltitan y Quetzaón ya están en el juego; las demás lo reciben al crearse.

| Leyenda | Ataque | Tipo · clase | Efecto (40 %) | Por qué |
| --- | --- | --- | --- | --- |
| Hieltitan | **Permafrost** (en el juego, al 57) | Hielo · mágico | Baja 1 la Celeridad (el suelo se congela) | Su historia: el hielo que funde el fuego |
| Quetzaón | **Glifo alado** (en el juego, al 55) | Ancestral · físico | Sube 1 su Celeridad | Los jeroglíficos de la sima |
| Guayota | **Furia del Echeyde** | Infernal · mágico | Quema | El Teide (Echeyde) que retumba |
| Soulbiter | **Apagón de almas** | Espectral · mágico | Ciega | El apagón del cementerio de Taganana |
| Abisnoon | **Corriente del abismo** | Agua · mágico | Baja 1 la Celeridad | Las corrientes del pasadizo de Radazul |
| Leyenda verde (Pok43) | **Sangre de drago** (antes «Savia de drago», que ya es un ataque de Planta) | Planta · mágico | Drena la mitad del daño | La sangre del drago |
| Gara (Pok170) | **Mal presagio** | Mental · mágico | Baja 1 la Magia | Lo que vio Gara en el agua |
| Jonay (Pok171) | **Trueno de Los Órganos** | Eléctrico · mágico | Paraliza | Si pasa a ser la leyenda eléctrica (pregunta 3 de `REVISION-CRIATURAS.md`) |
| Guardián de las estrellas (Pok187) | **Lluvia de estrellas** | Acero · mágico | Ciega | El observatorio |
| Leyenda de roca (Pok45) | **Desplome del risco** | Roca · físico | El rival pierde el turno si no ha actuado | El risco de Tibataje |
| Guardián del Tagoro (Pok202) | **Vapor del Tagoro** | Infernal · mágico | Quema | El volcán bajo el mar de La Restinga |
| Guardiana del mar de nubes (Pok203) | **Mar de nubes** | Espectral · mágico | Ciega | La que esconde El Hierro |

## Cómo está hecho

- Los ataques, en `herramientas/criaturas/ataques.py` (escalón `especial`; escribe `src/data/ataques.ts` con
  `ATAQUES_EXCLUSIVOS`, `ATAQUES_DE_LEYENDA` y `ATAQUES_ESPECIALES`). Quién los aprende, en `aprendizaje.py`:
  `ESPECIAL_INICIAL` (forma final, al 34) y `ESPECIAL_LEYENDA` (antes del 65 al que se capturan; Quetzaón deja
  Hilo de seda, del nivel 5, para no pasar de 14 ataques).
- Lixiviación y Espolón voltaico se siguen aprendiendo a su nivel (32 y 22): pasarlos al 34 dejaba al ornitorrinco
  sin ataque eléctrico físico entre el 22 y el 28.
- Presentación: Eco de brasas, proyectil (una flecha); Permafrost, vertical (el suelo se congela); los demás, por
  la regla. En la entrega 2 del combate visual, un aspecto propio.
- Equilibrio (2026-12-15): solo cambia el Espolón voltaico a 80; Voltorrinco tumba de un golpe a Azurvan (líder de
  Aire) y a Seaglide (3.er aprendiz Eléctrico), que antes necesitaban dos. Las probabilidades de ganar no cambian.
