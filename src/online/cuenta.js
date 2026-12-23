// Cuenta del jugador: nick, mundos abiertos, marcas pendientes de enviar y ranking global. Sin pantallas: están en pantallas.js.
(function (G) {
  if (!G.SERVER) return;
  const KEY = 'ibercover-cuenta', ROUTE = G.config.route, MAX_WAIT = 8;
  const TEXT = {
    red: 'Sin conexión. Tu marca se enviará sola cuando vuelva.', servidor: 'El ranking no responde ahora. Tu marca se enviará sola más tarde.', espera: 'Demasiados intentos seguidos. Prueba dentro de un rato.', sesion: 'Elige un nick en el menú para guardar tus marcas.',
    nick: 'Usa de 3 a 16 letras, números o espacios.', 'nick-no': 'Ese nick no se puede usar. Prueba con otro.', 'nick-usado': 'Ese nick ya está cogido. Prueba con otro.', codigo: 'Ese código no vale, ya se ha usado o ha caducado.', 'ya-admin': 'Ya eres administrador. El código sigue sin usar.', permiso: 'No tienes permiso para hacer eso.', version: 'Hay una versión nueva del juego. Ciérralo y vuelve a abrirlo.'
  };
  let c = {}; try { c = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* sin almacenamiento */ }
  c = { llave: c.llave || '', nick: c.nick || '', rol: c.rol || 'jugador', superados: Array.isArray(c.superados) ? c.superados : [], cola: Array.isArray(c.cola) ? c.cola : [], degradado: c.degradado ?? (c.niebla === false ? 0 : 100) }; // degradado: última intensidad conocida del degradado del fondo, de 0 a 200, igual para todos
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* sin almacenamiento */ } };
  const listeners = [], changed = () => { save(); listeners.forEach(f => f()); };

  async function call(accion, body = {}) {
    let r, out; const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
    try { r = await fetch(G.SERVER, { method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', ...(c.llave && { 'x-llave': c.llave }) }, body: JSON.stringify({ accion, ...body }) }); out = await r.json(); }
    catch { throw Object.assign(new Error('red'), { code: 'red', text: 'Sin conexión. Inténtalo de nuevo.' }); } finally { clearTimeout(timer); }
    if (!r.ok) { const code = out?.error || 'servidor'; throw Object.assign(new Error(code), { code, text: code === 'servidor' ? 'El servidor no responde. Inténtalo de nuevo.' : TEXT[code] || 'No se ha podido. Inténtalo de nuevo.' }); }
    return out;
  }
  // Los mundos superados sin conexión siguen abiertos mientras su marca espera a enviarse.
  const accept = yo => { c.nick = yo.nick; c.rol = yo.rol; c.superados = [...new Set([...yo.superados, ...c.cola.map(q => q.partida.world)])]; changed(); };
  const forget = () => { c.llave = ''; c.rol = 'jugador'; changed(); };

  const shared = r => { if (Number.isInteger(r.degradado) && r.degradado !== c.degradado) { c.degradado = r.degradado; save(); hazy(); } }; let hazy = () => {};

  let sending = null;
  // Envía las marcas pendientes, en orden. Devuelve el resultado de cada una por su id y, si se corta, el motivo en stop.
  function flush() {
    return sending ||= (async () => {
      const done = {};
      while (c.llave && c.cola.length) {
        const q = c.cola[0];
        try { const r = await call('partida', { reglas: q.reglas, partida: q.partida }); c.cola.shift(); accept(r.yo); done[q.id] = { ok: true, ...r }; }
        catch (e) {
          if (e.code === 'sesion') forget();
          if (['red', 'servidor', 'espera', 'sesion'].includes(e.code)) { done.stop = e.code; break; } // se reintenta más adelante
          c.cola.shift(); save(); done[q.id] = { ok: false, text: e.code === 'version' ? TEXT.version : 'No se ha podido comprobar esta partida, así que no entra en el ranking.' };
        }
      }
      return done;
    })().finally(() => { sending = null; });
  }

  G.online = {
    get nick() { return c.nick; }, get ready() { return !!c.llave; }, get admin() { return !!c.llave && c.rol !== 'jugador'; }, get owner() { return !!c.llave && c.rol === 'dueno'; },
    before: id => ROUTE[ROUTE.indexOf(id) - 1],
    // Abierto: el primero, el que sigue a uno superado, los ya superados y, para un administrador, todos.
    open(id) { const i = ROUTE.indexOf(id); return this.admin || i === 0 || i > 0 && (c.superados.includes(ROUTE[i - 1]) || c.superados.includes(id)); },
    onChange: f => listeners.push(f),
    async register(nick, codigo) { const r = await call('alta', { nick, codigo }); c.llave = r.llave; accept(r.yo); flush(); },
    async enter(codigo) { const r = await call('entrar', { codigo }); c.llave = r.llave; c.cola = []; accept(r.yo); },
    async submit(partida) {
      const id = `${Date.now()}-${Math.random()}`; c.cola.push({ id, reglas: G.RULES, partida }); while (c.cola.length > MAX_WAIT) c.cola.shift();
      if (!c.superados.includes(partida.world)) c.superados.push(partida.world); changed();
      if (!c.llave) return { ok: false, text: TEXT.sesion };
      let done = await flush(); if (!done[id] && !done.stop) done = await flush(); // por si ya había un envío en marcha
      return done[id] || { ok: false, text: TEXT[done.stop] || TEXT.red };
    },
    get mist() { return c.degradado; }, onMist(f) { hazy = f; }, async setMist(degradado) { shared(await call('ajustar', { degradado })); }, // para todo el mundo; solo el dueño
    async sync() { call('ajustes').then(shared, () => { /* sin conexión: vale el último conocido */ }); if (!c.llave) return; try { accept((await call('yo')).yo); await flush(); } catch (e) { if (e.code === 'sesion') forget(); } },
    async code(para) { return (await call('codigo', { para })).codigo; },
    async invite() { return (await call('invitar')).codigo; }, // código de administrador para otra persona
    async promote(codigo) { accept((await call('admin', { codigo })).yo); },
    async remove() { await call('borrar'); c = { ...c, llave: '', nick: '', rol: 'jugador', superados: [], cola: [] }; changed(); },
    players: busca => call('jugadores', { busca }), change: (jugador, what) => call('cambiar', { jugador, ...what })
  };
  G.ranking = {
    async rows(mundo) {
      try {
        const r = await call('ranking', { mundo }), rows = r.filas.map(f => ({ id: f.yo ? 'yo' : 'p' + f.puesto, place: f.puesto - 1, name: f.nick, score: f.puntos, time: Number(f.tiempo), right: f.aciertos, asked: f.preguntas, full: f.completos || 0 }));
        return { shared: true, me: 'yo', rows, note: r.total ? `${r.total} ${r.total === 1 ? 'jugador' : 'jugadores'} en el ranking.` : '' };
      } catch (e) { return { shared: true, failed: true, me: 'yo', rows: [], note: e.text }; }
    }
  };
  addEventListener('online', () => G.online.sync()); document.addEventListener('visibilitychange', () => { if (!document.hidden) G.online.sync(); });
})(globalThis.G ??= {});
