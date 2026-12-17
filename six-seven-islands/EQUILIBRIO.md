# Equilibrio de Six-seven islands

Generado el 2026-12-17 con `npm run equilibrio` (`herramientas/simular/`). No se edita a mano.

**Cómo se calcula** (supuestos, para leer los números con cuidado):

- **Experiencia y dinero:** los de cada salvaje y entrenador del recorrido (`herramientas/simular/ruta.ts`), con las fórmulas del núcleo.
- **Salvajes:** las casillas de encuentros del camino más corto por la probabilidad por paso, más las buscadas: 0 en «directo» y 3 por zona con hierba en «normal» y «completo».
- **Perfiles:** «directo» solo lucha lo forzoso; «normal» vence a todos los entrenadores del camino; «completo» hace también las zonas opcionales.
- **Equipo:** la inicial y dos compañeras capturables en Lanzarote. La inicial se lleva la mitad de la experiencia y cada compañera una cuarta parte. Todas, en la forma de su nivel.
- **Combates:** el simulador ataca siempre con lo que más daño hace y usa 3 pociones (superpociones en Gran Canaria) por debajo del 30 % de vida. Nunca cambia de criatura, así que **la probabilidad es algo pesimista**. 100 combates por casilla.

- **Tope de nivel:** no se modela. Es una opción de Opciones (por defecto +5 sobre la segunda criatura del líder del próximo gimnasio) y recorta los niveles de más; con él, los números de abajo son techo, no suelo.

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
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 7 % | 96 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (27) | 31 | 26 | 8930 | 51 % | 99 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 2 % | 22 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 28 (45) | 53 | 49 | 25470 | 91 % | 96 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 94 % | 100 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 59 / 46 (74) | 89 | 94 | 93550 | 76 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (79) | 100 | 104 | 114030 | 100 % | 100 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 51 (82) | 103 | 113 | 134380 | 100 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 100 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (96) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (98) | 131 | 154 | 242830 | 100 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 81 / 64 (100) | 140 | 163 | 263030 | 100 % | 100 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 84 / 66 (100) | 140 | 167 | 298030 | 89 % | 100 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 85 / 67 (100) | 140 | 169 | 318530 | 100 % | 100 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 86 / 68 (100) | 140 | 170 | 329530 | 53 % | 100 % |

### Inicial de planta

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 97 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 16 % | 98 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (27) | 31 | 26 | 8930 | 0 % | 0 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 2 % | 58 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 29 (46) | 53 | 49 | 25470 | 83 % | 93 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 100 % | 99 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 59 / 46 (74) | 89 | 94 | 93550 | 100 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (79) | 100 | 104 | 114030 | 90 % | 99 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 52 (82) | 103 | 113 | 134380 | 100 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 99 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (96) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (98) | 131 | 154 | 242830 | 96 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 80 / 64 (100) | 140 | 163 | 263030 | 83 % | 98 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 83 / 66 (100) | 140 | 167 | 298030 | 15 % | 93 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 85 / 67 (100) | 140 | 169 | 318530 | 82 % | 93 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 86 / 68 (100) | 140 | 170 | 329530 | 43 % | 91 % |

### Inicial de infernal

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 0 % | 0 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (27) | 31 | 26 | 8930 | 28 % | 96 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 0 % | 7 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 28 (45) | 53 | 49 | 25470 | 62 % | 86 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 85 % | 100 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 59 / 46 (74) | 89 | 94 | 93550 | 100 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (79) | 100 | 104 | 114030 | 100 % | 100 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 51 (82) | 103 | 113 | 134380 | 99 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 100 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (96) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (98) | 131 | 154 | 242830 | 100 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 81 / 64 (100) | 140 | 163 | 263030 | 100 % | 100 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 84 / 66 (100) | 140 | 167 | 298030 | 44 % | 99 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 85 / 67 (100) | 140 | 169 | 318530 | 99 % | 99 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 86 / 68 (100) | 140 | 170 | 329530 | 88 % | 100 % |

### Inicial de roca

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 0 % | 69 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (27) | 31 | 26 | 8930 | 100 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 0 % | 2 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 28 (45) | 53 | 49 | 25470 | 54 % | 88 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 56 % | 98 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 59 / 46 (74) | 89 | 94 | 93550 | 99 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (79) | 100 | 104 | 114030 | 100 % | 100 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 51 (82) | 103 | 113 | 134380 | 94 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 100 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (96) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (98) | 131 | 154 | 242830 | 99 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 81 / 64 (100) | 140 | 163 | 263030 | 100 % | 100 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 84 / 66 (100) | 140 | 167 | 298030 | 56 % | 92 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 85 / 67 (100) | 140 | 169 | 318530 | 26 % | 93 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 86 / 68 (100) | 140 | 170 | 329530 | 71 % | 97 % |

