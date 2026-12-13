# Plan: interiores con vida y cosas que hacer

Propuesta del 2026-12-09, aprobada por el autor el mismo día con los cambios de «Decidido» (R1, tamaño L). Lo pidió así: «más
currada la historia, aspecto y personajes de los interiores. Que las casas sirvan de algo, no todas:
ítems en las papeleras, personajes que te dejan la caña u objetos clave, el cambiador de motes,
recordar movimientos… e ideas de Pokémon que aún no se hayan visto». Mecánicas sí, obra no (R8).

## Cómo están hoy (hecho, captura de Agulo y San Sebastián)

- Las 66 casas de las cinco islas son la misma sala: paredes rosa, suelo de damero, dos camas,
  cocina, sofá, maceta y mesa. Solo cambia el tamaño.
- En cada una vive un vecino con una frase. Nada se usa: los muebles no responden.
- Ya existen y se aprovechan: los recados (solo en Lanzarote), el bolsillo de objetos clave, los
  discos de técnicas, el mote de cada criatura (sin pantalla para ponerlo) y la Valía en el menú.
- No existen: objetos escondidos, pesca, registro de criaturas, intercambios, huevos ni bicicleta.

## Qué propongo, en tres capas

### 1. Utilidad: una de cada tres casas tiene algo (unas 22)

- **Objetos escondidos.** Papeleras, macetas, estanterías y baúles que se registran con A. Cada
  uno da su objeto una sola vez. Unos 4 por isla, alguno raro. También papeleras en la calle.
- **Vecinos con regalo único.** Uno por isla, con condición. Ejemplos:
  - Lanzarote: la redera de Famara, al devolverle la red, te da la **caña**.
  - Fuerteventura: un objeto clave de la historia.
  - Gran Canaria: un huevo.
  - Tenerife: la bicicleta, si se elige.
- **Servicios**, en las capitales:
  - **Cambiador de motes** (Arrecife): renombra una criatura tuya, con hasta 12 letras tecleadas.
  - **Recordador de ataques** (Las Palmas): vuelve a enseñar uno que ya pudo aprender por nivel.
  - **Guardería**, si se elige.
- **Historia en las casas.** Libros, fotos y una radio o televisión con noticias. Lo que dicen
  cambia con la historia: la rama que te persigue, tu amigo, la isla secreta. Son pistas, no
  relleno.

### 2. Aspecto: cada isla con su casa por dentro

- **Estilo por isla:**
  - Lanzarote: paredes blancas, carpintería verde y suelo de piedra volcánica.
  - Fuerteventura: muros de barro y vigas.
  - Gran Canaria: casas de balcones, con techo de tea y suelo hidráulico.
  - Tenerife: patio con plantas.
  - La Gomera: piedra y madera rústica.
- **Muebles nuevos:** papelera, baúl, cuadro, alfombra, tele o radio, nevera, reloj, lámpara y
  perchero.
- **Atrezo según el oficio del vecino:** el pescador tiene redes y una caña colgada, el platanero
  racimos, la de la radio su aparato. Así cada casa se distingue y avisa de lo que hay dentro.

### 3. Ideas de Pokémon que aún no están (mecánica, no obra)

| Idea | Qué es aquí | Coste |
| --- | --- | --- |
| Caña y pesca | Mirando al agua, A lanza la caña. Cuando pica, A a tiempo. Tabla de pesca por isla | medio |
| Registro de criaturas | Vistas y capturadas. Premios por número de especies en el museo | medio |
| Intercambios con vecinos | Piden una especie y dan otra de otra isla, con mote y que sube más rápido | bajo |
| Huevo regalo | Eclosiona tras andar un número de pasos: una especie rara a nivel 5 | medio |
| Fósiles en el museo | Piezas en cuevas y volcanes; el informático del museo revive una especie antigua | medio |
| Bicicleta | Objeto clave: anda el doble de rápido (una tecla la saca y la guarda) | bajo |
| Guardería | Dejas una criatura y gana experiencia mientras andas | bajo |
| Detector de objetos | Pita cerca de los objetos escondidos de la calle | bajo |
| Club de fans | Premio si tu primera criatura tiene nivel alto | bajo |

## Decidido (autor, 2026-12-09)

