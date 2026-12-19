import { monteverde, laurisilva, espina } from './brotes';
import { rodela, remanso, respiro } from './defensa';
import { chispa } from './chispa';
import { silbo } from './silbo';
import { remojon } from './remojon';
import { carambano, escarcha } from './escarcha';
import { terronazo } from './terronazo';
import type { Dibujo } from './pincel';

export const DETALLES = new Map<string, Dibujo>(Object.entries({
  terronazo, carambano, escarcha, remojon, chispa, silbo, rodela, remanso, respiro,
  monteverde, laurisilva, 'espina-de-tunera': espina,
}));