### Inicial de tierra

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 99 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 26 % | 91 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (28) | 31 | 26 | 8930 | 4 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 0 % | 62 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 28 (45) | 53 | 49 | 25470 | 94 % | 99 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 97 % | 100 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 59 / 46 (74) | 89 | 94 | 93550 | 100 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (78) | 100 | 104 | 114030 | 100 % | 100 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 51 (82) | 103 | 113 | 134380 | 100 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 100 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (95) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (97) | 131 | 154 | 242830 | 100 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 80 / 63 (100) | 140 | 163 | 263030 | 100 % | 100 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 83 / 65 (100) | 140 | 167 | 298030 | 66 % | 100 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 84 / 67 (100) | 140 | 169 | 318530 | 100 % | 100 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 85 / 67 (100) | 140 | 170 | 329530 | 94 % | 100 % |

### Inicial de electrico

| Jefe | Su nivel | Tus niveles | Salvajes | Entrenadores | Dinero | Ganas a la primera | Con la inicial por delante |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 4 | 5, sola | 0 | 0 | 0 | 100 % | — |
| Líder de Roca (Lanzarote) | 11/11/12 | 13 / 10 (16) | 11 | 10 | 2130 | 0 % | 12 % |
| Líder de Aire (Fuerteventura) | 20/21/22 | 22 / 17 (27) | 31 | 26 | 8930 | 100 % | 100 % |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 24/25 | 24 / 19 (31) | 31 | 31 | 12190 | 0 % | 49 % |
| Comandante (Roque Nublo) | 24/25/26 | 30 / 24 (38) | 44 | 39 | 17250 | 100 % | 100 % |
| Los dos líderes, 2 contra 2 (Agaete) | 29/28/29/29/30 | 36 / 28 (45) | 53 | 49 | 25470 | 60 % | 97 % |
| Líder de Agua (Puerto de la Cruz) | 34/35/35/36 | 44 / 35 (56) | 62 | 65 | 43870 | 100 % | 100 % |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | 44/45/44/46 | 58 / 46 (74) | 89 | 94 | 93550 | 100 % | 100 % |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | 42/43/42/44 | 62 / 49 (78) | 100 | 104 | 114030 | 100 % | 100 % |
| Líder de Mental (Chipude) | 45/45/46/47 | 65 / 51 (82) | 103 | 113 | 134380 | 100 % | 100 % |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | 49/49/49/48 | 75 / 59 (94) | 125 | 145 | 217280 | 100 % | 100 % |
| Líder de Planta (la Caldera) | 49/50/50/51 | 76 / 60 (95) | 125 | 149 | 228130 | 100 % | 100 % |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 57/58/59/56/57 | 77 / 61 (97) | 131 | 154 | 242830 | 99 % | 100 % |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 57/57/57/58/58/58 | 79 / 63 (100) | 140 | 163 | 263030 | 95 % | 100 % |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 60/60/60/60/60/60 | 82 / 65 (100) | 140 | 167 | 298030 | 100 % | 100 % |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 61/61/61/62/62/62 | 84 / 66 (100) | 140 | 169 | 318530 | 98 % | 100 % |
| Tu amigo, campeón de la Liga (la cima) | 64/62/62/63/63/63 | 85 / 67 (100) | 140 | 170 | 329530 | 86 % | 97 % |

## Golpes contra cada jefe (skill `rpg`)

Tu inicial al nivel con que llegas (perfil «normal») contra cada criatura del jefe: cuántos golpes de tu mejor ataque la tumban y cuántos suyos te tumban a ti. Entre paréntesis, la suma de sus estadísticas base (lo fuerte que es la especie). Objetivo orientativo de la skill: el rival cae en 2 a 4 golpes y tú aguantas de 5 a 8; un jefe, algo más.

