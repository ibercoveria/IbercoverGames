// Trazo común a todos los mundos: formas que se afinan, olas, barcos, suelos, nubes y agua. Sin nada propio de ningún proyecto.
// Cada mundo parte de aquí con su propio objeto (G.camoes, G.goya...) y puede cambiar una pieza sin tocar las de los demás.
(function (G) {
  let EDGE = new Float64Array(512), bx = 0, by = 0; // bordes de la cinta y último punto calculado por bend: curva suave que pasa por pts, con u de 0 a 1
  const spline = (a, b, d, e, t) => .5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
  const bend = (pts, N, top, u) => { const f = Math.min(top, u * N), i = Math.floor(f), t = f - i, a = pts[i > 0 ? i - 1 : 0], b = pts[i], d = pts[i < N ? i + 1 : N], e = pts[i + 2 < N ? i + 2 : N]; bx = spline(a[0], b[0], d[0], e[0], t); by = spline(a[1], b[1], d[1], e[1], t); };
  const D = G.draw, crestY = (f, x) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; f(m)[0] < x ? a = m : b = m; } return f(a)[1]; }; // altura de una ola en x
  const K = G.trazo = {
    // Repite un dibujo en los bordes para que la capa encaje consigo misma.
    wrap(c, w, x, fn) { for (const k of [-w, 0, w]) { c.save(); c.translate(x + k, 0); fn(); c.restore(); } },
    shape(c, pts, fill) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); },
    // Banda horizontal de niebla.
    mist(c, w, y, h, rgb, a) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.5, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, y, w, h); },
    // Trazo vivo: una forma rellena que sigue una curva suave y cambia de grosor, en lugar de una línea uniforme.
    // width: función de 0 a 1 que da el grosor. to: lienzo o Path2D donde se añade.
    // Es lo que más se repite en cada fotograma (cientos de veces): va con cuentas sueltas, sin crear listas, para no cargar la memoria.
    ribbon(to, pts, width) {
      const N = pts.length - 1, n = N * 7, top = N + 1 - 1.0001; if (EDGE.length < n * 4 + 4) EDGE = new Float64Array(n * 8 + 8); const E = EDGE;
      for (let i = 0; i <= n; i++) {
        const u = i / n; bend(pts, N, top, u); const x = bx, y = by; bend(pts, N, top, Math.max(0, u - .02)); const x0 = bx, y0 = by; bend(pts, N, top, Math.min(1, u + .02));
        const l = Math.hypot(bx - x0, by - y0) || 1, w = width(u) / 2, a = -(by - y0) / l * w, b = (bx - x0) / l * w, k = i * 4; E[k] = x + a; E[k + 1] = y + b; E[k + 2] = x - a; E[k + 3] = y - b;
      }
      to.moveTo(E[2], E[3]); for (let k = 6; k <= n * 4 + 2; k += 4) to.lineTo(E[k], E[k + 1]); for (let k = n * 4; k >= 0; k -= 4) to.lineTo(E[k], E[k + 1]); to.closePath();
    },
    limb(c, pts, w0, w1, fill) { c.beginPath(); K.ribbon(c, pts, u => w0 + (w1 - w0) * u); c.fillStyle = fill; c.fill(); }, // de grueso a fino
    blade(c, pts, w, fill) { c.beginPath(); K.ribbon(c, pts, u => w * Math.sin(Math.PI * Math.min(1, u * .92 + .08)) ** .8); c.fillStyle = fill; c.fill(); }, // fino en las dos puntas
    streak(c, p, w, col) { // quebrado y afilado hacia la punta: rayos y grietas
      const n = p.length - 1, off = p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = w / 2 * (1 - i / n); return [-(b[1] - a[1]) / l * k, (b[0] - a[0]) / l * k]; });
      K.shape(c, [...p.map(([x, y], i) => [x + off[i][0], y + off[i][1]]), ...p.map(([x, y], i) => [x - off[i][0], y - off[i][1]]).reverse()], col);
    },
    glint(c, x, y, w, h, fill) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .4, y - h, x + w, y); c.quadraticCurveTo(x + w * .55, y + h * .7, x, y); c.fillStyle = fill; c.fill(); }, // brillo en el agua
    // Mar periódico: n crestas a lo largo de la capa.
    waves(c, w, h, y, n, amp, fill, foam) {
      const s = w / n; c.beginPath(); c.moveTo(0, h + 4); c.lineTo(0, y);
      for (let i = 0; i < n; i++) { const x = i * s; c.bezierCurveTo(x + s * .35, y, x + s * .5, y - amp, x + s * .78, y - amp); c.bezierCurveTo(x + s * .66, y - amp * .55, x + s * .8, y, x + s, y); }
      c.lineTo(w, h + 4); c.closePath(); c.fillStyle = fill; c.fill();
      if (foam) { // la espuma nace fina en el lomo, engorda en la cresta y cae en punta por el rizo
        const T = Math.min(26, amp * .24), crest = u => { const v = 1 - u; return [s * (3 * v * v * u * .35 + 3 * v * u * u * .5 + u ** 3 * .78), -amp * (3 * v * u * u + u ** 3)]; };
        c.fillStyle = foam;
        for (let i = 0; i < n; i++) {
          c.save(); c.translate(i * s, y); c.beginPath();
          for (let k = 0; k <= 16; k++) { const [a, b] = crest(.42 + k / 16 * .58); k ? c.lineTo(a, b) : c.moveTo(a, b); }
          c.bezierCurveTo(s * .735, -amp * .84, s * .725, -amp * .7, s * .745, -amp * .52); c.bezierCurveTo(s * .7, -amp * .6, s * .69, -amp * .74, s * .69, -amp + T * .95);
          for (const [a, b, d, e] of [[.655, -1, .62, T * .75], [.585, -.955, .555, T * .62], [.52, -.87, .5, T * .4]]) { const [px, py] = [s * d, crestY(crest, s * d) + e]; c.quadraticCurveTo(s * a, amp * b + T * 1.5, px, py); }
          c.closePath(); c.fill(); c.globalAlpha *= .3; c.beginPath(); K.ribbon(c, [[s * .3, -amp * .3], [s * .46, -amp * .5], [s * .6, -amp * .6], [s * .69, -amp * .42]], u => T * .5 * Math.sin(Math.PI * u)); c.fill(); c.restore();
        }
      }
    },
    // Nao portuguesa. Origen en la línea de flotación.
    ship(c, s, hull, sail, cross, trim) {
      c.save(); c.scale(s, s);
      for (const [x, H] of [[-52, 150], [8, 190], [62, 135]]) K.limb(c, [[x, -30], [x, -H]], 9, 3.5, hull);
      for (const [x, y, w, h] of [[-52, -140, 54, 66], [8, -180, 72, 58], [8, -116, 84, 62], [62, -126, 46, 58]]) {
        c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.quadraticCurveTo(x + w / 2 + 16, y + h / 2, x + w / 2, y + h); c.quadraticCurveTo(x, y + h - 10, x - w / 2, y + h); c.quadraticCurveTo(x - w / 2 + 14, y + h / 2, x - w / 2, y); c.fillStyle = sail; c.fill();
        if (cross) { D.round(c, x + 1, y + h * .2, 8, h * .56, 2, cross); D.round(c, x - 9, y + h * .4, 28, 8, 2, cross); }
      }
      c.beginPath(); c.moveTo(-104, -66); c.lineTo(-66, -62); c.lineTo(-58, -34); c.lineTo(58, -34); c.lineTo(72, -54); c.lineTo(112, -58); c.quadraticCurveTo(100, 6, 66, 10); c.lineTo(-70, 10); c.quadraticCurveTo(-98, 0, -104, -66); c.closePath(); c.fillStyle = hull; c.fill();
      if (trim) { K.blade(c, [[-96, -27], [0, -24], [102, -28]], 6, trim); for (let i = -2; i < 4; i++) D.circle(c, i * 28 - 12, -10, 5, trim); }
      c.restore();
    }
  };


  // Balanceo en el agua para los barcos animados. wet: línea por debajo de la cual el agua tapa el casco.
  K.afloat = (c, x, y, t, roll, bob, fn, wet) => {
    c.save(); if (wet !== undefined) { c.beginPath(); c.rect(x - 260, wet - 700, 520, 700); c.clip(); }
    c.translate(x + Math.sin(t * .5 + x) * bob, y + Math.sin(t * 1.3 + x) * bob); c.rotate(Math.sin(t * 1.05 + x * 2) * roll); fn(); c.restore();
  };

  // ¿Cae en pantalla lo que ocupa de x0 a x1? Solo para dibujos sin girar. Evita dibujar las repeticiones de una capa que quedan fuera.
  K.inside = (c, x0, x1) => { const m = c.getTransform(); return m.e + x1 * m.a > 0 && m.e + x0 * m.a < c.canvas.width; };
  // Dibuja algo de una capa animada en x, también al cruzar la costura, si cae dentro de la pantalla.
  K.spread = (c, w, x, r, fn) => { const m = c.getTransform(), x0 = m.e / m.a, W = c.canvas.width / m.a; for (const k of [-w, 0, w]) if (x + k > -r && x + k < w + r && x0 + x + k > -r && x0 + x + k < W + r) { c.save(); c.translate(x + k, 0); fn(); c.restore(); } };
  // Barco que navega por una capa a velocidad constante v (unidades por segundo; negativa, hacia la izquierda) y reaparece por el otro lado. n: número propio, para que no se mezan a la vez.
  K.sail = (c, w, n, x, v, y, t, roll, bob, fn, wet) => K.spread(c, w, (((x + v * t) % w) + w) % w, 200, () => K.afloat(c, 0, y, t + n * 2.3, roll, bob, () => { if (v < 0) c.scale(-1, 1); fn(); }, wet));
  // Figura con curvas: [x, y] es una recta y [x1, y1, x2, y2, x, y] una curva.
  K.form = (c, fill, start, ...segs) => { c.beginPath(); c.moveTo(...start); for (const q of segs) q.length === 2 ? c.lineTo(...q) : q.length === 4 ? c.quadraticCurveTo(...q) : c.bezierCurveTo(...q); c.closePath(); c.fillStyle = fill; c.fill(); };
  // Ojos del mismo cartoon que Camões: óvalo blanco y pupila grande. open: 0 cerrado, 1 abierto.
  K.eyes = (c, gap, y, open, look, ink, down = 0) => { for (const k of [-1, 1]) { if (open < .3) { K.blade(c, [[k * gap - 9, y - 1], [k * gap, y + 6], [k * gap + 9, y - 1]], 5, ink); continue; } D.ellipse(c, k * gap, y, 9.5, 12.5 * open, '#ffffff'); D.ellipse(c, k * gap + look * 3, y + 1 + down, 5.4, 8.2 * open, ink); D.circle(c, k * gap + look * 3 + 1.8, y - 2.4 + down, 2.1, '#ffffff'); } };
  K.blink = (t, k) => { const q = (t + k * 1.7) % 4.6; return q < .16 ? 0 : 1; };
  // Suelo que se ve por debajo de la última capa, desde las plataformas altas. build devuelve [[color, Path2D], ...] y se calcula una vez.
  K.floor = build => { let v; const f = c => { v ??= build(); for (const [col, o] of v) { c.fillStyle = col; c.fill(o); } }; f.still = true; return f; }; // still: no cambia con el tiempo, así que el motor lo guarda dibujado
  const FLOOR = 620, tones = cols => cols.map(col => [col, new Path2D()]), oval = (o, x, y, a, b, r = 0) => { for (const k of [0, x > 1700 ? -1800 : 1800]) { o.moveTo(x + k + a * Math.cos(r), y + a * Math.sin(r)); o.ellipse(x + k, y, a, b, r, 0, D.TAU); } };
  K.oval = oval;
  // Adoquines redondeados, más grandes cuanto más cerca. cols: [junta, piedra, piedra clara, piedra oscura, brillo]
  K.cobbles = (seed, cols) => K.floor(() => {
    const r = D.rng(seed), T = tones(cols), at = (o, x, y, w, h, q) => { for (const k of x + w > 1800 ? [0, -1800] : [0]) o.roundRect(x + k, y, w, h, q); };
    T[0][1].rect(0, 4, 1800, FLOOR); let y = 7, H = 15;
    while (y < FLOOR) { const n = Math.round(1800 / (H * 2.1)), ws = Array.from({ length: n }, () => .75 + r() * .5), sum = ws.reduce((a, b) => a + b), off = r() * 40; let x = off; for (const q of ws) { const w = q / sum * 1800, v = r(), o = T[v < .62 ? 1 : v < .84 ? 2 : 3][1], X = x % 1800, j = r() * 2; at(o, X + 1.5, y + j, w - 3.5, H - 3.5, [H * .42, H * .36, H * .4, H * .34]); if (r() < .3) at(T[4][1], X + w * .22, y + j + H * .16, w * .42, H * .11, H * .05); x += w; } y += H; H = Math.min(44, H * 1.13); }
    return T;
  });
  // Matas, piedras o brillos repartidos. add(paths, x, y, escala, azar)
  K.scatter = (seed, n, cols, add) => K.floor(() => { const r = D.rng(seed), T = tones(cols), P = T.map(q => q[1]); for (let i = 0; i < n; i++) { const y = 16 + (i + r()) / n * FLOOR; add(P, (i * 1112.4 + r() * 90) % 1800, y, .65 + y / FLOOR * .9, r, i); } return T; });
  const tuft = (o, x, y, s, r) => { for (const a of [-1, -.35, .3, .95]) K.ribbon(o, [[x + a * 5 * s, y], [x + a * 9 * s, y - 11 * s], [x + a * 17 * s, y - (17 + r() * 9) * s]], u => 6 * s * (1 - u * .9)); }; K.tuft = tuft;
  const wavelet = (o, x, y, w, h) => { o.moveTo(x, y); o.quadraticCurveTo(x + w * .4, y - h, x + w, y); o.quadraticCurveTo(x + w * .55, y + h * .7, x, y); }; K.wavelet = wavelet;

  // Carabela portuguesa simplificada: castillo de popa, proa alta y dos velas latinas con la cruz. Se pisa la cubierta clara, de 0 a w en y = 0; el resto queda detrás del jugador.
  K.caravel = (c, w, h, o) => { // o: { roll (balanceo, en radianes), hull, hullD, trim, deck, sail, sailD, cross, mast }
    c.save(); c.translate(w / 2, 20); c.rotate(o.roll || 0); c.translate(-w / 2, -20);
    const yard = (x, H, a, b, k) => { // mástil, vela latina hinchada y verga en diagonal; a y b: puntas baja (a proa) y alta (a popa)
      K.limb(c, [[x, 4], [x, -H]], 8, 4, o.mast); K.form(c, o.sail, a, [(a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 + 6, ...b], [b[0] - 26 * k, b[1] * .62, b[0] + 2, -30], [(a[0] + b[0]) / 2, -14, a[0], a[1]]);
      c.save(); c.beginPath(); c.moveTo(...b); c.quadraticCurveTo(b[0] - 26 * k, b[1] * .62, b[0] + 2, -30); c.quadraticCurveTo((a[0] + b[0]) / 2, -14, a[0], a[1]); c.quadraticCurveTo(b[0] + 26 * k, -44, b[0] + 16 * k, b[1] * .66); c.closePath(); c.fillStyle = o.sailD; c.fill(); c.restore();
      const X = a[0] * .36 + b[0] * .64 - 1, Y = (a[1] + b[1]) * .5 + 6, q = 15 * k; for (const v of [0, 1]) { c.save(); c.translate(X, Y); c.rotate(v * Math.PI / 2); K.form(c, o.cross, [-3 * k, 0], [-6.5 * k, -q], [6.5 * k, -q], [3 * k, 0], [6.5 * k, q], [-6.5 * k, q]); c.restore(); }
      K.blade(c, [[a[0] + 6, a[1] + 5], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - 4, b[1] - 6]], 7, o.mast); K.form(c, o.cross, [x, -H - 14], [x - 13, -H - 16, x - 24, -H - 8], [x - 14, -H - 5, x, -H - 3]);
    };
    yard(w * .64, 158, [w + 12, -30], [w * .36, -172], 1); yard(w * .2, 116, [w * .42, -30], [-12, -126], .74);
    K.limb(c, [[w + 14, -14], [w + 40, -30], [w + 60, -42]], 7, 2.5, o.mast); // bauprés
    K.form(c, o.hullD, [-40, -46], [-6, -44], [-2, 0], [w - 6, 0], [w + 10, -6, w + 34, -28], [w + 32, 4, w + 6, h + 26, w - 34, h + 28], [22, h + 28], [-20, h + 26, -32, 4, -40, -46]);
    K.form(c, o.hull, [-37, -42], [-9, -40], [-5, 6], [w - 4, 6], [w + 12, 0, w + 28, -18], [w + 22, 6, w + 2, h + 12, w - 36, h + 14], [22, h + 14], [-16, h + 12, -28, 0, -37, -42]);
    K.blade(c, [[-31, -14], [-14, 14], [40, 20]], 6, o.trim); K.blade(c, [[10, 20], [w * .5, 24], [w + 12, 6]], 6, o.trim); K.blade(c, [[-4, h + 6], [w * .5, h + 11], [w - 14, h + 4]], 4, o.hullD);
    for (let i = 0; i < 5; i++) { D.circle(c, 28 + i * (w - 62) / 4, 31, 5, o.hullD); D.circle(c, 28 + i * (w - 62) / 4, 30, 2.6, '#ffd36b'); }
    D.round(c, -44, -51, 42, 9, 4, o.trim); for (const x of [-34, -22, -12]) D.round(c, x, -43, 4, 13, 2, o.trim); D.round(c, -28, -24, 12, 13, 3, '#ffd36b'); // castillo de popa, con su ventana encendida
    D.round(c, -2, -4, w + 4, 12, 5, o.hullD); D.round(c, -2, -5, w + 4, 9, 4, o.deck); K.blade(c, [[8, -2.5], [w / 2, -3.2], [w - 8, -2.5]], 3.4, '#fff3d2'); for (let x = 30; x < w - 10; x += 33) D.round(c, x, -4, 2.4, 8, 1, o.trim); // cubierta: lo que se pisa
    c.restore();
  };
  // Agua que llena los huecos bajo las barcas. w y depth: ancho y fondo del hueco; boats: [{ x, w }] las barcas que flotan. Se dibuja por delante de ellas.
  K.water = cols => { // cols: [agua, fondo, claro, espuma]
    const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join(''), c1 = mix(cols[2], cols[0], .8), c2 = mix(c1, cols[1], .5), c3 = mix(c2, cols[1], .6), y0 = 21;
    return (c, P, w, depth, t, boats) => {
    const top = x => y0 + Math.sin(x * .035 + t * 1.6) * 2.6 + Math.sin(x * .083 - t * 1.1) * 1.4; c.save(); c.beginPath(); c.rect(0, -20, w, depth + 20); c.clip(); const a = c.globalAlpha;
    for (const [dy, end, col] of [[0, 12, cols[2]], [6, 66, c1], [58, 138, c2], [130, depth, c3]]) { const b = Math.min(depth, y0 + end); c.beginPath(); c.moveTo(0, b); for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, top(x) + dy); c.lineTo(w + 16, b); c.closePath(); c.fillStyle = col; c.fill(); } // franjas, cada una solo hasta donde empieza la siguiente
        const deep = Math.max(150, depth - 70); for (let i = 0; i < w * deep / 9000; i++) { const y = 44 + i * 47 % deep, s = Math.min(2, 1 + y / 160); K.glint(c, (i * 97 + Math.sin(t * .6 + i) * 14) % w, y, 34 * s, 3.4, cols[2]); }
    for (const b of boats) { // ondas que salen del casco
      for (let i = 0; i < 3; i++) { const f = (t * .42 + i / 3) % 1; c.globalAlpha = a * (1 - f) * .95; for (const k of [-1, 1]) { const x = b.x + b.w / 2 + k * (b.w / 2 - 22 + f * 46), y = y0 + 5 + f * 15; K.blade(c, [[x - k * 34, y + 7], [x, y + 4], [x + k * 15, y - 5]], 6.5 - f * 3, cols[3]); } K.blade(c, [[b.x + 26 - f * 16, y0 + 10 + f * 15], [b.x + b.w / 2, y0 + 15 + f * 18], [b.x + b.w - 26 + f * 16, y0 + 10 + f * 15]], 5 - f * 3, cols[3]); }
      c.globalAlpha = a; K.blade(c, [[b.x + 6, y0 + 1], [b.x + b.w * .3, y0 + 6 + Math.sin(t * 2) * 1.2], [b.x + b.w * .7, y0 + 6 - Math.sin(t * 2) * 1.2], [b.x + b.w - 6, y0 + 1]], 7, cols[3]); // espuma pegada al casco
    }
    c.restore();
    };
  };

  // Cuerpo común de los enemigos: ojos y ceño iguales en todos.
  K.face = (c, x, y, ink, gap = 12) => {
    for (const k of [0, gap]) { D.ellipse(c, x + k, y, 4.6, 6, '#fff'); D.circle(c, x + k + 1.5, y + 1, 2.6, ink); }
    K.limb(c, [[x + 4, y - 4.5], [x - 7, y - 10]], 5, 2.4, ink); K.limb(c, [[x + gap - 3, y - 4.5], [x + gap + 7, y - 10]], 5, 2.4, ink);
  };
  // Barca con vela latina. Origen en la línea de flotación.
  K.boat = (c, s, hull, sail) => { c.save(); c.scale(s, s); K.limb(c, [[-6, -8], [2, -114]], 7, 3, hull); c.beginPath(); c.moveTo(-46, -40); c.lineTo(30, -124); c.quadraticCurveTo(44, -60, 34, -26); c.closePath(); c.fillStyle = sail; c.fill(); K.blade(c, [[-54, -32], [-8, -82], [36, -130]], 7, hull); c.beginPath(); c.moveTo(-58, -20); c.lineTo(62, -24); c.quadraticCurveTo(48, 8, 26, 8); c.lineTo(-34, 8); c.quadraticCurveTo(-54, 2, -58, -20); c.fillStyle = hull; c.fill(); c.restore(); };
  K.clouds = (c, w, list, col = '#ffffffd8') => { for (const [x, y, s] of list) K.wrap(c, w, x, () => { for (const [a, b, r] of [[-70, 0, 26], [-30, -14, 36], [20, -22, 42], [66, -4, 30], [0, 4, 30]]) D.circle(c, a * s, y + b * s, r * s, col); }); };
  // Las nubes son las mismas en todas las escenas con cielo: solo cambia su color, así que al pasar de una a otra se quedan en su sitio. Van a la deriva, muy despacio.
  K.air = col => ({ parallax: .03, drift: 3, paint: (c, w) => K.clouds(c, w, [[180, 330, 1.2], [620, 275, .8], [900, 335, 1.3], [1310, 290, 1.1], [1640, 345, .9]], col) });
  // Humo de chimenea: bocanadas que suben, crecen y se deshacen hacia un lado. (x, y): boca de la chimenea.
  K.smoke = (c, x, y, s, t, col = '#fffaf0') => {
    const A = c.globalAlpha; for (let i = 0; i < 6; i++) { const f = (t * .11 + i / 6) % 1, X = x - s * (f * f * 46 + Math.sin(t * .7 + f * 5) * 5 * f), Y = y - s * f * 92, r = s * (4 + f * 13); c.globalAlpha = A * .62 * Math.min(1, f * 8) * (1 - f) ** 1.2; D.circle(c, X, Y, r, col); D.circle(c, X + r * .7, Y + r * .35, r * .65, col); } c.globalAlpha = A;
  };
})(globalThis.G ??= {});
