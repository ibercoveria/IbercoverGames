// Une las piezas: bucle a paso fijo, menús, preguntas, resultado y ajustes.
(function (G) {
  const $ = id => document.getElementById(id), DT = 1 / 120, KEY = 'plataformas-ajustes-2';
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* sin almacenamiento */ }
  const cfg = { world: G.worlds[saved.world] ? saved.world : G.config.worldId, name: String(saved.name || ''), seen: Array.isArray(saved.seen) ? saved.seen : [], points: saved.points === true, keys: saved.keys === true }; // points: ya no hace falta enseñar la ventana de puntos al empezar
  const tune = G.TUNING;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* sin almacenamiento */ } };

  const pads = [...document.querySelectorAll('[data-touch]')], fingers = new Map();
  const press = () => pads.forEach(b => { const on = [...fingers.values()].some(f => f.includes(b.dataset.touch)); b.classList.toggle('on', on); G.input.touch(b.dataset.touch, on); });
  let order = []; // los mundos que ve quien juega, en el orden del menú; lo llena catalog()
  let rec = null, reply = null; // partida grabada, para validar la marca en el servidor
  let world, level, state, view, deck, look = { theme: null, skin: null }, mode, acc = 0, last = 0, pending = false, wonAt = 0, slow = null, warp = 1;
  const setMode = m => { if (m !== 'play') { fingers.clear(); press(); } mode = document.body.dataset.mode = m; $('gear').setAttribute('aria-expanded', m === 'pause'); G.input.active = m === 'play'; G.input.clear(); if (native) guard(); };

  const trial = id => !!G.previews[id], open = id => !G.online || (trial(id) ? G.online.owner : G.online.open(id)), lab = () => !G.online || G.online.owner; // escenario, protagonista y colisiones: en la versión pública, solo el dueño (Carlos, 2026-12-24)
  // Degradado del fondo: solo lo cambia el dueño, y vale para todo el mundo (los controles están en online/pantallas.js). Los demás ni ven la opción.
  const haze = (v = G.online?.mist ?? 100) => { view.mist = v / 100; $('mist').hidden = !G.online?.owner; $('mist').textContent = `Degradado: ${v} %`; };
  function load(id) {
    if (world?.id !== id || !lab()) { look = { theme: null, skin: null }; $('boxes').setAttribute('aria-pressed', false); } // lo que elige el dueño vale para ese mundo, hasta que cambia a otro
    world = G.worlds[id]; cfg.world = id; level = G.buildLevel(G.levels[world.levelId]); state = G.createState(level);
    $('play').disabled = !open(id); $('quiz').dataset.look = world.quizLook || 'simbolo';
    view = G.createRenderer($('game'), level, { themeId: world.themeId, skinId: look.skin || world.skinId, force: look.theme }); view.debug = $('boxes').getAttribute('aria-pressed') === 'true'; haze();
    $('intro').textContent = open(id) ? (trial(id) ? 'En pruebas: solo lo ves tú. ' : '') + (world.intro || '') : `Supera «${G.worlds[G.online.before(id)].name}» para abrir este mundo.`; G.menu.select(id); pressed('theme', look.theme); pressed('skin', look.skin || world.skinId); icons(); $('gems').setAttribute('aria-label', world.gems || 'Gemas'); save();
  }

  // --- Selectores
  const pressed = (kind, id) => document.querySelectorAll(`[data-kind=${kind}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === String(id)));
  let themeIds = [], skinIds = [];
  const scenesOf = () => order.map(id => [G.worlds[id].name, [...new Set([...(G.worlds[id].sandbox?.themes || []), ...G.buildLevel(G.levels[G.worlds[id].levelId]).zones.map(z => z.themeId || G.worlds[id].themeId)])]]); // los escenarios de cada mundo, en su orden; sandbox añade los que ningún nivel usa
  const setTheme = id => { look.theme = id; view.force(id); icons(); pressed('theme', id); };
  const setSkin = id => { look.skin = id; view.setSkin(id); pressed('skin', id); };
  const picker = (box, kind, ids, name, dot, act) => $(box).append(...ids.map(id => {
    const b = el('button', { type: 'button', onclick: () => act(id) }), d = dot(id); b.dataset.kind = kind; b.dataset.id = id;
    if (d) { const i = el('i'); i.style.background = d; b.append(i); } b.append(name(id)); return b;
  }));
  const swatch = id => { const P = G.themes[id]?.palette; return P && `linear-gradient(${P.sky[1]} 55%, ${P.cap} 55% 72%, ${P.ground} 72%)`; };
  const scenery = ids => picker('themes', 'theme', ids, id => id ? G.themes[id].name : 'El del mundo', swatch, setTheme);
  // Prepara el menú y los selectores. Se repite si cambia lo que puede ver quien juega: el dueño ve además los mundos en pruebas (adelantos.js).
  function catalog() {
    const ids = [...(G.config.route || []), ...Object.keys(G.worlds)].filter((id, i, a) => G.worlds[id] && a.indexOf(id) === i && (!trial(id) || lab()));
    if (ids.join() === order.join()) return;
    order = ids; G.menu.projects($('worlds'), order.map(id => G.worlds[id]), id => load(id));
    const scenes = scenesOf(); themeIds = [null, ...scenes.flatMap(([, ids]) => ids)]; skinIds = Object.keys(G.skins);
    $('themes').replaceChildren(); scenery([null]); for (const [name, ids] of scenes) { $('themes').append(el('h3', { textContent: name })); scenery(ids); }
    $('skins').replaceChildren(); picker('skins', 'skin', skinIds, id => G.skins[id].name, id => G.skins[id].accent, setSkin);
  }
  catalog();

  // --- Partida
  function start() {
    if (!open(world.id)) return; rec = G.online ? G.createRecorder(world.id) : null;
    G.audio.unlock(); G.audio.quiet(); G.soundtrack.start(world.sound); state = G.createState(level); deck = G.createDeck(G.quizzes[world.quizId], new Set(cfg.seen)); view.resetCamera(); view.open(); acc = 0; pending = false; wonAt = 0; slow = null; warp = 1; answer = null; shock = view.shock = null; view.dim = 0;
    setMode('play'); document.activeElement?.blur();
  }
  const menu = () => { rec = null; settled = {}; G.audio.quiet(); state = G.createState(level); view.resetCamera(); acc = 0; setMode('menu'); $('play').focus({ preventScroll: true }); };

  // --- Preguntas. Al recoger lo que suelta la caja, el tiempo se frena, el objeto vuela al centro y el cuadro se abre desde él.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SLOW = .5, FLY = calm ? 0 : 420, OPEN = calm ? {} : { lienzo: 860, otro: 480 }, /* lo que tarda en abrirse cada cuadro, como en preguntas.css */ CLOSE = calm ? 0 : 380;
  const later = (ms, fn) => { const s = state; setTimeout(() => { if (s === state && mode === 'quiz') fn(); }, ms); }; // no actúa si entretanto se reinició
  // La pregunta y las respuestas se ven en cuanto se abre el cuadro y ya se puede contestar; el tiempo empieza a correr un poco después, cuando ha dado lugar a leerla. Si fallas, se ve cuál era la buena.
  let left = 0, answer = null, ticking = false; // left: segundos que quedan; answer: función mientras se puede responder; ticking: ya corre el tiempo
  function ask(e) {
    const q = deck.next(), at = view.toScreen(e.x, e.y), box = $('quiz');
    slow = SLOW; view.dim = 1; box.dataset.step = 'fly'; box.dataset.result = ''; setMode('quiz');
    const P = view.theme.palette; box.style.setProperty('--cap', P.cap); box.style.setProperty('--cap2', P.capShade);
    $('q').textContent = q.q; $('verdict').textContent = ''; ticking = false; left = G.config.answerTime; $('time-left').style.transform = '';
    const pick = (o, b) => {
      if (!answer) return; answer = null;
      box.dataset.result = o?.ok ? 'ok' : o ? 'no' : 'late'; if (b) b.dataset.mark = o.ok ? 'ok' : 'no';
      if (!o?.ok) later(350, () => { $('options').children[q.options.findIndex(k => k.ok)].dataset.mark = 'ok'; }); // la tuya en rojo y, enseguida, la buena en verde
      [...$('options').children].forEach(k => { k.disabled = true; }); $('verdict').textContent = o ? (o.ok ? 'Correcto' : 'Incorrecto') : '¡Se acabó el tiempo!';
      reply = [q.id, o ? o.text : null];
      if (!cfg.seen.includes(q.id)) { cfg.seen.push(q.id); save(); }
      G.audio.play(view.theme.sounds[o?.ok ? 'right' : 'wrong']); later(o?.ok ? 650 : 2200, () => finishQuiz(!!o?.ok));
    };
    $('options').replaceChildren(...q.options.map((o, i) => { const b = el('button', { type: 'button' }, el('kbd', { textContent: i + 1 }), el('span', { textContent: o.text })); b.style.setProperty('--i', i); b.onclick = () => pick(o, b); return b; }));
    const r = box.getBoundingClientRect(); // el símbolo sale de donde estaba en el mundo
    box.animate([{ transform: `translate(calc(-50% + ${at.x - r.left - r.width / 2}px), calc(-50% + ${at.y - r.top - r.height / 2}px)) scale(.3)` }, { transform: 'translate(-50%, -50%) scale(1)' }], { duration: FLY, easing: 'cubic-bezier(.3,0,.2,1)' });
    const wide = OPEN[world.quizLook] ?? OPEN.otro ?? 0, read = Math.max(700, q.q.length * 28); // un margen para leer la pregunta, según lo larga que sea
    later(FLY, () => { box.dataset.step = 'open'; box.focus({ preventScroll: true }); G.audio.play(view.theme.sounds.unfold); });
    later(FLY + wide * .65, () => { box.dataset.step = 'answer'; });
    later(FLY + wide + 150, () => { answer = pick; });
    later(FLY + wide + 150 + read, () => { ticking = true; });
  }
  function countdown(dt) {
    if (!answer || !ticking) return; const before = Math.ceil(left); left -= dt; $('time-left').style.transform = `scaleX(${Math.max(0, left / G.config.answerTime)})`;
    if (left <= 0) answer(null); else if (left < 3 && Math.ceil(left) < before) G.audio.play(view.theme.sounds.tick);
  }
  // El cuadro se recoge; si has acertado, la energía va del centro al personaje y entonces crece.
  function finishQuiz(ok) {
    const box = $('quiz'), r = box.getBoundingClientRect(); box.dataset.step = 'close';
    later(CLOSE, () => {
      box.dataset.step = 'gone'; view.dim = 0;
      later(ok && !calm ? view.beam(r.left + r.width / 2, r.top + r.height / 2) : 0, () => { setMode('play'); warp = calm ? 1 : .15; rec?.answer(...reply); G.answer(level, state, ok); document.activeElement?.blur(); });
    });
  }
  $('quiz').addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const list = [...$('options').children], n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code), i = list.indexOf(document.activeElement);
    if (n) list[n[1] - 1]?.click();
    else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); if (!list[0].disabled) list[(i + (e.code === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + list.length) % list.length].focus(); }
    else if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();
  });

  // --- Resultado y ranking
  let result = null;
  function finish() {
    const s = G.score(level, state, world.gems); result = G.entry(level, state);
    $('total').textContent = s.total.toLocaleString('es-ES'); $('won').classList.toggle('full', s.full); $('perfect').hidden = !s.full;
    $('parts').replaceChildren(...s.parts.map(([name, v, pts, all]) => el('tr', { className: all ? 'all' : '' }, el('th', { scope: 'row', textContent: name }), el('td', { textContent: v }), el('td', { textContent: (pts > 0 ? '+' : '') + pts.toLocaleString('es-ES') }))));
    $('name').value = cfg.name; $('saved').textContent = ''; $('send').disabled = false;
    setMode('won'); if (G.online) return deliver(); $('name').focus({ preventScroll: true });
  }
  // Con ranking global la marca se guarda sola con el nick. Sin conexión queda pendiente y se envía más tarde.
  async function deliver() {
    if (trial(world.id)) { result = null; $('form').hidden = $('opened').hidden = true; $('saved').textContent = 'Mundo en pruebas: esta marca no se guarda ni entra en el ranking.'; return $('again').focus({ preventScroll: true }); }
    const id = world.id, tape = rec, data = rec.data(), next = order[order.indexOf(id) + 1], fresh = next && !open(next), mine = result; result = null; $('form').hidden = true; $('saved').textContent = 'Guardando tu marca…';
    const sent = G.online.submit(data); // el mundo siguiente se abre al momento, también sin conexión
    $('opened').hidden = !(fresh && open(next)); $('opened').replaceChildren(el('b', { textContent: '¡Nuevo mundo!' }), ` Ya puedes jugar a ${next ? G.worlds[next].name : ''}. `, el('button', { type: 'button', textContent: 'Ver el nuevo mundo', onclick: () => { load(next); menu(); } }));
    $('again').focus({ preventScroll: true }); const r = await sent; if (mode !== 'won' || rec !== tape) return; // ya está en otra partida
    $('saved').textContent = r.ok ? (r.mejor ? `¡Marca guardada, ${G.online.nick}! Vas en el puesto ${r.puesto}.` : `Tu mejor marca sigue siendo ${r.anterior.toLocaleString('es-ES')}. Vas en el puesto ${r.puesto}.`) : r.text;
    if (r.ok && r.marca.score !== mine.score) $('total').textContent = r.marca.score.toLocaleString('es-ES');
  }
  $('form').onsubmit = async e => {
    e.preventDefault(); const name = $('name').value.trim(); if (!name || !result) return $('name').focus();
    cfg.name = name; save(); $('send').disabled = true; $('saved').textContent = 'Guardando…';
    try { const r = await G.ranking.save(name, world.id, result); result = null; await board(world.id, r.best ? '¡Marca guardada!' : 'Tu mejor marca sigue siendo la anterior.'); }
    catch { $('saved').textContent = 'No se ha podido guardar. Inténtalo de nuevo.'; $('send').disabled = false; }
  };
  // Medalla de camino perfecto junto al nick; en el total, con cuántos mundos la tiene.
  const star = n => { const i = el('i', { className: 'star', title: n > 1 ? `Camino perfecto en ${n} mundos` : 'Camino perfecto' }); i.setAttribute('role', 'img'); i.setAttribute('aria-label', i.title); i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-star"/></svg>'; if (n > 1) i.append(String(n)); return i; };
  let ticket = 0;
  async function board(id, note = '') {
    if (trial(id)) id = null; const mine = ++ticket; setMode('board'); $('note').textContent = note; $('rows').replaceChildren(); $('where').textContent = 'Cargando…';
    $('tabs').replaceChildren(...[...order.filter(k => !trial(k)), null].map(k => { const b = el('button', { type: 'button', textContent: k ? G.worlds[k].short || G.worlds[k].name : 'Total', onclick: () => board(k, note) }); b.setAttribute('aria-pressed', k === id); return b; }));
    const r = await G.ranking.rows(id); if (mine !== ticket) return;
    const me = r.me || 'n:' + cfg.name.toLowerCase(), pos = r.rows.findIndex(x => x.id === me), top = r.rows.slice(0, 10).map((x, i) => [x, x.place ?? i]); if (pos >= 10) top.push([r.rows[pos], r.rows[pos].place ?? pos]);
    $('rows').replaceChildren(...top.map(([x, i]) => { const tr = el('tr', {}, el('td', { textContent: i + 1 }), el('th', { scope: 'row' }, x.name, ...(x.full ? [star(id ? 1 : x.full)] : [])), el('td', { textContent: `${x.right}/${x.asked}` }), el('td', { textContent: G.clock(x.time) }), el('td', { textContent: x.score.toLocaleString('es-ES') })); if (x === r.rows[pos]) tr.className = 'me'; return tr; }));
    $('where').textContent = (r.rows.length || r.failed ? '' : 'Todavía no hay marcas. ') + (r.shared ? r.note ?? 'Ranking compartido.' : 'Estas marcas solo se guardan en este navegador.');
  }

  // --- Botones y teclas
  const next = (list, id) => list[(list.indexOf(id) + 1) % list.length];
  const mute = () => { G.audio.mute(!G.audio.muted); $('mute').textContent = `Sonido: ${G.audio.muted ? 'no' : 'sí'}`; };
  const boxes = () => { view.debug = !view.debug; $('boxes').setAttribute('aria-pressed', view.debug); };
  // Atrás (el botón o el gesto del móvil) retrocede un paso, como en cualquier aplicación: partida, pausa, menú y, desde el menú, salir.
  // Las ventanas <dialog> ya se cierran solas. Sin CloseWatcher se usa el historial, que tiene que apuntarse durante un toque.
  function goBack() {
    if (document.body.classList.contains('fogging')) $('fogbar').querySelector('.big').click();
    else if (mode === 'play') pause(true);
    else if ((mode === 'points' || mode === 'controls') && from === 'pause') { setMode('pause'); $('resume').focus({ preventScroll: true }); }
    else if (mode !== 'quiz' && mode !== 'menu') menu(); // con una pregunta abierta no hace nada: el tiempo corre
  }
  let watcher = null, undoing = false; const native = 'CloseWatcher' in globalThis, marked = () => !!history.state?.dentro;
  function guard() {
    const inside = mode !== 'menu';
    if (native) { if (!inside) { watcher?.destroy(); watcher = null; } else if (!watcher) { watcher = new CloseWatcher(); watcher.onclose = () => { watcher = null; goBack(); guard(); }; } }
    else if (inside && !marked()) history.pushState({ dentro: true }, '');
    else if (!inside && marked() && !undoing) { undoing = true; history.back(); }
  }
  if (!native) { addEventListener('popstate', () => { if (undoing) undoing = false; else { goBack(); guard(); } }); addEventListener('click', () => { if (!undoing) guard(); }); }
  // Ventana de puntos: sale al empezar desde el menú hasta que se marca la casilla, y se puede consultar desde el menú y la rueda. El reloj no corre.
  let from = 'menu', opened = 0;
  const points = where => {
    from = document.body.dataset.from = where; const P = view.theme.palette, box = $('points'); box.dataset.look = where === 'menu' || !world.quizLook ? 'marca' : world.quizLook; // en el menú, la estética de la marca; dentro de un mundo, la suya
    box.style.setProperty('--cap', P.cap); box.style.setProperty('--cap2', P.capShade); G.showPoints($('values'), world, level, look.skin || world.skinId); $('go').textContent = where === 'start' ? 'Empezar' : where === 'pause' ? 'Seguir jugando' : 'Entendido';
    $('known').checked = cfg.points; opened = performance.now(); setMode('points'); box.firstElementChild.scrollTop = 0; $('go').focus({ preventScroll: true });
  };
  const leave = () => {
    if (mode !== 'points' || performance.now() - opened < 300) return; // la tecla que la abre no la cierra
    if (from === 'menu') return menu();
    if (from === 'start') view.open(); setMode('play'); document.activeElement?.blur();
  };
  $('known').onchange = e => { cfg.points = e.target.checked; save(); }; $('go').onclick = leave; $('worth').onclick = () => points('menu'); $('worth2').onclick = () => points('pause');
  // Ventana de teclas: sale al empezar desde el menú, solo donde se juega con teclado, y después queda en «Cómo se juega» y en la pausa.
  // La casilla viene marcada: con verla una vez basta, salvo que se quite.
  const desk = () => !matchMedia('(pointer:coarse)').matches;
  const controls = where => { from = where; $('controls-go').textContent = where === 'pause' ? 'Volver' : cfg.points ? 'Empezar' : 'Siguiente'; $('controls-known').checked = true; $('controls-known').parentNode.hidden = where === 'pause'; opened = performance.now(); setMode('controls'); $('controls-go').focus({ preventScroll: true }); };
  const learnt = () => {
    if (mode !== 'controls' || performance.now() - opened < 300) return;
    if (from === 'pause') { setMode('pause'); return $('resume').focus({ preventScroll: true }); }
    cfg.keys = $('controls-known').checked; save(); if (!cfg.points) return points('start');
    view.open(); setMode('play'); document.activeElement?.blur();
  };
  $('controls-go').onclick = learnt; $('controls-see').onclick = () => controls('pause');
  const begin = () => { start(); if (desk() && !cfg.keys) controls('start'); else if (!cfg.points) points('start'); };
  // La rueda detiene la partida y enseña las opciones; la música sigue.
  const pause = on => { if (mode !== (on ? 'play' : 'pause')) return; $('lab').hidden = !lab(); setMode(on ? 'pause' : 'play'); if (on) $('resume').focus({ preventScroll: true }); else document.activeElement?.blur(); };
  $('play').onclick = begin; $('again').onclick = $('restart').onclick = $('replay').onclick = start; $('exit').onclick = $('back').onclick = $('home').onclick = menu; $('ranks').onclick = () => board(world.id); $('how').onclick = () => { setMode('help'); $('ready').focus({ preventScroll: true }); }; $('ready').onclick = menu;
  $('skip').onclick = () => board(world.id);
  $('mute').onclick = mute; G.online?.onMist(() => haze()); $('boxes').onclick = boxes; $('gear').onclick = () => pause(mode === 'play'); $('resume').onclick = $('game').onclick = () => pause(false);
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (b && e.detail && mode === 'play') b.blur(); }); // el espacio vuelve a ser saltar
  document.addEventListener('keydown', e => { if (e.repeat && e.code === 'Space' && e.target.tagName === 'BUTTON') e.preventDefault(); }, true); // el espacio que se traía pulsado de saltar no aprieta el botón de la ventana que se abre
  $('name').addEventListener('keydown', e => { if (e.repeat && e.code === 'Space') e.preventDefault(); }); // si se llega a la meta saltando, no llena el nombre de espacios
  addEventListener('keydown', e => {
    if (e.code === 'Escape' && mode !== 'menu') e.preventDefault(); // la atiende este juego, no el «atrás» del navegador
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') return;
    if (e.code === 'Escape' && mode === 'points') return leave(); if (e.code === 'Escape' && mode === 'controls') return learnt();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play' || mode === 'pause') return pause(mode === 'play'); }
    if (e.code === 'Escape' && (mode === 'help' || mode === 'board')) return menu();
    if (mode === 'menu' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { const ids = order, n = ids.indexOf(world.id) + (e.code === 'ArrowRight' ? 1 : -1); return load(ids[(n + ids.length) % ids.length]); }
    if (mode === 'menu' && (e.code === 'Enter' || e.code === 'Space') && e.target.tagName !== 'BUTTON') { e.preventDefault(); return open(world.id) && begin(); }
    const going = mode === 'play' || mode === 'pause';
    if (going) ({ KeyR: start, KeyM: mute })[e.code]?.();
    if (going && lab()) ({ KeyT: () => setTheme(next(themeIds, look.theme)), KeyC: () => setSkin(next(skinIds, look.skin || world.skinId)), KeyH: boxes })[e.code]?.();
  });
  // Táctil: cada dedo mantiene uno o más botones. Deslizar de Correr a Saltar mantiene los dos, como con el pulgar en un mando clásico.
  pads.forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); fingers.set(e.pointerId, [b.dataset.touch]); press(); });
    b.addEventListener('pointermove', e => {
      const f = fingers.get(e.pointerId) || (e.buttons && mode === 'play' ? [] : null), n = f && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-touch]')?.dataset.touch;
      if (!n || n === f.at(-1)) return;
      fingers.set(e.pointerId, n === 'jump' && f.includes('run') ? ['run', 'jump'] : [n]); press();
    });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if (fingers.delete(e.pointerId)) press(); });
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  // Red de seguridad: si el sistema se queda con el gesto o la página pierde el foco, ningún botón sigue pulsado.
  const letGo = () => { fingers.clear(); press(); G.input.release(); };
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (!e.touches.length && fingers.size) letGo(); }, { capture: true, passive: true });
  addEventListener('blur', letGo); document.addEventListener('visibilitychange', letGo);

  // --- Bucle
  // El marcador lleva el mismo dibujo que se recoge, o se pisa, en el mundo, con el contorno oscuro de los demás iconos.
  function icons() {
    icon('gem', (c, Q) => { c.scale(1.28, 1.28); Q.entities.gem(c, Q.palette, 0, 0); });
    icon('foe', (c, Q) => { c.translate(0, 27); c.scale(1.02, 1.02); Q.entities.enemy(c, Q.palette, 0, false); });
  }
  function icon(id, draw) {
    const S = 96, k = $(id), Q = view.theme, pic = document.createElement('canvas'), c = pic.getContext('2d'), o = k.getContext('2d'); k.width = k.height = pic.width = pic.height = S;
    c.translate(S / 2, S / 2); G.draw.unlit(() => draw(c, Q));
    for (let a = 0; a < 24; a++) o.drawImage(pic, Math.cos(a * Math.PI / 12) * 8, Math.sin(a * Math.PI / 12) * 8);
    o.globalCompositeOperation = 'source-in'; o.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--noche') || '#0d0b1e'; o.fillRect(0, 0, S, S); o.globalCompositeOperation = 'source-over'; o.drawImage(pic, 0, 0);
  }
  const got = a => a.filter(Boolean).length, shownText = {}, text = (id, v) => { if (shownText[id] !== v) $(id).textContent = shownText[id] = v; };
  function hud() {
    text('coins', String(got(state.coins))); text('gems', `${got(state.gems)}/${level.gems.length}`); text('foes', `${state.stomps}/${level.enemies.length}`);
    text('hits', `${state.right}/${level.blocks.filter(b => b.type === 'question').length}`); text('time', G.clock(state.time)); text('falls', String(state.deaths)); if ($('crouch').hidden === state.player.big) $('crouch').hidden = !state.player.big;
  }
  // Golpe de un enemigo o una trampa: el juego se para un instante en el fotograma anterior y el protagonista enseña el esqueleto. Las caídas no lo llevan.
  let shock = null; const photo = s => ({ ...s, player: { ...s.player, px: s.player.x, py: s.player.y, vx: 0, vy: 0 }, enemies: s.enemies.map(e => ({ ...e, px: e.x, py: e.y })), movers: s.movers.map(m => ({ ...m })), balls: [...s.balls], boss: s.boss && { ...s.boss } });
  function advance(secs, input) {
    if (shock) { shock.t += secs; view.shock = shock.t; if (shock.t < G.bones.time) return; shock = null; view.shock = null; return relay(secs); }
    const before = photo(state); acc += secs;
    while (acc >= DT) { rec?.step(input); G.step(level, state, input, DT, tune); input.jumpPressed = false; acc -= DT; }
    const blow = state.events.find(e => e.type === 'hurt' || e.type === 'die' && e.y < level.height);
    if (blow) { G.audio.play(view.theme.sounds[blow.type]); blow.mute = true; shock = { t: 0, s: before }; view.blow = { was: before.player, next: blow.type === 'hurt' ? { big: state.player.big, power: state.player.power } : null }; view.shock = 0; return; }
    relay(secs);
  }
  function relay(secs) {
    for (const e of state.events.splice(0)) { view.onEvent(e, state); if (e.type === 'win') wonAt = G.PARTY.time; if (e.type === 'question' && !G.manual) ask(e); }
    if (wonAt > 0 && mode === 'play' && (wonAt -= secs) <= 0) finish();
  }
  const still = () => ({ x: 0, jump: false, jumpPressed: false });
  const brand = () => mode === 'menu' || mode === 'help' || (mode === 'points' && from === 'menu'); // pantallas del menú, fuera de la partida
  // La barra de arriba del móvil (la hora y la batería) toma el color del cielo, para que la escena parezca llegar hasta el borde.
  const bar = document.querySelector('meta[name=theme-color]'), plain = bar.content; let painted = 0;
  // Aplicación instalada en Android que aún enseña la barra. En iPhone, o a pantalla completa, la escena ya llega hasta el borde.
  const barred = () => !navigator.standalone && matchMedia('(display-mode:standalone) and (pointer:coarse)').matches && !parseFloat(getComputedStyle($('seam')).paddingTop);
  function tint(now) {
    if (now - painted < 250) return; painted = now;
    const v = brand() || mode === 'board' ? plain : view.top || plain; if (bar.content !== v) { bar.content = v; $('seam').style.setProperty('--barra', v); }
    $('seam').hidden = brand() || mode === 'board' || !barred();
  }
  // En el menú se va preparando la partida: un paso cada pocos fotogramas, cuando ya se ha dejado de cambiar de mundo. Al final se dibuja uno, que no se ve, para que el primero de la partida no sea el más lento.
  let settled = {}, step = 0; const ready = now => { if (view !== settled.view) settled = { view, at: now, left: true }; if (settled.left && now - settled.at > 400 && now - step > 60) { step = now; settled.left = view.prepare(); if (!settled.left) view.draw(state, 1, 0, tune, true); } };
  function frame(now) {
    requestAnimationFrame(frame); // lo primero: si un dibujo fallara, el juego no se queda parado para siempre
    if (!G.manual) {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      const inp = mode === 'play' ? G.input.read() : still();
      if (pending) inp.jumpPressed = true; pending = acc + dt < DT && inp.jumpPressed; // la pulsación espera al siguiente paso
      if (mode === 'pause' || mode === 'points' || mode === 'controls') { /* todo quieto */ }
      else if (mode !== 'quiz') { warp = Math.min(1, warp + dt * 1.4); advance(dt * warp, inp); }
      else if (slow > 0) { slow -= dt; advance(dt * Math.max(0, slow / SLOW) ** 2, { ...still(), drift: true }); } // cámara lenta hasta pararse
      if (mode === 'quiz') countdown(dt);
      const x = state.player.x, z = level.zones.find(z => x < z.x1) || level.zones.at(-1);
      G.soundtrack.update(dt, z?.themeId || world.themeId, { active: !brand(), hush: state.won, done: state.won });
      if (brand() || mode === 'board') { G.menu.draw(dt); ready(now); } else { view.wait = mode === 'points' || mode === 'controls'; view.draw(shock ? shock.s : state, shock ? 1 : acc / DT, mode === 'pause' || (mode === 'points' || mode === 'controls') && from === 'pause' ? 0 : dt, tune); hud(); }
      tint(now);
    }
  }
  addEventListener('resize', () => { view.resize(); settled = {}; G.menu.resize(); scrollTo(0, 0); });
  // Al mantener pulsado, iOS saca la lupa y el menú de copiar aunque el botón no tenga texto: se corta en los mandos y en la escena.
  for (const e of [$('touch'), $('game')]) e.addEventListener('touchstart', q => { if (mode === 'play') q.preventDefault(); }, { passive: false }); // en pausa, tocar la escena sigue la partida
  document.addEventListener('contextmenu', e => { if (matchMedia('(pointer:coarse)').matches && !e.target.closest?.('input,textarea,.code')) e.preventDefault(); });
  // Sin zoom en iPhone: los gestos de Safari y cualquier movimiento con dos dedos. Los botones de la partida usan eventos pointer y no se enteran.
  for (const type of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(type, e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (e.cancelable && (e.touches.length > 1 || (e.scale ?? 1) !== 1)) e.preventDefault(); }, { passive: false });
  // Una versión nueva de la página recupera el mundo elegido; la partida empieza de nuevo.
  $('power-tip').hidden = G.config.boss === false;
  load(cfg.world); pressed('theme', null); setMode('menu');
  // Para pruebas: G.manual = true detiene el bucle y G.app permite avanzar a mano.
  G.app = { haze, tune, start, load, setTheme, setSkin, get level() { return level; }, get view() { return view; }, get state() { return state; }, tick(dt, input) { advance(dt, input); view.draw(shock ? shock.s : state, 1, dt, tune, mode === 'menu'); hud(); } };
  G.refresh = () => { // al cambiar de cuenta o abrirse un mundo
    if (lab()) G.loadPreviews(G.refresh); if (mode !== 'menu') return;
    catalog(); load(order.includes(world.id) ? world.id : order[0]);
  };
  if (lab()) G.loadPreviews(G.refresh);
  requestAnimationFrame(frame);
})(globalThis.G ??= {});
