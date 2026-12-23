// Trampas opcionales de los niveles: viento a rachas, plataformas intermitentes, plataformas colgadas que se balancean y cañones.
// Solo reglas. Todo sale del reloj de la partida, sin azar, así que en cada intento ocurre lo mismo. El dibujo está en cada tema (entities).
//   wind en una sección      { dir, period, blow, phase, force }: ráfaga de blow segundos en cada ciclo; dir -1 sopla hacia la izquierda; force, cuánto empuja (1 si no se pone; 0, solo se ve)
//   blink en un móvil        { period, on, phase }: se pisa durante on segundos de cada ciclo
//   swing en un móvil        { len, deg }: cuelga de un punto len casillas más arriba y se balancea deg grados a cada lado, en period segundos
//   cannons en una sección   [{ x, dir, period, phase, range }]: bala a ras de suelo que se salta o se pisa
//   V en las filas del nivel enemigo volador, que va y viene en onda
(function (G) {
  const T = G.TILE;
  // Tiempos en segundos, distancias en casillas.
  const R = G.TRAPS = {
    wind: { warn: .7, rise: .3, air: 3.2, ground: 2.2 }, // aviso, lo que tarda en coger fuerza y lo que arrastra por segundo. Agachado no arrastra
    blink: { warn: .8, fade: .25 },                     // parpadeo antes de irse y lo que tarda en aparecer
    ball: { warn: .7, speed: 4.8, r: 22, up: 48, range: 9 },
    fly: { amp: .75, period: 2.4, reach: 3 }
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

  // Datos del nivel: se llama al construirlo, con el terreno ya leído.
  G.buildTraps = function (L, winds, cannons) {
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
