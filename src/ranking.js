// Ranking. El juego solo usa save() y rows(); dónde se guarda se decide aquí.
//  - compartido: base de datos de la página publicada en claude.ai (un documento por persona)
//  - local: este navegador, cuando no hay base de datos
// Para la web de la empresa bastaría con añadir otro almacén con read() y write().
(function (G) {
  const KEY = 'plataformas-ranking', num = v => Number.isFinite(v) ? v : 0;
  // Ficha de una persona: { name, worlds: { [mundo]: { score, time, right, asked, deaths, at, v } } }. v: versión de la puntuación;
  // las marcas antiguas se pasan a la actual al leerlas, sin tocar lo guardado, para poder compararlas.
  // Son de antes del enemigo final: cuentan con el tiempo de referencia del nivel sin la pelea.
  const pars = {}, base = L => L.par || G.buildLevel(L).par, par = id => pars[id] ??= G.worlds[id] ? base(G.levels[G.worlds[id].levelId]) : 0;
  const clean = d => ({ name: String(d?.name || 'Sin nombre').slice(0, 16), worlds: Object.fromEntries(Object.entries(d?.worlds || {}).map(([k, w]) => [k, G.upgradeScore({ score: num(w?.score), time: num(w?.time), right: num(w?.right), asked: num(w?.asked), deaths: num(w?.deaths), at: num(w?.at), v: num(w?.v), full: w?.full ? 1 : 0 }, par(k))])) });

  const local = {
    shared: false,
    async read() { try { return (JSON.parse(localStorage.getItem(KEY)) || []).map(clean).map(d => ({ id: 'n:' + d.name.toLowerCase(), ...d })); } catch { return []; } },
    async mine(name) { return (await this.read()).find(d => d.id === 'n:' + name.toLowerCase()); },
    async write(card) { const all = (await this.read()).filter(d => d.id !== 'n:' + card.name.toLowerCase()); all.push(card); localStorage.setItem(KEY, JSON.stringify(all)); }
  };
  const limit = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tiempo agotado')), ms))]);
  let store = null;
  async function open() {
    if (store) return store;
    try {
      const [db, user] = await limit(Promise.all([globalThis.claude.use('db'), globalThis.claude.use('user')]), 10000), id = await limit(user.id(), 10000);
      if (!db || !id) throw new Error('sin base de datos');
      store = {
        shared: true, me: id,
        async read() { return (await limit(db.collection('scores').get(), 10000)).docs.map(d => ({ id: d.id, ...clean(d.data()) })); },
        async mine() { const d = await limit(db.doc('scores/' + id).get(), 10000); return d.exists ? clean(d.data()) : null; },
        async write(card) { await limit(db.doc('scores/' + id).set(card), 10000); }
      };
    } catch { store = local; }
    return store;
  }

  G.ranking = {
    // Guarda solo si mejora la marca anterior en ese mundo. Devuelve { shared, best }.
    async save(name, worldId, entry) {
      const put = async st => {
        const old = await st.mine(name), prev = old?.worlds[worldId], best = !prev || entry.score > prev.score;
        await st.write({ name, worlds: { ...old?.worlds, [worldId]: { ...(best ? { ...entry, at: Date.now(), v: G.SCORE_V } : prev), full: !!(entry.full || prev?.full) } } });
        return { shared: st.shared, best };
      };
      const st = await open();
      try { return await put(st); } catch (e) { if (st === local) throw e; store = local; return put(local); }
    },
    // worldId = null suma la mejor marca de cada mundo.
    async rows(worldId) {
      let st = await open(), all; try { all = await st.read(); } catch { st = store = local; all = await st.read(); }
      const rows = all.map(d => {
        const ws = worldId ? [d.worlds[worldId]].filter(Boolean) : Object.entries(d.worlds).filter(([k]) => G.worlds[k]).map(([, w]) => w), sum = k => ws.reduce((a, w) => a + w[k], 0);
        return ws.length && { id: d.id, name: d.name, score: sum('score'), time: sum('time'), right: sum('right'), asked: sum('asked'), full: sum('full') };
      }).filter(Boolean).sort((a, b) => b.score - a.score || a.time - b.time);
      return { shared: st.shared, me: st.me, rows };
    }
  };
})(globalThis.G ??= {});
