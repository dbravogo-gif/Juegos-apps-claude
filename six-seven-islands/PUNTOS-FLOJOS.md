# Lo más flojo del juego, para verlo con ChatGPT (2026-12-15)

Encargo del autor: «un resumen de las cosas que más pobres están por ahora en el juego, lo que más puede
mejorar, para verlas con ChatGPT y ver cómo podemos hacerlo».

**Cómo usarlo:**

1. Copia el bloque de abajo entero y pégalo en ChatGPT. Si la respuesta se corta, escribe «sigue».
2. Pásame su respuesta tal cual. La reviso con el código delante (qué es verdad, qué cabe y qué cuesta) y la
   convierto en un plan con opciones para que elijas.

Las fuentes de cada punto están en este repositorio:

- `REVISION.md`: la revisión de noviembre, con la última nota completa del probador.
- `REVISION-2026-12.md`: lo medido de rendimiento.
- `EQUILIBRIO.md`: el simulador.
- `REVISION-CRIATURAS.md`, `ANIMACIONES-ATAQUE.md`, `HISTORIA-DUDAS.md` y `src/core/ia.ts`.

Marcas: **[medido]** sale de una prueba, del simulador o de una captura; **[opinión]** es valoración mía.

---

```text
Actúa como diseñador de videojuegos sénior y como programador gráfico con experiencia en juegos web.
Te paso el estado de mi juego y la lista de lo más flojo. Quiero ideas concretas y realistas para
mejorarlo, no generalidades.

EL JUEGO
- «Six-seven islands»: juego de criaturas en 3D para navegador, con mecánicas parecidas a Pokémon:
  explorar, capturar, combates por turnos, gimnasios, Liga. Es original: no puede usar nombres,
  personajes, arte ni música de otras obras.
- Ambientado en Canarias: 7 islas, una por fase (6 hechas; falta El Hierro), unas 200 criaturas
  (161 en el juego) y 15 tipos.
- Para jugar en el ordenador con amigos (portátiles, algunos Mac). Solo con teclado: ni ratón ni mando.
  Pantalla apaisada. Vista de diorama desde arriba y movimiento por casillas.
- Técnica: TypeScript, Vite y Three.js (WebGPU con vuelta a WebGL2), publicado gratis en GitHub Pages
  (web estática, sin servidor).
- La lógica es un núcleo determinista con semilla y unas 900 pruebas automáticas. Hay un simulador que
  juega la partida y mide niveles y la probabilidad de ganar a cada jefe.
- Arte: modelos 3D generados con Meshy (imagen → 3D; hay un presupuesto pequeño de créditos) y
  recursos CC0 (Kenney, Quaternius, Poly Haven). No hay artistas ni animadores.
- Lo programa una IA (Claude Code). El autor dedica unas 7 horas a la semana a probar y decidir.
- Ya existe y funciona:
  - captura con cubo y caja de criaturas;
  - brillantes, pesca e interiores con objetos escondidos;
  - gimnasios, cada uno con una mecánica distinta: palanca, corrientes de viento, laberinto a
    oscuras, regatas, silbo y semillas que crecen en puente;
  - una Liga en una torre de 8 pisos;
  - leyendas con su puzle (jeroglíficos, fundir permafrost con fuego);
  - escenas con luces, rótulos y temblores;
  - velocidad de combate ×1,5 y ×2 y tope de nivel opcional.

LO MÁS FLOJO, DE MÁS A MENOS IMPORTANTE

1. El combate se ve estático.
   - Las criaturas no se animan al atacar ni al recibir.
   - No hay efectos visuales por ataque ni por tipo.
   - En la última nota visual, «efectos» sacó 1 sobre 2.
   - Hay 151 ataques. Mi propuesta es no hacer uno por ataque, sino 5 formas (contacto, proyectil,
     chorro, desde arriba o desde el suelo, y aura) vestidas con partículas del color y la textura de
     cada tipo.
   - Hay una prueba de esqueletos de Meshy para animar las criaturas, sin decidir.
   - Pregunta: ¿cómo darle impacto y variedad al combate sin animador? ¿Cuántas animaciones genéricas
     hacen falta? ¿Qué trucos de cámara, de sacudida, de pausa en el golpe y de partículas rinden más?

2. El online no existe todavía, y es la mitad de la idea del juego.
   - Lo que se quiere: ver a los amigos en la misma zona, combates 1 contra 1 entre nosotros y
     combates 2 contra 2 cooperativos (dos amigos contra dos entrenadores difíciles).
   - El motor ya admite 2 contra 2 y es determinista con semilla. Mi plan es que solo viajen las
     decisiones de cada turno.
   - Restricciones: gratis y web estática, sin servidor propio.
   - Pregunta: ¿qué servicio de tiempo real gratuito usarías (Firebase Realtime Database, Supabase
     Realtime, PeerJS o WebRTC, Cloudflare Durable Objects o PartyKit, u otro) y por qué?
   - Pregunta: ¿cómo se igualan los equipos de dos amigos con niveles distintos? ¿Cómo se evitan las
     trampas sin servidor? ¿Qué pasa si uno se desconecta a mitad de combate?

3. La dificultad va a saltos y la IA de los rivales es simple.
   - Probabilidad de ganar a la primera según el simulador, que es pesimista porque nunca cambia de
     criatura ni usa ataques de estado:

     | Jefe | A la primera | Depende de |
     | --- | --- | --- |
     | Líder de Roca (1.er gimnasio) | 0-26 % | la inicial |
     | Líder de Aire | 0-100 % | la inicial |
     | Un aprendiz del 3.er gimnasio | 0-2 % | — |
     | Dos pisos de la Liga | 15-26 % | con algunas iniciales |

     Con la inicial por delante, los jefes ya se ganan en su mayoría.
   - La IA de los entrenadores:
     - mira un solo turno y elige el ataque que más puntúa;
     - nunca cambia de criatura ni usa objetos;
     - al caer una criatura, saca la siguiente de la lista, no la que mejor le va contra la tuya.
   - Pregunta: ¿cómo hacer jefes difíciles pero justos y una IA con personalidad (cambiar cuando le
     viene mal, usar estados, un objeto por combate) sin que sea injusta? ¿Qué curva de dificultad
     propones?

4. El mundo parece de prototipo en sitios.
   - Última nota visual completa: 1,4 de media sobre 2.
     - 2 en dirección de arte, mundo, interfaz y rendimiento.
     - 1 en protagonista, obstáculos, recompensas, materiales, luz y efectos.
   - Problemas concretos:
     - pasos cerrados hechos con bloques lisos;
     - zonas con grandes vacíos (Sotavento, Ajuy, Cofete);
     - se nota la cuadrícula de casillas;
     - gente de un pack genérico en algunos pueblos;
     - interiores de casas parecidos entre islas.
   - Cada isla sí tiene su paleta y su kit de piezas.
   - Pregunta: ¿qué cambios de bajo coste harían que un diorama por casillas parezca un juego acabado
     (bordes, transiciones entre suelos, decoración por capas, luz, niebla, posprocesado)?

5. Rendimiento y peso.
   - Los modelos pesan 180 MB (121 MB son criaturas, sin comprimir).
   - Con gltf-transform (meshopt, WebP y simplificar a la mitad) se probaron 2 criaturas y bajaron un
     71-73 % sin notarse en pantalla. Falta aplicarlo a todas.
   - La zona más cargada (la cumbre del Teide) dibuja unos 1,2 millones de triángulos; el presupuesto
     es 750 000.
   - Faltan medidas de FPS en los portátiles de los amigos y probarlo en Safari.
   - Pregunta: ¿qué orden seguirías (compresión, LOD, instancias, ocultar lo que no se ve, carga por
     zonas) y qué herramientas gratis?

6. La historia está a medias.
   - La trama tiene seis pueblos, una rama enemiga que te persigue, un Sello en el Teide y leyendas
     dormidas. Quedan 16 puntos sin cerrar:
     - qué quiere el villano;
     - qué enciende los círculos de las leyendas;
     - quiénes son los seis elegidos;
     - el final y la meta de después de la Liga;
     - el robo de la inicial, que se cita pero no aparece en los guiones;
     - una contradicción: el Sello necesita las leyendas, pero estas despiertan después de la Liga.
   - Casi todo se cuenta con texto; hay pocas escenas.
   - Pregunta: ¿cómo cerrar una historia sencilla pero con giros, contada más con escenas y lugares
     que con texto, y qué meta de después de la Liga engancha?

7. Falta contenido.
   - El Hierro entera: la 7.ª isla, su gimnasio y su líder.
   - 47 formas de criatura.
   - 10 de las 12 leyendas: algunas tienen sitio pensado, pero ninguna de las 10 tiene modelo ni
     está en el juego.
   - Los fósiles, decididos pero sin programar.
   - Una leyenda con cementerio y apagón.
   - El campeón.
   - El postgame: el autor está diseñando megaevoluciones para el después de la Liga.
   - Pregunta: ¿cómo integrar las megas (cómo se consiguen, cuántas por combate, cuánto suben) sin
     romper el equilibrio? ¿Qué postgame da más horas con poco contenido nuevo (torre de combates,
     revanchas a más nivel, leyendas con puzle, retos con reglas)?

8. Las criaturas, desequilibradas en algunos puntos.
   - Dos líneas de bicho flojas, puestas de relleno en zonas de nivel 39-46.
   - Una criatura común con 670 de total, más que 5 de las 12 leyendas.
   - Una leyenda Fuego/Agua demasiado completa de tipos.
   - Encuentros provisionales en dos islas.
   - Pregunta: ¿cómo repartir fuerza y rareza para que capturar en zonas tardías siga valiendo la pena?

9. Reglas del mundo nuevas que hay que aplicar.
   - Ningún entrenador dentro de los pueblos: hoy hay 30 de 136.
   - Los de la Liga deben esperar a que les hables.
   - Unos 40 % de entrenadores obligatorios por isla.
   - Las Dunas (Fuerteventura): 88 casillas de encuentros sin un descanso en medio.
   - Pregunta: ¿cómo colocar entrenadores en las rutas para que sean un reto y no un peaje, y cómo
     marcar el ritmo (descanso antes de cada pico)?

LO QUE TE PIDO
- Para cada punto:
  a) por qué le importa al jugador;
  b) 2 o 3 soluciones concretas, de la más rentable a la menos, con su coste aproximado (bajo, medio
     o alto) para un equipo de una persona y una IA;
  c) herramientas o librerías gratis útiles, con su licencia;
  d) cómo medir que ha mejorado.
- Al final:
  - tu top 5 de lo que harías primero y por qué;
  - qué quitarías o simplificarías.
- No inventes datos. Si no estás seguro de algo (límites de un servicio gratis, una licencia), dilo y
  pon la fuente. Nada que copie obras ajenas.
```
