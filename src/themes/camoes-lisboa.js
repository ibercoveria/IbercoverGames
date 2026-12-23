// 1. Lisboa desde el Tajo: la ciudad trepa por las colinas y el puerto está lleno de velas.
(function (G) {
  const D = G.draw, K = G.camoes;
  const panes = K.panes = []; // ventanas de la ciudad: se anotan al pintarla, para poder encenderlas de noche
  const stacks = []; // chimeneas que echan humo: se anotan al pintar la ciudad
  const city = (c, w, h, rnd, x, W, H, wall, roof) => { // colina cubierta de casas
    D.ellipse(c, x, h, W, H, wall[2]);
    for (let r = 8; r >= 0; r--) { const y = r / 8.6, half = W * Math.sqrt(1 - y * y) * .96; for (let q = -half; q < half - 20; q += 40 + rnd() * 14) { const yy = h - H * y - 4 + rnd() * 10, k = 34 + rnd() * 12; if (r > 2 && r % 2 && Math.abs(q + W * (r % 4 - 2) * .3) < 24) { D.round(c, x + q + k * .6, yy - 54, 8, 20, 1, wall[0]); D.round(c, x + q + k * .6 - 2, yy - 56, 12, 5, 2, roof[1]); stacks.push([x + q + k * .6 + 4, yy - 58]); } D.round(c, x + q, yy - 26, k, 40, 2, wall[rnd() * 2 | 0]); K.shape(c, [[x + q - 5, yy - 25], [x + q + k * .25, yy - 41], [x + q + k * .75, yy - 41], [x + q + k + 5, yy - 25]], roof[rnd() * 2 | 0]); D.round(c, x + q + k * .3, yy - 16, 6, 9, 1, '#6f7f96'); D.round(c, x + q + k * .64, yy - 16, 6, 9, 1, '#6f7f96'); panes.push([x + q + k * .3, yy - 16], [x + q + k * .64, yy - 16]); } }
  };
  G.registerTheme('camoes-lisboa', {
    name: 'Lisboa desde el Tajo', defaultSkin: 'camoes', entities: { ...K.entities,
      enemy: K.gull },
    palette: {
      sky: ['#4faae6', '#a3d9f3', '#fff0cf'], abyss: '34,92,128',
      ground: '#e9cfa2', groundDeep: '#a9764c', groundMark: '#c9a271', cap: '#fff0cf', capLight: '#ffffff', capShade: '#b98a5a',
      ledge: '#c97a3a', ledgeDark: '#824318', ledgeLight: '#f3bd83', mover: '#c97a3a', moverDark: '#824318', moverLight: '#f3bd83',
      check: '#d8344a', goal: '#ffcf3f', goalAlt: '#ff7a3d', spring: '#d8344a', springDark: '#8c1c30'
    },
    tiles: { radius: 10, scallop: 64, capDepth: 12, mark(c, P, rnd) { const w = 40 + rnd() * 30; D.round(c, -w / 2, -13, w, 26, 5, P.groundMark + '90'); D.round(c, -w / 2, -13, w - 4, 21, 5, '#f3dfb8a0'); } }, // sillares del muelle
    air: K.air('#ffffffd8'),
    layers: [
      { parallax: .05, fill: '#b8d9b0', paint(c, w, h) {
        for (const [x, W, H] of [[100, 460, 190], [800, 520, 170], [1450, 480, 210]]) K.wrap(c, w, x, () => D.ellipse(c, 0, h, W, H, '#c3dfae'));
      } },
      { parallax: .09, shift: 14, fill: '#5fa9cf', paint(c, w, h, rnd) {
        K.wrap(c, w, 420, () => { c.translate(0, h - 318); K.castle(c, .62, '#f3dcae', '#d3b17c', false); }); K.wrap(c, w, 1260, () => { c.translate(0, h - 268); K.cathedral(c, .55, '#f3dcae', '#d3b17c', '#c97a4c'); });
        const wall = ['#fff3dc', '#f6dcb4', '#cfd9a4'], roof = ['#e8794c', '#d5633a']; stacks.length = panes.length = 0;
        for (const [x, W, H] of [[420, 430, 330], [1260, 470, 280], [840, 300, 180], [1700, 260, 190], [-100, 260, 190]]) { c.save(); city(c, w, h, D.rng(x + 9), x, W, H, wall, roof); c.restore(); }
        c.fillStyle = '#d9b98a'; c.fillRect(0, h - 78, w, 30); for (let x = 0; x < w; x += 36) D.round(c, x + 8, h - 72, 20, 26, [10, 10, 0, 0], '#a9764c'); // muelle con arcos
        c.fillStyle = '#5fa9cf'; c.fillRect(0, h - 48, w, 60);
      }, live(c, w, h, t) { // humo en las chimeneas y dos gaviotas a lo lejos
        stacks.forEach(([x, y], i) => K.spread(c, w, x, 70, () => K.smoke(c, 0, y, 1, t + i * 3.7)));
        for (const [i, v, y, s] of [[0, -13, 258, 1], [1, -10, 292, .75]]) K.spread(c, w, (((1250 + i * 760 + v * t) % w) + w) % w, 40, () => { const f = Math.sin(t * 4 + i * 2) * Math.max(0, Math.sin(t * .5 + i * 2)) * 7; c.translate(0, y + Math.sin(t * .6 + i) * 10); c.scale(s, s); for (const k of [-1, 1]) K.blade(c, [[0, 0], [k * 11, -7 - f], [k * 24, -1 + f * .6]], 5, '#ffffff'); D.ellipse(c, 0, 1, 7, 3, '#ffffff'); });
      } },
      { parallax: .12, shift: 84, fill: '#3f8dbb', paint(c, w, h, rnd) { // el Tajo
        c.fillStyle = '#4c9ac6'; c.fillRect(0, h - 62, w, 70); for (let i = 0; i < 40; i++) K.glint(c, i * 131 % (w - 80), h - 54 + i * 17 % 52, 40 + rnd() * 40, 3.4, i % 2 ? '#a9dcf0' : '#7cc0e0');
      }, live(c, w, h, t) {
        [[330, .6, -16], [1180, .7, -22], [1560, .5, -13]].forEach(([x, s, v], i) => K.sail(c, w, i, x, v, h - 34, t, .045, 3, () => K.boat(c, s, '#7a4526', '#fff6e4')));
        K.sail(c, w, 5, 820, -9, h - 30, t, .025, 3, () => K.ship(c, .74, '#8a5230', '#fff8ea', '#e2574c', '#e0a86f'));
      } },
      { parallax: .5, fill: '#2f7aa8', tide: (c, w, t) => { c.translate(0, Math.sin(t * 1.6) * 2); K.waves(c, w, 14, 3, 14, 11, '#3784b2', '#c9ecf8'); }, floor: K.scatter(3, 90, ['#3a88b5', '#276c98', '#8cc7de'], (P, x, y, s, r, i) => { K.wavelet(P[i % 7 ? i % 2 : 2], x, y, (50 + r() * 70) * s, 5 * s); }), paint(c, w, h) { K.waves(c, w, h, h - 12, 14, 14, '#3784b2', '#c9ecf8'); for (const x of [120, 210, 760, 850, 1380, 1470]) K.wrap(c, w, x, () => { D.round(c, 0, h - 74, 20, 90, 6, '#6b3d22'); D.round(c, 0, h - 74, 13, 90, 6, '#8f5630'); D.round(c, -3, h - 60, 26, 8, 3, '#e6cfa0'); }); } }
    ],
    props: [
      { every: 6, paint(c) { D.round(c, -21, -46, 42, 48, 12, '#8a4a22'); D.round(c, -21, -46, 32, 48, 12, '#b86a34'); for (const y of [-38, -14]) D.round(c, -23, y, 46, 7, 3, '#5a6474'); } },
      { every: 7, paint(c) { D.round(c, -32, -30, 64, 32, 4, '#a8693a'); for (const y of [-22, -10]) D.line(c, [[-28, y], [28, y]], '#7a4526', 3); for (const [x, r] of [[-18, -.3], [0, .2], [17, -.15]]) { D.ellipse(c, x, -34, 14, 6, '#9fc4d8', r); D.circle(c, x + 8, -35, 1.8, '#27213c'); } } }, // caja de pescado
      { every: 7, paint(c) { for (const [x, y, r] of [[-12, -7, 16], [12, -7, 16], [0, -17, 15]]) { D.ellipse(c, x, y, r, 8, '#8f6a3a'); D.ellipse(c, x, y - 2, r, 7, '#dcb56e'); D.ellipse(c, x, y - 2, r * .45, 3, '#8f6a3a'); } } }
    ],
    ambient: { count: 10, colors: ['#ffffff', '#ffe08a'], size: 4, fall: 10, drift: -26, shape: 'leaf' },
    particles: { jump: { colors: ['#ffffff', '#ffe2b0'] }, land: { colors: ['#ffffff', '#e9cfa2'] }, stomp: { colors: ['#ffffff', '#8ea2bd'] } }
  });
  // 2. La gran plaza junto al río, rodeada de soportales.
  G.registerTheme('camoes-plaza', {
    name: 'La gran plaza',
    palette: { sky: ['#5ab2e8', '#b5e0f2', '#ffe6b8'], abyss: '104,64,38', ground: '#f2d7a0', groundDeep: '#bf8650', groundMark: '#3f78c4', cap: '#ffe7b0', capLight: '#fffbe8', capShade: '#c98f52', ledge: '#3f8fd6', ledgeDark: '#215a97', ledgeLight: '#b7e0ff' },
    tiles: { radius: 12, scallop: 40, capDepth: 14, mark: (c, P, rnd) => K.azulejo(c, P, rnd) },
    layers: [
      { parallax: .05, fill: '#c3dfae', paint(c, w, h) {
        for (const [x, W, H] of [[250, 520, 250], [1150, 600, 220], [1700, 400, 180]]) K.wrap(c, w, x, () => D.ellipse(c, 0, h, W, H, '#b9d9a0'));
        K.wrap(c, w, 520, () => { c.translate(0, h - 226); K.castle(c, .6, '#f3dcae', '#d3b17c', false); });
      } },
      { parallax: .14, fill: '#e2b98c', paint(c, w, h, rnd) { for (let i = 0; i < 19; i++) { const x = i * w / 19, H = 150 + rnd() * 80, seed = rnd() * 1e9 | 0, col = [['#fdeccb', '#ecd0a4'], ['#fadcc0', '#e9ba9b'], ['#f8efdc', '#e2d2b6']][i % 3]; K.wrap(c, w, x, () => K.house(c, 88, H, col[0], col[1], '#df8a62', h, D.rng(seed))); } } },
      { parallax: .3, fill: '#d9aa6c', floor: K.cobbles(7, ['#cb9a5c', '#dcb079', '#e6c08c', '#d1a269', '#f0d2a4']), paint(c, w, h) { // soportales
        const y = h - 214; c.fillStyle = '#ffeec6'; c.fillRect(0, y, w, 220); c.fillStyle = '#e8663a'; c.fillRect(0, y - 34, w, 36); for (let x = 0; x < w; x += 18) D.circle(c, x + 9, y + 2, 10, '#e8663a'); c.fillStyle = '#ff9a68'; c.fillRect(0, y - 34, w, 7); c.fillStyle = '#e6c583'; c.fillRect(0, h - 122, w, 9);
        for (let x = 0; x < w; x += 75) { D.round(c, x + 24, y + 26, 28, 46, [14, 14, 2, 2], '#fffaf0'); D.round(c, x + 28, y + 30, 20, 38, [10, 10, 2, 2], '#4a6fa5'); D.round(c, x + 8, h - 104, 59, 116, [30, 30, 0, 0], '#d9aa6c'); D.round(c, x + 14, h - 97, 47, 110, [24, 24, 0, 0], '#9a6238'); }
        for (const x of [600, 1500]) K.wrap(c, w, x, () => { D.round(c, -46, h - 360, 92, 370, 4, '#fff3d6'); D.round(c, 28, h - 360, 18, 370, 2, '#e6c583'); K.shape(c, [[-56, h - 358], [0, h - 424], [56, h - 358]], '#e8663a'); D.circle(c, 0, h - 306, 27, '#c98f52'); D.circle(c, 0, h - 306, 21, '#ffffff'); K.limb(c, [[0, h - 304], [0, h - 322]], 5, 2, '#27213c'); K.limb(c, [[-1, h - 307], [12, h - 299]], 5, 2, '#27213c'); D.round(c, -22, h - 110, 44, 122, [22, 22, 0, 0], '#7a4526'); });
      } }
    ]
  }, 'camoes-lisboa');
})(globalThis.G ??= {});
