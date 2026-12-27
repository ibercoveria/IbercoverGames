// Trampas, plataformas y meta de Gigantes del Pasado. Solo dibujo: las reglas están en src/core/traps.js. Va después de gigantes-escenarios.js.
(function (G) {
  const D = G.draw, K = G.trazo, S = G.gigantes, add = (ids, e) => { for (const id of ids.split(' ')) Object.assign(G.themes['gigantes-' + id].entities, e); };
  const TODOS = 'cueva grieta jungla valle tormenta mar sima neon pulso guarida cuenca', ease = k => k * k * (3 - 2 * k);

  // Nido: el huevo tiembla y se agrieta al acercarse. k: de 0 a 1
  add(TODOS, { nest(c, P, t, k) {
    const ramas = (y0, n) => { for (let i = 0; i < n; i++) K.blade(c, [[-46 + i * 4, y0 - i % 3 * 5], [0, y0 - 9 + i % 4 * 3], [46 - i * 3, y0 - 1 - i % 2 * 7]], 7, i % 2 ? '#7a4c24' : '#a8703a'); };
    D.ellipse(c, 0, 2, 46, 6, 'rgba(20,12,8,.3)'); ramas(-6, 6); c.save(); c.translate(0, -10); c.rotate(k ? Math.sin(t * 42) * .15 * k : Math.sin(t * 1.6) * .015); c.translate(0, -22); S.huevo(c, 1.05);
    if (k > .25) { const f = Math.min(1, (k - .25) / .5); K.blade(c, [[-20 * f, -6], [-9 * f, 2], [0, -7]], 4.5, '#4a2c1c'); K.blade(c, [[0, -7], [9 * f, 3], [20 * f, -5]], 4.5, '#4a2c1c'); if (k > .55) K.blade(c, [[0, -7], [3, -16], [-3, -24]], 3.6, '#4a2c1c'); } c.restore(); ramas(-1, 4);
  } });

  // Pisada del gigante: una pata que baja del cielo. La sombra crece antes.
  add('valle', { stomp(c, P, t, { phase, k }) {
    const q = phase === 'warn' ? ease(k) : phase === 'lift' ? 1 - k : 1; D.ellipse(c, 0, 4, 34 + 64 * q, 6 + 6 * q, `rgba(40,20,8,${.18 + .4 * q})`);
    if (phase === 'warn') return void (k > .3 && [-1, 1].forEach(m => { for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; D.circle(c, m * (30 + i * 22), -u * 22 * k, 5 * (1 - u), 'rgba(240,216,170,.8)'); } }));
    const y = phase === 'fall' ? -(1 - k * k) * 1600 : phase === 'lift' ? -ease(k) * 1600 : 0; c.translate(0, y);
    K.shape(c, [[-52, -880], [66, -880], [84, -2400], [-70, -2400]], '#5c7548'); K.shape(c, [[-52, -880], [44, -880], [60, -2400], [-70, -2400]], '#7f9a62'); S.pisoton(c, t);
  } });

  // Chorro de burbujas de una chimenea del fondo.
  const chimenea = (glow, roca, luz) => ({ geyser(c, P, t, { phase, k }, up) {
    const on = phase === 'on', h = on ? up * Math.min(1, k * 7, (1 - k) * 9) : 0;
    if (h > 4) {
      D.glow(c, 0, -h * .5, 150, glow, .4); const A = c.globalAlpha; c.globalAlpha = A * .55; K.form(c, luz[0], [-24, -18], [-26, -h * .4, -20, -h * .8, -40, -h], [40, -h], [20, -h * .8, 26, -h * .4, 24, -18]); c.globalAlpha = A;
      for (let i = 0; i < 5; i++) { const u = (t * 1.8 + i * .37) % 1, x = (i % 3 - 1) * 12; K.blade(c, [[x, -h * u * .8 - 18], [x * 1.1 + 4, -h * (u * .8 + .1) - 14], [x * 1.3, -h * (u * .8 + .2)]], 8, luz[1]); }
      for (let i = 0; i < 11; i++) { const u = (t * 1.3 + i * .29) % 1; S.burbuja(c, Math.sin(i * 2.4 + u * 5) * (16 + 16 * u), -20 - (h - 20) * u, 6 + i % 4 * 3); }
      for (let i = -2; i < 3; i++) S.burbuja(c, i * 20, -h + Math.abs(i) * 6 + Math.sin(t * 8 + i) * 4, 17);
    } else { const n = phase === 'warn' ? 7 : 2; for (let i = 0; i < n; i++) { const u = (t * (phase === 'warn' ? 1.6 : .5) + i / n) % 1; S.burbuja(c, Math.sin(i * 2.4) * 11, -28 - u * (phase === 'warn' ? 50 + 60 * k : 46), 3 + (i % 3) * 2 + (phase === 'warn' ? 4 * k : 0)); } }
    K.form(c, roca[0], [-60, 4], [-46, -12, -34, -26, -22, -32], [22, -32], [34, -26, 46, -12, 60, 4]); K.form(c, roca[1], [-48, 4], [-38, -10, -28, -24, -18, -29], [-4, -29], [-10, -16, -12, -6, -12, 4]); D.ellipse(c, 0, -31, 22, 5, roca[2]); if (phase === 'warn') D.glow(c, 0, -34, 50, glow, .7 * k);
  } });
  add('mar', chimenea('200,246,255', ['#2f6470', '#5f9aa0', '#123c56'], ['#bfeffa', '#ffffff'])); add('sima', chimenea('90,240,255', ['#24336e', '#4a62b0', '#0a1230'], ['#5fe0ff', '#e0ffff']));

  // Burbujas del mar: se pisan mientras suben; al acabar, estallan.
  add('mar sima', { blink(c, P, w, h, t, k, on) {
    if (on) { c.globalAlpha *= Math.min(1, .25 + k); const q = Math.min(1, .35 + k * .65); c.translate(w / 2, 14); c.scale(q, q); c.translate(-w / 2, -14); return this.mover(c, P, w, h, t); }
  } });

  // Ascensor: la cabeza de un gigante de cuello largo. Origen: esquina de la plataforma.
  add('jungla', { mover(c, P, w, h, t) {
    const a = '#7f9a62', d = '#5c7548', l = '#c4cf94', k = '#66804e', s = Math.sin(t * .8) * 6, m = w / 2, H = 1100, neck = (x, q, col) => K.limb(c, [[m + 46 + x, H], [m + 40 + x - s, H * .5], [m + 34 + x, 150], [m + 26 + x, 34]], q[0], q[1], col);
    neck(0, [230, 62], a); neck(-22, [70, 18], l); for (let i = 0; i < 7; i++) { const y = 90 + i * 62; D.ellipse(c, m + 52 + i * 5, y, 11 + i * 1.5, 7 + i, k, .3); }
    K.form(c, d, [6, 4], [2, 34, 40, 50, 90, 50], [130, 52, 168, 44, w - 6, 6], [w - 30, -2, 30, -2, 6, 4]); // mandíbula y cabeza, planas por arriba
    K.form(c, a, [0, 8], [-2, -4, 14, -6, 30, -5], [w - 40, -5], [w - 4, -6, w + 4, 8, w - 4, 20], [w - 24, 42, 110, 36, 70, 36], [30, 38, 2, 26, 0, 8]); K.blade(c, [[8, 25], [40, 32], [84, 27]], 4.5, d); K.form(c, d, [10, 8], [12, 2, 21, 2, 22, 8], [18, 12, 13, 12, 10, 8]);
    K.blade(c, [[14, -4], [m, -7], [w - 14, -4]], 6, '#d6e89a');
    const x = 88; if (t % 4.6 < .14) K.blade(c, [[x - 10, 12], [x, 17], [x + 10, 12]], 4, '#1c1512'); else { D.ellipse(c, x, 12, 11, 10, '#1c1512'); D.ellipse(c, x - 1, 12, 8.6, 8, '#ffd23e'); D.ellipse(c, x - 3, 12, 3, 6, '#1c1512'); D.circle(c, x - 5, 9, 2, '#fff'); } K.blade(c, [[x - 14, 2], [x, -1], [x + 15, 3]], 5, d);
    for (const [hx, r] of [[w - 20, .5], [w - 8, .9]]) { c.save(); c.translate(hx, 18); c.rotate(r); K.form(c, k, [0, 8], [-3, -2, -1, -12, 5, -18], [9, -8, 9, 2, 0, 8]); c.restore(); }
  } });

  // Losas que ceden: en la grieta, sillares; en el pulso, hexágonos de luz que se apagan.
  add('grieta', { sink(c, P, w, h, t, k) { const n = Math.max(2, Math.round(w / 62)), s = w / n; for (let i = 0; i < n; i++) { c.save(); c.translate(s * (i + .5), 10); c.rotate((i % 2 ? 1 : -1) * .07 * k); D.round(c, -s / 2 + 2, -11, s - 4, 34, 5, '#7a6238'); D.round(c, -s / 2 + 2, -14, s - 4, 29, 5, '#d8bd8a'); K.blade(c, [[-s / 2 + 8, -10], [0, -12], [s / 2 - 8, -10]], 5, '#f5e4b8'); K.blade(c, [[-6 + i % 2 * 10, -12], [2 + i % 2 * 6, -2], [-3 + i % 2 * 9, 14]], 3 + 3 * k, '#7a6238'); K.shape(c, [[-14, 23], [-5, 23], [-9, 33 + 6 * k]], '#7a6238'); K.shape(c, [[4, 23], [15, 23], [10, 30 + 4 * k]], '#a88a5c'); c.restore(); } } });
  add('pulso', { sink(c, P, w, h, t, k) { const n = 3, s = w / n, B = Math.floor(t * 2) % 3; for (let i = 0; i < n; i++) { const on = (1 - k) * (i === B ? 1 : .7), y = 14 + (i - 1) ** 2 * 4 * k; D.glow(c, s * (i + .5), y, 62, '40,232,224', .55 * on); D.hex(c, s * (i + .5), y, 35, '#0c0530', k > .35 ? '#ff4f9a' : '#28e8e0', 5); c.save(); c.globalAlpha *= .35 + .65 * on; D.hex(c, s * (i + .5), y, 24, k > .35 ? '#ff4f9a' : '#28e8e0'); D.hex(c, s * (i + .5), y, 13, '#e8ffff'); c.restore(); } D.round(c, 4, -5, w - 8, 6, 3, '#e8ffff'); } });

  // Al compás: se encienden por turnos; apagadas queda su contorno.
  add('neon pulso', { blink(c, P, w, h, t, k, on) {
    const [a, d, l, g] = ['#28e8e0', '#1a5fa0', '#e8ffff', '40,232,224'], A = c.globalAlpha; c.globalAlpha = A * .4; D.round(c, 0, -3, w, 26, 10, d); D.round(c, 5, 2, w - 10, 16, 6, '#1c0f48'); c.globalAlpha = A; if (!on) return;
    c.globalAlpha = A * k; for (const u of [.22, .5, .78]) D.glow(c, w * u, 10, 90, g, .4); D.round(c, 0, -3, w, 27, 10, d); D.round(c, 0, -4, w, 21, 9, a); D.round(c, 10, 0, w - 20, 5, 2.5, l); for (let i = 0; i < 5; i++) { const q = 5 + 5 * Math.abs(Math.sin(t * 5 + i * 1.1)); D.round(c, w * (i + .5) / 5 - 7, 16 - q, 14, q, 2, d); } c.globalAlpha = A;
  } });

  // Rayo: chispea en la nube, baja y deja el suelo encendido.
  const rayo = (c, H, w, seed, col) => { const r = D.rng(seed), P = [[0, 0]]; let x = 0; for (let y = -46; y > -H; y -= 46 + r() * 30) { x = (r() - .5) * 62; P.push([x, y]); } P.push([0, -H]); for (let i = 1; i < P.length; i++) K.limb(c, [P[i - 1], [(P[i - 1][0] + P[i][0]) / 2, (P[i - 1][1] + P[i][1]) / 2], P[i]], w * (.6 + .4 * i / P.length), w * (.6 + .4 * (i + 1) / P.length), col); for (let i = 2; i < P.length - 1; i += 3) K.blade(c, [P[i], [P[i][0] + 26, P[i][1] + 20], [P[i][0] + 34, P[i][1] + 58]], w * .8, col); };
  add('tormenta', { drop(c, P, t, { phase, k }) {
    if (phase === 'warn') { D.glow(c, 0, -20, 40 + 50 * k, '190,226,255', .7 * k); for (let i = 0; i < 4; i++) { const a = i * 1.7 + Math.floor(t * 14) * 2.1, r = 14 + 22 * k; K.blade(c, [[0, -20], [Math.cos(a) * r * .5 + 4, -20 + Math.sin(a) * r * .5 - 4], [Math.cos(a) * r, -20 + Math.sin(a) * r]], 5, '#e8f6ff'); } return; }
    const seed = Math.floor(t * 18), A = c.globalAlpha; if (phase === 'splash') { c.globalAlpha = A * (1 - k) ** 2; D.glow(c, 0, -10, 150, '214,240,255', .9); rayo(c, 900, 13, seed, '#8fc8f0'); rayo(c, 900, 6, seed, '#ffffff'); for (const m of [-2, -1, 1, 2]) K.blade(c, [[m * 10, -2], [m * 26, -16 - 10 * k], [m * (34 + 30 * k), -6]], 6, '#ffffff'); c.globalAlpha = A; return; }
    D.glow(c, 0, -30, 100, '190,226,255', .8); rayo(c, 420, 13, seed, '#8fc8f0'); rayo(c, 420, 6, seed, '#ffffff');
  } });

  // Meta: la iglesia de San Miguel, una sola vez y grande. Se entra por la portada; al ganar, tocan las campanas.
  const PORTADA = -30, G1 = 1.42; add('cuenca', { goal(c, P, t, won) {
    c.save(); D.ellipse(c, 60, 4, 470, 12, 'rgba(90,50,36,.28)'); S.sanMiguel(c, -PORTADA * G1, -14 * G1, G1);
    D.glow(c, 0, -70 * G1, 120, '255,236,180', .55 + .15 * Math.sin(t * 2));
    if (won) for (let i = 0; i < 6; i++) { const u = (t * .7 + i / 6) % 1, k = i % 2 ? 1 : -1, x = (-196 - PORTADA) * G1 + k * (30 + 90 * u), y = (-262 - 14) * G1 - 30 * u; c.globalAlpha = 1 - u; K.blade(c, [[x, y - 22], [x + k * 12, y], [x, y + 22]], 7, '#ffe08a'); } c.restore();
  } }); G.themes['gigantes-cuenca'].goalWidth = 640;

  // Polvo, piedra y cáscara en lugar de tinta.
  const P = { bosshit: ['#8a7480', '#e2c4a4', '#ff8a4a'], bosswake: ['#6f5c64', '#a8929a'], bossdown: ['#ecd7a6', '#c9a066', '#8a7480', '#fff3d6'], slam: ['#e2c4a4', '#8a7480'], hand: ['#8a7480', '#54444e'], power: ['#ff6a1e', '#ffb52e', '#fff2b0'], prize: ['#ff6a1e', '#ffb52e'], shoot: ['#ff6a1e', '#ffb52e'], fizzle: ['#ffb52e', '#d8431f'], gem: ['#fff3d6', '#d8b88a', '#ffffff'], checkpoint: ['#ff6a1e', '#ffb52e', '#fff2b0'], charge: ['#c8aaa0', '#8a7480'] };
  for (const id of TODOS.split(' ')) { const T = G.themes['gigantes-' + id]; T.particles = { ...T.particles }; T.sounds = { ...T.sounds }; /* copias: sin ellas se cambiarían los de todos los mundos */ for (const [k, colors] of Object.entries(P)) T.particles[k] = { ...T.particles[k], colors }; Object.assign(T.sounds, { warn: { wave: 'sawtooth', notes: [92, 78], slide: .8, dur: .22, vol: .13 }, slam: { wave: 'sawtooth', notes: [128, 86], slide: .4, dur: .42, vol: .2 }, bosswake: { wave: 'sawtooth', notes: [70, 110, 62], slide: .7, dur: .38, vol: .17 } }); }
})(globalThis.G ??= {});
