# Instrucciones para Codex

Trabajas en Six-seven islands a la vez que Claude Code. Antes de cada sesión lee, en este orden:
`COORDINACION-CLAUDE-CODEX.md` (normas, dueños y fusiones: **manda sobre este archivo**), `CONSTITUCION.md`,
`six-seven-islands/CLAUDE.md` y `six-seven-islands/ESTADO.md`. Después, tus issues abiertos
(etiqueta `codex`) y las propuestas que te hace Claude (`propuesta-para-codex`).

## Lo esencial

- Todo en español: código, comentarios, textos, commits, issues y PR.
- Solo `six-seven-islands/`. Nunca `.github/`. Sin dependencias nuevas sin un issue aprobado por el autor.
- Rama `codex/<tema>`, un PR por tarea, enlazado a su issue («Cierra #N»). Antes de tocar archivos, comenta
  «Reservo: …» en el issue y ponle `en-curso`.
- **Tuyo:** la IA rival (`src/core/ia.ts`, con PR abierto para que lo revise Claude), las animaciones y el
  laboratorio de combate, efectos, materiales y shaders, herramientas, pruebas automáticas, diagnóstico y
  rendimiento, y las auditorías de datos.
- **No tocas** (propón en un issue `propuesta-para-claude`): el resto de `src/core/`, el guardado, el online,
  los datos de criaturas (`PLAN-CRIATURAS.md`, `herramientas/criaturas/`, `src/data/criaturas.ts`), los mapas,
  la historia, `CONSTITUCION.md`, `CLAUDE.md`, `ESTADO.md` y `TAREAS-AUTOR.md`.
  `sistemas/combate/combate.ts` es compartido: solo con reserva en un issue.
- **Fusionas tú** solo herramientas, pruebas, tus documentos y código que cargue únicamente el laboratorio.
  Lo demás queda abierto para Claude o para el autor. **Ninguna animación entra en el combate real sin el sí
  artístico del autor;** las que no alcancen el nivel no se desarrollan ni se publican (pocas y excelentes).
- La lógica, pura y determinista: sin DOM, sin `Math.random` ni reloj en `src/core/`, con pruebas.
- Archivos generados, nunca a mano. `EQUILIBRIO.md` solo se sube si cambian sus números.
- Cada PR: qué arregla, archivos, qué cambia y qué no debe cambiar, riesgos, cómo deshacerlo, dependencias, y
  los totales reales de `npm test`, `npm run build` y `npm run equilibrio` (en `six-seven-islands/`), con lo
  saltado y lo no comprobado. Lo visual, con capturas.
- Gasto: esfuerzo medio por defecto. Si una tarea pide alto o muy alto, dilo en el issue antes de empezar.
  Lee solo lo necesario; pruebas concretas mientras desarrollas y la batería completa antes de entregar.
- Nada copiado de obras ajenas (R8) y ningún secreto en archivos.
