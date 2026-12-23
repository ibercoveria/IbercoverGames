// Simulación pura: estado + entrada -> estado nuevo + eventos.
// No usa canvas, sonido ni temas, así que también corre en Node (ver tests/).
(function (G) {
  const T = G.TILE, EPS = 0.01;
  const approach = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);

  const SMALL = 58, BIG = 100, FRESH = 0, USED = 1, BROKEN = 2;
  // Terreno, más las cajas y ladrillos que sigan enteros.
  const solid = (L, s, c, r) => { const b = L.blockAt(c, r); return b < 0 ? L.isSolid(c, r) : s.blocks[b] !== BROKEN; };

  const freshEnemies = L => L.enemies.map(e => ({
    x: e.x - 24, y: e.y - 42, w: 48, h: 42, px: e.x - 24, py: e.y - 42, dir: -1, alive: true, ...(e.fly && { fly: true, t: 0 })
  }));

  function placePlayer(p, spot) {
    p.x = p.px = spot.x - p.w / 2; p.y = p.py = spot.y - p.h;
    p.vx = p.vy = 0; p.grounded = true; p.ride = -1; p.jumping = false;
    p.coyote = p.buffer = 0; p.facing = 1; p.safe = 0.5; p.run = false; p.leap = 0; p.sprung = 0;
  }

  G.createState = function (L) {
    const s = {
      clock: 0, time: 0, deaths: 0, won: false, party: 0, hops: 0, checkpoint: -1,
      coins: L.coins.map(() => false), gems: L.gems.map(() => false),
      enemies: freshEnemies(L), movers: L.movers.map(() => ({ x: 0, y: 0, px: 0, py: 0, sink: 0, fall: 0, free: 0 })), // sink: cuánto se ha hundido
      blocks: L.blocks.map(() => FRESH), items: [], carry: [], hold: 0, asking: -1, right: 0, asked: 0, streak: 0, bestStreak: 0, lean: 0, stomps: 0, downed: L.enemies.map(() => false),
      player: { w: 40, h: SMALL, big: false, crouch: false, power: false, held: false, cast: 0 }, events: []
    };
    s.boss = G.createBoss(L); s.shots = []; s.balls = L.cannons.map(() => -1); s.prize = null; s.earned = s.beaten = false; // enemigo final, versos en el aire y objeto del poder (src/core/boss.js)
    moveMovers(L, s); moveMovers(L, s);
    placePlayer(s.player, L.start);
    return s;
  };

  function moveMovers(L, s) {
    L.movers.forEach((d, i) => {
      const m = s.movers[i], k = (1 - G.cos(2 * Math.PI * (s.clock / d.period + d.phase))) / 2;
      m.px = m.x; m.py = m.y;
      if (d.swing) { const q = G.swingAt(d, s.clock); m.x = d.ax + q.x; m.y = d.ay + q.y; return; }
      m.x = d.ax + (d.bx - d.ax) * k; m.y = Math.min(d.low, d.ay + (d.by - d.ay) * k + m.sink);
    });
  }

  // Plataformas que se hunden: bajan cada vez más deprisa mientras se pisan y, al quedar libres, vuelven a su sitio.
  // Empiezan en el mismo instante de pisarlas, despacio. A la siguiente se llega sin pararse o con una pausa de unas décimas.
  const SINK = { accel: 7, max: 7, wait: .5, rise: 2.5 }; // casillas/s², casillas/s, segundos y casillas/s
  function sinkMovers(L, s, dt, emit) {
    s.movers.forEach((m, i) => {
      const d = L.movers[i]; if (!d.sink) return;
      if (s.player.ride === i && !s.won) {
        if (!m.fall) emit('sink', m.x + d.w / 2, m.y + d.h, { index: i });
        m.fall = Math.min(SINK.max * T, m.fall + SINK.accel * T * dt); m.free = SINK.wait; m.sink = Math.min(d.low - Math.min(d.ay, d.by), m.sink + m.fall * dt);
      } else { m.fall = 0; m.free -= dt; if (m.free <= 0) m.sink = Math.max(0, m.sink - SINK.rise * T * dt); }
    });
  }

  // Ciclo de una gota: avisa colgando arriba, cae y salpica. Solo hace daño mientras cae. Devuelve null en la pausa.
  const WARN = .8, FALL = .8, SPLASH = .35;
  G.dropAt = function (d, clock) {
    const q = ((clock / d.period + d.phase) % 1) * d.period;
    if (q < WARN) return { phase: 'warn', k: q / WARN, y: d.y0 };
    if (q < WARN + FALL) { const k = (q - WARN) / FALL; return { phase: 'fall', k, y: d.y0 + (d.y1 - d.y0) * k * k }; }
    return q < WARN + FALL + SPLASH ? { phase: 'splash', k: (q - WARN - FALL) / SPLASH, y: d.y1 } : null;
  };

  // Devuelve la primera casilla sólida que toca la caja, o null.
  function hitTile(L, s, x, y, w, h) {
    const c1 = Math.floor((x + w - EPS) / T), r1 = Math.floor((y + h - EPS) / T);
    for (let r = Math.floor((y + EPS) / T); r <= r1; r++)
      for (let c = Math.floor((x + EPS) / T); c <= c1; c++)
        if (solid(L, s, c, r)) return { c, r };
    return null;
  }

  function moveX(L, s, p, dx) {
    p.x += dx;
    const hit = hitTile(L, s, p.x, p.y, p.w, p.h);
    if (hit) { p.x = dx > 0 ? hit.c * T - p.w : (hit.c + 1) * T; p.vx = 0; }
    p.x = Math.max(0, Math.min(L.width - p.w, p.x));
    const W = G.bossWalls(L, s); if (W && p.x + p.w > W.x1 && p.x < W.x1) { p.x = W.x1 - p.w; p.vx = Math.min(0, p.vx); } else if (W && p.x < W.x0) { p.x = W.x0; p.vx = Math.max(0, p.vx); }
  }

  function moveY(L, s, p, dy, tune, emit) {
    const before = p.y + p.h;
    p.y += dy; p.ride = -1; p.grounded = false;
    const hit = hitTile(L, s, p.x, p.y, p.w, p.h);
    if (hit && dy < 0) {
      for (let n = 2; n <= tune.cornerNudge * T; n += 2)
        for (const dir of [1, -1])
          if (!hitTile(L, s, p.x + n * dir, p.y, p.w, p.h)) { p.x += n * dir; return; }
      p.y = (hit.r + 1) * T; p.vy = 0; bump(L, s, p, hit, emit, tune); return;
    }
    if (dy < 0) return;
    let top = hit ? hit.r * T : Infinity, ride = -1;
    const over = (x, w) => p.x + p.w > x && p.x < x + w;
    for (const l of L.ledges)
      if (over(l.x, l.w) && before <= l.y + 1 && p.y + p.h >= l.y && l.y < top) top = l.y;
    s.movers.forEach((m, i) => {
      if (!G.blinkAt(L.movers[i], s.clock).on) return;
      const rise = Math.max(0, m.py - m.y);
      if (over(m.x, L.movers[i].w) && before <= m.y + rise + 1 && p.y + p.h >= m.y && m.y < top) { top = m.y; ride = i; }
    });
    if (top < Infinity) { p.y = top - p.h; p.grounded = true; p.ride = ride; }
  }

  // El símbolo que suelta una caja: asoma despacio y echa a andar. Cae, rebota en las paredes y se pierde si cae a un hueco.
  const PARTY = G.PARTY = { beat: .42, hops: 7, time: 3.9 }; // celebración: segundos por golpe, saltos y duración total
  const RISE = .9, ITEM = 44, CATCH = 2.9; G.CARRY = 34; // altura sobre la cabeza a la que acompaña el símbolo
  G.coin = (a, b) => { let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 1, 0x85ebca6b); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 13; return h & 1 ? 1 : -1; }; // cara o cruz a partir de dos números enteros
  function sprout(L, s, i, tune) {
    const b = L.blocks[i], make = dir => ({ block: i, t: 0, w: ITEM, h: ITEM, x: b.x - ITEM / 2, y: b.y - ITEM / 2, px: b.x - ITEM / 2, py: b.y - ITEM / 2, dir, vy: 0, grounded: false });
    // Sale al azar hacia un lado u otro, para que unas veces toque avanzar y otras volver atrás, y nunca tres veces seguidas hacia el mismo.
    // Si por un lado se perdería antes de CATCH segundos, por ahí sale prudente (shy): da la vuelta al llegar al precipicio, una sola vez.
    // Si ni así da tiempo, ese lado no entra en el sorteo.
    // El azar sale del instante exacto del golpe: nadie puede preverlo al jugar y, al repetir la partida en el servidor, da lo mismo.
    const life = (dir, shy) => { const it = make(dir); it.shy = shy; for (let q = 0; q < 8; q += 1 / 120) if (!moveItem(L, s, it, 1 / 120, tune)) return q; return 8; };
    const side = dir => { const shy = life(dir, false) < CATCH; return { shy, time: shy ? life(dir, true) : CATCH }; }, right = side(1), left = side(-1);
    const free = Math.min(right.time, left.time) >= CATCH, dir = !free ? (right.time >= left.time ? 1 : -1) : Math.abs(s.lean) > 1 ? -Math.sign(s.lean) : G.coin(Math.round(s.clock * 120), i);
    s.lean = dir * s.lean > 0 ? s.lean + dir : dir; // cuántos seguidos hacia el mismo lado
    return Object.assign(make(dir), { shy: (dir > 0 ? right : left).shy });
  }
  function overPit(L, x, y) { // nada donde caer por debajo de este punto
    const c = Math.floor(x / T); for (let r = Math.floor(y / T); r * T < L.height; r++) if (L.isSolid(c, r)) return false;
    return !L.ledges.some(l => x > l.x && x < l.x + l.w && l.y >= y - 1);
  }
  function moveItem(L, s, it, dt, tune) { // devuelve false cuando se ha perdido
    it.px = it.x; it.py = it.y; it.t += dt;
    if (it.t < RISE) { it.y = L.blocks[it.block].y - it.h / 2 - (T / 2 + it.h / 2) * it.t / RISE; return true; }
    const dx = it.dir * tune.itemSpeed * T * dt, front = it.dir > 0 ? it.x + it.w + dx : it.x + dx;
    const W = G.bossWalls(L, s); if (front < 0 || front > L.width || W && it.dir > 0 && front > (s.boss.mode === 'sleep' ? L.boss.x0 : W.x1) || W && it.dir < 0 && front < W.x0 || hitTile(L, s, it.x + dx, it.y, it.w, it.h)) it.dir *= -1; else if (it.shy && overPit(L, it.x + it.w / 2 + dx, it.y + it.h)) { it.dir *= -1; it.shy = false; } else it.x += dx;
    it.vy = Math.min(12 * T, it.vy + 45 * T * dt); const feet = it.y + it.h, y = it.y + it.vy * dt; let top = Infinity;
    const hit = hitTile(L, s, it.x, y, it.w, it.h); if (hit) top = hit.r * T;
    for (const l of L.ledges) if (it.x + it.w > l.x && it.x < l.x + l.w && feet <= l.y + 1 && y + it.h >= l.y) top = Math.min(top, l.y);
    s.movers.forEach((m, k) => { if (G.blinkAt(L.movers[k], s.clock).on && it.x + it.w > m.x && it.x < m.x + L.movers[k].w && feet <= m.y + Math.max(0, m.py - m.y) + 4 && y + it.h >= m.y - 2 && m.y < top) { top = m.y; it.x += m.x - m.px; } });
    it.grounded = top < Infinity; if (it.grounded) { it.y = top - it.h; it.vy = 0; } else it.y = y;
    return it.y < L.height;
  }

  // Golpe con la cabeza: cuenta la casilla que queda sobre el centro del jugador.
  function bump(L, s, p, hit, emit, tune) {
    const mid = L.blockAt(Math.floor((p.x + p.w / 2) / T), hit.r), i = mid >= 0 && s.blocks[mid] !== BROKEN ? mid : L.blockAt(hit.c, hit.r);
    if (i < 0) return;
    const b = L.blocks[i], top = b.r * T;
    s.enemies.forEach((e, k) => { if (e.alive && Math.abs(e.y + e.h - top) < 3 && e.x + e.w > b.x - 32 && e.x < b.x + 32) kill(s, e, k, emit); });
    if (b.type === 'question' && s.blocks[i] === FRESH) { s.blocks[i] = USED; s.items.push(sprout(L, s, i, tune)); emit('sprout', b.x, b.y, { index: i }); }
    else if (b.type === 'brick' && p.big) { s.blocks[i] = BROKEN; emit('break', b.x, b.y, { index: i }); }
    else emit('bump', b.x, b.y, { index: i });
  }
  // Los enemigos vuelven al caer, pero cada uno puntúa una sola vez: así no se suman puntos cayendo a propósito.
  G.countStomp = (s, index) => { if (!s.downed[index]) { s.downed[index] = true; s.stomps++; } };
  function kill(s, e, index, emit) { e.alive = false; G.countStomp(s, index); emit('stomp', e.x + e.w / 2, e.y + e.h / 2, { index, dir: e.dir }); }

  // Cambia la altura sin mover los pies. Si no cabe de pie, se queda agachado.
  function resize(L, s, wantCrouch) {
    const p = s.player, tall = p.y + p.h - BIG;
    p.crouch = p.big && (wantCrouch || !!hitTile(L, s, p.x, tall, p.w, BIG));
    const h = p.big && !p.crouch ? BIG : SMALL;
    p.y += p.h - h; p.py += p.h - h; p.h = h;
  }

  const AFTER = 2; // segundos a salvo al volver de una pregunta
  // Respuesta a la pregunta. Mientras s.asking >= 0 el juego está en pausa (salvo input.drift, la cámara lenta de entrada).
  G.answer = function (L, s, ok) {
    if (s.asking < 0) return;
    const p = s.player, b = L.blocks[s.asking], last = s.boss && s.boss.hp > 0 && s.asking === L.lastBox;
    s.asking = -1; s.asked++; p.safe = Math.max(p.safe, AFTER);
    if (ok) {
      s.right++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak);
      const grew = !p.big; p.big = true; resize(L, s, false);
      s.events.push({ type: 'right', x: b.x, y: b.y - 40 }); if (grew) s.events.push({ type: 'grow', x: p.x + p.w / 2, y: p.y + p.h / 2 });
      if (last) { s.earned = true; G.givePrize(L, s, p.x + p.w / 2 + 2.2 * T); s.events.push({ type: 'prize', x: s.prize.x, y: s.prize.y - 40 }); }
    } else { s.streak = 0; s.events.push({ type: 'wrong', x: b.x, y: b.y }); }
  };

  function die(L, s, emit) {
    const p = s.player;
    emit('die', p.x + p.w / 2, Math.min(p.y + p.h / 2, L.height));
    s.deaths++;
    s.enemies = freshEnemies(L); s.balls.fill(-1);
    for (const m of s.movers) m.sink = m.fall = m.free = 0;
    p.big = p.crouch = p.power = false; p.h = SMALL; p.cast = 0; G.resetBoss(L, s);
    placePlayer(p, s.checkpoint < 0 ? L.start : L.checkpoints[s.checkpoint]);
    if (s.carry.length) s.hold = .7; // la pregunta pendiente se abre al reaparecer, con un momento para situarse
    emit('spawn', p.x + p.w / 2, p.y + p.h / 2);
  }

  // input: { x: -1..1, run, down, jump: mantenido, jumpPressed: recién pulsado }
  G.step = function (L, s, input, dt, tune) {
    if (s.asking >= 0 && !input.drift) return;
    const p = s.player;
    const emit = (type, x, y, extra) => s.events.push({ type, x, y, ...extra });
    s.clock += dt;
    if (!s.won) s.time += dt;
    p.px = p.x; p.py = p.y;

    sinkMovers(L, s, dt, emit); moveMovers(L, s);
    if (p.ride >= 0) {
      const m = s.movers[p.ride];
      const vx = p.vx; moveX(L, s, p, m.x - m.px); p.vx = vx;
      p.y += m.y - m.py;
    }

    const push = G.windPush(L, s); if (push && !input.drift) { const vx = p.vx; moveX(L, s, p, push * dt); p.vx = vx; }
    for (const d of L.winds) if (p.x > d.x0 - 6 * T && p.x < d.x1 + 6 * T && G.windAt(d, s.clock).phase === 'blow' && G.windAt(d, s.clock - dt).phase === 'warn') { emit('gust', p.x, p.y); break; } // un solo silbido aunque haya dos tramos seguidos

    // --- Horizontal
    if (p.grounded) { p.run = !!input.run; resize(L, s, !!input.down); } // en el aire se conserva la carrera del despegue
    const walk = tune.walkSpeed * T, max = p.run ? tune.runSpeed * T : walk;
    const want = s.won || (p.crouch && p.grounded && input.down) ? 0 : Math.max(-1, Math.min(1, input.x));
    const turning = want && p.vx * want < 0;
    const over = Math.abs(p.vx) > max; // soltar la carrera frena poco a poco hasta la velocidad de andar
    const rate = !want && !p.grounded ? 0 : !want || over ? tune.brake : turning ? tune.skid : tune.accel;
    if (turning && p.grounded && Math.abs(p.vx) > walk * .8) emit('skid', p.x + p.w / 2, p.y + p.h);
    p.vx = approach(p.vx, want * max, rate * T * dt);
    if (want) p.facing = Math.sign(want);

    // --- Salto
    p.coyote = p.grounded ? tune.coyote : p.coyote - dt;
    p.buffer = input.jumpPressed && !s.won ? tune.buffer : p.buffer - dt;
    p.safe -= dt; p.sprung = Math.max(0, p.sprung - dt);
    if (p.grounded) p.leap = tune.jumps.findLastIndex(j => Math.abs(p.vx) >= j.from * T - 1);
    const leap = tune.jumps[p.leap];
    if (p.buffer > 0 && p.coyote > 0) {
      p.vy = -leap.speed * T; p.jumping = true; p.grounded = false;
      p.buffer = p.coyote = 0;
      emit('jump', p.x + p.w / 2, p.y + p.h);
    }
    // En la meta lo celebra solo: un saltito por golpe de la música y el último, más alto.
    if (s.won) {
      const n = Math.floor((s.party += dt) / PARTY.beat);
      if (n > s.hops && n <= PARTY.hops) {
        s.hops = n; if (p.grounded) { const last = n === PARTY.hops; p.vy = -leap.down * T * (last ? .29 : .16); p.jumping = true; p.grounded = false; p.facing *= -1; emit('hop', p.x + p.w / 2, p.y + p.h, { last }); }
      }
    }
    const g = p.vy < 0 && (!p.jumping || input.jump) ? leap.up : leap.down;
    p.vy = Math.min(tune.maxFall * T, p.vy + g * T * dt);

    // --- Mover y chocar
    const wasGrounded = p.grounded, speed = p.vy, at = { x: p.x, y: p.y, ride: p.ride };
    moveX(L, s, p, p.vx * dt);
    moveY(L, s, p, p.vy * dt, tune, emit);
    if (input.drift && wasGrounded && !p.grounded) { p.x = at.x; p.y = at.y; p.ride = at.ride; p.vx = 0; p.grounded = true; } // con la pregunta abriéndose no se cae por inercia
    if (p.grounded) {
      if (!wasGrounded && speed > 150) emit('land', p.x + p.w / 2, p.y + p.h, { power: speed / (tune.maxFall * T) });
      p.vy = 0; p.jumping = false;
    }

    // --- Muelles
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2, feet = p.y + p.h;
    L.springs.forEach((k, i) => {
      if (Math.abs(cx - k.x) < 44 && feet > k.y - 24 && feet <= k.y + 2 && p.vy >= 0) {
        p.y = k.y - 24 - p.h; p.leap = 0; p.vy = -Math.sqrt(2 * tune.jumps[0].up * tune.springHeight) * T;
        p.grounded = p.jumping = false; p.coyote = 0;
        emit('spring', k.x, k.y - 24, { index: i });
      }
    });

    // --- Daño: el grande encoge, el pequeño reaparece
    const hurt = () => {
      if (p.safe > 0 || s.dying) return;
      if (p.power) { p.power = false; p.safe = tune.hurtSafe; emit('hurt', p.x + p.w / 2, p.y + p.h / 2); } // primero se pierde la armadura
      else if (p.big) { p.big = false; resize(L, s, false); p.safe = tune.hurtSafe; emit('hurt', p.x + p.w / 2, p.y + p.h / 2); } else s.dying = true;
    };

    const bounce = () => { p.vy = -(input.jump ? tune.stomp : tune.stompLow) * T; p.leap = 0; p.jumping = p.grounded = false; p.sprung = .12; };
    // ¿Pisa algo cuyo borde de arriba está en y? Vale mientras cae y también justo después de rebotar en otro: si hay varios juntos, caen todos.
    const treads = y => (p.vy > 0 || p.sprung > 0) && p.py + p.h <= y;

    // --- Enemigos
    s.enemies.forEach((e, i) => {
      e.px = e.x; e.py = e.y;
      if (!e.alive) return;
      if (e.fly) e.y = G.flyY(L.enemies[i], e.t += dt) - e.h;
      const nx = e.x + e.dir * tune.enemySpeed * T * dt;
      const front = e.dir > 0 ? nx + e.w : nx, row = Math.floor((e.y + e.h + 2) / T);
      const blocked = solid(L, s, Math.floor(front / T), row - 1) || !e.fly && !solid(L, s, Math.floor(front / T), row)
        || (nx + e.w / 2 - L.enemies[i].x) * e.dir > (e.fly ? G.TRAPS.fly.reach : 3.5) * T;
      if (blocked) e.dir *= -1; else e.x = nx;
      if (s.won || p.x + p.w < e.x + 6 || p.x > e.x + e.w - 6 || p.y + p.h < e.y || p.y > e.y + e.h) return;
      if (treads(e.y + e.h * .6)) {
        bounce(); kill(s, e, i, emit);
      } else hurt();
    });

    // --- Gotas
    L.drops.forEach((d, i) => {
      const q = G.dropAt(d, s.clock); if (!q || q.phase === 'warn') return;
      if (q.phase === 'splash') { if (G.dropAt(d, s.clock - dt)?.phase === 'fall') emit('splash', d.x, d.y1, { index: i }); return; }
      if (!s.won && Math.abs(d.x - cx) < 13 + p.w / 2 && q.y > p.y + 4 && q.y - 40 < p.y + p.h) hurt();
    });

    G.stepBalls(L, s, dt, { emit, hurt, bounce, treads });
    G.stepBoss(L, s, input, dt, tune, { emit, hurt, power() { p.power = p.big = true; resize(L, s, false); p.safe = Math.max(p.safe, 1); } });

    // --- Recoger, puntos de control, meta
    const near = (o, r) => Math.abs(o.x - (p.x + p.w / 2)) < r + p.w / 2 && Math.abs(o.y - cy) < r + p.h / 2;
    L.coins.forEach((o, i) => { if (!s.coins[i] && near(o, 20)) { s.coins[i] = true; emit('coin', o.x, o.y); } });
    L.gems.forEach((o, i) => { if (!s.gems[i] && near(o, 26)) { s.gems[i] = true; emit('gem', o.x, o.y); } });
    s.items = s.items.filter(o => {
      if (!moveItem(L, s, o, dt, tune)) return false;
      if (s.asking >= 0 || s.won || s.dying || o.t < RISE || !near({ x: o.x + o.w / 2, y: o.y + o.h / 2 }, 22)) return true;
      s.carry.push({ block: o.block, x: o.x + o.w / 2, y: o.y + o.h / 2, fresh: true }); return false;
    });
    // La pregunta se abre en suelo firme o sobre una plataforma colgada (lámparas): si se coge en el aire o sobre otra cosa que se mueve, el símbolo acompaña al jugador hasta entonces.
    s.hold = Math.max(0, s.hold - dt);
    if (s.carry.length && s.asking < 0 && !s.won && !s.dying) {
      const o = s.carry[0];
      if (p.grounded && (p.ride < 0 || L.movers[p.ride].swing) && !s.hold) {
        s.carry.shift(); s.asking = o.block; p.safe = Math.max(p.safe, 1); p.buffer = 0;
        emit('question', o.fresh ? o.x : p.x + p.w / 2, o.fresh ? o.y : p.y - G.CARRY, { index: o.block });
      } else if (o.fresh) emit('carry', o.x, o.y);
      for (const q of s.carry) q.fresh = false;
    }
    L.checkpoints.forEach((c, i) => {
      if (i > s.checkpoint && cx > c.x - 10 && Math.abs(feet - c.y) < 4 * T) { s.checkpoint = i; emit('checkpoint', c.x, c.y - 60); }
    });
    if (!s.won && s.asking < 0 && !s.carry.length && !(s.boss?.hp > 0) && Math.abs(cx - L.goal.x) < 40 && Math.abs(feet - L.goal.y) < 2.5 * T) { s.won = true; emit('win', L.goal.x, L.goal.y - 70); }

    // --- Caer o tocar un enemigo: reaparece en el mismo paso
    if (s.dying || p.y > L.height) { s.dying = false; die(L, s, emit); }
  };
})(globalThis.G ??= {});
