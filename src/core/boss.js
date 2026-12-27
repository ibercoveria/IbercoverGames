// Enemigo final y superpoder de la última pregunta. Solo reglas: el dibujo de cada enemigo está en src/bosses.
// Es igual en todos los mundos. Una sección del nivel con boss: { id, hp, calm, rage } es la zona de la pelea.
//   calm y rage: ataques en orden, con la vida alta y a partir de la mitad (en rage, quien no lleva el poder tiene un descanso tras cada ataque). 'charge' es la embestida (la usa el Concavenator). 'rest' es el descanso en que se le salta encima con facilidad.
// Se desactiva en todos los mundos con boss: false en src/config.js (ver buildLevel).
(function (G) {
  const T = G.TILE; G.bosses = {}; G.registerBoss = (id, def) => { G.bosses[id] = { ...def, id }; };
  // Dificultad. Tiempos en segundos, distancias en casillas.
  const B = G.BOSS = {
    wake: 1.5,                                    // aparición, sin atacar
    warn: { spit: .65, slam: .9, hands: .4, charge: .95 }, // aviso antes de cada ataque
    act: { spit: 1.5, slam: 1, hands: 2.3, charge: 2.4 }, // lo que dura
    rest: 2.3, idle: .4,                            // descanso y pausa entre ataques
    safe: { shot: 2, stomp: 1.7 },                // tras un golpe no recibe otro
    damage: { shot: 1, stomp: 1 },                // cada golpe quita una vida, sea lanzando o saltando encima (Carlos, 23-12-2026)
    enter: 3.2, far: 8.7, near: 7.5, walk: 2.2, // casillas: lo que se entra antes de que se cierre el paso, a qué distancia surge, a cuál se acerca, y su velocidad
    glob: { fly: 1.15, up: 3.1, gap: 2.7, r: 17 },  // gotas en arco: tiempo de vuelo, altura, separación y tamaño
    wave: { speed: 2.8, gain: 3.6, top: 7, w: 30, h: 44 }, // ola a ras de suelo: sale despacio y acelera, para que de cerca dé tiempo a saltarla; media anchura y altura que hacen daño
    charge: { speed: 7, room: 4.7 },               // embestida: cruza la zona agachado y se para a unas casillas del borde, para no dejar encerrado al jugador
    hand: { warn: .95, up: .8, gap: 2.8, w: 20, h: 120 },
    shot: { speed: 11, range: 10, max: 2, r: 26 } // versos: velocidad, alcance y cuántos puede haber a la vez
  };
  const SIZE = { up: { w: 104, h: 285 }, rest: { w: 150, h: 172 }, charge: { w: 112, h: 128 } }; // media anchura y altura del cuerpo

  G.createBoss = L => L.boss && {
    x: L.boss.x1 - 6.5 * T, px: L.boss.x1 - 6.5 * T, y: L.groundY, dir: -1, hp: L.boss.hp, max: L.boss.hp,
    mode: 'sleep', t: 0, step: 0, did: 0, safe: 0, shown: 0, ammo: [], gone: 0   // ammo: gotas, olas y manos en juego
  };
  const body = b => SIZE[b.mode] || SIZE.up;
  // Límites del jugador: el lado del libro está cerrado hasta vencer; el de entrada, solo durante la pelea.
  G.bossWalls = (L, s) => { const b = s.boss; return !b || b.hp <= 0 ? null : { x0: b.mode === 'sleep' ? -1e9 : L.boss.x0 + 26, x1: L.boss.x1 - 26 }; };
  G.givePrize = function (L, s, x) { // el objeto del poder, a unos pasos y siempre en el suelo de la zona final
    const w = L.boss, inside = s.boss.mode !== 'sleep', lo = inside ? w.x0 + 80 : w.x0 - 16 * T, hi = inside ? w.x1 - 80 : w.x0 - 70;
    s.prize = { x: Math.max(lo, Math.min(hi, x)), y: L.groundY, t: 0 };
  };
  G.resetBoss = function (L, s) { // al caer: el enemigo conserva el daño y el poder ganado vuelve a esperar junto al punto de control
    const b = s.boss; s.shots = []; if (!b || b.hp <= 0) return;
    Object.assign(b, G.createBoss(L), { hp: b.hp, step: 0 });
    if (s.earned) G.givePrize(L, s, L.boss.x0 - 2 * T);
  };

  function hit(L, s, kind, emit) {
    const b = s.boss; if (b.safe > 0 || b.hp <= 0) return false;
    b.hp = Math.max(0, b.hp - B.damage[kind]); b.safe = B.safe[kind]; emit('bosshit', b.x, b.y - body(b).h * .6, { kind });
    if (!b.hp) { b.mode = 'down'; b.t = 0; b.ammo = []; s.shots = []; s.beaten = true; emit('bossdown', b.x, b.y - 140); }
    return true;
  }

  // ctx: { emit, hurt(), power() }
  G.stepBoss = function (L, s, input, dt, tune, { emit, hurt, power }) {
    const b = s.boss, p = s.player, w = L.boss, cx = p.x + p.w / 2, feet = p.y + p.h;
    // Objeto del poder
    if (s.prize) { const o = s.prize; o.t += dt; if (o.t > .45 && !s.dying && Math.abs(o.x - cx) < 34 + p.w / 2 && feet > o.y - 74) { s.prize = null; power(); emit('power', cx, feet - 50); } }
    // Versos: uno por pulsación del botón de correr
    const press = input.run && !p.held; p.held = !!input.run; p.cast = Math.max(0, p.cast - dt);
    if (press && p.power && !s.won && s.shots.length < B.shot.max) {
      p.cast = .26; s.shots.push({ x: cx + p.facing * 46, y: feet - (p.crouch ? 34 : 74), px: cx + p.facing * 46, dir: p.facing, far: 0, n: s.cast = (s.cast || 0) + 1 }); emit('shoot', cx + p.facing * 50, feet - 74);
    }
    s.shots = s.shots.filter(o => {
      const d = B.shot.speed * T * dt; o.px = o.x; o.x += o.dir * d; o.far += d;
      const e = s.enemies.findIndex(e => e.alive && Math.abs(e.x + e.w / 2 - o.x) < 24 + B.shot.r && o.y > e.y - 20 && o.y < e.y + e.h + 20);
      if (e >= 0) { const q = s.enemies[e]; q.alive = false; G.countStomp(s, e); emit('stomp', q.x + q.w / 2, q.y + q.h / 2, { index: e, dir: q.dir }); return false; }
      const wall = L.isSolid(Math.floor(o.x / T), Math.floor(o.y / T)), W = b && G.bossWalls(L, s), shut = W && (o.x > W.x1 || (b.mode !== 'sleep' && o.x < W.x0));
      if (b && b.hp > 0 && b.mode !== 'sleep' && Math.abs(o.x - b.x) < body(b).w + B.shot.r - 12 && o.y > b.y - body(b).h) { if (!hit(L, s, 'shot', emit)) emit('fizzle', o.x, o.y); return false; }
      if (wall || shut || o.far > B.shot.range * T) { emit('fizzle', o.x, o.y); return false; }
      return true;
    });
    if (!b) return;
    b.px = b.x; b.t += dt; b.safe -= dt;
    if (b.hp <= 0) { b.gone = Math.min(1, b.gone + dt / 1.5); return; }
    if (b.mode === 'sleep') { if (cx > w.x0 + B.enter * T && cx < w.x1 && p.grounded) { b.mode = 'wake'; b.t = 0; b.x = b.px = Math.min(b.x, cx + B.far * T); /* surge a la vista también en un móvil en vertical */ emit('bosswake', b.x, b.y - 100); } return; }
    if (s.won) return;
    b.shown = Math.min(1, b.shown + dt / B.wake);

    const go = mode => { b.mode = mode; b.t = 0; b.did = 0; };
    const lo = w.x0 + 190, hi = w.x1 - 190;
    if (b.mode === 'wake' && b.t > B.wake) go('idle');
    else if (b.mode === 'idle') {
      if (Math.abs(cx - b.x) > 60) b.dir = Math.sign(cx - b.x);
      const far = Math.abs(cx - b.x) - B.near * T; if (far > 0) b.x = Math.max(lo, Math.min(hi, b.x + Math.sign(cx - b.x) * Math.min(far, B.walk * T * dt)));
      if (b.t > B.idle && (far <= T || b.t > 3.5)) { const list = b.hp * 2 > b.max ? w.calm : p.power ? w.rage : w.rage.flatMap(a => a === 'rest' ? [] : [a, 'rest']), // sin el poder solo se le puede saltar encima: descansa tras cada ataque, para que siempre haya ocasión
           next = list[b.step++ % list.length]; go(next); if (next !== 'rest') emit('warn', b.x, b.y - 150, { attack: next }); else emit('tired', b.x, b.y - 100); }
    } else if (b.mode === 'rest') { if (b.t > B.rest) go('idle'); }
    else if (b.mode !== 'wake') { // ataques
      const q = b.t - B.warn[b.mode];
      if (b.mode === 'spit' && q >= 0) while (b.did < 3 && q >= b.did * .22) { // tres gotas: donde está el jugador y a los lados; entre ellas se cabe
        const k = [0, -1, 1][b.did++], x0 = b.x + b.dir * 72, y0 = b.y - 138; if (k === 0) b.aim = cx;
        b.ammo.push({ kind: 'glob', t: 0, x0, y0, x: x0, y: y0, tx: b.aim + k * B.glob.gap * T, px: x0, py: y0 }); emit('spit', x0, y0);
      }
      if (b.mode === 'slam' && q >= 0 && !b.did) { b.did = 1; b.ammo.push({ kind: 'wave', t: 0, x: b.x + b.dir * 210, px: b.x + b.dir * 210, y: b.y, dir: b.dir }); emit('slam', b.x + b.dir * 200, b.y); }
      if (b.mode === 'hands' && q >= 0) while (b.did < 3 && q >= b.did * .35) { const k = [0, -1, 1][b.did++]; if (k === 0) b.aim = cx; b.ammo.push({ kind: 'hand', t: 0, x: b.aim + k * B.hand.gap * T, y: b.y }); }
      if (b.mode === 'charge' && q >= 0) { if (!b.did) { b.did = 1; emit('charge', b.x, b.y); } b.x += b.dir * B.charge.speed * T * dt; const m = B.charge.room * T, x0 = w.x0 + m, x1 = w.x1 - m; if (b.dir < 0 ? b.x < x0 : b.x > x1) { b.x = Math.max(Math.min(b.px, x0), Math.min(Math.max(b.px, x1), b.x)); go('idle'); } }
      if (b.mode !== 'idle' && q > B.act[b.mode]) go('idle');
    }

    // Lo que ha lanzado
    b.ammo = b.ammo.filter(o => {
      o.t += dt; const near = r => Math.abs(o.x - cx) < r + p.w / 2 - 5;
      if (o.kind === 'glob') {
        if (o.land) return o.t < .7; // el charco es solo un dibujo
        const k = o.t / B.glob.fly; o.px = o.x; o.py = o.y; o.x = o.x0 + (o.tx - o.x0) * k; o.y = o.y0 + (b.y - o.y0) * k - B.glob.up * T * 4 * k * (1 - k);
        if (near(B.glob.r) && o.y > p.y - 6 && o.y - B.glob.r < feet) hurt();
        if (k >= 1) { o.land = true; o.t = 0; o.y = b.y; emit('splat', o.x, b.y); }
        return o.x > w.x0 && o.x < w.x1;
      }
      if (o.kind === 'wave') {
        o.px = o.x; o.x += o.dir * Math.min(B.wave.top, B.wave.speed + B.wave.gain * o.t) * T * dt; if (near(B.wave.w) && feet > b.y - B.wave.h) hurt();
        return o.x > w.x0 + 40 && o.x < w.x1 - 40;
      }
      const q = o.t - B.hand.warn; if (q >= 0 && q - dt < 0) emit('hand', o.x, b.y);
      if (o.x < w.x0 + 40 || o.x > w.x1 - 40) return false;
      if (q > .08 && q < B.hand.up - .12 && near(B.hand.w) && feet > b.y - B.hand.h) hurt();
      return q < B.hand.up;
    });

    // Cuerpo: por arriba, golpe; de lado, daño (salvo en el descanso)
    if (b.mode === 'wake' || s.dying) return;
    const d = body(b), dx = (cx - b.x) / (d.w + p.w / 2); if (Math.abs(dx) >= 1 || feet < b.y - d.h * (1 - .3 * dx * dx)) return;
    if (p.vy > 0 && p.py + p.h < b.y - d.h * .45) {
      p.vy = -(input.jump ? tune.stomp : tune.stomp * .8) * T; p.vx = (dx < 0 ? -1 : 1) * tune.walkSpeed * T; p.leap = 0; p.jumping = p.grounded = false; p.safe = Math.max(p.safe, 1.1);
      if (hit(L, s, 'stomp', emit) && b.mode === 'rest') go('idle');
    } else if (b.mode === 'rest' || b.mode === 'idle' && b.t < .3) { // agotado no hace daño: solo cierra el paso, y se puede saltar desde pegado
      const out = dx < 0 ? -1 : 1; if ((p.x - p.px) * out < 0) p.x = p.px; if (p.vx * out < 0) p.vx = 0;
      if (Math.abs(dx) < .94) p.x = Math.max(w.x0 + 26, Math.min(w.x1 - 26 - p.w, p.x + out * 4)); // sin sacarlo nunca de la zona
    } else hurt();
  };
})(globalThis.G ??= {});
