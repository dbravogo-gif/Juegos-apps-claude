// Los entrenadores de la isla 5, La Gomera (PROVISIONAL): justo por encima de los últimos de Tenerife
// (40 y 41 en Las Cañadas), del 39 al 42 en la fase 1 y del 42 al 43 en la 2 (ISLA-5.md). Con las criaturas que ya hay hasta
// que lleguen las de la isla.

import type { DefEntrenador } from './entrenadores-isla1';

export const ENTRENADORES_ISLA5: Readonly<Record<string, DefEntrenador>> = {
  // San Sebastián.
  'pescador-sansebastian': {
    equipo: [{ especie: 'c041-2', nivel: 39 }, { especie: 'c051-2', nivel: 39 }],
    premio: 1850,
    tras: 'El Teide sigue ahí enfrente, y yo sigo sin ganar. Sube a Hermigua, que allí empieza lo verde.',
  },
  'paseante-torre': {
    equipo: [{ especie: 'c035-2', nivel: 39 }, { especie: 'c044-2', nivel: 40 }],
    premio: 1880,
    tras: 'Daré otra vuelta a la torre para pensar en lo que he hecho mal.',
  },
  // Hermigua y Agulo.
  'platanero-hermigua': {
    equipo: [{ especie: 'c009-3', nivel: 40 }, { especie: 'c054-2', nivel: 40 }],
    premio: 1900,
    tras: 'Vuelvo a las plataneras, que estas no me ganan nunca.',
  },
  'senderista-hermigua': {
    equipo: [{ especie: 'c032-2', nivel: 40 }, { especie: 'c004-3', nivel: 40 }],
    premio: 1900,
    tras: 'Me quedaban fuerzas para el combate, pero no para ganarlo. Arriba, en Agulo, hay refugio.',
  },
  'pescadora-hermigua': {
    equipo: [{ especie: 'c037-2', nivel: 40 }, { especie: 'c018-2', nivel: 40 }],
    premio: 1900,
    tras: 'Los roques de San Pedro me han visto perder. No se lo contarán a nadie.',
  },
  'silbador-agulo': {
    equipo: [{ especie: 'c061-2', nivel: 40 }, { especie: 'c017-3', nivel: 41 }],
    premio: 1950,
    tras: 'Sabes escuchar. En el monte, si te pierdes, sigue los silbidos: siempre dicen hacia dónde ir.',
  },
  // Garajonay.
  'buscador-garajonay': {
    equipo: [{ especie: 'c007-3', nivel: 41 }, { especie: 'c029-2', nivel: 41 }],
    premio: 2000,
    tras: 'Con esta niebla no veo ni a mis criaturas. Por eso habré perdido.',
  },
  'excursionista-garajonay': {
    equipo: [{ especie: 'c061-2', nivel: 41 }, { especie: 'c032-2', nivel: 41 }],
    premio: 2000,
    tras: 'Ahora sí: si alguien silba desde el Alto, es que el Alto está por allí.',
  },
  'guarda-garajonay': {
    equipo: [{ especie: 'c013-3', nivel: 41 }, { especie: 'c012-3', nivel: 42 }],
    premio: 2100,
    tras: 'Respetas el monte. Sube al Alto: hace rato que alguien silba allí arriba, como si buscara a alguien.',
  },
  // El 2 contra 2 del Alto (autor, 2026-12-16): dos soldados de la rama del pueblo de tu segundo amigo
  // desentierran una reliquia, y tu amigo lucha a tu lado. Opcional como los de Anaga y Fuencaliente.
  'soldado-garajonay-1': {
    equipo: [],
    rama: { niveles: [42, 43], de: 'amigo2' },
    premio: 2400,
    tras: '',
    pregunta: true,
    pareja: {
      entrenador: 'soldado-garajonay-2',
      nombres: ['La soldado', 'El soldado'],
      nivelAliado: 43,
      extraAliado: [{ especie: 'c032-2', nivel: 41 }],
    },
    luego: 'amigo2-garajonay',
    alVencer: ['¡Esto no se queda así! El comandante sabrá que te has puesto de su lado.', '(Los dos soldados de {ramaAmigo2} se pierden en la niebla y dejan el hoyo abierto junto al Alto.)'],
  },
  'soldado-garajonay-2': { equipo: [], rama: { niveles: [42, 44], de: 'amigo2' }, premio: 0, tras: '' },
  // Agando y Chipude (fase 2): del 42 al 43, lo más duro antes del gimnasio.
  'pastor-agando': {
    equipo: [{ especie: 'c010-3', nivel: 42 }, { especie: 'c003-3', nivel: 42 }],
    premio: 2150,
    tras: 'Mis cabras se orientan mejor que yo con niebla, pero no pelean mejor. Al este están los Roques: cruza el malpaís hasta el mirador.',
  },
  'geologo-agando': {
    equipo: [{ especie: 'c062-2', nivel: 42 }, { especie: 'c012-3', nivel: 43 }],
    premio: 2200,
    tras: 'Lo que la lava tardó miles de años en hacer, tú lo has deshecho en un momento.',
  },
  'escaladora-agando': {
    equipo: [{ especie: 'c003-3', nivel: 43 }, { especie: 'c010-3', nivel: 43 }, { especie: 'c032-2', nivel: 43 }],
    premio: 2250,
    tras: 'La vereda resbala, y tú ni te has caído. Ahí mismo tienes el refugio.',
  },
  'pastora-bancales': {
    equipo: [{ especie: 'c009-3', nivel: 42 }, { especie: 'c038-2', nivel: 43 }],
    premio: 2200,
    tras: 'La hierba de los bancales crece sola. Mis criaturas, por lo visto, no tanto.',
  },
  'alfarera-chipude': {
    equipo: [{ especie: 'c063-2', nivel: 43 }, { especie: 'c044-2', nivel: 43 }],
    premio: 2250,
    tras: 'Del mejor barro. Se nota en cómo pegan tus criaturas.',
  },
  // El gimnasio de Mental de Chipude (gimnasio-chipude.ts): un aprendiz tras cada portillo del silbo y
  // la líder. Solo criaturas de Mental, del 42 al 47 (ISLA-5.md: líder 44 a 46). De Mental, a estos
  // niveles, solo valen cuatro sin saltarse su nivel de evolución; la de la líder, Glacient, llega al
  // 47, uno más que el plan.
  'aprendiz-mental-1': {
    equipo: [{ especie: 'c049-1', nivel: 42 }, { especie: 'c006-1', nivel: 43 }],
    premio: 2250,
    tras: 'El siguiente silbo tiene cinco notas. No las cuentes: cántalas por dentro.',
  },
  'aprendiz-mental-2': {
    equipo: [{ especie: 'c082', nivel: 43 }, { especie: 'c006-2', nivel: 44 }],
    premio: 2300,
    tras: 'El último silbador va muy deprisa. Fíjate en el dibujo que hacen las flechas, no en cada una.',
  },
  'aprendiz-mental-3': {
    equipo: [{ especie: 'c049-1', nivel: 44 }, { especie: 'c082', nivel: 44 }, { especie: 'c006-2', nivel: 44 }],
    premio: 2350,
    tras: 'La líder te espera. Dicen que oye los silbos de todo el valle a la vez.',
  },
  'lider-mental': {
    equipo: [{ especie: 'c049-1', nivel: 45 }, { especie: 'c082', nivel: 45 }, { especie: 'c006-2', nivel: 46 }, { especie: 'c015-3', nivel: 47 }],
    premio: 3000,
    tras: 'La carretera de Valle Gran Rey ya está despejada. Baja hasta el mar y toma el barco a La Palma.',
    condicion: 'gimnasio5-vencido',
    medalla: 5,
    alVencer: [
      'Has oído lo que mis criaturas pensaban antes de que lo pensaran. Eso no se enseña.',
      'Toma la pintadera de La Gomera, la de Mental.',
      'Y baja a Valle Gran Rey: los del barranco ya han despejado la carretera. Desde su puerto sale el barco a La Palma.',
    ],
  },
  // Valle Gran Rey (fase 3): del 43 al 44, tras el gimnasio.
  'guarda-barranco': {
    equipo: [{ especie: 'c010-3', nivel: 43 }, { especie: 'c012-3', nivel: 44 }],
    premio: 2300,
    tras: 'Pasa, que el mar no se va a ir. Y si te pierdes, la carretera es la que baja.',
  },
  'palmero-borbalan': {
    equipo: [{ especie: 'c050-2', nivel: 43 }, { especie: 'c001-3', nivel: 44 }],
    premio: 2300,
    tras: 'Me bajo de la palmera para perder y vuelvo a subir. Así es la vida del palmero.',
  },
  'surfista-playa': {
    equipo: [{ especie: 'c041-2', nivel: 43 }, { especie: 'c057-2', nivel: 44 }],
    premio: 2300,
    tras: 'Mañana habrá olas y tú ya no estarás. Menos mal.',
  },
  'pescador-vueltas': {
    equipo: [{ especie: 'c018-2', nivel: 44 }, { especie: 'c051-2', nivel: 44 }, { especie: 'c041-2', nivel: 44 }],
    premio: 2350,
    tras: 'Has ganado en mi puerto: el barco es tuyo. Dicen que La Palma, desde allí, parece otro mundo.',
  },
};
