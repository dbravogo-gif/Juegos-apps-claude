import { it } from 'vitest';
import { ISLAS } from '../src/data/islas';
it('guiones', () => {
  for (const [n, d] of Object.entries(ISLAS)) {
    console.log(`=== ISLA ${n}`);
    for (const [id, vs] of Object.entries(d.guion)) {
      const s = vs.map((v) => `[${v.con ? 'con=' + v.con : ''}${v.sin ? ' sin=' + v.sin : ''}${v.inicial ? ' ini=' + v.inicial : ''}${v.dialogo.efecto ? ' EF=' + JSON.stringify(v.dialogo.efecto) : ''}${v.dialogo.pregunta ? ' ?' : ''}]`).join('');
      if (/con=|sin=|EF=/.test(s)) console.log(`  ${id}: ${s}`);
    }
  }
});
