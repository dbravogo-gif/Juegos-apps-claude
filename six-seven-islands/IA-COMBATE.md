# Decisiones de la IA de entrenadores

Registro para diseñar niveles más adelante. Hoy hay una sola configuración. Cada cambio futuro de táctica debe añadir aquí su referencia, qué información utiliza y cómo se podría simplificar. El código de decisión está en [ia.ts](src/core/ia.ts).

| Incorporación | Qué decide hoy | Qué se podría quitar en un nivel más sencillo |
|---|---|---|
| [#331](https://github.com/dbravogo-gif/Juegos-apps-claude/pull/331) · Relevo tras una baja | En `valorarRelevos` sopesa la Vida, el sueño, la amenaza observada, la respuesta y si puede rematar antes. Sin ataques vistos se orienta por tipos. En dobles cuenta la segunda amenaza. | Hacer que `elegirReemplazoIA` elija el primer suplente disponible. Conservar los filtros de elegibilidad y el orden en empates. |
| #331 · Remate | `valorarAcciones` suma 0,18 por un remate estimado con daño mínimo, precisión del 100 % y sin ceguera. Suma otros 0,12 si el movimiento tiene prioridad positiva. | Anular primero el segundo bono y después el primero. Mantener el daño estimado básico. |
| [#335](https://github.com/dbravogo-gif/Juegos-apps-claude/pull/335) · Coordinación en dobles | `reservaDeEstado` reduce la puntuación de repetir el mismo tipo de estado sobre el mismo blanco según la probabilidad de acierto del compañero. Admite combinar ceguera y estado principal. | Ignorar la primera orden propia al puntuar la segunda. Mantener la comprobación de estados ya presentes. |
| #335 · Estados de área | Suma el beneficio sobre los dos objetivos vivos en una sola opción. | Valorar solo el primer blanco. El ataque seguirá afectando a todos sus destinatarios reales. |
| [#339](https://github.com/dbravogo-gif/Juegos-apps-claude/pull/339) · Curación | Bajo la mitad de Vida calcula la cura que cabe y descuenta el daño de ataques ya observados. Suma amenazas en dobles y omite a quien debe recargar. | Omitir el descuento de riesgo o conservar directamente el valor base de `puntuar` (0,6 por debajo de la mitad). |
| #339 · Rodela | Divide el valor base de protección entre tres por cada uso consecutivo. | Mantener el valor base de 0,1. Conviene conservar esta regla incluso en fácil para evitar repeticiones frustrantes. |

## Límites que conviene conservar

- Cambiar las preferencias del entrenador sin tocar la probabilidad real de protección, los efectos, los equipos, los objetos ni las estadísticas.
- Mantener `vistaRival` y la memoria de movimientos observados. Ningún nivel debe leer ataques ocultos ni la orden del jugador.
- Mantener aparte los salvajes y aliados. Conservar la selección legal, los PP, las restricciones de turno y el desempate reproducible.
- Comprobar cada opción en `tests/tactica-ia.test.ts` y `tests/ia.test.ts`, con especial atención a los dobles. El perfil actual debe reproducir las mismas decisiones con la misma semilla.
