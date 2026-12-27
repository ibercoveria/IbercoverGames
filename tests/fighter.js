// Jugador automático para la pelea final. slow: segundos que tarda en reaccionar; así se mide la dificultad para alguien sin práctica.
exports.fight = function (G, L, { power = false, big = false, earned = power, slow = .3, limit = 180, stand = false, dir = 0 } = {}) {
  const DT = 1 / 120, T = G.TILE, s = G.createState(L), p = s.player, log = { hits: 0, deaths: 0, time: 0, won: false }, past = [];
  p.big = big || power; p.power = power; s.earned = earned; s.checkpoint = L.checkpoints.length - 1; p.h = p.big ? 100 : 58; p.x = p.px = L.boss.x0 - 3 * T; p.y = p.py = L.groundY - p.h; p.safe = 0;
  let jump = false, tap = 0, away = 0;
  for (let i = 0; i < limit / DT && s.boss.hp > 0; i++) {
    const b = s.boss; past.push({ mode: b.mode, x: b.x, dir: b.dir, ammo: b.ammo.map(o => ({ ...o })) }); const see = past[Math.max(0, past.length - 1 - Math.round(slow / DT))], cx = p.x + p.w / 2, near = o => (o.tx ?? o.x) - cx;
    let x = 0, want = false; const danger = see.ammo.filter(o => o.kind !== 'wave' && !o.land && Math.abs(near(o)) < 62), wave = see.ammo.find(o => o.kind === 'wave' && near(o) * o.dir < 0 && Math.abs(near(o)) < 3.4 * T);
    if (b.mode === 'sleep') x = 1;
    else if (!stand) {
      if (danger.length) { away ||= near(danger[0]) > 0 ? -1 : 1; if (cx < L.boss.x0 + 90) away = 1; x = away; } else away = 0;
      if (wave || see.mode === 'charge' && (cx - see.x) * see.dir > 0 && Math.abs(see.x - cx) < (4.6 + slow * 7) * T && Math.abs(see.x - b.x) > 1) want = true; // la embestida se salta, o se le cae encima
      if (see.mode === 'rest') { const d = see.x - cx; x = Math.abs(d) > 20 ? Math.sign(d) : 0; want ||= Math.abs(d) < 3.6 * T && p.grounded || !p.grounded && p.vy < 0; }
      else if (!danger.length && Math.abs(see.x - cx) < (see.mode === 'slam' ? 7 : 4.2) * T) x = -Math.sign(see.x - cx) || 1; // no se queda pegado, y se aparta al ver que levanta los brazos
      if (p.power && b.mode !== 'rest' && !x && !want) x = p.facing === Math.sign(b.x - cx) ? 0 : Math.sign(b.x - cx) * .3;
    }
    const press = want && !jump && p.grounded; jump = want && (press || !p.grounded); tap = (tap + 1) % 60;
    G.step(L, s, { x, run: p.power && !stand && tap < 8, jump, jumpPressed: press }, DT, G.TUNING); if (s.asking >= 0) G.answer(L, s, false);
    log.hits += s.events.filter(e => e.type === 'hurt').length; s.events.length = 0; log.time = i * DT;
  }
  return { ...log, won: s.boss.hp <= 0, deaths: s.deaths, hp: s.boss.hp, state: s };
};
