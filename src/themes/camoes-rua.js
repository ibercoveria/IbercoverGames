// 3. Rúa do Comércio: tarde dorada, fachadas altas, puestos de mercado y la catedral al fondo.
(function (G) {
  const D = G.draw, K = G.camoes;
  G.registerTheme('camoes-rua', {
    name: 'Rúa do Comércio', defaultSkin: 'camoes', entities: { ...K.entities,
      enemy: K.gull },
    palette: {
      sky: ['#6cb4e0', '#ffdca0', '#ffc27a'], abyss: '96,56,34',
      ground: '#f7e3bb', groundDeep: '#c98a55', groundMark: '#3f78c4', cap: '#e8663a', capLight: '#ffb27a', capShade: '#a63c1f',
      ledge: '#3f8fd6', ledgeDark: '#215a97', ledgeLight: '#b7e0ff', mover: '#c97a3a', moverDark: '#824318', moverLight: '#f3bd83',
      check: '#d8344a', goal: '#ffcf3f', goalAlt: '#ff7a3d', spring: '#d8344a', springDark: '#8c1c30'
    },
    tiles: { radius: 12, scallop: 26, capDepth: 22, mark: (c, P, rnd) => K.azulejo(c, P, rnd) },
    air: K.air('#fff3dcd8'),
    layers: [
      { parallax: .05, fill: '#e9b47a', paint(c, w, h) {
        for (const [x, W, H] of [[300, 520, 190], [1000, 620, 230], [1600, 460, 180]]) K.wrap(c, w, x, () => D.ellipse(c, 0, h, W, H, '#e0bd86'));
      } },
      { parallax: .14, fill: '#d99f68', paint(c, w, h, rnd) {
        for (const x of [430, 1330]) K.wrap(c, w, x, () => { c.translate(0, h - 60); K.cathedral(c, 1.02, '#f3d9a6', '#d3a86c', '#c97a4c'); });
        for (let i = 0; i < 15; i++) { const x = i * 120, H = 110 + rnd() * 90, seed = rnd() * 1e9 | 0, col = [['#f7d9a4', '#e3b977'], ['#f3c890', '#dca768'], ['#fbe6c0', '#e6c795']][i % 3]; K.wrap(c, w, x, () => K.house(c, 108, H, col[0], col[1], '#cf7a4e', h, D.rng(seed))); }
      } },
      { parallax: .36, fill: '#cf9a5e', floor: K.cobbles(12, ['#c08a50', '#d3a069', '#dfb07c', '#c79258', '#ebc698']), paint(c, w, h, rnd) {
        const cols = [['#ffcf7a', '#e6a94f'], ['#ffb36b', '#e18f48'], ['#ffe2ad', '#e5bd7c'], ['#f7a878', '#d98254']];
        [[20, 190, 330], [214, 150, 265], [560, 200, 350], [764, 140, 285], [1100, 180, 310], [1284, 160, 370], [1590, 170, 290]].forEach(([x, W, H], i) => { const seed = rnd() * 1e9 | 0; K.wrap(c, w, x, () => { if (i % 2) { D.round(c, W * .62, h - H - 78, 22, 50, 2, cols[i % 4][1]); D.round(c, W * .62 - 4, h - H - 82, 30, 9, 3, '#8f3a20'); } K.house(c, W, H, ...cols[i % 4], '#b94f2c', h, D.rng(seed)); for (let k = 0; k < 3; k++) { const q = W / 3; D.round(c, k * q + 7, h - 84, q - 14, 96, [q / 2, q / 2, 0, 0], '#8a5230'); D.round(c, k * q + 13, h - 77, q - 26, 90, [q / 2, q / 2, 0, 0], '#5b3322'); } }); });
        for (const [x, a] of [[400, '#e2574c'], [945, '#3f8fd6'], [1485, '#e2574c']]) K.wrap(c, w, x, () => { // puesto de mercado
          for (const k of [0, 118]) D.round(c, k, h - 118, 8, 124, 2, '#7a4526'); D.round(c, -8, h - 48, 142, 54, 5, '#a8693a'); for (let i = 0; i < 9; i++) D.circle(c, 6 + i * 14.5, h - 51 - (i % 2) * 5, 9, ['#ffb52e', '#e2574c', '#7fbf4f'][i % 3]);
          for (let i = 0; i < 6; i++) { D.round(c, -16 + i * 26.5, h - 140, 27, 42, [4, 4, 13, 13], i % 2 ? '#fff6e4' : a); } });
      }, live(c, w, h, t) { [[214, 150, 265], [764, 140, 285], [1284, 160, 370]].forEach(([x, W, H], i) => K.spread(c, w, x + W * .62 + 11, 130, () => K.smoke(c, 0, h - H - 84, 1.5, t + i * 4.3, '#fff6e6'))); } }
    ],
    props: [
      { every: 11, paint(c, P, rnd, t) { // buey
        const b = Math.sin(t * 1.5) * 2, hide = '#9a5f38', dark = '#6f4026', pale = '#e6bd95', w = Math.sin(t * 2.1) * 5, leg = (x, col) => { K.form(c, col, [x - 8, -34], [x - 5, -16, x - 6, -5], [x + 6, -5], [x + 5, -16, x + 9, -34]); K.form(c, '#3f2a22', [x - 7, 1], [x - 7, -7, x - 5, -7], [x + 5, -7], [x + 8, -7, x + 8, 1]); };
        leg(-22, dark); leg(24, dark); K.limb(c, [[-44, -56], [-56, -44], [-54 + w * .4, -26]], 6, 2.5, dark); D.ellipse(c, -54 + w * .5, -20, 5, 9, '#4a2a1c', w * .02);
        K.form(c, hide, [-47, -44], [-50, -68, -30, -72, -8, -68], [8, -66, 18, -78, 36, -74], [54, -70, 56, -40, 40, -28], [24, -18, -20, -18, -36, -25], [-44, -29, -46, -36, -47, -44]); K.form(c, '#b57848', [-42, -52], [-40, -66, -26, -68, -8, -64], [8, -62, 18, -73, 34, -70], [22, -56, -20, -46, -42, -52]); D.ellipse(c, -14, -42, 13, 9, pale, -.2);
        leg(-34, hide); leg(36, hide);
        c.save(); c.translate(58, -62 + b); c.rotate(b * .02); for (const k of [-1, 1]) { K.form(c, k < 0 ? '#e8d3b0' : '#fff1d6', [k * 8 - 4, -13], [k * 14 - 2, -18, k * 24, -20, k * 21, -34], [k * 34, -20, k * 22, -7, k * 8 + 4, -8]); D.ellipse(c, k * 21, -5, 10, 5.5, dark, k * .35); }
        K.form(c, hide, [-17, -8], [-16, -22, 16, -22, 17, -8], [18, 6, 14, 14, 0, 15], [-14, 14, -18, 6, -17, -8]); K.form(c, dark, [-10, -17], [-4, -24, 6, -23, 10, -16], [6, -13, 4, -8], [0, -12, -3, -7], [-5, -12, -10, -17]); D.ellipse(c, 0, 12, 16, 11, pale); for (const k of [-1, 1]) { D.ellipse(c, k * 6, 10, 2.4, 3.2, dark); D.ellipse(c, k * 9, -3, 3.6, 4.6, P.ink); D.circle(c, k * 9 + 1.2, -4.6, 1.3, '#ffffff'); } K.blade(c, [[-6, 17], [0, 19.5], [6, 17]], 2.6, dark); c.restore();
        K.form(c, '#c8344a', [38, -44], [52, -36, 66, -42], [66, -37], [52, -29, 38, -38]); D.circle(c, 53, -32 + b * .3, 6, '#ffcb45'); D.circle(c, 53, -30 + b * .3, 2, '#a86a10'); } },
      { every: 6, paint(c, P, rnd) { const col = ['#ff5f74', '#ffd34d', '#ffffff'][rnd() * 3 | 0]; for (const [x, y, r] of [[-13, -34, 13], [13, -34, 13], [0, -46, 15]]) D.circle(c, x, y, r, '#3f9e4d'); for (const [x, y] of [[-15, -40], [0, -53], [14, -40], [2, -36]]) D.circle(c, x, y, 5, col); D.round(c, -17, -28, 34, 30, [3, 3, 9, 9], '#3f78c4'); D.round(c, -20, -30, 40, 8, 4, '#ffffff'); } },
      { every: 8, paint(c) { D.round(c, -21, -46, 42, 48, 12, '#8a4a22'); D.round(c, -21, -46, 32, 48, 12, '#b86a34'); for (const y of [-38, -14]) D.round(c, -23, y, 46, 7, 3, '#5a6474'); } },
      { every: 9, paint(c, P, rnd, t) { D.round(c, -4, -104, 8, 106, 3, '#39465e'); D.round(c, -12, -6, 24, 8, 4, '#39465e'); D.glow(c, 0, -118, 44, '255,214,110', .45 + Math.sin(t * 5) * .05); D.round(c, -11, -132, 22, 28, 5, '#39465e'); D.round(c, -7, -128, 14, 20, 3, '#ffe08a'); K.shape(c, [[-15, -131], [0, -146], [15, -131]], '#39465e'); } }
    ],
    ambient: { count: 12, colors: ['#ffffff', '#ffe08a'], size: 4, fall: 14, drift: -26, shape: 'leaf' },
    particles: { jump: { colors: ['#ffffff', '#ffd9a8'] }, land: { colors: ['#ffffff', '#f3cf9a'] }, stomp: { colors: ['#ffffff', '#8ea2bd'] } }
  });
})(globalThis.G ??= {});
