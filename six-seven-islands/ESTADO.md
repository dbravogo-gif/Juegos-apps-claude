# Estado de Six-seven islands

Actualizado: 2026-12-08. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**Tenerife (`ISLA-4.md`):** las cuatro fases hechas (2026-12-02), del gimnasio de Agua con regatas
al Teide con la puerta del Sello. El informe del probador, arreglado entero (2026-12-04).

Gran Canaria (`ISLA-3.md`), hecha entera. Revisión con las skills (`REVISION.md`) y el simulador
(`npm run equilibrio`). Decisiones del autor en `RESUMEN-ISLAS.md`. 61 criaturas, de Meshy. Fondos:
12 de combate (`encaje.ts`) y 17 de evolución. Sonidos por rango (`core/rango.ts`). La línea que se
transforma (`data/transformables.ts`). Ataques (`PLAN-ATAQUES.md`): cólera, ceguera, rebote, recarga
y climas; los 151, con pantalla para olvidar uno y qué aprende cada criatura desde su referencia;
corregido tras el probador. La agarrada del terrero, sombra suave en combate, el gimnasio de Aire
rehecho (D5), la escena de la inicial (D8) y los discos de técnicas del Meridiano (D4; 2026-12-07).
Edificios de Meshy (`EDIFICIOS.md`): tres emblemáticos de Tenerife, tiendas, refugio y cuatro
gimnasios. Sexta inicial, el ornitorrinco, con su pueblo y el círculo de seis (2026-12-08).

## Siguiente

1. Compensar las iniciales por sus tipos (`PLAN-SEXTA-INICIAL.md`, paso 4). Después, los
   interiores de los gimnasios (autor: lo que queda por hacer bien), la pelea opcional que da la
   línea que se transforma (aeropuerto del sur de Tenerife) y la revisión de ataques.
2. Criaturas: reglas en `CRIATURAS.md`, plan de las 203 en `PLAN-CRIATURAS.md`, al juego con
   `herramientas/criaturas/juego.py`. Las Eléctricas, cuando el autor las haga en Meshy.
3. Música grabada lista: falta que el autor suba las pistas (`src/assets/musica/LEEME.md`).

## Pendiente del autor

Todo en `TAREAS-AUTOR.md`, con enlace fijo en cada mensaje.

## Defectos conocidos

- Solo ordenador desde 2026-11-08: falta medir los FPS en los PC del autor y sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo y los personajes de KayKit son provisionales.
