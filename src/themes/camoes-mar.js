// 8. Mar embravecido: tormenta con rayos y, a lo lejos, una nao en llamas.
(function (G) {
  const D = G.draw, K = G.camoes;
  const cloud = (c, y, s, col) => { for (const [a, b, r] of [[-150, 8, 46], [-90, -14, 62], [-10, -26, 76], [76, -14, 64], [146, 6, 48]]) D.circle(c, a * s, y + b * s, r * s, col); };
  const fire = (c, s, t) => { // llamas y humo sobre la cubierta
    c.save(); c.scale(s, s); D.glow(c, 34, -70, 180 + Math.sin(t * 9) * 8, '255,140,60', .7);
    for (const [k, col] of [[1, '#ff6a2e'], [.7, '#ffa63a'], [.4, '#ffe88a']]) { c.beginPath(); c.moveTo(-40 * k + 34, -34); [[-46, -84], [-20, -66], [-8, -136], [14, -88], [34, -118], [44, -34]].forEach(([x, y], i) => { const f = i < 5 ? Math.sin(t * 8 + i * 2 + k * 5) * 9 : 0; c.quadraticCurveTo(x * k + 34 - 8 * k, (y + 34) * k * .5 - 34, x * k + 34 + f * .4, (y + 34 + f) * k - 34); }); c.closePath(); c.fillStyle = col; c.fill(); }
    for (let i = 0; i < 4; i++) { const f = (t * .22 + i / 4) % 1; D.circle(c, 50 + f * 110 + Math.sin(t + i) * 8, -150 - f * 170, 14 + f * 26, `rgba(74,82,112,${.6 * Math.sin(f * Math.PI)})`); } c.restore();
  };
  // Un rayo cada pocos segundos, en un sitio distinto cada vez. El destello es suave y se apaga sin parpadear.
  const hash = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const bolt = (c, x, y1, seed, a) => {
    const p = [[x, 200]]; for (let i = 1; i <= 7; i++) p.push([x + (hash(seed + i) - .5) * 110 - i * 6, 200 + (y1 - 200) * i / 7]);
    c.save(); c.globalAlpha *= a; D.glow(c, p[3][0], p[3][1], 230, '255,244,190', .5); K.streak(c, p, 24, '#ffe48a'); K.streak(c, p, 12, '#fffbe6');
    for (const k of [2, 4]) { const d = hash(seed + k * 9) < .5 ? -1 : 1, q = [p[k], [p[k][0] + d * 50, p[k][1] + 38], [p[k][0] + d * 74, p[k][1] + 92]]; K.streak(c, q, 11, '#ffe48a'); K.streak(c, q, 5, '#fffbe6'); } c.restore();
  };
  const storm = (c, w, h, t, calm, view) => {
    if (calm) return bolt(c, 1390, 560, 3, .8);
    for (const [period, off, x0] of [[3.1, .4, 150], [4.3, 2.2, 950]]) {
      const n = Math.floor((t + off) / period), k = (t + off) - n * period; if (k > .55) continue;
      const a = k < .06 ? k / .06 : 1 - (k - .06) / .49; c.fillStyle = `rgba(226,236,255,${.16 * a})`; c.fillRect(0, view.top, w, h - view.top); bolt(c, x0 + hash(n + off) * 700, 560, n * 13 + off, k < .34 ? Math.min(1, k / .05) : (.55 - k) / .21);
    }
  };
  G.registerTheme('camoes-mar', {
    name: 'Mar embravecido', defaultSkin: 'camoes', tide: 'in', entities: { ...K.entities,
      mover(c, P, w, h, t) { K.caravel(c, w, h, { roll: Math.sin(t * 1.5) * .022, hull: '#a0552c', hullD: '#5a2c1a', trim: '#e0a05a', deck: P.moverLight, sail: '#f6ecd4', sailD: '#dccba6', cross: '#d8344a', mast: '#6b3a20' }); },
      water: K.water(['#1d5f78', '#123e5c', '#4f9db0', '#eefbff']),
      enemy(c, P, t, dead) { // cangrejo
        const s = Math.sin(t * 9); if (!dead) for (const k of [-1, 1]) for (const i of [0, 1]) K.limb(c, [[k * 14, -13], [k * (27 + i * 5), -13 - i * 5], [k * (29 + i * 6) + s * k * 3, 0]], 8, 2.6, '#b32638');
        c.scale(1 + s * .02, dead ? .35 : 1 - s * .025);
        for (const k of [-1, 1]) { K.limb(c, [[k * 18, -20], [k * 28, -26], [k * 33, -36]], 10, 6, '#b32638'); c.beginPath(); c.moveTo(k * 33, -39 + s * k * 2); c.arc(k * 33, -40 + s * k * 2, 11, -1.1, Math.PI * 2 - 2.04); c.closePath(); c.fillStyle = '#ff6b52'; c.fill(); }
        D.ellipse(c, 0, -18, 27, 16, '#b32638'); D.ellipse(c, 0, -21, 26, 15, '#ff6b52'); D.ellipse(c, -8, -29, 9, 3.5, '#ffab8f', -.2); K.face(c, 1, -23, P.ink, 13);
      } },
    palette: {
      ink: '#101a38', sky: ['#1f2f63', '#44619e', '#a3bccb'], abyss: '16,52,92',
      ground: '#b9743f', groundDeep: '#5a2d1e', groundMark: '#8a4c27', cap: '#f0c27a', capLight: '#fff0c4', capShade: '#8f5427',
      ledge: '#f3ede0', ledgeDark: '#a39b9b', ledgeLight: '#ffffff', mover: '#d99550', moverDark: '#74401f', moverLight: '#ffd9a0',
      check: '#ff5a5f', goal: '#ffcf3f', goalAlt: '#ff7a3d', spring: '#ff6b52', springDark: '#a32a34'
    },
    tiles: { radius: 10, scallop: 64, capDepth: 12, mark(c, P, rnd) { // tablones del casco
      const w = 28 + rnd() * 24; K.glint(c, -w / 2, 0, w * 1.15, 6, P.groundMark); D.circle(c, -w / 2 - 8, 0, 3.4, '#ffd98a'); } },
    air: { parallax: .05, drift: 5, paint(c, w) { // nubarrones de arriba: se quedan en el cielo; los del horizonte van en la capa
      for (const [x, y, s, col] of [[760, 150, 1.3, '#33497f'], [480, 130, 1.1, '#3b538c'], [1200, 160, 1.4, '#33497f'], [1570, 190, 1, '#3b538c']]) K.wrap(c, w, x, () => cloud(c, y, s, col));
    } },
    layers: [
      { parallax: .05, fill: '#2f5a8c', paint(c, w, h) {
        for (const x of [480, 1320]) K.wrap(c, w, x, () => { c.save(); c.scale(2.4, 1); D.glow(c, 0, 560, 190, '255,96,72', .75); c.restore(); });
        for (const [x, y, s, col] of [[90, 640, 1.1, '#5d7cae'], [560, 520, 1.1, '#5270a5'], [1160, 530, 1.2, '#5270a5'], [860, 650, 1, '#5d7cae']]) K.wrap(c, w, x, () => cloud(c, y, s, col));
      }, live: storm },
      { parallax: .13, shift: 1069, fill: '#2c7a8c', paint(c, w, h) { K.waves(c, w, h, h - 120, 7, 70, '#3f8f9c', '#cfeaf2'); }, live(c, w, h, t) {
        K.sail(c, w, 1, 700, -15, h - 152, t, .08, 6, () => { c.rotate(-.08); K.ship(c, .66, '#4a4257', '#c9b3a4', '#a5566a', '#7d6470'); c.globalAlpha *= .8; fire(c, .66, t); }); // una sola nao, lejos y apagada por la bruma; se queda atrás
      } },
      { parallax: .13, shift: 1069, fill: '#2c7a8c', paint(c, w, h) { K.waves(c, w, h, h - 74, 6, 84, '#2c7a8c', '#dff4f7'); } }, // olas por delante de las naos
      { parallax: .42, fill: '#17496a', floor: K.scatter(51, 90, ['#1d5878', '#123e5c', '#4f93ad'], (P, x, y, s, r, i) => K.wavelet(P[i % 6 ? i % 2 : 2], x, y, (60 + r() * 80) * s, 7 * s)), paint(c, w, h) { K.waves(c, w, h, h - 34, 5, 104, '#1d5f78', '#eefbff'); K.waves(c, w, h, h - 4, 8, 56, '#17496a', '#8fd0e4'); } }
    ],
    props: [
      { every: 2.2, paint(c, P, rnd, t) { // lluvia
        for (let i = 0; i < 5; i++) { const sp = 900 + rnd() * 400, x = rnd() * 260 - 60, f = (t * sp + rnd() * 700) % 700; K.shape(c, [[x - f * .3 + 201, f - 704], [x - f * .3 + 194.6, f - 673], [x - f * .3 + 191, f - 675]], 'rgba(215,236,247,.6)'); } } },
      { every: 6, paint(c) { D.round(c, -21, -46, 42, 48, 12, '#6d381b'); D.round(c, -21, -46, 32, 48, 12, '#a05a2c'); for (const y of [-38, -14]) D.round(c, -23, y, 46, 7, 3, '#46546e'); } },
      { every: 7, paint(c) { for (const [x, y, r] of [[-12, -7, 16], [12, -7, 16], [0, -17, 15]]) { D.ellipse(c, x, y, r, 8, '#8f6a3a'); D.ellipse(c, x, y - 2, r, 7, '#dcb56e'); D.ellipse(c, x, y - 2, r * .45, 3, '#8f6a3a'); } } },
      { every: 11, paint(c, P, rnd, t) { // mástil roto con vela
        D.round(c, -7, -190, 14, 192, 5, '#74401f'); K.blade(c, [[-62, -173], [0, -170], [62, -165]], 13, '#74401f'); const b = Math.sin(t * 3) * 7;
        c.beginPath(); c.moveTo(-50, -168); c.lineTo(50, -163); c.quadraticCurveTo(66 + b, -120, 50 + b, -84); c.lineTo(28 + b, -98); c.lineTo(12, -76); c.lineTo(-12, -96); c.lineTo(-44 + b * .5, -80); c.quadraticCurveTo(-34 + b, -124, -50, -168); c.fillStyle = '#f3ead6'; c.fill(); D.round(c, -5 + b * .4, -154, 11, 46, 2, '#d8344a'); D.round(c, -20 + b * .4, -140, 41, 11, 2, '#d8344a'); } }
    ],
    ambient: { count: 26, colors: ['#d7ecf7', '#a9cfe6'], size: 2.4, fall: 760, drift: -260, shape: 'circle' },
    particles: { jump: { colors: ['#ffffff', '#cfeaf2'] }, land: { colors: ['#ffffff', '#a9dcf0'] }, stomp: { colors: ['#ff6b52', '#ffd9a0'] } },
    sounds: { land: { wave: 'sine', notes: [105], slide: .5, dur: .1, vol: .24 } }
  });
})(globalThis.G ??= {});
