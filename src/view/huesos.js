// Golpe «rayos X»: durante un instante el protagonista es una silueta negra con el esqueleto en blanco.
// La silueta sale del propio dibujo del personaje, así que conserva sombrero, laurel, capa, libro o pincel. Los huesos siguen sus mismas manos y pies.
// No toca la simulación: solo dibuja.
(function (G) {
  const D = G.draw, K = G.trazo, HUESO = '#fffdf6', NEGRO = '#0b0910';
  const TIEMPO = .95, LADO = 220, ALTO = 240, BASE = 200; // segundos del efecto y medidas del lienzo de la silueta
  const mid = (a, b, k = .5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  // Hueso: caña que se estrecha en el centro y dos cabezas en cada punta.
  const hueso = (c, a, b, w) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    K.form(c, HUESO, [0, -w * .8], [l * .3, -w * .34, l * .7, -w * .34, l, -w * .8], [l, w * .8], [l * .7, w * .34, l * .3, w * .34, 0, w * .8]);
    for (const x of [w * .2, l - w * .2]) for (const y of [-w * .62, w * .62]) D.circle(c, x, y, w * .72, HUESO); c.restore();
  };
  const mano = (c, [x, y], a, s) => { c.save(); c.translate(x, y); c.rotate(a); D.ellipse(c, 0, 0, 2.6 * s, 2.3 * s, HUESO); for (const q of [-.75, -.25, .25, .75]) K.limb(c, [[Math.cos(q) * 3 * s, Math.sin(q) * 3 * s], [Math.cos(q) * 7.4 * s, Math.sin(q) * 7.4 * s]], 1.9 * s, 1.3 * s, HUESO); c.restore(); };
  const pie = (c, [x, y, r], s) => { c.save(); c.translate(x, y); c.rotate(r); D.circle(c, -4 * s, -3.4 * s, 2.6 * s, HUESO); for (const i of [0, 1, 2]) K.limb(c, [[-3 * s, (-5 + i * .9) * s], [(10.5 - i * .6) * s, (-4.6 + i * 1.7) * s]], 2.3 * s, 1.3 * s, HUESO); c.restore(); };
  // Calavera a tres cuartos, como las caras. guino: en lugar de la cuenca izquierda, el mismo ojo guiñado que tiene Camões en su dibujo.
  const calavera = (c, x, y, s, boca, guino) => {
    c.save(); c.translate(x, y); c.scale(s, s);
    K.form(c, HUESO, [-15, 9 + boca], [-13, 17 + boca, -6, 22 + boca, 5, 22 + boca], [15, 22 + boca, 18, 16 + boca, 17.5, 9.5 + boca], [12, 12 + boca, -4, 12.5 + boca, -8, 9 + boca], [-10, 5 + boca * .6, -12, 4 + boca * .4, -15, 9 + boca]); // mandíbula
    for (const q of [-3, 2, 7, 12]) K.blade(c, [[q, 10.6 + boca], [q, 13], [q, 16 + boca]].map(([a, b], i) => i === 1 ? [a, 13.4 + boca] : [a, b]), 1.3, NEGRO);
    K.form(c, HUESO, [-20, -6], [-21, -24, 21, -24, 21.5, -5], [21.5, 0, 19, 2, 18, 4], [18, 9], [12, 11.5, 0, 11.5, -5, 8.5], [-6, 5, -9, 6, -13, 4], [-18, 2, -20, -1, -20, -6]);
    for (const q of [-1, 4, 9, 14]) K.blade(c, [[q, 5.4], [q, 8], [q, 11.4]], 1.4, NEGRO);
    if (guino) { c.beginPath(); c.arc(0, -6.5, 5.6, .15, Math.PI - .15); c.strokeStyle = NEGRO; c.lineWidth = 3.4; c.lineCap = 'round'; c.stroke(); } else D.ellipse(c, 0, -4.5, 5.8, 6.4, NEGRO, -.1);
    D.ellipse(c, 14.4, -4.5, 5, 6.4, NEGRO, .1); K.form(c, NEGRO, [8, -.5], [6, 2, 5.4, 4, 7.4, 4], [8, 4, 8.4, 3.4, 8.6, 3], [9.2, 4.2, 11.4, 4, 10.6, 2.4], [10, 1, 9, 0, 8, -.5]);
    c.restore();
  };
  const costillas = (c, x, y, w, h, n, esp) => { // columna, esternón y costillas que caen hacia los lados
    for (let i = 0; i < n + 1; i++) D.round(c, x - esp * .75, y + h * i / n - esp * .4, esp * 1.5, h / n * .72, esp * .4, HUESO);
    for (let i = 0; i < n; i++) { const q = y + h * (i + .3) / n, a = w * (i === n - 1 ? .76 : 1 - Math.abs(i - 1) * .06); for (const k of [-1, 1]) K.limb(c, [[x + k * esp * .3, q], [x + k * a * .62, q - h * .035], [x + k * a, q + h * .09], [x + k * a * .72, q + h * .19]], esp, esp * .5, HUESO); }
  };
  const pelvis = (c, x, y, s) => { K.form(c, HUESO, [x, y - 2 * s], [x - 5 * s, y - 6 * s, x - 11 * s, y - 5 * s, x - 10 * s, y], [x - 9 * s, y + 4 * s, x - 3 * s, y + 5 * s, x, y + 3 * s], [x + 3 * s, y + 5 * s, x + 9 * s, y + 4 * s, x + 10 * s, y], [x + 11 * s, y - 5 * s, x + 5 * s, y - 6 * s, x, y - 2 * s]); for (const k of [-1, 1]) D.ellipse(c, x + k * 4.6 * s, y + .6 * s, 1.7 * s, 1.5 * s, NEGRO); };

  // Medidas de cada esqueleto: las mismas manos y pies que usa el dibujo de cada figura. up: brazo levantado.
  // Todo son números, así que al encoger se pasa de un esqueleto a otro sin cortes.
  const FIGURAS = {
    pequeno: (up, f) => ({ hip: [-5.5, 5.5, -6], pies: f.map(([x, y, r]) => [x * .85, y, r]), pie: .82, pierna: [1.5, 1.5], caja: [1, -19.5, 9.6, 9.5, 2.3], pelvis: [1, -7.6, .66], hombros: [-9, -19, 13, -18], codos: [0, 0, 0, 0], brazo: [1.9, 1.9], mano: .78, atras: [-20, -26], delante: up ? [26, -50] : [27, -34], giro: [Math.PI + .5, up ? -1.1 : -.7], craneo: [2, -45, .88], boca: .8 }),
    grande: (up, f) => ({ hip: [-5, 6, -36], pies: f.map(([x, y, r]) => [x * 1.1, y * 1.5, r]), pie: 1.05, pierna: [2.3, 2], caja: [1, -65, 13.5, 19, 2.7], pelvis: [1, -40, 1.06], hombros: [-13, -63, 13, -63], codos: [-4, 2, up ? 5 : -1, 4], brazo: [2.1, 1.8], mano: .95, atras: [-31, -60], delante: up ? [33, -97] : [33, -64], giro: [Math.PI + .4, up ? -1.35 : -.6], craneo: [3, -86.5, .77], boca: 1 }),
    poder: (up, f) => ({ ...FIGURAS.grande(up, f), pies: f.map(([x, y, r]) => [x * 1.2, y * 1.5, r]), atras: [-36, -64], delante: up ? [37, -98] : [38, -68], craneo: [3, -96.5, .77] })
  };
  const mezcla = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : Array.isArray(a) ? a.map((v, i) => mezcla(v, b[i], k)) : Object.fromEntries(Object.keys(a).map(n => [n, mezcla(a[n], b[n], k)]));
  // simple: el pequeño, con un solo hueso por brazo y pierna y dos costillas. funda: tinta por debajo de brazos y piernas mientras cambia de tamaño.
  function esqueleto(c, J, o, simple, funda) {
    const [h1, h2, hy] = J.hip, [cx, cy, cw, ch, ce] = J.caja, [s1, t1, s2, t2] = J.hombros;
    const brazo = (s, h, d, r, tapa) => {
      const e = [(s[0] + h[0]) / 2 + d[0], (s[1] + h[1]) / 2 + d[1]]; if (tapa) K.limb(c, simple ? [s, mid(s, h), h] : [s, e, h], 8, 8, NEGRO);
      if (simple) hueso(c, s, mid(s, h, .84), J.brazo[0]); else { hueso(c, s, Math.hypot(e[0] - s[0], e[1] - s[1]) > 9 ? mid(s, e, .88) : e, J.brazo[0]); hueso(c, mid(e, h, .14), mid(e, h, .8), J.brazo[1]); } mano(c, h, r, J.mano);
    };
    brazo([s2, t2], J.delante, J.codos.slice(2), J.giro[1], funda); // el brazo del lado de la cara, al fondo
    [h1, h2].forEach((h, i) => {
      const f = J.pies[i], t = [f[0] - 1, f[1] - 5 - (simple ? 0 : 3)], k = [(h + f[0]) / 2 + 5, (hy + f[1]) / 2 - 4], a = [h, hy]; if (funda) K.limb(c, simple ? [a, mid(a, t), t] : [a, k, t], 11, 11, NEGRO);
      if (simple) hueso(c, a, t, J.pierna[0]); else { hueso(c, a, mid(a, k, .9), J.pierna[0]); hueso(c, mid(k, t, .1), t, J.pierna[1]); } if (funda) { c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); D.round(c, -10 * J.pie, -10 * J.pie, 24 * J.pie, 13 * J.pie, 6 * J.pie, NEGRO); c.restore(); } pie(c, f, J.pie);
    });
    costillas(c, cx, cy, cw, ch, simple ? 2 : 4, ce); if (simple) D.ellipse(c, cx, J.pelvis[1], 9, 6, NEGRO); pelvis(c, ...J.pelvis); if (!simple) for (const k of [-1, 1]) K.limb(c, [[cx + k * 2, cy], [cx + k * (cw - 1.5), cy - 1]], 2.8, 2, HUESO); // clavículas
    const [x, y, s] = J.craneo, cuello = cy - y - 22 * s; if (cuello > 7) D.round(c, 0, y + 20 * s, 5, 9, 2, HUESO); if (simple) D.ellipse(c, x + .5, y + 1, 22.5 * s, 24 * s, NEGRO); calavera(c, x + o.x, y + o.y, s, o.boca * J.boca, o.guino);
    brazo([s1, t1], J.atras, J.codos.slice(0, 2), J.giro[0], funda); // y el del lado de la espalda, delante
  }

  const PIES = [[[-14, 3, .25], [15, 3, -.25]], [[-12, 0, .5], [17, -1, -.55]]]; // piernas abiertas, que se agitan
  const CAMBIA = .4, LISTO = .78; // segundos entre los que el esqueleto encoge
  const hojas = [];
  // Silueta de una figura, en su propio lienzo.
  function silueta(n, draw, pose, s) {
    const v = hojas[n] ??= document.createElement('canvas'), W = Math.ceil(LADO * s), H = Math.ceil(ALTO * s), x = v.getContext('2d'), luz = D.glow;
    if (v.width !== W || v.height !== H) { v.width = W; v.height = H; } x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, H);
    x.setTransform(s, 0, 0, s, LADO / 2 * s, BASE * s); D.glow = () => {}; try { draw(x, { ...pose, theme: undefined, bones: true }); } finally { D.glow = luz; } // sin resplandores: ennegrecidos serían una mancha
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = NEGRO; x.fillRect(0, 0, W, H); return v;
  }
  // Qué dibujo, qué esqueleto y qué tamaño tiene un personaje según su estado.
  const figura = (skin, { big, power }) => power && skin.drawPower ? { draw: skin.drawPower, tipo: 'poder', z: 1 } : big && skin.drawBig ? { draw: skin.drawBig, tipo: 'grande', z: 1 } : { draw: skin.draw, tipo: 'pequeno', z: big ? 1.55 : 1 };

  G.bones = {
    time: TIEMPO, figura,
    // ¿Se ve el esqueleto en el segundo q? Si muere, entre medias asoma dos veces el personaje. Si encoge, no vuelve a verse en color hasta que ya es pequeño.
    on: (q, calm, shrink) => calm || shrink || !((q > .2 && q < .29) || (q > .47 && q < .56)),
    // Cuánto ha encogido en el segundo q, de 0 a 1, sin tirones.
    shrunk: q => { const k = Math.max(0, Math.min(1, (q - CAMBIA) / (LISTO - CAMBIA))); return k * k * (3 - 2 * k); },
    pose: (p, q, calm) => ({ t: p.t, phase: 0, speed: 0, air: calm || Math.floor(q / .09) % 2 ? .001 : -.001, lean: 0, blink: false, grounded: false, crouch: false, cast: 0, big: p.big, feet: PIES[Math.floor(q / .09) % 2 && !calm ? 1 : 0], anim: 'jump', theme: p.theme }),
    // c: con el origen entre los pies y mirando a la derecha. was, next: estado { big, power } al recibir el golpe y después de él (next, null si muere).
    draw(c, skin, was, next, pose, q, calm = false) {
      const A = figura(skin, was), B = next && figura(skin, next), k = B ? G.bones.shrunk(q) : 0, m = c.getTransform(), s = Math.min(6, Math.max(1, Math.hypot(m.a, m.b) * A.z));
      const JA = FIGURAS[A.tipo](pose.air < 0, pose.feet), JB = B && FIGURAS[B.tipo](pose.air < 0, pose.feet), J = k > 0 ? mezcla(JA, JB, k) : JA, z = B ? mezcla(A.z, B.z, k) : A.z;
      const n = calm ? 0 : Math.floor(q / .045), o = { x: n % 2 ? .7 : -.7, y: n % 3 ? 0 : -1.2, boca: calm ? 2 : n % 2 ? 1 : 4, guino: !!skin.wink };
      // La silueta que llega nace del tamaño de la cabeza que hay y crece desde ella; la que se va encoge hasta quedar tapada.
      const sombra = (i, F, sx, sy, dy, alpha = 1) => { const v = silueta(i, F.draw, { ...pose, big: F.tipo !== 'pequeno' }, s); c.save(); c.translate(0, dy); c.scale(sx, sy); c.globalAlpha *= alpha; for (const [a, b] of [[0, 0], [.7, 0], [-.7, 0], [0, .7], [0, -.7]]) c.drawImage(v, a - LADO / 2, b - BASE, LADO, ALTO); c.restore(); };
      const cabeza = J.craneo[1], otra = B && A.tipo !== B.tipo; c.save(); c.scale(z, z);
      if (k > 0 && otra) { const e = B.tipo === 'pequeno' ? mezcla(.74, 1, k) : 1; sombra(1, B, e, e, cabeza - JB.craneo[1] * e); }
      if (k < 1 || !otra) sombra(0, A, otra ? mezcla(1, B.tipo === 'pequeno' ? .58 : .8, k) : 1, otra ? cabeza / JA.craneo[1] : 1, 0, otra ? Math.min(1, (1 - k) * 6) : 1);
      esqueleto(c, J, o, (k > .5 ? B : A).tipo === 'pequeno', otra && k > 0 && k < 1); c.restore();
    }
  };
})(globalThis.G ??= {});
