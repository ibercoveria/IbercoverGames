// 9. Mar en calma: luna llena, la amada perdida entre las nubes y el retrato grabado de Juan I de Portugal.
(function (G) {
  const D = G.draw, K = G.camoes;
  // Dinamene, la amada perdida en el naufragio: cabezona y simple como Camões, con moño, kimono y lágrimas. Origen en el centro de la cara.
  const beloved = K.beloved = (c, t, calm, happy) => { // happy: en la fiesta del final sonríe y ya no llora
    const skin = '#dbe2fb', skinD = '#b9c5ef', hair = '#2a356b', hairL = '#465599', ink = '#1d2550', gold = '#ffd36b', pink = '#ff9fc4', sway = Math.sin(t * .9), br = Math.sin(t * 1.3);
    c.save(); c.translate(0, br * 1.5);
    K.form(c, '#5569b8', [-72, 150], [-74, 84, -54, 48, -22, 42], [22, 42], [54, 48, 74, 84, 72, 150]); K.form(c, '#7488d6', [-64, 150], [-66, 88, -48, 52, -22, 46], [26, 46], [48, 54, 56, 92, 54, 150]);
    K.form(c, skin, [-13, 34], [13, 34], [15, 50], [0, 76], [-15, 50]); K.form(c, '#ffffff', [-22, 44], [-10, 42], [22, 92], [10, 104]); K.form(c, '#eef1ff', [22, 44], [10, 42], [-22, 92], [-10, 104]); D.round(c, -56, 102, 112, 26, 8, pink); D.round(c, -56, 111, 112, 6, 3, '#ffd3e4');
    c.restore();
    c.save(); c.translate(0, 44 + br); c.rotate(-.05 + sway * .03); c.translate(0, -44);
    D.circle(c, 0, -66, 29, hair); K.blade(c, [[-19, -72], [-2, -85], [17, -76]], 7, hairL); // moño
    for (const k of [-1, 1]) K.limb(c, [[k * 46, 4], [k * 54, 36], [k * 48 + sway * 5, 72]], 17, 5, hair);
    D.ellipse(c, 0, -4, 56, 49, hair); D.ellipse(c, 0, 2, 46, 41, skin); for (const k of [-1, 1]) D.ellipse(c, k * 29, 17, 9, 6.5, pink);
    K.form(c, hair, [-50, 6], [-56, -40, -28, -52, 0, -52], [28, -52, 56, -40, 50, 6], [40, -8, 30, -22, 6, -30], [-10, -20, -38, -14, -50, 6]); K.blade(c, [[-34, -28], [-22, -40], [-2, -42]], 6, hairL);
    K.eyes(c, 18, 0, K.blink(t, 2) * .86, 0, ink, 2); for (const k of [-1, 1]) K.blade(c, [[k * 8, -20], [k * 18, -19], [k * 29, -12]], 5.5, hair); D.ellipse(c, 0, 13, 4, 3, skinD);
    if (happy) K.form(c, '#c9557f', [-10, 21], [0, 25, 10, 21], [6, 35, -6, 35, -10, 21]); else K.form(c, '#c9557f', [-8, 28], [0, 20, 8, 28], [0, 24.5, -8, 28]); // boca triste
    K.limb(c, [[-46, -88], [28, -54]], 4, 6.5, gold); D.circle(c, -46, -88, 6.5, pink); c.save(); c.translate(38, -48); for (let i = 0; i < 5; i++) D.ellipse(c, Math.cos(i * 1.257) * 9, Math.sin(i * 1.257) * 9, 8, 7, pink, i * 1.257); D.circle(c, 0, 0, 5, gold); c.restore();
    // lágrimas: nacen en el ojo, bajan por la mejilla y caen
    if (!happy) [[-1, 0, 3.2], [1, 1.5, 3.9]].forEach(([k, off, per]) => {
      const p = calm ? .35 : ((t + off) % per) / per * 1.35; if (p >= 1) return; let y, r = 1, a = 1;
      if (p < .22) { r = p / .22; y = 13; } else if (p < .6) { const v = (p - .22) / .38; y = 13 + v * v * 26; } else { const v = (p - .6) / .4; y = 39 + v * v * 90; a = 1 - v ** 3; }
      c.save(); c.globalAlpha *= a; c.translate(k * 23, y); c.scale(r, r); K.form(c, '#6cc6ff', [0, -11], [3, -5, 7, -1, 7, 4], [7, 12, -7, 12, -7, 4], [-7, -1, -3, -5, 0, -11]); D.ellipse(c, -2.2, 4, 1.8, 2.8, '#ffffff'); c.restore();
    });
    c.restore();
  };
  // El grabado de Juan I: solo línea de luz sumada al cielo, sin fondo propio. El marco se dibuja una vez y se guarda; el rey se mueve dentro.
  const LUZ = '#a9b9f2'; let frame;
  const drawFrame = c => {
    const L = (w, ...p) => K.blade(c, p, w, LUZ), oval = (rx, ry, w) => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, D.TAU); c.ellipse(0, 0, rx - w, ry - w, 0, 0, D.TAU, true); c.fillStyle = LUZ; c.fill(); };
    c.save(); c.beginPath(); c.rect(-158, -186, 316, 372); c.ellipse(0, 0, 148, 176, 0, 0, D.TAU, true); for (const k of [-1, 1]) for (const q of [-1, 1]) { c.moveTo(k * 146, q * 174); const a = [[k * 146, q * 122], [k * 96, q * 174]]; if (k * q > 0) a.reverse(); c.lineTo(...a[0]); c.quadraticCurveTo(k * 130, q * 158, ...a[1]); c.closePath(); } c.clip('evenodd');
    c.globalAlpha = .55; for (let y = -184; y < 186; y += 5) for (const k of [-1, 1]) L(2.6, [k * 160, y], [k * 104, y + 1.2], [k * 20, y]); c.restore();
    oval(148, 176, 2.6); oval(143, 171, 1.2); oval(113, 140, 1.2); oval(109, 136, 2.2);
    c.fillStyle = LUZ; c.font = "20px Georgia, 'Times New Roman', serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; const txt = '✠ IOANNES·PORT·REX·OBIIT·ANNO·MCCCCXXXIII '; [...txt].forEach((ch, i) => { const a = i / txt.length * D.TAU - Math.PI / 2, x = Math.cos(a) * 128, y = Math.sin(a) * 155; c.save(); c.translate(x, y); c.rotate(Math.atan2(y / 155 ** 2, x / 128 ** 2) + Math.PI / 2); c.fillText(ch, 0, 0); c.restore(); });
  };
  const joao = (c, t) => { // mira a la izquierda; origen en el centro de la cara
    const L = (w, ...p) => K.blade(c, p, w, LUZ), b = Math.sin(t * .9) * 2.5, br = Math.sin(t * 1.2) * 1.5, open = K.blink(t, 1), look = Math.sin(t * .5) * 1.6;
    c.save(); c.translate(0, br);
    L(5, [-40, 62], [-52, 66], [-60, 66]); L(5, [-78, 80], [-104, 100], [-110, 150]); L(5.5, [40, 58], [86, 70], [108, 104], [114, 160]); L(4, [38, 70], [74, 82], [92, 112], [96, 150]); // hombros
    for (let i = 0; i < 6; i++) { L(2.8, [48 + i * 7, 86 + i * 3], [58 + i * 6, 106 + i * 3], [58 + i * 7, 138]); L(2.4, [94 + i * 3, 92 + i * 7], [101 + i * 2, 104 + i * 7], [104 + i * 1.5, 116 + i * 7]); L(2.8, [-82 - i * 4, 100 + i * 5], [-82 - i * 4, 116 + i * 4], [-78 - i * 4, 136]); }
    L(4.5, [-50, 82], [-20, 112], [24, 130], [54, 160]); L(4.5, [-68, 94], [-44, 122], [-12, 142], [8, 168]); for (let i = 0; i < 4; i++) L(2.6, [-52 + i * 18, 94 + i * 11], [-42 + i * 18, 110 + i * 10], [-30 + i * 18, 118 + i * 11]); // banda
    L(4, [-77, 78], [-70, 64], [-54, 67]); L(4, [-52, 68], [-49, 84], [-62, 92]); L(4, [-62, 91], [-76, 90], [-77, 78]); L(3, [-70, 80], [-65, 71], [-57, 78]); L(3, [-57, 78], [-63, 86], [-67, 79]); // rosa
    c.restore();
    c.save(); c.translate(0, 40 + br); c.rotate(Math.sin(t * .6) * .025); c.translate(0, -40);
    L(5.5, [49, -34], [56, 0], [54, 34], [66, 56]); L(4, [-45, -30], [-50, 0], [-47, 34], [-54, 54]); for (const [x, e] of [[31, 40], [37, 46], [43, 50]]) L(3, [x, -32], [x + 6, 4], [x + 5, e]); // melena
    L(4.5, [-41, -34], [-44, -8], [-41, 16]); L(3.5, [26, -34], [31, -10], [27, 8]); for (let i = 0; i < 5; i++) L(2.2, [24 - i, 2 + i * 4], [18 - i, 5 + i * 4], [12 - i, 5 + i * 4]);
    for (const [x, y, q, e] of [[-40, 24, -34, 98], [-35, 32, -30, 84], [-31, 34, -25, 106], [-24, 38, -20, 92], [-19, 38, -15, 109], [-12, 40, -9, 96], [-6, 39, -4, 111], [1, 38, 3, 94], [7, 36, 8, 109], [13, 32, 14, 92], [19, 26, 19, 105], [24, 20, 23, 86], [29, 12, 27, 92]]) L(3.6, [x, y], [x - 2, (y + e) / 2], [q + b, e]); // barba larga
    L(6.5, [-16, 19], [-29, 17], [-39, 33]); L(6.5, [-12, 19], [5, 16], [20, 33]); L(3.6, [-24, 31], [-15, 34], [-4, 31]);
    for (const x of [-28, 5]) { if (open > .3) { c.beginPath(); c.ellipse(x, -6, 9, 7.5, 0, 0, D.TAU); c.ellipse(x - 2.5 + look, -6, 4.4, 6.2, 0, 0, D.TAU, true); c.fillStyle = LUZ; c.save(); c.globalAlpha *= .7; c.fill(); c.restore(); D.circle(c, x - 1.2 + look, -8, 1.5, LUZ); L(3.6, [x - 12, -8], [x, -18], [x + 12, -8]); } else L(4, [x - 11, -7], [x, -1], [x + 11, -7]); L(5, [x - 12, -20], [x, -27], [x + 14, -21]); }
    L(4, [-14, -12], [-23, 6], [-21, 12], [-9, 13]);
    for (let i = 0; i < 7; i++) { const u = i / 6, x0 = -43 + u * 90, x = -57 + u * 118, H = i % 2 ? -90 : -106, y0 = -60 - Math.sin(u * Math.PI) * 7; L(3.4, [x0 - 7, y0], [(x0 + x) / 2 - 3, (y0 + H) / 2], [x, H]); L(3.4, [x0 + 7, y0], [(x0 + x) / 2 + 3, (y0 + H) / 2], [x, H]); D.circle(c, x, H - 3, i % 2 ? 2.6 : 3.8, LUZ); } // corona
    L(5, [-51, -57], [2, -69], [55, -59]); L(5, [-48, -37], [2, -47], [54, -38]); for (const x of [-32, -11, 12, 35]) { const y = -53 + Math.abs(x - 2) * .12; c.beginPath(); c.arc(x, y, 4.2, 0, D.TAU); c.arc(x, y, 2, 0, D.TAU, true); c.fillStyle = LUZ; c.fill(); }
    c.restore();
  };
  const engraved = (c, t) => {
    if (!frame) { frame = document.createElement('canvas'); frame.width = 640; frame.height = 752; const f = frame.getContext('2d'); f.setTransform(2, 0, 0, 2, 320, 376); drawFrame(f); }
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= .5 + Math.sin(t * .7) * .04; c.drawImage(frame, -160, -188, 320, 376); c.globalAlpha *= 1.5; c.beginPath(); c.ellipse(0, 0, 108, 135, 0, 0, D.TAU); c.clip(); joao(c, t); c.restore();
  };
  G.registerTheme('camoes-calma', {
    name: 'Mar en calma', defaultSkin: 'camoes', tide: 'out',
    entities: { ...K.entities, mover: (c, P, w, h, t) => K.caravel(c, w, h, { roll: Math.sin(t) * .012, hull: '#a8623c', hullD: '#54304a', trim: '#e3a86a', deck: P.moverLight, sail: '#e9ecff', sailD: '#bcc6ef', cross: '#d2476a', mast: '#6a4350' }), water: K.water(['#3d4f9e', '#1c2660', '#6d80cb', '#dfe7ff']), enemy: G.themes['camoes-mar'].entities.enemy },
    palette: {
      ink: '#101a38', sky: ['#1b2458', '#3a4a8f', '#8d9bd0'], abyss: '22,34,86',
      ground: '#6f7fae', groundDeep: '#2d3768', groundMark: '#93a3cc', cap: '#8fa9ea', capLight: '#e3ebff', capShade: '#4d62ab',
      ledge: '#d99550', ledgeDark: '#74401f', ledgeLight: '#ffd9a0', mover: '#e08a4a', moverDark: '#8a4526', moverLight: '#ffd0a0',
      check: '#ff7fa8', goal: '#ffcf3f', goalAlt: '#ff8ac0', spring: '#ff6b52', springDark: '#a32a34'
    },
    tiles: { radius: 26, scallop: 34, capDepth: 14, mark(c, P, rnd) { D.ellipse(c, 0, 0, 16 + rnd() * 18, 6 + rnd() * 6, P.groundMark + '70', rnd() * .5 - .25); } },
    layers: [
      { parallax: .1, shift: 552, fill: '#4a5ba3', paint(c, w, h, rnd) {
        for (let i = 0; i < 90; i++) D.circle(c, rnd() * w, 200 + rnd() * 330, 1.2 + rnd() * 2, '#ffffff' + (i % 3 ? '90' : 'e0'));
        const moon = 1325;
        K.wrap(c, w, moon, () => { D.glow(c, 0, 380, 300, '235,240,255', .7); D.circle(c, 0, 380, 66, '#fff9e0'); for (const [x, y, r] of [[-20, -14, 13], [18, 16, 10], [22, -24, 7]]) D.circle(c, x, 380 + y, r, '#efe3bd'); });
      }, live(c, w, h, t, calm) {
        D.glow(c, 85, 420, 230, '190,205,255', .35); // aquí y no en la imagen: cruza la costura de la capa
        K.spread(c, w, 85, 170, () => { c.translate(0, 432); c.scale(1.3, 1.3); beloved(c, t, calm); });
        K.spread(c, w, 1585, 170, () => { c.translate(0, 436); engraved(c, t); });
      } },
      { parallax: .1, shift: 552, fill: '#4a5ba3', paint(c, w, h, rnd) { // nubes y horizonte, por delante de los retratos
        const moon = 1325; const puff = (x, y, s, col) => K.wrap(c, w, x, () => { for (const [a, b, r] of [[-110, 6, 30], [-60, -10, 42], [0, -18, 50], [58, -8, 42], [108, 6, 30]]) D.circle(c, a * s, y + b * s, r * s, col); D.round(c, -118 * s, y, 236 * s, 38 * s, 18 * s, col); });
        for (const [x, y, s] of [[85, 572, 1], [430, 592, 1.1], [760, 590, 1.1], [1080, 598, 1.15], [1340, 594, .9], [1585, 590, 1.2]]) puff(x, y, s, '#6f80c4');
        c.fillStyle = '#4a5ba3'; c.fillRect(0, h - 122, w, 130);
        K.wrap(c, w, moon, () => { for (let i = 0; i < 16; i++) { const q = 40 + rnd() * 170; K.glint(c, -q / 2 + rnd() * 50 - 25, h - 112 + i * 7, q, 3.6, '#fff4d0' + (i % 2 ? 'c0' : '80')); } });
      } },
      { parallax: .13, shift: 749, fill: '#3b4a90', paint(c, w, h, rnd) {
        c.fillStyle = '#3b4a90'; c.fillRect(0, h - 70, w, 76); for (let i = 0; i < 34; i++) K.glint(c, i * 157 % (w - 100), h - 60 + i * 19 % 54, 46 + rnd() * 54, 3.6, i % 3 ? '#6a7bc2' : '#c9d3f7');
      }, live(c, w, h, t) { K.sail(c, w, 1, 1240, -10, h - 78, t * .7, .025, 3, () => K.ship(c, .5, '#2d3872', '#8794cf', '#6473b8', '#5a69aa'), h - 75); } },
      { parallax: .4, fill: '#28336c', floor: K.scatter(61, 80, ['#2f3c7c', '#212b60', '#5f70b8'], (P, x, y, s, r, i) => K.wavelet(P[i % 6 ? i % 2 : 2], x, y, (60 + r() * 80) * s, 5 * s)), paint(c, w, h) { K.waves(c, w, h, h - 14, 9, 22, '#2f3c7c', '#7d8dd0'); K.waves(c, w, h, h + 2, 12, 16, '#28336c'); } }
    ],
    props: [
      { every: 5, paint(c, P, rnd) { for (const [x, r] of [[-20, 13], [16, 17]]) { D.ellipse(c, x, -4, r * 1.3, r, '#4a588f'); D.ellipse(c, x - 2, -7, r * 1.1, r * .75, '#8c9bcb'); } } },
      { every: 7, paint(c, P, rnd, t) { const s = Math.sin(t * 2) * .06; c.rotate(.2 + s); D.round(c, -10, -44, 20, 40, [6, 6, 9, 9], '#7fc7b8'); D.round(c, -6, -58, 12, 16, 3, '#7fc7b8'); D.round(c, -5, -64, 10, 8, 2, '#c97a3a'); D.round(c, -5, -36, 10, 26, 3, '#fff6dc'); } } // mensaje en una botella
    ],
    light: { color: '214,224,255', radius: 210, alpha: .1 },
    ambient: { count: 24, colors: ['#ffffff', '#fff4d0'], size: 2.6, fall: -6, drift: 8, shape: 'circle' },
    particles: { jump: { colors: ['#ffffff', '#c9d3f7'] }, land: { colors: ['#ffffff', '#8798cc'] }, stomp: { colors: ['#ff6b52', '#ffd9a0'] } }
  });
})(globalThis.G ??= {});
