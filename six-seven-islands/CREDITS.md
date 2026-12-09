# Créditos

Recursos de terceros que usa el juego, con su licencia comprobada (R8).

| Recurso | Autor | Licencia | Dónde está | Comprobado |
| --- | --- | --- | --- | --- |
| KayKit *Adventurers Character Pack* 1.0 (`Rogue`, `Rogue_Hooded`, `Mage`, `Knight` y `Barbarian`) | Kay Lousberg | CC0 1.0 | `public/modelos/kaykit/<nombre>.glb` | `LICENSE.txt` del repositorio `KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0`, 2026-11-08 |

- **CC0:** dominio público. Se pueden usar y modificar, también en proyectos comerciales.
- **Atribución:** no es obligatoria, pero el autor la agradece. Se le cita aquí y, cuando haya
  pantalla de créditos, también en el juego.
- **Cambios:** se quitaron las animaciones que no se usan y se cambió el material
  (`herramientas/recursos-kaykit.mjs` y `ARTE.md`).
- **Música (2026-11-20):** pistas de [Pixabay](https://pixabay.com/service/license-summary/) en
  `src/assets/musica/<lista>/`, elegidas por el autor. Licencia de Pixabay: uso gratis en juegos,
  también comerciales, sin atribución obligatoria; no se pueden vender ni repartir sueltas. Algunas
  están registradas en Content ID de YouTube: si se sube un vídeo del juego, puede salir un aviso
  (se resuelve con el certificado de la pista). Cada pista, con su autor y su número, en la tabla
  de abajo cuando llegue.

| Pista | Autor | Lista | Página |
| --- | --- | --- | --- |
| Gimnasio Eléctrico (`gimnasios/electrico.mp3`, 11 s en bucle; el autor, 2026-12-09) | por confirmar | gimnasios | Pixabay, enlace por confirmar |

- **Datos de PokeAPI (2026-12-04):** para el paso 4 de `PLAN-ATAQUES.md`.
  - **Qué se usa:** `herramientas/criaturas/referencias.py` lee los CSV públicos de
    [PokeAPI](https://github.com/PokeAPI/pokeapi). En `referencias.json` guarda solo números: a qué
    nivel aprende cada referencia cada ataque, su potencia, su clase y su tipo. Ni nombres ni textos
    (R8), y nada de eso sale en el juego.
  - **Licencia:** BSD de 3 cláusulas, comprobada en su `LICENSE.md` el 2026-12-04. El aviso que pide
    conservar: «Copyright (c) © 2013–2023 Paul Hallett and PokéAPI contributors».
- **Ya no se usa** el *Medieval Hexagon Pack* (montañas y nubes hasta el 2026-11-10): el paisaje
  es todo por código.
