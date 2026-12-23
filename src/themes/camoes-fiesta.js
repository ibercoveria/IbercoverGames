// 12. La fiesta del Tajo: al vencer al olvido, la tinta de los poemas cobra color y Lisboa celebra el libro de noche, a la orilla del río.
// Crece desde «Los poemas» (morphFrom). Va después de camoes-vida.js, porque parte de sus capas ya terminadas.
(function (G) {
  const D = G.draw, K = G.camoes, TAU = D.TAU, S = Math.sin, C = Math.cos, cl = v => Math.max(0, Math.min(1, v)), ease = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const OLD = G.themes['camoes-poemas'].layers, BEAT = G.PARTY.beat, GOLD = '#ffd15c', CREAM = '#fff4cf';

  // --- El color sale del tintero como una mancha que crece y se come el papel. x0: centro de la mancha en la capa.
  const kept = new Map(), STILL = { top: -600, bottom: 720, clear: 1, hero: -9999, made: 1 };
  const before = (c, i, w, h) => { const res = Math.min(1.5, c.getTransform().a); let q = kept.get(i); if (!q || q.res !== res) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res); const x = cv.getContext('2d'); x.scale(cv.width / w, cv.height / h); OLD[i].paint(x, w, h, D.rng(i * 31 + 7)); kept.set(i, q = { cv, res }); } return q.cv; };
  const stain = (i, x0, y0, live) => (c, w, h, k, t, rnd, cv) => {
    const R = 1160 * (k * .55 + k * k * .45), edge = a => R + Math.min(26, R * .2) * (S(a * 7 + i) * .5 + S(a * 13 - t * 1.4) * .3 + S(a * 23 + t) * .2), at = [x0 - w, x0, x0 + w].filter(x => x + R > -30 && x - R < w + 30);
    const blob = x => { for (let j = 0; j <= 72; j++) { const a = j / 72 * TAU, r = edge(a); c.lineTo(x + C(a) * r, h - y0 + S(a) * r); } c.closePath(); };
    c.save(); for (const x of at) { c.beginPath(); c.rect(-10, -900, w + 20, h + 910); c.moveTo(x + edge(0), h - y0); blob(x); c.clip('evenodd'); } c.drawImage(before(c, i, w, h), 0, 0, w, h); OLD[i].live?.(c, w, h, t, false, STILL); c.restore();
    c.save(); c.beginPath(); for (const x of at) { c.moveTo(x + edge(0), h - y0); blob(x); } c.clip(); c.drawImage(cv, 0, 0, w, h); live?.(c, w, h, t); c.restore();
    for (const x of at) for (let j = 0; j < 46; j++) { const a = j * 2.399 + i, f = (j * .618 + t * .9) % 1, r = edge(a) + f * 46 - 8, X = x + C(a) * r, Y = h - y0 + S(a) * r; if (Y > h || X < -20 || X > w + 20) continue; D.circle(c, X, Y, (3 + j % 4 * 1.4) * (1 - f) * cl(k * 9) * cl((1 - k) * 9), j % 3 ? GOLD : '#1c1410'); }
  };

  // --- Gente de la fiesta: cabezones y simples, como Camões. Origen entre los pies; unas 118 unidades de alto. h1 y h2: manos izquierda y derecha.
  const FOLK = [
    { f: 1, a: '#c8324a', b: '#8c1c35', c: '#fff0d4', hair: '#5a2f1c', skin: '#ffcda3', head: 'cofia' },
    { a: '#2f5fa8', b: '#214378', c: '#ffcb45', hair: '#2f1f1a', skin: '#eab488', head: 'gorra', cap: '#c8324a' },
    { f: 1, a: '#e0a02f', b: '#a86a1c', c: '#fff0d4', hair: '#2a1a1c', skin: '#c98a5e', head: 'flores' },
    { a: '#3f8a5a', b: '#29603e', c: '#fff0d4', hair: '#b8501f', skin: '#ffcda3', head: 'pluma', cap: '#2b2f55' },
    { f: 1, a: '#5a4fa0', b: '#3b3372', c: '#ffcb45', hair: '#c98a3c', skin: '#ffd9b8', head: 'flores' },
    { a: '#b8622c', b: '#7e3f1a', c: '#ffe2a0', hair: '#3a2417', skin: '#b5774c', head: 'gorra', cap: '#2f7a72' }
  ];
  const person = (c, t, o, h1, h2, lean = 0, step = 0, seat = false) => {
    const { a, b, skin, hair } = o, blink = K.blink(t, o.a.charCodeAt(2)), hand = ([x, y], k) => { K.limb(c, [[k * 13, -60], [(k * 17 + x) / 2 + k * 5, (-56 + y) / 2 + 5], [x, y]], 13, 8, k < 0 ? a : b); D.circle(c, x, y, 5.6, skin); };
    c.save(); c.rotate(lean); const kick = S(step) * 9;
    if (o.f) { K.limb(c, [[-7, -20], [-8 + kick * .4, -3]], 8, 6, '#6b3a24'); K.limb(c, [[7, -20], [8 + kick * .4, -3]], 8, 6, '#6b3a24'); const w = S(step + .8) * 6; K.form(c, b, [-13, -48], [-22, -26, -30 + w, -8], [-14 + w, -2, 14 + w, -2, 30 + w, -8], [22, -26, 13, -48]); K.form(c, a, [-13, -48], [-22, -26, -30 + w, -10], [-18 + w, -5, 2 + w, -5, 15 + w, -7], [12, -28, 8, -48]); K.form(c, o.c, [-7, -47], [-10, -28, -12 + w * .8, -15], [-4 + w, -12, 6 + w, -13], [6, -30, 7, -47]); }
    else { for (const k of [-1, 1]) { const x = k * 8 + (seat ? 10 : 0), l = Math.max(0, k * kick); K.limb(c, seat ? [[k * 6, -30], [k * 7 + 18, -28], [x + 12, -4]] : [[k * 7, -34], [x + 1, -18 - l * .5], [x, -4 - l]], 12, 8, '#efe2cc'); D.round(c, x - 7 + (seat ? 12 : 0), -8 - (seat ? 0 : l), 18, 9, [5, 7, 3, 3], '#5a2f1c'); } D.round(c, -17, -46, 34, 20, 9, b); for (const x of [-9, -1, 7]) D.round(c, x, -44, 3.4, 15, 1.6, o.c); }
    hand(h2, 1); K.form(c, a, [-16, -66], [16, -66], [18, -54, 13, -42], [-13, -42], [-18, -54, -16, -66]); K.form(c, b, [7, -66], [16, -66], [18, -54, 13, -42], [6, -42], [11, -54, 7, -66]); if (!o.f) for (const y of [-60, -53]) D.circle(c, 0, y, 1.8, o.c); else K.form(c, o.c, [-9, -66], [0, -52, 9, -66]);
    c.translate(0, -68); c.rotate(S(t * 2.1 + o.a.charCodeAt(1)) * .06 - lean * .5); for (let i = 0; i < 5; i++) D.ellipse(c, -11 + i * 5.5, 0, 4.6, 4.4, i % 2 ? '#ffffff' : '#e4e2ee');
    if (o.f) D.ellipse(c, 0, -20, 24, 23, hair); else D.ellipse(c, 0, -22, 22.5, 20, hair); D.ellipse(c, 0, -18, 19.5, 17.5, skin); for (const k of [-1, 1]) D.ellipse(c, k * 12, -11, 4.6, 3.2, '#e8785f88');
    K.form(c, hair, [-20, -18], [-20, -36, 0, -38], [20, -36, 20, -18], [14, -29, 4, -30], [-8, -30, -20, -18]);
    for (const k of [-1, 1]) if (blink) { D.ellipse(c, k * 7, -18, 3.2, 4.4, '#2a1630'); D.circle(c, k * 7 + 1, -19.6, 1.2, '#fff'); } else K.blade(c, [[k * 7 - 5, -18], [k * 7, -21], [k * 7 + 5, -18]], 3, '#2a1630');
    K.form(c, '#8c2436', [-6, -10], [0, -8, 6, -10], [4, -2, -4, -2, -6, -10]); if (!o.f && o.head === 'pluma') K.form(c, hair, [-6, -5], [0, -2, 6, -5], [4, 7, 0, 9], [-4, 7, -6, -5]);
    if (o.head === 'cofia') { K.form(c, '#fff8ea', [-23, -18], [-28, -46, 0, -45], [28, -46, 23, -18], [18, -34, 0, -33], [-18, -34, -23, -18]); K.blade(c, [[-19, -30], [0, -38], [19, -30]], 4, '#e0d2c4'); }
    if (o.head === 'flores') for (let i = 0; i < 6; i++) { const u = i / 5 * 2 - 1, x = u * 20, y = -40 + u * u * 12; D.circle(c, x, y, 5, ['#ff7f9a', '#fff4cf', '#ffcb45'][i % 3]); D.circle(c, x, y, 1.8, '#c9682c'); if (i < 5) K.blade(c, [[x + 3, y - 1], [x + 7, y - 5], [x + 11, y - 3]], 4, '#4ca65a'); }
    if (o.cap) { K.form(c, o.cap, [-24, -30], [-28, -50, 2, -50], [30, -48, 24, -30], [0, -37, -24, -30]); K.blade(c, [[-23, -31], [0, -37], [23, -31]], 5, '#ffffff44'); K.blade(c, [[10, -38], [24, -56], [40, -54 + S(t * 3) * 3]], 9, '#fff4cf'); }
    c.restore(); c.save(); c.rotate(lean); hand(h1, -1); c.restore();
  };

  // --- El tintero del poema, en el centro del corro. De la pluma sube polvo de oro.
  const well = c => { K.form(c, '#5a3222', [-46, 0], [-62, -36, -48, -70, -26, -80], [26, -80], [48, -70, 62, -36, 46, 0]); K.form(c, '#8a5232', [-46, 0], [-62, -36, -48, -70, -26, -80], [8, -80], [24, -66, 30, -30, 16, 0]); K.blade(c, [[-42, -16], [-46, -44], [-28, -68]], 8, '#c98a58'); D.round(c, -32, -96, 64, 20, 8, '#c98a3c'); D.round(c, -32, -96, 64, 8, 4, '#ffd98a'); D.ellipse(c, 0, -95, 24, 5, '#1c1410'); K.shape(c, [[0, -56], [13, -40], [0, -24], [-13, -40]], GOLD); };
  const plume = (c, t) => { c.save(); c.translate(-4, -92); c.rotate(.06 + S(t * 1.6) * .05); K.form(c, '#fff8e6', [0, 0], [-34, -70, -18, -150, 26, -196], [48, -130, 40, -58, 6, 0]); K.form(c, '#f2d9a0', [6, 0], [40, -58, 48, -130, 26, -196], [26, -130, 20, -60, 3, 0]); for (const [y, x] of [[-62, -20], [-104, -16]]) K.shape(c, [[x - 6, y - 4], [x + 18, y - 16], [x + 4, y + 7]], '#ffe9b8'); K.limb(c, [[2, 4], [8, -90], [25, -190]], 7, 1, '#c98a3c'); c.restore(); };
  const RING = 1480, ring = (c, t) => {
    const N = 6, P = Array.from({ length: N }, (_, i) => { const a = i / N * TAU + t * .5, hop = Math.abs(S(Math.PI * t / BEAT / 2 + i * Math.PI / 2)) * 9; return { i, x: C(a) * 132, y: S(a) * 17 + 2, hop, s: .9 + S(a) * .1, z: S(a) }; });
    const join = (p, q) => [(p.x + q.x) / 2, (p.y + q.y) / 2 - 66 - 14 * S(Math.PI * t / BEAT / 2)];
    const draw = p => { const L = P[(p.i + 1) % N], R = P[(p.i + N - 1) % N], to = q => { const [X, Y] = join(p, q); return [(X - p.x) / p.s, (Y - p.y + p.hop) / p.s]; }, m = [to(L), to(R)].sort((a, b) => a[0] - b[0]); c.save(); c.translate(p.x, p.y - p.hop); c.scale(p.s, p.s); person(c, t + p.i, FOLK[p.i], m[0], m[1], S(Math.PI * t / BEAT / 2 + p.i) * .05, Math.PI * t / BEAT + p.i); c.restore(); };
    const far = P.filter(p => p.z < 0).sort((a, b) => a.z - b.z), near = P.filter(p => p.z >= 0).sort((a, b) => a.z - b.z);
    far.forEach(draw); plume(c, t); well(c); near.forEach(draw);
    for (let i = 0; i < 16; i++) { const f = (t * .32 + i * .618) % 1; D.circle(c, 18 + S(t * 1.4 + i * 2) * (8 + f * 46), -286 - f * 130, 4.4 * (1 - f) * cl(f * 8), i % 3 ? GOLD : CREAM); }
  };
  const barrel = c => { D.round(c, -21, -36, 42, 38, 11, '#7a3f22'); D.round(c, -21, -36, 30, 38, 11, '#a65f33'); for (const y of [-30, -11]) D.round(c, -23, y, 46, 6, 3, '#4b5266'); };
  const lutist = (c, t) => { const f = Math.PI * t / BEAT; barrel(c); c.save(); c.translate(-2, -10); person(c, t, { ...FOLK[3], head: 'pluma', cap: '#8c1c35', a: '#d98a2e', b: '#9a5a1a' }, [-10 + S(f * 2) * 5, -48 + C(f * 2) * 3], [44, -66], S(f / 2) * .05, 0, true); // laúd
    c.save(); c.translate(-2, -48); c.rotate(-.42); K.limb(c, [[14, 0], [56, 0]], 7, 6, '#5a2f1c'); K.limb(c, [[54, 0], [62, 12]], 7, 5, '#3a1c12'); K.form(c, '#7a3f1c', [22, -3], [8, -20, -26, -22, -28, 0], [-26, 22, 8, 20, 22, 3]); K.form(c, '#e0a45a', [20, -2], [8, -16, -22, -18, -24, 0], [-22, 18, 8, 16, 20, 2]); D.circle(c, -2, 0, 5.4, '#5a2f1c'); for (const y of [-2, 1.6]) K.limb(c, [[-18, y], [54, y * .6]], 1.4, 1, '#fff4cf'); c.restore();
    D.circle(c, -10 + S(f * 2) * 5, -48 + C(f * 2) * 3, 5.6, FOLK[3].skin); c.restore(); };
  const drummer = (c, t) => { const f = Math.PI * t / BEAT, q = Math.abs(S(f)), y = -84 - q * 5; person(c, t + 3, { ...FOLK[2], a: '#2f7a72', b: '#1f544e', head: 'cofia', skin: '#ffcda3' }, [-23, y + 4], [25, y + 6], S(f / 2) * .07, f, false); c.save(); c.translate(1, -46 - q * 2); c.rotate(S(f / 2) * .08 + Math.PI / 4); c.scale(.92, .92); D.round(c, -19, -19, 38, 38, 4, '#8a4a24'); D.round(c, -15, -15, 30, 30, 3, '#ffeccb'); K.blade(c, [[-13, -11], [0, -13], [12, -11]], 3, '#ffffff'); c.restore(); for (const k of [-1, 1]) D.circle(c, k * 15, -46 - (k > 0 ? q : 1 - q) * 5, 5.6, '#ffcda3'); }; // adufe, el pandero cuadrado portugués
  const pair = (c, t, i, j) => { const f = Math.PI * t / BEAT / 2, turn = C(f * .5), hop = Math.abs(S(f * 2)) * 7; for (const [k, o] of turn > 0 ? [[-1, FOLK[i]], [1, FOLK[j]]] : [[1, FOLK[j]], [-1, FOLK[i]]]) { const x = k * (17 + 19 * Math.abs(turn)) * Math.sign(turn || 1); c.save(); c.translate(x, -hop); const d = -Math.sign(x), up = [-x * .96, -112], low = [-d * 27, -44 + S(f * 2) * 4]; person(c, t + k, o, d < 0 ? up : low, d < 0 ? low : up, d * .04, f * 2 + k); c.restore(); } };

  // --- Farol de hojalata y guirnaldas de laurel entre los postes del muelle
  const lamp = (c, t, i, s = 1) => { c.save(); c.scale(s, s); c.rotate(S(t * 1.3 + i * 1.7) * .09); D.glow(c, 0, 20, 58, '255,196,96', .5 + S(t * 5 + i * 3) * .05); K.limb(c, [[0, -2], [0, 8]], 2.6, 2.6, '#3a2430'); K.shape(c, [[-11, 13], [0, 4], [11, 13]], '#4a2f38'); D.round(c, -9, 12, 18, 20, 3, '#ffdf8a'); K.form(c, '#ff9a3d', [0, 17 - S(t * 9 + i) * 1.5], [5, 24, 3, 30, 0, 30], [-3, 30, -5, 24, 0, 17 - S(t * 9 + i) * 1.5]); for (const x of [-9, 6]) D.round(c, x, 12, 3, 20, 1, '#4a2f38'); D.round(c, -11, 31, 22, 4, 2, '#4a2f38'); c.restore(); };
  const POSTS = [130, 430, 730, 1030, 1330, 1630], TOP = 236, at = u => [300 * u, 136 * u * (1 - u)], laurel = c => { for (let i = 0; i < 27; i++) { const u = (i + .5) / 27, [x, y] = at(u), k = i % 2 ? 1 : -1; K.blade(c, [[x - 7, y - k], [x + 1, y + k * 6], [x + 10, y + k * 9]], 7.5, i % 2 ? '#3f9a5a' : '#6fc47a'); if (i % 5 === 2) D.circle(c, x, y + 2, 3.6, '#ffcb45'); } }, garland = (c, t, n) => { // el laurel va pintado en la capa; faroles y paños se mueven
    for (const [u, q] of [[.2, 0], [.5, 1], [.8, 2]]) { const [x, y] = at(u); c.save(); c.translate(x, y + 4); lamp(c, t, n * 3 + q); c.restore(); } for (const [u, a, b] of [[.35, '#d8344a', '#a52438'], [.65, '#3f7fc4', '#2c5c96']]) { const [x, y] = at(u), w = S(t * 1.7 + n + u * 9) * 4; K.form(c, a, [x - 9, y + 2], [x + 9, y + 2], [x + 9 + w, y + 24, x + 9 + w, y + 40], [x + w, y + 32], [x - 9 + w, y + 40], [x - 9 + w * .6, y + 22, x - 9, y + 2]); K.form(c, b, [x + 4, y + 2], [x + 9, y + 2], [x + 9 + w, y + 24, x + 9 + w, y + 40], [x + 4 + w, y + 36], [x + 4 + w * .5, y + 20, x + 4, y + 2]); }
  };
  const quay = (c, w, h, t) => {
    POSTS.forEach((x, n) => K.spread(c, w, x + 150, 200, () => { c.translate(-150, h - TOP); garland(c, t, n); }));
    K.spread(c, w, RING, 220, () => { c.translate(0, h - 2); ring(c, t); });
    K.spread(c, w, 1100, 80, () => { c.translate(0, h); lutist(c, t); }); K.spread(c, w, 1200, 70, () => { c.translate(0, h); c.scale(.96, .96); drummer(c, t); });
    K.spread(c, w, 868, 90, () => { c.translate(0, h); pair(c, t, 4, 1); }); K.spread(c, w, 180, 90, () => { c.translate(0, h); pair(c, t + 1.3, 0, 5); }); K.spread(c, w, 520, 90, () => { c.translate(0, h); pair(c, t + 2.1, 2, 3); });
  };

  // --- El río: carabelas engalanadas, Dinamene de vuelta y lucecitas que bajan con la corriente
  const dressed = (c, t, i, s, who) => { // nao con faroles por las jarcias
    if (who) { c.save(); c.translate(-82 * s, -92 * s); c.scale(.54, .54); c.beginPath(); c.rect(-120, -200, 240, 262); c.clip(); K.beloved(c, t, false, true); c.restore(); }
    K.ship(c, s, '#7a4526', '#fff1d6', '#d8344a', '#ffcb45');
    const line = (a, b, n, sag) => { for (let j = 0; j <= n; j++) { const u = j / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u), g = .75 + .25 * S(t * 3 + j * 1.9 + i); D.glow(c, x, y, 15 * s, '255,206,110', .55 * g); D.circle(c, x, y, 3.3 * s, j % 2 ? '#fff0b8' : '#ffc04d'); } };
    line([-100 * s, -70 * s], [-52 * s, -150 * s], 5, 6); line([-52 * s, -150 * s], [8 * s, -190 * s], 4, 8); line([8 * s, -190 * s], [62 * s, -135 * s], 4, 8); line([62 * s, -135 * s], [110 * s, -60 * s], 5, 6);
    c.save(); c.translate(8 * s, -190 * s); K.flag(c, 34 * s, 17 * s, t + i, '#d8344a', '#a52438'); c.restore();
  };
  const river = (c, w, h, t) => {
    const A = c.globalAlpha; for (let i = 0; i < 30; i++) { const a = S(t * (.8 + i % 5 * .17) + i * 2.4); if (a < 0) continue; c.globalAlpha = A * a * .8; const q = 26 + i * 37 % 44; K.glint(c, (i * .618 % 1) * (w - 80) - q * a * .2, h - 84 + i * 29 % 76, q * a, 3.6, i % 3 ? '#ffd98a' : '#9fd6e0'); } c.globalAlpha = A;
    for (const [i, x, y, s, who] of [[1, 640, 52, .8], [2, 180, 46, .98], [3, 1580, 26, 1.22, 1], [4, 1090, 48, .85]]) K.spread(c, w, x + S(t * .12 + i * 2) * 26, 190, () => { for (let j = 0; j < 4; j++) K.glint(c, (-60 + S(t + j * 2) * 12) * s, h - y + 12 + j * 6, 120 * s, 4, '#ffd98a88'); K.afloat(c, 0, h - y, t + i * 2.3, .028, 2.5, () => dressed(c, t, i, s, who), h - y + 8); });
    for (let i = 0; i < 15; i++) K.spread(c, w, (i * 171 + t * 9) % w, 30, () => { const y = h - 20 - i * 23 % 48 + S(t * 1.5 + i) * 1.6, s = .8 + (1 - i * 23 % 48 / 48) * .4; c.translate(0, y); c.scale(s, s); D.glow(c, 0, -8, 24, '255,190,90', .55); K.form(c, '#c9753c', [-10, -3], [10, -3], [6, 5, -6, 5, -10, -3]); K.form(c, '#ffe28a', [0, -15 - S(t * 8 + i) * 1.6], [5, -8, 3, -3, 0, -3], [-3, -3, -5, -8, 0, -15 - S(t * 8 + i) * 1.6]); });
  };

  // --- Fuegos de tinta: una pluma sube escribiendo su rasgo y estalla en letras. Nada se apaga por transparencia: encoge y cae.
  const ABC = 'ABCDEGLMNOPRSTUVÇÃ', TINTS = [[GOLD, CREAM], ['#ff7a6b', '#ffd9b0'], ['#6fe0e0', '#f0ffff'], ['#ffb347', '#fff0c0'], ['#ff9ac8', '#fff0f6']], show = { start: null, last: 0 };
  const EACH = .7, UP = .75, LIFE = 3.3;
  // Las letras salen disparadas con su estela, giran y caen. Tres formas de esparcirse: en dos aros, en palmera que se descuelga y a voleo.
  const SPREAD = [
    (j, r) => j < 14 ? [j / 14 * TAU, 1, 34, 90] : [j / 8 * TAU + .3, .52, 27, 90],
    (j, r) => [-Math.PI / 2 + (j / 21 - .5) * 4.4, .62 + (j % 3) * .24, 26 + j % 3 * 5, 250],
    (j, r) => [j * 2.399, .28 + .85 * Math.sqrt((j + .5) / 22), 24 + r() * 16, 120]
  ];
  const burst = (c, r, u, R, A, B, kind) => {
    const o = 1 - (1 - Math.min(1, u * 1.7)) ** 3, z = 1 - ease((u - .55) / .45); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let j = 0; j < 22; j++) {
      const [a, m, q, g] = SPREAD[kind](j, r), at = v => [C(a) * R * m * v, S(a) * R * m * v * .94 + u * u * g * v], [x, y] = at(o), ch = ABC[r() * ABC.length | 0], spin = r() - .5, tail = Math.max(0, o - .5 * (1 - u)), wide = 6.5 * (1 - u / .6);
      if (wide > 0) K.limb(c, [at(tail * .9), at((tail + o) / 2), at(o * .9)], .5, wide, j % 2 ? A : B);
      c.save(); c.translate(x, y); c.rotate(spin * (.5 + u * 5)); c.scale(z * o, z * o); c.font = `bold ${q}px Georgia, 'Times New Roman', serif`; c.fillStyle = j % 3 ? A : B; c.fillText(ch, 0, 0); c.restore();
    }
  };
  const fires = (c, w, h, t, calm, view) => {
    if (view.hero < 0 || view.hero >= w) return; if (show.start === null || t < show.last || t - show.last > 8) show.start = t; show.last = t;
    const s = calm ? 6.4 : t - show.start, top = Math.max(view.top, h - 900);
    for (let i = Math.max(0, Math.floor((s - LIFE - UP) / EACH)); i * EACH < s; i++) {
      const r = D.rng(i * 13 + 5), a = s - i * EACH; if (a > LIFE + UP) continue; const kind = i % 3, side = i % 2 ? 1 : -1, x = view.hero + side * (70 + r() * 400) - 60, y = top + 92 + r() * Math.max(30, h - 430 - top), R = 82 + r() * 42, [A, B] = TINTS[i * 2 % 5];
      if (a < UP) { const at = q => { const v = 1 - (1 - q) ** 2; return [x + S(q * 9) * 16 * (1 - q), h - 190 + (y - h + 190) * v]; }, k = a / UP, p = [0, .12, .24, .36, .48].map(d => at(Math.max(0, k - d))).reverse(); K.limb(c, p, .5, 6, A); const [X, Y] = at(k); c.save(); c.translate(X, Y); c.rotate(-.35 + S(k * 9) * .25); K.quill(c, 46, CREAM, '#ffd98a', '#c98a3c'); c.restore(); continue; }
      const u = (a - UP) / LIFE; c.save(); c.translate(x, y); if (u < .1) D.glow(c, 0, 0, R * 1.7, '255,240,200', .8 * (1 - u / .1)); D.glow(c, 0, 0, R * 1.5, '255,208,130', .22 * (1 - u)); burst(c, r, u, R, A, B, kind); c.restore();
    }
  };

  // --- Lisboa de noche: la misma ciudad del principio, con las ventanas encendidas
  const LISBOA = G.themes['camoes-lisboa'].layers[1].paint;
  const city = (c, w, h) => {
    LISBOA(c, w, h, D.rng(38)); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, h - 460, 0, h); g.addColorStop(0, 'rgba(30,44,104,.68)'); g.addColorStop(.7, 'rgba(52,58,112,.56)'); g.addColorStop(1, 'rgba(150,88,86,.5)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
    K.panes.forEach(([x, y], i) => { if (i * 7 % 10 > 5) return; D.round(c, x - 1, y - 1, 8, 11, 2, i % 3 ? '#ffd978' : '#ffb84d'); });
    for (const [x, y, r] of [[420, h - 350, 190], [1260, h - 330, 180]]) K.wrap(c, w, x, () => D.glow(c, 0, y, r, '255,190,110', .3));
    c.globalCompositeOperation = 'destination-over'; K.wrap(c, w, 1130, () => { D.circle(c, 0, 322, 40, '#fff6d8'); D.circle(c, -12, 314, 8, '#efe0b4'); D.circle(c, 13, 332, 6, '#efe0b4'); D.glow(c, 0, 322, 130, '255,244,208', .5); }); for (let i = 0; i < 80; i++) D.circle(c, i * 277 % w, 40 + i * 71 % 420, 1.3 + i % 3 * .6, '#fff3d0'); c.globalCompositeOperation = 'source-over';
  };
  const cityLive = (c, w, h, t) => { K.spread(c, w, 465, 70, () => { c.translate(0, h - 440); K.flag(c, 40, 22, t, '#e2574c', '#b83d36'); }); const n = K.panes.length; for (let i = 0; i < 26; i++) { const a = S(t * .9 + i * 2.1); if (a < 0 || !n) continue; const [x, y] = K.panes[(i * 97 + 6) % n]; K.spread(c, w, x + 3, 20, () => D.glow(c, 0, y + 4, 16 * a, '255,214,120', .8)); } };

  const layer = (i, x0, y0, own, more) => ({ ...OLD[i], enter: undefined, live: own, grow: stain(i, x0, y0, own), ...more });
  G.registerTheme('camoes-fiesta', {
    name: 'La fiesta del Tajo', morphFrom: 'camoes-poemas',
    palette: { ink: '#1a1836', sky: ['#14284f', '#2c6480', '#f0b98a'], abyss: '40,30,60', ground: '#8f6a5c', groundDeep: '#33233c', groundMark: '#ffd77a', cap: '#ffeec4', capLight: '#ffffff', capShade: '#b9764a', mist: { color: '96,112,150', alpha: .15 } },
    layers: [
      layer(0, 760, 180, cityLive, { fill: '#35597c', paint: city, live(c, w, h, t, calm, view) { cityLive(c, w, h, t); fires(c, w, h, t, calm, view); } }),
      layer(1, 1700, 60, river, { fill: '#1f4a68', paint(c, w, h) { K.waves(c, w, h, h - 84, 12, 12, '#2c5f80', '#7fb8c8'); K.waves(c, w, h, h - 46, 9, 14, '#24526f', '#5f9ab0'); for (let i = 0; i < 46; i++) K.glint(c, i * 131 % (w - 80), h - 76 + i * 17 % 66, 34 + i * 13 % 40, 3.4, i % 3 ? '#3f7f9c' : '#ffcf8a99'); } }),
      layer(2, RING, 90, quay, { fill: '#6a4d56', floor: K.cobbles(33, ['#4a3444', '#7a5a5e', '#8f6c68', '#5e4450', '#ffd98a44']), paint(c, w, h) {
        for (const x of POSTS) K.wrap(c, w, x, () => { c.save(); c.translate(0, h - TOP); laurel(c); c.restore(); D.round(c, -5, h - TOP - 8, 11, TOP + 8, 4, '#4a2f38'); D.round(c, -5, h - TOP - 8, 5, TOP + 8, 3, '#7a4f4a'); D.circle(c, 0, h - TOP - 12, 8, '#ffcb45'); D.round(c, -13, h - 24, 27, 26, 5, '#5e4450'); });
        D.round(c, 0, h - 9, w, 20, 0, '#6a4d56'); D.round(c, 0, h - 9, w, 4, 0, '#a87f74');
      } })
    ],
    ambient: { count: 34, colors: ['#ffd15c', '#fff4cf', '#ff9aa8'], size: 4.4, fall: 26, drift: -16, shape: 'leaf' },
    light: { color: '255,214,140', radius: 220, alpha: .14 }
  }, 'camoes-poemas');
})(globalThis.G ??= {});
