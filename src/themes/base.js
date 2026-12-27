// Tema base: paleta neutra y dibujos por defecto. Cada tema solo escribe lo que cambia.
(function (G) {
  G.themes = {};
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => {
    const out = { ...a };
    for (const k in b) out[k] = isObj(b[k]) && isObj(a[k]) ? merge(a[k], b[k]) : b[k];
    return out;
  };
  // registerTheme('id', {...})            hereda del tema base
  // registerTheme('id', {...}, 'pradera') hereda de otro tema
  G.registerTheme = (id, def, parent = 'base') => { G.themes[id] = { ...merge(G.themes[parent] || {}, def), id }; };

  // Utilidades de dibujo para temas y personajes
  const D = G.draw = {
    TAU: Math.PI * 2,
    circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, D.TAU); if (fill) { c.fillStyle = fill; c.fill(); } },
    ellipse(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, D.TAU); if (fill) { c.fillStyle = fill; c.fill(); } },
    round(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } },
    line(c, pts, color, width) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke(); },
    unlit(fn) { const glow = D.glow; D.glow = () => {}; D.plain = true; try { return fn(); } finally { D.glow = glow; D.plain = false; } }, // dibuja sin halos de luz (D.plain avisa al dibujo): en un icono o una silueta, el contorno los convertiría en una mancha
    glow(c, x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); },
    // Hexágono de esquinas redondeadas con el lado plano arriba. fill o stroke pueden ser null.
    hex(c, x, y, r, fill, stroke, width = 4) {
      const p = i => [x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3)], m = i => { const a = p(i), b = p(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
      c.beginPath(); c.moveTo(...m(0)); for (let i = 1; i <= 6; i++) c.arcTo(...p(i), ...m(i), r * .1); c.closePath();
      if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    },
    // Símbolo de Ibercover: dos hexágonos y su solape. Proporciones del brandbook (0,6 y 0,3 del radio).
    symbol(c, x, y, r, gap = 1, mid = '#ffc8c8') {
      const dx = r * .3 * gap, dy = r * .15 * gap;
      D.hex(c, x - dx, y - dy, r, '#00c8c8'); D.hex(c, x + dx, y + dy, r, '#ff0000');
      c.save(); D.hex(c, x - dx, y - dy, r); c.clip(); D.hex(c, x + dx, y + dy, r, mid); c.restore();
    },
    // El símbolo con contorno, para que destaque sobre cualquier fondo.
    badge(c, x, y, r, gap = 1) {
      const dx = r * .3 * gap, dy = r * .15 * gap; for (const k of [-1, 1]) D.hex(c, x + k * dx, y + k * dy, r, '#0d0b1e', '#0d0b1e', r * .3);
      D.symbol(c, x, y, r, gap);
    },
    rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  };

  // Dibujos por defecto. Origen (0,0) = punto de apoyo, salvo monedas y gemas (centro)
  // y plataformas (esquina superior izquierda). P = paleta del tema, t = segundos.
  const entities = {
    coin(c, P, t, i) {
      const k = Math.cos(t * 3.2 + i * .45), w = Math.max(.16, Math.abs(k)) * 16;
      c.translate(0, Math.sin(t * 2.4 + i * .5) * 3);
      D.ellipse(c, 0, 0, w + 3, 20, P.coinEdge); D.ellipse(c, 0, -1, w, 17, P.coin);
      if (w > 7) { D.ellipse(c, 0, -1, w * .5, 10, P.coinEdge); D.ellipse(c, w * .1, -1, w * .4, 9, P.coinLight); }
    },
    gem(c, P, t) {
      c.translate(0, Math.sin(t * 2) * 5); c.rotate(Math.sin(t * 1.3) * .12);
      const hex = (r, f) => { c.beginPath(); for (let a = 0; a < 6; a++) c.lineTo(Math.sin(a * Math.PI / 3) * r * .86, -Math.cos(a * Math.PI / 3) * r); c.closePath(); c.fillStyle = f; c.strokeStyle = f; c.lineJoin = 'round'; c.lineWidth = 6; c.fill(); c.stroke(); };
      hex(25, P.gemEdge); hex(19, P.gem);
      c.beginPath(); c.moveTo(0, -19); c.lineTo(-16, -9); c.lineTo(0, 1); c.lineTo(16, -9); c.closePath(); c.fillStyle = P.gemLight; c.fill();
    },
    ledge(c, P, w) {
      D.round(c, 0, 0, w, 24, 12, P.ledgeDark); D.round(c, 0, -3, w, 19, 10, P.ledge);
      D.round(c, 8, 0, w - 16, 5, 3, P.ledgeLight);
    },
    mover(c, P, w, h) {
      D.round(c, 0, 0, w, h + 4, 14, P.moverDark); D.round(c, 0, -3, w, h, 13, P.mover);
      D.round(c, 10, 1, w - 20, 5, 3, P.moverLight);
      for (const x of [w * .25, w * .75]) D.circle(c, x, h * .58, 4.5, P.moverDark);
    },
    sink(c, P, w, h, t, k) { // plataforma que se hunde: tablas sueltas que se abren al pisarla. k: 0 en su sitio, 1 hundida una casilla
      const n = Math.max(2, Math.round(w / 62)), s = w / n;
      for (let i = 0; i < n; i++) {
        c.save(); c.translate(s * (i + .5), 9); c.rotate((i % 2 ? 1 : -1) * .05 * k);
        D.round(c, -s / 2 + 2, -9, s - 4, 25, 9, P.ledgeDark); D.round(c, -s / 2 + 2, -12, s - 4, 20, 8, P.ledge); D.round(c, -s / 2 + 9, -9, s - 18, 4, 2, P.ledgeLight);
        c.beginPath(); c.moveTo(-9, 16); c.quadraticCurveTo(0, 19, 9, 16); c.quadraticCurveTo(4, 24, 0, 32); c.quadraticCurveTo(-4, 24, -9, 16); c.fillStyle = P.ledgeDark; c.fill(); // punta hacia abajo: avisa de que cae
        c.restore();
      }
    },
    spring(c, P, k) { // k = 1 recién usado, 0 en reposo
      const h = 24 + k * 22;
      for (let i = 0; i < 3; i++) D.ellipse(c, 0, -5 - i * (h - 10) / 3, 17, 5, i % 2 ? P.springDark : P.springCoil);
      D.round(c, -32, -h - 4, 64, 14, 7, P.springDark); D.round(c, -32, -h - 6, 64, 11, 6, P.spring);
    },
    enemy(c, P, t, dead) { // mira a la derecha
      const s = Math.sin(t * 9);
      if (!dead) for (const k of [-1, 1]) D.ellipse(c, k * 12 + s * k * 3, -4 - Math.max(0, s * k) * 4, 9, 5, P.enemyDark);
      c.scale(1 + s * .025, dead ? .35 : 1 - s * .03);
      c.beginPath(); c.moveTo(-27, -8); c.bezierCurveTo(-29, -54, 29, -54, 27, -8); c.quadraticCurveTo(0, 0, -27, -8); c.fillStyle = P.enemy; c.fill();
      for (const [x, y] of [[-12, -39], [1, -46], [-22, -24]]) { c.beginPath(); c.moveTo(x - 6, y + 4); c.lineTo(x - 5, y - 11); c.lineTo(x + 6, y + 1); c.closePath(); c.fillStyle = P.enemyAccent; c.fill(); }
      D.ellipse(c, 9, -20, 16, 11, P.enemyFace);
      for (const x of [4, 16]) { D.ellipse(c, x, -22, 4.5, 6, '#fff'); D.circle(c, x + 1.5, -21, 2.6, P.ink); }
      D.line(c, [[-2, -31], [7, -27]], P.ink, 3); D.line(c, [[22, -31], [14, -27]], P.ink, 3);
    },
    box(c, P, t, used) { // bloque de interrogación, igual en todos los mundos. Origen en el centro, 64x64
      const [edge, face, light, stud] = used ? ['#5d4a3c', '#a08a76', '#b8a390', '#7c6857'] : ['#a85a00', '#ffb71f', '#ffdc6b', '#d98200'];
      D.round(c, -32, -32, 64, 64, 12, edge); D.round(c, -32, -32, 64, 58, 12, face); D.round(c, -25, -28, 50, 5, 2.5, light);
      for (const x of [-22, 22]) for (const y of [-17, 15]) D.hex(c, x, y, 4.5, stud);
      if (used) return;
      const q = (y, col) => { c.save(); c.translate(0, y); c.beginPath(); c.arc(0, -8, 10, Math.PI * .98, Math.PI * 2.32); c.quadraticCurveTo(0, 2, 0, 7); c.strokeStyle = col; c.lineWidth = 7.5; c.lineCap = c.lineJoin = 'round'; c.stroke(); D.circle(c, 0, 18, 4.6, col); c.restore(); };
      c.translate(0, -5 + Math.sin(t * 3) * 1.2); q(4, '#a85a00'); q(0, '#ffffff');
    },
    brick(c, P) {
      D.round(c, -32, -32, 64, 64, 8, P.brickDark);
      for (const [x, y, w] of [[-29, -29, 34], [8, -29, 21], [-29, -9, 18], [-8, -9, 37], [-29, 11, 34], [8, 11, 21]]) { D.round(c, x, y, w, 17, 4, P.brick); D.round(c, x + 3, y + 2, w - 6, 4, 2, P.brickLight); }
    },
    drop(c, P, t, { phase, k }) { // gota que cae. Origen: su punto más bajo; al salpicar, el suelo. k va de 0 a 1 en cada fase
      if (phase === 'splash') { c.globalAlpha *= 1 - k; for (const m of [-2, -1, 1, 2]) D.circle(c, m * 13 * (.5 + k), -Math.sin(k * Math.PI) * (34 - Math.abs(m) * 9), 6 - k * 3, P.drop); D.ellipse(c, 0, -1, 14 + k * 20, 5, P.drop); return; }
      const s = phase === 'warn' ? .35 + k * .65 : 1; c.scale(s, s);
      c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(4, -32, 15, -26, 15, -14); c.arc(0, -14, 15, 0, Math.PI); c.bezierCurveTo(-15, -26, -4, -32, 0, -46); c.fillStyle = P.drop; c.fill(); D.ellipse(c, -5, -15, 3, 6, '#ffffff55', .3);
    },
    // --- Trampas de src/core/traps.js
    flyer(c, P, t, dead) { // enemigo volador. Origen: los pies; mira a la derecha
      const f = dead ? 14 : Math.sin(t * 11) * 15, form = (col, k) => { c.beginPath(); c.moveTo(k * 8, -24); c.quadraticCurveTo(k * 26, -44 - f, k * 44, -30 - f); c.quadraticCurveTo(k * 34, -20, k * 9, -12); c.closePath(); c.fillStyle = col; c.fill(); };
      if (dead) c.scale(1, .4); form(P.enemyDark, -1); form(P.enemy, 1);
      D.ellipse(c, 0, -21, 20, 19, P.enemy); D.ellipse(c, 6, -15, 13, 10, P.enemyFace); for (const x of [2, 13]) { D.ellipse(c, x, -20, 4.5, 6, '#fff'); D.circle(c, x + 1.5, -19, 2.6, P.ink); }
    },
    blink(c, P, w, h, t, k) { c.globalAlpha *= .14 + .86 * k; this.mover(c, P, w, h, t, 0); }, // plataforma intermitente: al irse queda su sombra
    swing(c, P, w, h, t, o) { // plataforma colgada. o: { x, y } punto del que cuelga, respecto a su esquina; a: ángulo
      for (const x of [14, w - 14]) for (let i = 1; i < 16; i++) { const u = i / 16; D.circle(c, x + (o.x - x) * u, 4 + (o.y - 4) * u, 3.4, i % 2 ? P.moverDark : P.moverLight); }
      D.circle(c, o.x, o.y, 9, P.moverDark); c.translate(w / 2, 0); c.rotate(-o.a * .35); c.translate(-w / 2, 0); this.mover(c, P, w, h, t, 0);
    },
    cannon(c, P, t, warn, far) { // mira a la derecha. warn: avance del aviso, de 0 a 1; far: lo que se ha alejado la bala
      const kick = far > 0 && far < 150 ? (1 - far / 150) * 9 : 0, s = 1 + (warn ? Math.sin(warn * 34) * .025 * warn : 0); c.save(); c.translate(-kick, -44); c.scale(s, 2 - s);
      c.beginPath(); c.moveTo(-34, -20); c.quadraticCurveTo(-48, 0, -34, 20); c.lineTo(66, 15); c.lineTo(66, -15); c.closePath(); c.fillStyle = '#2b2a38'; c.fill(); D.round(c, 58, -20, 14, 40, 5, '#4a4a5e'); D.round(c, -26, -15, 78, 7, 3, '#5d5d74'); c.restore();
      if (warn) D.glow(c, 72, -46, 26 + warn * 34, '255,170,60', .3 + .6 * warn);
      D.circle(c, -4, -21, 23, P.brickDark); D.circle(c, -4, -22, 18, P.brick); for (let i = 0; i < 6; i++) { c.save(); c.translate(-4, -22); c.rotate(i * Math.PI / 3); D.round(c, -2, -18, 4, 18, 1, P.brickDark); c.restore(); } D.circle(c, -4, -22, 6, P.brickDark);
    },
    ball(c, P, t) { D.circle(c, 0, 0, 23, '#17121c'); D.circle(c, -2, -2, 20, '#3a3650'); D.ellipse(c, -8, -10, 7, 4, '#77718f', -.6); for (const x of [2, 13]) { D.ellipse(c, x, -1, 4.6, 6, '#fff'); D.circle(c, x + 1.6, 0, 2.6, P.ink); } },
    geyser(c, P, t, { phase, k }, up) { // chorro. Origen: el suelo; up: altura
      D.ellipse(c, 0, 1, 40, 8, P.groundDeep); D.ellipse(c, 0, 0, 30, 5, '#bfeaf4');
      if (phase === 'warn') for (let i = 0; i < 6; i++) { const u = (t * 2.4 + i / 6) % 1; D.circle(c, Math.sin(i * 2.4) * 22, -u * 30 * (.4 + k), 7 * (1 - u) * (.4 + k), '#e8fbff'); }
      if (phase !== 'on') return; const h = up * Math.min(1, k * 7, (1 - k) * 9), K = G.trazo; if (h < 4) return;
      K.form(c, '#8fd4e8', [-26, 2], [-20, -h * .4, -24, -h * .8, -34, -h], [34, -h], [24, -h * .8, 20, -h * .4, 26, 2]);
      for (let i = 0; i < 6; i++) { const u = (t * 1.9 + i * .37) % 1, x = (i % 3 - 1) * 13; K.blade(c, [[x, -h * u * .8], [x * 1.1, -h * (u * .8 + .1)], [x * 1.2, -h * (u * .8 + .2)]], 9, '#f4fdff'); }
      for (let i = 0; i < 7; i++) D.circle(c, (i - 3) * 12, -h - 4 + Math.sin(t * 9 + i * 2) * 6, 13 + i % 3 * 4, i % 2 ? '#d9f5fb' : '#ffffff');
    },
    stomp(c, P, t, { phase, k }) { // pisotón. Origen: el suelo
      const q = phase === 'warn' ? k : phase === 'lift' ? 1 - k : 1; D.ellipse(c, 0, 3, 30 + 58 * q, 6 + 8 * q, `rgba(10,8,20,${.25 + .4 * q})`); if (phase === 'warn') return;
      const y = phase === 'fall' ? -(1 - k * k) * 900 : phase === 'lift' ? -k * k * 900 : 0; D.round(c, -62, y - 1000, 124, 1000, 30, P.enemyDark); D.round(c, -72, y - 40, 144, 42, 18, P.enemy);
    },
    nest(c, P, t, k) { // huevo que va a abrirse. k: 0 quieto; hasta 1, temblando
      D.ellipse(c, 0, -3, 32, 8, P.brickDark); c.save(); c.rotate(k ? Math.sin(t * 42) * .16 * k : 0); D.ellipse(c, 0, -25, 21, 25, P.enemyDark); D.ellipse(c, 0, -26, 18, 22, P.enemyFace); if (k > .35) D.line(c, [[-15, -28], [-6, -22], [1, -31], [9, -23], [15, -29]], P.enemyDark, 3); c.restore();
    },
    wind(c, P, w, h, t, k, dir) { // racha. Origen: esquina de lo que se ve; k: fuerza
      const A = c.globalAlpha, B = G.trazo.blade; for (let i = 0; i < 22; i++) {
        const v = 900 + i * 137 % 500, L = 120 + i * 67 % 150, span = w + 2 * L, q = (i * 271 + t * v) % span, x = dir < 0 ? w + L - q : q - L, y = h - 30 - (i * 149 % Math.max(200, h - 40)), b = Math.sin(t * 5 + i) * 6;
        c.globalAlpha = A * k * (.35 + (i % 3) * .2); B(c, [[x, y], [x - dir * L * .5, y - 9 + b], [x - dir * L, y + b]], 6, '#ffffff'); if (i % 4 === 0) B(c, [[x, y], [x + dir * 26, y + 4], [x + dir * 24, y + 22], [x + dir * 7, y + 17]], 5, '#ffffff');
      } c.globalAlpha = A;
    },
    checkpoint(c, P, t, on) { // on: 0..1
      D.round(c, -4, -92, 8, 92, 4, P.post);
      D.circle(c, 0, -94, 8, on ? P.check : P.checkOff);
      const y = -34 - on * 50, w = Math.sin(t * 4) * 5;
      c.beginPath(); c.moveTo(3, y); c.quadraticCurveTo(24, y - 8 + w, 46, y + 2 + w); c.quadraticCurveTo(38, y + 14, 46, y + 28 + w); c.quadraticCurveTo(24, y + 20 - w, 3, y + 28); c.closePath();
      c.fillStyle = on ? P.check : P.checkOff; c.fill();
    },
    goal(c, P, t, won) { // portal
      c.translate(0, -78);
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * D.TAU / 12 + t * (won ? 2.5 : .5)); D.ellipse(c, 0, -64, 11, 17, i % 2 ? P.goal : P.goalAlt); c.restore(); }
      D.circle(c, 0, 0, 56, P.goalEdge); D.circle(c, 0, 0, 48, P.goalCore);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 38 - i * 12, t * 2 + i, t * 2 + i + 3.6); c.strokeStyle = P.goalSwirl; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); }
    }
  };

  G.themes.base = {
    id: 'base', name: 'Base',
    palette: {
      ink: '#27213c', sky: ['#cfd6dd', '#dfe4e9', '#eef1f3'],
      ground: '#8b95a1', groundDeep: '#5d6773', groundMark: '#a3acb7', cap: '#4c5560', capLight: '#77828e', capShade: '#39414a', abyss: '90,100,112',
      ledge: '#6f7bd9', ledgeDark: '#4a54a8', ledgeLight: '#a4adf2', mover: '#2fa4a0', moverDark: '#1e7370', moverLight: '#86dcd8',
      coin: '#ffd22e', coinEdge: '#d98200', coinLight: '#fff1a1', gem: '#ff5fa8', gemEdge: '#b01f68', gemLight: '#ffc2de',
      spring: '#ff7a3d', springDark: '#b8431a', springCoil: '#f3f3f3', enemy: '#8b4fd0', enemyDark: '#4d2585', enemyAccent: '#ffcf3f', enemyFace: '#f0dcff',
      drop: '#15101f', brick: '#e8804a', brickDark: '#a34a22', brickLight: '#ffb488',
      post: '#ffffff', check: '#ff4f6d', checkOff: '#a9b0b8', goal: '#ffcf3f', goalAlt: '#ff7a3d', goalEdge: '#ffffff', goalCore: '#3b7ddd', goalSwirl: '#bfe0ff'
    },
    tiles: { radius: 16, scallop: 22, capDepth: 20, mark: null }, // mark(c, P, rnd): detalle dentro del suelo
    layers: [],      // fondos con parallax: { parallax, fill, paint(c, w, h, rnd) }
    props: [],       // adornos sobre el suelo: { every, paint(c, P, rnd, t) }
    light: null,     // { color:'r,g,b', radius, alpha, shade } halo alrededor del jugador
    ambient: null,   // { count, colors, size, fall, drift, shape }
    particles: {
      jump: { count: 7, colors: ['#ffffff'], size: 7, speed: 130, life: .35, spread: 'floor' },
      land: { count: 10, colors: ['#ffffff'], size: 8, speed: 190, life: .4, spread: 'floor' },
      skid: { count: 2, colors: ['#ffffff'], size: 6, speed: 90, life: .3, spread: 'floor' },
      coin: { count: 9, colors: ['#fff1a1', '#ffd22e'], size: 5, speed: 230, life: .45, shape: 'spark' },
      gem: { count: 24, colors: ['#ffc2de', '#ff5fa8', '#ffffff'], size: 7, speed: 380, life: .7, shape: 'spark' },
      stomp: { count: 14, colors: ['#8b4fd0', '#ffcf3f'], size: 8, speed: 300, life: .5, gravity: 900 },
      spring: { count: 10, colors: ['#ff7a3d', '#ffffff'], size: 6, speed: 260, life: .4, shape: 'spark' },
      sink: { count: 6, colors: ['#ffffff', '#cfd6dd'], size: 5, speed: 90, life: .5, gravity: 500 },
      die: { count: 22, colors: ['#ffffff', '#ff4f6d'], size: 9, speed: 380, life: .55, gravity: 700 },
      spawn: { count: 12, colors: ['#ffffff'], size: 6, speed: 220, life: .4, shape: 'spark' },
      checkpoint: { count: 18, colors: ['#ff4f6d', '#ffffff'], size: 6, speed: 300, life: .6, shape: 'spark' },
      cannon: { count: 14, colors: ['#ffffff', '#cfc6c0', '#ffb347'], size: 13, speed: 260, life: .6 },
      ballhit: { count: 12, colors: ['#2b2a38', '#5d5d74', '#ffb347'], size: 9, speed: 320, life: .5, gravity: 900 },
      ballend: { count: 8, colors: ['#cfc6c0', '#8a8492'], size: 10, speed: 160, life: .5 },
      right: { count: 26, colors: ['#ffffff', '#00c8c8', '#ff3030'], size: 7, speed: 420, life: .7, shape: 'spark' },
      grow: { count: 16, colors: ['#ffffff', '#ffcf3f'], size: 8, speed: 260, life: .5, shape: 'spark' },
      wrong: { count: 8, colors: ['#a9b0b8'], size: 9, speed: 120, life: .5 },
      hurt: { count: 12, colors: ['#ffffff', '#ff4f6d'], size: 7, speed: 260, life: .4 },
      break: { count: 12, colors: ['#e8804a', '#a34a22'], size: 13, speed: 420, life: .7, gravity: 1500 },
      win: { count: 60, colors: ['#ffcf3f', '#ff4f6d', '#3b7ddd', '#ffffff'], size: 9, speed: 560, life: 1.3, gravity: 500 },
      power: { count: 40, colors: ['#ffcb45', '#fff0b0', '#ffffff'], size: 8, speed: 480, life: .9, shape: 'spark' },
      prize: { count: 20, colors: ['#ffcb45', '#fff0b0'], size: 7, speed: 300, life: .6, shape: 'spark' },
      shoot: { count: 5, colors: ['#ffcb45', '#fff0b0'], size: 5, speed: 180, life: .3, shape: 'spark' },
      fizzle: { count: 8, colors: ['#fff4d6', '#ffcb45'], size: 6, speed: 200, life: .35 },
      bosshit: { count: 22, colors: ['#15110e', '#2b2420', '#ffcb45'], size: 11, speed: 460, life: .7, gravity: 1100 },
      bosswake: { count: 18, colors: ['#15110e', '#2b2420'], size: 11, speed: 360, life: .7, gravity: 900 },
      bossdown: { count: 50, colors: ['#15110e', '#2b2420', '#5b5048', '#ffcb45'], size: 13, speed: 620, life: 1.1, gravity: 900 },
      slam: { count: 14, colors: ['#15110e', '#5b5048'], size: 9, speed: 300, life: .5, gravity: 800 },
      splat: { count: 9, colors: ['#15110e', '#2b2420'], size: 7, speed: 230, life: .4, gravity: 900 },
      hand: { count: 8, colors: ['#15110e', '#2b2420'], size: 8, speed: 260, life: .4, gravity: 900 },
      thud: { count: 18, colors: ['#ffffff', '#cfc6c0'], size: 12, speed: 340, life: .55, spread: 'floor' },
      charge: { count: 10, colors: ['#ffffff', '#cfc6c0'], size: 11, speed: 260, life: .5, spread: 'floor' },
      geyser: { count: 12, colors: ['#ffffff', '#bfeaf4'], size: 8, speed: 320, life: .5, gravity: 700 },
      hatch: { count: 12, colors: ['#fff3d6', '#d8b88a'], size: 8, speed: 300, life: .5, gravity: 1000 },
      hop: { count: 14, colors: ['#ffcf3f', '#00c8c8', '#ff4f6d', '#ffffff'], size: 7, speed: 420, life: .9, gravity: 420 }
    },
    sounds: { // sintetizados; notes = [Hz...], slide = multiplicador final de tono
      jump: { wave: 'triangle', notes: [330], slide: 1.9, dur: .14, vol: .22 },
      land: { wave: 'sine', notes: [130], slide: .5, dur: .09, vol: .22 },
      coin: { wave: 'triangle', notes: [880, 1320], dur: .09, vol: .22 },
      gem: { wave: 'triangle', notes: [660, 880, 1100, 1320], dur: .1, vol: .2 },
      cannon: { wave: 'sawtooth', notes: [92], slide: .4, dur: .22, vol: .16 },
      ballhit: { wave: 'square', notes: [180], slide: .4, dur: .13, vol: .1 },
      gust: { wave: 'sine', notes: [420, 560, 470], slide: 1.25, dur: .3, vol: .05 },
      thud: { wave: 'sine', notes: [70], slide: .5, dur: .28, vol: .32 },
      charge: { wave: 'sawtooth', notes: [110, 92], slide: .7, dur: .22, vol: .13 },
      geyser: { wave: 'sine', notes: [180], slide: 3, dur: .3, vol: .12 },
      nest: { wave: 'triangle', notes: [760, 700, 820], dur: .05, vol: .1 },
      hatch: { wave: 'triangle', notes: [520, 910], slide: 1.3, dur: .08, vol: .15 },
      stomp: { wave: 'square', notes: [240], slide: .35, dur: .13, vol: .1 },
      spring: { wave: 'sine', notes: [220], slide: 3.4, dur: .28, vol: .25 },
      sink: { wave: 'triangle', notes: [196], slide: .6, dur: .16, vol: .16 },
      die: { wave: 'sawtooth', notes: [300], slide: .3, dur: .25, vol: .15 },
      checkpoint: { wave: 'triangle', notes: [523, 659, 784], dur: .11, vol: .2 },
      sprout: { wave: 'triangle', notes: [262, 330, 392, 523], dur: .13, vol: .18 },
      carry: { wave: 'triangle', notes: [523, 659], dur: .08, vol: .18 },
      question: { wave: 'triangle', notes: [440, 660], dur: .1, vol: .2 },
      tick: { wave: 'sine', notes: [880], dur: .05, vol: .12 },
      unfold: { wave: 'sine', notes: [330, 494, 659], dur: .1, vol: .14 },
      right: { wave: 'triangle', notes: [523, 784, 1047], dur: .1, vol: .22 },
      wrong: { wave: 'sine', notes: [220, 165], dur: .18, vol: .2 },
      hurt: { wave: 'sawtooth', notes: [420], slide: .4, dur: .2, vol: .15 },
      power: { wave: 'triangle', notes: [392, 523, 659, 784, 1047, 1319], dur: .1, vol: .22 },
      prize: { wave: 'triangle', notes: [784, 988, 1175], dur: .1, vol: .18 },
      shoot: { wave: 'triangle', notes: [620], slide: 1.7, dur: .1, vol: .16 },
      fizzle: { wave: 'sine', notes: [300], slide: .6, dur: .07, vol: .1 },
      bosshit: { wave: 'square', notes: [196, 131], slide: .6, dur: .12, vol: .13 },
      bosswake: { wave: 'sawtooth', notes: [82, 98, 73], slide: .8, dur: .3, vol: .15 },
      warn: { wave: 'sine', notes: [147, 175], slide: 1.3, dur: .16, vol: .2 },
      spit: { wave: 'sine', notes: [260], slide: .5, dur: .12, vol: .18 },
      splat: { wave: 'sine', notes: [170], slide: .5, dur: .09, vol: .14 },
      slam: { wave: 'sawtooth', notes: [98], slide: .4, dur: .26, vol: .2 },
      hand: { wave: 'triangle', notes: [130], slide: 2.2, dur: .14, vol: .18 },
      tired: { wave: 'sine', notes: [294, 247, 196], slide: .85, dur: .2, vol: .16 },
      bossdown: { wave: 'triangle', notes: [196, 247, 294, 392, 494, 587, 784], dur: .13, vol: .22 },
      splash: { wave: 'sine', notes: [210], slide: .4, dur: .1, vol: .1 },
      bump: { wave: 'sine', notes: [150], slide: .6, dur: .08, vol: .22 },
      break: { wave: 'square', notes: [180, 120], slide: .5, dur: .07, vol: .1 }
    },
    entities
  };
  G.registerTheme('plano', { name: 'Bloques' }); // greybox: el juego sin arte
})(globalThis.G ??= {});
