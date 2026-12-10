# Estado de Six-seven islands

Actualizado: 2026-12-10. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**La Gomera (`ISLA-5.md`):** fase 1 hecha (2026-12-09): San Sebastián, Hermigua y Agulo, y
Garajonay con la escena del silbo. Fase 2 (Agando y el gimnasio de Mental), cuando el autor elija la
mecánica. Tenerife (`ISLA-4.md`) y Gran Canaria (`ISLA-3.md`), hechas enteras. Revisión con las skills (`REVISION.md`) y el simulador
(`npm run equilibrio`); decisiones del autor en `RESUMEN-ISLAS.md`. 66 criaturas de Meshy; 12 fondos
de combate y 17 de evolución; los 151 ataques (`PLAN-ATAQUES.md`). Escena de la inicial (D8), discos
de técnicas (D4), edificios de Meshy (`EDIFICIOS.md`) y sexta inicial, el ornitorrinco, con el
círculo de seis. Pueblos con los nombres del autor; Dumbotron, Infernal/Acero. Gente de Meshy del
autor (los cuatro amigos jugables, oficios, entrenadores y líderes), animales (cabras, gallotias,
camellos y bueyes), barco, guagua y música propia por gimnasio (`src/arte/`; 2026-12-09). Unos 40 %
de entrenadores obligatorios en cada isla (`tests/obligatorios.test.ts`; 2026-12-10). En combate y
menús (2026-12-10): velocidad ×1,5 y ×2, barra de experiencia animada, subidas y bajadas en chips y
con la tecla S, controles configurables y desobediencia al 20 %.

## Siguiente

1. Lo que parece de prototipo, en el orden del autor (D9): criaturas y golpes sin animación, pasos
   cerrados de bloques lisos y vacíos de Sotavento, Ajuy y Cofete. Después, los interiores de los
   gimnasios y la pelea opcional del aeropuerto del sur de Tenerife.
2. Criaturas: `CRIATURAS.md` y `PLAN-CRIATURAS.md`, al juego con `herramientas/criaturas/juego.py`
   (los datos son generados: una prueba lo exige). Personajes del autor en `conceptos/personajes/`.
3. Lo que el autor suba (`TAREAS-AUTOR.md`): sonidos de Kenney, música de los gimnasios, las tres
   estatuas que faltan y los grandes almacenes, cuando diga dónde.
4. Al final: «Reglas de la partida» (reto, semilla, tope de nivel; autor, 2026-12-10).

## Pendiente del autor

Todo en `TAREAS-AUTOR.md`, con enlace fijo en cada mensaje.

## Defectos conocidos

- Solo ordenador desde 2026-11-08: FPS bien en el portátil del autor (2026-12-10); faltan sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo son provisionales hasta tener las seis de Meshy; queda gente de KayKit en
  algunos pueblos.
- La vitrina de la ficha: textura a 2K solo en las 31 criaturas de antes del 2026-11-25 (`detalle.py`).
- Compañera en el agua (2026-12-10): ya no reaparece en el agua, pero el caso exacto del autor no se reprodujo.
