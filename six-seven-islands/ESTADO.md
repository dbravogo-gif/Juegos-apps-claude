# Estado de Six-seven islands

Actualizado: 2026-11-29. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

Gran Canaria (`ISLA-3.md`): hecha entera, fases 1 a 4, con lo del probador arreglado
(2026-11-23). Queda el barco a Tenerife: la isla 4 (`ISLA-4.md`) espera la aprobación del autor.

2026-11-25: vitrina 3D en la ficha; skills `rpg`, `level-design` y `threejs-*` instaladas; el
simulador de partida (`npm run equilibrio`, `EQUILIBRIO.md`). Revisión de todo el juego con esas
herramientas, terminada (`REVISION.md`, etapas 1 a 5): lo pequeño, arreglado y publicado (entre
otras cosas, la captura ya tiene cubo y la portada pregunta antes de borrar). El probador da 1,4 de
media en la rúbrica visual: no es premium.

2026-11-26: el autor contesta D1 a D8 y T1 a T3 (`RESUMEN-ISLAS.md`). Hechos D6 (nombres), D1
(iniciales) y D3 (repartidor, que da Chano en Las Palmas); refugios comprobados. Primeras criaturas
pasadas a 3D por Claude con la API de Meshy: la lisa de duna y el conejo de jable (Pok50-54), Chestil,
Marach, Camwee, Perstin y Presin (Pok55, Pok57-60) y, el 2026-11-27, Pok56 y Pok61 a Pok75: 57
criaturas en el juego, en la hierba de Fuerteventura y Gran Canaria; el 2026-11-29, Pok78-81 (61).
Fondos pintados del autor (2026-11-29): los 12 de combate, con las criaturas encajadas en cada uno
(`encaje.ts`), y los 17 de evolución, con la criatura en su plataforma y fantasmas en la Espectral.
Quedan por pasos: D7 tamaños, D5
gimnasio de Aire, D8 miniaturas y D4 tiendas (cubos en su orden de siempre). Tenerife: recorrido
del autor en dos ramas (`ISLA-4.md`); se construye cuando dé la salida. Sonidos por rango
(2026-11-27): aparecer y salir del cubo, más épicos del rango 1 al 5 y propios para legendarias
(`core/rango.ts`); lanzar el cubo, rehecho.

## Hecho

- Diseño aprobado (2026-11-07). `F01` a `F03`: andamiaje, núcleo (`core/ORIGEN.md`) y combate
  N contra N, con 1.000 combates de bots en las pruebas. Las criaturas salen de Meshy.

## Siguiente

1. Lanzarote (`ISLA-1.md`) y Fuerteventura (`ISLA-2.md`, fases 1 a 4) se juegan enteras:
   hierba, combate, captura, entrenadores, gimnasios de Roca y Aire, menús, guardado y barco.
   Historia cerrada (`HISTORIA.md`), hecha en Lanzarote y Fuerteventura.
2. Arte con Meshy (`prompts-meshy.md`): criaturas y edificios singulares.
3. Criaturas: reglas en `CRIATURAS.md`; el plan de las 203 para Meshy en `PLAN-CRIATURAS.md`
   (`herramientas/criaturas/plan.py`). Ya en el juego, a su altura, 31 criaturas del autor (Pok16 a
   Pok42, Pok48–49 y el dinosaurio), con `herramientas/criaturas/juego.py` (ARCHITECTURE.md). Las iniciales,
   con sus tres formas; las criaturas evolucionan tras el combate, con el Sello.

4. Tenerife (`ISLA-4.md`), por fases, cuando el autor dé la salida. Las criaturas
   Eléctricas, cuando el autor las haga en Meshy: la isla y el gimnasio las usan provisionales.
5. Música grabada lista: falta que el autor suba las pistas (`src/assets/musica/LEEME.md`).

## Pendiente del autor

Probar las criaturas nuevas y Fuerteventura, aprobar Gran Canaria (`ISLA-3.md`) y lo demás de
la lista viva de `PENDIENTES.md` («Tareas del autor»).

## Defectos conocidos

- Solo ordenador desde 2026-11-08: falta medir los FPS en los PC del autor y sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo y los personajes de KayKit son provisionales.
