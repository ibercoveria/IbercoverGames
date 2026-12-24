// 7. Fuego: el papel arde y la calma se vuelve épica. «Amor é fogo que arde sem se ver».
(function (G) {
  const D = G.draw, K = G.camoes, INK = '#150e0c';
  // «fuego» trazado con UnifrakturMaguntia (licencia OFL). Va como dibujo para no depender de que cargue la letra.
  const WORD = 'M-208 -123H-187Q-185 -123 -185 -122V-114Q-185 -112 -187 -112H-202Q-203 -112 -204 -111Q-204 -110 -204 -110Q-203 -103 -204 -91L-212 -36L-226 -20Q-227 -29 -228 -37Q-231 -74 -235 -112H-249Q-251 -112 -251 -114Q-251 -115 -249 -116Q-241 -117 -236 -124Q-231 -130 -232 -142Q-232 -159 -227 -171Q-222 -182 -206 -177Q-197 -174 -189 -172Q-182 -170 -179 -174Q-177 -177 -176 -176Q-175 -176 -176 -172Q-181 -158 -188 -153Q-195 -148 -210 -155Q-224 -162 -226 -149Q-229 -136 -221 -132Q-214 -127 -211 -125Q-210 -123 -208 -123ZM-110 -30 -110 -81Q-110 -102 -118 -104Q-118 -104 -118 -105Q-118 -106 -118 -107Q-107 -115 -100 -129Q-99 -130 -98 -130Q-97 -130 -96 -129Q-90 -115 -78 -107Q-77 -106 -77 -105Q-77 -104 -78 -104Q-86 -101 -86 -81V-38Q-86 -26 -81 -23Q-76 -19 -72 -25Q-71 -28 -69 -26Q-67 -25 -69 -22Q-73 -17 -76 -11Q-79 -5 -83 1Q-85 4 -88 2Q-107 -7 -110 -20Q-110 -21 -111 -21Q-112 -22 -113 -21Q-120 -15 -127 -9Q-134 -3 -136 2Q-138 5 -141 2Q-148 -6 -154 -10Q-160 -14 -171 -17Q-173 -18 -173 -19Q-173 -20 -172 -20Q-169 -22 -166 -25Q-164 -28 -164 -34V-86Q-164 -99 -168 -101Q-174 -105 -177 -99Q-178 -96 -180 -98Q-182 -99 -180 -102Q-176 -108 -173 -113Q-170 -119 -166 -125Q-164 -129 -161 -126H-161Q-139 -115 -139 -95L-139 -32Q-139 -29 -137 -28L-127 -19Q-126 -18 -124 -19Q-114 -26 -111 -29Q-110 -29 -110 -30ZM-20 3Q-20 0 -23 -1Q-26 -2 -28 -4Q-42 -13 -48 -27Q-54 -41 -54 -56Q-56 -91 -36 -109Q-28 -116 -19 -120Q-10 -124 0 -126Q3 -127 5 -123L22 -82Q24 -79 22 -78H21L-29 -59Q-30 -58 -30 -56Q-24 -29 -10 -22Q4 -14 18 -19Q20 -20 21 -19Q22 -18 20 -17Q10 -12 1 -6Q-8 -1 -15 4Q-16 5 -18 5Q-20 5 -20 3ZM-31 -66Q-31 -65 -30 -64Q-30 -64 -29 -64L-3 -74Q-1 -74 -2 -76L-16 -113Q-18 -116 -21 -114Q-28 -109 -30 -95Q-33 -80 -31 -66ZM102 -15Q93 -11 80 -6Q68 -1 61 4Q59 6 58 5Q56 5 57 3Q57 1 55 -4Q53 -9 50 -14Q42 -25 40 -34Q38 -44 36 -57Q35 -69 42 -80Q48 -91 60 -100Q67 -105 73 -111Q79 -117 84 -126Q86 -130 89 -126Q108 -105 128 -101Q134 -100 131 -97Q120 -81 121 -64Q122 -46 129 -29Q133 -14 132 6L106 14Q107 -2 104 -14Q104 -16 102 -15ZM109 -83Q102 -86 92 -92Q83 -98 79 -102L78 -102Q78 -102 78 -102Q74 -108 71 -103Q58 -84 60 -60Q62 -45 67 -32Q72 -19 82 -15L82 -15H82Q89 -13 100 -20Q101 -20 101 -22Q96 -36 97 -51Q98 -65 110 -80Q111 -82 109 -83ZM192 2Q191 5 188 2Q175 -14 147 -23Q145 -24 145 -25Q145 -26 146 -27Q154 -30 154 -43L154 -105Q154 -107 154 -108Q153 -108 154 -109Q154 -110 156 -110Q188 -112 213 -127Q214 -128 215 -128Q216 -128 216 -126Q218 -113 229 -100Q235 -93 239 -80Q243 -68 242 -59Q241 -49 236 -41Q231 -33 224 -27Q216 -19 207 -14Q198 -8 192 2ZM179 -107 180 -37Q180 -35 181 -34L203 -21Q206 -19 209 -22Q220 -34 219 -52Q219 -63 215 -71Q211 -80 205 -86Q196 -96 191 -110Q190 -111 190 -111Q189 -112 188 -111Q184 -110 180 -109Q179 -108 179 -107Z';
  // Recorrido de la pluma: los trazos de cada letra en el orden en que se escriben, por el centro de la tinta.
  const PEN = [
    [[-177, -174], [-190, -162], [-210, -167], [-226, -155], [-229, -135], [-220, -112], [-219, -60], [-216, -10], [-226, 50], [-245, 82], [-274, 106]], [[-250, -114], [-235, -117], [-185, -117]], // f
    [[-181, -99], [-166, -116], [-152, -98], [-151, -60], [-151, -25], [-139, 0]], [[-139, -2], [-125, -14], [-110, -27]], [[-98, -129], [-98, -100], [-98, -60], [-98, -28], [-86, 0]], [[-85, 0], [-79, -14], [-69, -25]], // u
    [[-2, -125], [-25, -112], [-42, -85], [-42, -50], [-32, -20], [-10, -4], [20, -19]], [[1, -125], [9, -102], [20, -79], [-5, -69], [-30, -61]], // e
    [[84, -122], [60, -94], [47, -60], [54, -25], [59, 3]], [[60, 2], [80, -10], [104, -20]], [[86, -127], [100, -107], [129, -99], [114, -80], [108, -55], [113, -20], [120, 10], [112, 45], [85, 70], [45, 78], [0, 69], [-50, 58], [-80, 58], [-108, 65], [-124, 85], [-112, 102], [-95, 108], [-78, 106]], // g: su cola es el propio rasgo, de una sola vez
    [[166, -109], [166, -60], [166, -30], [190, 0]], [[156, -109], [190, -114], [213, -119], [225, -90], [230, -60], [218, -30], [193, 0]] // o
  ], SPEED = 640, LIFT = .11, BLOTS = [[-262, -70, 5], [-274, -48, 3], [236, 16, 5], [252, 2, 3], [168, 52, 4]]; // unidades por segundo, pausa entre trazos y salpicaduras
  const BOX = { x: -284, y: -184, w: 540, h: 300 }, RES = 1.5; let ink;
  // Prepara la escritura una sola vez: a cada punto de la tinta le toca el instante en que la pluma pasa más cerca.
  const word = () => {
    if (ink) return ink; const pts = []; let end = 0;
    const paths = [new Path2D(WORD), new Path2D('M-228.2 -40C-225.5 20 -232 70 -274 106C-226 86 -206 20 -204.3 -90ZM132 0C134 62 96 94 40 86C-20 77 -84 52 -110 76C-128 94 -104 110 -78 106C-126 120 -148 86 -118 62C-84 36 -16 58 40 67C84 73 108 50 106 10Z')], fill = c => paths.forEach(o => c.fill(o)); // la palabra y, aparte, los rasgos de la f y de la g: juntos se restarían donde se cruzan
    for (const q of PEN) {
      for (let i = 0; i < q.length - 1; i++) { const [a, b, d, e] = [q[i - 1] || q[i], q[i], q[i + 1], q[i + 2] || q[i + 1]], L = Math.hypot(d[0] - b[0], d[1] - b[1]), n = Math.ceil(L / 4), at = (u, k) => .5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u ** 3); for (let k = 0; k < n; k++) pts.push([at(k / n, 0), at(k / n, 1), end += L / n / SPEED]); }
      end += LIFT;
    }
    const canvas = (k, kept) => { const o = document.createElement('canvas'); o.width = BOX.w * k; o.height = BOX.h * k; const c = o.getContext('2d', { willReadFrequently: !kept }); c.scale(k, k); c.translate(-BOX.x, -BOX.y); return c; };
    const read = canvas(1), mask = canvas(1, true), wet = canvas(RES, true), full = canvas(RES, true), cells = []; fill(read); full.fillStyle = INK; fill(full); const A = read.getImageData(0, 0, BOX.w, BOX.h).data;
    // Los puntos de la pluma, repartidos en casillas: para cada punto de tinta solo se miran las de alrededor.
    const Q = 16, NX = Math.ceil(BOX.w / Q) + 2, NY = Math.ceil(BOX.h / Q) + 2, grid = Array.from({ length: NX * NY }, () => []), box = (v, o, n) => Math.max(0, Math.min(n - 1, Math.floor((v - o) / Q) + 1)); pts.forEach((p, i) => grid[box(p[1], BOX.y, NY) * NX + box(p[0], BOX.x, NX)].push(i));
    for (let i = 0; i < BOX.w * BOX.h; i++) if (A[i * 4 + 3] > 8) {
      const x = i % BOX.w + BOX.x, y = (i / BOX.w | 0) + BOX.y, X = box(x, BOX.x, NX), Y = box(y, BOX.y, NY); let m = 1e9, at = 0;
      for (let r = 0; r < NX + NY && (r - 1) * Q * (r - 1) * Q <= m; r++) for (let v = Math.max(0, Y - r); v <= Math.min(NY - 1, Y + r); v++) for (let u = X - r; u <= X + r; u += v === Y - r || v === Y + r || !r ? 1 : 2 * r) if (u >= 0 && u < NX) for (const j of grid[v * NX + u]) { const a = pts[j][0] - x, b = pts[j][1] - y, q = a * a + b * b; if (q < m || q === m && j < at) { m = q; at = j; } }
      cells.push([pts[at][2], x, y]);
    }
    cells.sort((a, b) => a[0] - b[0]); return ink = { fill, mask, wet, full, cells, end, n: 0 };
  };
  // Se escribe sola, con el tiempo, en cuanto el fondo está quieto y a la vista. Queda escrita; solo vuelve a empezar si se deja de ver medio minuto (otra partida).
  const pen = { last: -99, start: null, still: 0, y: 0 };
  const writing = (c, w, h, t, calm, view) => {
    const m = c.getTransform(), W = c.canvas.width / m.a, o = word(), s = pen;
    if (t < s.last || t - s.last > 30) { s.start = null; s.still = 0; }
    K.spread(c, w, W < 1000 ? 1330 : 1480, 330, () => { // en pantallas estrechas, más a la izquierda para que quepa entera
      D.glow(c, 0, 400, 310, '255,244,208', .75);
      if (s.start === null) { s.still = Math.abs(m.f - s.y) < 3 && view.clear > .4 ? s.still + Math.min(.1, Math.max(0, t - s.last)) : 0; if (s.still > .25) { s.start = t; o.n = 0; o.mask.clearRect(BOX.x, BOX.y, BOX.w, BOX.h); } }
      const q = calm ? 1e9 : s.start === null ? -1 : t - s.start; if (q < 0) return;
      c.translate(0, 452); c.scale(.94, .94); c.rotate(-.07); c.fillStyle = INK;
      if (q > o.end) o.fill(c);
      else {
        for (; o.n < o.cells.length && o.cells[o.n][0] <= q; o.n++) o.mask.fillRect(o.cells[o.n][1] - 1, o.cells[o.n][2] - 1, 3, 3);
        const g = o.wet; g.globalCompositeOperation = 'source-over'; g.clearRect(BOX.x, BOX.y, BOX.w, BOX.h); g.drawImage(o.full.canvas, BOX.x, BOX.y, BOX.w, BOX.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(o.mask.canvas, BOX.x, BOX.y, BOX.w, BOX.h); c.drawImage(g.canvas, BOX.x, BOX.y, BOX.w, BOX.h);
      }
      BLOTS.forEach(([x, y, r], i) => { const k = Math.min(1, Math.max(0, (q - (i < 2 ? .9 : o.end - .5 + i * .06)) / .12)); if (k) D.circle(c, x, y, r * k, INK); }); // salpican al rematar la f y la o
    });
    s.last = t; s.y = m.f;
  };
  const flame = (c, H, W, cols) => cols.forEach((col, i) => { const k = 1 - i * .28; c.beginPath(); c.moveTo(-W * k, 6); c.bezierCurveTo(-W * k * 1.1, -H * k * .4, -W * k * .2, -H * k * .5, W * k * .1, -H * k); c.bezierCurveTo(W * k * .3, -H * k * .6, W * k * 1.1, -H * k * .4, W * k, 6); c.closePath(); c.fillStyle = col; c.fill(); });
  G.registerTheme('camoes-fuego', {
    name: 'Fuego', defaultSkin: 'camoes', entities: { ...K.entities,
      mover(c, P, w, h) { D.round(c, 0, 0, w, h, 6, P.moverDark); D.round(c, 0, -3, w, h - 6, 6, P.mover); for (let i = 0; i < 3; i++) D.line(c, [[14, 3 + i * 6], [w - 18 - i * 22, 3 + i * 6]], '#b98a5a', 2.5); }, // hoja de papel
      drop(c, P, t, { phase, k }) { // gota de tinta: se hincha, cae y se esparce
        const ink = '#0f0b0a', sheen = '#6d625c';
        if (phase === 'splash') {
          c.globalAlpha *= 1 - k * k; const q = 1 - (1 - k) ** 3;
          { D.ellipse(c, 0, -4, 20 + q * 30, 7, ink); D.ellipse(c, -6, -6, 11 + q * 14, 2, sheen); for (const [x, y, r] of [[-1, .7, 8], [-.55, 1.15, 6], [.05, 1.35, 7], [.6, 1.05, 6], [1, .65, 8]]) D.circle(c, x * q * 52, -6 - Math.sin(Math.min(1, q * 1.1) * Math.PI) * 38 * y, r * (1 - q * .4), ink); }
          return;
        }
        const s = phase === 'warn' ? .35 + k * .65 : 1, w = phase === 'warn' ? Math.sin(t * 16) * k * 1.6 : 0, H = phase === 'fall' ? 62 : 48; c.translate(w, 0); c.scale(s, s);
        K.form(c, ink, [0, -H], [4, -H * .66, 18, -32, 18, -18], [18, 6, -18, 6, -18, -18], [-18, -32, -4, -H * .66, 0, -H]);
        K.form(c, sheen, [-3, -H * .7], [-6, -34, -13, -28, -13, -17], [-13, -9, -9, -5, -5, -4], [-10, -14, -8, -28, -3, -H * .7]); D.ellipse(c, 7, -13, 3.4, 5.4, '#d9d0c6', -.5); D.circle(c, 3, -5.5, 1.8, '#d9d0c6'); if (phase === 'fall') for (const [y, r] of [[-H - 13, 4.6], [-H - 27, 2.8]]) D.ellipse(c, 0, y, r * .8, r * 1.4, ink); // brillo y estela: se distingue de las letras sin contorno
      },
      enemy(c, P, t, dead) { // ascua
        const s = Math.sin(t * 9); if (!dead) D.glow(c, 0, -22, 56, '255,150,50', .5); c.scale(1 + s * .04, dead ? .35 : 1 - s * .05); flame(c, 54, 27, ['#e8432e', '#ff8a2e', '#ffd34d']); K.face(c, 0, -17, P.ink, 12); } },
    palette: { ink: '#2a1018', sky: ['#b8985f', '#d8b678', '#c9572c'], abyss: '70,18,20', ground: '#4d3037', groundDeep: '#241319', groundMark: '#ff7a3a', cap: '#f0d9ac', capLight: '#fff4d6', capShade: '#c2482a',
      ledge: '#f0d9ac', ledgeDark: '#8f3a24', ledgeLight: '#fff4d6', mover: '#f7e6c0', moverDark: '#8f3a24', moverLight: '#ffffff', check: '#ffb52e', goal: '#ffcf3f', goalAlt: '#ff7a3d', spring: '#ff8a2e', springDark: '#8f2f26' },
    tiles: { radius: 12, scallop: 22, capDepth: 14, mark(c, P, rnd) { const w = 16 + rnd() * 26; K.blade(c, [[-w * .6, 0], [-w * .15, -6 + rnd() * 12], [w * .6, 2]], 5, P.groundMark + 'b0'); } },
    air: K.air('#8a5a3a70'),
    layers: [
      { parallax: .05, fill: '#7a2a24', paint(c, w, h) {
        const r = D.rng(5); for (let i = 0; i < 150; i++) { const x = 30 + r() * (w - 60), y = 190 + r() * 340, a = r() * 3; D.line(c, [[x, y], [x + Math.cos(a) * 11, y + Math.sin(a) * 5]], i % 3 ? '#a8793f38' : '#fff3d048', 2); } // fibras del papel
        word();
      }, live: writing },
      { parallax: .17, fill: '#5a1f22', paint(c, w, h, rnd) { for (let i = 0; i < 20; i++) { const x = i * 90, H = 90 + rnd() * 100; K.wrap(c, w, x, () => { c.translate(0, h); flame(c, H, 56, ['#a8322a', '#cf4c2c']); }); } c.fillStyle = '#5a1f22'; c.fillRect(0, h - 10, w, 16); } },
      { parallax: .38, fill: '#241319', floor: K.scatter(41, 120, ['#3b2028', '#8f3523', '#d9622e', '#4a2a30'], (P, x, y, s, r, i) => { if (i % 4 === 0) { K.wavelet(P[1], x, y, (46 + r() * 40) * s, 8 * s); K.wavelet(P[2], x + 10 * s, y, (24 + r() * 20) * s, 3.4 * s); } else K.oval(P[i % 2 ? 0 : 3], x, y, (18 + r() * 14) * s, 7 * s, r() * .3 - .15); }), paint(c, w, h, rnd) { // papeles quemados
        for (const [x, r, s] of [[240, -.12, 1], [760, .1, 1.15], [1330, -.06, 1.05]]) K.wrap(c, w, x, () => { c.translate(0, h - 60); c.rotate(r); c.scale(s, s); const edge = k => { c.beginPath(); c.moveTo(-90, 90); for (let i = 0; i <= 12; i++) c.lineTo(-90 + i * 15, -96 + (i * 37 % 29) - k); c.lineTo(90, 90); c.closePath(); }; edge(8); c.fillStyle = '#ff8a2e'; c.fill(); edge(0); c.fillStyle = '#3a1c20'; c.fill(); edge(-14); c.fillStyle = '#d9b27c'; c.fill(); for (let i = 0; i < 5; i++) { const e = 54 - i * 9; K.blade(c, [[-64, -46 + i * 18], [-64 + (e + 64) * .5, -48 + i * 18], [e, -45 + i * 18]], 5.5, '#8f5a3a'); } });
        for (let i = 0; i < 16; i++) { const x = 30 + i * 113, H = 40 + rnd() * 60; K.wrap(c, w, x, () => { c.translate(0, h); flame(c, H, 24, ['#e8432e', '#ff8a2e', '#ffd34d']); }); }
        c.fillStyle = '#241319'; c.fillRect(0, h - 12, w, 18);
      } }
    ],
    props: [
      { every: 5, paint(c, P, rnd, t) { const H = 34 + rnd() * 20, k = 1 + Math.sin(t * 7 + H) * .09; D.glow(c, 0, -20, 60, '255,150,50', .4); for (const r of [-.35, .35]) { c.save(); c.rotate(r); D.round(c, -24, -9, 48, 10, 5, '#5a3328'); c.restore(); } c.scale(1, k); flame(c, H, 15, ['#e8432e', '#ff8a2e', '#ffd34d']); } },
      { every: 6, paint(c, P, rnd) { c.scale(rnd() < .5 ? -1 : 1, 1); const page = (g, col) => K.form(c, col, [-30 + g, 2], [-34 + g, -14, -22, -30 + g], [-8, -24 + g], [0, -34 + g], [9, -22 + g], [20 - g, -27 + g], [26 - g, -12, 32 - g, 2]); page(0, '#ff8a2e'); page(3, '#3a1c20'); page(8, '#f0d9ac'); K.glint(c, -17, -13, 26, 2.6, '#a97a4c'); K.glint(c, -19, -6, 34, 2.6, '#a97a4c'); // página quemada
        } }
    ],
    light: { color: '255,180,90', radius: 230, alpha: .16 },
    ambient: { count: 44, colors: ['#ffb03a', '#ff7a3a', '#ffe08a'], size: 3, fall: -120, drift: 36, shape: 'circle' },
    particles: { jump: { colors: ['#ffb03a', '#fff4d6'] }, land: { colors: ['#ff8a2e', '#fff4d6'] }, stomp: { colors: ['#ff8a2e', '#ffd34d'] } }
  });
})(globalThis.G ??= {});
