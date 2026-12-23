// node --test
const test = require('node:test'), assert = require('node:assert');
const G = require('./load.js');
const { solve } = require('./solver.js');
const DT = 1 / 120, T = G.TILE, tune = G.TUNING;
const mk = (rows, extra = {}) => G.buildLevel({ id: 't', sections: [{ name: 't', rows, ...extra }] });
const flat = () => mk(['.'.repeat(60), '.'.repeat(60), '.'.repeat(60), '.'.repeat(60), '.....P' + '.'.repeat(50) + 'G...', '#'.repeat(60)]);
const run = (L, s, secs, input) => { for (let i = 0; i < Math.round(secs / DT); i++) G.step(L, s, typeof input === 'function' ? input(i * DT, i) : input, DT, tune); };
const idle = { x: 0, jump: false };
const apex = hold => {
  const L = flat(), s = G.createState(L), y0 = s.player.y; let top = y0;
  run(L, s, 1.8, (t, i) => { top = Math.min(top, s.player.y); return { x: 0, jump: t < hold, jumpPressed: i === 0 }; });
  return (y0 - top) / T;
};

test('acelera hasta la velocidad punta y frena rápido', () => {
  const L = flat(), s = G.createState(L);
  run(L, s, tune.walkSpeed / tune.accel + .02, { x: 1, jump: false });
  assert.ok(Math.abs(s.player.vx - tune.walkSpeed * T) < 1);
  run(L, s, tune.walkSpeed / tune.brake + .02, idle); assert.equal(s.player.vx, 0);
});
test('el salto depende de cuánto se mantiene el botón', () => {
  const tap = apex(.04), mid = apex(.15), full = apex(1);
  assert.ok(tap < mid && mid < full, `${tap} ${mid} ${full}`);
  assert.ok(tap < 1.8 && Math.abs(full - 4) < .15, `${tap} ${full}`);
});
test('coyote time: salta justo después del borde, no más tarde', () => {
  const tryAt = delay => {
    const L = mk(['P.................G', '####...........####']), s = G.createState(L); let off = null, jumped = false;
    run(L, s, 1.2, t => {
      if (off === null && !s.player.grounded) off = t;
      const press = off !== null && !jumped && t - off >= delay; if (press) jumped = true;
      return { x: 1, jump: jumped, jumpPressed: press };
    });
    return s.events.some(e => e.type === 'jump');
  };
  assert.equal(tryAt(.05), true); assert.equal(tryAt(.12), false);
});
test('jump buffer: una pulsación poco antes de aterrizar cuenta', () => {
  const tryAt = early => {
    const L = flat(), s = G.createState(L); s.player.y -= 150; s.player.grounded = false; s.player.coyote = 0;
    const probe = structuredClone(s); let land = 0;
    while (!probe.player.grounded) { G.step(L, probe, idle, DT, tune); land += DT; }
    const at = Math.round((land - early) / DT);
    run(L, s, .8, (t, i) => ({ x: 0, jump: i >= at, jumpPressed: i === at }));
    return s.events.some(e => e.type === 'jump');
  };
  assert.equal(tryAt(.08), true); assert.equal(tryAt(.17), false);
});
test('al caer reaparece en el mismo paso, con control inmediato', () => {
  const L = mk(['P.................G', '###............####']), s = G.createState(L);
  while (!s.deaths) G.step(L, s, { x: 1, jump: false }, DT, tune);
  assert.equal(s.player.x + s.player.w / 2, L.start.x); assert.equal(s.player.grounded, true);
  G.step(L, s, { x: 1, jump: false }, DT, tune); assert.ok(s.player.vx > 0);
});
test('la plataforma móvil transporta al jugador', () => {
  const L = mk(['.................', '.................', 'P...............G', '#..............##'], { movers: [{ x: 4, y: 1, toX: 9, toY: 0, w: 3, period: 4 }] });
  const s = G.createState(L), p = s.player;
  p.x = s.movers[0].x + 60; p.y = s.movers[0].y - p.h - 2; p.grounded = false;
  run(L, s, .1, idle); const rel = p.x - s.movers[0].x;
  run(L, s, 6, () => { assert.equal(p.ride, 0); return idle; });
  assert.ok(Math.abs(p.x - s.movers[0].x - rel) < .01);
});
test('la plataforma que se hunde baja al pisarla, obliga a saltar pronto y vuelve a su sitio', () => {
  const rows = ['.'.repeat(20), '.'.repeat(20), '.'.repeat(20), '.'.repeat(20), 'P..~~~..~~~........G', '##' + '.'.repeat(16) + '##'], L = mk(rows), y0 = 4 * T;
  const on = () => { const s = G.createState(L), p = s.player, m = s.movers[0]; p.x = m.x + 70; p.y = m.y - p.h - 2; p.grounded = false; run(L, s, .1, idle); assert.equal(p.ride, 0); return s; };
  let s = on(); run(L, s, .5, idle); const a = s.movers[0].sink; run(L, s, .5, idle); const b = s.movers[0].sink - a; assert.ok(a > 0 && b > a, 'cada vez más deprisa'); assert.equal(s.movers[1].y, y0);
  assert.ok(Math.abs(s.player.y + s.player.h - s.movers[0].y) < 1, 'lleva al jugador');
  const crosses = wait => { const s = on(); run(L, s, wait, idle); run(L, s, 1.2, (t, i) => ({ x: 1, jump: true, jumpPressed: i === 0 })); return s.player.ride === 1 || s.events.filter(e => e.type === 'sink').length > 1; };
  assert.ok(crosses(.3), 'da tiempo a saltar'); assert.ok(!crosses(1.1), 'si se espera, no se llega');
  s = on(); s.player.y -= 300; s.player.x = 20; s.movers[0].sink = 200; run(L, s, 3, idle); assert.equal(s.movers[0].sink, 0);
  s = on(); while (!s.deaths) G.step(L, s, idle, DT, tune); assert.equal(s.movers[0].sink, 0);
  const F = mk(['P..~~~....G', '...........', '...........', '###########']), f = G.createState(F); f.player.x = f.movers[0].x + 60; run(F, f, 4, idle); assert.ok(f.movers[0].y + F.movers[0].h <= 3 * T, 'no atraviesa el suelo');
});
test('pisar elimina al enemigo; tocarlo de lado reinicia', () => {
  const L = mk(['.........', '.........', 'P...E...G', '#########']);
  let s = G.createState(L); const e = s.enemies[0];
  s.player.x = e.x; s.player.y = e.y - 120; s.player.grounded = false; s.player.safe = 0;
  run(L, s, .4, idle); assert.equal(s.enemies[0].alive, false); assert.equal(s.deaths, 0);
  s = G.createState(L); run(L, s, 2, { x: .5, jump: false }); assert.ok(s.deaths > 0);
});
test('al caer sobre varios enemigos juntos caen todos, cada uno puntúa y no hacen daño', () => {
  const L = mk(['.........', '.........', '.........', '.........', 'P...EE..G', '#########']);
  for (const gap of [0, 6, 14, 24]) for (const [a, b] of [[1, 1], [1, -1], [-1, 1]]) for (const swap of [false, true]) for (const jump of [false, true]) {
    const s = G.createState(L), p = s.player, [e, f] = swap ? [...s.enemies].reverse() : s.enemies; f.x = f.px = e.x + gap; e.dir = a; f.dir = b;
    p.x = p.px = e.x + gap / 2; p.y = p.py = e.y - p.h - 120; p.grounded = false; p.safe = 0; run(L, s, .5, { x: 0, jump });
    assert.deepEqual([s.stomps, s.deaths, s.enemies.some(e => e.alive)], [2, 0, false], `${gap} ${a} ${b} ${swap} ${jump}`);
  }
});
test('correr va más rápido y salta más que andar', () => {
  const L = flat(), far = runKey => { const s = G.createState(L), y = s.player.y; let top = y;
    run(L, s, 1.2, { x: 1, run: runKey, jump: false }); const vx = s.player.vx;
    run(L, s, 1, (t, i) => { top = Math.min(top, s.player.y); return { x: 1, run: runKey, jump: true, jumpPressed: i === 0 }; }); return [vx / T, (y - top) / T]; };
  const [w, wj] = far(false), [r, rj] = far(true);
  assert.ok(Math.abs(w - tune.walkSpeed) < .1 && Math.abs(r - tune.runSpeed) < .1); assert.ok(Math.abs(wj - 4) < .15 && Math.abs(rj - 5) < .15, `${wj} ${rj}`);
});
test('no hay segundo salto en el aire', () => {
  const L = flat(), s = G.createState(L);
  run(L, s, .5, (t, i) => ({ x: 0, jump: true, jumpPressed: i === 0 || i === 40 }));
  assert.equal(s.events.filter(e => e.type === 'jump').length, 1);
});
const boxes = () => mk(['.............', '..?B.........', '.............', '.............', '..P.........G', '#############']);
const hop = (L, s) => { run(L, s, .02, idle); for (let i = 0; i < 90 && !s.items.length; i++) G.step(L, s, { x: 0, jump: true, jumpPressed: i === 0 }, DT, tune); };
const take = (L, s) => { run(L, s, 1, idle); const o = s.items[0], p = s.player; p.x = o.x; p.y = o.y + o.h - p.h; G.step(L, s, idle, DT, tune); };
test('la caja suelta el símbolo, que se escapa; al alcanzarlo sale la pregunta y al acertar se crece', () => {
  const L = boxes(), s = G.createState(L); hop(L, s); assert.equal(s.asking, -1); assert.equal(s.items.length, 1);
  run(L, s, 1, idle); const x = s.items[0].x; run(L, s, .5, idle); assert.ok(s.items[0].x > x + T); // echa a andar
  s.player.x = 0; run(L, s, .8, idle); assert.equal(s.items[0].y + s.items[0].h, 5 * T);
  take(L, s); assert.equal(s.asking, 0); assert.equal(s.items.length, 0);
  const frozen = JSON.stringify(s.player), time = s.time; run(L, s, 1, { x: 1, jump: true }); assert.equal(JSON.stringify(s.player), frozen); assert.equal(s.time, time);
  const feet = s.player.y + s.player.h; G.answer(L, s, true);
  assert.equal(s.player.big, true); assert.equal(s.player.y + s.player.h, feet); assert.equal(s.right, 1);
  run(L, s, 1.5, idle); hop(L, s); assert.equal(s.items.length, 0); // la caja ya está gastada
});
test('si se coge en el aire, la pregunta espera a suelo firme y deja 2 s a salvo', () => {
  const L = boxes(), s = G.createState(L), p = s.player; hop(L, s); run(L, s, 1.2, idle); const o = s.items[0];
  p.x = o.x; p.y = o.y - 90; p.vy = -300; p.grounded = false; p.jumping = false; o.y -= 60; G.step(L, s, idle, DT, tune);
  for (let i = 0; i < 40 && !s.carry.length; i++) G.step(L, s, idle, DT, tune);
  assert.deepEqual([s.carry.length, s.asking, p.grounded], [1, -1, false]); assert.ok(s.events.some(e => e.type === 'carry'));
  run(L, s, 1, idle); assert.deepEqual([s.carry.length, s.asking, p.grounded], [0, 0, true]);
  G.answer(L, s, false); assert.ok(p.safe >= 2);
});
test('con un símbolo a cuestas: caerse abre la pregunta al reaparecer y una plataforma móvil no la abre', () => {
  const L = boxes(), s = G.createState(L), p = s.player; s.carry.push({ block: 0, x: 0, y: 0 }); p.y = L.height + 50; p.grounded = false; G.step(L, s, idle, DT, tune);
  assert.deepEqual([s.deaths, s.asking, s.carry.length], [1, -1, 1]); run(L, s, 1, idle); assert.equal(s.asking, 0);
  const M = G.buildLevel(G.levels.camoes), m = G.createState(M), q = m.player, i = 0; q.x = m.movers[i].x + 30; q.y = m.movers[i].y - q.h - 2; q.vy = 0; q.grounded = false; m.enemies = []; m.carry.push({ block: 0, x: 0, y: 0 });
  run(M, m, .5, idle); assert.equal(q.ride, i); assert.equal(m.asking, -1); assert.equal(m.carry.length, 1);
});
test('mientras se abre la pregunta no se cae por el borde con la inercia', () => {
  const L = mk(['..........', '..........', '..........', '..........', '..P......G', '#####...##']), s = G.createState(L), p = s.player;
  p.x = 5 * T - 30; p.vx = tune.runSpeed * T; s.carry.push({ block: 0, x: 0, y: 0 }); G.step(L, s, { x: 1, run: true }, DT, tune); assert.equal(s.asking, 0);
  run(L, s, .5, { ...idle, drift: true }); assert.equal(p.grounded, true); assert.equal(p.y + p.h, 5 * T); assert.equal(s.deaths, 0);
});
test('fallar la pregunta no hace crecer y gasta la caja', () => {
  const L = boxes(), s = G.createState(L); hop(L, s); take(L, s); G.answer(L, s, false);
  assert.equal(s.player.big, false); assert.equal(s.asked, 1); assert.equal(s.right, 0); assert.equal(s.blocks[0], 1);
});
test('el símbolo siempre baja del bloque: llega al suelo o se pierde por un precipicio', () => {
  for (const w of Object.values(G.worlds)) {
    const L = G.buildLevel(G.levels[w.levelId]);
    L.blocks.forEach((b, i) => { for (const dir of [-1, 1]) {
      if (b.type !== 'question') return; const s = G.createState(L), p = s.player; let down = false;
      p.x = p.px = b.x - 20; p.y = p.py = (b.r + 1) * T + 4; p.vy = -600; p.grounded = false; G.step(L, s, { x: 0, jump: true }, DT, tune); assert.equal(s.items.length, 1); s.items[0].dir = dir;
      p.x = L.start.x; p.y = L.start.y - p.h; p.vy = 0; s.checkpoint = -1;
      run(L, s, 5, () => { p.x = L.start.x; p.safe = 9; const it = s.items[0]; if (!it || it.y > b.y + T) down = true; return idle; });
      assert.ok(down, `${w.id}: el de la columna ${b.c} no baja del bloque`);
    } });
  }
});
test('el símbolo sale unas veces hacia cada lado, deja tiempo para cogerlo y repite el mismo lado en el mismo instante', () => {
  const side = (L, i, wait) => {
    const b = L.blocks[i], s = G.createState(L), p = s.player; s.enemies = []; run(L, s, wait, () => { p.safe = 9; return idle; });
    p.x = p.px = b.x - 20; p.y = p.py = (b.r + 1) * T + 4; p.vy = -600; p.grounded = false; G.step(L, s, { x: 0, jump: true }, DT, tune); const dir = s.items[0].dir; let t = 0;
    for (; t < 4 && s.items.length; t += DT) { p.y = p.py = -2000; p.vy = 0; p.safe = 9; G.step(L, s, idle, DT, tune); } return [dir, t]; // el protagonista, lejos: que no lo coja
  };
  for (const w of Object.values(G.worlds)) {
    const L = G.buildLevel(G.levels[w.levelId]), asks = L.blocks.flatMap((b, i) => b.type === 'question' ? [i] : []); let both = 0;
    for (const i of asks) { const all = Array.from({ length: 12 }, (_, k) => side(L, i, k * .13)); assert.ok(all.every(([, t]) => t > 2.7), `${w.id} ${L.blocks[i].c}: ${all}`); if (new Set(all.map(([d]) => d)).size === 2) both++; }
    assert.equal(both, asks.length, `${w.id}: ${both} de ${asks.length} salen a los dos lados`); assert.deepEqual(side(L, asks[0], .5), side(L, asks[0], .5));
  }
});
test('nunca salen tres símbolos seguidos hacia el mismo lado', () => {
  for (const w of Object.values(G.worlds)) for (let n = 0; n < 12; n++) {
    const L = G.buildLevel(G.levels[w.levelId]), s = G.createState(L), p = s.player, dirs = []; s.enemies = []; s.boss = null;
    for (const b of L.blocks.filter(b => b.type === 'question')) {
      s.clock += .4 + n * .37; s.items = []; p.safe = 9; p.x = p.px = b.x - 20; p.y = p.py = (b.r + 1) * T + 4; p.vy = -600; p.grounded = false; G.step(L, s, { x: 0, jump: true }, DT, tune); dirs.push(s.items[0].dir);
    }
    assert.ok(!dirs.some((d, i) => i > 1 && d === dirs[i - 1] && d === dirs[i - 2]), `${w.id}: ${dirs}`);
  }
});
test('si el grande queda encajado en un paso bajo, puede salir andando a los dos lados', () => {
  for (const dir of [-1, 1]) {
    const low = G.buildLevel({ id: 'b', sections: [{ name: 'b', rows: ['..............', '..............', '....####......', 'P............G', '##############'] }] }), s = G.createState(low), p = s.player;
    p.big = p.crouch = true; p.x = p.px = 5.5 * T; p.y = p.py = 4 * T - p.h; p.grounded = true;
    run(low, s, 1.5, () => ({ x: dir, jump: false, run: false, down: false }));
    assert.ok(dir > 0 ? p.x > 8 * T : p.x < 4 * T); assert.equal(p.crouch, false);
  }
});
test('las gotas avisan, hacen daño solo al caer y salpican en el suelo', () => {
  const L = G.buildLevel({ id: 'd', sections: [{ name: 'd', rows: ['.........', '.........', 'P.......G', '#########'], drops: [{ x: 4, period: 3 }] }] }), d = L.drops[0], s = G.createState(L);
  assert.equal(d.y1, L.groundY); assert.deepEqual([.4, 1.2, 1.7, 2.5].map(c => G.dropAt(d, c)?.phase), ['warn', 'fall', 'splash', undefined]);
  s.player.x = s.player.px = d.x - 20; s.player.safe = 0; run(L, s, .8, idle); assert.equal(s.deaths, 0); run(L, s, .9, idle); assert.equal(s.deaths, 1);
  run(L, s, 6, idle); assert.equal(s.deaths, 1);
});
test('solo el grande rompe ladrillos', () => {
  for (const big of [false, true]) {
    const L = boxes(), s = G.createState(L); s.player.x += T; s.player.big = big; run(L, s, .1, idle); hop(L, s);
    assert.equal(s.blocks[1], big ? 2 : 0);
  }
});
test('el grande aguanta un golpe y encoge; el siguiente reinicia', () => {
  const L = mk(['.........', '.........', '.........', 'P...E...G', '#########']), s = G.createState(L), p = s.player;
  p.big = true; run(L, s, .05, idle); assert.equal(p.h, 100);
  while (p.big) G.step(L, s, { x: 1, jump: false }, DT, tune);
  assert.equal(s.deaths, 0); assert.equal(p.h, 58); p.safe = 0;
  for (let i = 0; i < 900 && !s.deaths; i++) G.step(L, s, { x: 0, jump: false }, DT, tune); assert.equal(s.deaths, 1);
});
test('agachado cabe por huecos bajos y no se levanta dentro', () => {
  const L = mk(['..............', '.....###......', 'P............G', '##############']), s = G.createState(L), p = s.player;
  p.big = true; run(L, s, .05, idle); run(L, s, 1.4, { x: 1, run: true, jump: false }); assert.ok(p.x + p.w <= 5 * T + .1);
  p.x = 5.5 * T; p.y += p.h - 58; p.h = 58; p.crouch = true; run(L, s, .1, idle); assert.equal(p.crouch, true);
});
test('la frontera entre zonas se mueve al hueco más cercano', () => {
  const sec = (themeId, rows) => ({ name: themeId, themeId, rows });
  const L = G.buildLevel({ id: 'z', sections: [sec('a', ['P.........', '#######..#']), sec('b', ['.........G', '##########'])] });
  assert.deepEqual(L.zones.map(z => [z.x0 / T, z.x1 / T, z.themeId]), [[0, 8, 'a'], [8, 20, 'b']]);
});
test('reconoce los precipicios que obligan a correr', () => {
  const at = (ledge, w) => mk(['.'.repeat(30), '.'.repeat(14) + ledge + '.'.repeat(16 - ledge.length), 'P' + '.'.repeat(28) + 'G', '#'.repeat(12) + '.'.repeat(w) + '#'.repeat(18 - w)]).pits.map(p => [p.x0 / T, p.x1 / T]);
  assert.deepEqual(at('', 7), [[12, 19]]); assert.deepEqual(at('', 4), []); assert.deepEqual(at('==', 7), []);
  assert.ok(G.buildLevel(G.levels.camoes).pits.length >= 1);
});
test('las preguntas salen barajadas, sin repetir y primero las nuevas', () => {
  const quiz = G.quizzes.ejemplo, seen = new Set(quiz.questions.slice(0, 5).map(q => q.id)), deck = G.createDeck(quiz, seen), got = quiz.questions.map(() => deck.next());
  assert.equal(new Set(got.map(q => q.id)).size, quiz.questions.length); assert.ok(got.slice(0, 3).every(q => !seen.has(q.id)));
  for (const q of got) { const src = quiz.questions.find(k => k.id === q.id); assert.equal(q.options.filter(o => o.ok).length, 1); assert.equal(q.options.find(o => o.ok).text, src.options[src.answer]); }
});
test('más aciertos y menos tiempo dan más puntos', () => {
  const L = G.buildLevel(G.levels['nivel-1']), s = G.createState(L), pts = o => G.score(L, { ...s, time: 50, ...o }).total;
  assert.ok(pts({ right: 3 }) > pts({ right: 2 })); assert.ok(pts({ time: 40 }) > pts({})); assert.ok(pts({ right: 1, deaths: 1 }) < pts({ right: 1 }));
  for (const [a, b] of [[30, 31], [120, 121], [240, 241], [600, 601]]) assert.ok(pts({ time: a }) > pts({ time: b }), `${a} s vale más que ${b} s`);
  assert.equal(G.timePoints(100, 100), G.POINTS.time); assert.equal(G.score(L, s).total, G.score(L, s).parts.reduce((a, p) => a + p[2], 0));
});
test('camino perfecto: hace falta todo y no morir ni una vez, y suma el extra', () => {
  for (const w of Object.values(G.worlds)) {
    const L = G.buildLevel(G.levels[w.levelId]), s = G.createState(L), all = { ...s, time: 900, coins: L.coins.map(() => true), gems: L.gems.map(() => true), stomps: L.enemies.length, right: L.blocks.filter(b => b.type === 'question').length, beaten: true };
    const r = G.score(L, all, w.gems); assert.equal(r.full, true); assert.equal(G.entry(L, all).full, true); assert.deepEqual(r.parts.at(-1), ['Camino perfecto', '', G.POINTS.full, true]);
    for (const less of [{ coins: all.coins.with(0, false) }, { gems: all.gems.with(0, false) }, { stomps: all.stomps - 1 }, { right: all.right - 1 }, { deaths: 1 }, ...(L.boss ? [{ beaten: false }] : [])]) assert.equal(G.score(L, { ...all, ...less }).full, false, `${w.id} ${Object.keys(less)}`);
  }
});
test('las marcas de la fórmula anterior se convierten a la actual una sola vez', () => {
  const par = 118, rest = 9000, now = t => rest + G.POINTS.finish + G.timePoints(par, t);
  for (const t of [90, 118, 172.1]) { const e = G.upgradeScore({ score: rest + 1000 + Math.max(0, Math.round((par - t) * 40)), time: t }, par); assert.equal(e.score, now(t)); assert.equal(G.upgradeScore(e, par).score, e.score); }
});
for (const w of Object.values(G.worlds)) test(`mundo ${w.id}: datos completos y nivel superable sin morir`, () => {
  assert.ok(G.levels[w.levelId], 'nivel'); assert.ok(G.quizzes[w.quizId], 'preguntas');
  const L = G.buildLevel(G.levels[w.levelId]); assert.ok(G.quizzes[w.quizId].questions.length >= L.blocks.filter(b => b.type === 'question').length, 'faltan preguntas para tantas cajas');
  const r = solve(G, w.levelId); assert.ok(r.won, `se atasca en la casilla ${r.reached}`);
  console.log(`  ${w.id}: ruta de ${r.time.toFixed(1)} s`);
});
test('el sonido de cada mundo apunta a escenarios del nivel y a archivos que existen', () => {
  const fs = require('node:fs'), path = require('node:path');
  for (const w of Object.values(G.worlds)) {
    if (!w.sound) continue;
    const ids = new Set([w.themeId, ...G.buildLevel(G.levels[w.levelId]).zones.map(z => z.themeId)]); let bytes = 0;
    const files = new Set(Object.entries(w.sound.zones).flatMap(([id, z]) => { assert.ok(ids.has(id), `${w.id}: el nivel no usa ${id}`); return z.music || []; }).concat(w.sound.voices || []));
    for (const f of files) bytes += fs.statSync(path.join(__dirname, '..', w.sound.base || '', f)).size;
    assert.ok(bytes < 7e6, `${w.id}: el audio pesa ${(bytes / 1e6).toFixed(1)} MB`);
  }
});
test('en la meta celebra con siete saltitos y se queda en el sitio', () => {
  const L = G.buildLevel({ id: 'c', sections: [{ name: 'c', rows: ['............', '............', '............', 'P........G..', '############'] }] }), s = G.createState(L), ev = [];
  for (let i = 0; i < 8 / DT && !s.won; i++) { G.step(L, s, { x: 1, jump: false }, DT, tune); s.events.length = 0; }
  assert.ok(s.won); const time = s.time;
  for (let i = 0; i < G.PARTY.time / DT; i++) { G.step(L, s, { x: 0, jump: false }, DT, tune); ev.push(...s.events.splice(0)); }
  assert.equal(ev.filter(e => e.type === 'hop').length, G.PARTY.hops); assert.equal(s.player.grounded, true); assert.equal(s.time, time); assert.equal(s.deaths, 0);
});
test('el fondo cambia a su ritmo, ignora las idas y vueltas cortas y el paraíso crece una sola vez', () => {
  const Z = [0, 1, 2, 3].map(i => ({ x0: i * 3000, x1: (i + 1) * 3000, id: 'z' + i })), pos = q => q.b === null ? q.a : q.a + q.u;
  const walk = (b, from, to, speed, watch) => { let x = from, prev = null; const dir = Math.sign(to - from); while ((to - x) * dir > 0) { x += dir * speed / 60; const q = b.step(1 / 60, x); if (prev !== null && !q.grow) watch?.(Math.abs(pos(q) - prev)); prev = q.grow ? null : pos(q); } return b.step(1 / 60, x); };
  const wait = (b, x, s) => { let q; for (let i = 0; i < s * 60; i++) q = b.step(1 / 60, x); return q; };
  let b = G.createBackdrop(Z, () => false, 2000), top = 0; b.step(0, 100);
  walk(b, 100, 11000, 600, d => { top = Math.max(top, d); }); assert.ok(top <= .33 / 60 + 1e-6, `salta ${top}`);
  b = G.createBackdrop(Z, () => false, 2000); b.step(0, 100); const mid = pos(wait(b, 3000, 5)); assert.ok(Math.abs(mid - .5) < .01);
  for (let i = 0; i < 6; i++) { walk(b, 3000, 2500, 600); const q = walk(b, 2500, 3000, 600); assert.ok(Math.abs(pos(q) - mid) < .02, 'se mueve con una ida y vuelta corta'); }
  assert.equal(pos(wait(b, 1000, 6)), 0);
  b = G.createBackdrop(Z, i => i === 0, 2000); b.step(0, 100); let q = wait(b, 2600, 1); assert.ok(q.grow && q.u > .15 && q.u < .3);
  q = wait(b, 500, 6); assert.deepEqual([q.a, q.b, b.grown(0)], [1, null, 1]);
  q = wait(b, 5800, 6); assert.deepEqual([q.a, q.b], [1, 2]); b.reset(); q = b.step(0, 100); assert.deepEqual([q.a, q.b, b.grown(0)], [0, null, 0]);
});
test('corriendo, un cambio de escenario dura como mínimo 6 s y el fondo no se queda más de una escena y media atrás', () => {
  const Z = Array.from({ length: 11 }, (_, i) => ({ x0: i * 45 * T, x1: (i + 1) * 45 * T, id: 'z' + i })), at = q => q.a + (q.b === null ? 0 : q.u);
  let b = G.createBackdrop(Z.slice(0, 2), () => false, 2000), t = 0, q; b.step(0, 100);
  for (let x = 100; x < 88 * T; x += tune.runSpeed * T / 60) { q = b.step(1 / 60, x); if (q.b !== null) t += 1 / 60; } while (q.b !== null) { q = b.step(1 / 60, 88 * T); t += 1 / 60; } assert.ok(t > 6 && t < 9, `dura ${t}`);
  b = G.createBackdrop(Z, () => false, 2000); b.step(0, 100); let late = 0, prev = 0; // corriendo sin parar por escenarios cortos
  for (let x = 100; x < 480 * T; x += tune.runSpeed * T / 60) { const k = at(b.step(1 / 60, x)); assert.ok(k >= prev - 1e-9); prev = k; late = Math.max(late, x / (45 * T) - .5 - k); } assert.ok(late < 1.5, `se retrasa ${late}`);
});
test('la cámara apenas acompaña los saltos, el muelle la levanta y el jugador siempre se ve', () => {
  const L = G.buildLevel(G.levels.camoes), view = { w: 1280, h: 720 }, go = (s, secs, input) => { // devuelve lo que se mueve la cámara en vertical
    const cam = G.createCamera(L), p = s.player; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < secs / DT; i++) {
      G.step(L, s, input(i), DT, tune); for (const e of s.events.splice(0)) if (e.type === 'spring') cam.spring(e.y);
      const q = cam.step(DT, p, p.x + p.w / 2, p.y + p.h, view); lo = Math.min(lo, q.y); hi = Math.max(hi, q.y); assert.ok(p.y - q.y > 0, 'se sale por arriba'); if (p.y < L.groundY) assert.ok(p.y + p.h - q.y < view.h, 'se sale por abajo');
    }
    return hi - lo;
  };
  const s = G.createState(L); s.enemies = []; const jump = hold => go(s, 6, i => ({ x: 0, jump: i % 80 < hold, jumpPressed: i % 80 === 0 })), short = jump(6), long = jump(50); assert.ok(short < 8 && long > short * 2 && long < 60, `${short} y ${long}`);
  const k = L.springs[0], m = G.createState(L); m.enemies = []; m.player.x = m.player.px = k.x - 300; m.player.y = k.y - 58; assert.ok(go(m, 3, () => ({ x: 1, run: true })) > 100);
});

