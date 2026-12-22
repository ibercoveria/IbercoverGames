// Cámara. En horizontal acompaña al jugador y se adelanta despacio hacia donde corre.
// En vertical acompaña los saltos con una curva muy suave: uno corto casi no la mueve y uno grande, un poco. Cambia de altura,
// con calma, al aterrizar bastante más arriba o abajo, y se adelanta lo justo si el jugador está a punto de salirse de la pantalla. No dibuja nada, así que se prueba en Node.
(function (G) {
  const T = G.TILE;
  const RAISE = .42, REST = .5, STAND = .6, LOW = .72; // alturas de los pies en pantalla (0 arriba, 1 abajo): cuándo sube, cuándo vuelve abajo, dónde se queda y hasta dónde deja bajar
  const CALM = .7, QUICK = .16, SPRING = .3;          // segundos que tarda en acercarse: al aterrizar, si se sale y con el muelle
  const HEAD = 78, LEAD = .15;                         // margen sobre los pies y anticipación al salirse
  const lift = rise => rise > 0 ? .5 * rise * rise / (rise + 200) : 0; // lo que sube la cámara según lo alto que está el jugador
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  G.createCamera = function (L) {
    let cam = null, up = null; // up: hasta dónde sube mientras dura el impulso de un muelle
    // Muelle sin rebote: se acerca a la meta con velocidad continua, sin tirones
    const glide = (o, key, to, time, dt) => { const w = 2 / time, x = o[key] - to, v = o['v' + key], q = (v + w * x) * dt, e = Math.exp(-w * dt); o['v' + key] = (v - w * q) * e; o[key] = to + (x + q) * e; };
    return {
      get x() { return cam?.x; },
      reset() { cam = null; up = null; },
      spring(y) { up = y - G.TUNING.springHeight * T; },
      // p: jugador; x, feet: centro y pies ya interpolados; view: { w, h }; look: desvío fijo opcional. Devuelve la esquina superior izquierda.
      // frame: punto que se quiere en el centro (la pelea final encuadra al enemigo y al jugador).
      step(dt, p, x, feet, view, look, frame = null) {
        const h = view.h, rest = L.height - h + Math.max(0, h - L.height) * .4; // posición de reposo: el suelo en su sitio
        const want = look ?? clamp(p.vx / (G.TUNING.walkSpeed * T), -1.7, 1.7) * 105 + p.facing * 40;
        const settle = f => { // altura de cámara para quien está de pie en f
          if (f - rest >= h * REST) return rest;
          if (cam && cam.goal < rest && f - cam.goal >= h * RAISE && f - cam.goal <= h * LOW) return cam.goal;
          return f - rest < h * RAISE || cam?.goal < rest ? Math.min(rest, f - h * STAND) : rest;
        };
        if (!cam) { cam = { x: x + want, look: want, y: 0, vy: 0, goal: rest, floor: feet }; cam.goal = cam.y = settle(feet); }
        const eased = () => cam.goal - lift((cam.goal < rest ? cam.floor : L.groundY) - feet);
        cam.look += (want - cam.look) * (1 - Math.exp(-dt * 1.6)); cam.x += ((frame ?? x + cam.look) - cam.x) * (1 - Math.exp(-dt * (frame === null ? cam.back = Math.min(6, (cam.back ?? 6) + dt * 3) : cam.back = 2.6)));
        let to, time = CALM;
        if (p.grounded) { up = null; cam.goal = settle(feet); cam.floor = feet; to = eased(); }
        else {
          to = eased();
          if (up !== null) { const top = up - h * .3; if (top < to) { to = top; time = SPRING; } }
          const head = feet + Math.min(0, p.vy) * LEAD - HEAD, foot = feet + Math.max(0, p.vy) * LEAD;
          if (head < Math.min(to, cam.y)) { to = head; time = Math.min(time, QUICK); }
          else if (foot - Math.max(to, cam.y) > h * .85) { to = cam.goal = Math.min(rest, foot - h * LOW); time = QUICK; }
        }
        if (p.grounded && (feet - cam.y > h * .9 || feet - HEAD < cam.y)) time = SPRING; // se ha quedado fuera al aterrizar
        glide(cam, 'y', to, time, dt);
        return { x: clamp(cam.x - view.w / 2, 0, Math.max(0, L.width - view.w)), y: Math.min(cam.y, rest), rest };
      }
    };
  };
})(globalThis.G ??= {});
