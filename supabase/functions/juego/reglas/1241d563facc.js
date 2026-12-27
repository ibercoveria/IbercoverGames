// Generado por herramientas/publicar.js. No editar.
export default (function (globalThis) {
// Mundo con el que arranca el juego. Cada mundo indica su nivel, preguntas, escenario y protagonista.
// boss: false quita el enemigo final, el superpoder y su tramo de nivel en todos los mundos; lo demás queda igual.
// route: orden de los mundos en el menú y en el que se van abriendo en la versión con ranking global.
// answerTime: segundos para responder, contados desde que se ven las respuestas.
(function (G) {
  G.config = { worldId: 'prueba', answerTime: 7, boss: true, route: ['prueba', 'goya', 'camoes'] };
})(globalThis.G ??= {});
// Seno y coseno propios, solo con sumas y productos: dan exactamente lo mismo en todos los navegadores y en el servidor.
// Math.sin y Math.cos pueden variar en el último decimal, y el servidor repite cada partida para validar su marca.
// Mismo método que fdlibm; precisos para los ángulos del juego (menos de un millón).
(function (G) {
  const HI = 1.57079632673412561417, LO = 6.07710050650619224932e-11; // pi/2 en dos partes
  const S = [-1.66666666666666324348e-1, 8.33333333332248946124e-3, -1.98412698298579493134e-4, 2.75573137070700676789e-6, -2.50507602534068634195e-8, 1.58969099521155010221e-10];
  const C = [4.16666666666666019037e-2, -1.38888888888741095749e-3, 2.48015872894767294178e-5, -2.75573143513906633035e-7, 2.08757232129817482790e-9, -1.13596475577881948265e-11];
  const poly = (k, z) => k[0] + z * (k[1] + z * (k[2] + z * (k[3] + z * (k[4] + z * k[5]))));
  const sin = x => { const z = x * x; return x + z * x * poly(S, z); }, cos = x => { const z = x * x; return 1 - z / 2 + z * z * poly(C, z); };
  const at = (x, turn) => { const n = Math.round(x / 1.5707963267948966), r = x - n * HI - n * LO, q = (n + turn) & 3; return q === 0 ? sin(r) : q === 1 ? cos(r) : q === 2 ? -sin(r) : -cos(r); };
  G.sin = x => at(x, 0); G.cos = x => at(x, 1);
})(globalThis.G ??= {});
// Manejo del juego. Distancias en casillas (1 casilla = 64 unidades), tiempos en segundos.
// Velocidades, alturas y gravedad equivalen a las del Super Mario Bros. original. La aceleración y la frenada son
// más rápidas: Carlos probó las originales (22-12-2026) y se jugaba peor. Es igual en todos los mundos.
(function (G) {
  G.TILE = 64;
  G.TUNING = {
    walkSpeed: 5.6,
    runSpeed: 9.4,
    accel: 17.5,              // casillas/s²: 0,32 s de parado a velocidad de andar
    brake: 21.5,              // al soltar la dirección, en el suelo; en el aire no se frena
    skid: 35,                 // al cambiar de sentido
    // El salto depende de la velocidad que llevas. up: gravedad mientras subes con el botón pulsado; down: al soltarlo o caer.
    jumps: [
      { from: 0, speed: 15.1, up: 28.5, down: 96.8 },     // 4 casillas
      { from: 5.88, speed: 16.9, up: 28.5, down: 96.8 }   // con carrera, 5 casillas
    ],
    maxFall: 15,
    stomp: 15.1, stompLow: 9.5, // rebote al pisar un enemigo, manteniendo el salto o sin mantenerlo
    springHeight: 7.5,
    enemySpeed: 1.6,
    itemSpeed: 3.75,          // lo que corre el símbolo que sale de las cajas
    hurtSafe: 2.0,            // segundos a salvo tras encoger
    coyote: 0.07,             // ayudas invisibles: perdonan pulsaciones algo tarde o algo pronto
    buffer: 0.10,
    cornerNudge: 0.25
  };
})(globalThis.G ??= {});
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
// Trampas opcionales de los niveles: viento a rachas, plataformas intermitentes, plataformas colgadas que se balancean y cañones.
// Solo reglas. Todo sale del reloj de la partida, sin azar, así que en cada intento ocurre lo mismo. El dibujo está en cada tema (entities).
//   wind en una sección      { dir, period, blow, phase, force }: ráfaga de blow segundos en cada ciclo; dir -1 sopla hacia la izquierda; force, cuánto empuja (1 si no se pone; 0, solo se ve)
//   blink en un móvil        { period, on, phase }: se pisa durante on segundos de cada ciclo
//   swing en un móvil        { len, deg }: cuelga de un punto len casillas más arriba y se balancea deg grados a cada lado, en period segundos
//   cannons en una sección   [{ x, dir, period, phase, range }]: bala a ras de suelo que se salta o se pisa
//   V en las filas del nivel enemigo volador, que va y viene en onda
//   N en las filas del nivel nido: un huevo inofensivo que eclosiona al acercarse y se convierte en un enemigo de tierra
//   stomps en una sección    [{ x, period, phase }]: pisotón que cae del cielo sobre su columna; antes avisa la sombra
//   geysers en una sección   [{ x, period, on, phase, up }]: chorro que sube a quien se pone encima hasta up casillas, durante on segundos
(function (G) {
  const T = G.TILE;
  // Tiempos en segundos, distancias en casillas.
  const R = G.TRAPS = {
    wind: { warn: .7, rise: .3, air: 3.2, ground: 2.2 }, // aviso, lo que tarda en coger fuerza y lo que arrastra por segundo. Agachado no arrastra
    blink: { warn: .8, fade: .25 },                     // parpadeo antes de irse y lo que tarda en aparecer
    ball: { warn: .7, speed: 4.8, r: 22, up: 48, range: 9 },
    fly: { amp: .75, period: 2.4, reach: 3 },
    nest: { near: 6, high: 4, time: .7 },               // a qué distancia despierta el huevo y lo que tarda en romperse
    stomp: { warn: 1.1, fall: .22, stay: .6, lift: .5, w: 62 }, // sombra, caída, apoyado y vuelta arriba. Solo hace daño al caer; w: media anchura
    geyser: { warn: .8, w: 44, up: 6, speed: 8.6 }      // burbujeo antes de salir, media anchura, altura y velocidad a la que sube
  };
  const cycle = (d, clock) => (((clock / d.period + (d.phase || 0)) % 1) + 1) % 1 * d.period;

  // { phase: 'calm' | 'warn' | 'blow', k: fuerza o avance del aviso, de 0 a 1 }
  G.windAt = function (d, clock) {
    const q = cycle(d, clock) - (d.period - d.blow - R.wind.warn);
    if (q < 0) return { phase: 'calm', k: 0 };
    if (q < R.wind.warn) return { phase: 'warn', k: q / R.wind.warn };
    const b = q - R.wind.warn; return { phase: 'blow', k: Math.min(1, b / R.wind.rise, (d.blow - b) / R.wind.rise) };
  };
  // Lo que arrastra el viento al jugador, en unidades por segundo.
  G.windPush = function (L, s) {
    const p = s.player, x = p.x + p.w / 2, d = L.winds.find(w => x >= w.x0 && x < w.x1); if (!d || p.crouch || s.won) return 0;
    const w = G.windAt(d, s.clock); return w.phase === 'blow' ? d.dir * w.k * (d.force ?? 1) * (p.grounded ? R.wind.ground : R.wind.air) * T : 0;
  };

  // on: se puede pisar. k: cuánto se ve, de 0 a 1.
  G.blinkAt = function (d, clock) {
    if (!d.blink) return { on: true, k: 1 };
    const q = cycle(d.blink, clock), left = d.blink.on - q; if (left <= 0) return { on: false, k: 0 };
    return { on: true, warn: left < R.blink.warn, k: left < R.blink.warn ? .62 + .38 * G.cos((R.blink.warn - left) * 26) : Math.min(1, .3 + q / R.blink.fade) };
  };

  // Desplazamiento de una plataforma colgada respecto a su reposo, y ángulo.
  G.swingAt = function (d, clock) {
    const a = d.swing.deg * Math.PI / 180 * G.sin(2 * Math.PI * (clock / d.period + d.phase)), l = d.swing.len * T;
    return { a, x: G.sin(a) * l, y: (G.cos(a) - 1) * l };
  };

  // Bala: null si no hay ninguna. n: número de disparo.
  G.ballAt = function (d, clock) {
    const q = cycle(d, clock), n = Math.floor(clock / d.period + (d.phase || 0));
    if (q < R.ball.warn) return { phase: 'warn', k: q / R.ball.warn, n, x: d.x + d.dir * 78, y: d.y - R.ball.up };
    const x = d.x + d.dir * (78 + (q - R.ball.warn) * R.ball.speed * T); return (d.x1 - x) * d.dir > 0 ? { phase: 'fly', k: 1, n, x, y: d.y - R.ball.up } : null;
  };

  // Pisotón: { phase: 'warn' | 'fall' | 'stay' | 'lift', k: de 0 a 1 }, o null mientras no hay nada.
  G.stompAt = function (d, clock) {
    let q = cycle(d, clock); for (const phase of ['warn', 'fall', 'stay', 'lift']) { if (q < R.stomp[phase]) return { phase, k: q / R.stomp[phase] }; q -= R.stomp[phase]; }
    return null;
  };
  // Géiser: { phase: 'calm' | 'warn' | 'on', k: avance de la fase, de 0 a 1 }
  G.geyserAt = function (d, clock) {
    const q = cycle(d, clock) - (d.period - d.on - R.geyser.warn);
    return q < 0 ? { phase: 'calm', k: 0 } : q < R.geyser.warn ? { phase: 'warn', k: q / R.geyser.warn } : { phase: 'on', k: (q - R.geyser.warn) / d.on };
  };
  // Lo que sube el chorro: se llama tras la gravedad. Se puede salir hacia los lados en cualquier momento.
  G.geyserLift = function (L, s, dt, emit) {
    const p = s.player, cx = p.x + p.w / 2, feet = p.y + p.h;
    L.geysers.forEach((d, i) => {
      const o = G.geyserAt(d, s.clock); if (o.phase !== 'on') return;
      if (G.geyserAt(d, s.clock - dt).phase === 'warn') emit('geyser', d.x, d.y, { index: i });
      if (s.won || Math.abs(cx - d.x) > R.geyser.w || feet > d.y + 2 || feet < d.y - (d.up || R.geyser.up) * T) return;
      p.vy = Math.max(-R.geyser.speed * T, Math.min(p.vy, 4 * T) - 170 * T * dt); p.jumping = p.grounded = false; p.leap = 0; p.coyote = 0;
    });
  };
  // Pisotones: dañan a quien esté en su columna mientras caen.
  G.stepStomps = function (L, s, dt, { emit, hurt }) {
    const p = s.player; L.stomps.forEach((d, i) => {
      const o = G.stompAt(d, s.clock); if (!o) return;
      if (o.phase === 'stay' && G.stompAt(d, s.clock - dt)?.phase === 'fall') emit('thud', d.x, d.y, { index: i });
      if (s.won || !(o.phase === 'fall' && o.k > .5 || o.phase === 'stay' && o.k < .1)) return;
      if (Math.abs(p.x + p.w / 2 - d.x) < R.stomp.w + p.w / 2 - 8 && p.y < d.y) hurt();
    });
  };
  // Nido: devuelve true mientras siga siendo un huevo.
  G.stepNest = function (e, p, dt, i, emit) {
    if (!e.egg) return false; const x = e.x + e.w / 2, d = p.x + p.w / 2 - x;
    if (!e.t && Math.abs(d) < R.nest.near * T && Math.abs(p.y + p.h - e.y - e.h) < R.nest.high * T) emit('nest', x, e.y + 20, { index: i }); else if (!e.t) return true;
    if ((e.t += dt) >= R.nest.time) { e.egg = false; e.dir = d < 0 ? -1 : 1; emit('hatch', x, e.y + 20, { index: i }); }
    return true;
  };

  // Datos del nivel: se llama al construirlo, con el terreno ya leído.
  G.buildTraps = function (L, winds, cannons, stomps = [], geysers = []) {
    const floor = d => { const c = Math.floor(d.x / T); let r = L.rows - 1; while (r > 0 && L.solid[r - 1][c]) r--; return { ...d, y: r * T }; };
    L.stomps = stomps.map(floor); L.geysers = geysers.map(floor);
    L.winds = winds; L.cannons = cannons.map(d => {
      const c = Math.floor(d.x / T); let r = L.rows - 1; while (r > 0 && L.solid[r - 1][c]) r--; // apoyado en el suelo de su columna
      let far = 1; const row = r - 1; while (far < (d.range || R.ball.range) && L.solid[row][c + d.dir * far] === false) far++;
      return { ...d, y: r * T, x1: d.x + d.dir * (far - .5) * T };
    });
  };

  // Balas: quien las pisa rebota y las tumba; si no, hacen daño. ctx: { emit, hurt(), bounce(), treads(y) }
  G.stepBalls = function (L, s, dt, { emit, hurt, bounce, treads }) {
    const p = s.player, r = R.ball.r;
    L.cannons.forEach((d, i) => {
      const o = G.ballAt(d, s.clock), was = G.ballAt(d, s.clock - dt);
      if (o?.phase === 'fly' && was?.phase === 'warn') emit('cannon', d.x + d.dir * 78, d.y - R.ball.up, { index: i });
      if (was?.phase === 'fly' && o?.phase !== 'fly' && s.balls[i] !== was.n) emit('ballend', was.x, was.y, { index: i });
      if (o?.phase !== 'fly' || s.balls[i] === o.n || s.won) return;
      if (Math.abs(o.x - (p.x + p.w / 2)) > r + p.w / 2 - 6 || p.y + p.h < o.y - r || p.y > o.y + r - 4) return;
      if (treads(o.y + 4)) { s.balls[i] = o.n; bounce(); emit('ballhit', o.x, o.y, { index: i }); } else hurt();
    });
  };
  // Enemigo volador: avanza y vuelve como los demás, subiendo y bajando.
  G.flyY = (e, t) => e.y + G.sin(2 * Math.PI * (t / R.fly.period + e.x / 700)) * R.fly.amp * T;
})(globalThis.G ??= {});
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
// Simulación pura: estado + entrada -> estado nuevo + eventos.
// No usa canvas, sonido ni temas, así que también corre en Node (ver tests/).
(function (G) {
  const T = G.TILE, EPS = 0.01;
  const approach = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);

  const SMALL = 58, BIG = 100, FRESH = 0, USED = 1, BROKEN = 2;
  // Terreno, más las cajas y ladrillos que sigan enteros.
  const solid = (L, s, c, r) => { const b = L.blockAt(c, r); return b < 0 ? L.isSolid(c, r) : s.blocks[b] !== BROKEN; };

  const freshEnemies = L => L.enemies.map(e => ({
    x: e.x - 24, y: e.y - 42, w: 48, h: 42, px: e.x - 24, py: e.y - 42, dir: -1, alive: true, ...(e.fly && { fly: true, t: 0 }), ...(e.nest && { egg: true, t: 0 })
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
      blocks: L.blocks.map(() => FRESH), items: [], carry: [], hold: 0, asking: -1, right: 0, asked: 0, streak: 0, bestStreak: 0, stomps: 0, downed: L.enemies.map(() => false),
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
  const RISE = .9, ITEM = 44; G.CARRY = 34; // altura sobre la cabeza a la que acompaña el símbolo
  G.coin = (a, b) => { let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 1, 0x85ebca6b); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h ^= h >>> 13; return h & 1 ? 1 : -1; }; // cara o cruz a partir de dos números enteros
  function sprout(L, s, i) {
    const b = L.blocks[i], make = dir => ({ block: i, t: 0, w: ITEM, h: ITEM, x: b.x - ITEM / 2, y: b.y - ITEM / 2, px: b.x - ITEM / 2, py: b.y - ITEM / 2, dir, vy: 0, grounded: false });
    // Sale al azar hacia un lado u otro, en todas las cajas por igual. Si va hacia un precipicio, cae y se pierde (Carlos, 2026-12-23).
    // El azar sale del instante exacto del golpe: nadie puede preverlo al jugar y, al repetir la partida en el servidor, da lo mismo.
    return make(G.coin(Math.round(s.clock * 120), i));
  }
  function moveItem(L, s, it, dt, tune) { // devuelve false cuando se ha perdido
    it.px = it.x; it.py = it.y; it.t += dt;
    if (it.t < RISE) { it.y = L.blocks[it.block].y - it.h / 2 - (T / 2 + it.h / 2) * it.t / RISE; return true; }
    const dx = it.dir * tune.itemSpeed * T * dt, front = it.dir > 0 ? it.x + it.w + dx : it.x + dx;
    const W = G.bossWalls(L, s); if (front < 0 || front > L.width || W && it.dir > 0 && front > (s.boss.mode === 'sleep' ? L.boss.x0 : W.x1) || W && it.dir < 0 && front < W.x0 || hitTile(L, s, it.x + dx, it.y, it.w, it.h)) it.dir *= -1; else it.x += dx;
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
    if (b.type === 'question' && s.blocks[i] === FRESH) { s.blocks[i] = USED; s.items.push(sprout(L, s, i)); emit('sprout', b.x, b.y, { index: i }); }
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
    // Se repite solo la pantalla que empieza en el último control: ahí vuelven los enemigos y se descuentan los que ya se habían eliminado.
    // Los eliminados antes de ese punto no vuelven, aunque se retroceda, y siguen contando (Carlos, 2026-12-24).
    const from = s.checkpoint < 0 ? -Infinity : L.checkpoints[s.checkpoint].x; s.enemies = freshEnemies(L); s.balls.fill(-1);
    L.enemies.forEach((o, i) => { if (!s.downed[i]) return; if (o.x < from) s.enemies[i].alive = false; else { s.downed[i] = false; s.stomps--; } });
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
    G.geyserLift(L, s, dt, emit);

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
      if (!e.alive || G.stepNest(e, p, dt, i, emit)) return;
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

    G.stepStomps(L, s, dt, { emit, hurt });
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
// Preguntas y mundos: solo datos. Un mundo une nivel, preguntas, escenario y protagonista.
(function (G) {
  G.quizzes = {}; G.worlds = {};
  G.registerQuiz = def => {
    const seen = new Set();
    for (const q of def.questions) {
      const where = `Preguntas "${def.id}", "${q.id}"`;
      if (!q.id || seen.has(q.id)) throw new Error(`${where}: falta el id o está repetido`);
      if (!(q.options?.length >= 2 && q.options.length <= 4)) throw new Error(`${where}: debe tener de 2 a 4 opciones`);
      if (!(q.answer in q.options)) throw new Error(`${where}: answer no apunta a ninguna opción`);
      seen.add(q.id);
    }
    G.quizzes[def.id] = def;
  };
  G.registerWorld = def => { G.worlds[def.id] = def; };

  const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length; --i > 0;) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Reparte preguntas sin repetir en la partida; primero las que el jugador no ha visto (seen: Set de ids).
  G.createDeck = function (quiz, seen = new Set(), rnd = Math.random) {
    const all = shuffle(quiz.questions, rnd); let deck = [...all.filter(q => !seen.has(q.id)), ...all.filter(q => seen.has(q.id))], i = 0;
    return { next() {
      const q = deck[i++ % deck.length];
      return { id: q.id, q: q.q, explain: q.explain || '', options: shuffle(q.options.map((text, k) => ({ text, ok: k === q.answer })), rnd) };
    } };
  };
})(globalThis.G ??= {});
// Grabación de una partida y su repetición. Con las mismas entradas, el motor da siempre el mismo resultado:
// el servidor repite la partida entera y calcula él los puntos, así que no se fía de los que diga el navegador.
(function (G) {
  const DT = 1 / 120, FINE = 64, MAX_STEPS = 15 * 60 * 120, MAX_DRIFT = 60;
  const RUN = 1, DOWN = 2, JUMP = 4, PRESS = 8, DRIFT = 16;
  G.MAX_RUN = MAX_STEPS * DT; // segundos de juego que admite el ranking

  // Tramos de pasos iguales: [botones, dirección, cuántos, ...]. Respuestas: [paso, id de la pregunta, texto elegido o null].
  G.createRecorder = function (worldId) {
    const runs = [], answers = []; let steps = 0;
    return {
      // Se llama justo antes de G.step y deja la dirección como la verá el servidor (el mando da valores intermedios).
      step(input) {
        const x = Math.round((input.x || 0) * FINE), b = (input.run ? RUN : 0) | (input.down ? DOWN : 0) | (input.jump ? JUMP : 0) | (input.jumpPressed ? PRESS : 0) | (input.drift ? DRIFT : 0), n = runs.length;
        input.x = x / FINE; steps++;
        if (n && runs[n - 3] === b && runs[n - 2] === x) runs[n - 1]++; else runs.push(b, x, 1);
      },
      answer(id, text) { answers.push([steps, id, text ?? null]); },
      data: () => ({ world: worldId, runs: [...runs], answers: answers.map(a => [...a]) })
    };
  };

  const fail = why => ({ ok: false, why });
  // Devuelve { ok: true, entry } con la marca calculada, o { ok: false, why }.
  G.replay = function (data) {
    const world = Object.hasOwn(G.worlds, String(data?.world)) ? G.worlds[data.world] : null; if (!world) return fail('mundo');
    const { runs, answers } = data; if (!Array.isArray(runs) || !Array.isArray(answers) || !runs.length || runs.length % 3 || answers.length > 400) return fail('formato');
    let total = 0;
    for (let i = 0; i < runs.length; i += 3) {
      const [b, x, n] = [runs[i], runs[i + 1], runs[i + 2]];
      if (!Number.isInteger(b) || b < 0 || b > 31 || !Number.isInteger(x) || Math.abs(x) > FINE || !Number.isInteger(n) || n < 1) return fail('formato');
      if ((total += n) > MAX_STEPS) return fail('larga');
    }
    const L = G.buildLevel(G.levels[world.levelId]), s = G.createState(L), bank = new Map(G.quizzes[world.quizId].questions.map(q => [q.id, q])), used = new Set();
    let at = 0, next = 0, drift = 0;
    const reply = () => {
      while (next < answers.length && Array.isArray(answers[next]) && answers[next][0] === at) {
        const [, id, text] = answers[next++], q = bank.get(id); if (!q || s.asking < 0) return false;
        if (used.size === bank.size) used.clear(); if (used.has(id)) return false; used.add(id); // el mazo no repite hasta agotarse
        G.answer(L, s, text === q.options[q.answer]); drift = 0;
      }
      return true;
    };
    for (let i = 0; i < runs.length; i += 3) for (let k = 0, b = runs[i], x = runs[i + 1] / FINE; k < runs[i + 2]; k++) {
      if (!reply()) return fail('respuestas');
      const slow = !!(b & DRIFT); if (slow && (s.asking < 0 || ++drift > MAX_DRIFT)) return fail('ritmo');
      G.step(L, s, { x, run: !!(b & RUN), down: !!(b & DOWN), jump: !!(b & JUMP), jumpPressed: !!(b & PRESS), ...(slow && { drift: true }) }, DT, G.TUNING);
      s.events.length = 0; at++;
    }
    if (!reply() || next < answers.length) return fail('respuestas');
    return s.won ? { ok: true, entry: G.entry(L, s) } : fail('meta');
  };
  // La marca que se guarda, igual en el navegador y en el servidor.
  G.entry = (L, s) => ({ score: G.score(L, s).total, full: G.complete(L, s), time: Math.round(s.time * 10) / 10, right: s.right, asked: s.asked, deaths: s.deaths });
})(globalThis.G ??= {});
// Leyenda:  # suelo   = plataforma que se atraviesa desde abajo   ? caja de pregunta   B ladrillo
//           o moneda   * gema grande   E enemigo   S muelle   ~ plataforma que se hunde al pisarla   C punto de control   P salida   G meta   . vacío
// Cada sección prueba una idea. Se pueden reordenar, borrar o duplicar.
// themeId cambia de escenario a partir de esa sección; si falta, sigue el anterior.
(function (G) {
  G.registerLevel({
    id: 'nivel-1', depth: 3, par: 60,
    sections: [
      { name: 'Correr y saltar', themeId: 'pradera', rows: [
        '..................ooo...',
        '......?.................',
        '...........ooo....###...',
        '........................',
        '.P.........####.........',
        '########################'] },
      { name: 'Huecos', rows: [
        '......oo.........oo.......',
        '.....o..o......oo..oo.....',
        '..........................',
        '..........................',
        '......................E...',
        '#####....#####......######'] },
      { name: 'Plataformas, ladrillos y enemigos', rows: [
        '...............*............',
        '............................',
        '............................',
        '.....?........====..B?B.....',
        '..........oo................',
        '.........====...............',
        '.C.....E................E...',
        '############################'] },
      { name: 'Plataformas móviles', rows: [
        '................o.............',
        '................o.............',
        '.........ooo..................',
        '....................oo........',
        '..............................',
        '....................##........',
        '..............................',
        '######..................######'],
        movers: [
          { x: 7, y: 7, toX: 11, w: 3, period: 4 },
          { x: 15, y: 7, toY: 4, w: 3, period: 3.6, phase: .5 }] },
      { name: 'Muelle', themeId: 'gruta', rows: [
        '........*.....................',
        '..............................',
        '...........oo.................',
        '..........####................',
        '..........####................',
        '..........####......B?B.......',
        '..........####................',
        '..........####................',
        '.C......S.####...........E....',
        '##############################'] },
      { name: 'Plataformas que se hunden', rows: [
        '......ooo.....ooo.......',
        '........................',
        '........................',
        '.C...~~~...~~~...~~~....',
        '........................',
        '####................####'] },
      { name: 'Carrera final', rows: [
        '.....o....o.....oo.....o..........',
        '....o.o..o.o...o..o...o.o....?....',
        '..................................',
        '..................................',
        '.C...................E............',
        '####...###...###....####...#######'] },
      { name: 'Meta', rows: [
        '..........oo............',
        '.......oo...............',
        '....oo...####...........',
        '......#######...........',
        '...##########......G....',
        '########################'] }
    ]
  });
})(globalThis.G ??= {});
// El viaje de Camões en once escenarios, en el orden del espectáculo. Leyenda en nivel-1.js, más:  ? caja de pregunta   B ladrillo
// Hay tres precipicios limpios (Rúa, fuego y poemas) que solo se cruzan corriendo: llano para coger carrera y punto de control antes.
// Cada escenario mide 35 casillas o más, para que el fondo cambie poco a poco, y termina en un hueco.
(function (G) {
  const GALE = { dir: -1, period: 5.6, blow: 2 }; // las tres zonas del mar soplan a la vez
  G.registerLevel({
    id: 'camoes', depth: 3, par: 118,
    sections: [
      { name: 'Panorámica: el muelle', themeId: 'camoes-lisboa', rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '..............?.................',
        '........................ooo.....',
        '........ooo.............###.....',
        '.P..................E...###.....',
        '################################'] },
      { name: 'Panorámica: el embarcadero', rows: [
        '............',
        '............',
        '............',
        '............',
        '............',
        '............',
        '...oo.......',
        '............',
        '............',
        '#########...'] },
      { name: 'Plaza: los soportales', themeId: 'camoes-plaza', rows: [
        '........................*..............',
        '.......................................',
        '.......................................',
        '.......................................',
        '.......................====............',
        '.........oo....................B?B.....',
        '................ooo....................',
        '................###....................',
        '.C...........E..###...........E..E.....',
        '####################...#############...'] },
      { name: 'Rúa do Comércio: el mercado', themeId: 'camoes-rua', rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '...............oo.......',
        '..............o..o......',
        '........................',
        '..C.....................',
        '#############......#####'] },
      { name: 'Rúa do Comércio: los tejados', rows: [
        '..............................',
        '................*.............',
        '..............................',
        '...............====...........',
        '..........oo..................',
        '.........####.......B?B.......',
        '.....oo..####.................',
        '....####.####...........oo....',
        '....####.####.......E..E......',
        '#############..############...'] },
      { name: 'El valle seco: las grietas', themeId: 'camoes-seco', rows: [
        '......................................',
        '......................................',
        '......................................',
        '......................................',
        '......................oo..............',
        '......oo..............................',
        '.....................====.............',
        '.............oo................oo.....',
        '.C.....E.........E....................',
        '###########......#######......#####...'],
        movers: [{ x: 12, y: 9, toX: 14, w: 3, period: 3.6 }, { x: 25, y: 9, toY: 7, w: 3, period: 3.6 }] },
      { name: 'El paraíso: el jardín', themeId: 'camoes-paraiso', rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '...........?............oo......',
        '........................====....',
        '.................oo.............',
        '..C......E......====....E.......',
        '###############......###########'] },
      { name: 'El paraíso: el arroyo', rows: [
        '..........',
        '..........',
        '..........',
        '..........',
        '..........',
        '..........',
        '...oo.....',
        '..........',
        '..##......',
        '#######...'] },
      { name: 'Ríos: las barcas', themeId: 'camoes-rio', rows: [
        '............................',
        '.....................*......',
        '............................',
        '............................',
        '.....................o......',
        '.......................B?B..',
        '......ooo......ooo..........',
        '............................',
        '............................',
        '##...................#######'],
        movers: [
          { x: 3, y: 9, toX: 8, w: 3, period: 4.4 },
          { x: 12, y: 9, toX: 17, w: 3, period: 4.4, phase: .5 }] },
      { name: 'Ríos: el último muelle', rows: [ // al pergamino solo se llega con el muelle, y con carrera: las monedas marcan el camino
        '....................',
        '.........*..........',
        '.......o............',
        '.....o..............',
        '....................',
        '....o...............',
        '....................',
        '....................',
        '...S......E.....E...',
        '#################...'] },
      { name: 'Fuego: la palabra', themeId: 'camoes-fuego', rows: [
        '...............................................',
        '...............................................',
        '...............................................',
        '...............................................',
        '....................oo.........................',
        '........?...................BBB................',
        '...................====........................',
        '...............o...............................',
        '.C..........E............C.....................',
        '##############..###....##################......'],
        drops: [{ x: 5, period: 3, phase: .1 }, { x: 11, period: 2.8, phase: .55 }, { x: 20, period: 3.2, phase: .3 }, { x: 27, period: 2.9, phase: .8 }, { x: 32, period: 3, phase: .45 }] },
      // Viento de la tormenta: donde se reaparece se ve pero no empuja, en la nao frena y entre las barcas apenas se nota.
      { name: 'Mar: la nao', themeId: 'camoes-mar', rows: [
        '........',
        '........',
        '........',
        '........',
        '........',
        '........',
        '........',
        '........',
        '..C.....',
        '########'],
        wind: { ...GALE, force: 0 } },
      { name: 'Mar: la cubierta', rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '....?.....................',
        '.......................oo.',
        '.............oo........##.',
        'E........E..####.....E.##.',
        '##################..######'],
        wind: { ...GALE, force: .6 } },
      { name: 'Mar: el naufragio', rows: [
        '................................',
        '................*...............',
        '................................',
        '................................',
        '.........oo....====.............',
        '........................oo......',
        '................................',
        '..................###...........',
        '...oo.............###...........',
        '###.....####......###.......####'],
        wind: { ...GALE, force: .2 },
        movers: [
          { x: 12, y: 9, toX: 15, w: 3, period: 4.4 },
          { x: 21, y: 9, toX: 25, w: 3, period: 4.6, phase: .25 }] },
      { name: 'Calma: bajo la luna', themeId: 'camoes-calma', rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '................................',
        '.........?..............ooo.....',
        '......................o.....o...',
        '..............oo................',
        '..C.....E.....##................',
        '##################..........####'],
        movers: [{ x: 19, y: 9, toX: 24, w: 3, period: 5.6 }] },
      { name: 'Calma: las rocas', rows: [
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '.....oo.......',
        '..............',
        '....##........',
        '####..#####...'] },
      { name: 'Letras: la lluvia', themeId: 'camoes-letras', rows: [
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '...........B?B................',
        '....................oo........',
        '.................oo.##...oo...',
        '..C......E.....E.##.##.E......',
        '##############################'] },
      { name: 'Letras: el tintero', rows: [
        '..........',
        '..........',
        '..........',
        '..........',
        '..........',
        '..........',
        '...oo.....',
        '..........',
        '..........',
        '#######...'] },
      { name: 'Poemas: los versos', themeId: 'camoes-poemas', rows: [ // las tres primeras plataformas se hunden al pisarlas; la última sube y baja
        '....................*.........',
        '..............................',
        '..............................',
        '..............oo..............',
        '..............................',
        '.............~~~~...~~~~......',
        '........oo....................',
        '.......~~~~...................',
        '.C...........................o',
        '####.......................###'],
        movers: [{ x: 23, y: 8, toY: 5, w: 3, period: 4.2 }] },
      { name: 'Poemas: el último salto', rows: [
        '....................',
        '....................',
        '....................',
        '....................',
        '....................',
        '...............ooo..',
        '..............o...o.',
        '....................',
        '.C..................',
        '##############......'] },
      // Con enemigo final (boss en src/config.js): pregunta del superpoder, pelea y libro.
      { name: 'Poemas: la última pregunta', only: 'boss', par: 24, rows: [
        '..................',
        '..................',
        '..................',
        '..................',
        '..................',
        '........?.........',
        '...oo.............',
        '..................',
        '..............C...',
        '##################'] },
      { name: 'Poemas: el duelo', only: 'boss', boss: { id: 'olvido' }, rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '...====..........====...',
        '........................',
        '........................',
        '########################'] },
      { name: 'La fiesta del Tajo', themeId: 'camoes-fiesta', only: 'boss', rows: [
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '.......G......',
        '##############'] },
      // Sin él, el final de siempre.
      { name: 'Poemas: el libro', only: 'plain', rows: [
        '................................',
        '................................',
        '................................',
        '................................',
        '...............oo...............',
        '.....?.......oo##...............',
        '...........oo####...............',
        '...........######...............',
        '.........########.........G.....',
        '################################'] }
    ]
  });
})(globalThis.G ??= {});
// El viaje de Goya en doce escenarios, en el orden del espectáculo. Leyenda en nivel-1.js, más:  ? caja de pregunta   B ladrillo   ~ se quiebra   V volador
// Tres precipicios limpios (calles, corte y Desastres) que solo se cruzan corriendo: llano para coger carrera y punto de control antes; en ellos nunca sopla el viento.
// Cada trampa se presenta primero sobre suelo firme. Las trampas (wind, blink, swing, cannons) están en src/core/traps.js.
(function (G) {
  G.registerLevel({
    id: 'goya', depth: 3, par: 140,
    sections: [
      { name: 'Zaragoza despierta: la fachada', themeId: 'goya-amanecer', rows: [
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '............?..........ooo....',
        '..........................##..',
        '........ooo.............####..',
        '.P..................E.######..',
        '################..############'] },
      { name: 'Zaragoza despierta: la plaza', rows: [
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '..............',
        '...oo.........',
        '..............',
        '.......E......',
        '###########...'] },
      { name: 'Fuendetodos: el trigal', themeId: 'goya-fuendetodos', rows: [
        '..........................',
        '........................*.',
        '..........................',
        '..........................',
        '......oo...............===',
        '.............B?B..........',
        '.....====............E....',
        '....................###...',
        '.C..........E...E.#####...',
        '##########################'],
        decor: [{ x: 3, kind: 'hito', text: ['Fuendetodos', '1746'] }, { x: 9, kind: 'cuna' }] },
      { name: 'Fuendetodos: el manteo del pelele', rows: [
        '....................',
        '.........*..........',
        '.......o............',
        '......o.............',
        '....................',
        '....................',
        '....................',
        '...........##.......',
        '.....S...E.##..E....',
        '#################...'] },
      { name: 'El taller del dorador: los andamios', themeId: 'goya-retablo', rows: [
        '......................',
        '......................',
        '......................',
        '......................',
        '.................oo...',
        '...........oo.........',
        '................====..',
        '..........====......##',
        '.C.....E..........E.##',
        '#########......#######'],
        decor: [{ x: 3.4, kind: 'hito', text: ['El taller', 'de su padre'] }] },
      { name: 'El taller del dorador: el retablo', rows: [
        '....................',
        '....*...............',
        '....................',
        '....................',
        '...............o....',
        '..............===...',
        '..........oo........',
        '..........===.......',
        '...........E...E....',
        '##......#########...'],
        movers: [{ x: 3, y: 8, toY: 5, w: 3, period: 4 }] },
      { name: 'El Ebro: sopla el cierzo', themeId: 'goya-ebro', rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '.......?..................',
        '..............ooo....oo...',
        '..........##..............',
        '.C........##.......E......',
        '##############...####..###'],
        decor: [{ x: 3.2, kind: 'hito', text: ['Camino de', 'Zaragoza'] }],
        wind: { dir: -1, period: 4.8, blow: 2.2 } },
      { name: 'El Ebro: las barcas del Puente de Piedra', rows: [
        '............................',
        '............................',
        '............................',
        '............................',
        '...........*................',
        '............................',
        '......ooo.....ooo...........',
        '............................',
        '.......................E....',
        '###.................#####...'],
        wind: { dir: -1, period: 4.8, blow: 2.2 },
        movers: [{ x: 4, y: 9, toX: 8, w: 3, period: 4.6 }, { x: 12, y: 9, toX: 16, w: 3, period: 4.6, phase: .5 }] },
      { name: 'Las calles: el salto', themeId: 'goya-calles', rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '................oo........',
        '...............o..o.......',
        '..........................',
        '.C........................',
        '##############......######'],
        decor: [{ x: 3, kind: 'hito', text: ['Zaragoza', '1759'] }, { x: 9, kind: 'luzan', name: 'José Luzán', role: 'su maestro', room: 200 }] },
      { name: 'Las calles: los balcones', rows: [
        '..................',
        '.............*....',
        '..................',
        '............===...',
        '..................',
        '....?....o........',
        '........===.E.....',
        '...........###....',
        '.......E...###....',
        '###############...'] },
      { name: 'El viaje a Italia: el barco', themeId: 'goya-italia', rows: [
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '..............................',
        '............oo........?.......',
        '..........o....o..............',
        '............................##',
        '.C........................E.##',
        '########..........############'],
        movers: [{ x: 9, y: 9, toX: 14, w: 3, period: 6 }],
        decor: [{ x: 4.6, kind: 'mapa', from: 'Zaragoza', to: 'Roma', sea: 1, text: 'Viaje a Italia, 1770' }, { x: 19.6, kind: 'hito', text: ['Roma', '1770'] }] },
      { name: 'El viaje a Italia: las ruinas', rows: [
        '..................',
        '..................',
        '..................',
        '............*.....',
        '..................',
        '...oo.............',
        '........##........',
        '...##...##..##....',
        '...##.E.##..##.E..',
        '##########..######'] },
      { name: 'El viaje a Italia: la vuelta', rows: [
        '..................',
        '..................',
        '..................',
        '..................',
        '..................',
        '........oo........',
        '............o.....',
        '..................',
        '..................',
        '#####.............'],
        movers: [{ x: 6, y: 9, toX: 12, w: 3, period: 6.4 }],
        decor: [{ x: 1.6, kind: 'mapa', from: 'Roma', to: 'Zaragoza', sea: 1, text: 'Vuelta a casa, 1771' }] },
      { name: 'Los frescos del Pilar: la primera nube', themeId: 'goya-pilar', rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '....oo.............o......',
        '.........?....o...........',
        '..........................',
        '..........................',
        '.C........................',
        '############..........####'],
        decor: [{ x: 2.8, kind: 'hito', text: ['Zaragoza', '1772'] }, { x: 7, kind: 'fresco' }],
        movers: [{ x: 4, y: 6, w: 3, blink: { period: 4.6, on: 3, phase: .1 } }, { x: 13, y: 8, w: 3, blink: { period: 4.6, on: 3.1 } }, { x: 18, y: 7, w: 3, blink: { period: 4.6, on: 3.1, phase: .72 } }] },
      { name: 'Los frescos del Pilar: la cúpula', rows: [
        '..........................',
        '...........*..............',
        '..........................',
        '..........................',
        '..............o...........',
        '..........................',
        '.............===..........',
        '......===............##...',
        '...................E.##...',
        '#####............######...'],
        decor: [{ x: 1.4, kind: 'josefa', name: 'Josefa Bayeu', role: 'su mujer' }],
        movers: [{ x: 10, y: 5, w: 3, blink: { period: 4.4, on: 2.9, phase: .3 } }] },
      { name: 'La corte: las lámparas', themeId: 'goya-palacio', rows: [
        '..........................................',
        '..........................................',
        '..........................................',
        '...........oo...........*.................',
        '...................o.o.....o.o............',
        '........?.................................',
        '..........................................',
        '.....................................##...',
        '.C.................................E.##E..',
        '##################..............##########'],
        decor: [{ x: 4, kind: 'mapa', from: 'Zaragoza', to: 'Madrid', text: 'A Madrid, 1775' }, { x: 14.5, kind: 'hito', text: ['Pintor de cámara', '1789'] }],
        movers: [{ x: 10, y: 6, w: 3, period: 3.8, swing: { len: 4.5, deg: 22 } }, { x: 20, y: 7, w: 3, period: 4.2, swing: { len: 5, deg: 25 } }, { x: 27, y: 7, w: 3, period: 4.2, phase: .5, swing: { len: 5, deg: 25 } }] },
      { name: 'La corte: el gran salón', rows: [
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '..........................',
        '...............oo.........',
        '..............o..o........',
        '..........................',
        'C.........................',
        '#############......####...'] },
      { name: 'El silencio y los Caprichos: la noche', themeId: 'goya-caprichos', rows: [
        '............................',
        '............................',
        '............................',
        '............................',
        '............................',
        '......?.....................',
        '...........V....o....o......',
        '............................',
        '.C.............~~~..~~~.....',
        '##############..........####'],
        decor: [{ x: 3, kind: 'hito', text: ['Queda sordo', '1793'] }] },
      { name: 'El silencio y los Caprichos: los búhos', rows: [
        '......................',
        '...........*..........',
        '......................',
        '.........====.........',
        '....oo................',
        '......................',
        '...====........V......',
        '............##........',
        '........E...##...E....',
        '###################...'] },
      { name: 'Los Desastres: los cañones', themeId: 'goya-desastres', rows: [
        '..........................................',
        '..........................................',
        '..........................................',
        '..........................................',
        '..........................................',
        '........?..............oo....ooo..........',
        '................ooo.......................',
        '..........................................',
        '.C...........##...........................',
        '#######################..##############...'],
        decor: [{ x: 3, kind: 'hito', text: ['La guerra', '1808'] }],
        cannons: [{ x: 21, period: 3.2, range: 14 }, { x: 37, period: 2.4, phase: .4, range: 12 }] },
      { name: 'Los Desastres: la carga', rows: [
        '..............................',
        '.........................*....',
        '..............................',
        '..............................',
        '..............................',
        '................oo............',
        '...............o..o...........',
        '..............................',
        'C.....................S..E....',
        '##############......#######...'] },
      { name: 'Burdeos: la tinta', themeId: 'goya-burdeos', rows: [
        '..................................',
        '..................................',
        '..................................',
        '..................................',
        '........oo........................',
        '............................oo....',
        '.......====....ooo.====...........',
        '............................##....',
        '.C.........E...........E..####....',
        '###############...################'],
        decor: [{ x: 4, kind: 'mapa', from: 'Madrid', to: 'Burdeos', text: 'A Burdeos, 1824' }],
        drops: [{ x: 5, period: 3, phase: .1 }, { x: 13, period: 2.8, phase: .55 }, { x: 20, period: 3.2, phase: .3 }, { x: 25, period: 3, phase: .8 }] },
      { name: 'La fachada en tinta: el último lienzo', themeId: 'goya-tinta', rows: [
        '......................',
        '......................',
        '......................',
        '......................',
        '......................',
        '.........?............',
        '......................',
        '......................',
        '..................C...',
        '...###################'] },
      { name: 'La fachada en tinta: el duelo', only: 'boss', rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '...====..........====...',
        '........................',
        '........................',
        '########################'],
        par: 20,
        boss: { id: 'buho' } },
      { name: 'La fachada en tinta: la plaza', only: 'plain', rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........ooo.............',
        '........................',
        '..............E.........',
        '########################'] },
      { name: 'El regreso de la luz', themeId: 'goya-regreso', rows: [
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '.....ooo................',
        '...............G........',
        '########################'],
        decor: [{ x: 9.5, kind: 'hito', text: ['Bicentenario', '2028'] }] }
    ]
  });
})(globalThis.G ??= {});
// Preguntas de muestra, de cultura general. Los ids no deben cambiar: sirven para no repetir.
(function (G) {
  G.registerQuiz({ id: 'ejemplo', questions: [
    { id: 'capital-portugal', tag: 'tematica', q: '¿Cuál es la capital de Portugal?', options: ['Lisboa', 'Oporto', 'Coímbra'], answer: 0, explain: 'Lisboa está junto a la desembocadura del Tajo.' },
    { id: 'planeta-grande', tag: 'tematica', q: '¿Cuál es el planeta más grande del sistema solar?', options: ['Saturno', 'Júpiter', 'Neptuno'], answer: 1, explain: 'En Júpiter cabrían más de mil Tierras.' },
    { id: 'quijote', tag: 'tematica', q: '¿Quién escribió «Don Quijote de la Mancha»?', options: ['Lope de Vega', 'Quevedo', 'Cervantes'], answer: 2, explain: 'Cervantes publicó la primera parte en 1605.' },
    { id: 'primarios-luz', tag: 'tecnologia', q: '¿Qué tres colores de luz mezcla una pantalla?', options: ['Rojo, verde y azul', 'Rojo, amarillo y azul', 'Cian, magenta y negro'], answer: 0, explain: 'Por eso se habla de RGB: red, green, blue.' },
    { id: 'imprenta', tag: 'tecnologia', q: '¿A quién se asocia la imprenta de tipos móviles en Europa?', options: ['Galileo', 'Gutenberg', 'Leonardo da Vinci'], answer: 1, explain: 'Gutenberg la desarrolló en Maguncia a mediados del siglo XV.' },
    { id: 'patas-arana', tag: 'tematica', q: '¿Cuántas patas tiene una araña?', options: ['Seis', 'Ocho', 'Diez'], answer: 1, explain: 'Ocho: es un arácnido, no un insecto.' },
    { id: 'fotogramas-cine', tag: 'tecnologia', q: '¿A cuántos fotogramas por segundo se proyecta el cine clásico?', options: ['12', '24', '100'], answer: 1, explain: 'Los 24 fotogramas se fijaron con la llegada del cine sonoro.' },
    { id: 'oceano-grande', tag: 'tematica', q: '¿Cuál es el océano más extenso?', options: ['Atlántico', 'Índico', 'Pacífico'], answer: 2, explain: 'El Pacífico ocupa cerca de un tercio de la superficie terrestre.' }
  ] });
})(globalThis.G ??= {});
// Preguntas del mundo de Camões. Borrador. Las de temática están contrastadas con fuentes;
// las de proyecto y tecnología salen de la explicación de Carlos (22-12-2026).
// Los id identifican la pregunta en el ranking: no se cambian ni se reutilizan.
// Salen sueltas y en cualquier orden: cada una debe entenderse sola, sin dar por sabido de qué poema, sala o proyección habla.
(function (G) {
  G.registerQuiz({ id: 'camoes', questions: [
    { id: 'camoes-obra', tag: 'tematica', q: '¿Cuál es la obra más famosa de Luís de Camões?', options: ['Os Lusíadas', 'La Divina Comedia', 'El Quijote'], answer: 0, explain: 'Os Lusíadas es el gran poema épico de Portugal.' },
    { id: 'camoes-heroe', tag: 'tematica', q: '¿El viaje de qué navegante cuenta Os Lusíadas?', options: ['Cristóbal Colón', 'Vasco da Gama', 'Juan Sebastián Elcano'], answer: 1, explain: 'Narra la ruta por mar de Vasco da Gama hasta la India.' },
    { id: 'camoes-siglo', tag: 'tematica', q: '¿En qué siglo vivió Camões?', options: ['Siglo XIV', 'Siglo XVI', 'Siglo XVIII'], answer: 1, explain: 'Nació hacia 1524 y murió en 1580.' },
    { id: 'camoes-publicacion', tag: 'tematica', q: '¿En qué año se publicó Os Lusíadas?', options: ['1492', '1572', '1755'], answer: 1, explain: 'Se imprimió en Lisboa en 1572.' },
    { id: 'camoes-ojo', tag: 'tematica', q: '¿Qué perdió Camões luchando cerca de Ceuta?', options: ['Una mano', 'El ojo derecho', 'Una pierna'], answer: 1, explain: 'Por eso sus retratos lo muestran con un ojo cerrado.' },
    { id: 'camoes-naufragio', tag: 'tematica', q: '¿Qué salvó Camões de un naufragio?', options: ['Un cofre de oro', 'Un mapa secreto', 'El manuscrito de su poema'], answer: 2, explain: 'Su barco se hundió cerca del delta del Mekong y él conservó el manuscrito.' },
    { id: 'camoes-tagides', tag: 'tematica', q: '¿Quiénes son las Tágides en Os Lusíadas?', options: ['Ninfas del río Tajo', 'Reinas de Portugal', 'Naves de la flota'], answer: 0, explain: 'Camões les pide inspiración al empezar Os Lusíadas.' },
    { id: 'camoes-adamastor', tag: 'tematica', q: '¿Quién es Adamastor en Os Lusíadas?', options: ['Un rey de la India', 'Un gigante del mar', 'El piloto del barco'], answer: 1, explain: 'Es el gigante que amenaza a los navegantes junto al cabo de Buena Esperanza.' },
    { id: 'camoes-cantos', tag: 'tematica', q: '¿En cuántos cantos se divide Os Lusíadas?', options: ['Cinco', 'Diez', 'Veinticuatro'], answer: 1, explain: 'Son diez cantos y 1.102 estrofas.' },
    { id: 'camoes-dia', tag: 'tematica', q: '¿Qué fiesta recuerda a Camões el 10 de junio?', options: ['El Día de Portugal', 'El Día del Libro', 'El Día del Mar'], answer: 0, explain: 'La fiesta nacional de Portugal recuerda la muerte del poeta.' },
    { id: 'camoes-dioses', tag: 'tematica', q: '¿Qué diosa protege a la flota en Os Lusíadas?', options: ['Venus', 'Minerva', 'Diana'], answer: 0, explain: 'Venus los ayuda, mientras que Baco intenta frenarlos.' },
    { id: 'camoes-lusiadas', tag: 'tematica', q: '¿A quiénes llama Camões «lusíadas»?', options: ['A los portugueses', 'A los dioses del mar', 'A los poetas'], answer: 0, explain: 'Significa «hijos de Luso», es decir, los portugueses.' },
    { id: 'camoes-verso-amor', tag: 'tematica', q: 'Completa a Camões: «Amor é fogo que arde sem se…»', options: ['ver', 'apagar', 'queimar'], answer: 0, explain: '«Amor é fogo que arde sem se ver» abre uno de sus sonetos más conocidos.' },
    { id: 'camoes-dinamene', tag: 'tematica', q: '¿Quién es Dinamene en los sonetos de Camões?', options: ['Su hermana', 'La amada que perdió en el mar', 'La reina de Portugal'], answer: 1, explain: 'La tradición cuenta que murió en un naufragio.' },
    { id: 'camoes-borges', tag: 'tematica', q: '¿Quién escribió «Destino y obra de Camoens»?', options: ['Miguel de Cervantes', 'Jorge Luis Borges', 'Pablo Neruda'], answer: 1, explain: 'El escritor argentino dedicó este texto al poeta portugués.' },
    { id: 'camoes-isla', tag: 'tematica', q: '¿Qué prepara Venus en Os Lusíadas?', options: ['Una isla paradisíaca', 'Un barco nuevo', 'Una tormenta'], answer: 0, explain: 'Es la Isla de los Amores, llena de frutas, flores y ninfas.' },
    { id: 'proyecto-lugar', tag: 'proyecto', q: '¿En qué edificio se vio la proyección de Camões?', options: ['Museo del Prado', 'Biblioteca Nacional de España', 'Palacio Real'], answer: 1, explain: 'Formó parte de la exposición sobre el poeta, en Madrid.' },
    { id: 'proyecto-inicio', tag: 'proyecto', q: '¿Con qué escena empieza la proyección de Camões?', options: ['Una lluvia de letras', 'Un naufragio', 'Una vista de Lisboa'], answer: 2, explain: 'Lisboa es el origen del poeta y aparece en sus versos.' },
    { id: 'proyecto-valle', tag: 'proyecto', q: 'Proyección de Camões: ¿qué hace el paisaje seco?', options: ['Revive', 'Se inunda', 'Se cubre de nieve'], answer: 0, explain: 'Pasa de estar muerto a llenarse de vida.' },
    { id: 'proyecto-fuego', tag: 'proyecto', q: 'Proyección de Camões: ¿qué palabra da paso al mar?', options: ['Viento', 'Fuego', 'Noche'], answer: 1, explain: 'Tras ella llegan el mar embravecido y el naufragio.' },
    { id: 'proyecto-letras', tag: 'proyecto', q: 'Proyección de Camões: ¿qué cae del cielo?', options: ['Pétalos', 'Letras', 'Monedas'], answer: 1, explain: 'La lluvia de letras nos sumerge en el mundo de la poesía.' },
    { id: 'proyecto-proyeccion', tag: 'tecnologia', q: 'Proyección de Camões: ¿en qué parte de la sala?', options: ['En el techo', 'En el suelo y una pared', 'En las cuatro paredes'], answer: 1, explain: 'La pared frontal y el suelo formaban una sola escena.' },
    { id: 'proyecto-espejos', tag: 'tecnologia', q: 'Proyección de Camões: ¿de qué eran los laterales?', options: ['De espejo', 'De tela', 'De madera'], answer: 0, explain: 'Los espejos prolongaban la proyección a los lados.' },
    { id: 'proyecto-entrada', tag: 'proyecto', q: '¿Por dónde se entraba a la proyección de Camões?', options: ['Por el techo', 'Por la pared libre', 'Por un espejo'], answer: 1, explain: 'Una pared proyectaba, dos eran espejos y la cuarta era el acceso.' }
  ] });
})(globalThis.G ??= {});
// Preguntas del mundo de Goya: vida y obra contrastadas con fuentes; las del proyecto salen del guión del espectáculo.
// Salen al azar: cada pregunta se entiende sola, sin «esa» ni «el show» a secas.
// Hasta unas 50 letras la pregunta y 60 entre las respuestas. Los id identifican la pregunta en el ranking: no se cambian ni se reutilizan.
(function (G) {
  G.registerQuiz({ id: 'goya', questions: [
    { id: 'goya-pueblo', tag: 'tematica', q: '¿En qué pueblo nació Goya?', options: ['Belchite', 'Fuendetodos', 'Calatayud'], answer: 1 },
    { id: 'goya-nacimiento', tag: 'tematica', q: '¿En qué año nació Goya?', options: ['1646', '1746', '1846'], answer: 1 },
    { id: 'goya-padre', tag: 'tematica', q: '¿Qué oficio tenía el padre de Goya?', options: ['Dorador', 'Herrero', 'Panadero'], answer: 0 },
    { id: 'goya-maestro', tag: 'tematica', q: '¿Quién fue el primer maestro de Goya?', options: ['Velázquez', 'El Greco', 'José Luzán'], answer: 2 },
    { id: 'goya-italia', tag: 'tematica', q: '¿A qué país viajó Goya para aprender arte?', options: ['Francia', 'Italia', 'Inglaterra'], answer: 1 },
    { id: 'goya-pilar', tag: 'tematica', q: '¿Qué pintó Goya en la Basílica del Pilar?', options: ['Frescos', 'Vidrieras', 'Tapices'], answer: 0 },
    { id: 'goya-josefa', tag: 'tematica', q: '¿Con quién se casó Goya?', options: ['La duquesa de Alba', 'Agustina de Aragón', 'Josefa Bayeu'], answer: 2 },
    { id: 'goya-corte', tag: 'tematica', q: '¿Qué cargo tuvo Goya en la corte del rey?', options: ['Arquitecto real', 'Pintor de cámara', 'Músico'], answer: 1 },
    { id: 'goya-sordera', tag: 'tematica', q: '¿Qué sentido perdió Goya?', options: ['La vista', 'El olfato', 'El oído'], answer: 2 },
    { id: 'goya-razon', tag: 'tematica', q: 'Según Goya, ¿qué produce el sueño de la razón?', options: ['Poemas', 'Monstruos', 'Riquezas'], answer: 1 },
    { id: 'goya-caprichos', tag: 'tematica', q: '¿Qué son Los Caprichos de Goya?', options: ['Grabados', 'Esculturas', 'Poemas'], answer: 0 },
    { id: 'goya-desastres', tag: 'tematica', q: '¿Qué denuncia Goya en Los desastres?', options: ['La peste', 'La guerra', 'Las tormentas'], answer: 1 },
    { id: 'goya-agustina', tag: 'tematica', q: '¿Qué heroína disparó un cañón en Zaragoza?', options: ['Agustina de Aragón', 'Josefa Bayeu', 'La maja'], answer: 0 },
    { id: 'goya-quinta', tag: 'tematica', q: '¿Qué pintó Goya en los muros de su casa?', options: ['Bodegones', 'Mapas', 'Las Pinturas negras'], answer: 2 },
    { id: 'goya-sombrero', tag: 'tematica', q: '¿Qué ponía Goya en su sombrero para pintar?', options: ['Plumas', 'Pinceles', 'Velas'], answer: 2 },
    { id: 'goya-burdeos', tag: 'tematica', q: '¿En qué ciudad murió Goya?', options: ['Roma', 'Madrid', 'Burdeos'], answer: 2 },
    { id: 'proyecto-goya-edificio', tag: 'proyecto', q: '¿En qué edificio se proyectó el show de Goya?', options: ['La Lonja', 'El Ayuntamiento', 'La Aljafería'], answer: 1 },
    { id: 'proyecto-goya-basilica', tag: 'proyecto', q: '¿Qué basílica hay junto a la fachada del video mapping?', options: ['El Pilar', 'La Seo', 'San Pedro'], answer: 0 },
    { id: 'proyecto-goya-titulo', tag: 'proyecto', q: '¿Cómo se titula el show de Goya? «La memoria de la…»', options: ['noche', 'luz', 'piedra'], answer: 1 },
    { id: 'proyecto-goya-inicio', tag: 'proyecto', q: 'En el show de Goya, ¿con qué se dibuja la fachada?', options: ['Carboncillo', 'Acuarela', 'Tiza de colores'], answer: 0 },
    { id: 'proyecto-goya-buho', tag: 'proyecto', q: 'En el show de Goya, ¿qué ave vuela entre llamas?', options: ['Un águila', 'Un cuervo', 'Un búho'], answer: 2 },
    { id: 'proyecto-goya-telon', tag: 'proyecto', q: 'En el show de Goya, ¿de qué color es el telón?', options: ['Azul', 'Rojo', 'Verde'], answer: 1 },
    { id: 'proyecto-goya-2028', tag: 'proyecto', q: '¿Qué hecho de Goya cumplirá 200 años en 2028?', options: ['Su boda', 'Su nacimiento', 'Su muerte'], answer: 2 },
    { id: 'proyecto-goya-mapping', tag: 'tecnologia', q: '¿Qué hace un video mapping?', options: ['Proyecta en un edificio', 'Dibuja mapas', 'Pinta un mural'], answer: 0 }
  ] });
})(globalThis.G ??= {});
(function (G) {
  G.registerWorld({ id: 'prueba', name: 'Mundo base', short: 'Base', levelId: 'nivel-1', quizId: 'ejemplo', skinId: 'brote', themeId: 'pradera',
    sandbox: { themes: ['pradera', 'gruta', 'plano'] }, // aquí se puede cambiar de escenario y de protagonista
    intro: 'Un recorrido corto para cogerle el punto.' });
})(globalThis.G ??= {});
// Un mundo enlaza nivel, preguntas, protagonista, escenario inicial y sonido.
(function (G) {
  const LISBOA = { music: 'musica-lisboa.mp3' }, PARAISO = { music: 'musica-paraiso.mp3' }, TORMENTA = { music: 'musica-tormenta.mp3' }, CALMA = { music: 'musica-calma.mp3' }, LETRAS = { music: 'musica-letras.mp3' };
  // Las 21 locuciones que mejor suenan de la grabación original. Acaban en final de estrofa o de frase y suenan enteras y seguidas, sin depender del escenario.
  const voces = Array.from({ length: 21 }, (_, i) => `voz-${String(i + 1).padStart(2, '0')}.mp3`);
  G.registerWorld({ id: 'camoes', name: 'Luís de Camões', short: 'Camões', levelId: 'camoes', quizId: 'camoes', skinId: 'camoes', themeId: 'camoes-lisboa', quizLook: 'papiro', gems: 'pergaminos',
    intro: 'De la vieja Lisboa al paraíso, el fuego y el mar: recupera las páginas del poema y conviértelas en libro.',
    // Cada grupo de escenarios comparte música.
    sound: { base: 'assets/audio/camoes/', voices: voces, zones: {
      'camoes-lisboa': LISBOA, 'camoes-plaza': LISBOA, 'camoes-rua': LISBOA,
      'camoes-seco': PARAISO, 'camoes-paraiso': PARAISO, 'camoes-rio': PARAISO,
      'camoes-fuego': TORMENTA, 'camoes-mar': TORMENTA,
      'camoes-calma': CALMA,
      'camoes-letras': LETRAS, 'camoes-poemas': LETRAS, 'camoes-fiesta': LETRAS
    } } });
})(globalThis.G ??= {});
// Goya: nivel, preguntas, protagonista, escenario inicial y sonido.
(function (G) {
  // Solo música, sin locuciones: nueve tramos sin voz de la banda sonora del espectáculo, en bucle.
  const M = n => ({ music: `musica-${n}.mp3` }), AMANECER = M('amanecer'), CALLES = M('calles'), PILAR = M('pilar'), ITALIA = M('italia'), CORTE = M('corte'), CAPRICHOS = { ...M('silencio'), deaf: true }, DESASTRES = M('desastres'), BURDEOS = M('burdeos'), LUZ = M('luz');
  G.registerWorld({ id: 'goya', name: 'Francisco de Goya', short: 'Goya', levelId: 'goya', quizId: 'goya', skinId: 'goya', themeId: 'goya-amanecer', quizLook: 'lienzo', gems: 'paletas',
    intro: 'De Fuendetodos a Burdeos, entre la luz y la tinta: reúne las paletas y devuelve el color a la fachada de Zaragoza.',
    sound: { base: 'assets/audio/goya/', zones: {
      'goya-amanecer': AMANECER, 'goya-fuendetodos': AMANECER, 'goya-retablo': AMANECER,
      'goya-ebro': CALLES, 'goya-calles': CALLES,
      'goya-pilar': PILAR, 'goya-italia': ITALIA, 'goya-palacio': CORTE,
      'goya-caprichos': CAPRICHOS, 'goya-desastres': DESASTRES, 'goya-burdeos': BURDEOS,
      'goya-tinta': DESASTRES, 'goya-regreso': LUZ
    } } });
})(globalThis.G ??= {});
return globalThis.G;
})({});
