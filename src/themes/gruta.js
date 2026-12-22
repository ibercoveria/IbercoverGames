// Gruta luminosa: el mismo nivel de noche, bajo tierra. Comparte motor, cambia todo lo demás.
(function (G) {
  const D = G.draw;
  const wrap = (c, w, x, fn) => { for (const k of [-w, 0, w]) { c.save(); c.translate(x + k, 0); fn(); c.restore(); } };
  const shroom = (c, h, r, cap, stem, dots) => {
    c.beginPath(); c.moveTo(-r * .16, 4); c.quadraticCurveTo(-r * .06, -h * .5, -r * .12, -h); c.lineTo(r * .12, -h); c.quadraticCurveTo(r * .06, -h * .5, r * .2, 4); c.fillStyle = stem; c.fill();
    c.beginPath(); c.moveTo(-r, -h + r * .12); c.bezierCurveTo(-r * .9, -h - r * .95, r * .9, -h - r * .95, r, -h + r * .12); c.quadraticCurveTo(0, -h - r * .16, -r, -h + r * .12); c.fillStyle = cap; c.fill();
    if (dots) for (const [x, y, s] of [[-.45, .28, .1], [0, .5, .13], [.45, .26, .09]]) D.circle(c, x * r, -h - y * r, s * r, dots);
  };
  const rock = (c, w, h, rnd, fill, top) => { // techo o suelo de roca, periódico
    const a = rnd() * 6, b = rnd() * 6; c.beginPath(); c.moveTo(0, top ? 0 : h + 4);
    for (let x = 0; x <= w; x += 12) { const u = x / w * D.TAU, y = 46 * Math.sin(u * 3 + a) + 26 * Math.sin(u * 7 + b) + 12 * Math.sin(u * 15 + a); c.lineTo(x, top ? 95 + y : h - 120 - y); }
    c.lineTo(w, top ? 0 : h + 4); c.closePath(); c.fillStyle = fill; c.fill();
  };
  G.registerTheme('gruta', {
    name: 'Gruta luminosa',
    palette: {
      ink: '#0b1526', sky: ['#06222f', '#0d4a58', '#1c8a86'], abyss: '3,20,34',
      ground: '#3a3f8f', groundDeep: '#171a4a', groundMark: '#6c74d6', cap: '#1fe0c0', capLight: '#b6fff0', capShade: '#0a8f8d',
      ledge: '#ff8ac0', ledgeDark: '#a02f73', ledgeLight: '#ffd3e6', mover: '#ffb03a', moverDark: '#a85a10', moverLight: '#ffe1a3',
      enemy: '#ff4f6d', enemyDark: '#8a1838', enemyAccent: '#ffe08a', enemyFace: '#ffd9df', gem: '#b6ff5c', gemEdge: '#3f9a1c', gemLight: '#efffcf',
      post: '#c9d2ff', check: '#b6ff5c', checkOff: '#5b63a8', goal: '#ff8ac0', goalAlt: '#1fe0c0', goalEdge: '#eafffb', goalCore: '#0d4a58', goalSwirl: '#b6fff0',
      spring: '#ff8ac0', springDark: '#a02f73', springCoil: '#c9d2ff'
    },
    tiles: { radius: 24, scallop: 17, capDepth: 26, mark(c, P, rnd) { // cristales incrustados
      const s = 7 + rnd() * 9; c.rotate(rnd() * 3); c.beginPath(); c.moveTo(0, -s); c.lineTo(s * .55, 0); c.lineTo(0, s); c.lineTo(-s * .55, 0); c.closePath(); c.fillStyle = P.groundMark; c.fill();
    } },
    layers: [
      { parallax: .07, fill: '#12616a', paint(c, w, h, rnd) { rock(c, w, h, rnd, '#12616a'); rock(c, w, h, rnd, '#0b3b48', true); },
        live(c, w, h, t, calm, view) { if (view.top < 0) { c.fillStyle = '#0b3b48'; c.fillRect(0, view.top, w + 1, 1 - view.top); } } }, // el techo sigue hasta el borde de la pantalla
      { parallax: .18, fill: '#0f5560', paint(c, w, h, rnd) {
        for (const [x, H, r] of [[180, 330, 150], [520, 210, 95], [860, 390, 175], [1230, 250, 115], [1560, 350, 140]]) wrap(c, w, x, () => { D.glow(c, 0, h - H - 30, r * 1.7, '70,240,215', .22); c.translate(0, h); shroom(c, H, r, '#2b9f9c', '#17727a', '#7fe9d6'); });
        c.fillStyle = '#0f5560'; c.fillRect(0, h - 22, w, 30);
      } },
      { parallax: .4, fill: '#083240', paint(c, w, h, rnd) {
        rock(c, w, h + 40, rnd, '#083240');
        for (const [x, H, r, col] of [[330, 210, 46, '#a8417f'], [420, 170, 30, '#a8417f'], [1040, 220, 52, '#b06a2c'], [1500, 190, 40, '#a8417f']]) wrap(c, w, x, () => { D.glow(c, 0, h - H, r * 2.6, '255,130,190', .2); c.translate(0, h); shroom(c, H, r, col, '#0d4452', '#ffd3e6'); });
      } }
    ],
    props: [
      { every: 4, paint(c, P, rnd) { const h = 20 + rnd() * 26; D.glow(c, 0, -h, 46, '255,138,192', .35); shroom(c, h, 15 + rnd() * 9, '#ff8ac0', '#ffe3ef', '#fff'); } },
      { every: 5, paint(c, P, rnd, t) { for (const k of [-1, 0, 1]) { const b = Math.sin(t * 1.5 + k) * 4, h = 34 - Math.abs(k) * 10; c.beginPath(); c.moveTo(k * 8, 2); c.quadraticCurveTo(k * 10, -h * .6, k * 16 + b, -h); c.strokeStyle = '#17a698'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(); D.circle(c, k * 16 + b, -h, 5, '#d8fff6'); } } }
    ],
    light: { color: '255,226,150', radius: 300, alpha: .3 },
    ambient: { count: 34, colors: ['#b6fff0', '#ffe08a', '#ff8ac0'], size: 3.5, fall: -16, drift: 10, shape: 'circle' },
    particles: { jump: { colors: ['#b6fff0'], shape: 'spark' }, land: { colors: ['#1fe0c0', '#b6fff0'] }, stomp: { colors: ['#ff4f6d', '#ffe08a'] } },
    sounds: { jump: { wave: 'sine', notes: [260], slide: 2.1 }, coin: { wave: 'sine', notes: [1175, 1568], dur: .14 } }
  });
})(globalThis.G ??= {});
