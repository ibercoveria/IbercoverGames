// Trampas de src/core/traps.js: viento, plataformas intermitentes y colgadas, cañones y enemigos voladores.
const test = require('node:test'), assert = require('node:assert'), G = require('./load.js');
const DT = 1 / 120, T = G.TILE, tune = G.TUNING, idle = { x: 0, jump: false };
const mk = (rows, extra = {}) => G.buildLevel({ id: 't', sections: [{ name: 't', rows, ...extra }] });
const run = (L, s, secs, input) => { for (let i = 0; i < Math.round(secs / DT); i++) G.step(L, s, typeof input === 'function' ? input(i * DT, i) : input, DT, tune); };
const open = w => ['.'.repeat(w), '.'.repeat(w), '.'.repeat(w), '.'.repeat(w), 'P' + '.'.repeat(w - 2) + 'G', '#'.repeat(w)];

test('sin trampas en el nivel no cambia nada', () => {
  const L = mk(open(20)); assert.deepEqual([L.winds, L.cannons], [[], []]); assert.equal(G.windPush(L, G.createState(L)), 0);
});
test('el viento avisa, arrastra, respeta a quien se agacha y no cambia la velocidad', () => {
  const L = mk(open(40), { wind: { dir: -1, period: 5, blow: 1.8 } }), d = L.winds[0], s = G.createState(L), p = s.player; p.x = 20 * T;
  assert.deepEqual([1, 3, 4].map(c => G.windAt(d, c).phase), ['calm', 'warn', 'blow']);
  run(L, s, 3, idle); assert.equal(p.x, 20 * T); run(L, s, 1.9, idle); const far = (20 * T - p.x) / T; assert.ok(far > 2.6 && far < 4.2, String(far)); assert.equal(p.vx, 0);
  assert.ok(s.events.some(e => e.type === 'gust'));
  const c = G.createState(L); c.player.x = 20 * T; c.player.big = true; run(L, c, 5, { ...idle, down: true }); assert.equal(c.player.x, 20 * T);
});
test('con el viento a favor o en contra se salta corriendo un hueco de 3, el mayor que llevan sus tramos', () => {
  for (const dir of [-1, 1]) for (const [gap, fast] of [[2, true], [3, true]]) {
    const w = 60, L = mk([...open(w).slice(0, 5), '#'.repeat(25) + '.'.repeat(gap) + '#'.repeat(w - 25 - gap)], { wind: { dir, period: 100, blow: 99 } }), s = G.createState(L), p = s.player; s.clock = 5; p.x = 8 * T; let air = false;
    run(L, s, 5, (t, i) => { const edge = p.x + p.w > 25 * T - 26; air ||= edge; return { x: 1, run: fast, jump: air, jumpPressed: edge && p.grounded && p.x < 25 * T }; });
    assert.equal(s.deaths, 0, `dir ${dir}, hueco ${gap}`); assert.ok(p.x > (25 + gap) * T);
  }
});
test('la plataforma intermitente avisa, deja caer al irse y vuelve', () => {
  const L = mk(['.................', '.................', 'P...............G', '#..............##'], { movers: [{ x: 4, y: 1, w: 3, blink: { period: 4, on: 2.6 } }] }), d = L.movers[0];
  assert.deepEqual([1, 2.2, 3].map(c => [G.blinkAt(d, c).on, !!G.blinkAt(d, c).warn]), [[true, false], [true, true], [false, false]]);
  const s = G.createState(L), p = s.player; p.x = 5 * T; p.y = T - p.h - 2; p.grounded = false; run(L, s, 1, idle); assert.equal(p.ride, 0); assert.equal(s.asking, -1);
  run(L, s, 1.8, idle); assert.equal(p.ride, -1); assert.equal(p.grounded, false);
});
test('la plataforma colgada se balancea en arco y lleva al jugador', () => {
  const L = mk([...Array(7).fill('.'.repeat(20)), 'P' + '.'.repeat(18) + 'G', '#..................#'], { movers: [{ x: 8, y: 6, w: 3, period: 4, swing: { len: 5, deg: 30 } }] }), s = G.createState(L), p = s.player, m = s.movers[0];
  p.x = m.x + 60; p.y = m.y - p.h - 2; p.grounded = false; run(L, s, .1, idle); const rel = p.x - m.x; let lo = 1e9, hi = -1e9, top = 1e9;
  run(L, s, 8, () => { assert.equal(p.ride, 0); lo = Math.min(lo, m.x); hi = Math.max(hi, m.x); top = Math.min(top, m.y); return idle; });
  assert.ok(Math.abs(p.x - m.x - rel) < .5); assert.ok(Math.abs((hi - lo) / T - 5) < .05); assert.ok(6 * T - top > .6 * T); assert.equal(L.pits.length, 0);
});
test('sobre una plataforma colgada se abre la pregunta y no se cae mientras tanto, ni con inercia en el borde', () => {
  for (const clock of [0, 1, 2, 3]) for (const side of [0, 1]) {
    const L = mk([...Array(7).fill('.'.repeat(20)), 'P..?' + '.'.repeat(15) + 'G', '#..................#'], { movers: [{ x: 8, y: 6, w: 3, period: 4, swing: { len: 5, deg: 30 } }] }), s = G.createState(L), p = s.player, m = s.movers[0];
    s.clock = clock; G.step(L, s, idle, DT, tune); p.x = m.x + (side ? L.movers[0].w - p.w : 0); p.y = m.y - p.h - 2; p.vy = 0; p.grounded = false; run(L, s, .1, idle); assert.equal(p.ride, 0);
    s.carry.push({ block: 0, x: 0, y: 0 }); p.vx = (side ? 1 : -1) * tune.runSpeed * T; G.step(L, s, idle, DT, tune); assert.deepEqual([s.asking, s.carry.length], [0, 0]);
    run(L, s, .5, { ...idle, drift: true }); assert.deepEqual([p.grounded, p.ride, s.deaths], [true, 0, 0]);
    G.answer(L, s, true); run(L, s, 1, idle); assert.deepEqual([p.grounded, p.ride, s.deaths], [true, 0, 0]);
  }
});
test('la bala avisa, daña de lado, se tumba al pisarla y no atraviesa paredes', () => {
  const L = mk(['....................', '....................', '....................', 'P..................G', '####################'], { cannons: [{ x: 14, period: 4 }] }), d = L.cannons[0];
  assert.deepEqual([.3, 1.2, 3.6].map(c => G.ballAt(d, c)?.phase), ['warn', 'fly', undefined]); assert.equal(d.y, 4 * T);
  let s = G.createState(L), p = s.player; p.x = 10 * T; p.safe = 0; run(L, s, 2.4, idle); assert.equal(s.deaths, 1);
  s = G.createState(L); p = s.player; p.x = 10 * T; p.safe = 0; let air = false;
  run(L, s, 2.4, () => { const o = G.ballAt(d, s.clock), near = o?.phase === 'fly' && o.x - p.x < 1.8 * T; const go = near && !air; air ||= near; return { x: 0, jump: air && p.vy < -500, jumpPressed: go }; });
  assert.equal(s.deaths, 0); assert.ok(s.events.some(e => e.type === 'ballhit') || p.grounded);
  s = G.createState(L); p = s.player; s.clock = 1.3; const o = G.ballAt(d, 1.3); p.x = o.x - 40; p.y = p.py = o.y - 22 - p.h - 20; p.vy = 400; p.grounded = false; p.safe = 0; run(L, s, .15, idle);
  assert.ok(s.events.some(e => e.type === 'ballhit')); assert.equal(s.deaths, 0); assert.ok(p.vy < 0);
  const W = mk(['....................', '....................', '....................', 'P......##..........G', '####################'], { cannons: [{ x: 14 }] }); assert.ok(W.cannons[0].x1 >= 9 * T);
});
test('el enemigo volador va en onda sin suelo debajo, se pisa y reaparece en su sitio', () => {
  const L = mk(['..............', '..............', '.....V........', '..............', 'P............G', '#............#']), s = G.createState(L), e = s.enemies[0]; let lo = 1e9, hi = -1e9, l = 1e9, r = -1e9;
  run(L, s, 9, () => { lo = Math.min(lo, e.y); hi = Math.max(hi, e.y); l = Math.min(l, e.x); r = Math.max(r, e.x); return idle; });
  assert.ok((hi - lo) / T > 1.3 && (hi - lo) / T < 1.6); assert.ok((r - l) / T > 5 && (r - l) / T < 6.5);
  const p = s.player; p.x = e.x; p.y = p.py = e.y - p.h - 24; p.vy = 500; p.grounded = false; run(L, s, .15, idle); assert.equal(e.alive, false); assert.equal(s.stomps, 1);
  p.y = L.height + 10; p.grounded = false; run(L, s, .02, idle); assert.equal(s.enemies[0].alive, true); assert.ok(Math.abs(s.enemies[0].x + 24 - L.enemies[0].x) < 4);
});
