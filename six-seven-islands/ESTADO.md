# Estado de Six-seven islands

Actualizado: 2026-12-09. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**Tenerife (`ISLA-4.md`):** las cuatro fases hechas (2026-12-02), del gimnasio de Agua con regatas
al Teide con la puerta del Sello. El informe del probador, arreglado entero (2026-12-04).

Gran Canaria (`ISLA-3.md`), hecha entera. Revisión con las skills (`REVISION.md`) y el simulador
(`npm run equilibrio`). Decisiones del autor en `RESUMEN-ISLAS.md`. 66 criaturas, de Meshy. Fondos:
12 de combate (`encaje.ts`) y 17 de evolución. Sonidos por rango (`core/rango.ts`). La línea que se
transforma (`data/transformables.ts`). Ataques (`PLAN-ATAQUES.md`): cólera, ceguera, rebote, recarga
y climas; los 151, con pantalla para olvidar uno y qué aprende cada criatura desde su referencia;
corregido tras el probador. La agarrada del terrero, sombra suave en combate, el gimnasio de Aire
rehecho (D5), la escena de la inicial (D8) y los discos de técnicas del Meridiano (D4; 2026-12-07).
Edificios de Meshy (`EDIFICIOS.md`): tres emblemáticos de Tenerife, tiendas, refugio y los cinco
gimnasios. Sexta inicial, el ornitorrinco, con su pueblo y el círculo de seis (2026-12-08). Iniciales
compensadas por sus tipos y la de Roca con ataques de desgaste; el ornitorrinco, solo físico, y
Dumbotron, Infernal/Acero; los pueblos con los nombres del autor (2026-12-09).

## Siguiente

1. Lo que parece de prototipo, en el orden del autor (D9): criaturas y golpes sin animación, pasos
   cerrados de bloques lisos y vacíos de Sotavento, Ajuy y Cofete. Después, los interiores de los
   gimnasios y la pelea opcional del aeropuerto del sur de Tenerife.
2. Criaturas: reglas en `CRIATURAS.md`, plan de las 203 en `PLAN-CRIATURAS.md`, al juego con
   `herramientas/criaturas/juego.py` (criaturas.ts, ataques.ts y el aprendizaje de las iniciales son
   generados: una prueba lo exige). El autor seguirá con los personajes (líderes, enfermera…).
3. Música grabada lista: falta que el autor suba las pistas (`src/assets/musica/LEEME.md`).

## Pendiente del autor

Todo en `TAREAS-AUTOR.md`, con enlace fijo en cada mensaje.

## Defectos conocidos

- Solo ordenador desde 2026-11-08: falta medir los FPS en los PC del autor y sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Las estatuas del museo y los personajes de KayKit son provisionales.
- La vitrina de la ficha: textura a 2K solo en las 31 criaturas de antes del 2026-11-25 (`detalle.py`).
