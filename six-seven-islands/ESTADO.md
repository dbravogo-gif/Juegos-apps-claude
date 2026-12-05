# Estado de Six-seven islands

Actualizado: 2026-12-04. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**Tenerife (`ISLA-4.md`):** fases 1 y 2 hechas, con el gimnasio de Agua y sus regatas por rumbo;
la 3 (guagua 111, Radazul con buceo, Abades y Buzanada) y la 4 (Los Cristianos, Los Gigantes y el
Teide con la puerta del Sello; 2026-12-02). El informe del probador, arreglado entero (2026-12-04).

Gran Canaria (`ISLA-3.md`), hecha entera. Revisión con las skills (`REVISION.md`) y el simulador
(`npm run equilibrio`). Decisiones del autor en `RESUMEN-ISLAS.md`. 61 criaturas, de Meshy. Fondos:
12 de combate (`encaje.ts`) y 17 de evolución. Sonidos por rango (`core/rango.ts`). La línea que se
transforma (`data/transformables.ts`). Ataques (`PLAN-ATAQUES.md`): cólera, ceguera, rebote, recarga
y climas; los 151, con pantalla para olvidar uno y qué aprende cada criatura desde su referencia;
corregido tras el probador (2026-12-04). La agarrada del terrero, sombra suave en combate en vez de
discos 3D y el gimnasio de Aire rehecho con aspas trampa (D5; 2026-12-04).

## Hecho

- Diseño aprobado (2026-11-07). `F01` a `F03`: andamiaje, núcleo (`core/ORIGEN.md`) y combate
  N contra N, con 1.000 combates de bots en las pruebas.

## Siguiente

1. D8, la escena de recibir la inicial (las miniaturas, hechas), y D4 (MT). La dificultad (D3)
   la decide el autor con los números nuevos de `EQUILIBRIO.md`.
2. Criaturas: reglas en `CRIATURAS.md`, plan de las 203 en `PLAN-CRIATURAS.md`, al juego con
   `herramientas/criaturas/juego.py`. Las Eléctricas, cuando el autor las haga en Meshy.
3. Música grabada lista: falta que el autor suba las pistas (`src/assets/musica/LEEME.md`).

## Pendiente del autor

Probar Tenerife y pintar sus cuatro fondos; lo demás, en `PENDIENTES.md` («Tareas del autor»).

## Defectos conocidos

- Solo ordenador desde 2026-11-08: falta medir los FPS en los PC del autor y sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo y los personajes de KayKit son provisionales.
