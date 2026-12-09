# Plan: la sexta inicial (el ornitorrinco) y compensar las iniciales

Estado: **aprobado por el autor el 2026-12-08, pasos 1 y 2 hechos.** Pedido del autor: inicial
ornitorrinco, tres formas y atacante física. Hay que compensar las iniciales con tipos muy buenos o
muy malos. Elegido: sexta inicial con su sexto pueblo, y cobertura y retoques.

## 1. Decisiones del autor (2026-12-08)

- **Tipos:** Eléctrico; la 3.ª forma, Eléctrico/Oscuridad (en la imagen, con sombrero y bigote).
- **Nombres:** Chispico, Voltorrinco y Umbrayo. El pueblo es el de los Hijos del Rayo, la rama La
  Corriente y el comandante Airam. La leyenda se esconde en Los Órganos (La Gomera).
- **Círculo estricto:** Planta → Infernal → Roca → Agua → Eléctrico → Tierra → Planta.
  - Al Eléctrico solo le gana la Tierra, así que el círculo aprobado antes (Agua → ornitorrinco →
    Planta) ya no cumplía «tu rival te gana en tipos».
  - Cambian tres rivales: Roca pasa de Tierra a Agua, Tierra de Agua a Planta y Agua de Planta al
    ornitorrinco.
- **El Sello:** sigue con trece círculos, ahora 7 pintaderas y 6 leyendas. Las dos mitades de Gran
  Canaria encienden un solo círculo.
- **Derechos (R8):** el autor dice que no importa porque es para unos amigos. Ojo: el repositorio
  y GitHub Pages son públicos. La 3.ª forma recuerda a un ornitorrinco agente secreto muy conocido
  de los dibujos animados.

## 2. La criatura, como está en el juego

| Forma | Tipos | Vida | Fuerza | Escudo | Magia | Res. mágica | Celeridad | Total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Chispico | Eléctrico | 50 | 66 | 48 | 38 | 46 | 66 | 314 |
| Voltorrinco | Eléctrico | 65 | 85 | 62 | 49 | 59 | 85 | 405 |
| Umbrayo | Eléctrico/Oscuridad | 85 | 110 | 80 | 64 | 76 | 115 | 530 |

- **Suma lo mismo que las demás:** con Eléctrico y Oscuridad sus tipos son normales. Ya no es
  Eléctrico/Agua, que solo tenía 2 debilidades.
- **Ataques:**

  | Nivel | Ataque |
  | --- | --- |
  | 9 | Calambrazo |
  | 13 | Trastada |
  | 17 | Emboscada |
  | 22 | **Espolón voltaico** (exclusivo: físico, envenena; el espolón de los ornitorrincos macho) |
  | 25 | Noche cerrada |
  | 28 | Latigazo eléctrico (el disco, el único eléctrico físico del IV) |
  | 29 | Respiro |
  | 30 | Colmillo sombrío |
  | 47 | Relámpago, solo Umbrayo |

  Los genera `aprendizaje.py` (`FIRMA_INICIAL`), como los de las demás: el 2026-12-08 se pusieron a
  mano y una prueba lo impide ya (`tests/generados.test.ts`).

- **Soldados de la rama:** Ampert (Eléctrico), que no evoluciona en la rama. Al 24 pasaría a
  Plasmon (Eléctrico/Agua), y su Agua le gana a la Tierra, a la que persigue: el simulador lo cazó,
  porque el comandante del Roque Nublo bajaba del 100 al 2 %. Una prueba lo vigila. Cuando la
  Salina tenga criaturas Eléctricas propias, se cambia.

## 3. Compensar las iniciales por sus tipos (hecho, 2026-12-09)

El autor descartó los ataques de cobertura («a nivel 25 ya debería haber criaturas de tipos útiles»):
lo que cuenta es el uso general, y una debilidad ×4 se compensa con estadísticas.

**La regla** (`conAguante` en `src/data/combate-prueba.ts`, `recibidoMedio` en el núcleo):

- Se mide lo expuesta que dejan sus tipos a cada forma: lo que recibe de media de un ataque de un
  tipo cualquiera (un ×4 cuenta como cuatro neutros; una inmunidad, como ninguno).
- La referencia es la de Agua: ×1,06.
- Cada forma por encima sube Vida, Escudo y Resistencia mágica por la raíz de la diferencia. Así,
  Vida × Escudo crece justo lo que recibe de más, y un golpe medio le quita la misma parte de su vida
  que a las demás.
- A ninguna se le quita. Si cambian sus tipos o la tabla, se recalcula sola.

| Inicial (forma final) | Debilidades | Recibe de media | Total de sus formas |
| --- | --- | --- | --- |
| Agua | Planta y Eléctrico | ×1,06 | 314 / 405 / 530 |
| Infernal/Acero desde la 2.ª (autor, 2026-12-09) | **×4 de Tierra**, Agua, Lucha y Ancestral | ×1,13 | 314 / **414** / **540** |
| Tierra/Espectral | cinco ×2, pero tres inmunidades | ×1,04 | 314 / 405 / 530 |
| Eléctrico/Oscuridad | Tierra, Lucha y Bicho | ×0,97 | 314 / 405 / 530 |
| Roca/Veneno | **×4 de Tierra**, Agua, Mental y Acero | ×1,19 | **324 / 419 / 548** |
| Planta/Mental | siete ×2 | ×1,24 | **317 / 409 / 547** |

Simulador, antes → después de este paso (con sus ataques nuevos): Roca, Agaete 39 → 53 % con la
inicial por delante y Aire 81 → 87 % a la primera; Planta, Agaete 67 → 71 % y Agua 61 → 76 % a la
primera; el ornitorrinco, Agaete 33 → 47 %. Las demás, igual. Contra el líder de Agua, la Roca y la
Infernal siguen perdiendo con la inicial por delante (el Agua les pega ×2): es lo esperable, y para
eso está el equipo; la dificultad general se verá en D3.

**La de Roca, además, de desgaste y con química** (autor, 2026-12-09), con tres ataques exclusivos
que nadie más aprende (una prueba lo exige):

| Nivel | Ataque | Qué hace |
| --- | --- | --- |
| 21 | Escudo de plomo | Sube su Escudo y su Resistencia mágica |
| 24 | Caja radiactiva | Intoxica, sin fallar nunca |
| 32 | Lixiviación | Veneno físico de 75; recupera la mitad del daño que hace |

Respiro sale de su lista por el tope de 14 ataques por línea: la Lixiviación cura pegando.

## 4. Pasos

1. **Hecho:** datos, círculo de seis, rama, placas del museo, anciano, Sello y sexto perfil del
   simulador.
2. **Hecho:** museo con seis estatuas, modelos y miniaturas.
3. **Hecho solo:** la rama de la Salina sale con el uniforme teñido del color del Eléctrico, como
   las demás.
4. **Hecho:** la compensación por tipos y los ataques de desgaste de la Roca (sección 3).
5. **Más adelante:** la sexta leyenda, en Los Órganos, cuando toque La Gomera. Coste alto.
