# Equilibrio de Six-seven islands

Generado el 2026-12-12 con `npm run equilibrio` (`herramientas/simular/`). No se edita a mano.

**Cómo se calcula** (supuestos, para leer los números con cuidado):

- **Experiencia y dinero:** los de cada salvaje y entrenador del recorrido (`herramientas/simular/ruta.ts`), con las fórmulas del núcleo.
- **Salvajes:** las casillas de encuentros del camino más corto por la probabilidad por paso, más las buscadas: 0 en «directo» y 3 por zona con hierba en «normal» y «completo».
- **Perfiles:** «directo» solo lucha lo forzoso; «normal» vence a todos los entrenadores del camino; «completo» hace también las zonas opcionales.
- **Equipo:** la inicial y dos compañeras capturables en Lanzarote. La inicial se lleva la mitad de la experiencia y cada compañera una cuarta parte. Todas, en la forma de su nivel.
- **Combates:** el simulador ataca siempre con lo que más daño hace y usa 3 pociones (superpociones en Gran Canaria) por debajo del 30 % de vida. Nunca cambia de criatura, así que **la probabilidad es algo pesimista**. 100 combates por casilla.

## El primer combate

La inicial sola a nivel 5, que aún desobedece (hasta el anciano), con 2 pociones; 300 combates.

| Inicial | Gana |
| --- | --- |
| agua | 100 % |
| planta | 97 % |
| infernal | 99 % |
| roca | 100 % |
| tierra | 99 % |
| electrico | 100 % |

## Con qué nivel llegas a cada jefe (perfil «normal»)

Niveles: la inicial / cada compañera; entre paréntesis, si toda la experiencia fuera a una sola criatura. «Con la inicial por delante»: la inicial a ese nivel entre paréntesis y las compañeras igual.

### Inicial de agua

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 19 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 2 % | 80 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 59 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 31 / 25 (39) | 53 | 49 | 25470 | 43 % | 86 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 68 % | 100 % |

### Inicial de planta

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 97 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 40 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 0 % | 0 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 39 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 32 / 25 (40) | 53 | 49 | 25470 | 15 % | 93 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 100 % | 97 % |

### Inicial de infernal

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 0 % | 60 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 31 / 25 (39) | 53 | 49 | 25470 | 45 % | 64 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 6 % | 88 % |

### Inicial de roca

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 100 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 31 / 25 (39) | 53 | 49 | 25470 | 20 % | 72 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 1 % | 58 % |

### Inicial de tierra

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 51 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 0 % | 11 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 31 / 25 (39) | 53 | 49 | 25470 | 40 % | 97 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 24 % | 100 % |

### Inicial de electrico

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (14) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 19 / 15 (24) | 31 | 26 | 8930 | 99 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 21 / 17 (27) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 26 / 21 (33) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 31 / 25 (39) | 53 | 49 | 25470 | 36 % | 70 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 39 / 31 (49) | 62 | 65 | 43870 | 94 % | 100 % |

## Golpes contra cada jefe (skill `rpg`)

Tu inicial al nivel con que llegas (perfil «normal») contra cada criatura del jefe: cuántos golpes de tu mejor ataque la tumban y cuántos suyos te tumban a ti. Entre paréntesis, la suma de sus estadísticas base (lo fuerte que es la especie). Objetivo orientativo de la skill: el rival cae en 2 a 4 golpes y tú aguantas de 5 a 8; un jefe, algo más.

### Inicial de agua

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Cronti 11 (314) | Kine 11 (237): 2 · 4; Ishiro 11 (350): 3 · 3; Ishiradon 12 (495): 4 · 2 |
| Líder de Aire (Fuerteventura) | Chicront 19 (405) | Gullit 20 (270): 2 · 4; Aerund 21 (280): 3 · 5; Azurvan 22 (455): 3 · 3 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Chicront 21 (405) | Tailsan 24 (480): 2 · 3; Seaglide 25 (440): 9 · 3 |
| Comandante (Roque Nublo) | Chicront 26 (405) | Mineps 24 (390): 2 · 5; Mineps 25 (390): 2 · 4; Mineps 26 (390): 2 · 3 |
| Los dos líderes, 2 contra 2 (Agaete) | Chicront 31 (405) | Koloi 29 (525): 3 · 3; Kurokin 28 (474): 2 · 4; Mineps 29 (390): 2 · 3; Tailsan 29 (480): 2 · 4; Seaglide 30 (440): 6 · 3 |
| Líder de Agua (Puerto de la Cruz) | Krantacor 39 (530) | Polisilla 34 (475): 3 · 5; Seabrune 35 (468): 4 · 5; Sierpajable 35 (468): 3 · 6; Salmastar 36 (410): 3 · 8 |

