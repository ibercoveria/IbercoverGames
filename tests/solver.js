// Buscador automático: explora entradas sobre la simulación real hasta llegar a la meta.
exports.solve = function (G, levelId, tune = G.TUNING) {
  const DT = 1 / 120, HOLD = 10, T = G.TILE, L = G.buildLevel(G.levels[levelId]);
  const acts = [{ x: 1, run: true, jump: true }, { x: 1, run: true, jump: false }, { x: 1, jump: true }, { x: 1, jump: false }, { x: 0, jump: false }, { x: 0, jump: true }, { x: -1, jump: true }, { x: -1, jump: false }];
  const start = G.createState(L); start.boss = null; // la pelea se prueba aparte
  const seen = new Set();
  const key = s => [s.player.x / 24 | 0, s.player.y / 24 | 0, s.player.vx / 200 | 0, s.player.vy / 250 | 0, s.player.grounded, s.player.big, s.player.run, s.clock * 2 | 0].join();
  const buckets = new Map(); let reached = 0;
  const score = n => Math.round((n.s.player.x - n.s.clock * 350) / 32);
  const push = n => { const k = score(n); (buckets.get(k) || buckets.set(k, []).get(k)).push(n); };
  push({ s: start, prev: null, a: -1, held: false });
  for (let it = 0; it < 150000 && buckets.size; it++) {
    const k = Math.max(...buckets.keys()), list = buckets.get(k), n = list.pop();
    if (!list.length) buckets.delete(k);
    for (let a = 0; a < acts.length; a++) {
      const s = structuredClone(n.s);
      for (let i = 0; i < HOLD && !s.deaths && !s.won; i++)
      { G.step(L, s, { ...acts[a], jumpPressed: i === 0 && acts[a].jump && !n.held }, DT, tune); G.answer(L, s, true); }
      s.events = [];
      if (s.deaths) continue;
      const m = { s, prev: n, a, held: acts[a].jump };
      reached = Math.max(reached, s.player.x / T | 0);
      if (s.won) { const path = []; for (let q = m; q.prev; q = q.prev) path.unshift(acts[q.a]); return { won: true, time: s.time, path, hold: HOLD }; }
      const id = key(s); if (seen.has(id)) continue; seen.add(id); push(m);
    }
  }
  return { won: false, reached };
};
