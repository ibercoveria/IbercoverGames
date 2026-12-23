// Comprueba el servidor publicado como lo usa un jugador: nick, partida, ranking y candados. Al acabar borra el jugador de prueba.
// Uso: node herramientas/comprobar.js [dirección]
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert'), { performance } = require('node:perf_hooks');
const root = path.join(__dirname, '..'), G = require('../tests/load.js'), { solve } = require('../tests/solver.js'), DT = 1 / 120;
const url = process.argv[2] || /G\.SERVER = '([^']+)'/.exec(fs.readFileSync(path.join(root, 'src/online/servidor.js'), 'utf8'))[1];
const reglas = JSON.parse(fs.readFileSync(path.join(root, 'supabase/functions/juego/reglas/versiones.json'), 'utf8'))[0]; let llave = '';
const pide = async (accion, body = {}) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...(llave && { 'x-llave': llave }) }, body: JSON.stringify({ accion, ...body }) }); return { estado: r.status, ...await r.json() }; };

const r = solve(G, 'nivel-1'), L = G.buildLevel(G.levels['nivel-1']), s = G.createState(L), rec = G.createRecorder('prueba'), deck = G.createDeck(G.quizzes.ejemplo); let held = false;
for (const a of r.path) for (let i = 0; i < r.hold; i++) {
  const input = { ...a, jumpPressed: i === 0 && a.jump && !held }; held = a.jump; rec.step(input); G.step(L, s, input, DT, G.TUNING);
  if (s.asking >= 0) { const q = deck.next(), o = q.options.find(o => o.ok); rec.answer(q.id, o.text); G.answer(L, s, true); }
}
(async () => {
  const alta = await pide('alta', { nick: 'Robot ' + Math.random().toString(36).slice(2, 8) }); assert.equal(alta.estado, 200, JSON.stringify(alta)); llave = alta.llave;
  try {
    const partida = rec.data(); assert.equal((await pide('partida', { reglas, partida: { ...partida, world: 'goya' } })).error, 'cerrado');
    assert.equal((await pide('partida', { reglas, partida: { ...partida, runs: [1, 64, 3000], answers: [] } })).error, 'partida');
    const t = performance.now(), ok = await pide('partida', { reglas, partida }); assert.deepEqual(ok.marca, G.entry(L, s), JSON.stringify(ok)); assert.ok(ok.yo.superados.includes('prueba'));
    console.log(`Marca comprobada en ${Math.round(performance.now() - t)} ms`);
    assert.equal((await pide('jugadores', { busca: '' })).error, 'permiso'); assert.equal((await pide('invitar')).error, 'permiso'); assert.equal((await pide('ajustar', { degradado: 0 })).error, 'permiso'); assert.equal(typeof (await pide('ajustes')).degradado, 'number'); assert.equal((await pide('admin', { codigo: 'AAAAA-AAAAA' })).error, 'codigo');
    assert.ok((await pide('ranking', { mundo: 'prueba' })).filas.some(f => f.yo));
  } finally { assert.equal((await pide('borrar')).ok, true); }
  console.log('Servidor correcto');
})();
