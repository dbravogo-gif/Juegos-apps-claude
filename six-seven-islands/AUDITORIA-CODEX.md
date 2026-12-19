# Auditoría del trabajo de Codex (PR #321 a #342)

Claude, 2026-12-19, con Opus. En curso: si se corta, se sigue desde «Pendiente». Rango: `21cdc4b..1643a14`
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

## Pendiente

- #326, #331, #335 y #339 (núcleo e IA): determinismo, consumo del azar, retos en red y simulador.
- Fase 3: el resto, por encima.
- Fase 4: informe, reparto, coordinación (issues + `COORDINACION-CLAUDE-CODEX.md`) y mensaje para Codex.
