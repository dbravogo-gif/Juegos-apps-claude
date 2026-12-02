# Estado de Six-seven islands

Actualizado: 2026-12-02. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**Tenerife (`ISLA-4.md`):** fase 1 hecha (2026-11-30: barco, Santa Cruz, La Laguna y Anaga) y, de
la fase 2 entera (2026-12-02): Puerto de la Cruz con el gimnasio de Agua y sus regatas por rumbo,
La Matanza y la romería de Tegueste. Fase 3a: la guagua 111 y Radazul con buceo. Siguiente: Abades
y Buzanada.

Gran Canaria (`ISLA-3.md`), hecha entera. Revisión de todo el juego con las skills (`REVISION.md`)
y el simulador de partida (`npm run equilibrio`, `EQUILIBRIO.md`). Decisiones D1 a D8 y T1 a T3 del
autor en `RESUMEN-ISLAS.md`; quedan por pasos D7 tamaños, D5 gimnasio de Aire, D8 miniaturas y D4
tiendas. 61 criaturas en el juego, pasadas a 3D con la API de Meshy. Fondos pintados del autor: los
12 de combate, encajados (`encaje.ts`), y los 17 de evolución. Sonidos por rango (`core/rango.ts`).
La línea que se transforma, avión ↔ robot (`data/transformables.ts`), con su despiece animado.
Aprobados y pendientes de Claude: los ataques (`PLAN-ATAQUES.md`) y la agarrada del terrero.

## Hecho

- Diseño aprobado (2026-11-07). `F01` a `F03`: andamiaje, núcleo (`core/ORIGEN.md`) y combate
  N contra N, con 1.000 combates de bots en las pruebas. Las criaturas salen de Meshy.

## Siguiente

1. Tenerife (`ISLA-4.md`), fases 2 a 5; los ataques (`PLAN-ATAQUES.md`) y la agarrada del terrero.
2. Criaturas: reglas en `CRIATURAS.md`, plan de las 203 en `PLAN-CRIATURAS.md`, al juego con
   `herramientas/criaturas/juego.py`. Las Eléctricas, cuando el autor las haga en Meshy.
3. Música grabada lista: falta que el autor suba las pistas (`src/assets/musica/LEEME.md`).

## Pendiente del autor

Probar Tenerife (fase 1) y pintar sus cuatro fondos; lo demás, en la lista viva de
`PENDIENTES.md` («Tareas del autor»).

## Defectos conocidos

- Solo ordenador desde 2026-11-08: falta medir los FPS en los PC del autor y sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo y los personajes de KayKit son provisionales.
