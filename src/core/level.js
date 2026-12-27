// Convierte un nivel en texto en datos de juego. No sabe nada de colores ni dibujos.
(function (G) {
  const T = G.TILE;
  G.levels = {};
  G.registerLevel = def => { G.levels[def.id] = def; };

  G.buildLevel = function (def) {
    const bosses = G.config?.boss !== false, sections = def.sections.filter(s => !s.only || (s.only === 'boss') === bosses); // con o sin enemigo final
    const height = Math.max(...sections.map(s => s.rows.length));
    const lines = Array.from({ length: height }, () => '');
    const movers = [], marks = [], drops = [], winds = [], cannons = [], stomps = [], geysers = [], decor = []; let boss = null;
    for (const s of sections) {
      const w = s.rows[0].length, pad = height - s.rows.length, x0 = lines[0].length;
      if (s.themeId && s.themeId !== marks.at(-1)?.themeId) marks.push({ col: marks.length ? x0 : 0, themeId: s.themeId });
      if (s.rows.some(r => r.length !== w)) throw new Error(`Sección "${s.name}": todas las filas deben medir lo mismo`);
      if (s.boss) boss = { hp: 8, calm: ['spit', 'rest', 'slam', 'spit', 'rest'], rage: ['hands', 'slam', 'rest', 'spit', 'hands', 'rest'], ...s.boss, x0: x0 * T, x1: (x0 + w) * T };
      for (let r = 0; r < height; r++) lines[r] += r < pad ? '.'.repeat(w) : s.rows[r - pad];
      for (const d of s.drops || []) drops.push({ x: (x0 + d.x + .5) * T, period: d.period, phase: d.phase || 0 });
      if (s.wind) winds.push({ dir: -1, period: 5, blow: 1.8, phase: 0, ...s.wind, x0: x0 * T, x1: (x0 + w) * T });
      for (const k of s.decor || []) decor.push({ ...k, x: (x0 + k.x + .5) * T });
      for (const k of s.cannons || []) cannons.push({ dir: -1, period: 3.4, phase: 0, ...k, x: (x0 + k.x + .5) * T });
      for (const k of s.stomps || []) stomps.push({ phase: 0, ...k, x: (x0 + k.x + .5) * T });
      for (const k of s.geysers || []) geysers.push({ phase: 0, ...k, x: (x0 + k.x + .5) * T });
      for (const m of s.movers || []) {
        movers.push({
          ax: (x0 + m.x) * T, ay: (pad + m.y) * T,
          bx: (x0 + (m.toX ?? m.x)) * T, by: (pad + (m.toY ?? m.y)) * T,
          w: m.w * T, h: 26, period: m.period || 1, phase: m.phase || 0, sink: !!m.sink, blink: m.blink || null, swing: m.swing || null
        });
      }
    }
    // La última fila (suelo) se prolonga hacia abajo.
    for (let i = 0; i < (def.depth ?? 3); i++) lines.push(lines[height - 1]);

    const L = {
      id: def.id, name: def.name || def.id, cols: lines[0].length, rows: lines.length, groundY: (height - 1) * T,
      solid: [], ledges: [], coins: [], gems: [], enemies: [], springs: [], checkpoints: [], blocks: [], movers, drops, boss,
      start: null, goal: null
    };
    lines.forEach((line, r) => {
      L.solid.push([...line].map(ch => ch === '#'));
      for (let c = 0; c < line.length; c++) {
        const cx = (c + .5) * T, cy = (r + .5) * T, bottom = (r + 1) * T;
        switch (line[c]) {
          case '=': {
            let e = c; while (line[e] === '=') e++;
            L.ledges.push({ x: c * T, y: r * T, w: (e - c) * T }); c = e - 1; break;
          }
          case '~': { // plataforma que se hunde: una móvil que no se mueve hasta que la pisan
            let e = c; while (line[e] === '~') e++;
            movers.push({ ax: c * T, ay: r * T, bx: c * T, by: r * T, w: (e - c) * T, h: 26, period: 1, phase: 0, sink: true }); c = e - 1; break;
          }
          case '?': case 'B': L.blocks.push({ c, r, x: cx, y: cy, type: line[c] === '?' ? 'question' : 'brick' }); break;
          case 'o': L.coins.push({ x: cx, y: cy }); break;
          case '*': L.gems.push({ x: cx, y: cy }); break;
          case 'E': L.enemies.push({ x: cx, y: bottom }); break;
          case 'V': L.enemies.push({ x: cx, y: cy + 21, fly: true }); break;
          case 'N': L.enemies.push({ x: cx, y: bottom, nest: true }); break;
          case 'S': L.springs.push({ x: cx, y: bottom }); break;
          case 'C': L.checkpoints.push({ x: cx, y: bottom }); break;
          case 'P': L.start = { x: cx, y: bottom }; break;
          case 'G': L.goal = { x: cx, y: bottom }; break;
        }
      }
    });
    if (!L.start || !L.goal) throw new Error('El nivel necesita una salida (P) y una meta (G)');
    L.width = L.cols * T; L.height = L.rows * T;
    L.checkpoints.sort((a, b) => a.x - b.x); // se leen fila a fila: sin ordenar, un control en alto quedaba antes que otros más atrás y no guardaba el avance
    L.par = def.par ? def.par + sections.reduce((a, s) => a + (s.par || 0), 0) : Math.round(L.cols / 3.2); L.lastBox = L.blocks.findLastIndex(b => b.type === 'question'); // segundos de una buena partida

    // Una plataforma que se hunde se para al llegar al suelo o a una caja, si los tiene debajo.
    for (const m of movers) {
      m.low = Infinity; if (!m.sink) continue;
      const c1 = Math.floor((Math.max(m.ax, m.bx) + m.w - 1) / T), top = Math.min(m.ay, m.by);
      for (let c = Math.floor(Math.min(m.ax, m.bx) / T); c <= c1; c++) for (let r = Math.ceil(top / T); r < L.rows; r++)
        if (L.solid[r][c] || L.blocks.some(b => b.c === c && b.r === r)) { m.low = Math.min(m.low, r * T - m.h); break; }
    }

    // Gotas que caen desde arriba hasta el primer apoyo de su columna.
    for (const d of drops) {
      const c = Math.floor(d.x / T); let y = L.height; for (let r = 0; r < L.rows; r++) if (L.solid[r][c]) { y = r * T; break; }
      for (const l of L.ledges) if (d.x > l.x && d.x < l.x + l.w) y = Math.min(y, l.y);
      for (const b of L.blocks) if (b.c === c) y = Math.min(y, b.r * T);
      d.y1 = y; d.y0 = Math.min(L.groundY - 6.2 * T, y - 3 * T);
    }

    G.buildTraps(L, winds, cannons, stomps, geysers);
    // Piezas fijas del escenario que cuentan algo: apoyadas en el suelo de su columna, sin efecto en el juego.
    L.decor = decor.map(d => { const c = Math.floor(d.x / T); let r = L.rows - 1; while (r > 0 && L.solid[r - 1][c]) r--; return { ...d, y: r * T }; });

    // Zonas: tramos con escenario propio. La frontera se mueve al hueco del suelo más cercano.
    const hole = c => c > 0 && c < L.cols && !L.solid[L.rows - 1][c];
    for (const m of marks.slice(1)) for (let d = 0; d < 10; d++) {
      if (hole(m.col - d)) { m.col -= d; break; } if (hole(m.col + d)) { m.col += d; break; }
    }
    if (!marks.length) marks.push({ col: 0, themeId: null });
    L.zones = marks.map((m, i) => ({ x0: m.col * T, x1: (marks[i + 1]?.col ?? L.cols) * T, themeId: m.themeId }));

    const grid = new Map(L.blocks.map((b, i) => [b.r * L.cols + b.c, i]));
    L.blockAt = (c, r) => c >= 0 && c < L.cols ? grid.get(r * L.cols + c) ?? -1 : -1;
    L.isSolid = (c, r) => { // solo el terreno; las cajas y ladrillos dependen del estado
      if (c < 0 || c >= L.cols) c = c < 0 ? 0 : L.cols - 1;
      return r >= 0 && r < L.rows && L.solid[r][c];
    };
    // Precipicios que solo se cruzan corriendo: de 5 a 9 casillas sin suelo ni nada donde apoyarse.
    L.pits = [];
    const floor = c => L.solid.some(row => row[c]);
    for (let c = 0; c < L.cols; c++) {
      if (floor(c)) continue;
      const c0 = c; while (c < L.cols && !floor(c)) c++;
      const x0 = c0 * T, x1 = c * T, over = (a, b) => a < x1 && b > x0;
      if (c - c0 < 5 || c - c0 > 9 || c === L.cols) continue;
      if (L.ledges.some(l => over(l.x, l.x + l.w)) || L.blocks.some(b => over(b.c * T, (b.c + 1) * T)) || movers.some(m => { const r = m.swing ? G.sin(m.swing.deg * Math.PI / 180) * m.swing.len * T : 0; return over(Math.min(m.ax, m.bx) - r, Math.max(m.ax, m.bx) + m.w + r); })) continue;
      L.pits.push({ x0, x1 });
    }
    return L;
  };
})(globalThis.G ??= {});
