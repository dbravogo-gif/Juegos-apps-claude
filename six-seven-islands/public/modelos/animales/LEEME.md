# Animales (modelos de Meshy)

Los animales del mundo, hechos por el autor con Meshy (2026-12-09). Los coloca
`src/sistemas/mundo/mundo.ts` (`ANIMALES`).

| Archivo | Qué es | Dónde sale | Animación |
| --- | --- | --- | --- |
| `cabra.glb` | Cabra majorera | En las casillas `A` (Fuerteventura y Tenerife) | `fawn_idle01`, comiendo, desfasada en cada una |
| `gallotia.glb` | Lagarto canario (gallotia) | Encima de uno de cada 9 muros de piedra seca y al pie de uno de cada 29 riscos sin plantas | Ninguna: Meshy no anima lagartos |

- **Aligerados** con `herramientas/aligerar-glb.py`: solo la textura de color, a 1K.
- La cabra trae también `cat_walk`, `cattle_Fwalk` y `dog_walk`, sin usar: las cabras están quietas.
- Vienen centrados en su caja: el juego los sube para que pisen el suelo.