### Inicial de agua

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Cronti 13 (314) | Kine 11 (237): 2 · 4; Ishiro 11 (350): 2 · 3; Ishiradon 12 (495): 2 · 3 |
| Líder de Aire (Fuerteventura) | Chicront 22 (405) | Gullit 20 (270): 2 · 4; Aerund 21 (280): 2 · 6; Azurvan 22 (455): 2 · 4 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Chicront 24 (405) | Tailsan 24 (480): 2 · 4; Seaglide 25 (440): 8 · 3 |
| Comandante (Roque Nublo) | Chicront 30 (405) | Mineps 24 (390): 2 · 6; Mineps 25 (390): 2 · 5; Mineps 26 (390): 2 · 4 |
| Los dos líderes, 2 contra 2 (Agaete) | Krantacor 36 (530) | Koloi 29 (525): 2 · 4; Kurokin 28 (474): 1 · 7; Mineps 29 (390): 1 · 5; Tailsan 29 (480): 1 · 7; Seaglide 30 (440): 3 · 5 |
| Líder de Agua (Puerto de la Cruz) | Krantacor 44 (530) | Polisilla 34 (475): 3 · 7; Seabrune 35 (468): 3 · 7; Sierpajable 35 (468): 2 · 8; Salmastar 36 (410): 3 · 10 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Krantacor 59 (530) | Colossoreps 44 (515): 1 · 6; Colossoreps 45 (515): 1 · 6; Colossoreps 44 (515): 1 · 7; Colossoreps 46 (515): 1 · 6 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Krantacor 62 (530) | Dragalis 42 (480): 2 · 4; Dragalis 43 (480): 2 · 3; Dragalis 42 (480): 2 · 4; Dragalis 44 (480): 2 · 4 |
| Líder de Mental (Chipude) | Krantacor 65 (530) | Mentug 45 (330): 1 · 7; Petrowstal 45 (460): 1 · 5; Extravious 46 (278): 1 · 6; Glacient 47 (490): 2 · 4 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Krantacor 75 (530) | Rockflare 49 (460): 1 · 7; Lavax 49 (305): 1 · 12; Quimfernum 49 (519): 1 · 7; Ishiradon 48 (495): 1 · 6 |
| Líder de Planta (la Caldera) | Krantacor 76 (530) | Floralmia 49 (450): 2 · 4; Euphoraz 50 (475): 2 · 3; Dragalis 50 (480): 2 · 4; Lizatox 51 (515): 2 · 3 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Krantacor 77 (530) | Quimfernum 57 (519): 1 · 7; Rockflare 58 (460): 1 · 5; Tibicena 59 (465): 1 · 5; Malpax 56 (460): 1 · 8; Nictorite 57 (380): 1 · 6 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Krantacor 81 (530) | Ishiradon 57 (495): 1 · 4; Beetlex 57 (495): 1 · 5; Colossoreps 57 (515): 1 · 4; Rockflare 58 (460): 1 · 7; Malpax 58 (460): 1 · 7; Quimfernum 58 (519): 1 · 7 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Krantacor 84 (530) | Sierpajable 60 (468): 2 · 7; Mormentus 60 (487): 2 · 4; Deadyard 60 (490): 1 · 3; Ironplasm 60 (500): 2 · 6; Terracán 60 (523): 1 · 6; Quantum 60 (600): 1 · 2 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Krantacor 85 (530) | Burnet 61 (460): 2 · 5; Petrowstal 61 (460): 1 · 6; Psitug 61 (470): 1 · 6; Glacient 62 (490): 1 · 4; Seabrune 62 (468): 2 · 5; Extrasion 62 (518): 1 · 4 |
| Tu amigo, campeón de la Liga (la cima) | Krantacor 86 (530) | Umbrayo 64 (530): 2 · 3; Tibicena 62 (465): 1 · 5; Presarox 62 (500): 2 · 5; Squititan 63 (535): 3 · 5; Koloi 63 (525): 2 · 4; Estratojet 63 (540): 1 · 8 |

