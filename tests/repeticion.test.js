// La repetición del servidor debe dar exactamente la misma marca que la partida.
const test = require('node:test'), assert = require('node:assert');
const G = require('./load.js'), { solve } = require('./solver.js'), DT = 1 / 120;

// Juega de principio a fin con las entradas del buscador, abriendo y contestando las preguntas como la página.
function play(worldId, { wrong = 0, linger = 0 } = {}) {
  const w = G.worlds[worldId], r = solve(G, w.levelId); assert.ok(r.won);
  const L = G.buildLevel(G.levels[w.levelId]), s = G.createState(L), rec = G.createRecorder(worldId), deck = G.createDeck(G.quizzes[w.quizId]); let n = 0;
  if (s.boss) s.boss.hp = 0;
  const step = input => { rec.step(input); G.step(L, s, input, DT, G.TUNING); if (s.asking >= 0) { for (let i = 0; i < 20; i++) { const d = { x: 0, jump: false, jumpPressed: false, drift: true }; rec.step(d); G.step(L, s, d, DT, G.TUNING); } const q = deck.next(), o = q.options.find(o => o.ok === (n >= wrong)) ; n++; rec.answer(q.id, o.text); G.answer(L, s, o.ok); } };
  return { L, s, rec, step, r };
}
test('seno y coseno propios coinciden con los de siempre', () => { for (let x = -4000; x < 4000; x += .37) { assert.ok(Math.abs(G.sin(x) - Math.sin(x)) < 1e-13); assert.ok(Math.abs(G.cos(x) - Math.cos(x)) < 1e-13); } });
test('la repetición da la misma marca y rechaza lo manipulado', () => {
  const { L, s, rec, step, r } = play('prueba', { wrong: 99 }); let held = false;
  for (const a of r.path) for (let i = 0; i < r.hold; i++) { step({ ...a, jumpPressed: i === 0 && a.jump && !held }); held = a.jump; }
  for (let i = 0; !s.won && i < 1200; i++) step({ x: 1, run: true, jump: false });
  const data = JSON.parse(JSON.stringify(rec.data())), out = G.replay(data);
  assert.ok(s.won, 'la partida llega a la meta'); assert.deepEqual(out, { ok: true, entry: G.entry(L, s) });
  assert.equal(G.replay({ ...data, runs: data.runs.slice(0, 30), answers: [] }).why, 'meta');
  assert.equal(G.replay({ ...data, world: '__proto__' }).why, 'mundo');
  assert.equal(G.replay({ ...data, answers: [[5, 'x', 'y']] }).why, 'respuestas');
  assert.equal(G.replay({ ...data, runs: [16, 0, 100] }).why, 'ritmo');
  assert.equal(G.replay({ ...data, runs: [0, 0, 1e9] }).why, 'larga');
  assert.equal(G.replay({ ...data, runs: [0, .5, 1] }).why, 'formato');
});
test('un enemigo puntúa una sola vez', () => { const L = G.buildLevel(G.levels.goya), s = G.createState(L); G.countStomp(s, 0); G.countStomp(s, 0); G.countStomp(s, 1); assert.equal(s.stomps, 2); });
test('al caer vuelven, y se descuentan, solo los enemigos desde el último control; los anteriores siguen eliminados', () => {
  for (const w of Object.values(G.worlds)) {
    const L = G.buildLevel(G.levels[w.levelId]), step = s => G.step(L, s, { x: 0, jump: false, jumpPressed: false }, 1 / 120, G.TUNING), fall = s => { s.player.y = L.height + 50; s.player.grounded = false; step(s); };
    for (let c = -1; c < L.checkpoints.length; c++) {
      const s = G.createState(L), from = c < 0 ? -Infinity : L.checkpoints[c].x, before = L.enemies.filter(e => e.x < from).length; s.checkpoint = c;
      L.enemies.forEach((e, i) => { s.enemies[i].alive = false; G.countStomp(s, i); });
      for (let n = 1; n <= 2; n++) { fall(s); assert.equal(s.deaths, n); assert.equal(s.stomps, before); L.enemies.forEach((e, i) => { assert.equal(s.enemies[i].alive, e.x >= from); assert.equal(s.downed[i], e.x < from); }); }
      const k = L.enemies.findIndex(e => e.x >= from); if (k >= 0) { G.countStomp(s, k); assert.equal(s.stomps, before + 1); } // eliminado otra vez, vuelve a contar una sola vez
    }
  }
});
