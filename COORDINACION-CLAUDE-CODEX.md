# Coordinación entre Claude y Codex

Normas para trabajar los dos a la vez en el repositorio sin pisarnos (autor, 2026-12-19). Las tareas,
reservas y propuestas cruzadas viven en **issues de GitHub**, no en este archivo: se ven al momento, guardan
el historial y no generan conflictos. Este archivo solo cambia cuando cambian las normas.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Tareas de Claude | [issues con `claude`](https://github.com/dbravogo-gif/Juegos-apps-claude/issues?q=is%3Aopen+label%3Aclaude) |
| Tareas de Codex | [issues con `codex`](https://github.com/dbravogo-gif/Juegos-apps-claude/issues?q=is%3Aopen+label%3Acodex) |
| Decisiones del autor | [issues con `autor`](https://github.com/dbravogo-gif/Juegos-apps-claude/issues?q=is%3Aopen+label%3Aautor) |
| Lo que Codex propone a Claude (antes «MEJORAS-TAREAS-CLAUDE») | [`propuesta-para-claude`](https://github.com/dbravogo-gif/Juegos-apps-claude/issues?q=label%3Apropuesta-para-claude) |
| Lo que Claude propone a Codex (antes «MEJORAS-TAREAS-CODEX») | [`propuesta-para-codex`](https://github.com/dbravogo-gif/Juegos-apps-claude/issues?q=label%3Apropuesta-para-codex) |
| La última auditoría | `six-seven-islands/AUDITORIA-CODEX.md` |

## Una tarea, un issue

El cuerpo lleva: tarea, responsable, prioridad (crítica, alta, media, baja), modelo y esfuerzo, archivos que
toca, dependencias y rama. El estado va en etiquetas: sin etiqueta, pendiente; `en-curso`, `bloqueada`,
`revision`; al cerrar, terminada. El PR enlaza su issue («Cierra #N»).

**Reservar:** antes de tocar nada, se comenta en el issue «Reservo: <archivos>, rama <rama>» y se pone
`en-curso`. Sin ese comentario, nadie toca esos archivos. Una reserva no caduca por silencio: la libera quien
la hizo o el autor.

**Propuestas cruzadas:** un issue por propuesta (problema, prueba o cómo reproducirlo, mejora, beneficio,
esfuerzo y riesgos). El responsable contesta en un comentario y decide: aceptada, en parte, descartada con su
porqué o pendiente del autor. Nadie edita ni borra comentarios del otro, y aceptar una propuesta no da permiso
para tocar los archivos del otro. Lo que pueda perder partidas, romper el juego o ser de seguridad lleva
`critica` y se le dice al autor en el chat.

## Quién manda en cada parte

| Parte | Dueño | El otro |
| --- | --- | --- |
| Núcleo del combate (`src/core/combate.ts` y el resto de `src/core/` salvo `ia.ts`), guardado (`core/guardado.ts`, `sistemas/partida/archivo.ts`), online (`sistemas/red/`, `database.rules.json`, `core/reto.ts`), historia y diálogos, mapas e islas | Claude | Propone en un issue |
| Datos de criaturas: `PLAN-CRIATURAS.md`, `herramientas/criaturas/`, `src/data/criaturas.ts` (generado), encuentros | Claude | Audita y propone |
| IA rival (`src/core/ia.ts`) | Codex | PR abierto que revisa Claude antes de fusionar |
| Animaciones de combate, laboratorio, efectos, materiales y shaders (`sistemas/combate/` salvo `combate.ts`) | Codex | Claude revisa la arquitectura si cambia `combate.ts` |
| Herramientas, pruebas automáticas, diagnóstico y rendimiento, auditorías de datos | Codex | — |
| `CONSTITUCION.md`, `CLAUDE.md`, `ESTADO.md`, `TAREAS-AUTOR.md` | Claude | Propone en un issue |
| `AGENTS.md` | Claude lo redacta; Codex propone cambios | — |
| `sistemas/combate/combate.ts` (lo comparten los dos) | Se reserva siempre en un issue antes de tocarlo | — |

## Ramas, PR y fusiones

- Ramas `claude/<tema>` y `codex/<tema>`; nunca se trabaja en `main` ni en la rama del otro.
- Nada de reformatear ni limpiar archivos ajenos; nada de revertir lo del otro sin hablarlo en un issue.
- Antes de empezar: issues abiertos, PR abiertos y `git log` de `main`. Antes de entregar: traer `main` y
  repasar si ha cambiado algo de lo tocado. Un conflicto que pueda perder trabajo se para y se apunta.
- **Archivos generados:** no se editan a mano (`src/data/criaturas.ts`, los mapas de `isla*.py`,
  `EQUILIBRIO.md`). `EQUILIBRIO.md` solo se sube si cambian sus números, no por la fecha.
- **Cada PR dice:** qué arregla, qué archivos toca, qué cambia y qué no debe cambiar, riesgos, cómo deshacerlo
  y de qué depende. Con la salida real (resumida en sus totales) de `npm test`, `npm run build` y
  `npm run equilibrio`, lo que se saltó y lo que queda sin comprobar. Lo visual, con capturas.
- **Fusionar:** Codex fusiona solo herramientas, pruebas, sus documentos y código que solo cargue el
  laboratorio. La IA, los datos de criaturas, el núcleo, el online y el guardado los fusiona Claude tras
  revisarlos. Una animación nueva no entra en el combate real sin el sí artístico del autor.
- **Subir criaturas** (autor): abre un issue `claude` «Integrar Pok N…» con el tipo que quiere. Hasta
  integrarlas, quedan como pendientes para que `main` siga en verde.

## Modelo y esfuerzo

Lo más barato que haga bien la tarea; cada issue lo dice antes de empezar. Claude usa Opus alto para el
núcleo, el online, la arquitectura y el diseño grande; Opus medio para diseñar mecánicas y la historia;
Sonnet medio o alto para construir con un patrón ya hecho y revisar; Haiku para lo mecánico. Codex trabaja en
medio y pide subir a alto o muy alto en el issue antes de empezar (shaders, prototipos de animación
complejos, IA). Ninguno da porcentajes de gasto que no ha medido.