### Inicial de planta

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Lisza 13 (317) | Kine 11 (237): 2 · 4; Ishiro 11 (350): 2 · 2; Ishiradon 12 (495): 2 · 1 |
| Líder de Aire (Fuerteventura) | Sporecko 22 (409) | Gullit 20 (270): 2 · 3; Aerund 21 (280): 3 · 3; Azurvan 22 (455): 4 · 2 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Sporecko 24 (409) | Tailsan 24 (480): 3 · 2; Seaglide 25 (440): 3 · 2 |
| Comandante (Roque Nublo) | Sporecko 30 (409) | Kurokin 24 (474): 1 · 5; Kurokin 25 (474): 2 · 4; Kurokin 26 (474): 2 · 4 |
| Los dos líderes, 2 contra 2 (Agaete) | Transcecko 36 (547) | Koloi 29 (525): 1 · 3; Kurokin 28 (474): 1 · 6; Mineps 29 (390): 1 · 3; Tailsan 29 (480): 2 · 3; Seaglide 30 (440): 2 · 3 |
| Líder de Agua (Puerto de la Cruz) | Transcecko 44 (547) | Polisilla 34 (475): 1 · 2; Seabrune 35 (468): 1 · 2; Sierpajable 35 (468): 1 · 8; Salmastar 36 (410): 1 · 7 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Transcecko 59 (547) | Kurokin 44 (474): 1 · 8; Kurokin 45 (474): 1 · 6; Kurokin 44 (474): 1 · 7; Kurokin 46 (474): 1 · 6 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Transcecko 62 (547) | Colossoreps 42 (515): 1 · 4; Colossoreps 43 (515): 1 · 4; Colossoreps 42 (515): 1 · 4; Colossoreps 44 (515): 1 · 4 |
| Líder de Mental (Chipude) | Transcecko 65 (547) | Mentug 45 (330): 1 · 8; Petrowstal 45 (460): 1 · 4; Extravious 46 (278): 1 · 14; Glacient 47 (490): 2 · 2 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Transcecko 75 (547) | Rockflare 49 (460): 1 · 3; Lavax 49 (305): 1 · 3; Quimfernum 49 (519): 1 · 3; Ishiradon 48 (495): 1 · 4 |
| Líder de Planta (la Caldera) | Transcecko 76 (547) | Floralmia 49 (450): 1 · 10; Euphoraz 50 (475): 1 · 3; Dragalis 50 (480): 2 · 12; Lizatox 51 (515): 1 · 3 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Transcecko 77 (547) | Quimfernum 57 (519): 2 · 2; Rockflare 58 (460): 1 · 3; Tibicena 59 (465): 1 · 2; Malpax 56 (460): 1 · 2; Nictorite 57 (380): 1 · 3 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Transcecko 80 (547) | Ishiradon 57 (495): 1 · 3; Beetlex 57 (495): 1 · 3; Colossoreps 57 (515): 1 · 3; Rockflare 58 (460): 1 · 3; Malpax 58 (460): 1 · 2; Quimfernum 58 (519): 1 · 2 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Transcecko 83 (547) | Sierpajable 60 (468): 1 · 8; Mormentus 60 (487): 2 · 3; Deadyard 60 (490): 2 · 3; Ironplasm 60 (500): 2 · 3; Terracán 60 (523): 1 · 2; Quantum 60 (600): 1 · 3 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Transcecko 85 (547) | Burnet 61 (460): 1 · 2; Petrowstal 61 (460): 1 · 5; Psitug 61 (470): 2 · 8; Glacient 62 (490): 2 · 2; Seabrune 62 (468): 1 · 2; Extrasion 62 (518): 2 · 7 |
| Tu amigo, campeón de la Liga (la cima) | Transcecko 86 (547) | Mimiflam 64 (538): 2 · 2; Tibicena 62 (465): 1 · 2; Presarox 62 (500): 2 · 3; Squititan 63 (535): 1 · 3; Koloi 63 (525): 1 · 4; Estratojet 63 (540): 1 · 3 |

