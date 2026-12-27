// Pantalla de marca del menú: fondo de hexágonos que se encienden y un hexágono por proyecto con su protagonista dentro.
(function (G) {
  const D = G.draw, R = 58, calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const bg = document.getElementById('brand'), c = bg.getContext('2d'); let W = 0, H = 0, dpr = 1, t = 0, chosen = null, items = [];
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  function backdrop() {
    const g = c.createLinearGradient(0, 0, W * .75, H); [[0, '#0b0a1c'], [.38, '#130e26'], [.72, '#260f26'], [1, '#2f1c3b']].forEach(([k, col]) => g.addColorStop(k, col));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // El símbolo, enorme, cruza la pantalla muy despacio
    const r = Math.max(W, H) * .42, x = W * .5 + Math.sin(t * .12) * 26, y = H * .44 + Math.cos(t * .1) * 18, gap = 1 + Math.sin(t * .35) * .12;
    c.globalAlpha = .08; D.hex(c, x - r * .3 * gap, y - r * .15 * gap, r, '#00c8c8'); D.hex(c, x + r * .3 * gap, y + r * .15 * gap, r, '#ff0000'); c.globalAlpha = 1;
    // Panal: cada celda se enciende a ratos, en cian o en rojo
    const dx = R * 1.5, dy = R * Math.sqrt(3);
    for (let i = -1; i * dx < W + R; i++) for (let j = -1; j * dy < H + R; j++) {
      const px = i * dx, py = (j + (i & 1) / 2) * dy, h = hash(i, j), on = Math.max(0, Math.sin(t * (.35 + h * .3) + h * 40) - .86) / .14, col = hash(j, i) > .5 ? '#00c8c8' : '#ff3040';
      c.globalAlpha = .07; D.hex(c, px, py, R - 3, null, '#ffffff', 1.2); c.globalAlpha = 1; if (!on) continue;
      c.globalAlpha = on * .16; D.hex(c, px, py, R - 3, col); c.globalAlpha = on * .7; D.hex(c, px, py, R - 3, null, col, 2); c.globalAlpha = 1;
    }
    // Arriba, oscuro liso para el logo; la animación asoma poco a poco hacia abajo
    const v = c.createLinearGradient(0, 0, 0, H); for (const [k, a] of [[0, 1], [.1, .95], [.3, .66], [.55, .38], [1, .08]]) v.addColorStop(k, `rgba(8,7,20,${a})`);
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  }

  // Un proyecto: ventana hexagonal a su mundo. El elegido se enmarca con los dos colores y su protagonista está crecido.
  function portrait(q) {
    const k = q.cv.width / 200, x = q.x, on = q.on, P = G.themes[q.world.themeId].palette, skin = G.skins[q.world.skinId], r = 74 + on * 8;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, 200, 210); x.translate(100, 116);
    if (on > .01) { x.globalAlpha = on; const d = 9 * on; D.hex(x, -d, -d / 2, r + 5, '#00c8c8'); D.hex(x, d, d / 2, r + 5, '#ff0000'); x.globalAlpha = 1; }
    x.save(); D.hex(x, 0, 0, r, '#14122e'); x.clip();
    const sky = x.createLinearGradient(0, -r, 0, 40); P.sky.forEach((col, i) => sky.addColorStop(i / (P.sky.length - 1), col)); x.fillStyle = sky; x.fillRect(-100, -100, 200, 200);
    D.glow(x, 0, -10, 90, '255,255,255', .45); x.fillStyle = P.ground; x.fillRect(-100, 44, 200, 80); x.fillStyle = P.cap; x.fillRect(-100, 40, 200, 13); x.fillStyle = P.capLight; x.fillRect(-100, 40, 200, 4);
    x.fillStyle = `rgba(20,18,46,${.5 * (1 - on)})`; x.fillRect(-100, -100, 200, 200); x.restore();
    if (on < 1) { x.globalAlpha = 1 - on; D.hex(x, 0, 0, r, null, '#ffffff', 2.5); x.globalAlpha = 1; }
    // protagonista
    q.hop = Math.max(0, q.hop - .022); const shut = !!G.online && !G.online.open(q.world.id), up = shut ? 0 : Math.sin(q.hop * Math.PI) * 34, big = q.big && !shut && !(q.flash > 0 && Math.floor(q.flash * 14) % 2), own = big && skin.drawBig, size = own ? skin.menuSize || 1.12 : big ? 1.75 : 1.25;
    D.ellipse(x, 0, 42, 30 - up * .3, 5, 'rgba(10,8,30,.3)'); x.translate(0, 41 - up); x.scale(size, size);
    (own || skin.draw)(x, { t: t + q.i, phase: 0, speed: 0, air: up > 2 ? (q.hop > .5 ? -.5 : .4) : 0, lean: 0, blink: (t + q.i) % 3.1 < .11, grounded: up <= 2, big, crouch: false, anim: up > 2 ? 'jump' : 'idle', menu: true });
    if (shut) padlock(x, k, r);
  }
  // Mundo por abrir: su protagonista queda en sombra detrás de un candado.
  function padlock(x, k, r) {
    x.setTransform(k, 0, 0, k, 0, 0); x.translate(100, 116); D.hex(x, 0, 0, r, 'rgba(13,11,30,.74)');
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-19, 0); x.lineTo(-19, -10); x.bezierCurveTo(-19, -37, 19, -37, 19, -10); x.lineTo(19, 0); x.lineTo(11.5, 0); x.lineTo(11.5, -10); x.bezierCurveTo(11.5, -27, -11.5, -27, -11.5, -10); x.lineTo(-11.5, 0); x.closePath(); x.fill();
    x.beginPath(); x.roundRect(-26, -3, 52, 38, 6); x.moveTo(-3.2, 24); x.lineTo(3.2, 24); x.lineTo(2.2, 16); x.arc(0, 12, 5.2, .9, Math.PI - .9, true); x.closePath(); x.fill('evenodd');
  }

  G.menu = {
    projects(box, worlds, pick) {
      box.replaceChildren(); chosen = null;
      items = worlds.map((world, i) => {
        const b = document.createElement('button'), cv = document.createElement('canvas'), s = document.createElement('span');
        b.type = 'button'; b.dataset.world = world.id; s.textContent = world.name; cv.setAttribute('aria-hidden', 'true'); cv.width = 0; /* draw() le da su tamaño */ b.append(cv, s); b.onclick = () => pick(world.id); box.append(b);
        return { world, b, cv, x: cv.getContext('2d'), i, on: 0, hop: 0, flash: 0, big: false };
      });
    },
    select(id) {
      for (const q of items) { const is = q.world.id === id; q.b.setAttribute('aria-pressed', is); if (is && chosen !== id) { q.big = true; q.flash = calm ? 0 : .5; q.hop = calm ? 0 : 1; } else if (!is) q.big = false; }
      chosen = id;
    },
    resize() {
      dpr = Math.min(2, globalThis.devicePixelRatio || 1); W = bg.clientWidth || innerWidth; H = bg.clientHeight || innerHeight; bg.width = Math.round(W * dpr); bg.height = Math.round(H * dpr);
      for (const q of items) { q.cv.width = 0; }
    },
    draw(dt) {
      if (!W || (bg.clientWidth && (bg.clientWidth !== W || bg.clientHeight !== H))) this.resize(); t += calm ? 0 : dt; backdrop();
      if (document.body.dataset.mode !== 'menu') return;
      for (const q of items) {
        if (!q.cv.width) { const w = q.cv.clientWidth || 180; q.cv.width = Math.round(w * dpr); q.cv.height = Math.round(w * 1.02 * dpr); }
        q.flash -= dt; const to = q.world.id === chosen ? 1 : 0; q.on += (to - q.on) * Math.min(1, dt * 9); if (Math.abs(to - q.on) < .01) q.on = to; portrait(q);
      }
    }
  };
})(globalThis.G ??= {});
