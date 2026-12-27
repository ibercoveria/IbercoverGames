// Prepara una versión para publicar: node herramientas/publicar.js
//  - reglas: el motor, los niveles y las preguntas, juntos, para que el servidor repita las partidas. Guarda las últimas versiones,
//    porque un móvil puede tener todavía la anterior.
//  - src/online/version.js: el número de versión y con qué reglas se ha jugado cada partida.
//  - sw.js: la lista de archivos que se guardan al instalar. Los vídeos de las fichas (.mp4) no: se piden por la red al verlos.
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), write = (f, t) => fs.writeFileSync(path.join(root, f), t), KEEP = 6;
const V = 'src/online/version.js', html = read('index.html'), scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const rules = scripts.filter(f => f === 'src/config.js' || /^src\/(core|levels|quizzes|worlds)\//.test(f));
const code = rules.map(f => read(f).trim()).join('\n') + '\n', id = crypto.createHash('sha256').update(code).digest('hex').slice(0, 12), dir = 'supabase/functions/juego/reglas/', list = dir + 'versiones.json';
// La primera de la lista es la actual. Las que salen de ella dejan de valer para el ranking. Cada una vive en su propio «globalThis», para que no se pisen.
const HEAD = '// Generado por herramientas/publicar.js. No editar.\n'; fs.mkdirSync(path.join(root, dir), { recursive: true });
write(`${dir}${id}.js`, `${HEAD}export default (function (globalThis) {\n${code}return globalThis.G;\n})({});\n`); const ids = [id, ...(fs.existsSync(path.join(root, list)) ? JSON.parse(read(list)) : []).filter(v => v !== id)].slice(0, KEEP); write(list, JSON.stringify(ids) + '\n');
write(dir + 'index.js', `${HEAD}${ids.map((v, i) => `import v${i} from './${v}.js';`).join('\n')}\nexport default { ${ids.map((v, i) => `'${v}': v${i}`).join(', ')} };\n`);
for (const f of fs.readdirSync(path.join(root, dir))) if (/^[0-9a-f]{12}\.js$/.test(f) && !ids.includes(f.slice(0, -3))) fs.unlinkSync(path.join(root, dir, f));
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
require('../src/adelantos.js'); const trials = globalThis.G.previews, early = f => Object.entries(trials).some(([id, list]) => list.includes(f) || f.startsWith('assets/') && f.split('/').some(s => s === id || s.startsWith(id + '.') || s.startsWith(id + '-'))); // mundos en pruebas: no se guardan en el móvil de nadie
const files = ['index.html', 'manifest.json', ...walk('css'), ...walk('assets').filter(f => !/\.(mp3|mp4|txt)$/.test(f)), ...scripts].filter((f, i, a) => a.indexOf(f) === i && !early(f));
const audio = walk('assets').filter(f => f.endsWith('.mp3')), sum = crypto.createHash('sha256'); for (const f of [...files, ...audio, ...Object.values(trials).flat()].filter(f => f !== V)) sum.update(f).update(fs.readFileSync(path.join(root, f)));
const sw = read('herramientas/sw.plantilla.js'); sum.update(sw).update(id); const huella = sum.digest('hex').slice(0, 12);
// El número de versión sube solo cuando cambia algo del juego. Para un salto mayor (2.0), se edita version.json a mano.
const v = JSON.parse(read('version.json')); if (v.huella && v.huella !== huella) v.version = v.version.replace(/\d+$/, n => Number(n) + 1); v.huella = huella; write('version.json', JSON.stringify(v) + '\n');
write(V, `// Generado por herramientas/publicar.js. No editar.\n(function (G) { G.RULES = '${id}'; G.VERSION = '${v.version}'; })(globalThis.G ??= {});\n`);
const mark = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 8);
write('sw.js', '// Generado por herramientas/publicar.js a partir de herramientas/sw.plantilla.js. No editar.\n' + sw.replace("'%VERSION%'", `'${v.version}-${huella}'`).replace("'%ARCHIVOS%'", JSON.stringify(files)).replace("'%SUMAS%'", JSON.stringify(files.map(f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 16)))).replace("'%AUDIO%'", JSON.stringify(Object.fromEntries(audio.map(f => [f, mark(f)])))));
console.log(`reglas ${id} (${ids.length} guardadas), versión ${v.version} (${huella}), ${files.length} archivos`);