### Inicial de planta

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Lisza 11 (317) | Kine 11 (237): 3 · 4; Ishiro 11 (350): 3 · 2; Ishiradon 12 (495): 4 · 1 |
| Líder de Aire (Fuerteventura) | Sporecko 19 (409) | Gullit 20 (270): 2 · 2; Aerund 21 (280): 4 · 3; Azurvan 22 (455): 5 · 1 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Sporecko 21 (409) | Tailsan 24 (480): 4 · 2; Seaglide 25 (440): 3 · 1 |
| Comandante (Roque Nublo) | Sporecko 26 (409) | Kurokin 24 (474): 2 · 4; Kurokin 25 (474): 2 · 3; Kurokin 26 (474): 2 · 3 |
| Los dos líderes, 2 contra 2 (Agaete) | Sporecko 32 (409) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 2 · 4; Mineps 29 (390): 1 · 2; Tailsan 29 (480): 2 · 2; Seaglide 30 (440): 2 · 2 |
| Líder de Agua (Puerto de la Cruz) | Transcecko 39 (547) | Polisilla 34 (475): 1 · 2; Seabrune 35 (468): 1 · 2; Sierpajable 35 (468): 1 · 7; Salmastar 36 (410): 1 · 6 |

### Inicial de infernal

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Auris 11 (314) | Kine 11 (237): 3 · 2; Ishiro 11 (350): 4 · 1; Ishiradon 12 (495): 6 · 1 |
| Líder de Aire (Fuerteventura) | Orejuz 19 (405) | Gullit 20 (270): 2 · 4; Aerund 21 (280): 4 · 5; Azurvan 22 (455): 4 · 2 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Orejuz 21 (405) | Tailsan 24 (480): 4 · 2; Seaglide 25 (440): 6 · 2 |
| Comandante (Roque Nublo) | Orejuz 26 (405) | Dragombo 24 (340): 2 · 6; Dragombo 25 (340): 2 · 6; Dragombo 26 (340): 2 · 6 |
| Los dos líderes, 2 contra 2 (Agaete) | Orejuz 31 (405) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 3 · 2; Mineps 29 (390): 2 · 1; Tailsan 29 (480): 3 · 2; Seaglide 30 (440): 5 · 2 |
| Líder de Agua (Puerto de la Cruz) | Mimiflam 39 (538) | Polisilla 34 (475): 3 · 2; Seabrune 35 (468): 1 · 2; Sierpajable 35 (468): 2 · 2; Salmastar 36 (410): 2 · 2 |

### Inicial de roca

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Armalito 11 (324) | Kine 11 (237): 5 · 3; Ishiro 11 (350): 3 · 3; Ishiradon 12 (495): 5 · 3 |
| Líder de Aire (Fuerteventura) | Uralito 19 (419) | Gullit 20 (270): 1 · 9; Aerund 21 (280): 1 · 13; Azurvan 22 (455): 2 · 8 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Uralito 21 (419) | Tailsan 24 (480): 4 · 1; Seaglide 25 (440): 3 · 2 |
| Comandante (Roque Nublo) | Uralito 26 (419) | Quillfire 24 (351): 1 · 8; Quillfire 25 (351): 1 · 8; Quillfire 26 (351): 1 · 7 |
| Los dos líderes, 2 contra 2 (Agaete) | Uralito 31 (419) | Koloi 29 (525): 3 · 3; Kurokin 28 (474): 5 · 2; Mineps 29 (390): 3 · 4; Tailsan 29 (480): 2 · 2; Seaglide 30 (440): 2 · 2 |
| Líder de Agua (Puerto de la Cruz) | Reactolito 39 (548) | Polisilla 34 (475): 2 · 4; Seabrune 35 (468): 2 · 4; Sierpajable 35 (468): 4 · 2; Salmastar 36 (410): 2 · 4 |

