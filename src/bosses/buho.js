// El búho del sueño de la razón: nace de la tinta que cubre la fachada. Enemigo final de Goya. Solo dibujo; las reglas están en src/core/boss.js.
// Cada golpe enciende una de las ocho velas de la barra. Origen de cada función: el punto de apoyo en el suelo, salvo glob y shot (centro).
(function (G) {
  const D = G.draw, K = G.trazo, S = G.goya, I = '#17120f', I2 = '#2e2521', I3 = '#54463d', W = '#efe2c4', W2 = '#b9a684', E1 = '#ff6a1e', E2 = '#ffb52e', GOLD = '#ffcb45', GOLD2 = '#e0922a', GOLD3 = '#fff0b0';
  // Posturas. w: giro de las alas; len: su largo; tip: brasa en las puntas; y: altura del cuerpo; low: 1 aplastado al dormir; tilt: cabeza; beak: pico abierto; lid: párpados; legs: garras; near: giro de más del ala delantera
  const KEYS = ['w', 'len', 'tip', 'y', 'low', 'tilt', 'beak', 'lid', 'legs', 'near'], POSES = {
    idle: { w: -.1, len: 268, tip: 1, y: -88, low: 0, tilt: 0, beak: .05, lid: 0, legs: 1, near: 0 },
    inhale: { w: .32, len: 236, tip: 1, y: -76, low: 0, tilt: .12, beak: .35, lid: .2, legs: 1, near: .2 },
    spit: { w: -.3, len: 282, tip: 1, y: -98, low: 0, tilt: -.1, beak: 1, lid: 0, legs: 1, near: -.35 },
    raise: { w: -.95, len: 276, tip: 1, y: -112, low: 0, tilt: -.06, beak: .2, lid: 0, legs: 1, near: 0 },
    slam: { w: .62, len: 286, tip: 1, y: -58, low: 0, tilt: .1, beak: .8, lid: 0, legs: 1, near: .1 },
    hands: { w: -.55, len: 276, tip: 1, y: -104, low: 0, tilt: 0, beak: 1, lid: 0, legs: 1, near: 0 },
    rest: { w: 1.12, len: 150, tip: 0, y: 16, low: 1, tilt: -.16, beak: 0, lid: 1, legs: 0, near: 0 }
  };
  const pluma = (c, L, hot = 1) => { // pluma negra con la punta en brasa. Origen: la punta; crece hacia arriba
    if (hot) D.glow(c, 0, -L * .3, L * .8, '255,150,60', .55);
    K.form(c, E1, [0, 4], [-L * .3, -L * .3, -L * .22, -L * .8, L * .04, -L * 1.02], [L * .26, -L * .8, L * .26, -L * .34, 0, 4]);
    K.form(c, I, [0, -L * .12], [-L * .2, -L * .36, -L * .16, -L * .76, L * .04, -L], [L * .2, -L * .76, L * .19, -L * .4, 0, -L * .12]);
    for (const [u, k] of [[.36, -1], [.52, 1], [.66, -1]]) K.blade(c, [[k * L * .02, -L * u], [k * L * .1, -L * (u + .09)], [k * L * .15, -L * (u + .1)]], L * .045, W2);
    K.limb(c, [[0, -L * .05], [L * .01, -L * .5], [L * .05, -L * 1.16]], L * .03, L * .045, W2);
  };

  // o: { t, v: postura, hurt: 0 a 1, look: -1 a 1, melt: 0 a 1 al deshacerse, rise: 0 a 1 al aparecer }. Mira a la izquierda.
  function draw(c, o) {
    const { t, hurt = 0, melt = 0, rise = 1 } = o, p = Object.fromEntries(KEYS.map((k, i) => [k, o.v[i]])), awake = 1 - p.low, b = Math.sin(t * 2.4) * 8 * awake;
    c.save(); D.ellipse(c, 0, 3, (120 + 45 * p.low) * (1 - melt), 11, 'rgba(10,8,12,.5)');
    if (melt >= .98) return c.restore();
    if (melt > 0) { D.glow(c, 0, -190, 300, '255,214,90', .9 * Math.sin(Math.PI * Math.min(1, melt * 1.1))); c.globalAlpha *= 1 - melt ** 2; c.translate(0, -70 * melt); c.scale(1 - melt * .55, 1 - melt * .55); }
    if (hurt > 0) c.translate(Math.sin(t * 70) * 7 * hurt, 0);
    c.translate(0, -((1 - rise) ** 2) * 620); const s = o.narrow ? .68 : .78; c.scale(s * (1 + .08 * p.low), s * (1 - .2 * p.low)); c.translate(0, p.y / s + b);
    const wing = (k, more) => { // abanico de plumas afiladas, con la punta en brasa
      const n = 8, L = p.len * (k > 0 && o.narrow ? .46 : 1), sleep = p.low; c.save(); c.translate(k * 58, -196); c.scale(k, 1); c.rotate(p.w + more + Math.sin(t * 2.4 + k * .3) * .08 * awake); const fold = 1 - .5 * sleep, len = i => L * (1 - Math.abs(i - 1.6) * .075), a = i => (-.36 + i * .185) * fold;
      if (p.tip > .02) for (let i = 0; i < n; i++) { const l = len(i) * (.88 + .12 * p.tip); c.save(); c.rotate(a(i)); K.form(c, E1, [20, -8], [l * .5, -31, l * .92, -20, l + 16 * p.tip, 5], [l * .84, 26, l * .4, 28, 20, 18]); K.form(c, E2, [l * .6, -14], [l * .8, -18, l * .95, -6, l + 8 * p.tip, 5], [l * .9, 14, l * .7, 17, l * .6, 15]); c.restore(); }
      for (let i = n - 1; i >= 0; i--) { const l = len(i) * .88; c.save(); c.rotate(a(i)); K.form(c, i % 2 ? I2 : I, [10, -12], [l * .5, -30, l * .9, -17, l, 4], [l * .84, 22, l * .4, 25, 10, 20]); K.blade(c, [[l * .3, -5], [l * .6, -5], [l * .92, 3]], 5, I3); for (const u of [.42, .58, .74]) K.blade(c, [[l * u, -12], [l * u + 11, 1], [l * u + 5, 13]], 4, sleep > .5 ? I3 : W2); c.restore(); }
      for (let i = 5; i >= 0; i--) { const l = L * .46; c.save(); c.rotate((-.4 + i * .24) * fold); K.form(c, i % 2 ? '#43372f' : I2, [0, -10], [l * .5, -25, l * .9, -15, l, 2], [l * .8, 18, l * .4, 20, 0, 16]); K.blade(c, [[l * .5, -4], [l * .72, -3], [l * .95, 2]], 4, W2); c.restore(); }
      K.form(c, I, [-26, -20], [10, -44, 90, -44, 130, -22], [90, -10, 30, 20, -10, 30]); K.blade(c, [[4, -24], [50, -36], [112, -24]], 7, I3); c.restore(); };
    wing(1, 0); wing(-1, p.near);
    if (p.legs > .3) K.form(c, I2, [-30, -40], [-52, 0, -44, 26], [-22, 16, -14, 30], [0, 14, 12, 32], [22, 14, 44, 26], [50, 0, 30, -40]); // cola
    K.form(c, I, [-84, -160], [-100, -90, -62, -26, 0, -22], [62, -26, 100, -90, 84, -160], [80, -230, -80, -230, -84, -160]); K.form(c, '#5b4a3c', [-58, -156], [-66, -90, -40, -38, 0, -36], [40, -38, 66, -90, 58, -156]);
    for (let r = 0; r < 5; r++) for (let i = -2 + (r % 2) * .5; i <= 2; i++) { const q = 1 - r * .13, x = i * 24 * q, y = -146 + r * 23; K.form(c, r % 2 ? W : W2, [x - 9, y], [x - 8, y + 14, x, y + 22], [x + 8, y + 14, x + 9, y], [x, y + 6, x - 9, y]); K.blade(c, [[x, y + 4], [x + 1, y + 11], [x, y + 19]], 2.6, I2); }
    if (p.legs > .02) for (const k of [-1, 1]) { c.save(); c.translate(0, -34); c.scale(1, p.legs); c.translate(0, 34); K.form(c, '#6b4a2a', [k * 22 - 13, -34], [k * 22 - 13, -14, k * 24 - 9, -2], [k * 24 + 9, -2], [k * 22 + 14, -14, k * 22 + 13, -34]); for (const q of [-1, 0, 1]) { c.save(); c.translate(k * 24 + q * 9, 0); c.rotate(-q * .45); K.form(c, W, [-5.5, -4], [-8, 14, -3, 24, 2, 32], [5, 20, 7, 8, 5.5, -4]); K.blade(c, [[-2, 0], [-2, 12], [1, 24]], 2.6, W2); c.restore(); } c.restore(); }
    c.save(); c.translate(0, -222 + 26 * p.low); c.rotate(p.tilt + Math.sin(t * 1.4) * .03 * p.low); // cabeza
    for (const k of [-1, 1]) { K.form(c, I, [k * 26, -40], [k * 46, -74, k * 66, -96, k * 92, -112], [k * 92, -78, k * 88, -44, k * 74, -16]); K.form(c, '#7a4a2a', [k * 48, -50], [k * 60, -76, k * 72, -88, k * 84, -98], [k * 84, -74, k * 78, -52, k * 68, -36]); }
    K.form(c, I, [-94, -4], [-98, -62, -46, -70, 0, -52], [46, -70, 98, -62, 94, -4], [90, 48, 44, 62, 0, 62], [-44, 62, -90, 48, -94, -4]);
    const pain = hurt > .25 && melt === 0, dy = (o.look || 0) * 8;
    for (const k of [-1, 1]) { const x = k * 38; D.ellipse(c, k * 41, -2, 46, 48, W2, k * .12); D.ellipse(c, k * 41, -3, 41, 43, W, k * .12); for (let i = 0; i < 15; i++) { const a = i / 15 * D.TAU; K.blade(c, [[k * 41 + Math.cos(a) * 29, -3 + Math.sin(a) * 30], [k * 41 + Math.cos(a) * 34, -3 + Math.sin(a) * 36], [k * 41 + Math.cos(a) * 39, -3 + Math.sin(a) * 42]], 3.2, I3); }
      if (pain) { D.circle(c, x, 0, 27, '#8d7a62'); for (const q of [-1, 1]) K.limb(c, [[x - k * 18, 2], [x - k * 2, q * 7 + 1], [x + k * 19, q * 15]], 8, 3, I); continue; }
      D.circle(c, x, 0, 28, I); D.circle(c, x, 0, 24, E1); D.circle(c, x, -1, 20, E2); D.ellipse(c, x - 5, 2 + dy, 9.5, 12.5, I); D.circle(c, x - 9, -5 + dy, 4.4, '#ffffff');
      if (p.lid > .02) { c.save(); D.circle(c, x, 0, 28.5); c.clip(); D.round(c, x - 30, -32, 60, 6 + 58 * p.lid, 0, '#8d7a62'); D.ellipse(c, x, -32 + 58 * p.lid - 18, 25, 20, '#a8957a'); c.restore(); if (p.lid > .6) K.blade(c, [[x - 24, 5], [x, 17], [x + 24, 5]], 7, I); }
      if (p.lid < .6) { K.form(c, I, [k * 4, -4], [k * 14, -26, k * 40, -40, k * 76, -40], [k * 56, -26, k * 34, -16, k * 4, -4]); K.blade(c, [[k * 12, -20], [k * 34, -34], [k * 64, -39]], 5, I3); } }
    if (p.beak > .1) { K.form(c, '#4a0f16', [-13, 14], [-14, 30 + 26 * p.beak, 8, 30 + 26 * p.beak, 12, 14]); K.form(c, '#b98328', [-9, 26 + 12 * p.beak], [-6, 44 + 22 * p.beak, 0, 46 + 22 * p.beak, 6, 26 + 12 * p.beak], [0, 34 + 14 * p.beak, -9, 26 + 12 * p.beak]); }
    K.form(c, '#4a3a20', [-17, 2], [-15, -14, 15, -14, 17, 2], [18, 26, 6, 40, -3, 52], [-10, 40, -19, 24, -17, 2]); K.form(c, '#d9a441', [-14, 2], [-12, -11, 10, -11, 12, 1], [12, 22, 3, 36, -3, 46], [-9, 36, -16, 22, -14, 2]); K.blade(c, [[-7, 0], [-9, 16], [-4, 32]], 5, '#ffe09a'); c.restore();
    if (p.low > .6) { c.save(); c.globalAlpha *= p.low; if (o.dir > 0) c.scale(-1, 1); for (let i = 0; i < 3; i++) { const f = (t * .4 + i / 3) % 1, z = 20 + f * 34, q = z / 2, g = c.globalAlpha; c.save(); c.globalAlpha = g * Math.sin(Math.PI * f); c.translate((84 + f * 80) * (o.dir > 0 ? -1 : 1), -270 - f * 110); c.rotate(.14); K.shape(c, [[-q * .5, -q * .6], [q * .5, -q * .6], [q * .5, -q * .36], [-q * .14, q * .36], [q * .5, q * .36], [q * .5, q * .6], [-q * .5, q * .6], [-q * .5, q * .36], [q * .12, -q * .36], [-q * .5, -q * .36]], W); c.restore(); } c.restore(); }
    c.restore();
  }

  // Barra de vida: ocho velas. cover: lo que queda por encender de cada una, de 0 a 1.
  function bar(c, cover, t) {
    const w = 520; D.round(c, -w / 2 - 16, -42, w + 32, 84, 14, '#0d0b1e'); D.round(c, -w / 2 - 8, -34, w + 16, 68, 10, '#4a3a2c'); D.round(c, -w / 2 - 8, -34, w + 16, 6, 3, '#d99a2b');
    D.round(c, -w / 2 - 2, 20, w + 4, 11, 5, '#8a5a14'); D.round(c, -w / 2 - 2, 19, w + 4, 7, 4, '#ffd873');
    cover.forEach((q, i) => { const x = -w / 2 + 38 + i * (w - 76) / 7, lit = 1 - q; D.round(c, x - 14, 14, 28, 7, 3, '#d99a2b'); S.candle(c, x, 15, 27, t + i * 1.7, 0, 1, lit > .5 ? undefined : ['#8d8290', '#6b6072']); if (lit > .05) { D.glow(c, x, -18, 44, '255,196,90', .65 * lit); S.flame(c, x, -16, .78 * lit * (1 + .8 * Math.sin(Math.PI * lit)), t + i * 1.7); } });
  }

  const palmatoria = (c, t, glow = 1) => { // palmatoria de oro con la vela encendida: da el poder
    if (glow) { D.glow(c, 0, -56, 112, '255,214,90', .85 * glow); for (let i = 0; i < 10; i++) { const a = i * D.TAU / 10 + t * .35, r = i % 2 ? 82 : 68; K.limb(c, [[Math.cos(a) * 52, -56 + Math.sin(a) * 52], [Math.cos(a) * r, -56 + Math.sin(a) * r]], 7, .8, i % 2 ? GOLD : GOLD3); } }
    K.form(c, '#a85c17', [24, -10], [40, -34, 60, -22, 46, -6], [40, 0, 30, -2, 24, -4]); K.form(c, GOLD, [26, -9], [40, -27, 52, -19, 42, -8], [36, -4, 30, -5, 26, -5]); K.form(c, '#a85c17', [33, -11], [40, -20, 46, -15, 39, -10]); // asa
    D.ellipse(c, 0, -5, 36, 8, '#a85c17'); D.ellipse(c, 0, -8, 36, 8, GOLD2); D.ellipse(c, 0, -10, 31, 6, GOLD); K.glint(c, -26, -10, 40, 3, '#fff8dc'); D.round(c, -12, -27, 24, 18, 4, GOLD2); D.round(c, -12, -27, 15, 18, 4, GOLD); D.round(c, -15, -30, 30, 6, 3, GOLD3); S.candle(c, 0, -28, 34, t, 1, 1.05);
  };
  const flame = (c, x, y, s, t = performance.now() / 1000) => { // llama a ras de suelo, hacia la izquierda, con el viento del aletazo
    c.save(); c.translate(x, y); c.scale(s, s); D.glow(c, 0, -26, 95, '255,150,60', .65); const q = Math.sin(t * 19) * 5;
    for (const [k, col] of [[1.12, '#c9301a'], [1, E1], [.68, E2], [.38, GOLD3]]) K.form(c, col, [-46 * k, 2], [-52 * k, -26 * k, -34 * k, -50 * k + q, -10 * k + q, -62 * k], [-16 * k, -44 * k, 0, -40 * k, 8 * k, -34 * k], [20 * k, -30 * k, 36 * k, -40 * k - q, 62 * k, -46 * k - q], [46 * k, -28 * k, 58 * k, -14 * k, 84 * k, 2]);
    for (const [a, b, l] of [[40, -66, 90], [70, -30, 110], [30, -88, 70], [80, -12, 80]]) K.blade(c, [[a, b], [a + l * .5, b - 7], [a + l, b + 3]], 5, '#ffffffb0'); c.restore();
  };
  const stain = (c, x, y, k = 1) => { D.ellipse(c, x, y + 2, 58 * k, 9 * k, I); D.ellipse(c, x, y + 2, 40 * k, 6 * k, '#7a2a14'); };
  const gate = (c, x, y, h, t) => { // cortina de tinta que chorrea
    for (const [d, w, col, u] of [[-13, 17, I2, .92], [12, 18, I2, .97], [0, 24, I, 1]]) K.form(c, col, [x + d - w * .7, y - h], [x + d + w * .7, y - h], [x + d + w * .35, y - h * .5, x + d + w * .62, y - 90, x + d + w * .55, y + 4 - h * (1 - u) * .2], [x + d, y + 12 - h * (1 - u) * .2, x + d - w * .55, y + 4 - h * (1 - u) * .2], [x + d - w * .6, y - 90, x + d - w * .35, y - h * .5, x + d - w * .7, y - h]);
    K.blade(c, [[x - 5, y - 40], [x - 6, y - h * .5], [x - 3, y - h + 20]], 5, '#6b6478'); D.ellipse(c, x, y + 2, 44, 8, I); for (let i = 0; i < 4; i++) { const q = (t * .45 + i / 4) % 1; D.ellipse(c, x + 3, y - h * (1 - q), 5, 12, '#6b6478'); }
  };
  const bat = (c, y, s, t, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(0, y); D.glow(c, 0, 0, 74 * s, '255,170,80', .45); S.bat(c, s, t, I, GOLD, '#6b5f55'); c.restore(); };

  G.registerBoss('buho', {
    poses: Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, KEYS.map(q => p[q])])), draw, bar, top: 400,
    glob(c, x, y, r, a, t) { c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2 + Math.sin(t * 9 + x * .01) * .08); c.translate(0, 26); pluma(c, 78); c.restore(); },
    wave: (c, x, y, s) => flame(c, x, y, s), stain, gate, prize: palmatoria,
    shot: (c, n, t, dir) => S.stroke(c, t, .74, dir),
    omen(c, k, t) { bat(c, -300 + Math.sin(t * 6) * 8 - (1 - k) * 60, 1.15, t, Math.min(1, k * 4)); }, // el murciélago aletea en lo alto, sobre su sombra
    hand(c, k, t) { bat(c, -300 + 256 * k, 1.25, t * 1.6); }, // y se lanza en picado
    letter(c, i, size) { D.glow(c, 0, 0, size * 1.3, '255,214,90', .6); if (i % 3) K.form(c, i % 2 ? GOLD : GOLD3, [-size * .5, 0], [-size * .1, -size * .34, size * .5, -size * .1], [size * .1, size * .3, -size * .5, 0]); else { c.translate(0, size * .4); pluma(c, size, 0); } } // al vencerlo, el pan de oro y las plumas vuelan al lienzo
  });
})(globalThis.G ??= {});
