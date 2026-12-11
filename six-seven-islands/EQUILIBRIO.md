# Equilibrio de Six-seven islands

Generado el 2026-12-11 con `npm run equilibrio` (`herramientas/simular/`). No se edita a mano.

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
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 4 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 0 % | 43 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 34 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 29 / 23 (37) | 53 | 49 | 25470 | 34 % | 82 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 36 / 29 (46) | 62 | 65 | 43870 | 13 % | 97 % |

### Inicial de planta

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 97 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 16 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 0 % | 0 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 17 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 30 / 23 (37) | 53 | 49 | 25470 | 3 % | 86 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 37 / 29 (46) | 62 | 65 | 43870 | 91 % | 100 % |

### Inicial de infernal

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 0 % | 30 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 29 / 23 (37) | 53 | 49 | 25470 | 31 % | 48 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 36 / 29 (46) | 62 | 65 | 43870 | 0 % | 42 % |

### Inicial de roca

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 100 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 29 / 23 (37) | 53 | 49 | 25470 | 13 % | 63 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 36 / 29 (46) | 62 | 65 | 43870 | 0 % | 7 % |

### Inicial de tierra

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 27 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 0 % | 3 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 3 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 29 / 23 (37) | 53 | 49 | 25470 | 13 % | 89 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 36 / 29 (46) | 62 | 65 | 43870 | 3 % | 100 % |

### Inicial de electrico

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 11 / 9 (13) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 18 / 14 (23) | 31 | 26 | 8930 | 97 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 20 / 16 (25) | 31 | 31 | 12190 | 0 % | 0 % |
| Comandante (Roque Nublo) | 24/25/26 | 24 / 19 (31) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 29 / 23 (37) | 53 | 49 | 25470 | 25 % | 62 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 36 / 29 (46) | 62 | 65 | 43870 | 40 % | 99 % |

## Golpes contra cada jefe (skill `rpg`)

Tu inicial al nivel con que llegas (perfil «normal») contra cada criatura del jefe: cuántos golpes de tu mejor ataque la tumban y cuántos suyos te tumban a ti. Entre paréntesis, la suma de sus estadísticas base (lo fuerte que es la especie). Objetivo orientativo de la skill: el rival cae en 2 a 4 golpes y tú aguantas de 5 a 8; un jefe, algo más.

### Inicial de agua

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Cronti 11 (314) | Kine 11 (237): 2 · 4; Ishiro 11 (350): 3 · 3; Ishiradon 12 (495): 4 · 2 |
| Líder de Aire (Fuerteventura) | Chicront 18 (405) | Gullit 20 (270): 2 · 3; Aerund 21 (280): 3 · 4; Azurvan 22 (455): 3 · 3 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Chicront 20 (405) | Tailsan 24 (480): 2 · 3; Seaglide 25 (440): 10 · 2 |
| Comandante (Roque Nublo) | Chicront 24 (405) | Mineps 24 (390): 2 · 4; Mineps 25 (390): 3 · 4; Mineps 26 (390): 2 · 3 |
| Los dos líderes, 2 contra 2 (Agaete) | Chicront 29 (405) | Koloi 29 (525): 3 · 2; Kurokin 28 (474): 2 · 3; Mineps 29 (390): 2 · 3; Tailsan 29 (480): 2 · 3; Seaglide 30 (440): 7 · 3 |
| Líder de Agua (Puerto de la Cruz) | Krantacor 36 (530) | Polisilla 34 (475): 4 · 5; Seabrune 35 (468): 4 · 5; Sierpajable 35 (468): 3 · 6; Salmastar 36 (410): 4 · 7 |

### Inicial de planta

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Lisza 11 (317) | Kine 11 (237): 3 · 4; Ishiro 11 (350): 3 · 2; Ishiradon 12 (495): 4 · 1 |
| Líder de Aire (Fuerteventura) | Sporecko 18 (409) | Gullit 20 (270): 3 · 2; Aerund 21 (280): 4 · 2; Azurvan 22 (455): 5 · 1 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Sporecko 20 (409) | Tailsan 24 (480): 4 · 2; Seaglide 25 (440): 4 · 1 |
| Comandante (Roque Nublo) | Sporecko 24 (409) | Kurokin 24 (474): 2 · 3; Kurokin 25 (474): 2 · 3; Kurokin 26 (474): 2 · 3 |
| Los dos líderes, 2 contra 2 (Agaete) | Sporecko 30 (409) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 2 · 3; Mineps 29 (390): 1 · 2; Tailsan 29 (480): 2 · 2; Seaglide 30 (440): 2 · 2 |
| Líder de Agua (Puerto de la Cruz) | Transcecko 37 (547) | Polisilla 34 (475): 2 · 2; Seabrune 35 (468): 1 · 2; Sierpajable 35 (468): 1 · 6; Salmastar 36 (410): 1 · 6 |

### Inicial de infernal

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Auris 11 (314) | Kine 11 (237): 3 · 2; Ishiro 11 (350): 4 · 1; Ishiradon 12 (495): 6 · 1 |
| Líder de Aire (Fuerteventura) | Orejuz 18 (405) | Gullit 20 (270): 2 · 4; Aerund 21 (280): 4 · 4; Azurvan 22 (455): 4 · 2 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Orejuz 20 (405) | Tailsan 24 (480): 5 · 2; Seaglide 25 (440): 6 · 2 |
| Comandante (Roque Nublo) | Orejuz 24 (405) | Dragombo 24 (340): 2 · 6; Dragombo 25 (340): 3 · 5; Dragombo 26 (340): 3 · 5 |
| Los dos líderes, 2 contra 2 (Agaete) | Orejuz 29 (405) | Koloi 29 (525): 3 · 2; Kurokin 28 (474): 3 · 1; Mineps 29 (390): 2 · 1; Tailsan 29 (480): 3 · 2; Seaglide 30 (440): 5 · 2 |
| Líder de Agua (Puerto de la Cruz) | Mimiflam 36 (538) | Polisilla 34 (475): 3 · 2; Seabrune 35 (468): 2 · 2; Sierpajable 35 (468): 3 · 2; Salmastar 36 (410): 3 · 2 |

