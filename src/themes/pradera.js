// Pradera: cielo azul, nubes de cúmulo, colinas y bloques de color, tierra dorada con césped.
(function (G) {
  const D = G.draw;
  // Repite un dibujo en los bordes para que la capa encaje consigo misma.
  const wrap = (c, w, x, fn) => { for (const k of [-w, 0, w]) { c.save(); c.translate(x + k, 0); fn(); c.restore(); } };
  const cloud = (c, x, y, s, body, shade) => {
    const puffs = [[-95, 0, 42], [-52, -30, 50], [0, -55, 62], [55, -28, 52], [98, 0, 40], [0, -5, 60]];
    c.save(); c.translate(x, y); c.scale(s, s);
    c.beginPath(); c.rect(-300, -300, 600, 325); c.clip();
    for (const [a, b, r] of puffs) D.circle(c, a, b + 6, r, shade);
    for (const [a, b, r] of puffs) D.circle(c, a - 4, b - 5, r * .9, body);
    c.restore();
  };
  const dome = (c, x, base, w, h, fill) => {
    c.beginPath(); c.moveTo(x - w, base); c.bezierCurveTo(x - w * .45, base - h * .25, x - w * .42, base - h, x, base - h); c.bezierCurveTo(x + w * .42, base - h, x + w * .45, base - h * .25, x + w, base); c.closePath(); c.fillStyle = fill; c.fill();
  };
  const flower = (c, rnd, t) => {
    const h = 26 + rnd() * 22, col = ['#ffffff', '#ff6f91', '#5a8dff', '#ffffff'][rnd() * 4 | 0], b = Math.sin(t * 1.6 + h) * 3;
    c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(0, -h * .5, b, -h); c.strokeStyle = '#1f8f3a'; c.lineWidth = 4; c.stroke();
    D.ellipse(c, 8, -h * .3, 9, 4, '#2fae46', -.5); D.ellipse(c, -8, -h * .22, 9, 4, '#2fae46', .5);
    for (let i = 0; i < 5; i++) { const a = i * D.TAU / 5 + b * .05; D.circle(c, b + Math.cos(a) * 7.5, -h + Math.sin(a) * 7.5, 6, col); }
    D.circle(c, b, -h, 5, '#ffc21a');
  };
  G.registerTheme('pradera', {
    name: 'Pradera',
    palette: {
      sky: ['#2f9df0', '#74cdfb', '#d8f5ff'], abyss: '24,112,140',
      ground: '#ffb52e', groundDeep: '#d9691c', groundMark: '#f2962080', cap: '#3ccb3f', capLight: '#a5f25a', capShade: '#168a3c',
      ledge: '#ff8f4a', ledgeDark: '#b8481d', ledgeLight: '#ffc795', mover: '#ff5c7f', moverDark: '#b3264d', moverLight: '#ffb3c4',
      goalCore: '#7a3fe0', goalSwirl: '#e3ccff'
    },
    tiles: { radius: 20, scallop: 24, capDepth: 22, mark(c, P, rnd) { // vetas de tierra
      const w = 26 + rnd() * 44; D.round(c, -w / 2, -4, w, 8, 4, P.groundMark);
    } },
    air: { parallax: .04, drift: 5, paint(c, w) {
      for (const [x, y, s] of [[250, 190, .55], [860, 110, .7], [1430, 230, .5]]) wrap(c, w, x, () => cloud(c, 0, y, s, '#ffffff', '#c4e8fd'));
    } },
    layers: [
      { parallax: .06, fill: '#eefaff', paint(c, w, h, rnd) {
        for (let i = 0; i < 9; i++) { const x = i * w / 9, s = 1.1 + rnd() * 1.1; wrap(c, w, x, () => cloud(c, 0, h - 40 - rnd() * 0, s, '#f6fcff', '#cbeafb')); }
      } },
      { parallax: .16, fill: '#8be0a4', paint(c, w, h) {
        for (const [x, W, H] of [[150, 260, 250], [560, 330, 340], [980, 240, 220], [1330, 340, 370], [1640, 230, 200]])
          wrap(c, w, x, () => { dome(c, 0, h, W, H, '#8be0a4'); c.save(); c.globalAlpha = .5; dome(c, -W * .16, h, W * .6, H * .86, '#a5ecb4'); c.restore(); });
      } },
      { parallax: .28, fill: '#62c9a0', paint(c, w, h) { // bloques de color, como un decorado de cartón
        for (const [x, W, H, a, b] of [[90, 150, 230, '#8fdcf2', '#5bbfe4'], [270, 110, 150, '#ffd0a1', '#f3ae7c'], [690, 170, 280, '#7ccbd6', '#52aabb'], [880, 110, 170, '#ffd0a1', '#f3ae7c'], [1290, 140, 200, '#8fdcf2', '#5bbfe4'], [1450, 130, 310, '#7ccbd6', '#52aabb']])
          wrap(c, w, x, () => { D.round(c, 0, h - H, W + 26, H + 40, 18, b); D.round(c, 0, h - H, W, H + 40, 18, a); for (const k of [18, W - 18]) D.circle(c, k, h - H + 20, 5, '#ffffffb0'); });
        c.fillStyle = '#62c9a0'; c.fillRect(0, h - 26, w, 30);
      } },
      { parallax: .45, fill: '#2fa866', paint(c, w, h, rnd) { // setos
        for (let i = 0; i < 30; i++) { const H = 70 + rnd() * 75, x = i * w / 30; wrap(c, w, x, () => { D.round(c, -40, h - H, 80, H + 60, 40, i % 2 ? '#45bd72' : '#38b26b'); D.round(c, -26, h - H + 14, 16, 34, 8, '#6fd48e'); }); }
      } }
    ],
    props: [
      { every: 3, paint: (c, P, rnd, t) => flower(c, rnd, t) },
      { every: 9, paint(c) { // valla
        for (const y of [-34, -17]) D.round(c, -58, y, 116, 9, 4, '#c56a2c');
        for (const x of [-46, 0, 46]) { D.round(c, x - 9, -48, 18, 50, 7, '#8f431b'); D.round(c, x - 9, -48, 13, 50, 6, '#e08a42'); }
      } },
      { every: 7, paint(c) { // arbusto
        for (const [x, r] of [[-34, 22], [34, 20], [0, 32]]) D.circle(c, x, -r * .55, r, '#1f9a4a');
        for (const [x, r] of [[-36, 15], [30, 13], [-5, 22]]) D.circle(c, x, -r * .95, r, '#43c463');
      } }
    ],
    ambient: { count: 16, colors: ['#ffffff', '#fff3b0', '#ffd0dc'], size: 5, fall: 22, drift: -36, shape: 'leaf' },
    particles: { jump: { colors: ['#ffffff', '#a5f25a'] }, land: { colors: ['#ffffff', '#ffe2a6'] } }
  });
})(globalThis.G ??= {});
