# Lo que queda por cuadrar de la historia

2026-12-13. Pedido por el autor para cerrarlo con ChatGPT y pasárselo a Claude («así ahorras créditos»).
Cada punto dice de dónde sale, qué falta y la recomendación de Claude, que va primero. Lo decidido está en
`HISTORIA.md`; cuando se cierre un punto, pasa allí y se borra de aquí.

## Para pegar en ChatGPT (contexto mínimo)

> Six-seven islands es un juego de criaturas en 3D (explorar, capturar, combates por turnos), original:
> sin nombres, personajes ni frases de otras obras. Siete islas inspiradas en Canarias, de este a oeste:
> Lanzarote, Fuerteventura, Gran Canaria, Tenerife, La Gomera, La Palma y El Hierro, que estuvo escondida
> tras un mar de nubes. Tono ligero, con humor y algún momento emotivo.
> Seis pueblos en círculo (cada uno ataca a otro): Hijos del Sol (Planta), de los Volcanes (Fuego), de los
> Estratos (Roca), de la Marea (Agua), del Rayo (Eléctrico) y de la Calima (Tierra). Cada uno tiene una
> leyenda, una criatura inicial y una rama radical con su comandante.
> Eres el nuevo elegido de tu pueblo. Tu rival es tu mejor amigo, elegido del pueblo al que ataca el tuyo.
> Hay un segundo amigo (como mucho dos amigos). Te persigue la rama del pueblo que ataca al tuyo; su jefe
> secreto es Chano, un señor simpático que dice defender a tu pueblo.
> El Sello es un aparato con el cubo de Metatrón: 13 círculos = 7 pintaderas (las medallas; la de Gran
> Canaria, partida en dos) + 6 leyendas. Completo, abre el Teide, donde está la Liga. Hace 50 años, los
> seis elegidos de entonces casi lo logran; Chano los traicionó y las ancestrales escondieron El Hierro y
> a las seis leyendas. Un señor mayor de tu pueblo, elegido de aquella generación, te vigila; tras la
> penúltima medalla (La Palma) te cuenta la leyenda y te lleva a El Hierro en su barca. En El Hierro llegas
> el día de la Bajada de la Virgen de los Reyes. Al final, en la puerta del Teide, Chano se descubre.

## 1. Lo que se contradice (hay que elegir)

1. **¿De qué pueblo es Chano?** Era uno de los seis elegidos de hace 50 años y manda la rama que te
   persigue. Pero el elegido de entonces del pueblo que te persigue es el anciano dueño de su inicial
   (decidido el 2026-12-11), y el de tu pueblo es el señor. Dos elegidos del mismo pueblo en la misma
   generación no cuadran.
   - **A (recomendada):** Chano fue el elegido de otro pueblo, lo echaron tras la traición y se puso al
     frente de la rama que te persigue, que le sigue por rencor a tu pueblo.
   - B: Chano no fue elegido, sino el defensor (el que acompaña) del elegido de ese pueblo.
2. **¿Cuántos elegidos de entonces siguen vivos?** El anciano de La Geria dice «Uno sigue vivo», pero ya
   hay tres vivos: el señor, el anciano de la inicial robada y Chano.
   - **A (recomendada):** cambiar la frase a «Alguno sigue vivo… y no todos son de fiar».
   - B: el anciano solo conoce a uno (el señor) y se equivoca.
3. **¿Qué enciende los seis círculos de las leyendas?** `HISTORIA.md` dice «un descendiente de cada leyenda
   y su elegido, juntos y en paz», y en el final, «las siete pintaderas y las seis iniciales». ¿Hacen
   falta las seis personas, o solo las seis criaturas? ¿Y las leyendas de verdad (las criaturas
   legendarias)? Las de El Hierro salen «tras la Liga» (`PLAN-CRIATURAS.md`), así que no pueden hacer falta.
   - **A (recomendada):** las seis iniciales con sus seis elegidos, juntos. Por eso la silueta quiere «sus
     pintaderas… y a su compañera»: sin las iniciales no se abre. Las legendarias son aparte.
   - De ahí sale la pregunta 6: ¿quiénes son los seis elegidos de hoy?
4. **El segundo amigo, ¿de qué pueblo es?** En La Gomera «el amigo del pueblo que te ataca duda». Pero la
   inicial de ese pueblo es la del anciano, la que roba la rama.
   - **A (recomendada):** es de uno de los otros tres pueblos; en La Gomera duda porque la rama de *su*
     pueblo le pide que se una a ellos.
   - B: es del pueblo que te persigue y no tiene inicial propia hasta que recuperas la robada.
5. **El gimnasio de El Hierro, ¿dónde?** `HISTORIA.md`: el líder te habla en el Garoé y reabre el gimnasio.
   `PLAN-CRIATURAS.md`: en Valverde, al final de la Bajada.
   - **A (recomendada):** el líder te cuenta la historia en el Garoé y el gimnasio está en Valverde, donde
     acaba la Bajada.

## 2. Huecos de la trama