### Inicial de infernal

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Auris 13 (314) | Kine 11 (237): 3 · 2; Ishiro 11 (350): 3 · 2; Ishiradon 12 (495): 5 · 1 |
| Líder de Aire (Fuerteventura) | Orejuz 22 (405) | Gullit 20 (270): 2 · 5; Aerund 21 (280): 3 · 5; Azurvan 22 (455): 3 · 3 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Orejuz 24 (405) | Tailsan 24 (480): 3 · 2; Seaglide 25 (440): 5 · 2 |
| Comandante (Roque Nublo) | Orejuz 30 (405) | Dragombo 24 (340): 1 · 7; Dragombo 25 (340): 1 · 7; Dragombo 26 (340): 1 · 7 |
| Los dos líderes, 2 contra 2 (Agaete) | Mimiflam 36 (538) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 2 · 2; Mineps 29 (390): 1 · 4; Tailsan 29 (480): 2 · 2; Seaglide 30 (440): 2 · 3 |
| Líder de Agua (Puerto de la Cruz) | Mimiflam 44 (538) | Polisilla 34 (475): 2 · 3; Seabrune 35 (468): 1 · 3; Sierpajable 35 (468): 2 · 2; Salmastar 36 (410): 2 · 3 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Mimiflam 59 (538) | Dragalis 44 (480): 1 · 12; Dragalis 45 (480): 1 · 10; Dragalis 44 (480): 1 · 12; Dragalis 46 (480): 1 · 10 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Mimiflam 62 (538) | Dragalis 42 (480): 1 · 13; Dragalis 43 (480): 1 · 11; Dragalis 42 (480): 1 · 12; Dragalis 44 (480): 1 · 11 |
| Líder de Mental (Chipude) | Mimiflam 65 (538) | Mentug 45 (330): 1 · 9; Petrowstal 45 (460): 1 · 6; Extravious 46 (278): 1 · 12; Glacient 47 (490): 1 · 6 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Mimiflam 75 (538) | Rockflare 49 (460): 1 · 6; Lavax 49 (305): 1 · 8; Quimfernum 49 (519): 1 · 6; Ishiradon 48 (495): 1 · 5 |
| Líder de Planta (la Caldera) | Mimiflam 76 (538) | Floralmia 49 (450): 1 · 15; Euphoraz 50 (475): 1 · 10; Dragalis 50 (480): 1 · 13; Lizatox 51 (515): 1 · 13 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Mimiflam 77 (538) | Quimfernum 57 (519): 2 · 3; Rockflare 58 (460): 1 · 3; Tibicena 59 (465): 1 · 3; Malpax 56 (460): 1 · 4; Nictorite 57 (380): 1 · 5 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Mimiflam 81 (538) | Ishiradon 57 (495): 1 · 4; Beetlex 57 (495): 1 · 4; Colossoreps 57 (515): 1 · 3; Rockflare 58 (460): 1 · 4; Malpax 58 (460): 2 · 4; Quimfernum 58 (519): 2 · 3 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Mimiflam 84 (538) | Sierpajable 60 (468): 2 · 2; Mormentus 60 (487): 2 · 6; Deadyard 60 (490): 1 · 7; Ironplasm 60 (500): 1 · 8; Terracán 60 (523): 1 · 2; Quantum 60 (600): 2 · 5 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Mimiflam 85 (538) | Burnet 61 (460): 1 · 2; Petrowstal 61 (460): 1 · 6; Psitug 61 (470): 2 · 8; Glacient 62 (490): 1 · 5; Seabrune 62 (468): 1 · 2; Extrasion 62 (518): 2 · 5 |
| Tu amigo, campeón de la Liga (la cima) | Mimiflam 86 (538) | Reactolito 64 (548): 1 · 3; Tibicena 62 (465): 1 · 4; Presarox 62 (500): 2 · 3; Squititan 63 (535): 1 · 3; Koloi 63 (525): 1 · 2; Estratojet 63 (540): 1 · 8 |

