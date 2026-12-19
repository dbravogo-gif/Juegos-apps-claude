# Auditoría del trabajo de Codex (PR #321 a #342)

Claude, 2026-12-19, con Opus (esfuerzo alto en lo crítico). Terminada. Rango: `21cdc4b..1643a14`
(124 archivos, +5.777 −561; Codex contó 74 porque no sumó las pruebas y los documentos).

## Estado real de `main` (fase 1)

- **Crítico, no es de Codex:** `main` está en rojo desde las subidas del autor del 2026-12-18 (24 criaturas
  nuevas, Pok160–184, sin integrar). Fallan 3 pruebas (`generados`, y dos de `nombres`) y **la publicación
  falla desde entonces**: la web sigue en la versión anterior. `juego.py` se rompe con `KeyError: 'Reshiram'`
  (falta la referencia de Guayota en `estadisticas.py`) y hay un choque de nombre en Pok78 (Euphoraz/Ampert).
- Con eso aparte: 1.111 pruebas pasan, 3 se saltan; `tsc` limpio; `npm run build` y `npm run equilibrio`
  bien (este solo cambia la fecha de `EQUILIBRIO.md`).
- Sin dependencias nuevas.

## PR revisados a fondo (fase 2)

| PR | Veredicto | Hallazgos |
| --- | --- | --- |
| #322 guardado | **Se conserva.** Bien hecho | La partida ya no se borra de golpe: «Partida nueva», importar y recuperar dejan una copia (`:anterior`, `:sesion`, `:ilegible`), y detecta otra pestaña. Menores: (a) si guardar falla, «Volver al menú» no hace nada y no dice por qué más allá del aviso; (b) una partida ilegible se guarda aparte pero no hay forma de recuperarla desde el juego; (c) la validación es más estricta: una partida vieja con una forma rara pasaría a «ilegible» (se conserva, no se pierde) |
| #321 reloj de los retos | **Se conserva** | El reloj del turno y la espera usan tiempo real a ×1,5 y ×2. Correcto |
| #330 reconexión online | **Se conserva.** Bien pensado | 20 s de margen con `.info/connected` y `onDisconnect`; versión de protocolo nueva (una pestaña vieja no juega con una nueva); jugadas que fallan al enviarse acaban el reto en nada. Las reglas de Firebase permiten quitar tu `fuera` al volver (comprobado en `database.rules.json`). Falta: probarlo en redes reales y el caso de irse los dos a la vez (lo dice Codex) |
| #326, #331, #335 núcleo e IA | **Se conservan** | Comprobado aparte, en 36 combates de prueba (simples, dobles y dobles contra dos entrenadores; 79 turnos): `resolverTurno` no cambia el estado que recibe y da lo mismo dos veces. La IA solo usa lo que el jugador ha enseñado (`vistosIA`) y no toca los retos en red (allí no hay IA). Menor: contra dos entrenadores distintos, el segundo conoce la orden del primero; con dos soldados de la misma rama es razonable |
| #339 Respiro, Remanso, Rodela | **Se conserva** | 20 líneas de IA defensiva y lo demás, animación |

## Por encima (fase 3)

- Todo dentro de `six-seven-islands/`; sin dependencias ni archivos en `public/`.
- Los ensayos del taller (Enjambre, Jején, la chispa nueva) solo se cargan en el laboratorio: no llegan al combate.
- **Sí llegan al combate** animaciones que el autor aún no ha aprobado: Rodela (burbuja), Monteverde,
  Laurisilva y el fuego, entre otras. Va contra su regla nueva; lo decide él (C5).
- `src/data/criaturas.ts` coincidía con su generador al fusionar #325 (lo comprobó Codex); hoy no se puede
  comprobar porque el generador se rompe con las subidas del 2026-12-18 (C1).
- Los PR sin la salida completa de las pruebas: se da por buena la comprobación de hoy sobre `main`.

## Correcciones

| # | Qué | Prioridad | Quién | Modelo y esfuerzo |
| --- | --- | --- | --- | --- |
| C1 | `main` en rojo: arreglar `juego.py` (falta la referencia Reshiram), el choque de nombre de Pok78 y dejar las 24 criaturas subidas como pendientes hasta que el autor confirme sus tipos. Así vuelve a publicarse | **Crítica** | Claude | Sonnet, medio |
| C2 | Si guardar falla, «Volver al menú» no hace nada: ofrecer salir sin guardar, con confirmación | Media | Claude | Sonnet, bajo |
| C3 | Una partida ilegible se conserva, pero no se puede sacar desde el juego: exportarla en crudo | Baja | Claude | Sonnet, bajo |
| C4 | Online: irse los dos a la vez y la prueba en redes reales | Media | Claude (y el autor con un amigo) | Opus, medio |
| C5 | Animaciones no aprobadas en el combate real: dejarlas o volver a las de antes hasta aprobarlas | Media | El autor decide; ejecuta Codex | — |
| C6 | `EQUILIBRIO.md` se reescribe solo con la fecha en cada pasada: no subirlo si solo cambia la fecha | Baja | Los dos | — |

**Conclusión:** el trabajo de Codex es bueno y se conserva entero; no hay nada que deshacer. El fallo real de
hoy (C1) vino de subir criaturas sin integrarlas, y lo evita la coordinación nueva: subir criaturas abre una
tarea para Claude.
