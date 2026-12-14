# Estado de Six-seven islands

Actualizado: 2026-12-14. Solo el presente; el historial está en git. Máximo 40 líneas.

## Fase actual

**La Gomera (`ISLA-5.md`):** entera, con el gimnasio de Mental de Chipude y su silbo (2026-12-14, mecánica
recomendada por Claude: el autor no podía elegir). **La Palma (`ISLA-6.md`):** entera (Santa
Cruz, Los Tilos, Garafía, Los Llanos y Tazacorte, la Caldera con el gimnasio de Planta y sus brotes, Fuencaliente y el Roque de los
Muchachos, con la escena provisional del señor). **En marcha (2026-12-14):** el Teide por dentro, hecho (la puerta del Sello y una cueva de seis salas con las bocas por parejas, `src/data/cueva-teide.ts`); faltan el teleférico, la cumbre y la Liga en una torre (`TEIDE-Y-LIGA.md`). El Hierro, por definir. Tenerife y Gran Canaria, enteras. Revisión en `REVISION.md` y `npm run equilibrio`; decisiones del autor en `RESUMEN-ISLAS.md`. 140 criaturas de Meshy (62 nuevas el 2026-12-11, en la hierba de Gran Canaria y Tenerife; 12 más el 2026-12-13, en La Gomera salvo Mentug y Lavax; faltan sitio las leyendas), 12 fondos
de combate y 17 de evolución, los 151 ataques (`PLAN-ATAQUES.md`), seis iniciales, gente, animales,
barco, guagua y música por gimnasio (`src/arte/`). Unos 40 % de entrenadores obligatorios por isla. Experiencia ×2,43 con tope de nivel opcional por gimnasio, +5 por defecto (autor, 2026-12-13) y medidor de
alturas en el modo desarrollador. Cinco protagonistas elegibles (Óscar el 2026-12-13; falta Germán). Caja de criaturas estilo Pokémon en el ordenador de cada refugio (`core/caja.ts`, `sistemas/menu/pantalla-caja.ts`): 15 cajas de 6×5 huecos libres, color decorativo sin Oscuridad ni Veneno (autor, 2026-12-13). El barco lleva a cualquier isla ya abierta (`core/barco.ts`; autor, 2026-12-13), el rival da un aviso de su tipo al caer su criatura y el repartidor da 60 %/30 %. Acariciar a la compañera (un toque la mira, A la acaricia; `core/mimo.ts`): objeto 5 %, Valía 3 % con tope +5. Bisel en el terreno (`arte/escala.ts`, `sistemas/mundo/terreno.ts`): rampas cortas entre casillas de suelo con desnivel ≤ 0,7.
En combate y menús (2026-12-10): velocidad ×1,5 y ×2, barra de experiencia animada, subidas y bajadas
en chips y con la tecla S, controles configurables y desobediencia al 20 %. Brillantes con 12 tonos
repartidos y estilo A, B (a dos tonos) o C al azar, sin los monocromos (2026-12-11, `herramientas/brillo.py`).

## Siguiente

1. Lo que parece de prototipo, en el orden del autor (D9): criaturas y golpes sin animación, pasos
   cerrados de bloques lisos y vacíos de Sotavento, Ajuy y Cofete. Después, los interiores de los
   gimnasios y la pelea opcional del aeropuerto del sur de Tenerife.
2. Criaturas: `CRIATURAS.md` y `PLAN-CRIATURAS.md`, al juego con `herramientas/criaturas/juego.py`
   (los datos son generados: una prueba lo exige). Personajes del autor en `conceptos/personajes/`.
3. Lo que elija el autor (`TAREAS-AUTOR.md`): los efectos grabados de Kenney, candidatos en Probar
   sonidos (`src/assets/efectos/`); la música de los cinco gimnasios ya suena. Animar
   criaturas con los esqueletos de Meshy: prueba en `?animaciones`, a la espera del autor (`DISENO.md`).
4. Al final: «Reglas de la partida» (reto, semilla, tope de nivel; autor, 2026-12-10).

## Pendiente del autor

Todo en `TAREAS-AUTOR.md`, con enlace fijo en cada mensaje.

## Defectos conocidos

- Solo ordenador desde 2026-11-08: FPS bien en el portátil del autor (2026-12-10); faltan sus amigos.
- En la caldera del Fuego, `mundo` gasta más llamadas de dibujo de su reparto (`ARCHITECTURE.md`).
- Queda gente de KayKit en algunos pueblos.
- La vitrina de la ficha: textura a 2K solo en las 31 criaturas de antes del 2026-11-25 (`detalle.py`).
- Compañera en el agua (2026-12-10): ya no reaparece en el agua, pero el caso exacto del autor no se reprodujo.
