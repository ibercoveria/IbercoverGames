// Ficha de cada mundo: quién fue el protagonista y el espectáculo que Ibercover hizo sobre él.
// Los datos están en src/fichas/; el aspecto es el del cuadro de pregunta de ese mundo (quizLook). Las escenas son los escenarios del juego.
(function (G) {
  const T = G.TILE, D = G.draw, calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
  G.fichas = {}; G.registerFicha = (id, f) => { G.fichas[id] = f; seen(); };
  const box = el('dialog', { id: 'ficha', tabIndex: -1, autofocus: true }), stage = el('div', { className: 'stage' }), body = el('div', { className: 'body' }), tabs = el('div', { className: 'tabs' }), text = el('div', { className: 'text' });
  const back = onclick => el('button', { type: 'button', className: 'big', textContent: 'Volver', onclick }); // se cierra como las demás ventanas: Volver, tocar fuera o el botón de atrás
  tabs.setAttribute('role', 'tablist'); text.setAttribute('aria-live', 'polite'); body.append(tabs, text, el('div', { className: 'foot' }, back(() => box.close())));
  const sheet = el('div', { className: 'sheet' }, stage, body); box.append(sheet, el('i', { className: 'end left' }), el('i', { className: 'end right' })); document.body.append(box);
  let F = null, world = null, tab = '', scene = null;

  // --- Escenas del juego: suelo llano, el escenario pedido y el protagonista, que llega corriendo. Se dibuja más grande que la ventana y se recorta.
  const FLAT = { id: 'ficha', depth: 3, sections: [{ rows: [...Array(8).fill('.'.repeat(60)), '.P' + '.'.repeat(56) + 'G.', '#'.repeat(60)] }] };
  function live(themeId) {
    const cv = el('canvas'), cw = stage.clientWidth, ch = stage.clientHeight, k = Math.max(ch / 350, cw / 1100), w = Math.max(cw, 760 * k), h = 720 * k;
    cv.style.cssText = `width:${w}px;height:${h}px;left:${(cw - w) / 2}px;top:${ch * .84 - 464 * k}px`; stage.replaceChildren(cv);
    const L = G.buildLevel(FLAT), s = G.createState(L), p = s.player, view = G.createRenderer(cv, L, { themeId, skinId: world.skinId, force: themeId }); view.mist = (G.online?.mist ?? 100) / 100;
    p.big = true; p.h = 100; const goal = 28 * T, floor = L.groundY; let x = goal - (calm ? 0 : 300), y = 0, v = 0; L.goal.x = -999;
    return { tap() { if (!y) v = 620; }, draw(dt) {
      const gap = goal - x, run = gap > 1; if (run) x = Math.min(goal, x + dt * 340); y += v * dt; v = y > 0 ? v - 1900 * dt : 0; if (y <= 0) { y = 0; v = 0; }
      p.x = p.px = x - p.w / 2; p.y = p.py = floor - y - p.h; p.vx = run ? 340 : 0; p.vy = -v; p.grounded = y === 0; p.facing = 1; p.safe = 0; s.clock += dt;
      const cam = { ...p }; view.draw({ ...s, player: cam }, 1, dt, G.TUNING);
    } };
  }

  // --- El espectáculo. En la ventana, un trozo cuadrado y sin sonido que se repite solo; al tocarlo se abre el vídeo entero, con sonido, sobre toda la pantalla, y otro toque vuelve a la ficha.
  // Archivos en assets/fichas/: mundo-bucle.mp4, mundo.mp4 y mundo.webp, la imagen que se ve mientras carga.
  let film = null;
  function show() {
    const src = `assets/fichas/${world.id}`, v = el('video', { src: src + '-bucle.mp4', poster: src + '.webp', muted: true, loop: true, playsInline: true, autoplay: !calm, preload: calm ? 'none' : 'auto', disablePictureInPicture: true }), b = el('button', { type: 'button', className: 'reel', ariaLabel: 'Ver el vídeo completo', onclick: cinema }, v); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M12 12h8v3h-5v5h-3zM30 30h-8v-3h5v-5h3z"/></svg>'); v.setAttribute('muted', ''); v.tabIndex = -1;
    stage.replaceChildren(b); if (!calm) v.play().catch(() => { /* ahorro de batería: queda la imagen */ }); return null;
  }
  function cinema() {
    const v = el('video', { src: `assets/fichas/${world.id}.mp4`, loop: true, playsInline: true, autoplay: true, disablePictureInPicture: true }), say = el('p', { textContent: 'No se ha podido cargar el vídeo. Comprueba la conexión.', hidden: true });
    v.onerror = () => { say.hidden = false; }; stage.querySelector('video')?.pause();
    film = el('div', { className: 'film' }, v, say, back(endFilm)); film.onclick = e => { if (e.target !== v || !v.controls) endFilm(); }; box.append(film); film.lastChild.focus({ preventScroll: true });
    v.play().catch(() => { v.controls = true; }); // si el navegador no lo deja arrancar solo, con sus controles
  }
  function endFilm() {
    if (!film) return false; const v = film.querySelector('video'); v.onerror = null; v.pause(); v.removeAttribute('src'); v.load(); film.remove(); film = null;
    if (!calm) stage.querySelector('video')?.play().catch(() => {}); stage.querySelector('.reel')?.focus({ preventScroll: true }); return true;
  }

  // --- Contenido de cada pestaña
  const list = rows => el('dl', {}, ...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
  const PAGES = {
    quien() { text.replaceChildren(el('h2', { textContent: F.nombre }), el('p', { className: 'motto', textContent: F.lema }), el('p', { textContent: F.texto }), list(F.datos)); scene = live(F.escena); },
    proyecto() { const P = F.proyecto; text.replaceChildren(el('h2', { textContent: P.titulo }), list(P.datos), el('a', { className: 'by', href: 'https://www.ibercover.com', target: '_blank', rel: 'noopener' }, el('img', { src: 'assets/simbolo.svg', alt: '' }), el('span', {}, 'Un proyecto de ', el('b', { textContent: 'Ibercover Studio' })))); scene = show(); }
  };
  function page(id) { tab = box.dataset.tab = id; stage.style.background = id === 'quien' ? `#14122e url(assets/fichas/${world.id}.webp) center/cover` : '#e6d3ad'; for (const b of tabs.children) b.setAttribute('aria-selected', b.dataset.tab === id); text.scrollTop = 0; PAGES[id](); }

  // --- Deslizar a los lados cambia de pestaña: el contenido sigue al dedo. El desplazamiento vertical lo hace el navegador (touch-action en ficha.css)
  // y los bordes de la pantalla quedan libres para el gesto de atrás de Android.
  const ORDER = ['quien', 'proyecto'], EDGE = 28; let drag = null, swiped = false, timer = 0;
  const slide = (x, ms) => { sheet.style.setProperty('--ms', `${calm ? 0 : ms}ms`); sheet.style.setProperty('--dx', `${x}px`); };
  const still = () => { clearTimeout(timer); timer = 0; drag = null; slide(0, 0); };
  function turn(to, dir) { // dir: 1, hacia la siguiente
    const w = sheet.clientWidth; slide(-dir * w, 140);
    timer = setTimeout(() => { timer = 0; page(to); slide(dir * w * .6, 0); void sheet.offsetWidth; slide(0, 220); }, calm ? 0 : 140);
  }
  sheet.addEventListener('pointerdown', e => { swiped = false; if (drag || timer || !e.isPrimary || e.pointerType === 'mouse' || e.clientX < EDGE || e.clientX > innerWidth - EDGE) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp, on: false }; });
  sheet.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return; drag.on = swiped = true; sheet.setPointerCapture(e.pointerId); }
    slide(ORDER[ORDER.indexOf(tab) - Math.sign(dx)] ? dx : dx * .22, 0); // hacia donde no hay más, solo cede un poco
  });
  sheet.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return; const { on, x, at } = drag, dx = e.clientX - x, dir = -Math.sign(dx), to = ORDER[ORDER.indexOf(tab) + dir]; drag = null; if (!on) return;
    if (to && (Math.abs(dx) > Math.min(80, sheet.clientWidth * .22) || (Math.abs(dx) > 24 && Math.abs(dx) / (e.timeStamp - at) > .45))) turn(to, dir); else slide(0, 180);
  });
  sheet.addEventListener('pointercancel', e => { if (e.pointerId === drag?.id) { drag = null; slide(0, 180); } });
  sheet.addEventListener('click', e => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true); // el final de un deslizamiento no abre el vídeo

  let last = 0; const loop = now => { if (!box.open) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!G.manual && !film) scene?.draw(dt); requestAnimationFrame(loop); };
  stage.onclick = () => scene?.tap(); box.addEventListener('keydown', e => e.stopPropagation()); box.addEventListener('click', e => { if (e.target === box) box.close(); }); box.addEventListener('cancel', e => { if (endFilm()) e.preventDefault(); }); box.addEventListener('close', () => { if (box.open) return; still(); endFilm(); scene = null; stage.replaceChildren(); });
  addEventListener('resize', () => { if (box.open && tab !== 'proyecto') PAGES[tab](); });
  G.openFicha = id => {
    world = G.worlds[id]; F = G.fichas[id]; if (!F) return; box.dataset.look = world.quizLook || 'simbolo'; box.setAttribute('aria-label', F.nombre);
    tabs.replaceChildren(...[['quien', 'Quién es'], ['proyecto', 'El show']].map(([k, n]) => { const b = el('button', { type: 'button', textContent: n, onclick: () => { still(); page(k); } }); b.dataset.tab = k; b.setAttribute('role', 'tab'); return b; }));
    still(); box.showModal(); box.focus(); page('quien'); requestAnimationFrame(loop);
  };
  G.ficha = { page, draw: dt => scene?.draw(dt) }; // para pruebas

  // --- Botón del menú, junto a la presentación del mundo elegido
  const call = el('button', { type: 'button', id: 'meet' }); call.onclick = () => G.openFicha(call.dataset.world); document.getElementById('intro').after(call);
  const seen = () => { const id = document.querySelector('#worlds [aria-pressed=true]')?.dataset.world, f = G.fichas[id]; call.hidden = !f; if (f && call.dataset.world !== id) { call.dataset.world = id; call.textContent = f.llamar; } };
  new MutationObserver(seen).observe(document.getElementById('worlds'), { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] }); seen();
})(globalThis.G ??= {});