### Inicial de roca

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Armalito 11 (324) | Kine 11 (237): 5 · 3; Ishiro 11 (350): 3 · 3; Ishiradon 12 (495): 5 · 3 |
| Líder de Aire (Fuerteventura) | Uralito 18 (419) | Gullit 20 (270): 1 · 8; Aerund 21 (280): 1 · 12; Azurvan 22 (455): 2 · 7 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Uralito 20 (419) | Tailsan 24 (480): 4 · 1; Seaglide 25 (440): 3 · 1 |
| Comandante (Roque Nublo) | Uralito 24 (419) | Quillfire 24 (351): 1 · 8; Quillfire 25 (351): 1 · 7; Quillfire 26 (351): 1 · 6 |
| Los dos líderes, 2 contra 2 (Agaete) | Uralito 29 (419) | Koloi 29 (525): 3 · 3; Kurokin 28 (474): 5 · 2; Mineps 29 (390): 3 · 4; Tailsan 29 (480): 2 · 2; Seaglide 30 (440): 2 · 2 |
| Líder de Agua (Puerto de la Cruz) | Reactolito 36 (548) | Polisilla 34 (475): 2 · 4; Seabrune 35 (468): 2 · 3; Sierpajable 35 (468): 5 · 2; Salmastar 36 (410): 2 · 3 |

### Inicial de tierra

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Tsubomi 11 (314) | Kine 11 (237): 4 · 3; Ishiro 11 (350): 2 · 4; Ishiradon 12 (495): 3 · 3 |
| Líder de Aire (Fuerteventura) | Tsuborei 18 (405) | Gullit 20 (270): 3 · 5; Aerund 21 (280): 4 · 6; Azurvan 22 (455): 5 · 3 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Tsuborei 20 (405) | Tailsan 24 (480): 6 · 2; Seaglide 25 (440): 5 · 1 |
| Comandante (Roque Nublo) | Tsuborei 24 (405) | Ampert 24 (320): 2 · 65; Ampert 25 (320): 2 · 65; Ampert 26 (320): 2 · 65 |
| Los dos líderes, 2 contra 2 (Agaete) | Tsuborei 29 (405) | Koloi 29 (525): 3 · 2; Kurokin 28 (474): 3 · 3; Mineps 29 (390): 1 · 5; Tailsan 29 (480): 5 · 4; Seaglide 30 (440): 5 · 2 |
| Líder de Agua (Puerto de la Cruz) | Sunaiki 36 (530) | Polisilla 34 (475): 2 · 3; Seabrune 35 (468): 2 · 2; Sierpajable 35 (468): 3 · 4; Salmastar 36 (410): 3 · 3 |

### Inicial de electrico

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Chispico 11 (314) | Kine 11 (237): 6 · 2; Ishiro 11 (350): 4 · 3; Ishiradon 12 (495): 6 · 2 |
| Líder de Aire (Fuerteventura) | Voltorrinco 18 (405) | Gullit 20 (270): 1 · 7; Aerund 21 (280): 2 · 8; Azurvan 22 (455): 2 · 6 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Voltorrinco 20 (405) | Tailsan 24 (480): 8 · 2; Seaglide 25 (440): 2 · 2 |
| Comandante (Roque Nublo) | Voltorrinco 24 (405) | Aculiso 24 (288): 1 · 4; Aculiso 25 (288): 1 · 4; Aculiso 26 (288): 1 · 4 |
| Los dos líderes, 2 contra 2 (Agaete) | Voltorrinco 29 (405) | Koloi 29 (525): 3 · 2; Kurokin 28 (474): 6 · 2; Mineps 29 (390): 4 · 3; Tailsan 29 (480): 7 · 2; Seaglide 30 (440): 1 · 4 |
| Líder de Agua (Puerto de la Cruz) | Umbrayo 36 (530) | Polisilla 34 (475): 1 · 5; Seabrune 35 (468): 1 · 3; Sierpajable 35 (468): 3 · 3; Salmastar 36 (410): 1 · 4 |

## Los tres perfiles (inicial de agua)

Nivel de la inicial al llegar a cada jefe; entre paréntesis, si toda la experiencia fuera a ella.

| Jefe | directo | normal | completo |
| --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 5 (5) | 5 (6) | 5 (6) |
| Líder de Roca (Lanzarote) | 8 (10) | 11 (13) | 11 (14) |
| Líder de Aire (Fuerteventura) | 14 (17) | 18 (23) | 20 (25) |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 16 (20) | 20 (25) | 22 (28) |
| Comandante (Roque Nublo) | 17 (22) | 24 (31) | 26 (33) |
| Los dos líderes, 2 contra 2 (Agaete) | 21 (27) | 29 (37) | 32 (40) |
| Líder de Agua (Puerto de la Cruz) | 25 (31) | 36 (46) | 38 (48) |

## El dinero que hay en cada isla

| Isla | Lo que pagan todos sus entrenadores |
| --- | --- |
| Lanzarote | 3650 |
| Fuerteventura | 9190 |
| Gran Canaria | 19500 |
| Tenerife | 66480 |
| La Gomera | 28530 |
