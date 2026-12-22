// El Olvido: la mancha de tinta que se traga los versos. Enemigo final de Camões. Solo dibujo; las reglas están en src/core/boss.js.
// Un enemigo de otro mundo se registra igual: mismas funciones, otro dibujo. Origen de cada una: el punto de apoyo en el suelo, salvo glob y shot (centro).
(function (G) {
  const D = G.draw, K = G.camoes, FONT = '"Almendra", Georgia, serif', LET = 'ARMSFOÇDEVÃLIU';
  const INK = '#15110e', INK2 = '#2b2420', INK3 = '#5b5048', SHINE = '#a79a8c', PAPER = '#fff4d6', PAPER2 = '#e3c98f', GOLD = '#ffcb45', GOLD2 = '#e0922a', GOLD3 = '#fff0b0';
  globalThis.document?.fonts?.load(`italic 700 27px "Almendra"`)?.catch?.(() => {}); // la letra de los versos, lista antes de la pelea
  const text = (c, s, x, y, size, col) => { c.font = `italic 700 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); };

  const verso = (c, word, t, s = 1, dir = 1) => {
    c.save(); c.scale(s * dir, s); c.font = `italic 700 27px ${FONT}`; const w = c.measureText(word).width / 2 + 20, y = x => Math.sin(x * .05 - t * 9) * 4.5;
    c.save(); c.scale(1.5, .8); D.glow(c, 0, 0, 74, '255,214,90', .95); c.restore();
    for (const [dy, l, q] of [[-9, 64, 8], [1, 92, 10], [11, 56, 7]]) K.limb(c, [[-w + 2, dy], [-w - l * .5, dy + y(-w - l * .5) * 1.2], [-w - l, dy + y(-w - l)]], q, .6, dy === 1 ? GOLD3 : GOLD);
    const strip = (h, col, e) => { c.beginPath(); for (let x = -w - e; x <= w + e; x += 5) c.lineTo(x, y(x) - h); c.quadraticCurveTo(w + 16 + e, y(w), w + e, y(w) + h); for (let x = w + e; x >= -w - e; x -= 5) c.lineTo(x, y(x) + h); c.closePath(); c.fillStyle = col; c.fill(); };
    strip(19.5, GOLD2, 3); strip(16, PAPER, 0); c.save(); c.rotate(y(8) * .008); c.scale(dir, 1); text(c, word, 0, y(0) + 1, 27, '#3b1c0c'); c.restore(); c.restore();
  };
  const tintero = (c, t, glow = 1) => {
    if (glow) { D.glow(c, 0, -34, 105, '255,214,90', .8 * glow); for (let i = 0; i < 10; i++) { const a = i * D.TAU / 10 + t * .35, r = i % 2 ? 78 : 66; K.limb(c, [[Math.cos(a) * 50, -34 + Math.sin(a) * 50], [Math.cos(a) * r, -34 + Math.sin(a) * r]], 7, .8, i % 2 ? GOLD : GOLD3); } }
    c.save(); c.translate(3, -26); c.rotate(.3); K.quill(c, 62, GOLD3, GOLD, GOLD2); c.restore();
    const hx = (r, y, k, col) => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r * k); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = col; c.lineWidth = 5; c.fill(); c.stroke(); };
    hx(23, -21, .9, '#a85c17'); hx(21, -22, .9, GOLD2); K.shape(c, [[-21, -22], [-10.5, -39], [10.5, -39], [3, -22], [-9, -5]], GOLD); K.blade(c, [[-15, -22], [-10, -32], [-3, -36]], 5, '#fff8dc');
    D.round(c, -14, -47, 28, 9, 4, '#a85c17'); D.round(c, -15, -49, 30, 8, 4, GOLD); D.ellipse(c, 0, -46, 10, 2.6, '#fffbe6');
    c.save(); c.translate(3, -26); c.rotate(.3); c.beginPath(); c.rect(-9, -60, 40, 40); c.clip(); K.quill(c, 62, GOLD3, GOLD, GOLD2); c.restore();
    D.round(c, -15, -44, 30, 4, 2, GOLD2);
    c.save(); c.translate(1, -20); c.rotate(.1); text(c, 'C', 0, 1, 22, '#8a430c'); c.restore();
  };

  const drip = (c, x, y, w, l, col) => K.form(c, col, [x - w, y], [x - w * .45, y + l * .3, x - w * .42, y + l * .6, x - w * .5, y + l * .8], [x - w * .5, y + l + w * .3, x + w * .5, y + l + w * .3, x + w * .5, y + l * .8], [x + w * .42, y + l * .6, x + w * .45, y + l * .3, x + w, y]);
  const claw = (c, x, y, s, a, t, far) => { // mano de tinta con tres dedos afilados
    c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const col = far ? INK2 : INK;
    for (const [q, l] of [[-.75, 50], [-.2, 62], [.35, 58], [1.15, 40]]) { const dx = Math.sin(q), dy = -Math.cos(q); K.limb(c, [[dx * 6, dy * 6], [dx * l * .6 - 5, dy * l * .6], [dx * l + 7 * Math.sign(q || 1) * -.4, dy * l]], 27, 4, col); K.blade(c, [[dx * 16 - 4, dy * 16], [dx * l * .5 - 7, dy * l * .5], [dx * l * .78 - 2, dy * l * .8]], 3.4, INK3); }
    D.ellipse(c, 0, 0, 27, 24, col); K.blade(c, [[-14, 2], [-10, -10], [0, -14]], 5, INK3); c.restore();
  };
  const stain = (c, x, y, k = 1, col = INK) => { D.ellipse(c, x, y + 1, 62 * k, 10 * k, col); D.ellipse(c, x - 50 * k, y + 5 * k, 22 * k, 5 * k, col); D.ellipse(c, x + 54 * k, y - 1, 20 * k, 5 * k, col); K.glint(c, x - 36 * k, y - 2 * k, 46 * k, 3 * k, SHINE); };
  const gota = (c, x, y, r, a, t) => { c.save(); c.translate(x, y); c.rotate(a); D.glow(c, 0, 0, r * 2, '255,244,214', .55); K.form(c, INK, [-r, 0], [-r, -r * 1.25, r * .7, -r * 1.1, r * 2.6, 0], [r * .7, r * 1.1, -r, r * 1.25, -r, 0]); K.blade(c, [[-r * .62, r * .1], [-r * .45, -r * .55], [r * .3, -r * .62]], r * .28, SHINE); D.circle(c, r * 3.3, r * .15, r * .22, INK); D.circle(c, r * 4.1, -r * .1, r * .13, INK); c.restore(); };
  const ola = (c, x, y, s) => { // ola de tinta a ras de suelo, hacia la izquierda
    c.save(); c.translate(x, y); c.scale(s, s); D.glow(c, 0, -20, 90, '255,244,214', .4); K.form(c, INK, [-64, 2], [-58, -14, -54, -28, -40, -42], [-26, -64, 6, -66, 18, -50], [2, -52, -6, -40, 2, -28], [18, -10, 60, -4, 120, 2]); K.form(c, INK2, [-34, 0], [-34, -28, -22, -50, 4, -53], [-14, -44, -8, -30, 0, -20], [10, -6, 40, 0, 80, 0]); K.blade(c, [[-50, -20], [-36, -44], [-12, -55]], 6, SHINE); D.circle(c, -62, -34, 5, INK); D.circle(c, -74, -20, 3.4, INK); D.circle(c, -48, -58, 3.6, INK); c.restore();
  };
  const cortina = (c, x, y, h, t) => { K.form(c, INK, [x - 22, y + 4], [x - 12, y - 60, x - 20, y - h * .6, x - 15, y - h], [x + 15, y - h], [x + 9, y - h * .55, x + 20, y - 80, x + 24, y + 4]); K.blade(c, [[x - 8, y - 40], [x - 9, y - h * .5], [x - 5, y - h + 20]], 5, INK3); stain(c, x, y, .7); for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; D.ellipse(c, x + 4, y - h * (1 - q), 5, 10, INK3); } };


  // Posturas. far y near: hombro, codo y mano de cada brazo; mouth: comisuras y curvas de los labios; se pasa de una a otra poco a poco.
  const GRIN = [-114, -26, -42, 6, 36, -40, -46, 112], ROUND = [-104, 2, -64, -66, -24, 2, -64, 76], FLAT = [-92, 0, -43, -14, 6, 4, -43, 32];
  const POSES = {
    idle: { far: [84, -150, 150, -128, 168, -66], fr: 2.7, near: [-92, -134, -158, -122, -172, -62], nr: -2.8, mouth: GRIN, flat: 0, swell: 0, teeth: 1 },
    inhale: { far: [84, -150, 160, -160, 190, -112], fr: 2.2, near: [-92, -134, -160, -104, -150, -46], nr: -2.6, mouth: [-108, -10, -58, 4, 2, -18, -58, 56], flat: 0, swell: 1, teeth: .8 },
    spit: { far: [84, -150, 160, -150, 186, -96], fr: 2.4, near: [-92, -130, -150, -84, -138, -36], nr: -2.4, mouth: ROUND, flat: 0, swell: -.5, teeth: 1 },
    raise: { far: [84, -150, 150, -120, 160, -50], fr: 2.8, near: [-104, -122, -188, -168, -176, -276], nr: -.35, mouth: GRIN, flat: 0, swell: .5, teeth: 1 },
    slam: { far: [84, -150, 160, -170, 184, -228], fr: .4, near: [-92, -140, -170, -110, -204, -26], nr: -2.3, mouth: [-114, -22, -50, -6, 30, -32, -50, 122], flat: .06, swell: 0, teeth: 1 },
    hands: { far: [84, -130, 138, -70, 142, 34], fr: 3.1, near: [-92, -130, -140, -76, -146, 34], nr: 3.3, mouth: GRIN, flat: .04, swell: 0, teeth: 1 },
    rest: { far: [84, -130, 150, -80, 172, -14], fr: 2.2, near: [-92, -120, -160, -80, -186, -14], nr: -2, mouth: FLAT, flat: 1, swell: 0, teeth: .55 }
  };
  const flat = p => [...p.far, p.fr, ...p.near, p.nr, ...p.mouth, p.flat, p.swell, p.teeth];
  const open = v => ({ far: v.slice(0, 6), fr: v[6], near: v.slice(7, 13), nr: v[13], mouth: v.slice(14, 22), flat: v[22], swell: v[23], teeth: v[24] });
  const pairs = a => [[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]];

  // Boca: los dientes nacen de la encía, siguen la curva del labio y el labio de tinta les tapa la raíz.
  const TOP = [[.05, .5, 0], [.17, .95, .1], [.32, .7, .05], [.47, 1.12, 0], [.63, .76, -.05], [.78, 1, -.1], [.92, .55, -.1]], LOW = [[.16, .6, .1], [.31, .85, .05], [.48, .62, 0], [.65, .9, -.05], [.82, .6, -.1]];
  function mouth(c, m, size, tongue) {
    const [lx, ly, ux, uy, rx, ry, bx, by] = m, at = (t, cx, cy) => { const q = 1 - t; return [q * q * lx + 2 * q * t * cx + t * t * rx, q * q * ly + 2 * q * t * cy + t * t * ry]; }, slope = (t, cx, cy) => Math.atan2((1 - t) * (cy - ly) + t * (ry - cy), (1 - t) * (cx - lx) + t * (rx - cx));
    const W = rx - lx, wide = W / 6.1, gap = (by - uy) / 2, inside = () => { c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(ux, uy, rx, ry); c.quadraticCurveTo(bx, by, lx, ly); c.closePath(); };
    c.save(); inside(); c.fillStyle = '#2a070e'; c.fill(); c.clip();
    const [tx, ty] = at(.55, bx, by); D.ellipse(c, tx, ty + 6, W * .33, gap * .62, '#8c2136'); D.ellipse(c, tx - W * .03, ty + 2, W * .24, gap * .4, '#b93a4c'); K.blade(c, [[tx - 2, ty - gap * .3], [tx, ty], [tx - 1, ty + gap * .3]], 4, '#8c2136');
    const gum = (cx, cy, w) => { c.beginPath(); K.ribbon(c, [0, .25, .5, .75, 1].map(t => at(t, cx, cy)), () => w); c.fillStyle = '#6b1626'; c.fill(); };
    const fang = (t, l, lean, cx, cy, up) => { // colmillo curvo, con sombra a un lado y la punta algo gastada
      const [x, y] = at(t, cx, cy), w = wide * (.42 + l * .16), h = Math.min(gap * .64, W * .2) * l * size; c.save(); c.translate(x, y); c.rotate(slope(t, cx, cy) * .75 + lean); if (up) c.scale(1, -1);
      K.form(c, PAPER2, [-w, -5], [-w * 1.04, h * .4, -w * .5, h * .78, w * .02, h * 1.02], [w * .2, h * 1.05, w * .26, h * .94], [w * .66, h * .6, w * 1.02, h * .34, w, -5]);
      K.form(c, '#fffaf0', [-w, -5], [-w * 1.04, h * .4, -w * .5, h * .78, w * .02, h * .98], [w * .02, h * .5, w * .5, h * .3, w * .56, -5]);
      K.form(c, '#d9b98a', [-w, -5], [-w * 1.02, h * .12, -w * .96, h * .18], [0, h * .3, w * .98, h * .16], [w, -5]); c.restore(); };
    gum(bx, by, gap * .3); for (const [t, l, a] of LOW) fang(t, l * .62, -a, bx, by, true); gum(ux, uy, gap * .34); for (const [t, l, a] of TOP) fang(t, l, a, ux, uy, false); c.restore();
    const lip = (cx, cy, w, dy) => { c.beginPath(); K.ribbon(c, [-.04, .2, .4, .6, .8, 1.04].map(t => { const [x, y] = at(t, cx, cy); return [x, y + dy]; }), u => w * (.35 + .65 * Math.sin(Math.PI * u))); c.fillStyle = INK; c.fill(); };
    lip(ux, uy, 17, -4); lip(bx, by, 15, 4); K.blade(c, [.12, .35, .6, .85].map(t => { const [x, y] = at(t, ux, uy); return [x, y - 11]; }), 4, INK3); K.blade(c, [.3, .5, .72].map(t => { const [x, y] = at(t, bx, by); return [x, y + 9]; }), 3.4, INK3);
    for (const [x, y, k] of [[lx, ly, -1], [rx, ry, 1]]) K.blade(c, [[x - k * 5, y + 9], [x + k * 4, y - 1], [x + k * 9, y - 13]], 6, INK3); // comisuras
    if (tongue > .3) { const [x, y] = at(.5, bx, by); c.save(); c.translate(x, y - 3); c.scale(tongue, tongue); K.form(c, '#8c2136', [-21, 0], [-23, 34, -12, 54, 2, 54], [18, 54, 24, 32, 21, 0]); K.form(c, '#c9485a', [-17, 0], [-19, 30, -10, 48, 1, 48], [14, 48, 19, 28, 17, 0]); K.blade(c, [[0, 2], [1, 18], [1, 34]], 4, '#8c2136'); c.restore(); }
  }

  // o: { t, v: postura (vector), hurt: 0 a 1, look: -1 a 1, melt: 0 a 1 al deshacerse, rise: 0 a 1 al aparecer }
  function draw(c, o) {
    const { t, hurt = 0, melt = 0, rise = 1 } = o, p = open(o.v), k = p.flat, b = Math.sin(t * 2) * 3, up = Math.max(.001, rise * (1 - melt));
    c.save(); const pool = (.35 + .65 * Math.min(1, rise * 1.6)) * (1 - melt * .8); c.save(); c.scale(pool, pool);
    D.ellipse(c, 6, 2, 192 + 40 * k, 15, INK); D.ellipse(c, -160 - 30 * k, 6, 52, 8, INK); D.ellipse(c, 178 + 32 * k, 5, 50, 7, INK); K.glint(c, -168, 1, 70, 4, INK3); K.glint(c, 108, 3, 80, 4, INK3); c.restore();
    if (up < .02) { c.restore(); return; }
    c.beginPath(); c.rect(-460, -620, 920, 628); c.clip();
    if (hurt > 0) c.translate(Math.sin(t * 70) * 7 * hurt, 0);
    const s = p.swell * .03; c.scale((1 + .24 * k + s) * (1 + (1 - up) * .35), (1 - .44 * k + s) * up);
    for (const [x, y, a, L, q] of [[92, -196, .95, 128, 0], [60, -236, .5, 142, 1], [112, -140, 1.32, 104, 1]]) { c.save(); c.translate(x, y + b); c.rotate(a + Math.sin(t * 1.4 + x) * .03 + hurt * .12); K.quill(c, L, q ? '#e8d5a6' : '#f7e9c6', q ? '#b99a62' : '#cfb27a', '#7a5a34'); c.restore(); } // plumas robadas
    const far = pairs(p.far), near = pairs(p.near); K.limb(c, far, 58, 27, INK2); claw(c, ...far[2], .92, p.fr, t, true);
    const wob = i => Math.sin(t * 2.2 + i) * 4;
    K.form(c, INK, [-168, 4], [-136, -30, -128, -92, -118 + wob(0), -148], [-128, -252 + b, -62, -298 + b, 4, -296 + b], [30, -298 + b, 48, -318 + b, 44 + wob(3), -346 + b], [84, -326 + b, 104, -280 + b, 116, -226 + b], [136 + wob(2), -138, 134, -46, 186, 4]);
    K.form(c, INK2, [70, 2], [96, -80, 92, -190, 40, -276 + b], [98, -240, 118, -170, 116, -120], [118, -60, 134, -20, 160, 2]);
    LETTERS.forEach(([x, y, r, z], i) => { c.save(); c.translate(x, y + Math.sin(t + i) * 4); c.rotate(r); if (o.dir > 0) c.scale(-1, 1); text(c, LET[i % LET.length], 0, 0, z, i % 3 ? '#6e6052' : '#94836f'); c.restore(); }); // letras tragadas
    K.blade(c, [[-106, -158], [-104, -226 + b], [-62, -270 + b]], 13, INK3); K.blade(c, [[-98, -196 + b], [-86, -236 + b], [-62, -258 + b]], 5, SHINE); D.ellipse(c, -40, -279 + b, 11, 5, INK3, -.3); K.blade(c, [[56, -322 + b], [78, -296 + b], [90, -262 + b]], 6, INK3); K.blade(c, [[-140, -14], [-124, -48], [-118, -96]], 8, INK3);
    const ey = -206 + b, shut = hurt > .25, sleepy = k > .5; // los mismos ojos y ceño que los demás enemigos, en grande
    for (const [x, z] of [[-78, .94], [-6, 1.08]]) {
      if (shut) { for (const q of [-1, 1]) K.limb(c, [[x + 17 * z, ey], [x - 2, ey + q * 11], [x - 20 * z, ey + q * 20]], 9, 3, '#fffaf0'); continue; }
      D.ellipse(c, x, ey, 25 * z, 32 * z, '#fffaf0');
      if (sleepy) { K.form(c, INK, [x - 28 * z, ey - 34 * z], [x + 28 * z, ey - 34 * z], [x + 28 * z, ey - 2], [x, ey + 7 * z, x - 28 * z, ey - 2]); D.ellipse(c, x - 4, ey + 13 * z, 9 * z, 10 * z, INK); }
      else { D.circle(c, x - 8 * z, ey + 5 + (o.look || 0) * 8, 13 * z, INK); D.circle(c, x - 3 * z, ey - 1 + (o.look || 0) * 8, 4 * z, '#ffffff'); }
    }
    if (!sleepy) { K.limb(c, [[-46, ey - 12], [-78, ey - 27], [-112, ey - 44]], 25, 6, INK); K.limb(c, [[-40, ey - 12], [-4, ey - 30], [34, ey - 52]], 27, 6, INK); K.blade(c, [[-56, ey - 23], [-80, ey - 35], [-104, ey - 46]], 4, INK3); K.blade(c, [[-28, ey - 26], [-4, ey - 38], [26, ey - 54]], 4, INK3); }
    c.save(); c.translate(0, -138 + b * .6); mouth(c, p.mouth, p.teeth, sleepy ? k : 0); c.restore();
    K.limb(c, near, 64, 29, INK); K.blade(c, [[near[0][0] - 16, near[0][1] - 18], [near[1][0], near[1][1] - 17], [near[2][0] - 9, near[2][1] - 24]], 6, INK3); drip(c, near[1][0] + 10, near[1][1] + 10, 7, 30, INK); claw(c, ...near[2], 1.05, p.nr, t);
    c.restore();
    if (k > .6) for (let i = 0; i < 5; i++) { const a = t * 2 + i * D.TAU / 5; c.save(); c.translate(-46 + Math.cos(a) * 78, -206 + Math.sin(a) * 15); c.scale(o.dir > 0 ? -1 : 1, 1); c.rotate(Math.sin(a) * .4); text(c, 'AMORÃ'[i], 0, 0, 30, '#7a4a1e'); c.restore(); } // letras que le dan vueltas
  }
  const LETTERS = (r => Array.from({ length: 15 }, (_, i) => [-96 + i % 5 * 42 + r() * 16 + (i / 5 | 0) * 8, -18 - (i / 5 | 0) * 22 - r() * 8, r() * 1.4 - .7, 20 + r() * 13]))(D.rng(9));

  // Barra de vida: un verso tapado por la tinta. cover: cuánto queda de cada mancha, de 0 a 1.
  const WORDS = ['Amor', 'é', 'fogo', 'que', 'arde', 'sem', 'se', 'ver']; let cells = null, loaded = false;
  function bar(c, cover, t) { // 520 de ancho, origen en el centro
    const w = 520, H = 50; c.save(); c.translate(-w / 2, 0); D.round(c, -31, -H / 2 - 15, w + 62, H + 30, 12, '#0d0b1e');
    K.form(c, '#6b4423', [-14, -H / 2 - 4], [w / 2, -H / 2 - 9, w + 14, -H / 2 - 4], [w + 18, 0, w + 14, H / 2 + 5], [w / 2, H / 2 + 9, -14, H / 2 + 5], [-18, 0, -14, -H / 2 - 4]);
    K.form(c, '#fbeeca', [-9, -H / 2], [w / 2, -H / 2 - 5, w + 9, -H / 2], [w + 12, 0, w + 9, H / 2], [w / 2, H / 2 + 4, -9, H / 2], [-12, 0, -9, -H / 2]);
    const ready = !!document.fonts?.check('italic 700 29px "Almendra"'); if (!cells || ready !== loaded) { loaded = ready; c.font = `italic 700 29px ${FONT}`; const ws = WORDS.map(q => c.measureText(q).width), k = (w - 5 - 9 * WORDS.length) / ws.reduce((a, b) => a + b); let X = 7; cells = ws.map(v => { const q = [X, v * k]; X += v * k + 9; return q; }); }
    WORDS.forEach((q, i) => text(c, q, cells[i][0] + cells[i][1] / 2, 1, 29, '#7a2413'));
    cover.forEach((q, i) => { if (q <= 0) return; const [a, v] = cells[i], g = Math.sin(t * 2 + i); c.save(); c.translate(a + v / 2, 0); c.scale(.4 + .6 * q, q); c.globalAlpha *= Math.min(1, q * 1.5); c.translate(-a - v / 2, 0); K.form(c, INK, [a - 3, -17 + g], [a + v / 2, -21, a + v + 3, -17 - g], [a + v + 7, 0, a + v + 2, 17], [a + v * .7, 21, a + v / 2, 17], [a + v * .25, 21, a - 2, 17], [a - 6, 0, a - 3, -17 + g]); K.blade(c, [[a + 6, -9], [a + v * .4, -12], [a + v * .75, -9.5]], 5, INK3); c.restore(); });
    for (const m of [-17, w + 17]) { D.round(c, m - 9, -H / 2 - 11, 18, H + 22, 7, '#8a5a2b'); D.round(c, m - 9, -H / 2 - 11, 11, H + 22, 5, '#e3b86a'); D.circle(c, m, -H / 2 - 13, 6, '#6b4423'); D.circle(c, m, H / 2 + 13, 6, '#6b4423'); }
    c.restore();
  }

  G.registerBoss('olvido', {
    poses: Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, flat(p)])), draw, bar, top: 346,
    glob: gota, wave: ola, stain, gate: cortina, prize: tintero,
    shot: (c, n, t, dir) => verso(c, ['Amor', 'fogo', 'arde', 'mar', 'alma', 'canto'][n % 6], t, .8, dir),
    hand(c, k, t) { c.save(); c.beginPath(); c.rect(-90, -260, 180, 262); c.clip(); c.translate(0, (1 - k) * 170); K.limb(c, [[0, 60], [6, -40], [0, -84]], 48, 27, INK); K.blade(c, [[-12, 0], [-8, -40], [-9, -72]], 5, INK3); claw(c, 0, -92, 1, Math.sin(t * 9) * .12, t); c.restore(); },
    letter: (c, i, size) => text(c, LET[i % LET.length], 0, 0, size, i % 3 ? INK : '#8a430c') // al vencerlo, las letras vuelven al libro
  });
})(globalThis.G ??= {});
