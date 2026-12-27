// Lee el estado y lo dibuja con los escenarios y el personaje activos. Nunca modifica el estado.
(function (G) {
  const T = G.TILE, D = G.draw, LW = 1800, LH = 720, BLEND = 2000, LIFT = .15; // BLEND: recorrido que ocupa el cambio de una zona a otra. LIFT: parte del parallax que se aplica en vertical, casi nada
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

  // Cada capa mide 720 de alto, pero suele tener vacía la parte de arriba. Se mira una vez, en pequeño y en memoria normal (leer de la gráfica la frena), dónde empieza su dibujo:
  // así se guarda y se dibuja solo ese trozo. Se hace en el menú, capa a capa; mientras no se sabe, se dibuja entera. El resultado en pantalla es el mismo.
  const tops = new WeakMap(), PROBE = 1 / 8; // capa del tema: altura a la que empieza, con margen
  function probe(l, i) {
    const w = l.width || LW, cv = document.createElement('canvas'), W = cv.width = Math.ceil(w * PROBE), H = cv.height = LH * PROBE, x = cv.getContext('2d', { willReadFrequently: true });
    x.scale(W / w, PROBE); l.paint(x, w, LH, D.rng(i * 31 + 7)); const px = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer), first = px.findIndex(v => v !== 0);
    tops.set(l, first < 0 ? LH - 8 : Math.max(0, (Math.floor(first / W) - 2) / PROBE));
  }

  // opciones: { themeId: escenario del mundo, skinId, force: id para imponer un escenario a todo el nivel }
  G.createRenderer = function (canvas, L, { themeId, skinId, force = null }) {
    const c = canvas.getContext('2d');
    const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, tuneSafe = G.TUNING.hurtSafe;
    let W = 0, H = 0, cw = 0, ch = 0, view = { w: 1280, h: 720, k: 1 }, skin = G.skins[skinId], zones = [], scenery = null, shown = [], rest = 0;
    const cam = G.createCamera(L);
    let t = 0, parts = [], combo = 0, comboT = 0, iris = 0, shake = 0, here = 0, hero = 0, dawn = -1, fx = [], beams = [], dim = 0, last = { x: 0, y: 0 }, trail = null;
    const decorAt = [], springs = {}, bumps = {}, corpses = [], flags = L.checkpoints.map(() => 0), kits = new Map();
    const an = { phase: 0, turn: 1, sq: 0, sv: 0, lean: 0, skid: 0, size: 1, hurt: 0, big: false, power: false, morph: 0 };
    const fight = G.createBossView?.(L, calm);

    const holes = []; for (let q = 0; q < L.cols; q++) if (!L.isSolid(q, L.rows - 1)) { const e = q; while (q < L.cols && !L.isSolid(q, L.rows - 1)) q++; holes.push({ x0: e * T, x1: q * T }); }
    // Todo lo que se prepara una vez por escenario. Los fondos se pintan poco a poco (ver warm).
    function kit(id) {
      if (kits.has(id)) return kits.get(id);
      const theme = G.themes[id]; if (!theme) throw new Error(`No existe el escenario "${id}"`);
      const a = theme.ambient, r = D.rng(3), P = theme.palette;
      const k = { theme, terrain: G.buildTerrain(L, theme), props: G.buildProps(L, theme), layers: [], born: [],
        motes: a && !calm ? Array.from({ length: a.count }, () => ({ x: r(), y: r(), s: .6 + r() * .8, c: a.colors[r() * a.colors.length | 0], o: r() * 6 })) : [] };
      k.abyss = c.createLinearGradient(0, L.groundY - 30, 0, L.height); k.abyss.addColorStop(0, `rgba(${P.abyss},0)`); k.abyss.addColorStop(1, `rgba(${P.abyss},.92)`);
      for (const b of k.terrain) { b.fill = c.createLinearGradient(0, b.box.y0, 0, Math.min(b.box.y1, b.box.y0 + 460)); b.fill.addColorStop(0, P.ground); b.fill.addColorStop(1, P.groundDeep); }
      kits.set(id, k); return k;
    }
    function paintLayer(k) { // pinta la siguiente capa pendiente, empezando por las nubes; false si ya están todas
      const air = !k.air && k.theme.air, i = air ? -1 : k.layers.length, l = air || k.theme.layers[i]; if (!l) return false;
      const lw = l.width || LW, res = Math.min(1.5, view.k), cv = document.createElement('canvas'), full = Math.ceil(LH * res), sy = full / LH, skip = Math.floor((tops.get(l) || 0) * sy); // skip: filas vacías de arriba
      const cut = l.grow || l.enter || l.exit ? 0 : skip; // las capas que se animan enteras reciben su imagen completa
      cv.width = Math.ceil(lw * res); cv.height = full - cut; const x = cv.getContext('2d'); x.setTransform(cv.width / lw, 0, 0, sy, 0, -cut); l.paint(x, lw, LH, D.rng(i * 31 + 7));
      const from = skip - cut, y0 = skip / sy, part = [from, full - skip, y0, LH - y0]; // qué filas de la imagen se dibujan y dónde caen en la capa
      if (air) k.air = { cv, part, p: l.parallax, drift: l.drift || 0 };
      else k.layers.push({ cv, part, w: lw, solid: l.solid, exit: l.exit, enter: l.enter, p: l.parallax, shift: l.shift || 0, fill: l.fill, live: l.live, stay: l.stay, grow: l.grow, floor: l.floor, tide: l.tide, born: k.born }); return true;
    }
    // Adelanta una capa por fotograma de las zonas vecinas y libera las que quedan lejos.
    function warm() {
      if (--rest > 0) return;
      const near = [...shown, zones[here].id, zones[here + 1]?.id, zones[here - 1]?.id].filter(Boolean);
      for (const [id, k] of kits) if (!near.includes(id)) { k.layers.length = 0; k.air = null; }
      for (const id of near) { const fresh = !kits.has(id), k = kit(id); if (fresh || paintLayer(k) || paveFloor(k)) { rest = 5; return; } } // repartido: un trozo cada pocos fotogramas; si algo hiciera falta ya, se pinta al dibujarlo
    }

    // Los suelos que no se mueven (floor.still) se guardan dibujados: son miles de piedras o matas, y repasarlas en cada fotograma es de lo más caro.
    // La imagen lleva la resolución de la pantalla y un borde de más, con lo que sobresale de la repetición vecina, para que no se note la unión.
    const PAD = 4, deep = () => Math.min(626, Math.ceil(view.h * .25 / 40) * 40);
    function pave(l, need) {
      const old = l.paved; if (old && old.h >= need) return old;
      const h = Math.min(626, Math.max(deep(), Math.ceil(need / 40) * 40)), k = view.k, cv = document.createElement('canvas'); cv.width = Math.ceil((LW + PAD) * k); cv.height = Math.ceil(h * k);
      const x = cv.getContext('2d'); x.scale(k, k); for (const at of [-LW, 0, LW]) { x.save(); x.translate(at, 0); l.floor(x, LW, h, 0); x.restore(); }
      return l.paved = { cv, h, w: cv.width / k, H: cv.height / k };
    }
    const paveFloor = k => { const l = k.layers.find(l => l.floor?.still && !l.paved); if (l) pave(l, 0); return !!l; };

    const level = u => ease((u - .12) / .68); // cuánto ha bajado el agua en un cambio de escena, de 0 (llena) a 1 (vacía)
    // Fondo. Entre dos zonas (u de 0 a 1) el cielo y el suelo pasan de uno a otro durante todo el cambio, y capa a capa las de B
    // emergen por delante antes de que las de A se hundan detrás: así nunca queda el suelo solo. Si B indica morphFrom: A (mismos
    // dibujos con otros colores), cada capa se transforma en el sitio: la que trae grow se dibuja creciendo y las demás se funden.
    // Las nubes (air) no se hunden ni emergen: se quedan en el cielo, con su propia deriva, y solo pasan del color de A al de B.
    function backdrop(A, B, u, cx, cy, maxY, grow) {
      const rest = L.groundY - maxY, k = ease(u), drop = l => rest + (maxY - cy) * l.p * LIFT + 6;
      const sky = (q, alpha) => { const g = c.createLinearGradient(0, 0, 0, view.h), S = q.theme.palette.sky; S.forEach((col, i) => g.addColorStop(i / (S.length - 1), col)); c.globalAlpha = alpha; c.fillStyle = g; c.fillRect(0, 0, view.w, low); };
      const clouds = ({ air: l }, alpha) => {
        if (!l || alpha <= 0) return; let x = -((cx * l.p + (calm ? 0 : t * l.drift)) % LW); if (x > 0) x -= LW; const y = drop(l) - LH;
        c.globalAlpha = alpha; for (; x < view.w; x += LW) c.drawImage(l.cv, 0, l.part[0], l.cv.width, l.part[1], x, y + l.part[2], LW + .6, l.part[3]);
      };
      // Dibujo de una capa. clear: de 0 a 1, cuánto se ve sin nada de la otra escena por delante. sunk: cuánto está hundida; alive: opacidad de lo que se mueve en ella; growing: cuánto ha crecido.
      // solid: la capa entra y sale entera por el suelo, sin transparencias. exit: sale con su propia animación. w: cada cuánto se repite.
      const art = (l, i, { sunk = 0, alpha = 1, alive = 1, growing = 1, clear = 1, leaving = false } = {}) => {
        const base = drop(l), vivo = growing < 1 && l.grow; if (sunk >= 1 || base <= 0) return;
        if (R.wait) clear = 0; // con una ventana delante, lo que ocurre una sola vez espera a que se cierre
        // enter: la capa se construye sola, una vez por partida, cuando ya no le tapa nada de la escena anterior.
        if (l.enter && clear > .4) l.born[i] ??= t; const made = !l.enter || calm || vivo ? 1 : l.born[i] === undefined ? 0 : (t - l.born[i]) / l.enter.time;
        c.save(); if (sunk > 0) { c.beginPath(); c.rect(0, 0, view.w, base + 1); c.clip(); }
        const w = l.w, seen = vivo ? 1 : l.solid ? alpha : alpha * (1 - ease((sunk - .5) / .5)); let x = -((cx * l.p + l.shift) % w); if (x > 0) x -= w;
        for (; x < view.w; x += w) {
          if (leaving && l.exit && sunk > 0) { c.globalAlpha = 1; c.save(); c.translate(x, base - LH); l.exit(c, w, LH, sunk, calm ? 0 : t); c.restore(); continue; }
          const y = base - LH + sunk * LH * (l.solid ? 1 : .8); c.globalAlpha = seen; if (vivo) { c.save(); c.translate(x, y); l.grow(c, w, LH, growing, calm ? 0 : t, D.rng(i * 31 + 7), l.cv); c.restore(); } else if (made < 1) { c.save(); c.translate(x, y); l.enter.draw(c, w, LH, made, t, l.cv, { top: -y, bottom: view.h - y }); c.restore(); } else c.drawImage(l.cv, 0, l.part[0], l.cv.width, l.part[1], x, y + l.part[2], w + .6, l.part[3]);
          const still = l.stay || l.solid ? 1 : alive; if (l.live && growing === 1 && still > 0) { c.save(); c.globalAlpha = seen * still; c.translate(x, y); l.live(c, w, LH, calm ? 0 : t, !!calm, { top: -y, bottom: view.h - y, clear, hero: hero - x, made }); c.restore(); } // lo que se mueve en esa capa
        }
        c.restore();
      };
      // Relleno bajo una capa y, si lo trae, su dibujo. Llega solo hasta la capa siguiente: si se solapan, al fundirse el color cambia de golpe.
      const under = (q, i, alpha) => {
        const l = q.layers[i], base = drop(l), next = q.layers[i + 1], end = next ? Math.min(view.h, drop(next) + 1) : view.h, depth = end - base + 1; if (depth <= 0 || alpha <= 0) return;
        c.globalAlpha = alpha; c.fillStyle = l.fill; c.fillRect(0, base - 1, view.w, depth);
        if (!l.floor) return;
        c.save(); c.beginPath(); c.rect(0, base - 1, view.w, depth); c.clip();
        for (let x = -(((cx * l.p + l.shift) % LW + LW) % LW); x < view.w; x += LW) { if (l.floor.still) { const v = pave(l, Math.min(626, depth)); c.drawImage(v.cv, x, base - 1, v.w, v.H); continue; } c.save(); c.translate(x, base - 1); l.floor(c, LW, depth, calm ? 0 : t); c.restore(); }
        c.restore();
      };
      for (const q of [A, B]) if (q) while (paintLayer(q)); // solo tiene trabajo si no dio tiempo a adelantarlo
      // Por debajo de la primera capa todo queda tapado por los rellenos, así que el cielo no hace falta ahí.
      const low = !A.layers.length || B && B.layers.length < A.layers.length ? view.h : Math.min(view.h, Math.max(0, drop(A.layers[0]) + 2));
      const n = Math.max(A.layers.length, B ? B.layers.length : 0); sky(A, 1); if (B) sky(B, k); R.top = [A, B || A].map(q => parseInt(q.theme.palette.sky[0].slice(1), 16)); R.top = '#' + [16, 8, 0].map(s => Math.round((R.top[0] >> s & 255) * (1 - k) + (R.top[1] >> s & 255) * k).toString(16).padStart(2, '0')).join(''); // color de lo más alto del cielo, para la barra del móvil
      clouds(A, B ? 1 - ease((u - .5) / .5) : 1); if (B) clouds(B, ease(u / .5));
      const sunk = i => ease((u - .3 - i * .04) / .45), alive = B && !grow ? 1 - ease((u - .1) / .35) : 1, clear = grow || !B ? 1 : sunk(A.layers.length - 1);
      const front = A.layers.length - 1, ebb = B && !grow && A.layers[front].tide && !B.layers.at(-1).tide; // tide: la capa de delante es agua y, al salir de la escena, baja en vez de fundirse
      for (let i = 0; i < n; i++) {
        const a = A.layers[i], b = B?.layers[i];
        if (a && !(grow && b?.grow)) art(a, i, B && !grow ? { sunk: sunk(i), alive, clear: alive, leaving: true } : {});
        if (b) art(b, i, grow ? { alpha: k, growing: u } : { sunk: 1 - ease((u - .02 - i * .05) / .5), clear });
        if (a && !(ebb && i === front)) under(A, i, B && !b ? 1 - k : 1); if (b) under(B, i, k); // la capa de más que tenga A se va fundiendo: si no, taparía el suelo de B hasta el final y desaparecería de golpe
      }
      if (ebb) { // el agua baja, con su oleaje arriba, y va dejando a la vista el suelo de B
        const l = A.layers[front], base = drop(l), depth = view.h - base, low = level(u) * (depth + 24); if (depth > 0) {
          c.save(); c.globalAlpha = 1; c.beginPath(); c.rect(0, base - 1, view.w, depth + 1); c.clip(); under(B, B.layers.length - 1, 1); c.translate(0, low); under(A, front, 1); c.globalAlpha = Math.min(1, low / 12);
          for (let x = -(((cx * l.p + l.shift) % l.w + l.w) % l.w); x < view.w; x += l.w) { c.save(); c.translate(x, base); l.tide(c, l.w, calm ? 0 : t); c.restore(); }
          c.restore();
        }
      }
      c.globalAlpha = 1;
    }
    // Niebla entre el fondo y el plano de juego: apaga el fondo hacia el horizonte para que se lea por dónde se anda.
    // Cada escenario da su color y su fuerza en palette.mist: { color: 'r,g,b', alpha }. Sin mist, no hay niebla.
    // Se compone en un lienzo pequeño, a la cuarta parte, y se estira: es difusa, no se nota y cuesta mucho menos.
    const haze = document.createElement('canvas'), hz = haze.getContext('2d');
    function mist(list, cx, cy, maxY) { // list: [escenario, cuánto se ve de 0 a 1]
      list = list.filter(([k, seen]) => k.theme.palette.mist && seen > 0); if (!list.length) return;
      const w4 = Math.ceil(view.w / 4), h4 = Math.ceil(view.h / 4); if (haze.width !== w4 || haze.height !== h4) { haze.width = w4; haze.height = h4; }
      hz.setTransform(1, 0, 0, 1, 0, 0); hz.clearRect(0, 0, w4, h4); hz.scale(.25, .25);
      const base = L.groundY - maxY + (maxY - cy) * .3 * LIFT, top = base - 620, end = base + 220, B = 620 / 840;
      for (const [k, seen] of list) {
        const m = k.theme.palette.mist, much = Math.min(1, m.alpha * R.mist), g = hz.createLinearGradient(0, top, 0, end);
        for (const [q, v] of [[0, .1], [.3 * B, .3], [.6 * B, .68], [.85 * B, 1], [B, .95], [1, .25]]) g.addColorStop(q, `rgba(${m.color},${much * v})`);
        hz.globalAlpha = seen; hz.fillStyle = g; hz.fillRect(0, 0, view.w + 4, view.h + 4);
        if (!k.puff) { const p = k.puff = document.createElement('canvas'), x = p.getContext('2d'); p.width = p.height = 128; const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [q, v] of [[0, 1], [.35, .72], [.7, .22], [1, 0]]) r.addColorStop(q, `rgba(${m.color},${v})`); x.fillStyle = r; x.fillRect(0, 0, 128, 128); }
        for (const [x0, y, w, h, v, a] of [[0, 40, 1100, 210, 9, .5], [620, 120, 900, 190, -6, .4], [1240, 60, 1200, 240, 7, .5], [1800, 150, 860, 180, -8, .35]]) { // bancos que se deslizan despacio, a su ritmo
          const span = Math.max(2400, view.w + 1200), x = (((x0 - cx * .22 + (calm ? 0 : t * v)) % span) + span) % span - 1200;
          hz.globalAlpha = seen * a * Math.min(1, much * 1.6); for (const q of [x, x + span]) if (q < view.w && q + w > 0) hz.drawImage(k.puff, q, base - y - h / 2, w, h);
        }
      }
      c.drawImage(haze, 0, 0, w4 * 4, h4 * 4);
    }
    function ambient(k, alpha, cx, cy) {
      const A = k.theme.ambient;
      for (const m of k.motes) {
        const x = (((m.x * view.w + t * A.drift * m.s - cx * .6 * m.s) % view.w) + view.w) % view.w, y = (((m.y * view.h + t * A.fall * m.s - cy * LIFT) % view.h) + view.h) % view.h;
        c.globalAlpha = alpha * (.45 + .4 * Math.sin(t * 1.7 + m.o));
        if (A.shape === 'leaf') D.ellipse(c, x, y, A.size * m.s, A.size * .5 * m.s, m.c, t + m.o);
        else if (A.shape === 'rain') D.line(c, [[x, y], [x + A.drift * .03, y + A.fall * .03]], m.c, A.size * m.s);
        else D.circle(c, x, y, A.size * m.s, m.c);
      }
      c.globalAlpha = 1;
    }
    const zoneAt = x => { let i = 0; while (i < zones.length - 1 && x >= zones[i].x1) i++; return i; };

    const R = {
      dim: 0, // 1: la escena se apaga alrededor del protagonista mientras hay una pregunta
      mist: 1, // intensidad de la niebla que separa el fondo del plano de juego: 0, sin ella; 1, la de cada tema
      shock: null, blow: null, // golpe de rayos X: segundos que lleva y { was, next }, cómo era el protagonista al recibirlo y cómo queda (next: null si muere)
      wait: false, // hay una ventana delante de la partida: las animaciones de una sola vez no empiezan
      debug: false, camera: () => last, resetCamera() { decorAt.length = 0; cam.reset(); scenery.reset(); fight?.reset(); for (const k of kits.values()) k.born.length = 0; }, open() { if (!calm) iris = 1; },
      get theme() { return G.themes[zones[here].id]; },
      // Del mundo a píxeles de la página, para que el cuadro de pregunta salga de donde estaba el objeto.
      toScreen(x, y) { const k = canvas.clientWidth / view.w; return { x: (x - last.x) * k, y: (y - last.y) * k }; },
      // Energía que va de un punto de la página al protagonista. Devuelve lo que tarda, en milisegundos.
      beam(x, y) { const k = view.w / canvas.clientWidth; for (let i = 0; i < 7; i++) beams.push({ t: -i * .045, x: last.x + x * k + (i - 3) * 34, y: last.y + y * k, i }); return 620; },
      setSkin(id) { skin = G.skins[id]; },
      force(id) { force = id; kits.clear(); parts = []; here = 0; zones = force ? [{ x0: 0, x1: L.width, id: force }] : L.zones.map(z => ({ x0: z.x0, x1: z.x1, id: z.themeId || themeId })); scenery = G.createBackdrop(zones, i => G.themes[zones[i + 1].id].morphFrom === zones[i].id, BLEND, calm); shown = []; kit(zones[0].id); dawn = L.boss && !force ? zones.findIndex((z, i) => z.x0 <= L.boss.x0 && z.x1 > L.boss.x0 && G.themes[zones[i + 1]?.id]?.morphFrom === z.id) : -1; },
      resize() {
        cw = canvas.clientWidth; ch = canvas.clientHeight; const w = canvas.clientWidth || 1280, h = canvas.clientHeight || 720, dpr = Math.min(2, globalThis.devicePixelRatio || 1);
        W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr);
        const k = Math.min(H / 720, W / 760), same = k === view.k; view = { w: W / k, h: H / k, k, px: dpr / k };
        if (!same) for (const q of kits.values()) { q.layers.length = 0; q.air = null; }
      },
      // En el menú, un paso cada vez: mira las capas del mundo elegido y deja pintadas sus dos primeras escenas, para que la partida no empiece a tirones. Devuelve false si no queda nada.
      prepare() {
        const first = zones.slice(0, 2).map(z => z.id);
        for (const id of new Set(zones.map(z => z.id))) {
          const { layers, air } = G.themes[id], i = layers.findIndex(l => !tops.has(l)); if (air && !tops.has(air)) { probe(air, -1); return true; } if (i >= 0) { probe(layers[i], i); return true; }
          if (first.includes(id)) { const fresh = !kits.has(id), k = kit(id); if (fresh || paintLayer(k) || paveFloor(k)) return true; }
        }
        return false;
      },
      // Traduce eventos del juego a partículas, sonido y gestos. Aquí se decide "cómo se siente".
      onEvent(e, s) {
        if (/^(splash|cannon|ballend|thud|geyser)$/.test(e.type) && Math.abs(e.x - last.x - view.w / 2) > view.w * .6) return; // fuera de la vista
        fight?.onEvent(e, s); if (/^(slam|bossdown|bosswake|hand|thud|charge)$/.test(e.type)) shake = /^(hand|charge)$/.test(e.type) ? .35 : .8;
        const def = R.theme.particles[e.type];
        if (def) for (let i = 0; i < def.count && parts.length < 320; i++) {
          const floor = def.spread === 'floor', a = floor ? (i % 2 ? -.25 : Math.PI + .25) + (Math.random() - .5) * .5 : Math.random() * D.TAU, v = def.speed * (.35 + Math.random() * .65);
          const life = def.life * (.6 + Math.random() * .4);
          parts.push({ x: e.x, y: e.y - (floor ? 3 : 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, g: def.gravity || 0, size: def.size * (.6 + Math.random() * .6), c: def.colors[i % def.colors.length], shape: def.shape || 'circle' });
        }
        if (e.type === 'coin') { combo = comboT > 0 ? Math.min(combo + 1, 12) : 0; comboT = .7; }
        if (!e.mute) G.audio.play(R.theme.sounds[e.type], e.type === 'coin' ? 2 ** (combo / 12) : 1);
        if (e.type === 'win') G.audio.tune(G.fanfare, G.party);
        if (e.type === 'jump' || e.type === 'hop') an.sv = 5.2;
        if (e.type === 'hop' && e.last && !calm) fx.push({ t: 0 });
        if (e.type === 'spring') { cam.spring(e.y); an.sv = 7.5; springs[e.index] = 1; }
        if (e.type === 'land') an.sv = -2.5 - 5 * e.power;
        if (e.type === 'skid') an.skid = .16;
        if (e.type === 'stomp') { an.sv = 4; shake = .5; const q = s.enemies[e.index]; corpses.push({ x: q.x + q.w / 2, y: q.y + q.h, dir: e.dir, life: .35, kind: q.fly ? 'flyer' : 'enemy' }); }
        if (e.type === 'bump' || e.type === 'sprout') bumps[e.index] = 1;
        if (e.type === 'right' && !calm) fx.push({ t: 0 });
        if (e.type === 'grow') an.sv = 6;
        if (e.type === 'right' || e.type === 'wrong') an.hurt = tuneSafe; // vuelve de la pregunta a salvo un momento
        if (e.type === 'carry') trail = { x: e.x, y: e.y };
        if (e.type === 'hurt') { shake = .6; an.hurt = tuneSafe; }
        if (e.type === 'break') shake = .4;
        if (e.type === 'die') { shake = 1; if (!calm) iris = 1; }
        if (e.type === 'spawn') { cam.reset(); scenery.jump(); an.sq = -.25; an.sv = 0; an.lean = 0; }
      },

      draw(s, a, dt, tune, menu) {
        // Al girar el móvil o volver a la aplicación, iOS cambia el tamaño sin avisar o avisa antes de tiempo: se mira en cada fotograma.
        if (canvas.clientWidth && (canvas.clientWidth !== cw || canvas.clientHeight !== ch)) R.resize();
        t += dt; comboT -= dt; const p = s.player;
        const px = lerp(p.px, p.x, a) + p.w / 2, py = lerp(p.py, p.y, a) + p.h, max = tune.walkSpeed * T;

        // La cámara está en src/view/camera.js; aquí solo se le suma la sacudida.
        const spot = cam.step(dt, p, px, py, view, menu ? view.w * .14 : undefined, fight?.focus(s, px, view) ?? null), maxY = spot.rest;
        shake = Math.max(0, shake - dt * 4);
        const jit = calm ? 0 : shake * shake * 9, cx = spot.x + Math.sin(t * 83) * jit, cy = spot.y + Math.cos(t * 71) * jit;

        last = { x: cx, y: cy }; dim += (R.dim - dim) * Math.min(1, dt * 6);

        // Fondo: A es el escenario que se ve; durante un cambio, B es el siguiente y u mide el avance (src/view/backdrop.js).
        // Si el escenario que sigue a la pelea crece desde el suyo (dawn), no lo hace al acercarse, sino al vencer al enemigo.
        let mid = cx + view.w / 2; here = zoneAt(mid); hero = px - cx;
        if (dawn >= 0 && s.boss) { const z = zones[dawn], half = Math.min(BLEND, z.x1 - z.x0, zones[dawn + 1].x1 - zones[dawn + 1].x0) / 2 + 1; if (s.boss.hp > 0) mid = Math.min(mid, z.x1 - half); else if (s.boss.gone > .3 && mid > z.x0) mid = Math.max(mid, z.x1 + half); }
        const now = scenery.step(dt, mid), A = zones[now.a], B = now.b === null ? null : zones[now.b], u = now.u; shown = [A.id, B?.id]; warm();
        const kA = kit(A.id), kB = B && kit(B.id), P = (u > .5 ? kB : kA).theme.palette;
        c.setTransform(view.k, 0, 0, view.k, 0, 0);
        backdrop(kA, kB, u, cx, cy, maxY, now.grow);
        if (R.mist) mist(kB ? [[kA, 1 - ease(u)], [kB, ease(u)]] : [[kA, 1]], cx, cy, maxY);

        c.setTransform(view.k, 0, 0, view.k, -cx * view.k, -cy * view.k);
        const seen = (x, m = 130) => x > cx - m && x < cx + view.w + m;
        const at = (x, y, fn) => { c.save(); c.translate(x, y); fn(); c.restore(); };
        const lit = dawn >= 0 && s.boss?.hp <= 0 ? scenery.grown(dawn) : 0; // cuánto ha crecido el escenario del final sobre el de la pelea
        const th = x => { const i = zoneAt(x); return kit(zones[i === dawn && lit > .5 ? i + 1 : i].id).theme; }; // cada objeto usa el tema de su zona
        L.springs.forEach((_, i) => { springs[i] = Math.max(0, (springs[i] || 0) - dt * 3.5); });
        for (const i in bumps) bumps[i] = Math.max(0, bumps[i] - dt * 5);

        for (const [k, al] of [[kA, kB ? 1 - ease(u) : 1], kB && [kB, ease(u)]].filter(Boolean)) { c.globalAlpha = al; c.fillStyle = k.abyss; c.fillRect(cx - 20, L.groundY - 30, view.w + 40, view.h + 800); }
        c.globalAlpha = 1;

        // Escenario, zona a zona. Los adornos de una zona que crece reciben cuánto ha crecido (1 en las demás).
        const growth = z => scenery.grown(zones.indexOf(z) - 1);
        for (const z of zones) {
          const x0 = z === zones[0] ? -400 : z.x0, x1 = z === zones.at(-1) ? L.width + 400 : z.x1;
          if (x1 < cx || x0 > cx + view.w) continue;
          const both = lit > 0 && z === zones[dawn]; for (const [k, seen1] of both ? [[kit(z.id), 1], [kit(zones[dawn + 1].id), lit]] : [[kit(z.id), 1]]) {
          const grow = both ? 1 : growth(z), Q = k.theme.palette, mine = x => x >= x0 && x < x1;
          c.save(); c.globalAlpha = seen1; c.beginPath(); c.rect(x0, cy - 50, x1 - x0, view.h + 100); c.clip();
          for (const q of k.props) if (seen(q.x) && mine(q.x)) at(q.x, q.y, () => q.paint(c, Q, D.rng(q.seed), t, grow));
          for (const b of k.terrain) {
            if (b.box.x1 < Math.max(cx, x0) - 30 || b.box.x0 > Math.min(cx + view.w, x1) + 30) continue;
            c.fillStyle = b.fill; c.fill(b.body);
            for (const m of b.marks) if (seen(m.x, 60) && mine(m.x) && m.y < cy + view.h + 20) { m.ops ??= G.trace(m.x, m.y, x => k.theme.tiles.mark(x, Q, D.rng(m.seed))) || 0; if (m.ops) G.retrace(c, m.ops); else at(m.x, m.y, () => k.theme.tiles.mark(c, Q, D.rng(m.seed))); }
            c.save(); c.clip(b.body); c.lineWidth = 14; c.strokeStyle = Q.groundDeep + '66'; c.stroke(b.body); c.restore();
            for (const q of b.caps) if (q.x1 > cx && q.x0 < cx + view.w) {
              c.fillStyle = Q.capShade; c.fill(q.shade); c.fillStyle = Q.cap; c.fill(q.p);
              c.strokeStyle = Q.capLight; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(q.hi);
            }
          }
          c.restore();
          }
        }

        // Objetos
        const put = (x, y, fn, m) => { if (seen(x, m)) { const q = th(x); at(x, y, () => fn(q.entities, q.palette)); } };
        L.decor.forEach((d, i) => { if (!R.wait && decorAt[i] === undefined && Math.abs(p.x - d.x) < 6.5 * T) decorAt[i] = t; put(d.x, d.y, (E, Q) => E.decor?.(c, Q, d, calm ? 99 : decorAt[i] === undefined ? 0 : t - decorAt[i] + .001, calm ? 0 : t), 320); });
        put(L.goal.x, L.goal.y, (E, Q) => E.goal(c, Q, t, s.won), th(L.goal.x).goalWidth || 200);
        L.checkpoints.forEach((k, i) => { flags[i] += ((i <= s.checkpoint ? 1 : 0) - flags[i]) * Math.min(1, dt * 9); put(k.x, k.y, (E, Q) => E.checkpoint(c, Q, t, flags[i] > .02 ? flags[i] : 0)); });
        L.springs.forEach((k, i) => put(k.x, k.y, (E, Q) => E.spring(c, Q, springs[i])));
        for (const l of L.ledges) if (seen(l.x + l.w / 2, l.w)) { const q = th(l.x + l.w / 2); at(l.x, l.y, () => q.entities.ledge(c, q.palette, l.w)); }
        s.movers.forEach((m, i) => { const d = L.movers[i], x = lerp(m.px, m.x, a); if (seen(x, d.w + 20)) { const q = th(x + d.w / 2), shake = m.fall && !calm ? Math.sin(t * 60) * 1.6 : 0; at(x + shake, lerp(m.py, m.y, a), () => {
            if (d.blink) { const b = G.blinkAt(d, s.clock); return q.entities.blink(c, q.palette, d.w, d.h, calm ? 0 : t, b.k, b.on); }
            if (d.swing) return q.entities.swing(c, q.palette, d.w, d.h, calm ? 0 : t, { x: d.ax + d.w / 2 - m.x, y: d.ay - d.swing.len * T - m.y, a: G.swingAt(d, s.clock).a }); // punto del que cuelga
            (d.sink ? q.entities.sink : q.entities.mover)(c, q.palette, d.w, d.h, calm ? 0 : t, clamp(m.sink / T, 0, 1));
          }); } });
        const item = o => { if (seen(o.x)) at(lerp(o.px, o.x, a) + o.w / 2, lerp(o.py, o.y, a) + o.h / 2 - (o.grounded ? Math.abs(Math.sin(t * 9)) * 5 : 0), () => { if (o.t >= .9) c.rotate(o.dir * Math.sin(t * 9) * .12); const k = Math.min(1, .45 + o.t * .7); c.scale(k, k); D.glow(c, 0, 0, 64, '255,255,255', .5); D.badge(c, 0, 0, 22, 1 + Math.sin(t * 3) * .12); }); };
        for (const o of s.items) if (o.t < .9) item(o); // mientras asoma, detrás de la caja
        L.blocks.forEach((b, i) => { if (s.blocks[i] !== 2) put(b.x, b.y - Math.sin((bumps[i] || 0) * Math.PI) * 14, (E, Q) => b.type === 'question' ? E.box(c, Q, t, s.blocks[i] === 1) : E.brick(c, Q, t)); });
        L.coins.forEach((o, i) => { if (!s.coins[i]) put(o.x, o.y, (E, Q) => E.coin(c, Q, t, i), 40); });
        L.gems.forEach((o, i) => { if (!s.gems[i]) put(o.x, o.y, (E, Q) => E.gem(c, Q, t, i), 60); });
        for (const d of L.drops) {
          const q = G.dropAt(d, lerp(s.clock - 1 / 120, s.clock, a)); if (!q || !seen(d.x)) continue;
          if (q.phase !== 'splash') { const k = q.phase === 'warn' ? q.k * .45 : .45 + q.k * .55; D.ellipse(c, d.x, d.y1 + 3, 36 * k, 8 * k, `rgba(200,74,40,${.55 * k})`); D.ellipse(c, d.x, d.y1 + 3, 26 * k, 5 * k, `rgba(10,8,20,${.75 * k})`); } // sombra que avisa de dónde cae
          put(d.x, q.y, (E, Q) => E.drop(c, Q, t, q));
        }
        L.cannons.forEach((d, i) => {
          const o = G.ballAt(d, s.clock); put(d.x, d.y, (E, Q) => { c.scale(d.dir, 1); E.cannon(c, Q, t, o?.phase === 'warn' ? o.k : 0, o?.phase === 'fly' ? (o.x - d.x) * d.dir : 0); });
          if (o?.phase === 'fly' && s.balls[i] !== o.n) { D.ellipse(c, o.x, d.y + 2, 20, 4, 'rgba(20,16,28,.3)'); put(o.x, o.y, (E, Q) => { c.scale(d.dir, 1); E.ball(c, Q, t); }); }
        });
        L.geysers.forEach(d => { const o = G.geyserAt(d, s.clock); put(d.x, d.y, (E, Q) => E.geyser(c, Q, t, o, (d.up || G.TRAPS.geyser.up) * T), 200); });
        L.stomps.forEach(d => { const o = G.stompAt(d, s.clock); if (o) put(d.x, d.y, (E, Q) => E.stomp(c, Q, t, o), 260); });
        s.enemies.forEach((e, i) => { if (e.alive && e.egg) return put(e.x + e.w / 2, e.y + e.h, (E, Q) => E.nest(c, Q, t, e.t / G.TRAPS.nest.time)); if (e.alive) put(lerp(e.px, e.x, a) + e.w / 2, lerp(e.py, e.y, a) + e.h, (E, Q) => { c.scale(e.dir, 1); E[e.fly ? 'flyer' : 'enemy'](c, Q, e.fly ? t + i * .37 : t, false); }); });
        for (let i = corpses.length; i--;) { const q = corpses[i]; q.life -= dt; if (q.life <= 0) { corpses.splice(i, 1); continue; } put(q.x, q.y, (E, Q) => { c.globalAlpha = Math.min(1, q.life * 6); c.scale(q.dir, 1); E[q.kind](c, Q, t, true); }); }

        fight?.back(c, s, a, t, dt, px, py);
        for (const o of s.items) if (o.t >= .9) item(o);
        if (dim > .01) { // foco sobre el protagonista
          const g = c.createRadialGradient(px, py - 40, 70, px, py - 40, 520); g.addColorStop(0, 'rgba(13,11,30,0)'); g.addColorStop(1, `rgba(13,11,30,${.5 * dim})`); c.fillStyle = g; c.fillRect(cx - 40, cy - 40, view.w + 80, view.h + 80);
        }

        // Pose del protagonista
        const speed = clamp(Math.abs(p.vx) / max, 0, 1.4); an.skid -= dt; an.hurt -= dt;
        an.phase += Math.abs(p.vx) * dt / (p.big ? 32 : 24); if (speed < .05) an.phase = 0;
        an.turn += (p.facing - an.turn) * Math.min(1, dt * 20); an.lean += (clamp(p.vx / max, -1.4, 1.4) * p.facing - an.lean) * Math.min(1, dt * 12);
        if (p.big !== an.big || p.power !== an.power) { an.was = [an.big, an.power]; an.big = p.big; an.power = p.power; an.morph = calm ? 0 : .5; }
        an.morph -= dt; const [big, power] = an.morph > 0 && Math.floor(an.morph * 14) % 2 ? an.was : [p.big, p.power]; // alterna las dos figuras al cambiar
        an.size = skin.drawBig ? 1 : an.size + ((big ? 1.55 : 1) - an.size) * Math.min(1, dt * (an.morph > 0 ? 40 : 14));
        for (let q = dt; q > 0; q -= 1 / 120) { const h = Math.min(q, 1 / 120); an.sv += (-420 * an.sq - 24 * an.sv) * h; an.sq += an.sv * h; }
        const sq = clamp(an.sq + (p.grounded ? 0 : Math.min(.1, Math.abs(p.vy) / 11000)), -.35, .35);
        const pose = { theme: zones[here].id, t, phase: an.phase, speed: p.grounded ? Math.min(1.15, speed) : Math.min(1, speed) * .6, air: p.grounded ? 0 : clamp(p.vy / 700, -1, 1), lean: an.lean, blink: t % 3.1 < .11, grounded: p.grounded, big, crouch: p.crouch, cast: p.cast > 0 ? 1 : 0,
          anim: s.won ? 'win' : !p.grounded ? (p.vy < 0 ? 'jump' : 'fall') : an.skid > 0 ? 'skid' : speed > .08 ? 'run' : 'idle' };
        if (p.grounded) D.ellipse(c, px, py + 2, (big ? 36 : 24), 5, 'rgba(20,20,50,.22)');
        const ray = R.shock; // golpe de rayos X: segundos que lleva, o null (src/view/huesos.js)
        const light = th(px).light;
        if (light) { c.globalCompositeOperation = 'lighter'; D.glow(c, px, py - 34, light.radius, light.color, light.alpha); c.globalCompositeOperation = 'source-over'; }
        if (ray !== null) {
          const { was, next } = R.blow, hop = calm ? 0 : 12 * Math.sin(Math.PI * Math.min(1, ray / G.bones.time)) ** .6, jit = calm ? 0 : Math.sin(ray * 48) * 1.6, k = 1 - Math.min(1, ray / .3);
          const f = G.bones.figura(skin, was), q = G.bones.pose({ t, big: f.tipo !== 'pequeno', theme: zones[here].id }, ray, calm), tall = lerp(was.big ? 1 : 0, (next || was).big ? 1 : 0, G.bones.shrunk(ray));
          D.glow(c, px, py - lerp(38, 60, tall), lerp(84, 120, tall), '255,246,214', .3 + .35 * k); // resplandor claro: separa la silueta de los fondos oscuros
          at(px + jit, py - hop, () => { c.scale(p.facing, 1); if (G.bones.on(ray, calm, !!next)) G.bones.draw(c, skin, was, next, q, ray, calm); else { c.scale(f.z, f.z); f.draw(c, q); } });
          if (next) { an.big = next.big; an.power = next.power; an.morph = 0; an.size = skin.drawBig || !next.big ? 1 : 1.55; } // al terminar ya tiene su nuevo tamaño, sin la transformación de siempre
        } else at(px, py, () => {
          if (an.hurt > 0 && p.safe > 0) c.globalAlpha = calm ? .6 : Math.sin(t * 40) > 0 ? .3 : 1; // a salvo tras un golpe
          const turn = Math.abs(an.turn) < .25 ? .25 * p.facing : an.turn; c.scale(turn * an.size * (1 - sq * .8), an.size * (1 + sq) * (p.crouch ? .62 : 1)); if (power && !skin.drawPower) D.glow(c, 0, -52, 96, '255,214,90', .8); (power && skin.drawPower || big && skin.drawBig || skin.draw)(c, pose);
        });

        fight?.front(c, s, a, t, dt);

        // Símbolo recogido en el aire: acompaña al protagonista hasta que pisa suelo firme y se abre la pregunta
        if (s.carry.length) {
          const x = px, y = py - p.h - G.CARRY, f = Math.min(1, dt * 14); trail = trail ? { x: lerp(trail.x, x, f), y: lerp(trail.y, y, f) } : { x, y };
          at(trail.x, trail.y, () => { D.glow(c, 0, 0, 58, '255,255,255', .55); D.badge(c, 0, 0, 19, 1 + Math.sin(t * 6) * .15); });
        } else trail = null;

        // Agua en los huecos de los escenarios que la tienen, por delante de las barcas y de quien se cae
        // Con tide en el tema, baja a la vez que se va su escena ('out') o sube cuando llega ('in'). Donde navega una barca, siempre está llena.
        const ebbed = ({ id }, i) => {
          const way = kit(id).theme.tide, from = A.id === id, to = B?.id === id; if (!way || (from && (to || !B))) return 0;
          if (from) return way === 'out' ? level(u) : 0; if (to) return way === 'in' ? 1 - level(u) : 0;
          return way === (now.a > i ? 'out' : 'in') ? 1 : 0;
        };
        for (const q of holes) if (q.x1 > cx && q.x0 < cx + view.w) {
          const x = [q.x0 - 1, q.x1 + 1].find(e => th(e).entities.water); if (x === undefined) continue;
          const e = th(x), w = q.x1 - q.x0, h = cy + view.h - L.groundY + 20, i = zoneAt(x), low = L.movers.some(m => m.ay === L.groundY && Math.min(m.ax, m.bx) < q.x1 && Math.max(m.ax, m.bx) + m.w > q.x0) ? 0 : ebbed(zones[i], i) * h; if (low >= h) continue;
          at(q.x0, L.groundY, () => { if (low) { c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.translate(0, low); } e.entities.water(c, e.palette, w, h, calm ? 0 : t, s.movers.map((m, i) => ({ x: lerp(m.px, m.x, a) - q.x0, y: m.y, w: L.movers[i].w })).filter(b => b.y === L.groundY && b.x > -b.w && b.x < w)); });
        }

        // Viento: por delante de todo, solo dentro de su tramo
        for (const d of L.winds) {
          const w = G.windAt(d, s.clock), x0 = Math.max(cx, d.x0), x1 = Math.min(cx + view.w, d.x1); if (w.phase === 'calm' || x1 <= x0) continue;
          c.save(); c.beginPath(); c.rect(x0, cy, x1 - x0, view.h); c.clip(); c.translate(cx, cy); const q = th((x0 + x1) / 2); q.entities.wind(c, q.palette, view.w, L.groundY - cy, calm ? 0 : t, w.phase === 'warn' ? w.k * .3 : .3 + .7 * w.k, d.dir); c.restore();
        }

        // Partículas
        for (let i = parts.length; i--;) {
          const q = parts[i]; q.life -= dt; if (q.life <= 0) { parts.splice(i, 1); continue; }
          q.vy += q.g * dt; const drag = Math.exp(-dt * 3); q.vx *= drag; q.vy *= drag; q.x += q.vx * dt; q.y += q.vy * dt;
          const k = q.life / q.max;
          if (q.shape === 'spark') D.line(c, [[q.x, q.y], [q.x - q.vx * .05, q.y - q.vy * .05]], q.c, q.size * k); else D.circle(c, q.x, q.y, q.size * k, q.c);
        }
        for (let i = fx.length; i--;) { // ondas del símbolo al acertar
          const q = fx[i]; q.t += dt * 1.5; if (q.t >= 1) { fx.splice(i, 1); continue; }
          const r = 40 + (1 - (1 - q.t) ** 3) * 250, w = 16 * (1 - q.t), g = r * .3 * (1 - q.t);
          D.hex(c, px - g, py - 50 - g / 2, r, null, '#00c8c8', w); D.hex(c, px + g, py - 50 + g / 2, r, null, '#ff2020', w);
        }
        for (let i = beams.length; i--;) {
          const q = beams[i]; q.t += dt / .42; if (q.t >= 1) { beams.splice(i, 1); continue; } if (q.t < 0) continue;
          const k = q.t * q.t, x = lerp(q.x, px, k) + Math.sin(q.t * Math.PI) * (q.i - 3) * 26, y = lerp(q.y, py - 40, k);
          D.glow(c, x, y, 44, '255,255,255', .5); D.hex(c, x, y, 15 - 7 * q.t, q.i % 2 ? '#ff2020' : '#00c8c8', '#ffffff', 3);
        }
        if (R.debug) hitboxes(s);

        c.setTransform(view.k, 0, 0, view.k, 0, 0);
        ambient(kA, 1 - ease(u), cx, cy); if (kB) ambient(kB, ease(u), cx, cy);
        fight?.bar(c, s, view, t, dt);
        if (iris > 0) { // al empezar y al reaparecer se abre el símbolo; el control ya es tuyo mientras tanto
          iris -= dt * 2.6; const r = Math.max(1, (1 - Math.max(0, iris)) ** 2.2 * Math.hypot(view.w, view.h) * 1.25), x = px - cx, y = py - 34 - cy, w = Math.min(46, r * .14), g = r * .06;
          c.save(); c.beginPath(); c.rect(0, 0, view.w, view.h); for (let i = 6; i--;) c[i === 5 ? 'moveTo' : 'lineTo'](x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3)); c.closePath(); c.clip('evenodd');
          c.fillStyle = '#0d0b1e'; c.fillRect(0, 0, view.w, view.h); c.globalCompositeOperation = 'lighter';
          D.hex(c, x - g, y - g / 2, r + w / 2, null, '#00c8c8', w); D.hex(c, x + g, y + g / 2, r + w / 2, null, '#ff0000', w); c.restore();
        }
      }
    };
    function hitboxes(s) {
      const box = (x, y, w, h, col) => { c.strokeStyle = col; c.lineWidth = 3; c.strokeRect(x, y, w, h); }, p = s.player;
      for (let r = 0; r < L.rows; r++) for (let k = 0; k < L.cols; k++) if (L.isSolid(k, r)) box(k * T, r * T, T, T, '#ffffff66');
      L.blocks.forEach((b, i) => s.blocks[i] !== 2 && box(b.c * T, b.r * T, T, T, '#ffe600'));
      L.ledges.forEach(l => box(l.x, l.y, l.w, 4, '#fff')); s.movers.forEach((m, i) => box(m.x, m.y, L.movers[i].w, 4, '#fff'));
      s.enemies.forEach(e => e.alive && box(e.x, e.y, e.w, e.h, '#ff0040')); box(p.x, p.y, p.w, p.h, '#00ffea');
    }
    R.resize(); R.force(force); return R;
  };
})(globalThis.G ??= {});
