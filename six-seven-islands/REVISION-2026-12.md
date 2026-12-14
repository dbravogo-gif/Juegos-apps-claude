# Revisión de diciembre (2026-12-14)

Encargo del autor: «revisa todo… código para optimizar, casillas por si se pueden hacer mejor visualmente,
avances en IA o aplicaciones gratis que podamos usar». La revisión de noviembre sigue en `REVISION.md`.
Aquí va lo nuevo, con lo comprobado marcado [C] y lo supuesto [S].

## 1. Saltos de secuencia y objetos clave

Un subagente simuló las seis islas con el núcleo (`alcanzables` con las condiciones de cada momento).

- [C] Un fallo grave: se elegía la inicial sin haber hablado con el amigo ni haberle puesto nombre.
  **Arreglado** (`amigo-conocido`, `tests/historia.test.ts`).
- [C] Sin inicial no se sale de Playa Blanca: la reja de la salida es el único paso.
- [C] No hay más saltos graves. Los menores y la propuesta de 13 objetos clave están en `OBJETOS-CLAVE.md`,
  pendientes del autor.
- [C] Una fragilidad: las pruebas de las islas no tratan como muro a los personajes con `sin`, así que un
  camino nuevo que los rodee no saltaría. Arreglo propuesto: una prueba de orden con `sinTemporales: false`,
  hecha con la simulación de la auditoría.

## 2. Rendimiento

- [C] **Arreglado: los personajes de otras salas se dibujaban detrás de las paredes.** Las salas van en fila
  y sus figuras estaban siempre visibles. Ahora cada figura solo se ve en su sitio. Dentro de un piso de la
  Liga se pasa de 199 llamadas y 773 000 triángulos a 38 y 110 000 (con sombras). Fuera, de unos 600 000 a
  420 000-490 000 triángulos en cámara.
  - Se mide con `window.__JUEGO__.triangulosPorGrupo(true)` en el modo desarrollador.
- [C] **Los modelos pesan 180 MB**: 121 MB de criaturas (145 modelos, unos 30 000 triángulos y 0,85 MB de
  media, con texturas JPEG y sin compresión de malla). Se cargan según hacen falta, pero en el iPhone cada
  combate nuevo descarga casi 1 MB.
  - Herramienta gratis: `gltf-transform` (licencia MIT; por npm). Puede simplificar la malla, comprimirla
    con meshopt y pasar las texturas a WebP.
  - [C] Medido con 2 criaturas (`optimize --compress meshopt --texture-compress webp --texture-size 1024
    --simplify-ratio 0.5`): Rabijable, de 1,98 MB a 566 KB; Petrowstal, de 1,5 MB a 413 KB (un 71-73 %
    menos). En la foto del combate no se nota la diferencia, y cargan sin errores. El cargador ya lee meshopt
    (`src/arte/modelos.ts`).
  - Paso siguiente (coste medio): aplicarlo a todas dentro de `herramientas/criaturas/juego.py`, para que las
    nuevas salgan ya comprimidas. Las criaturas con esqueleto, sin simplificar y mirándolas una a una.
- [S] Lo que queda por medir: los FPS en el iPhone del autor. Aquí no hay GPU y los FPS no valen.

## 3. Herramientas e IA gratis

- **Gimnasios:** estudio en `../investigacion/13-gimnasios-herramientas.md`. Recomendación: una ficha de una
  página por gimnasio y una prueba que resuelva cada puzle sola (si tiene solución, cuántos pasos pide y si
  hay atajos). Tiled y LDtk no compensan con salas de unas 17 × 16 casillas. Texturas CC0 de Poly Haven y
  Kenney, si hiciera falta.
- **Meshy:** la torre de la Liga y el teleférico se hicieron con imagen y 3D (unos 87 créditos de 1000).
  Herramienta nueva, `herramientas/recortar-glb.py`: quita lo que sobra de un modelo (los cables del
  teleférico ensanchaban su caja).

## 4. Sin hacer

- [S] Las casillas, mirada visual isla por isla: no se ha hecho en esta revisión. La de noviembre (`REVISION.md`,
  §3) sigue vigente.
- La prueba de orden de §1 y la compresión de modelos de §2.
