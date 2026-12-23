// Zaragoza despierta: la fachada pasa de carboncillo a pintura, que chorrea desde la cornisa.
(function (G) {
  const D = G.draw, K = G.trazo, S = G.goya, spr = K.wrap, { hill, tree, stones, lamp, pot, pigeon } = S;
  const PAPER = { wall: '#f1e9dc', shade: '#a39a90', light: '#fbf6ec', win: '#c9c0b4', hole: '#6e6660', hole2: '#8a8178', door: '#8a8178', trim: '#6e6660', stat: '#cfc6ba', bar: '#6e6660' }, COLOR = { wall: '#f4b45c', shade: '#c4682f', light: '#ffdc94', win: '#4f86b8', hole: '#4a2430', hole2: '#8f3f26', door: '#8c2f2a', stat: '#e9d9bd', bar: '#fff3d2' };
  const DR = (() => { const q = D.rng(9), L = []; for (let x = 10; x < 1200; x += 34 + q() * 44) L.push([x, 9 + q() * 9, 24 + q() ** 1.6 * 150]); return L; })();
  const paintLine = (x, k) => { let d = 0; for (const [X, w, l] of DR) { const u = Math.abs(x - X) / w; if (u < 1) d = Math.max(d, l + Math.sqrt(1 - u * u) * w); else if (u < 2.4) d = Math.max(d, 22 * ((2.4 - u) / 1.4) ** 3); } return k + Math.sin(x * .012) * 26 + d; };
  const papel = c => { // la fachada a carboncillo
    S.facade(c, 1120, 400, PAPER); const q = D.rng(4), w = 1120, h = 400;
    for (let i = 0; i < 46; i++) { const x = q() * (w - 60), y = -h + 14 + q() * (h - 30); K.blade(c, [[x, y + 14], [x + 16, y + 2], [x + 34, y - 12]], 2.6, '#5a5048b0'); K.blade(c, [[x + 8, y + 18], [x + 24, y + 6], [x + 42, y - 8]], 2.6, '#5a5048b0'); }
    for (let i = 0; i < 22; i++) { const x = i * 50; K.blade(c, [[x, -h * .51 + (i % 3)], [x + 34, -h * .515], [x + 66, -h * .508]], 3.4, '#4a3a2c'); K.blade(c, [[x, -h * .4], [x + 30, -h * .402], [x + 60, -h * .398]], 3, '#4a3a2c'); }
    for (let i = 0; i < 40; i++) K.blade(c, [[i * 28.6 + 3, 0], [i * 28.6, -h * .14], [i * 28.6 + 4, -h * .3]], 3, '#4a3a2c90');
  };
  // La pintura rompe desde la cornisa, chorrea y la llena de color. k: avance, de 0 a 1; cv: la capa terminada.
  const chorreo = (c, w, h, k, t, cv) => {
    c.drawImage(cv, 0, 0, w, h); const W = 1120, H = 400, go = -215 + 660 * Math.max(0, (k - .1) / .9) ** 1.15, xs = []; for (let x = -14; x <= W + 14; x += 4) xs.push([x, paintLine(x, -H + go)]);
    const pic = S.keep(c, 'papel', W + 40, H + 20, x => { x.translate(20, H + 10); papel(x); }), base = -H + go;
    c.save(); c.translate(60, h - 8); c.beginPath(); c.moveTo(-20, 20); for (const [x, y] of xs) c.lineTo(x, y); c.lineTo(W + 20, 20); c.closePath(); c.clip(); c.drawImage(pic, -20, -H - 10, W + 40, H + 20); c.restore();
    c.save(); c.translate(60, h - 8); c.beginPath(); c.rect(-16, -H - 12, W + 32, H + 14); c.clip();
    const band = (up, down, col) => { c.beginPath(); for (const [x, y] of xs) c.lineTo(x, y + down); for (const [x, y] of [...xs].reverse()) c.lineTo(x, Math.min(y, base + 60 + Math.sin(x * .05) * 14) - up); c.closePath(); c.fillStyle = col; c.fill(); };
    band(70, 9, '#e2531f'); band(54, 0, '#ff9a3d');
    for (const [X, q, l] of DR) if (l > 40 && X < W) { const y = base + Math.sin(X * .012) * 26; K.blade(c, [[X - q * .35, y - 10], [X - q * .4, y + l * .5], [X - q * .3, y + l + 2]], q * .32, '#ffd9a0'); } c.restore();
  };
  S.vine = (c, x, y, L) => { const r = D.rng(x | 0); K.limb(c, [[x, y], [x - 8, y + L * .5], [x + 5, y + L]], 7, 2, '#3f7a35'); for (let i = 0; i < L / 6; i++) { const u = r(), X = x + (r() - .5) * 56 * (1 - u * .6), Y = y + u * L; D.circle(c, X, Y, 8, i % 3 ? '#3f8a3c' : '#5aa84a'); } for (let i = 0; i < L / 5; i++) { const u = r(), X = x + (r() - .5) * 62 * (1 - u * .6), Y = y + u * L; D.circle(c, X, Y, 6, i % 2 ? '#c2257a' : '#ea5fa6'); } };
  S.reg('amanecer', 'Zaragoza despierta', ['#4a63a8', '#f3a98a', '#ffe7b0'], { mist: { color: '255,226,184', alpha: 0.46 }, abyss: '120,64,40', ground: '#efc88e', groundDeep: '#b8703f', groundMark: '#dba566', cap: '#f7e4bd', capLight: '#fffaf0', capShade: '#c98a52', ledge: '#d8344a', ledgeDark: '#8c1c35', ledgeLight: '#ff9aa4' }, pigeon, [
    { parallax: .06, fill: '#e8a277', paint(c, w, h) { hill(c, h, 300, 620, 120, '#e8a98c'); hill(c, h, 1250, 700, 140, '#e8a98c'); spr(c, w, 1240, () => { c.translate(0, h - 60); S.pilar(c, .92, { a: '#e09a7c', b: '#c97a66', roof: '#a8747c', win: '#a85c58', tiles: ['#a87f86', '#c99a90'] }); }); } },
    { parallax: .13, width: 3000, fill: '#c98a52', enter: { time: 8, draw: chorreo }, floor: K.cobbles(11, ['#a86a3c', '#d9a468', '#e6b880', '#c98a52', '#ffe6bd66']), paint(c, w, h) { S.casas(c, h, 1420, w, { a: '#e59a6c', b: '#c87850', roof: '#a8564a', win: '#ffe0a0' }, 4); spr(c, w, 60, () => { c.translate(0, h - 8); S.facade(c, 1120, 400, COLOR); }); tree(c, 2140, h, 1.2, ['#8a5230', '#3f7f45', '#57a354', '#8fcf6f']); tree(c, 2620, h, 1.3, ['#8a5230', '#3f7f45', '#57a354', '#8fcf6f']); tree(c, 1300, h, 1.3, ['#8a5230', '#3f7f45', '#57a354', '#8fcf6f']); tree(c, 1660, h, 1.15, ['#8a5230', '#3f7f45', '#57a354', '#8fcf6f']); }, live(c, w, h, t) { S.paseo(c, w, h, .62, t); } }
  ], { mark: stones, props: [pot, { ...lamp, every: 13 }], air: K.air('#ffe6d0d0'), ambient: { count: 16, colors: ['#ffd98a', '#fff3c8'], size: 4, fall: 12, drift: -18 } });
})(globalThis.G ??= {});
