// Hook PreToolUse de Bash (R6, APRENDIDO.md 2026-12-04): no deja sobrescribir con una redirección
// (`cat > archivo`, `echo … > archivo`) un archivo que ya existe dentro del repositorio. Así se pisó
// una prueba entera. Para cambiar un archivo que existe: Edit o Write, que piden haberlo leído antes.
// Lo que va al scratchpad, a /tmp o a /dev/null no se mira. Sale con 2 (bloquea) y dice por qué.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}
const comando = entrada?.tool_input?.command;
if (typeof comando !== 'string') process.exit(0);
const raiz = process.env.CLAUDE_PROJECT_DIR || entrada.cwd || process.cwd();
const cwd = entrada.cwd || raiz;

// Fuera los cuerpos de los heredoc: lo de dentro es texto, no órdenes (`=>`, `a > b`…).
function sinHeredocs(texto) {
  const lineas = texto.split('\n');
  const fuera = [];
  for (let i = 0; i < lineas.length; i++) {
    fuera.push(lineas[i]);
    const etiquetas = [...lineas[i].matchAll(/<<-?\s*(['"]?)([A-Za-z_][\w]*)\1/g)].map((m) => m[2]);
    for (const etiqueta of etiquetas) {
      while (i + 1 < lineas.length && lineas[i + 1].trim() !== etiqueta) i++;
      i++;
    }
  }
  return fuera.join('\n');
}

const pisados = [];
for (const m of sinHeredocs(comando).matchAll(/(?<![>&0-9<])>(?![>&])\s*(['"]?)([^\s'";|&<>()]+)\1/g)) {
  const destino = m[2];
  if (destino === '/dev/null' || destino.startsWith('$')) continue;
  const ruta = isAbsolute(destino) ? destino : resolve(cwd, destino);
  const rel = relative(raiz, ruta);
  if (rel.startsWith('..') || isAbsolute(rel)) continue; // fuera del repositorio (scratchpad, /tmp)
  if (existsSync(ruta) && statSync(ruta).isFile()) pisados.push(rel);
}
if (pisados.length) {
  process.stderr.write(
    `Bloqueado (APRENDIDO.md, 2026-12-04): esta orden sobrescribe con «>» ${pisados.join(', ')}, que ya existe. ` +
      'Usa Edit, o Write tras leerlo; para añadir al final, «>>».\n',
  );
  process.exit(2);
}
