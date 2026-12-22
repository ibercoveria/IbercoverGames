// Decide qué fondo se ve. Los escenarios forman una línea (0, 1, 2...) y el fondo la recorre a su propio ritmo:
// persigue al jugador con suavidad, tiene un tope de velocidad y no reacciona a idas y vueltas cortas.
// Un escenario con morphFrom no se mezcla con el anterior: crece desde él una sola vez por partida y así se queda.
(function (G) {
  const SMOOTH = .45, MAX = .16, LATE = .8, SLACK = .35, GROW = 4.5, TRIGGER = .15; // s, escenarios/s (corriendo, el jugador pide el doble), retraso a partir del cual acelera algo para no quedarse una escena atrás, margen para volver atrás, s que tarda en crecer, punto en que empieza

  // zones: [{ x0, x1, id }]; morph(i): el escenario i+1 crece desde el i; blend: recorrido que ocupa cada cambio; calm: sin crecer
  G.createBackdrop = function (zones, morph, blend, calm) {
    const pairs = zones.map((_, i) => i).filter(i => zones[i + 1] && morph(i)), grown = new Map(pairs.map(i => [i, 0]));
    let at = null, goal = 0, vel = 0;
    function place(mid) { // posición del jugador en la línea
      let here = 0; while (here < zones.length - 1 && mid >= zones[here].x1) here++;
      for (const i of [here - 1, here]) {
        const l = zones[i], r = zones[i + 1]; if (!l || !r) continue;
        const span = Math.min(blend, i ? l.x1 - l.x0 : blend, r.x1 - r.x0), v = (mid - r.x0) / span + .5;
        if (v > 0 && v < 1) return i + v;
      }
      return here;
    }
    const look = i => grown.get(i) === 1 ? i + 1 : i; // una vez crecido, el escenario seco también se ve vivo

    return {
      reset() { at = null; for (const i of pairs) grown.set(i, 0); },
      jump() { at = null; }, // reaparece en otro sitio: sin transición
      grown: i => grown.get(i) ?? 1,
      // Devuelve { a, b, u, grow }: escenarios que se mezclan (b nulo si solo hay uno), avance de 0 a 1 y si b crece desde a.
      step(dt, mid) {
        const now = place(mid);
        if (at === null) { for (const i of pairs) if (now >= i + 1) grown.set(i, 1); at = goal = now; vel = 0; }
        const wait = pairs.find(i => grown.get(i) < 1 && now > i), busy = pairs.find(i => grown.get(i) > 0 && grown.get(i) < 1);
        let want = wait === undefined ? now : wait; if (busy !== undefined) want = busy;
        // Hacia delante sigue al jugador; hacia atrás espera a que vuelva de verdad.
        if (want > goal || want === Math.floor(want)) goal = want; else goal = Math.min(goal, want + SLACK);
        // Muelle sin rebote con velocidad limitada
        const top = MAX * (1 + Math.max(0, Math.min(1, Math.abs(goal - at) - LATE))) * SMOOTH, w = 2 / SMOOTH, gap = Math.max(-top, Math.min(top, at - goal)), to = at - gap, e = Math.exp(-w * dt), q = (vel + w * gap) * dt;
        vel = (vel - w * q) * e; at = to + (gap + q) * e; if (Math.abs(at - goal) < .002) { at = goal; vel = 0; }
        for (const i of pairs) {
          const g = grown.get(i); if (g === 1 || at < i - .01 || at > i + 1 || (!g && now < i + TRIGGER)) continue;
          const k = Math.min(1, g + (calm ? 1 : dt / GROW)); grown.set(i, k);
          if (k === 1) { at = goal = Math.max(i, Math.min(i + 1, now)); vel = 0; }
          return k === 1 ? { a: i + 1, b: null, u: 0, grow: false } : { a: i, b: i + 1, u: k, grow: true };
        }
        const i = Math.min(zones.length - 1, Math.max(0, Math.floor(at))), u = at - i, a = look(i), b = u > 0 && zones[i + 1] ? look(i + 1) : null;
        return b === null || zones[a].id === zones[b].id ? { a: b ?? a, b: null, u: 0, grow: false } : { a, b, u, grow: false };
      }
    };
  };
})(globalThis.G ??= {});
