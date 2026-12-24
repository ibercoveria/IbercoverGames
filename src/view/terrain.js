// Pasa la rejilla de colisión a contornos suaves. La forma sale del nivel; el color, del tema.
(function (G) {
  const T = G.TILE, EXTRA = 14; // filas de suelo que se dibujan por debajo del nivel
  function contours(L) {
    const solid = (c, r) => c >= -3 && c < L.cols + 3 && r >= 0 && r < L.rows + EXTRA && L.isSolid(c, Math.min(r, L.rows - 1));
    const edges = new Map(), add = (x, y, x2, y2) => { const k = x + ',' + y; (edges.get(k) || edges.set(k, []).get(k)).push([x2, y2]); };
    for (let r = 0; r < L.rows + EXTRA; r++) for (let c = -3; c < L.cols + 3; c++) if (solid(c, r)) {
      if (!solid(c, r - 1)) add(c, r, c + 1, r);
      if (!solid(c + 1, r)) add(c + 1, r, c + 1, r + 1);
      if (!solid(c, r + 1)) add(c + 1, r + 1, c, r + 1);
      if (!solid(c - 1, r)) add(c, r + 1, c, r);
    }
    const loops = [];
    while (edges.size) {
      const k0 = edges.keys().next().value; let [x, y] = k0.split(',').map(Number), dx = 0, dy = 0; const pts = [];
      for (;;) {
        const k = x + ',' + y, out = edges.get(k); if (!out) break;
        let i = out.findIndex(([a, b]) => a - x === -dy && b - y === dx); if (i < 0) i = 0; // en diagonales, girar a la derecha
        const [nx, ny] = out.splice(i, 1)[0]; if (!out.length) edges.delete(k);
        if (nx - x !== dx || ny - y !== dy) pts.push([x * T, y * T]);
        dx = nx - x; dy = ny - y; x = nx; y = ny;
      }
      loops.push(pts);
    }
    return loops;
  }
  const known = new WeakMap(), outline = L => { if (!known.has(L)) known.set(L, contours(L)); return known.get(L); }; // el contorno es el mismo para todos los escenarios del nivel
  G.buildTerrain = function (L, theme) {
    const { radius, scallop, capDepth, mark } = theme.tiles;
    return outline(L).map((pts, li) => {
      const n = pts.length, body = new Path2D(), rnd = G.draw.rng(li * 97 + 5);
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
      const mid = i => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
      body.moveTo(...mid(0));
      for (let i = 1; i <= n; i++) { const p = pts[i % n], q = mid(i % n); body.arcTo(p[0], p[1], q[0], q[1], radius); body.lineTo(...q); }
      body.closePath();
      const caps = [];
      pts.forEach((a, i) => {
        const b = pts[(i + 1) % n]; if (a[1] !== b[1] || b[0] <= a[0]) return;
        // En un rincón interior el césped no sobresale por dentro de la pared.
        const inL = pts[(i + n - 1) % n][1] < a[1], inR = pts[(i + 2) % n][1] < b[1];
        const x0 = a[0] - (inL ? 0 : 8), x1 = b[0] + (inR ? 0 : 8), y = a[1] - 4, p = new Path2D(), shade = new Path2D(), hi = new Path2D();
        const shape = (P, d) => {
          P.moveTo(x0, y + 12); P.quadraticCurveTo(x0, y, x0 + 12, y); P.lineTo(x1 - 12, y); P.quadraticCurveTo(x1, y, x1, y + 12);
          const k = Math.max(2, Math.round((x1 - x0) / scallop)), w = (x1 - x0) / k;
          for (let j = 0; j < k; j++) P.quadraticCurveTo(x1 - (j + .5) * w, y + d + 14 + (j * 7 % 5) * 2, x1 - (j + 1) * w, y + d - 6);
          P.closePath();
        };
        shape(p, capDepth - 4); shape(shade, capDepth + 4);
        hi.moveTo(x0 + 12, y + 5); hi.lineTo(x1 - 12, y + 5);
        caps.push({ x0, x1, y: a[1], p, shade, hi });
      });
      // Un detalle solo se coloca si cabe entero: suelo macizo a los lados y por encima, no solo en su centro.
      const MX = 38, MY = 46, full = (x, y) => L.isSolid(Math.floor(x / T), Math.min(L.rows - 1, Math.floor(y / T))), fits = (x, y) => [x - MX, x, x + MX].every(q => full(q, y) && full(q, y - MY));
      const marks = [];
      if (mark) for (let y = box.y0 + 54; y < Math.min(box.y1, L.height + 420); y += 40) for (let x = box.x0 + 30 + rnd() * 50; x < box.x1 - 20; x += 80 + rnd() * 90)
        if (fits(x, y)) marks.push({ x, y, seed: rnd() * 1e9 | 0 });
      return { box, body, caps, marks };
    });
  };
  G.buildProps = function (L, theme) {
    if (!theme.props.length) return [];
    const rnd = G.draw.rng(11), out = [], busy = [L.start, L.goal, ...L.springs, ...L.checkpoints].map(o => o.x), wide = L.decor.map(o => [o.x, o.room || 150]);
    for (let c = 0; c < L.cols; c++) for (let r = 1; r < L.rows; r++) if (L.isSolid(c, r) && !L.isSolid(c, r - 1)) {
      const flat = L.isSolid(c - 1, r) && L.isSolid(c + 1, r) && !L.isSolid(c - 1, r - 1) && !L.isSolid(c + 1, r - 1);
      const x = (c + .5) * T; if (!flat || busy.some(b => Math.abs(b - x) < 90) || wide.some(([b, m]) => Math.abs(b - x) < m)) continue;
      const p = theme.props.find(q => rnd() < 1 / q.every);
      if (p) { out.push({ x, y: r * T, paint: p.paint, seed: rnd() * 1e9 | 0 }); c++; }
    }
    return out;
  };
})(globalThis.G ??= {});
