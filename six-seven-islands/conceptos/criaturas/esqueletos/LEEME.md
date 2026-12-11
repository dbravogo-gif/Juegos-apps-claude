# Esqueletos de criaturas (prueba de animación)

**En prueba (2026-12-11):** las cuatro de aquí se animan por código en `?animaciones`. Solo Kurokin
(«Pokemon papa evolucion 2») trae huesos con nombre, así que cada hueso se reconoce por su sitio
(`src/arte/huesos.ts`); para el juego se aligeran a `public/modelos/esqueletos/` con
`herramientas/aligerar-glb.py`. «Inicial fuego evolucion 3» es la 3.ª forma del mono, la inicial de
fuego desde el 2026-12-11 (`public/modelos/iniciales/inicial-infernal-3.glb`). Si al autor le gusta la
prueba, sube el resto aquí.

Aquí sube el autor criaturas de Meshy con esqueleto (Rigging), con o sin animaciones, para probar
si se pueden animar en combate (2026-12-11).

- **Nombre:** el de la criatura, como en `meshy/` («PokN. Nombre.glb»).
- **Formato:** GLB, tal cual sale de Meshy.
- **Si traen animaciones**, mejor: así se ve qué huesos y qué movimientos da Meshy para cada tipo
  de cuerpo (bípedo, cuadrúpedo, raro).

Claude mira los nombres de los huesos y prueba en el combate unas animaciones por código (respirar,
atacar, recibir un golpe y caer) que valgan para todas las de ese esqueleto.
