# Plan: la sexta inicial (el ornitorrinco) y compensar las iniciales

Estado: **propuesta de Claude, espera el sí del autor** (R1: tarea L). Pedido del autor el 2026-12-08:
inicial Eléctrico/Agua, ornitorrinco, tres formas, atacante física; y compensar las iniciales con tipos
muy buenos o muy malos. Elegido por el autor: **sexta inicial** con su sexto pueblo, y **cobertura y
retoques**.

## 1. Dónde entra en el círculo (comprobado con `src/data/tipos.ts`)

Planta → Infernal → Roca → Tierra → Agua → **Eléctrico/Agua** → Planta.

- El Agua ataca al ornitorrinco y pierde contra él: Eléctrico hace ×2 al Agua, y el Agua le hace ×0,5.
- El ornitorrinco ataca a la Planta y pierde contra ella: Planta le hace ×2 por su lado de Agua; sus dos
  tipos le hacen ×0,5 a la Planta.
- La prueba del círculo tiene que mirar los tipos reales de la inicial, no solo el del pueblo: contra un
  Eléctrico puro, la Planta solo hace ×1.

**Qué cambia para quien ya juega:**

| Si eliges | Tu rival | Te persigue | Segundo amigo |
| --- | --- | --- | --- |
| Agua | **el ornitorrinco** (antes, Planta) | la rama de Tierra | **Planta** (antes, Infernal) |
| Planta | Infernal | **la rama del ornitorrinco** (antes, la de Agua) | Roca |
| Ornitorrinco | Planta | la rama de Agua | Infernal |
| Infernal, Roca o Tierra | igual que hoy | igual que hoy | igual que hoy |

Una partida guardada con la de Agua verá al rival con el ornitorrinco desde ese momento.

## 2. La historia: el Sello sigue teniendo trece círculos

Hoy son 8 piezas de pintadera y 5 leyendas. Propuesta, con el cambio mínimo: **7 pintaderas y
6 leyendas**. Las dos mitades de Gran Canaria encienden un solo círculo al juntarse. Encaja con el
dibujo que ya hay (1 en medio y 6 alrededor para las pintaderas, y 6 más afuera para las leyendas).
Cambian unos textos: `guion-isla2.ts` (la arqueóloga: «siete pequeños y seis grandes», «las seis
naciones»), `HISTORIA.md` y los comentarios que dicen «cinco».

## 3. El sexto pueblo (nombres propuestos; los decide el autor)

| Qué | Propuesta | Por qué |
| --- | --- | --- |
| Pueblo | los de la Salina (Salinas de Janubio) | el agua salada conduce la electricidad; la sal quema los cultivos del Hoyo, al que ataca |
| Rama y comandante | La Corriente, con Airam | como las otras cinco |
| Soldados de la rama | Ampert (c067), Eléctrico, que evoluciona a Eléctrico/Agua | ya existe, del autor |
| Leyenda y escondite | Eléctrico/Agua, en Los Órganos (La Gomera), que solo se ven desde el mar | más adelante, con las otras leyendas |

## 4. La criatura

- **Tipos:** Eléctrico/Agua desde la 1.ª forma. Evoluciona a los niveles 16 y 34, como las demás.
- **Estadísticas:** física y rápida, un 3 % por debajo de las otras porque sus tipos son muy buenos:
  solo 2 debilidades, 4 resistencias y ×2 contra 6 tipos.

| Forma | Vida | Fuerza | Escudo | Magia | Res. mágica | Celeridad | Total (las otras) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1.ª | 48 | 68 | 48 | 36 | 44 | 61 | 305 (314) |
| 2.ª | 62 | 88 | 62 | 46 | 57 | 80 | 395 (405) |
| 3.ª | 80 | 115 | 80 | 60 | 75 | 105 | 515 (530) |

- **Ataques:**

  | Nivel | Ataque |
  | --- | --- |
  | 1 | Topetazo y Chapoteo |
  | 9 | Calambrazo (Eléctrico, físico, 55) |
  | 13 | Ola de cresta |
  | 18 | Golpe de mar |
  | 28 | Latigazo eléctrico (85) |
  | 47 | su ataque fuerte, solo la forma final |

  Los ataques de apoyo, como en las demás.
- **Arte:** los tres GLB ya están. Faltan las tres imágenes 2D para las miniaturas del Equipo, que
  sube el autor.
- **Museo:** sexta estatua y sexta placa.

## 5. Compensar las iniciales por sus tipos

Medido con el simulador (`EQUILIBRIO.md`, «con la inicial por delante»):

- **Líder de Agua:** Roca 0 % e Infernal 11 %. Las otras tres, entre 53 y 100 %. Sus criaturas son de
  Agua, Agua/Tierra, Agua/Oscuridad y Veneno/Agua.
- **Los dos líderes de Agaete:** Roca 39 %. Las otras, entre 60 y 88 %.
- **Líderes de Roca y de Aire:** casi todas al 0 %. Es la dificultad general (D3), no una inicial, y no
  se toca aquí.

Propuesta:

| Inicial | Problema | Cobertura | Retoque |
| --- | --- | --- | --- |
| Roca (Roca/Veneno) | ×4 de Tierra; nada contra el Agua | Varazo (Planta, físico, 60) hacia el nivel 30 | hasta +5 % en defensas |
| Infernal | débil a Agua, Tierra y Roca | Savia de drago (Planta, mágico, 70) hacia el nivel 30 | hasta +5 % |
| Tierra/Espectral | 5 debilidades, pero 3 inmunidades | ninguna | ninguno |
| Agua y Planta | equilibradas | ninguna | ninguno |
| Ornitorrinco | tipos muy buenos | ninguna | −3 % (ya en la tabla de arriba) |

**Objetivo**, con el simulador como juez: ninguna inicial a más de 30 puntos de la mediana contra un
jefe, y ninguna al 0 % donde las demás ganan. Si con la cobertura basta, no se tocan las estadísticas.

## 6. Pasos (cada uno publicado con las pruebas en verde)

1. **Datos y círculo:** el tipo de inicial nuevo, las tres formas, los ataques, el pueblo, la rama, la
   prueba del círculo con los tipos reales y el sexto perfil del simulador. Coste medio.
2. **Museo, modelos y miniaturas:** la sexta estatua y la placa. Las miniaturas, cuando lleguen las
   imágenes. Coste medio.
3. **Historia:** los textos del Sello (7 y 6), la rama nueva y lo que te cuenta el anciano de la
   sexta, como a las otras cinco. Coste bajo.
4. **Compensación:** la cobertura de Roca e Infernal, y el simulador hasta cumplir el objetivo. Coste
   medio.
5. **La sexta leyenda:** con las demás leyendas, cuando toque su isla. Coste alto, más adelante.

**Riesgo (R3):** con 2 debilidades y buen tipo contra 3 de los 5 líderes, puede ser la elección
obvia. Por eso va un 3 % por debajo. Si el simulador la da muy por encima, se baja más.