const { fight } = require('./fighter.js');
const duel = () => { const L = G.buildLevel(G.levels.camoes); assert.ok(L.boss, 'camoes tiene enemigo final'); return L; };
test('el enemigo final se puede vencer con el poder y sin él, también con reflejos lentos', () => {
  const L = duel();
  for (const slow of [.15, .3, .5, .7]) {
    const a = fight(G, L, { power: true, slow }); assert.ok(a.won && a.deaths <= 1 && a.time < 40, `con poder, ${slow}: ${JSON.stringify([a.won, a.deaths, a.time])}`);
    const b = fight(G, L, { slow }); assert.ok(b.won && b.deaths <= 8 && b.time < 90, `pequeño y saltando, ${slow}: ${JSON.stringify([b.won, b.deaths, b.time])}`);
  }
});
test('cada salto sobre el enemigo final quita una sola vida, en todos los mundos', () => {
  for (const id of ['camoes', 'goya']) for (const mode of ['rest', 'idle']) {
    const L = G.buildLevel(G.levels[id]), s = G.createState(L), p = s.player, b = s.boss; b.mode = mode; b.t = 0; b.x = b.px = L.boss.x0 + 700; let bounces = 0;
    p.x = p.px = b.x - p.w / 2; p.y = p.py = L.groundY - 420; p.grounded = false; p.vy = 100; p.safe = 9;
    for (let i = 0; i < 1.2 / DT; i++) { p.safe = 9; const vy = p.vy; G.step(L, s, { ...idle }, DT, G.TUNING); if (vy > 0 && p.vy < 0) bounces++; }
    assert.ok(bounces >= 1, `${id} ${mode}: rebota`); assert.equal(b.hp, b.max - 1, `${id} ${mode}`); assert.equal(s.events.filter(e => e.type === 'bosshit').length, 1);
  }
});
test('acertar la última pregunta da el poder; un golpe quita la armadura y el siguiente encoge', () => {
  const L = duel(), s = G.createState(L), p = s.player; p.x = p.px = L.boss.x0 - 9 * T; p.y = p.py = L.groundY - p.h; s.asking = L.lastBox; G.answer(L, s, true);
  assert.ok(s.prize && s.earned && p.big && !p.power); run(L, s, 2.5, () => ({ x: Math.sign(s.prize ? s.prize.x - p.x - 20 : 0), jump: false })); assert.equal(p.power, true); assert.equal(s.prize, null);
  s.events.length = 0; run(L, s, .1, { ...idle, run: true }); assert.equal(s.shots.length, 1); run(L, s, .3, { ...idle, run: true }); assert.equal(s.shots.length, 1, 'un verso por pulsación');
  const first = L.blocks.findIndex(b => b.type === 'question'), o = G.createState(L); o.asking = first; G.answer(L, o, true); assert.equal(o.prize, null);
  p.x = p.px = L.boss.x0 + 400; s.boss.mode = 'idle'; s.boss.x = p.x; p.safe = 0; s.boss.t = 1; run(L, s, DT, idle); assert.deepEqual([p.power, p.big], [false, true]); p.safe = 0; s.boss.t = 1; run(L, s, DT, idle); assert.equal(p.big, false);
});
test('no se llega a la meta sin vencer; al caer se conserva el daño hecho y vuelve el poder ganado', () => {
  const L = duel(), s = G.createState(L), p = s.player; s.checkpoint = L.checkpoints.length - 1; p.x = p.px = L.boss.x0 - 100; p.y = p.py = L.groundY - p.h;
  s.boss.hp = 4; s.earned = true; run(L, s, 6, () => { p.safe = 9; return { x: 1, run: true, jump: false }; }); assert.ok(p.x < L.boss.x1 && !s.won); assert.notEqual(s.boss.mode, 'sleep');
  p.y = L.height + 50; run(L, s, DT, idle); assert.equal(s.deaths, 1); assert.deepEqual([s.boss.hp, s.boss.mode], [4, 'sleep']); assert.ok(s.prize && Math.abs(s.prize.x - p.x) < 5 * T);
  s.boss.hp = 0; p.x = p.px = L.boss.x1 + 100; p.y = p.py = L.groundY - p.h; p.grounded = true; run(L, s, 3, { x: 1, jump: false }); assert.ok(s.won);
});
test('con boss: false vuelve el nivel de siempre, sin enemigo', () => {
  const was = G.config; G.config = { boss: false }; try { const L = G.buildLevel(G.levels.camoes), s = G.createState(L); assert.equal(L.boss, null); assert.equal(s.boss, null); assert.equal(L.cols, 546); assert.equal(L.par, 118); } finally { G.config = was; }
});
