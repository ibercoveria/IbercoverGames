// El Concavenator: acecha durante todo el viaje y espera bajo el órgano. Enemigo final de Gigantes del Pasado. Solo dibujo; las reglas están en src/core/boss.js.
// Al vencerlo se tumba, se vuelve piedra y queda la losa con el esqueleto, en la postura del logo del MUPA (stays: se queda en su sitio).
(function (G) {
  const D = G.draw, K = G.trazo, S = G.gigantes, ease = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const KEYS = ['dy', 'hx', 'hy', 'ha', 'jaw', 'lid', 'ax', 'ay', 'bx', 'by', 'arm', 'tail', 'lie', 'run'], V = (p, more = {}) => { const q = { dy: p.dy, hx: p.head[0], hy: p.head[1], ha: p.ha, jaw: p.jaw, lid: p.lid, ax: p.f1[0], ay: p.f1[1], bx: p.f2[0], by: p.f2[1], arm: p.arm, tail: p.tail, lie: p.lie || 0, run: 0, ...more }; return KEYS.map(k => q[k]); };
  const P = S.POSES, POSES = { idle: V(P.idle), raise: V({ ...P.roar, head: [-128, -326], jaw: .35, ha: .1 }), slam: V(P.roar), hands: V({ ...P.stalk, tail: -120, jaw: .8, ha: .1 }), stalk: V(P.stalk), charge: V({ ...P.charge, dy: 48, head: [-216, -196] }, { run: 1 }), rest: V(P.tired), down: V(P.fosil), inhale: V(P.idle), spit: V(P.roar) };
  const PIEDRA = { base: '#d8bd8a', far: '#b8986a', back: '#9a7a50', backL: '#c4a878', belly: '#ecd7a6', stripe: '#9a7a50', claw: '#7a5a38', gum: '#9a7a50', mouth: '#7a5a38', tongue: '#b8986a', tooth: '#fff3d6', toothD: '#c4a878', eye: '#d8bd8a', quill: '#b08a5a', quillD: '#8a6a42', hump: '#b08a5a', humpRGB: '176,138,90', humpTip: '200,164,110' };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), piedra = k => Object.fromEntries(Object.entries(PIEDRA).map(([n, b]) => { const a = S.CONCA[n]; return [n, b[0] === '#' ? '#' + mix(rgb(a), rgb(b), k).map(v => v.toString(16).padStart(2, '0')).join('') : mix(a.split(',').map(Number), b.split(',').map(Number), k).join(',')]; }));
  const SIZE = .86, SHIFT = 34, LOSA = .74, TUMBA = 1.3, CAL = 2.3, ALZA = 2.7; // segundos desde que cae: tumbado, piedra y losa

  // o: { t, v: postura, hurt, look, rise: 0 a 1 al aparecer, down: segundos desde que cae, vx, dir, narrow }. Mira a la izquierda.
  function draw(c, o) {
    const q = Object.fromEntries(KEYS.map((k, i) => [k, o.v[i]])), t = o.t, s = o.narrow ? .74 : SIZE, T = o.down || 0;
    c.save(); if (T > ALZA) { losa(c, T - ALZA, t, o.dir); if (T > ALZA + .5) return c.restore(); c.globalAlpha *= 1 - (T - ALZA) / .5; }
    let x = 0; if (o.rise < 1) { // sale del ábside agachado, como un león, y ruge
      const k = ease(o.rise / .7), g = ease((o.rise - .62) / .25); x = (1 - k) * 640; const A = POSES.stalk, B = POSES.slam; KEYS.forEach((n, i) => { q[n] = A[i] + (B[i] - A[i]) * g; }); if (k < 1) q.run = .45;
    }
    if (o.hurt > 0 && !T) x += Math.sin(t * 70) * 7 * o.hurt;
    const walk = q.run > .05 ? q.run : Math.min(.4, Math.abs(o.vx || 0) / 380); if (walk > .02 && q.lie < .3) { const w = t * (q.run > .6 ? 17 : 8), L = q.run > .6 ? 84 : 46; q.ax += Math.cos(w) * L * Math.min(1, walk * 2.4); q.ay -= Math.max(0, Math.sin(w)) * 42 * Math.min(1, walk * 2); q.bx -= Math.cos(w) * L * Math.min(1, walk * 2.4); q.by -= Math.max(0, -Math.sin(w)) * 42 * Math.min(1, walk * 2); q.dy += Math.abs(Math.sin(w)) * 7 * walk; }
    c.translate(x, 0); D.ellipse(c, 34 * s, 3, 215 * s, 11, 'rgba(8,4,10,.5)'); c.scale(s, s); c.translate(SHIFT, 0);
    if (T > 0) c.translate(0, -4);
    if (o.v[4] > .85 && !T && q.run < .3 && q.lie < .1 && q.dy < 20) for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1, X = q.hx - 130 - u * 90, r = 20 + u * 46, A = c.globalAlpha; c.globalAlpha = A * (1 - u) * .7; K.blade(c, [[X + 10, q.hy - r], [X - r * .5, q.hy + 10], [X + 10, q.hy + 20 + r]], 9, '#ffe0b8'); c.globalAlpha = A; } // el rugido
    const st = T ? ease((T - TUMBA * .7) / (CAL - TUMBA * .7)) : 0, lie = q.lie > .5;
    S.concav(c, { t: T ? t * (1 - st) : t, look: (o.look || 0) * 2, col: st > 0 ? piedra(st) : undefined, p: { dy: q.dy, head: [q.hx, q.hy], ha: q.ha, jaw: Math.max(0, q.jaw), lid: o.hurt > .3 && !T ? .95 : q.lid, f1: [q.ax, q.ay], f2: [q.bx, q.by], arm: q.arm, tail: q.tail, lie: lie ? 1 : 0 } });
    if (q.lid > .6 && !T) for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1, A = c.globalAlpha; c.globalAlpha = A * Math.sin(u * Math.PI) * .7; D.ellipse(c, q.hx - 130 - u * 46, q.hy + 34 - u * 26, 8 + 12 * u, 6 + 8 * u, '#f0dcd8'); c.globalAlpha = A; } // jadea
    if (T > TUMBA * .7 && T < ALZA + .5) polvo(c, (T - TUMBA * .7) / 2, 1);
    c.restore();
  }
  const polvo = (c, k, a) => { const r = D.rng(5), A = c.globalAlpha; for (let i = 0; i < 24; i++) { const x = -330 + r() * 760, y = r() * 150, q = 12 + r() * 24, u = Math.max(0, Math.min(1, k * 1.6 - r() * .6)); c.globalAlpha = A * a * Math.sin(u * Math.PI) * .6; D.circle(c, x, -y * u - 4, q * (.4 + u), '#fff0ce'); } c.globalAlpha = A; };
  function losa(c, T, t, dir) { // la losa se levanta del suelo, con el esqueleto entero
    const k = 1 - (1 - Math.min(1, T / 1.5)) ** 3, shake = T < 1.4 ? Math.sin(t * 50) * 3 * (1 - T / 1.4) : 0; c.save(); if (dir > 0) c.scale(-1, 1); // no se ve del revés
    D.glow(c, 0, -210, 420, '255,236,180', .55 * k); c.save(); c.beginPath(); c.rect(-700, -1200, 1400, 1203); c.clip(); c.translate(shake, (1 - k) * 440); c.scale(LOSA, LOSA); S.losaMupa(c); c.restore();
    for (const [x, w, h] of [[-250, 70, 26], [-170, 50, 18], [226, 76, 30], [150, 46, 16]]) K.form(c, '#a07a4a', [x - w * .5, 4], [x - w * .45, -h * .8, x - w * .15, -h, x, -h], [x + w * .3, -h, x + w * .5, -h * .5, x + w * .5, 4]); if (T < 1.6) polvo(c, T / 1.4, .9); c.restore();
  }

  // Barra de vida: ocho huesos con la calavera delante; cada golpe suelta uno. cover: lo que queda de cada uno, de 0 a 1.
  const hueso = (c, L, w, a, b) => { for (const k of [-1, 1]) for (const m of [-1, 1]) D.circle(c, k * L / 2, m * w * .55, w * .72, b); D.round(c, -L / 2, -w * .45, L, w * .9, w * .3, b); for (const k of [-1, 1]) for (const m of [-1, 1]) D.circle(c, k * L / 2, m * w * .55 - 1.5, w * .58, a); D.round(c, -L / 2, -w * .45, L, w * .62, w * .3, a); };
  function bar(c, cover, t) {
    const w = 520; D.round(c, -w / 2 - 16, -42, w + 32, 84, 14, '#0d0b1e'); D.round(c, -w / 2 - 8, -34, w + 16, 68, 10, '#4a3a46'); D.round(c, -w / 2 - 8, -34, w + 16, 6, 3, '#a8929a');
    c.save(); c.translate(-w / 2 + 62, 8); c.scale(-.44, .44); c.translate(50, 0); S.concaHead(c, S.CONCA, { jaw: .25 + .1 * Math.sin(t * 3), lid: .2 }, t); c.restore();
    const n = cover.length; cover.forEach((q, i) => { const x = w / 2 - 22 - i * (w - 128) / (n - .2) - 4; c.save(); c.translate(x, 0); c.rotate(.22); c.scale(1, 1); c.globalAlpha *= .3; hueso(c, 6, 0, '#0d0b1e', '#0d0b1e'); c.rotate(Math.PI / 2); hueso(c, 34, 11, '#241a26', '#241a26'); c.globalAlpha /= .3; if (q > .01) { c.globalAlpha *= Math.min(1, q * 1.5); c.translate((1 - q) * 60, 0); c.rotate((1 - q) * 2); hueso(c, 34, 11, '#fff3d6', '#c8a878'); } c.restore(); });
  }

  const brasa = (c, t, glow = 1) => { // brasa sobre un cuenco de piedra: enciende la vara
    if (glow) { D.glow(c, 0, -46, 112, '255,150,50', .8 * glow); for (let i = 0; i < 10; i++) { const a = i * D.TAU / 10 + t * .35, r = i % 2 ? 80 : 66; K.limb(c, [[Math.cos(a) * 50, -46 + Math.sin(a) * 50], [Math.cos(a) * (r + 50) / 2, -46 + Math.sin(a) * (r + 50) / 2], [Math.cos(a) * r, -46 + Math.sin(a) * r]], 6, 1, '#ffd873'); } }
    S.flame(c, -9, -24, .8, t + 2); S.flame(c, 10, -24, .85, t + 5); S.flame(c, 0, -22, 1.35, t); K.form(c, '#54444e', [-34, -28], [-32, -4, -16, 0, 0, 0], [16, 0, 32, -4, 34, -28]); K.form(c, '#8a7480', [-31, -28], [-29, -8, -16, -5, -4, -5], [-14, -12, -18, -20, -18, -28]); D.ellipse(c, 0, -28, 34, 7, '#a8929a'); D.ellipse(c, 0, -28, 27, 4.6, '#d8431f'); for (const [x, w] of [[-14, 9], [2, 11], [16, 8]]) D.ellipse(c, x, -29, w, 4, '#ffb52e');
  };
  const roca = (c, s, seed) => { const r = D.rng(seed); c.save(); c.scale(s, s); K.shape(c, [[-36, -40], [-16, -56], [22, -50], [38, -18], [30, 24], [4, 52], [-24, 38], [-40, 4]], '#54444e'); K.shape(c, [[-32, -38], [-14, -52], [18, -46], [28, -20], [14, 10], [-10, 26], [-30, 4]], '#8a7480'); K.shape(c, [[-28, -36], [-13, -49], [12, -44], [4, -28], [-20, -18]], '#b8a0aa'); for (let i = 0; i < 3; i++) K.blade(c, [[-18 + r() * 20, -20 + i * 14], [r() * 14, -8 + i * 14], [8 + r() * 16, -14 + i * 16]], 4, '#54444e'); c.restore(); };
  const raices = (c, x, y, h, t) => { // enredaderas que cierran el paso, del suelo a lo alto
    for (const [d, w, col, f] of [[-15, 15, '#26402c', 1.7], [14, 14, '#26402c', .4], [0, 19, '#3a5f38', 0], [-5, 7, '#6f9a4a', 3]]) { const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([x + d + Math.sin(u * 19 + f) * 15 + Math.sin(t * 1.3 + u * 7 + f) * 3 * u, y + 6 - h * u]); } for (let i = 0; i + 2 < P.length; i += 2) K.limb(c, [P[i], P[i + 1], P[i + 2]], w * (1 - i * .02), w * (1 - (i + 2) * .02), col); }
    for (let i = 0; i < 22; i++) { const Y = i * 62 + 26; if (Y > h) break; const k = i % 2 ? 1 : -1, X = x + Math.sin(Y / h * 19) * 15; c.save(); c.translate(X, y - Y); c.rotate(k * (1 + Math.sin(t * 1.6 + i) * .08)); K.form(c, i % 3 ? '#4f8a3a' : '#7fae4a', [0, 0], [-14, -12, -12, -30, 0, -42], [12, -30, 14, -12, 0, 0]); K.blade(c, [[0, -4], [1, -20], [0, -38]], 2.6, '#26402c'); c.restore(); }
    K.form(c, '#2a2028', [x - 58, y + 4], [x - 40, y - 24, x - 16, y - 20, x, y - 28], [x + 18, y - 20, x + 40, y - 22, x + 58, y + 4]);
  };

  G.registerBoss('concavenator', {
    poses: POSES, draw, bar, stays: true, gate: raices, prize: brasa,
    shot: (c, n, t, dir) => S.lanza(c, t, .58, dir),
    stain: (c, x, y, k = 1) => { D.ellipse(c, x, y + 3, 54 * k, 8 * k, 'rgba(8,4,10,.6)'); },
    glob: (c, x, y, r) => { c.save(); c.translate(x, y); roca(c, r / 40, 3); c.restore(); },
    wave(c, x, y, s) { // el rugido, a ras de suelo, hacia la izquierda
      const t = performance.now() / 1000; c.save(); c.translate(x, y); c.scale(s, s); D.glow(c, 0, -26, 90, '255,190,120', .55); [['#c8641e', 20], ['#ff9a4a', 15], ['#ffe0b8', 10]].forEach(([col, w], i) => { const X = -36 + i * 26 + Math.sin(t * 18 + i) * 3, h = 62 - i * 11; K.blade(c, [[X + 22, 2], [X - 8, -h * .5], [X + 24, -h]], w, col); });
      for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1; D.circle(c, 24 + u * 60, -6 - u * 18 - i % 2 * 8, 11 * (1 - u), '#d8b8a8b0'); } c.restore();
    },
    omen(c, k, t) { for (let i = 0; i < 4; i++) { const u = (k * 2.2 + i * .27) % 1; D.circle(c, Math.sin(i * 2.6) * 20, -640 + 636 * u * u, 4 + i % 2 * 2, '#8a7480'); } }, // piedrecillas que avisan del cascote
    hand(c, k, t, q = .3) { const y = q < .12 ? -(1 - (q / .12) ** 2) * 700 : 0, end = Math.max(0, (q - .5) / .3); c.globalAlpha *= 1 - Math.min(1, end); c.translate(0, y - 48 + end * 22); c.rotate(.12); c.scale(1 + end * .2, 1 - end * .5); roca(c, 1.08, 4); if (!y && q < .4) for (const m of [-1, 1]) K.blade(c, [[m * 40, 46], [m * (60 + q * 90), 30], [m * (74 + q * 150), 44]], 9, '#c8b0b0'); },
    letter(c, i, size) { D.glow(c, 0, 0, size * 1.2, '255,226,150', .5); if (i % 3) hueso(c, size * .8, size * .2, '#fff3d6', '#c8a878'); else S.huevo(c, size / 60); } // huesos y huevos que vuelan hacia Cuenca
  });
})(globalThis.G ??= {});