### Inicial de roca

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Armalito 13 (324) | Kine 11 (237): 3 · 4; Ishiro 11 (350): 2 · 4; Ishiradon 12 (495): 3 · 3 |
| Líder de Aire (Fuerteventura) | Uralito 22 (419) | Gullit 20 (270): 1 · 12; Aerund 21 (280): 1 · 18; Azurvan 22 (455): 2 · 10 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Uralito 24 (419) | Tailsan 24 (480): 3 · 2; Seaglide 25 (440): 2 · 2 |
| Comandante (Roque Nublo) | Uralito 30 (419) | Quillfire 24 (351): 1 · 11; Quillfire 25 (351): 1 · 9; Quillfire 26 (351): 1 · 9 |
| Los dos líderes, 2 contra 2 (Agaete) | Reactolito 36 (548) | Koloi 29 (525): 2 · 6; Kurokin 28 (474): 3 · 3; Mineps 29 (390): 2 · 7; Tailsan 29 (480): 2 · 3; Seaglide 30 (440): 1 · 4 |
| Líder de Agua (Puerto de la Cruz) | Reactolito 44 (548) | Polisilla 34 (475): 2 · 5; Seabrune 35 (468): 2 · 4; Sierpajable 35 (468): 4 · 2; Salmastar 36 (410): 2 · 5 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Reactolito 59 (548) | Quimfernum 44 (519): 1 · 7; Quimfernum 45 (519): 1 · 7; Quimfernum 44 (519): 1 · 8; Quimfernum 46 (519): 1 · 7 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Reactolito 62 (548) | Dragalis 42 (480): 1 · 7; Dragalis 43 (480): 1 · 6; Dragalis 42 (480): 1 · 8; Dragalis 44 (480): 1 · 6 |
| Líder de Mental (Chipude) | Reactolito 65 (548) | Mentug 45 (330): 1 · 6; Petrowstal 45 (460): 1 · 4; Extravious 46 (278): 1 · 8; Glacient 47 (490): 1 · 3 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Reactolito 75 (548) | Rockflare 49 (460): 1 · 10; Lavax 49 (305): 1 · 31; Quimfernum 49 (519): 1 · 11; Ishiradon 48 (495): 1 · 5 |
| Líder de Planta (la Caldera) | Reactolito 76 (548) | Floralmia 49 (450): 1 · 9; Euphoraz 50 (475): 1 · 8; Dragalis 50 (480): 1 · 7; Lizatox 51 (515): 1 · 8 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Reactolito 77 (548) | Quimfernum 57 (519): 1 · 10; Rockflare 58 (460): 1 · 8; Tibicena 59 (465): 1 · 5; Malpax 56 (460): 1 · 16; Nictorite 57 (380): 1 · 8 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Reactolito 81 (548) | Ishiradon 57 (495): 1 · 4; Beetlex 57 (495): 1 · 7; Colossoreps 57 (515): 2 · 7; Rockflare 58 (460): 1 · 8; Malpax 58 (460): 1 · 16; Quimfernum 58 (519): 1 · 11 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Reactolito 84 (548) | Sierpajable 60 (468): 3 · 3; Mormentus 60 (487): 1 · 6; Deadyard 60 (490): 2 · 6; Ironplasm 60 (500): 3 · 5; Terracán 60 (523): 2 · 2; Quantum 60 (600): 1 · 5 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Reactolito 85 (548) | Burnet 61 (460): 1 · 4; Petrowstal 61 (460): 1 · 4; Psitug 61 (470): 1 · 4; Glacient 62 (490): 1 · 3; Seabrune 62 (468): 2 · 4; Extrasion 62 (518): 1 · 3 |
| Tu amigo, campeón de la Liga (la cima) | Reactolito 86 (548) | Krantacor 64 (530): 2 · 3; Tibicena 62 (465): 1 · 5; Presarox 62 (500): 1 · 11; Squititan 63 (535): 1 · 5; Koloi 63 (525): 1 · 5; Estratojet 63 (540): 1 · 14 |

