// Puntuación. Un solo sitio para decidir cuánto vale cada cosa.
(function (G) {
  G.POINTS = { coin: 50, gem: 500, stomp: 100, right: 1000, streak: 250, death: -250, finish: 1000, boss: 2000, time: 5000, full: 5000 };
  // El tiempo siempre cuenta: P.time al acabar en el tiempo de referencia del nivel (par), el doble en la mitad y la mitad en el doble.
  G.timePoints = (par, time) => Math.round(G.POINTS.time * par / Math.max(1, time));
  // Marcas guardadas con la fórmula anterior (40 puntos por segundo bajo la referencia): mismas partidas, con los puntos de tiempo de ahora.
  G.SCORE_V = 2;
  G.upgradeScore = (e, par) => e.v === G.SCORE_V || !par ? e : { ...e, v: G.SCORE_V, score: Math.max(0, e.score - Math.max(0, Math.round((par - e.time) * 40)) + G.timePoints(par, e.time)) };
  // Camino perfecto: todas las monedas y objetos, todos los enemigos (el final incluido) y todas las preguntas acertadas, sin morir ni una vez. El tiempo no cuenta, y encoger por un golpe no es morir.
  const n = a => a.filter(Boolean).length, asks = L => L.blocks.filter(b => b.type === 'question').length;
  G.complete = (L, s) => !s.deaths && n(s.coins) === L.coins.length && n(s.gems) === L.gems.length && s.stomps === L.enemies.length && s.right === asks(L) && (!L.boss || s.beaten);
  // Devuelve el total y el desglose que se enseña al llegar a la meta: [nombre, cantidad, puntos, ¿conseguido entero?].
  G.score = function (L, s, gemName = 'gemas') {
    const P = G.POINTS, full = G.complete(L, s), of = (name, got, all, pts) => [name, `${got} de ${all}`, got * pts, all > 0 && got === all];
    const parts = [
      of('Aciertos', s.right, asks(L), P.right),
      ['Mejor racha', String(s.bestStreak), Math.max(0, s.bestStreak - 1) * P.streak],
      ['Tiempo', G.clock(s.time), G.timePoints(L.par, s.time)],
      ['Llegar a la meta', '', P.finish],
      ...(L.boss ? [['Enemigo final', s.beaten ? 'Vencido' : '', s.beaten ? P.boss : 0, s.beaten]] : []),
      of('Monedas', n(s.coins), L.coins.length, P.coin),
      ...(L.gems.length ? [of(gemName[0].toUpperCase() + gemName.slice(1), n(s.gems), L.gems.length, P.gem)] : []),
      of('Enemigos', s.stomps, L.enemies.length, P.stomp),
      ['Caídas', String(s.deaths), s.deaths ? s.deaths * P.death : 0, !s.deaths],
      ...(full ? [['Camino perfecto', '', P.full, true]] : [])
    ];
    return { total: Math.max(0, parts.reduce((a, p) => a + p[2], 0)), parts, full };
  };
  G.clock = s => `${Math.floor(s / 60)}:${(Math.floor(s * 10) % 600 / 10).toFixed(1).padStart(4, '0').replace('.', ',')}`;
})(globalThis.G ??= {});