6. **Los seis elegidos de hoy:** tú, tu rival y el segundo amigo. ¿Quiénes son los otros tres? Sin ellos no
   se puede «juntos y en paz».
   - **A (recomendada):** tres comandantes de las ramas que, tras vencerlos, cambian de bando (cada uno
     resulta ser el elegido de su pueblo y estaba engañado por Chano). Se reúnen en la puerta del Teide.
   - B: tres personajes nuevos, uno por isla (La Gomera, La Palma y El Hierro).
7. **Qué quiere Chano.** Solo se sabe que quiere el Sello («Gracias por juntarlas todas»).
   - **A (recomendada):** despertar a la leyenda infernal encerrada dentro del Teide (por eso retumba) y
     mandar con ella sobre las islas.
   - B: romper el pacto para que su pueblo gane la guerra de siempre.
   - C: recuperar algo que perdió hace 50 años (su propia criatura).
8. **«¿Sabes de quién desciende?»** El señor te lo pregunta en Lanzarote («Ya lo sabrás»), y la respuesta no
   está escrita.
   - **A (recomendada):** tu compañera desciende de la criatura del señor, que murió o se perdió cuando la
     traición; te lo dice en el Roque de los Muchachos.
   - B: el que desciende eres tú: el señor es tu abuelo.
9. **El señor** (su escena del Roque ya está en el juego con lo decidido y sin esto: `src/data/guion-isla6.ts`,
   `viejo-roque`; se reescribe cuando lo cerréis): su nombre (los jefes llevan nombres normales, alguno canario) y si vuelve después de El
   Hierro (la Liga, el final).
10. **Las ancestrales:** ¿qué son? ¿Criaturas de tipo Ancestral que piensan y hablan, o una fuerza? ¿Cómo
    cruza la barca del señor el mar de nubes? Hay una legendaria, la Guardiana del mar de nubes.
    - **A (recomendada):** son criaturas antiguas; la Guardiana deja pasar la barca porque llevas seis
      pintaderas y te reconoce como elegido. Sin hablar: solo la ves.
11. **Las otras cinco ramas.** Están sus comandantes (Domingo, Yeray, Candelaria, Kevin, Guacimara y
    Airam), pero solo sale la que te persigue. ¿Salen las demás? ¿Dónde?
    - **A (recomendada):** cada rama sale en la isla donde duerme la leyenda de su pueblo, intentando
      despertarla antes que tú.
12. **La Liga** (abierto desde el 2026-11-15). ¿Cuántos combates y contra quién? ¿Cómo es el de Chano
    («lo vencéis entre todos»)?
    - **A (recomendada):** Chano, en un combate 2 contra 2 (tú y tu rival contra Chano y su comandante).
      Después, dentro del Teide, cuatro combates seguidos (los líderes más fuertes o los comandantes
      arrepentidos) y el campeón.
13. **Qué cuenta el líder de El Hierro** de lo que pasó en la isla los años que estuvo escondida, y por
    qué cerró el gimnasio.
14. **Las leyendas que aún no tienen sitio** (`TAREAS-AUTOR.md`): Quetzaón (la cima del Teide), Hieltitan
    (la Cueva del Hielo), Abisnoon (la Cueva del Viento quedó fuera) y Soulbiter (el fondo de la Caldera de
    Taburiente). ¿Se capturan? ¿Antes o después de la Liga?

## 3. Los fósiles

**Decidido (autor, 2026-12-13):**
- De las criaturas que ya hay, solo **Geods** es fósil. Bejeque, Ishiro y Slurpital se quedan como
  criaturas normales.
- **Cuatro fósiles nuevos:** uno sin evolución, dos con una evolución y uno con dos (8 formas).
- Se encuentran en sitios que peguen arqueológicamente.
- **El primero te lo da la arqueóloga** la primera vez que luchas contra la rama enemiga, al salvarla
  (en Las Dunas de Fuerteventura).
- Aunque los tengas, no se pueden revivir hasta más tarde, y a cambio de unas piezas.
- El autor quizá añada alguno más.

**Por decidir** (propuesta de Claude: fauna canaria extinguida real, de memoria y con confianza media; se
comprueba antes de diseñarlos):
- **Qué son.**
  - Sin evolución: un ratón del malpaís (Lanzarote y Fuerteventura).
  - Con una: una pardela de las dunas de jable, y una codorniz de las cumbres.
  - Con dos: la rata gigante de las cuevas de Tenerife.
  - La tortuga gigante ya es Slurpital y el lagarto gigante, de El Hierro: no se repiten.
- **Dónde se encuentra cada uno:** la excavación de Las Dunas (la arqueóloga), la playa fósil de Ajuy
  (Geods), el jable de Lanzarote, la Cueva del Viento (Tenerife) y una cumbre de La Gomera o La Palma.
- **Quién los revive y desde cuándo:** el informático del museo de Lanzarote (ya estaba pensado en
  `PLAN-INTERIORES.md`) o el laboratorio de la arqueóloga. Desde la cuarta medalla.
- **Qué son las piezas y dónde salen:** por ejemplo, esquirlas de obsidiana en cuevas y volcanes, tres por
  fósil.
- **Geods:** si deja de salir en la cueva de Ajuy y solo se consigue de fósil (recomendado). Su evolución,
  Beetlex, también sale salvaje en Anaga y en Garajonay: lo coherente es quitarla de ahí.
