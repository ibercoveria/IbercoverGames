// Un mundo en pruebas se carga sobre los demás: no puede cambiarles nada (colores, sonidos, dibujos, niveles).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..');
test('cargar un mundo en pruebas no altera los demás', () => {
  const c = vm.createContext({ console, performance }), run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c, { filename: f });
  const own = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  own.filter(f => /^src\/(config|adelantos)\.js$|^src\/(core|themes|skins|bosses|levels|quizzes|worlds)\//.test(f)).forEach(run);
  const G = c.G, flat = (o, at, out, seen) => { // cada valor suelto, con su ruta; las funciones, por identidad
    if (o && typeof o === 'object') { if (seen.has(o)) return out; seen.add(o); for (const k of Object.keys(o)) flat(o[k], `${at}.${k}`, out, seen); seen.delete(o); } else out.set(at, o); return out; };
  const parts = ['draw', 'trazo', 'themes', 'skins', 'bosses', 'levels', 'quizzes', 'worlds'].filter(k => G[k]), take = () => { const m = new Map(); for (const k of parts) flat(G[k], k, m, new Set()); return m; };
  const before = take(); Object.values(G.previews).flat().filter(f => f.endsWith('.js')).forEach(run); const after = take();
  assert.ok(before.size > 500); assert.deepEqual([...before].filter(([k, v]) => !Object.is(after.get(k), v)).map(([k]) => k), []);
});