### Inicial de tierra

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Tsubomi 13 (314) | Kine 11 (237): 3 · 4; Ishiro 11 (350): 2 · 5; Ishiradon 12 (495): 2 · 4 |
| Líder de Aire (Fuerteventura) | Tsuborei 22 (405) | Gullit 20 (270): 2 · 7; Aerund 21 (280): 3 · 8; Azurvan 22 (455): 4 · 4 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Tsuborei 24 (405) | Tailsan 24 (480): 5 · 3; Seaglide 25 (440): 5 · 2 |
| Comandante (Roque Nublo) | Tsuborei 30 (405) | Ampert 24 (320): 1 · 79; Ampert 25 (320): 1 · 79; Ampert 26 (320): 1 · 79 |
| Los dos líderes, 2 contra 2 (Agaete) | Sunaiki 36 (530) | Koloi 29 (525): 2 · 3; Kurokin 28 (474): 2 · 5; Mineps 29 (390): 1 · 10; Tailsan 29 (480): 2 · 7; Seaglide 30 (440): 2 · 3 |
| Líder de Agua (Puerto de la Cruz) | Sunaiki 44 (530) | Polisilla 34 (475): 1 · 4; Seabrune 35 (468): 2 · 3; Sierpajable 35 (468): 2 · 5; Salmastar 36 (410): 2 · 4 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Sunaiki 59 (530) | Ampert 44 (320): 1 · 12; Ampert 45 (320): 1 · 13; Ampert 44 (320): 1 · 14; Ampert 46 (320): 1 · 12 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Sunaiki 62 (530) | Quimfernum 42 (519): 1 · 3; Quimfernum 43 (519): 1 · 3; Quimfernum 42 (519): 1 · 4; Quimfernum 44 (519): 1 · 4 |
| Líder de Mental (Chipude) | Sunaiki 65 (530) | Mentug 45 (330): 1 · 8; Petrowstal 45 (460): 1 · 5; Extravious 46 (278): 1 · 7; Glacient 47 (490): 1 · 2 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Sunaiki 75 (530) | Rockflare 49 (460): 1 · 8; Lavax 49 (305): 1 · 8; Quimfernum 49 (519): 1 · 4; Ishiradon 48 (495): 1 · 7 |
| Líder de Planta (la Caldera) | Sunaiki 76 (530) | Floralmia 49 (450): 1 · 4; Euphoraz 50 (475): 1 · 3; Dragalis 50 (480): 2 · 4; Lizatox 51 (515): 2 · 3 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Sunaiki 77 (530) | Quimfernum 57 (519): 1 · 4; Rockflare 58 (460): 1 · 5; Tibicena 59 (465): 1 · 2; Malpax 56 (460): 1 · 5; Nictorite 57 (380): 1 · 3 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Sunaiki 80 (530) | Ishiradon 57 (495): 1 · 4; Beetlex 57 (495): 2 · 8; Colossoreps 57 (515): 1 · 6; Rockflare 58 (460): 1 · 6; Malpax 58 (460): 1 · 4; Quimfernum 58 (519): 1 · 4 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Sunaiki 83 (530) | Sierpajable 60 (468): 2 · 3; Mormentus 60 (487): 1 · 3; Deadyard 60 (490): 1 · 3; Ironplasm 60 (500): 1 · 4; Terracán 60 (523): 2 · 3; Quantum 60 (600): 1 · 3 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Sunaiki 84 (530) | Burnet 61 (460): 1 · 2; Petrowstal 61 (460): 1 · 5; Psitug 61 (470): 1 · 6; Glacient 62 (490): 1 · 2; Seabrune 62 (468): 2 · 2; Extrasion 62 (518): 1 · 4 |
| Tu amigo, campeón de la Liga (la cima) | Sunaiki 85 (530) | Transcecko 64 (547): 1 · 2; Tibicena 62 (465): 1 · 2; Presarox 62 (500): 2 · 253; Squititan 63 (535): 3 · 3; Koloi 63 (525): 2 · 7; Estratojet 63 (540): 2 · 9 |

### Inicial de electrico

