// Dibuja la pelea final: enemigo, ataques, versos, objeto del poder y barra de vida. Lee el estado y no lo cambia.
// El aspecto lo pone el enemigo registrado en src/bosses (G.registerBoss).
(function (G) {
  const T = G.TILE, D = G.draw, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  G.createBossView = function (L, calm) {
    if (!L.boss) return null; const E = G.bosses[L.boss.id], B = G.BOSS; if (!E) throw new Error(`No existe el enemigo final "${L.boss.id}"`);
    let v = [...E.poses.idle], turn = 1, hurt = 0, cover = null, shown = 0, letters = [], gate = 0, glow = 0, narrow = false; // narrow: pantalla estrecha, para que el enemigo pueda recogerse
    const pose = b => b.mode === 'spit' ? (b.t < B.warn.spit ? 'inhale' : b.t < B.warn.spit + .75 ? 'spit' : 'idle') : b.mode === 'slam' ? (b.t < B.warn.slam ? 'raise' : 'slam') : b.mode === 'hands' ? 'hands' : b.mode === 'charge' ? (b.t < B.warn.charge ? 'stalk' : 'charge') : b.mode === 'down' && E.poses.down ? 'down' : b.mode === 'rest' ? 'rest' : 'idle';
    return {
      reset() { cover = null; letters = []; shown = 0; gate = 0; },
      // Durante la pelea la cámara encuadra a los dos, sin perder nunca al jugador.
      focus(s, x, view) { narrow = view.w < 11 * T; const b = s.boss; if (!b || b.hp <= 0 || b.mode === 'sleep') return null; const m = Math.max(0, view.w / 2 - 110); return clamp((x + b.x) / 2, x - m, x + m); },
      onEvent(e, s) {
        if (e.type === 'bosshit') hurt = 1;
        if (e.type === 'bossdown') for (let i = 0; i < 44; i++) letters.push({ t: -i * .022, x: e.x + (Math.random() - .5) * 200, y: L.groundY - 30 - Math.random() * 260, r: Math.random() * 6, up: 120 + Math.random() * 240, size: 24 + Math.random() * 20, i });
        if (e.type === 'power') glow = 1;
      },
      // Detrás del protagonista
      back(c, s, a, t, dt, px, py) {
        const b = s.boss; if (!b) return; hurt = Math.max(0, hurt - dt * 2.2); glow = Math.max(0, glow - dt * 1.1);
        const at = (x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); }, alive = b.hp > 0, on = b.mode !== 'sleep';
        gate += ((alive && on ? 1 : 0) - gate) * Math.min(1, dt * 5);
        const left = L.boss.x0, right = L.boss.x1, H = 1400, fall = alive ? 1 : 1 - ease(b.gone);
        if (gate > .01) E.gate(c, left, L.groundY, H * gate, t); if (fall > .01) E.gate(c, right, L.groundY, H * fall, t + 1);
        if (on && (b.gone < 1 || E.stays)) { // stays: el vencido se queda en su sitio, y se dibuja solo con down
          const goal = E.poses[pose(b)], k = Math.min(1, dt * (b.mode === 'rest' ? 7 : b.mode === 'down' && E.stays ? 3.4 : 14)); v = v.map((q, i) => q + (goal[i] - q) * k); turn += (-b.dir - turn) * Math.min(1, dt * 9);
          const x = lerp(b.px, b.x, a), flash = b.safe > 0 && alive && !calm && Math.sin(t * 34) > .2;
          at(x, b.y, () => { c.globalAlpha = flash ? .62 : 1; c.scale(Math.abs(turn) < .2 ? .2 * -b.dir : turn, 1); E.draw(c, { narrow, t: calm ? 0 : t, v, hurt: alive ? hurt : 1, look: clamp((py - 60 - (b.y - 200)) / 260, -1, 1), melt: alive ? 0 : ease(b.gone), down: alive ? 0 : b.t, vx: (b.x - b.px) * 120, rise: b.mode === 'wake' ? ease(b.t / B.wake) : 1, dir: b.dir }); });
        }
        for (const o of b.ammo) if (o.kind === 'hand') { const q = o.t - B.hand.warn; // la mancha crece mientras avisa
          E.stain(c, o.x, o.y, q < 0 ? .25 + .55 * ease(o.t / B.hand.warn) + (calm ? 0 : Math.sin(t * 26) * .03) : .8 * (1 - ease((q - B.hand.up + .2) / .2)));
          if (q < 0 && E.omen) at(o.x, o.y, () => E.omen(c, o.t / B.hand.warn, calm ? 0 : t)); // opcional: lo que se ve durante el aviso
          if (q > 0) at(o.x, o.y, () => E.hand(c, Math.min(ease(q / .12), ease((B.hand.up - q) / .2)), t, q));
        } else if (o.kind === 'glob' && o.land) { c.save(); c.globalAlpha = 1 - ease(o.t / .7); E.stain(c, o.x, o.y, .3 + .3 * ease(o.t / .15)); c.restore(); }
        else if (o.kind === 'glob') D.ellipse(c, o.tx, o.y0 + 138, 14 + 20 * o.t / B.glob.fly, 3 + 4 * o.t / B.glob.fly, `rgba(21,17,14,${.25 + .4 * o.t / B.glob.fly})`); // sombra que avisa de dónde cae
        if (s.prize) { const o = s.prize, k = ease(o.t / .4); at(o.x, o.y - 6 - Math.abs(Math.sin(t * 2.4)) * 7 - (1 - k) * 60, () => { c.scale(1.15 * k + .01, 1.15 * k + .01); E.prize(c, calm ? 0 : t); }); }
        if (glow > 0) { c.save(); c.globalAlpha = glow; D.glow(c, px, py - 60, 190, '255,226,130', .95); for (let i = 0; i < 14; i++) { const q = i * D.TAU / 14, r = 80 + (1 - glow) * 110; D.line(c, [[px + Math.cos(q) * r, py - 60 + Math.sin(q) * r], [px + Math.cos(q) * (r + 34 * glow), py - 60 + Math.sin(q) * (r + 34 * glow)]], i % 2 ? '#ffcb45' : '#fff0b0', 7 * glow); } c.restore(); }
      },
      // Delante del protagonista
      front(c, s, a, t, dt) {
        const b = s.boss;
        for (const o of s.shots) { c.save(); c.translate(lerp(o.px, o.x, a), o.y); E.shot(c, o.n, t, o.dir); c.restore(); }
        if (!b) return;
        for (const o of b.ammo) if (o.kind === 'glob' && !o.land) E.glob(c, lerp(o.px, o.x, a), lerp(o.py, o.y, a), B.glob.r, Math.atan2(o.py - o.y, o.px - o.x), t);
          else if (o.kind === 'wave') { c.save(); c.translate(lerp(o.px, o.x, a), o.y); c.scale(-o.dir, 1); const k = Math.min(1, o.t / .15); E.wave(c, 0, 0, .9 * k); c.restore(); }
        letters = letters.filter(o => { // las letras vuelven al libro
          o.t += dt; if (o.t < 0) return true; const k = ease(o.t / 1.5), x = lerp(o.x, L.goal.x, k), y = lerp(o.y, L.goal.y - 96, k) - Math.sin(k * Math.PI) * o.up; if (k >= 1) return false;
          c.save(); c.translate(x, y); c.rotate(o.r + k * 5); c.scale(1 - k * .5, 1 - k * .5); E.letter(c, o.i, o.size); c.restore(); return true;
        });
      },
      // En pantalla: barra de vida.
      bar(c, s, view, t, dt) {
        const b = s.boss; if (!b) return; cover ??= Array.from({ length: b.max }, (_, i) => i < b.max - b.hp ? 0 : 1);
        cover = cover.map((q, i) => i < b.max - b.hp ? Math.max(0, q - dt * 2.4) : 1);
        shown += ((b.mode !== 'sleep' && b.gone < 1 ? 1 : 0) - shown) * Math.min(1, dt * 5); if (shown < .01) return;
        const u = view.px, left = 325 * u, room = view.w - left - 185 * u, wide = room > 420, k = Math.min(wide ? 1 : 1.15, (wide ? room : view.w - 60) / 590); // u: unidades por píxel de página; entre los dos lados del marcador o, si no cabe, debajo
        c.save(); c.translate(wide ? Math.max(view.w / 2, left + 295 * k) : view.w / 2, (wide ? 50 : 64 * u + 40 * k) - (1 - shown) * 260); c.scale(k, k); E.bar(c, cover, t); c.restore();
      }
    };
  };
})(globalThis.G ??= {});