### Inicial de tierra

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Tsubomi 11 (314) | Kine 11 (237): 4 · 3; Ishiro 11 (350): 2 · 4; Ishiradon 12 (495): 3 · 3 |
| Líder de Aire (Fuerteventura) | Tsuborei 19 (405) | Gullit 20 (270): 3 · 5; Aerund 21 (280): 4 · 6; Azurvan 22 (455): 5 · 3 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Tsuborei 21 (405) | Tailsan 24 (480): 6 · 2; Seaglide 25 (440): 5 · 2 |
| Comandante (Roque Nublo) | Tsuborei 26 (405) | Ampert 24 (320): 2 · 70; Ampert 25 (320): 2 · 70; Ampert 26 (320): 2 · 70 |
| Los dos líderes, 2 contra 2 (Agaete) | Tsuborei 31 (405) | Koloi 29 (525): 3 · 2; Kurokin 28 (474): 3 · 3; Mineps 29 (390): 1 · 5; Tailsan 29 (480): 3 · 4; Seaglide 30 (440): 3 · 2 |
| Líder de Agua (Puerto de la Cruz) | Sunaiki 39 (530) | Polisilla 34 (475): 2 · 3; Seabrune 35 (468): 2 · 2; Sierpajable 35 (468): 3 · 4; Salmastar 36 (410): 3 · 3 |

### Inicial de electrico

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Chispico 11 (314) | Kine 11 (237): 6 · 2; Ishiro 11 (350): 4 · 3; Ishiradon 12 (495): 6 · 2 |
| Líder de Aire (Fuerteventura) | Voltorrinco 19 (405) | Gullit 20 (270): 1 · 8; Aerund 21 (280): 2 · 10; Azurvan 22 (455): 2 · 6 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Voltorrinco 21 (405) | Tailsan 24 (480): 8 · 2; Seaglide 25 (440): 2 · 3 |
| Comandante (Roque Nublo) | Voltorrinco 26 (405) | Aculiso 24 (288): 1 · 4; Aculiso 25 (288): 1 · 4; Aculiso 26 (288): 1 · 4 |
| Los dos líderes, 2 contra 2 (Agaete) | Voltorrinco 31 (405) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 4 · 2; Mineps 29 (390): 4 · 3; Tailsan 29 (480): 4 · 2; Seaglide 30 (440): 1 · 4 |
| Líder de Agua (Puerto de la Cruz) | Umbrayo 39 (530) | Polisilla 34 (475): 1 · 5; Seabrune 35 (468): 1 · 4; Sierpajable 35 (468): 2 · 3; Salmastar 36 (410): 1 · 4 |

## Los tres perfiles (inicial de agua)

Nivel de la inicial al llegar a cada jefe; entre paréntesis, si toda la experiencia fuera a ella.

| Jefe | directo | normal | completo |
| --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 5 (5) | 6 (6) | 6 (6) |
| Líder de Roca (Lanzarote) | 9 (11) | 11 (14) | 12 (15) |
| Líder de Aire (Fuerteventura) | 15 (18) | 19 (24) | 21 (27) |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 17 (21) | 21 (27) | 23 (29) |
| Comandante (Roque Nublo) | 18 (23) | 26 (33) | 28 (35) |
| Los dos líderes, 2 contra 2 (Agaete) | 22 (28) | 31 (39) | 34 (42) |
| Líder de Agua (Puerto de la Cruz) | 26 (33) | 39 (49) | 40 (51) |

## El dinero que hay en cada isla

| Isla | Lo que pagan todos sus entrenadores |
| --- | --- |
| Lanzarote | 3650 |
| Fuerteventura | 9190 |
| Gran Canaria | 19500 |
| Tenerife | 66480 |
| La Gomera | 28530 |