- **Orden:** primero la utilidad (paso 1), después motes y recordador, la caña y el aspecto.
- **Recordador de ataques:** se paga con dinero.
- **Entran:** registro de criaturas, intercambios con vecinos, huevos y fósiles.
  - **Registro:** como mucho 2 o 3 premios, y llegan de otra forma, sin tener que volver al
    museo.
  - **Huevos:** con su mecánica completa (por diseñar).
  - **Fósiles:** ya estaban pensados. Desde el 2026-12-13 (autor): Geods y cuatro nuevos; lo decidido y lo
    que falta, en `HISTORIA-DUDAS.md` (sección 3).
- **Fuera:** bicicleta (el mapa no es tan grande), detector de objetos y guardería.
- **Pidió más ideas:** la tanda de abajo, para elegir.

## Más ideas de Pokémon que aún no están (para elegir)

| Idea | Qué es aquí | Coste |
| --- | --- | --- |
| Revanchas | Los entrenadores vencidos vuelven a retarte, con más nivel, tras cada medalla | bajo |
| Combates dobles en casas | Parejas (gemelos, novios) que luchan 2 contra 2; el motor ya lo admite | bajo |
| Criaturas de color raro | 1 de cada 500 salvajes sale con otro color y un brillo al aparecer | bajo |
| Objetos equipados | Cada criatura lleva uno: fruta que cura con poca vida, cinta que sube un tipo… | medio |
| Cariño | Sube al andar y luchar juntos; un vecino te dice cuánto te quiere y alguna especie evoluciona por él | medio |
| Evoluciones distintas | Con piedra, en un lugar (el Teide) o por cariño, además de por nivel | medio |
| Tutor de ataques | Enseña ataques que no se aprenden de otra forma, por dinero o un favor | bajo |
| Criatura errante | Una leyenda que huye y cambia de zona; hay que buscarla | medio |
| Huerto por pasos | Plantas frutas en un patio y crecen mientras andas | medio |
| Torre de combate | Al final, rachas de combates seguidos con premios | alto |

## Hecho

- **Paso 1 (2026-12-09):** papelera en todas las casas y el bar, baúl en una de cada dos. Lo que
  hay en cada mueble, en `src/data/cosas-casas.ts`: 49 salas con 36 objetos y 20 pistas de la
  historia, 4 de ellas radios que cambian según lo que has hecho. Los regalos únicos de los vecinos
  pasan al paso 3, con la caña, los huevos y los fósiles, que son los regalos con sentido.
  Pruebas: `tests/cosas-casas.test.ts`.
- **Paso 2 (2026-12-09):** cambiador de motes en Arrecife («La casa de los motes») y recordador de
  ataques en Las Palmas («La casa del recordador», 500 por ataque, `PRECIO_RECORDAR` en
  `core/economia.ts`). Ofrece los ataques de su línea hasta su nivel que no sabe; si sabe cuatro,
  pasa por la pantalla de olvidar. Pruebas: `tests/servicios.test.ts`.
- **Paso 3 (2026-12-09), la pesca:** la caña la da la redera de Famara con su recado (tenerla es
  haberlo cumplido, así que vale para partidas hechas). Mirando al mar, fuera, A echa la caña: de 1 a
  3 s después pica (3 de cada 4 veces) y hay 0,6 s para tirar; antes o después, se escapa. Corcho,
  sedal y «!» sobre el jugador. Tabla de pesca por isla con criaturas de agua con modelo, a los
  niveles de la isla (`PESCA_ISLAn` en `encuentros-islaN.ts`). Núcleo: `core/pesca.ts`; pruebas:
  `tests/pesca.test.ts`. Los regalos únicos de los vecinos siguen pendientes (con huevos y fósiles).

## Orden de construcción recomendado (cada paso, publicado y jugable)

1. Objetos escondidos, vecinos con regalo e historia en las casas, en las cinco islas (M).
2. Cambiador de motes y recordador de ataques (M).
3. Caña y pesca (M-L).
4. Aspecto por isla y muebles nuevos (L).
5. Las ideas nuevas que elija el autor, de una en una.

Cada paso lleva sus pruebas: objetos alcanzables y de un solo uso; regalos con condición que no
atascan; textos que cambian con las condiciones. Se publica al pasar.