| Jefe | Tu inicial | Sus criaturas: tus golpes · los suyos |
| --- | --- | --- |
| Líder de Roca (Lanzarote) | Chispico 13 (314) | Kine 11 (237): 5 · 3; Ishiro 11 (350): 3 · 3; Ishiradon 12 (495): 4 · 2 |
| Líder de Aire (Fuerteventura) | Voltorrinco 22 (405) | Gullit 20 (270): 1 · 9; Aerund 21 (280): 1 · 11; Azurvan 22 (455): 1 · 7 |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | Voltorrinco 24 (405) | Tailsan 24 (480): 7 · 2; Seaglide 25 (440): 1 · 3 |
| Comandante (Roque Nublo) | Voltorrinco 30 (405) | Aculiso 24 (288): 1 · 5; Aculiso 25 (288): 1 · 5; Aculiso 26 (288): 1 · 5 |
| Los dos líderes, 2 contra 2 (Agaete) | Umbrayo 36 (530) | Koloi 29 (525): 2 · 2; Kurokin 28 (474): 2 · 4; Mineps 29 (390): 2 · 5; Tailsan 29 (480): 2 · 4; Seaglide 30 (440): 1 · 7 |
| Líder de Agua (Puerto de la Cruz) | Umbrayo 44 (530) | Polisilla 34 (475): 1 · 6; Seabrune 35 (468): 1 · 5; Sierpajable 35 (468): 2 · 4; Salmastar 36 (410): 1 · 5 |
| Dos de tu rama, 2 contra 2 con la vecina (Chinamada, Anaga) | Umbrayo 58 (530) | Aculiso 44 (288): 1 · 6; Aculiso 45 (288): 1 · 5; Aculiso 44 (288): 1 · 6; Aculiso 46 (288): 1 · 5 |
| Los de la rama de tu segundo amigo, 2 contra 2 con él (el Alto de Garajonay) | Umbrayo 62 (530) | Dragalis 42 (480): 1 · 6; Dragalis 43 (480): 2 · 6; Dragalis 42 (480): 1 · 6; Dragalis 44 (480): 1 · 6 |
| Líder de Mental (Chipude) | Umbrayo 65 (530) | Mentug 45 (330): 1 · 9; Petrowstal 45 (460): 1 · 5; Extravious 46 (278): 1 · 10; Glacient 47 (490): 1 · 4 |
| Los vulcanólogos, 2 contra 2 con el farero (el Teneguía) | Umbrayo 75 (530) | Rockflare 49 (460): 2 · 6; Lavax 49 (305): 1 · 8; Quimfernum 49 (519): 2 · 6; Ishiradon 48 (495): 1 · 4 |
| Líder de Planta (la Caldera) | Umbrayo 76 (530) | Floralmia 49 (450): 1 · 7; Euphoraz 50 (475): 1 · 5; Dragalis 50 (480): 1 · 7; Lizatox 51 (515): 1 · 6 |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | Umbrayo 77 (530) | Quimfernum 57 (519): 1 · 4; Rockflare 58 (460): 2 · 4; Tibicena 59 (465): 1 · 6; Malpax 56 (460): 1 · 4; Nictorite 57 (380): 1 · 5 |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | Umbrayo 79 (530) | Ishiradon 57 (495): 2 · 3; Beetlex 57 (495): 2 · 5; Colossoreps 57 (515): 2 · 3; Rockflare 58 (460): 2 · 5; Malpax 58 (460): 2 · 5; Quimfernum 58 (519): 2 · 4 |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | Umbrayo 82 (530) | Sierpajable 60 (468): 2 · 3; Mormentus 60 (487): 1 · 8; Deadyard 60 (490): 1 · 4; Ironplasm 60 (500): 1 · 12; Terracán 60 (523): 2 · 3; Quantum 60 (600): 1 · 7 |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | Umbrayo 84 (530) | Burnet 61 (460): 1 · 4; Petrowstal 61 (460): 1 · 5; Psitug 61 (470): 1 · 7; Glacient 62 (490): 1 · 4; Seabrune 62 (468): 1 · 4; Extrasion 62 (518): 1 · 6 |
| Tu amigo, campeón de la Liga (la cima) | Umbrayo 85 (530) | Sunaiki 64 (530): 1 · 2; Tibicena 62 (465): 1 · 7; Presarox 62 (500): 2 · 3; Squititan 63 (535): 1 · 5; Koloi 63 (525): 2 · 2; Estratojet 63 (540): 1 · 15 |

## Los tres perfiles (inicial de agua)

Nivel de la inicial al llegar a cada jefe; entre paréntesis, si toda la experiencia fuera a ella.

| Jefe | directo | normal | completo |
| --- | --- | --- | --- |
| Primer entrenador (El Golfo) | 5 (5) | 6 (7) | 6 (7) |
| Líder de Roca (Lanzarote) | 10 (12) | 13 (16) | 14 (18) |
| Líder de Aire (Fuerteventura) | 17 (21) | 22 (27) | 24 (31) |
| 3.er aprendiz Eléctrico (llegada a Gran Canaria) | 19 (25) | 24 (31) | 27 (34) |
| Comandante (Roque Nublo) | 21 (27) | 30 (38) | 32 (41) |
| Los dos líderes, 2 contra 2 (Agaete) | 26 (32) | 36 (45) | 39 (49) |
| Líder de Agua (Puerto de la Cruz) | 30 (38) | 44 (56) | 46 (58) |
| Líder de Mental (Chipude) | 35 (44) | 59 (74) | 60 (75) |
| Líder de Planta (la Caldera) | 40 (50) | 62 (79) | 63 (80) |
| Chano y su comandante, 2 contra 2 (la puerta del Sello) | 41 (52) | 65 (82) | 66 (83) |
| Guardiana del volcán, Infernal y Roca (1.er piso de la Liga) | 48 (61) | 75 (94) | 76 (95) |
| Guardiana de los antiguos, Espectral y Tierra (5.º piso de la Liga) | 55 (70) | 76 (96) | 76 (96) |
| Guardián de las estrellas, Mental y Oscuridad (7.º piso de la Liga) | 59 (74) | 77 (98) | 78 (98) |
| Tu amigo, campeón de la Liga (la cima) | 60 (76) | 81 (100) | 81 (100) |

## El dinero que hay en cada isla

| Isla | Lo que pagan todos sus entrenadores |
| --- | --- |
| Lanzarote | 3650 |
| Fuerteventura | 9190 |
| Gran Canaria | 19500 |
| Tenerife | 171180 |
| La Gomera | 50080 |
| La Palma | 96200 |
