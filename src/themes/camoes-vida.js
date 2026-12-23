// Vida del fondo en el viaje de Camões: lo que se mueve en cada escenario, además de lo que ya trae el suyo. Va después de todos los camoes-*.
// Tono contemplativo: sin gente, pocas cosas, despacio y con los colores del propio fondo, para que no se confundan con lo que se pisa.
(function (G) {
  const D = G.draw, K = G.camoes, TAU = D.TAU, S = Math.sin, C = Math.cos;
  const layer = (id, i, more) => { const L = G.themes['camoes-' + id].layers; L[i] = { ...L[i], ...more }; }; // copia: hay capas que comparten dos escenarios
  const add = (id, i, ...fns) => { const old = G.themes['camoes-' + id].layers[i].live; layer(id, i, { live: (c, w, h, t, calm, view) => { for (const f of [old, ...fns]) if (f) { c.save(); f(c, w, h, t, calm, view); c.restore(); } } }); };
  const hash = n => { const v = S(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); }, mod = (x, w) => (x % w + w) % w, soft = u => u * u * (3 - 2 * u), fade = (c, a) => { c.globalAlpha *= Math.max(0, Math.min(1, a)); };
  // Algo que ocurre cada `period` segundos y dura `dur`: llama a fn con el avance (0 a 1) y el número de vez.
  const every = (t, period, off, dur, fn) => { const n = Math.floor((t + off) / period), k = (t + off - n * period) / dur; if (k < 1) fn(k, n); };
  // Bandera que ondea desde su asta. L: largo; H: alto.
  const flag = K.flag = (c, L, H, t, col, dark) => { const y = u => S(u * 5 - t * 5) * u * H * .28, edge = (q, d) => { for (let i = 0; i <= 8; i++) { const u = d > 0 ? i / 8 : 1 - i / 8; c.lineTo(u * L, y(u) + q * H * (1 - u * .35)); } }; c.beginPath(); edge(-.5, 1); edge(.5, -1); c.closePath(); c.fillStyle = col; c.fill(); K.blade(c, [[L * .12, y(.12) + H * .3], [L * .5, y(.5) + H * .24], [L * .92, y(.92) + H * .16]], H * .16, dark); };
  // Destellos del agua: aparecen y se apagan cada uno a su aire.
  const sparkle = (n, y0, y1, col, len = 46) => (c, w, h, t) => { const A = c.globalAlpha; for (let i = 0; i < n; i++) { const a = S(t * (.7 + hash(i) * .8) + i * 2.4); if (a <= 0) continue; c.globalAlpha = A * a; const q = len * (.6 + hash(i + 40) * .8), x = (i * .618 % 1) * (w - 90); K.glint(c, x + (1 - a) * q * .3, h - y0 + (y0 - y1) * hash(i + 9), q * a, 3.6, col); } };
  // Salto fuera del agua: el animal sigue un arco y deja ondas al salir y al entrar. fn dibuja mirando a la izquierda.
  const leap = (c, k, span, H, col, fn) => {
    const u = Math.min(1, k * 1.35), x = span / 2 - span * u, y = -H * 4 * u * (1 - u);
    c.save(); c.beginPath(); c.rect(-span, -H * 3, span * 2, H * 3 + 2); c.clip(); c.translate(x, y + H * .22); c.rotate(-Math.atan2(H * 4 * (1 - 2 * u), span) * -.85); fn(); c.restore();
    for (const [x0, k0] of [[span / 2, 0], [-span / 2, .68]]) { const f = (k - k0) / .32; if (f <= 0 || f >= 1) continue; c.save(); fade(c, (1 - f) * .9); for (const q of [1, .6]) K.blade(c, [[x0 - (14 + f * 46) * q, 2 + f * 3], [x0, 6 + f * 5 * q], [x0 + (14 + f * 46) * q, 2 + f * 3]], 5, col); for (const d of [-1, -.3, .5, 1]) D.circle(c, x0 + d * 26 * f, -S(Math.min(1, f * 1.2) * Math.PI) * (20 + 12 * hash(d + 5)), 3 * (1 - f), col); c.restore(); }
  };

  // --- 1. Lisboa: delfines en el Tajo, bandera en el castillo y brillos de sol
  const dolphin = c => { K.form(c, '#3f7393', [-46, 4], [-34, -8, -30, -16, -8, -18], [2, -32, 12, -32], [10, -22, 14, -15], [34, -10, 46, 6], [60, 4, 64, 14], [52, 12, 46, 16], [44, 26, 34, 26], [36, 16, 34, 12], [10, 8, -10, 14, -26, 10], [-38, 10, -46, 4]); K.form(c, '#cfe6ee', [-42, 5], [-28, 2, -6, 8, 20, 6], [4, 12, -14, 13, -26, 9], [-36, 9, -42, 5]); K.form(c, '#2f5c7a', [-12, 6], [-4, 18, 4, 20], [2, 10, 0, 4]); D.circle(c, -29, -3, 2.2, '#1d2b45'); };
  add('lisboa', 1, (c, w, h, t) => {
    K.spread(c, w, 465, 70, () => { c.translate(0, h - 440); flag(c, 40, 22, t, '#e2574c', '#b83d36'); });
  });
  add('lisboa', 2, sparkle(26, 58, 6, '#ffffff'), (c, w, h, t) => { for (const [x, off] of [[260, 1], [1000, 5.2], [1480, 8]]) every(t, 9, off, 1.9, (k, n) => K.spread(c, w, x + hash(n + off) * 180, 160, () => { c.translate(0, h - 22); c.scale(.72, .72); leap(c, k, 150, 62, '#e6f6fc', () => dolphin(c)); })); });

  // --- 2. Plaza: relojes en marcha y pendones colgados entre las ventanas
  add('plaza', 0, (c, w, h, t) => K.spread(c, w, 564, 70, () => { c.translate(0, h - 344); flag(c, 38, 21, t, '#e2574c', '#b83d36'); }));
  add('plaza', 2, (c, w, h, t) => {
    for (let i = 0; i < 12; i++) { const x = 150 * i + 75, [a, b, o] = [['#b8323a', '#8f232e', '#f2c14e'], ['#2f5fa8', '#234a86', '#fff0cf']][i % 2]; if (i % 6 === 3) continue; K.spread(c, w, x, 40, () => { // pendón de paño, con la cruz y dos puntas; las torres quedan libres
      c.translate(0, h - 204); const q = v => S(t * 1.4 + i * 1.3 - v * 1.6) * 5 * v; K.limb(c, [[-17, 0], [17, 0]], 5, 4, '#6b4526'); for (const k of [-1, 1]) D.circle(c, k * 17, 0, 3.4, '#f2c14e');
      K.form(c, a, [-12, 1], [12, 1], [12 + q(.5), 34, 12 + q(1), 70], [q(.8), 58], [-12 + q(1), 70], [-12 + q(.5), 34, -12, 1]); K.form(c, b, [6, 1], [12, 1], [12 + q(.5), 34, 12 + q(1), 70], [6 + q(.9), 64], [6 + q(.5), 34, 6, 1]);
      c.translate(q(.4), 28); for (const v of [0, 1]) { c.save(); c.rotate(v * Math.PI / 2); K.form(c, o, [-1.4, 0], [-3.6, -9], [3.6, -9], [1.4, 0], [3.6, 9], [-3.6, 9]); c.restore(); }
    }); }
    for (const x of [600, 1500]) K.spread(c, w, x, 40, () => { c.translate(0, h - 306); D.circle(c, 0, 0, 21, '#ffffff'); for (let i = 0; i < 12; i++) D.circle(c, S(i * TAU / 12) * 17, C(i * TAU / 12) * 17, i % 3 ? 1 : 1.9, '#8a6a4a'); for (const [a, L, W] of [[t / 12, 10, 5], [t, 15.5, 3.6]]) K.limb(c, [[0, 0], [S(a * TAU / 60) * L, -C(a * TAU / 60) * L]], W, 1.6, '#27213c'); D.circle(c, 0, 0, 2.6, '#27213c'); });
  });

  // --- 3. Rúa: ropa tendida entre las casas y un gato que mira pasar la tarde
  const cat = (c, t) => { // sentado, de cara; origen en las patas
    const col = '#5b4a5c', lit = '#75617a', w = S(t * 1.3), open = K.blink(t, 4); c.beginPath(); K.ribbon(c, [[14, -6], [32, -4], [40 + w * 4, -18], [34 + w * 12, -36]], u => 9 - u * 4); c.fillStyle = col; c.fill();
    K.form(c, col, [-17, 0], [-20, -22, -12, -40, 0, -42], [12, -40, 20, -22, 17, 0]); K.form(c, '#f3e2cf', [-8, 0], [-9, -20, 9, -20, 8, 0]); c.translate(0, -44); c.rotate(S(t * .6) * .12);
    for (const k of [-1, 1]) { const tw = k > 0 ? Math.max(0, S(t * 2.7)) ** 12 * 4 : 0; K.shape(c, [[k * 4, -11], [k * 15 + tw, -25], [k * 17, -3]], col); K.shape(c, [[k * 8, -12], [k * 14 + tw, -20], [k * 14, -7]], '#e0a2a0'); }
    D.ellipse(c, 0, -2, 18, 14.5, col); D.ellipse(c, 0, -9, 9, 5, lit); D.ellipse(c, 0, 5, 8, 5.4, '#f3e2cf'); for (const k of [-1, 1]) if (open) { D.ellipse(c, k * 7.5, -2, 4.4, 5, '#ffe08a'); D.ellipse(c, k * 7.5 + S(t * .5) * 1.4, -2, 2, 4.2, '#27213c'); } else K.blade(c, [[k * 7.5 - 5, -2], [k * 7.5, 1], [k * 7.5 + 5, -2]], 2.6, '#27213c'); K.shape(c, [[-2.6, 2], [2.6, 2], [0, 5]], '#d9706c');
  };
  const WASH = { // prendas; origen en la cuerda
    camisa: (c, a, b) => { K.form(c, a, [-20, 0], [20, 0], [36, 20], [26, 29], [18, 20], [17, 50], [0, 54, -17, 50], [-18, 20], [-26, 29], [-36, 20]); K.form(c, b, [-8, 0], [0, 12, 8, 0]); K.blade(c, [[12, 16], [10, 32], [12, 48]], 5, b); },
    sabana: (c, a, b) => { K.form(c, a, [-27, 0], [27, 0], [30, 30, 25, 58], [10, 53, -4, 61, -26, 56], [-23, 30, -27, 0]); for (const x of [-12, 8]) K.blade(c, [[x, 6], [x + 3, 30], [x - 1, 52]], 5, b); },
    calzas: (c, a, b) => { K.form(c, a, [-15, 0], [15, 0], [17, 48], [4, 50], [0, 16], [-4, 50], [-17, 48]); K.blade(c, [[-13, 5], [0, 7], [13, 5]], 4, b); }
  };
  add('rua', 2, (c, w, h, t) => {
    [[364, 196, 214, 0], [904, 196, 226, 2], [1444, 146, 232, 4]].forEach(([x, L, y, off]) => K.spread(c, w, x, 240, () => {
      const at = u => [L * u, h - y + 60 * u * (1 - u) + S(t * 1.3 + off) * 2]; c.beginPath(); K.ribbon(c, [0, .25, .5, .75, 1].map(at), () => 2.4); c.fillStyle = '#8a5230'; c.fill();
      [['sabana', '#fff6e4', '#ead3b0'], ['camisa', '#e98a73', '#c96650'], ['calzas', '#7fb0d8', '#5a8ab8']].slice(0, L > 150 ? 3 : 2).forEach(([k, a, b], i, all) => { const u = (i + .6) / (all.length + .2), [X, Y] = at(u); c.save(); c.translate(X, Y); c.scale(.86, .86); c.transform(1, 0, S(t * 1.5 + off + i * .9) * .13 + .06, 1, 0, 0); WASH[k](c, a, b); c.fillStyle = '#8a5230'; c.fillRect(-9, -5, 4, 10); c.fillRect(6, -5, 4, 10); c.restore(); });
    }));
    for (const [x, off] of [[459, 0], [1550, 7]]) K.spread(c, w, x, 60, () => { c.translate(0, h - 139); c.scale(.9, .9); cat(c, t + off); });
  });

  // --- 4. El valle seco: matojos que ruedan y un remolino de polvo
  const PAJA = Array.from({ length: 22 }, (_, i) => { const a = hash(i) * 6.3, b = a + 1.7 + hash(i + 20) * 1.4, r = 9 + (i % 4) * 5 + hash(i + 50) * 4; return [[C(a) * r, S(a) * r], [C((a + b) / 2) * r * 1.05, S((a + b) / 2) * r * 1.05], [C(b) * r, S(b) * r]]; });
  const dry = (c, w, h, t) => {
    for (const x0 of [560, 1660]) K.spread(c, w, mod(x0 - t * 9 + S(t * .3) * 50, w), 130, () => { const A = c.globalAlpha; for (let i = 0; i < 30; i++) { const u = i / 29, a = t * 3.4 - u * 9; c.globalAlpha = A * (.26 - u * .17); D.ellipse(c, S(t * .8 + u * 2.6) * 26 * u + C(a) * 6, h - 86 - u * 250, (12 + u * 56) * (1 + S(a * 1.3) * .12), 11 + u * 13, i % 2 ? '#c2a47a' : '#a08059', .05 * S(a)); } c.globalAlpha = A * .75; for (let i = 0; i < 9; i++) { const u = mod(t * .13 + i / 9, 1), a = t * 3.4 + i * 2; K.blade(c, [[C(a) * (12 + u * 46) - 6, h - 86 - u * 260], [C(a) * (12 + u * 46), h - 90 - u * 260], [C(a) * (12 + u * 46) + 7, h - 84 - u * 260]], 4.5, '#8a5f3f'); } });
    for (const [x, v, s, off] of [[700, -52, 1.35, 0], [1700, -39, 1, 2]]) K.spread(c, w, mod(x + v * t, w), 60, () => { const b = Math.abs(S(t * 2.1 + off)); c.translate(0, h - 118 - b * 34 * s); c.scale(s, s); c.rotate(v * t / 24 / s); D.circle(c, 0, 0, 17, '#8a694a66'); PAJA.forEach((p, i) => K.blade(c, p, 4.6, i % 3 ? '#7d5c40' : '#a8825a')); });
  };
  add('seco', 2, dry);

  // --- 5. El paraíso: mariposas entre las flores y agua que cae
  const WINGS = [['#ff9f43', '#c9582c'], ['#6fb6ff', '#2f6fc0'], ['#ffd95e', '#d99426'], ['#f58ac0', '#c04d88']];
  const moths = (c, w, h, t) => { for (let i = 0; i < 11; i++) { const x = 60 + (i * .618 % 1) * (w - 120) + S(t * .37 + i * 1.7) * 60 + S(t * 1.1 + i) * 14, y = h - 150 - hash(i + 7) * 150 + S(t * .53 + i * 2.1) * 34 + S(t * 2.3 + i) * 7, [a, b] = WINGS[i % 4]; K.spread(c, w, x, 30, () => { c.translate(0, y); c.rotate(S(t * .7 + i) * .35); const s = .8 + hash(i) * .35, f = .25 + .75 * Math.abs(S(t * 7 + i * 1.3)); c.scale(s, s); for (const k of [-1, 1]) { c.save(); c.scale(k * f, 1); K.form(c, b, [1, 0], [6, -20, 22, -22, 23, -10], [24, -1, 12, 3, 1, 1]); K.form(c, a, [2, -1], [7, -16, 18, -18, 19, -10], [19, -3, 11, 0, 2, 0]); K.form(c, b, [1, 0], [14, 0, 18, 8, 13, 14], [7, 17, 3, 9, 1, 3]); D.circle(c, 11, 8, 2.6, a); c.restore(); } K.blade(c, [[0, -9], [.6, 0], [0, 10]], 4.4, '#4a2f45'); }); } };
  const falls = (c, w, h, t) => K.spread(c, w, 960, 120, () => { const A = c.globalAlpha; for (let i = 0; i < 9; i++) { const u = mod(t * (.5 + hash(i) * .25) + hash(i + 3), 1), x = -12 + hash(i + 11) * 24; c.globalAlpha = A * S(u * Math.PI) * .9; K.blade(c, [[x, h - 208 + u * 170], [x + 1, h - 190 + u * 170], [x, h - 164 + u * 170]], 4.4, '#ffffff'); } for (let i = 0; i < 6; i++) { const u = mod(t * .32 + i / 6, 1); c.globalAlpha = A * (1 - u) * .5; D.circle(c, (hash(i + 30) - .5) * 50 * (.4 + u), h - 22 - u * 44, 8 + u * 14, '#f4fffb'); } });
  add('paraiso', 1, falls); add('paraiso', 2, moths);
  { // mientras revive el valle, lo seco se desvanece y lo vivo llega poco a poco
    const L = G.themes['camoes-paraiso'].layers, two = L[1].grow, three = L[2].grow;
    layer('paraiso', 1, { grow(c, w, h, g, t, ...r) { c.save(); two(c, w, h, g, t, ...r); c.restore(); if (g > .6) { c.save(); fade(c, (g - .6) / .4); falls(c, w, h, t); c.restore(); } } });
    layer('paraiso', 2, { grow(c, w, h, g, t, ...r) { c.save(); three(c, w, h, g, t, ...r); c.restore(); c.save(); if (g < .3) { fade(c, 1 - g / .3); dry(c, w, h, t); } else if (g > .6) { fade(c, (g - .6) / .4); moths(c, w, h, t); } c.restore(); } });
  }

  // --- 6. El río: farolillos de papel que bajan con la corriente y libélulas entre los juncos
  add('rio', 1, sparkle(18, 66, 10, '#fffdf0', 54), (c, w, h, t) => {
    [[250, .8, 30], [560, 1, 20], [930, .72, 40], [1330, .95, 24], [1640, .78, 36]].forEach(([x, s, y], i) => K.spread(c, w, mod(x - t * (9 + i % 3 * 2), w), 90, () => {
      const f = .75 + S(t * 3.1 + i * 2) * .08 + S(t * 7.3 + i) * .05; c.translate(0, h - 34 - y + S(t * 1.1 + i * 2) * 2); c.scale(s, s); D.glow(c, 0, -14, 62, '255,196,96', f * .7); c.save(); fade(c, .5); for (const k of [0, 1, 2]) K.glint(c, -17 + k * 4 + S(t * 2 + k) * 3, 8 + k * 7, 34 - k * 8, 3.4, '#ffb84a'); c.restore();
      c.rotate(S(t * .9 + i) * .06); K.form(c, '#b3632f', [-24, -4], [-14, 6, 14, 6, 24, -4]); K.form(c, '#ffb653', [-15, -4], [-19, -20, -13, -34], [13, -34], [19, -20, 15, -4]); K.form(c, '#ffe9a8', [-8, -5], [-10, -18, -5, -28], [5, -28], [10, -18, 8, -5]); for (const y of [-34, -6]) D.round(c, -15, y - 2, 30, 4, 2, '#c9772f'); }));
  });
  add('rio', 2, (c, w, h, t) => { for (let i = 0; i < 4; i++) { // quieta un momento y sale disparada a otro junco
    const q = t / 3.4 + i * .37, n = Math.floor(q), u = soft(Math.min(1, (q - n) * 4.5)), p = m => [hash(m * 3.1 + i) * 240, h - 130 - hash(m * 7.7 + i) * 90], A = p(n - 1), B = p(n), X = A[0] + (B[0] - A[0]) * u, Y = A[1] + (B[1] - A[1]) * u + S(t * 2 + i) * 4;
    K.spread(c, w, 120 + i * 440 + X, 40, () => { c.translate(0, Y); c.scale(B[0] < A[0] ? .85 : -.85, .85); c.save(); fade(c, .62); for (const [a, k] of [[-.5, 1], [.35, -1]]) { c.save(); c.rotate(a + S(t * 38 + i) * .22 * k); K.form(c, '#ffffff', [0, -2], [-5, -18, -3, -30, 2, -33], [8, -28, 6, -14, 2, -2]); c.restore(); } c.restore(); K.limb(c, [[-3, 0], [14, -1], [32, 2]], 6, 2.4, '#2f8f8a'); D.ellipse(c, -3, -1, 6.5, 5, '#2f8f8a'); D.circle(c, -9, -1.5, 4, '#1f5f66'); });
  } });

  // --- 7. Fuego: las llamas arden de verdad y se llevan páginas al aire
  const flame = (c, H, W, cols, t, n) => cols.forEach((col, i) => { const k = 1 - i * .28, f = 1 + S(t * (3.1 + hash(n) * 1.6) + n * 2.1 + i) * .1 + S(t * 7.3 + n) * .04, b = S(t * 2.3 + n * 1.3) * W * .24 + S(t * 5.1 + n) * W * .08, y = H * k * f; c.beginPath(); c.moveTo(-W * k, 6); c.bezierCurveTo(-W * k * 1.1, -y * .4, -W * k * .2 + b * .3, -y * .5, W * k * .1 + b, -y); c.bezierCurveTo(W * k * .3 + b * .5, -y * .6, W * k * 1.1, -y * .4, W * k, 6); c.closePath(); c.fillStyle = col; c.fill(); });
  const page = (c, t, i) => { const f = C(t * 1.7 + i * 2); c.rotate(S(t * .8 + i) * .5); c.scale(.35 + .65 * Math.abs(f), 1); const o = g => [[-17 + g, 22 - g], [-18 + g, -20 + g], [-6, -24 + g], [3, -19 + g], [12, -25 + g], [18 - g, -14 + g], [17 - g, 8], [12 - g, 23 - g]]; K.shape(c, o(-3), '#ff8a2e'); K.shape(c, o(0), '#5a2a20'); K.shape(c, o(4), f > 0 ? '#e6c78f' : '#cda86c'); for (const y of [-10, -3, 4, 11]) K.glint(c, -10, y, 18, 2.2, '#8f5a3a'); };
  layer('fuego', 1, { stay: true, paint(c, w, h) { c.fillStyle = '#5a1f22'; c.fillRect(0, h - 10, w, 16); }, live(c, w, h, t) {
    [[180, 0], [560, 1], [900, 2], [1290, 3], [1640, 4]].forEach(([x, i]) => { const u = mod(t * .075 + i * .23, 1); K.spread(c, w, x + S(t * .7 + i * 2) * 40 - u * 60, 50, () => { fade(c, Math.min(1, u * 8, (1 - u) * 3) * .9); c.translate(0, h - 60 - u * 500); c.scale(1 - u * .35, 1 - u * .35); page(c, t, i); }); });
    for (let i = 0; i < 20; i++) K.spread(c, w, i * 90, 90, () => { c.translate(0, h); flame(c, 90 + hash(i + 70) * 100, 56, ['#a8322a', '#cf4c2c'], t * .8, i); });
  } });
  add('fuego', 2, (c, w, h, t) => { for (let i = 0; i < 16; i++) K.spread(c, w, 86 + i * 113, 50, () => { c.translate(0, h - 8); flame(c, 34 + hash(i + 12) * 38, 19, ['#e8432e', '#ff8a2e', '#ffd34d'], t * 1.2, i + 40); }); });

  // --- 8. Mar embravecido: el oleaje avanza y, a ratos, asoma la cola de un monstruo marino
  const roll = (n, y, amp, col, foam, v, bob) => (c, w, h, t) => { const x = mod(-v * t, w), m = c.getTransform(), a = -m.e / m.a, W = c.canvas.width / m.a; c.translate(0, S(t * .9 + n) * bob); for (const k of [x - w, x]) if (k + w > a && k < a + W) { c.save(); c.translate(k, 0); K.waves(c, w + .5, h + 20, h - y, n, amp * (1 + S(t * .7 + n) * .08), col, foam); c.restore(); } };
  const base = (col, H) => (c, w, h) => { c.fillStyle = col; c.fillRect(0, h - H, w, H + 6); };
  const COLA = [[52, 44], [60, -26], [40, -92], [-8, -122], [-54, -106], [-90, -116], [-108, -158]];
  const tail = (c, k, t) => { // solo la cola: sale del agua, se enrosca, da un coletazo y vuelve a hundirse
    const u = soft(Math.min(1, k * 3.2, (1 - k) * 3.2)), at = v => { // curva suave por COLA, que ondula más cuanto más cerca de la punta
      const f = Math.min(COLA.length - 1.001, v * (COLA.length - 1)), n = Math.floor(f), q = f - n, p = m => COLA[Math.max(0, Math.min(COLA.length - 1, m))], g = d => .5 * (2 * p(n)[d] + (p(n + 1)[d] - p(n - 1)[d]) * q + (2 * p(n - 1)[d] - 5 * p(n)[d] + 4 * p(n + 1)[d] - p(n + 2)[d]) * q * q + (3 * p(n)[d] - p(n - 1)[d] - 3 * p(n + 1)[d] + p(n + 2)[d]) * q * q * q);
      return [g(0) + S(t * 2 - v * 3.4) * 20 * v, g(1) + S(t * 1.7 - v * 3 + 1) * 13 * v]; }, N = 12, P = Array.from({ length: N + 1 }, (_, i) => at(i / N)), wide = v => 44 * (1 - v) ** .75 + 7;
    c.beginPath(); c.rect(-200, -280, 400, 282); c.clip(); c.translate(0, 235 * (1 - u));
    for (let i = 1; i < 14; i++) { const v = i / 15, [x, y] = at(v), [x1, y1] = at(v + .02), l = Math.hypot(x1 - x, y1 - y), nx = (y1 - y) / l, ny = -(x1 - x) / l, W = wide(v) / 2 - 2, H = 20 * (1 - v * .6); K.form(c, '#c4574a', [x + nx * -W - ny * -8, y + ny * -W - nx * 8], [x - nx * (W + H * .5) - ny * 2, y - ny * (W + H * .5) + nx * 2, x - nx * (W + H) + ny * 9, y - ny * (W + H) - nx * 9], [x - nx * W + ny * -9, y - ny * W + nx * 9]); } // cresta de púas
    const [ex, ey] = P[N], [fx, fy] = at(.93); c.save(); c.translate(ex, ey); c.rotate(Math.atan2(ey - fy, ex - fx)); c.scale(.82, .82); K.form(c, '#c4574a', [-10, 0], [2, -8, 4, -30, -8, -44], [26, -38, 40, -20, 56, 0], [40, 20, 26, 38, -8, 44], [4, 30, 2, 8, -10, 0]); for (const q of [-1, 1]) K.blade(c, [[2, q * 4], [16, q * 12], [18, q * 28]], 4, '#8f3a3c'); c.restore(); // remate en punta de lanza
    c.beginPath(); K.ribbon(c, P, wide); c.fillStyle = '#1b5a55'; c.fill(); c.beginPath(); K.ribbon(c, P.map(([x, y], i) => { const v = i / N, [x1, y1] = at(v + .02), l = Math.hypot(x1 - x, y1 - y), W = wide(v) * .27; return [x + (y1 - y) / l * W, y - (x1 - x) / l * W]; }), v => wide(v) * .4); c.fillStyle = '#7fc0a0'; c.fill();
    for (let i = 1; i < 11; i++) { const v = i / 12, [x, y] = at(v), [x1, y1] = at(v + .02), l = Math.hypot(x1 - x, y1 - y), nx = (y1 - y) / l, ny = -(x1 - x) / l, W = wide(v) / 2; K.blade(c, [[x + nx * W * .1, y + ny * W * .1], [x + nx * W * .5, y + ny * W * .5 + 1.5], [x + nx * W * .92, y + ny * W * .92]], 3, '#3f8a78'); D.circle(c, x - nx * W * .45, y - ny * W * .45, W * .16, '#2f7a70'); }
  };
  { const sea = G.themes['camoes-mar'].layers, nao = sea[1].live, back = roll(7, 120, 70, '#3f8f9c', '#cfeaf2', 16, 5), mid = roll(6, 74, 84, '#2c7a8c', '#dff4f7', 26, 7), near = roll(5, 34, 104, '#1d5f78', '#eefbff', 40, 8), front = roll(8, 4, 56, '#17496a', '#8fd0e4', 54, 5), all = (...f) => (c, ...r) => { for (const g of f) { c.save(); g(c, ...r); c.restore(); } };
    layer('mar', 1, { stay: true, paint: base('#3f8f9c', 100), live: all(back, nao, (c, w, h, t) => { for (const [x, off] of [[420, 3], [1220, 11]]) every(t, 17, off, 5, (k, n) => K.spread(c, w, x + hash(n + off) * 200, 150, () => { c.translate(0, h - 74); c.scale(1.35, 1.35); tail(c, k, t); })); }) });
    layer('mar', 2, { stay: true, paint: base('#2c7a8c', 54), live: mid }); layer('mar', 3, { stay: true, paint: base('#17496a', 8), live: all(near, front) }); }

  // El viento de la tormenta: rachas de espuma y lluvia que cruzan la pantalla. La regla es la de src/core/traps.js; aquí solo se ve.
  const gale = (c, P, w, h, t, k, dir) => { const A = c.globalAlpha; for (let i = 0; i < 26; i++) {
    const v = 820 + i * 137 % 460, L = 110 + i * 67 % 170, span = w + 2 * L, q = (i * 271 + t * v) % span, x = dir < 0 ? w + L - q : q - L, y = h - 24 - (i * 149 % Math.max(200, h - 40)), b = S(t * 4 + i) * 7, low = i % 3 === 0;
    c.globalAlpha = A * k * (low ? .62 : .4); K.blade(c, [[x, y + 12], [x - dir * L * .45, y + b], [x - dir * L, y - 16 + b]], low ? 7 : 4.5, low ? '#eefbff' : '#bcdcea'); if (low) for (const m of [0, 1, 2]) D.circle(c, x + dir * (10 + m * 13), y + 13 + S(t * 9 + i + m) * 6, 3.4 - m * .8, '#eefbff');
  } c.globalAlpha = A; };
  for (const id of ['mar', 'calma']) { const T = G.themes['camoes-' + id]; T.entities = { ...T.entities, wind: gale }; }

  // --- 9. Mar en calma: estrellas que titilan, alguna fugaz, y la luna en el agua
  add('calma', 0, (c, w, h, t) => { const A = c.globalAlpha; for (let i = 0; i < 30; i++) { const a = S(t * (.6 + hash(i) * 1.1) + i * 3); if (a > .1) { c.globalAlpha = A * a; const x = (i * .618 % 1) * w, y = 190 + hash(i + 60) * 300, r = 5 + hash(i + 5) * 6; K.blade(c, [[x - r, y], [x, y + .1], [x + r, y]], 2.4, '#ffffff'); K.blade(c, [[x, y - r], [x + .1, y], [x, y + r]], 2.4, '#ffffff'); } }
    c.globalAlpha = A; for (const [x, off] of [[620, 2], [370, 7]]) every(t, 11, off, 1.3, (k, n) => K.spread(c, w, x + hash(n + off) * 260, 320, () => { const q = soft(k), X = 120 - q * 300, Y = 285 + hash(n) * 50 + q * 110; fade(c, S(Math.PI * k)); K.limb(c, [[X, Y], [X + 60, Y - 22], [X + 130, Y - 48]], 6, .6, '#fff4d0'); D.glow(c, X, Y, 26, '255,248,220', .9); })); });
  add('calma', 1, (c, w, h, t) => K.spread(c, w, 1325, 140, () => { const A = c.globalAlpha; for (let i = 0; i < 9; i++) { const a = .5 + .5 * S(t * 1.4 + i * 1.9), q = 50 + hash(i) * 110; c.globalAlpha = A * a * .9; K.glint(c, -q / 2 + S(t * .8 + i) * 16, h - 108 + i * 11, q, 4.4, '#fffbe6'); } }));
  add('calma', 2, sparkle(16, 62, 8, '#e6ecff', 60));

  // --- 10. Poemas: una pluma escribe en el aire un rasgo que se deshace, y la bandera de Lisboa vuelve a ondear
  const RASGO = Array.from({ length: 61 }, (_, i) => { const u = i / 60; return [-150 + u * 300 - S(u * TAU * 3) * 34, C(u * TAU * 3) * 26 * (1 - u * .4) - 26]; });
  add('poemas', 0, (c, w, h, t) => {
    K.spread(c, w, 745, 70, () => { c.translate(0, h - 385); flag(c, 38, 20, t, '#b5523c', '#8f3c2c'); });
    for (const [x, y, off] of [[575, 312, 0], [66, 345, 6]]) every(t, 12, off, 9, (k, n) => K.spread(c, w, x, 260, () => {
      const u = Math.min(1, k / .55), m = Math.max(2, Math.floor(u * 60)), out = k > .7 ? 1 - (k - .7) / .3 : 1; c.translate(0, y); c.scale(.8, .8); c.save(); fade(c, out * .85); c.beginPath(); K.ribbon(c, RASGO.slice(0, m + 1).filter((_, i) => i % 2 === 0 || i === m), v => 2 + 4 * Math.abs(S(v * m * .16))); c.fillStyle = '#5c3f26'; c.fill(); c.restore();
      const [X, Y] = RASGO[m], lift = Math.max(0, (k - .55) / .45); c.save(); fade(c, Math.min(1, k * 12, (1 - k) * 4)); c.translate(X + lift * 60, Y - lift * 70); c.rotate(.5 + S(t * 6) * .05 * (1 - lift) + lift * .3); K.quill(c, 74, '#fffaf0', '#d9bf8a', '#a3804a'); c.restore();
    }));
  });

  // Lo que está sujeto a un edificio (banderas, relojes, pendones, ropa, el gato) se va con él, igual que ha estado: no se desvanece antes.
  for (const [id, i] of [['lisboa', 1], ['plaza', 0], ['plaza', 2], ['rua', 2], ['fuego', 2], ['poemas', 0]]) layer(id, i, { stay: true });

  // --- Niebla entre el fondo y el plano de juego: el aire de cada escena, claro de día y de un tono medio de su gama de noche
  for (const [id, color, alpha] of [
    ['lisboa', '232,244,250', .36], ['plaza', '255,240,212', .44], ['rua', '255,226,178', .44], ['seco', '240,226,200', .44], ['paraiso', '232,250,226', .44], ['rio', '255,236,196', .4],
    ['fuego', '214,150,96', .34], ['mar', '104,146,178', .42], ['calma', '112,130,196', .4], ['letras', '238,222,184', .46], ['poemas', '242,228,194', .46]
  ]) { const T = G.themes['camoes-' + id]; T.palette = { ...T.palette, mist: { color, alpha } }; }
})(globalThis.G ??= {});
