# Fondos de combate

Pintados por el autor (Nano Banana), en WebP, JPG o PNG, de 1920 × 1080 si se puede (los de
Lanzarote miden 1024 × 572). El nombre del archivo es el de la lista, con cualquier extensión.
Desde el 2026-11-28 el autor los sube a `six-seven-islands/fondos/` (`fondos/LEEME.md`), con el nombre
«Fondos Combate <paisaje>», y Claude los trae aquí con el nombre de la lista.

**Un fondo por paisaje, no por zona** (autor, 2026-11-22: pintarlos cuesta). Qué zona usa cada uno
está en `src/data/islas.ts` (`fondos`). Mientras falte uno, sale el de Lanzarote.

## Ya están (todos, 2026-11-29)

- `combate-exterior` y `combate-gimnasio`: Lanzarote; valen para cualquier isla o gimnasio sin el suyo.
- Fuerteventura: `fv-dunas`, `fv-costa`, `fv-interior`, `fv-cueva` y `fv-gimnasio-aire`.
- Gran Canaria: `gc-ciudad`, `gc-isleta`, `gc-gimnasio-electrico`, `gc-barranco`, `gc-cumbres`,
  `gc-pinar` y `gc-terrero`.

**Cada fondo nuevo necesita su encaje** en `src/sistemas/combate/encaje.ts`: dónde está el horizonte y
dónde pisa cada criatura en la imagen (1 contra 1 y 2 contra 2), con su ancho. Las pruebas
(`tests/encaje.test.ts`) comprueban que pisan su sitio pintado y que ni el cuadro de texto ni las
fichas las tapan, en 1280 × 800 y 1280 × 720. Ningún fondo lleva ya las losas de jable 3D (sobre el
suelo pintado parecían platos de plástico; autor, 2026-12-04: «pierde mucho»): una sombra suave bajo
cada criatura. El exterior de Lanzarote no necesita encaje: se pintó para la cámara de siempre.

## Tenerife (2026-12-10)

`tf-laurisilva` (Anaga), `tf-medianias` (La Laguna, La Matanza y Tegueste), `tf-costa-norte` (Santa
Cruz, Puerto de la Cruz, Radazul y el gimnasio de Agua), `tf-costa-sur` (Los Gigantes, Los Cristianos y
Abades) y `tf-canadas`. Buzanada sigue con `fv-interior`.

## La Gomera y los dos últimos de Tenerife (2026-12-11)

`lg-puerto` (San Sebastián), `lg-valle` (Hermigua y Agulo), `tf-ciudad` (Santa Cruz) y
`tf-gimnasio-agua`. Garajonay usa `tf-laurisilva`, que le va perfecta. Los cuatro se pintaron con la
costa sur de referencia y comparten su encaje.

## Pendiente de repintar (opcional)

- Repintados el 2026-12-09, en dibujo: `fv-cueva`, `gc-cumbres`, `gc-gimnasio-electrico`, `gc-barranco`
  (Guayadeque, con el llano delante y el rellano detrás, como se pidió) y `gc-pinar` (los letreros dan
  igual, autor).
- `gc-terrero`: carteles con nombres y escudos reales y texto (la regla era sin texto).
