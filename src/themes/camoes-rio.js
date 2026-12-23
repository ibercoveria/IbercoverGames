// 6. Ríos neblinosos: atardecer dorado, sauces, la lámina de un rey antiguo y una ninfa que pasea por la orilla.
(function (G) {
  const D = G.draw, K = G.camoes;
  const willow = (c, h, s, trunk, leaf, leaf2) => {
    c.save(); c.translate(0, h); c.scale(s, s);
    c.beginPath(); c.moveTo(-22, 10); c.quadraticCurveTo(-4, -120, -14, -240); c.lineTo(16, -240); c.quadraticCurveTo(10, -120, 28, 10); c.fillStyle = trunk; c.fill();
    for (const [x, y, r] of [[-70, -250, 62], [0, -290, 78], [72, -250, 60]]) D.circle(c, x, y, r, leaf);
    for (let i = 0; i < 17; i++) { const q = (i - 8) / 8, x = q * 118, y = -300 + q * q * 62, L = 150 + (i * 37 % 64) - Math.abs(q) * 16; K.blade(c, [[x * .86, y], [x * 1.04, y + L * .34], [x * 1.1 + 5, y + L * .72], [x * 1.08 - 3, y + L + 34]], 27, i % 2 ? leaf : leaf2); }
    c.restore();
  };
  // La ninfa pasea por la orilla: melena rubia al viento, vestido blanco translúcido y un rastro de luces. Mira a la izquierda; origen en los pies. ph: paso; hurry: 0 quieta, 1 andando.
  const nymph = (c, t, ph, hurry) => {
    const skin = '#ffe3c8', skinD = '#eebb92', hair = '#f2c566', hairL = '#ffe7a6', hairD = '#d99f45', ink = '#5a3524', st = Math.sin(ph) * hurry, bob = -Math.abs(Math.cos(ph)) * 4 * hurry;
    c.save(); c.translate(0, bob);
    const f = (a, k = 0) => Math.sin(t * 2.1 - a * 1.4 + k) * (2 + a * 5), mane = (q, dy, col) => K.form(c, col, [-2, -262], // melena: una sola masa que ondea y acaba en mechones
      [44, -272, 58, -222 + dy, 84 * q, -206 + dy + f(1)], [104 * q, -194 + dy + f(1.4), 116 * q, -206 + dy + f(1.8), 142 * q, -198 + dy + f(2.2)], [124 * q, -186 + dy + f(1.8), 116 * q, -176 + dy + f(1.6), 104 * q, -174 + dy + f(1.4)],
      [120 * q, -160 + dy + f(1.7), 130 * q, -164 + dy + f(2), 146 * q, -150 + dy + f(2.4)], [126 * q, -144 + dy + f(2), 112 * q, -142 + dy + f(1.7), 98 * q, -146 + dy + f(1.4)],
      [108 * q, -126 + dy + f(1.8), 116 * q, -122 + dy + f(2), 124 * q, -100 + dy + f(2.5)], [102 * q, -106 + dy + f(2), 86 * q, -114 + dy + f(1.6), 76 * q, -126 + dy + f(1.2)],
      [78 * q, -106 + dy + f(1.6), 82 * q, -98 + dy + f(2), 80 * q, -78 + dy + f(2.3)], [54 * q, -96 + dy + f(1.4), 24, -140, 14, -190]);
    mane(1.06, 7, hairD); mane(.97, 0, hair);
    for (const [x, y, w, k] of [[58, 0, 9, 0], [50, 28, 8, .5], [40, 54, 7, 1]]) K.blade(c, [[24, -232 + y * .7], [x, -206 + y + f(.6, k)], [x + 30, -192 + y + f(1.2, k)], [x + 58, -184 + y * 1.1 + f(1.9, k)]], w, hairL);
    const leg = (k, col) => { const x = -8 + k * 34, lift = Math.max(0, Math.cos(ph) * (k === st ? 1 : -1)) * 7 * hurry; K.limb(c, [[0, -112], [k * 14 - 4, -58], [x + 4, -8 - lift]], 27, 12, col); K.form(c, col, [x + 11, -12 - lift], [x + 13, -bob - lift], [x - 20, -bob - lift], [x - 18, -8 - lift, x - 2, -9 - lift, x, -16 - lift]); };
    leg(-st, '#cf9468'); leg(st, '#e2a679');
    const a = -50 - Math.abs(st) * 14, b = 62 + Math.abs(st) * 18, w = Math.sin(t * 2) * 5; c.save(); c.globalAlpha *= .7; // falda
    K.form(c, '#fff6e2', [-22, -128], [-30, -84, a + 8, -40, a, -9 - bob], [a * .4, -2 - bob, b * .3, -4 - bob, b + w, -8 - bob], [b - 14, -52, 34, -94, 20, -130]); c.restore();
    K.blade(c, [[4, -118], [14 + st * 5, -70], [30 + w, -12 - bob]], 9, '#ecd6b0'); K.blade(c, [[-12, -116], [-20 + st * 4, -64], [-32, -12 - bob]], 7, '#ecd6b0'); K.blade(c, [[18, -118], [38, -66], [b - 8 + w, -14 - bob]], 7, '#ffffff');
    K.form(c, skin, [-9, -196], [10, -196], [12, -176], [20, -172, 22, -166], [-22, -166], [-20, -174, -10, -176]); // cuello
    K.form(c, '#fffaf0', [-20, -172], [-32, -156, -28, -140, -23, -122], [21, -122], [20, -142, 27, -156, 20, -172], [10, -162, -8, -160, -20, -172]); K.form(c, '#ecd6b0', [21, -122], [20, -142, 27, -156, 20, -172], [10, -160, 10, -140, 8, -122]); K.blade(c, [[-26, -124], [0, -120], [24, -125]], 7, '#ffcf6a');
    c.save(); c.translate(6, -164); c.rotate(st * .34 + .06); K.limb(c, [[1, -1], [6, 30], [-2, 63]], 19, 11, skinD); K.limb(c, [[-1, 0], [4, 30], [-4, 62]], 16, 8, skin); D.ellipse(c, -4, 66, 6.5, 8.5, skin); c.restore(); // brazo
    c.save(); c.translate(0, -196); c.rotate(-.03 + Math.sin(t * .9) * .025); c.translate(0, -40);
    D.circle(c, 45, -6, 15, hairD); D.circle(c, 43, -9, 12, hair); D.ellipse(c, 5, -5, 46, 43, hair); D.ellipse(c, -6, 3, 38, 36, skin); D.ellipse(c, -42, 9, 6.5, 5.5, skin); D.ellipse(c, -44, 11, 3.5, 2.6, skinD); // recogido, cara y nariz
    D.ellipse(c, 12, 17, 8, 5.5, '#ffb09a'); D.ellipse(c, -34, 18, 5.5, 5, '#ffb09a'); c.save(); c.translate(-14, 1); K.eyes(c, 14.5, 0, K.blink(t, 3) * .86, -.7, ink); c.restore(); K.blade(c, [[-37, -15], [-29, -19], [-21, -16]], 4, hairD); K.blade(c, [[-8, -16], [1, -19], [10, -14]], 4, hairD);
    K.form(c, '#dc6a72', [-28, 21], [-20, 25, -12, 21], [-16, 29, -25, 29, -28, 21]);
    K.form(c, hair, [-41, -6], [-44, -46, -8, -54, 8, -51], [44, -48, 58, -14, 44, 18], [38, 30, 28, 26, 27, 14], [28, -8, 12, -24, -10, -30], [-24, -28, -36, -20, -41, -6]); K.blade(c, [[-28, -33], [6, -40], [36, -12]], 8, hairL); K.blade(c, [[18, -26], [35, -10], [36, 14]], 5, hairD);
    for (const [x, y, q] of [[-20, -37, 6], [-3, -43, 7.5], [16, -41, 6.5], [32, -30, 5.5]]) { for (let i = 0; i < 5; i++) D.circle(c, x + Math.cos(i * 1.257) * q * .75, y + Math.sin(i * 1.257) * q * .75, q * .58, '#ffffff'); D.circle(c, x, y, q * .42, '#ffcf6a'); }
    c.restore(); c.restore();
  };
  // Va y viene despacio por la orilla, dándose la vuelta en cada extremo. Devuelve dónde está en el instante t.
  const WALK = 250, LAP = 20, path = t => { const q = ((t % (2 * LAP)) + 2 * LAP) % (2 * LAP), back = q >= LAP, f = (q % LAP) / LAP, e = WALK * (f - Math.sin(f * D.TAU) / D.TAU * .55); return { x: (back ? e : WALK - e) - WALK / 2, back, f }; };
  // Estela: cada luz nace a su paso, se queda flotando atrás, sube un poco y se apaga.
  const trail = (c, t) => {
    const STEP = .08, LIFE = 8.5; c.save(); const A = c.globalAlpha;
    for (let n = Math.floor(t / STEP), i = 0; i < LIFE / STEP; i++, n--) {
      const age = t - n * STEP, u = age / LIFE, r = q => { const v = Math.sin(n * q) * 43758.5453; return v - Math.floor(v); }, p = path(n * STEP), k = p.back ? -1 : 1, h = r(12.9);
      const x = p.x + k * (30 + r(78.2) * 60 + age * (12 + r(37.7) * 34)) + Math.sin(age * 1.1 + n) * 7, y = -24 - h * 205 - age * (3 + r(93.9) * 11) + Math.sin(age * .9 + n * 2) * 6;
      const a = Math.min(1, age * 2.5) * (1 - u) ** .8 * (.7 + .3 * Math.sin(t * 3.4 + n * 1.7)), s = (2 + r(51.3) ** 3 * 4) * (1 - u * .5);
      c.globalAlpha = A * a * .42; D.circle(c, x, y, s * 2.6, '#ffb93a'); c.globalAlpha = A * a;
      if (n % 4) D.circle(c, x, y, s, '#fffdf0'); else { const q = s * 3.6, m = s * .7; K.form(c, '#fffdf0', [x, y - q], [x + m * .4, y - m * .4, x + q, y], [x + m * .4, y + m * .4, x, y + q], [x - m * .4, y + m * .4, x - q, y], [x - m * .4, y - m * .4, x, y - q]); } // una de cada cuatro, destello
    }
    c.restore();
  };
  const stroll = (c, t) => {
    const { x, back, f } = path(t), k = back ? -1 : 1, turn = Math.min(1, f * LAP / .9), s = k * -Math.cos(turn * Math.PI), breath = .85 + Math.sin(t * .8) * .08;
    D.glow(c, x + k * 14, -134, 250, '255,241,184', .85 * breath);
    c.save(); c.translate(x, 0); c.scale(Math.abs(s) < .15 ? .15 * (Math.sign(s) || 1) : s, 1);
    c.save(); for (let i = 0; i < 3; i++) { const g = a => Math.sin(t * 1.3 - a * 1.3 + i * 1.4) * (3 + a * 7); c.globalAlpha *= .62; K.blade(c, [[12, -120 + i * 34], [70, -96 + i * 34 + g(.7)], [130, -84 + i * 26 + g(1.4)], [196 + i * 16, -96 + i * 26 + g(2.2)]], 30 - i * 5, '#fff8e4'); } c.restore(); // velos
    nymph(c, t, (back ? x : -x) / 13, .8); c.restore(); trail(c, t);
  };
  // El rey del códice, de cuerpo entero como en la lámina: sombrero con corona, armadura oscura y dorada, lanza con pendón y escudo del león. Mira a la derecha; suelo en y = 122.
  const codexKing = (c, t) => {
    const gold = '#f2b93b', goldL = '#ffdd7a', goldD = '#c48a22', steel = '#454b6b', steelL = '#6d7599', steelD = '#2f3350', red = '#d23c33', redD = '#a32a2c', green = '#2f7d5b', wine = '#b04a78', wineD = '#86345b', beard = '#5a3426', beardL = '#754634', skin = '#ffcda3', ink = '#2a1a22', br = Math.sin(t * 1.3), wv = a => Math.sin(t * 2.4 + a) * 4;
    K.form(c, '#4fa08c', [-130, 104], [130, 104], [130, 190], [-130, 190]); K.blade(c, [[-120, 142], [-60, 138], [0, 143]], 5, '#6fbba6'); K.blade(c, [[10, 160], [60, 156], [112, 161]], 5, '#6fbba6');
    // escudo y yelmo
for (const k of [-1, 1]) { // lambrequines: hojas rojas y doradas que se rizan hacia fuera
      for (const [x, y, w, col] of [[40, 34, 22, redD], [44, 4, 22, gold], [40, -28, 24, red], [22, -52, 22, gold]]) { const q = br * 1.2; K.form(c, col, [76, 6], [76 + k * x * .5, y - 24 + q, 76 + k * (x - 4), y - 16 + q, 76 + k * x, y + q], [76 + k * (x + 7), y - 3 + q, 76 + k * (x + 7), y - 13 + q, 76 + k * (x + 1), y - 13 + q], [76 + k * (x + 16), y - 18 + q, 76 + k * (x + 14), y + w * .5 + q, 76 + k * (x - 4), y + w * .5 + q], [76 + k * x * .5, y + w * .6 + q, 76 + k * 12, 14, 76, 14]); }
    } K.form(c, red, [62, -28], [58, -50, 72, -46, 76, -62], [80, -46, 94, -50, 90, -28]); K.blade(c, [[70, -30], [74, -42], [76, -54]], 6, goldL);
    K.form(c, goldD, [54, -4], [52, -40, 100, -40, 98, -4], [94, 24], [58, 24]); K.form(c, gold, [57, -6], [56, -36, 92, -38, 90, -6], [86, 20], [61, 20]); K.blade(c, [[58, -4], [78, 2], [96, -5]], 8, ink);
    c.save(); c.translate(76, 62); c.rotate(.14); K.form(c, goldD, [-40, -40], [40, -40], [42, 10, 26, 36, 0, 50], [-26, 36, -42, 10, -40, -40]); K.form(c, red, [-35, -35], [35, -35], [36, 8, 23, 31, 0, 44], [-23, 31, -36, 8, -35, -35]);
    K.limb(c, [[14, 24], [30, 14], [20, -6], [28, -20]], 6, 3, goldL); K.form(c, goldL, [-10, -8], [4, -10, 16, 2, 14, 26], [4, 30], [2, 16, -8, 16, -14, 6]); K.limb(c, [[-6, 0], [-18, 2], [-26, -6]], 8, 4, goldL); K.limb(c, [[-6, 10], [-18, 14], [-24, 10]], 8, 4, goldL); K.limb(c, [[8, 22], [0, 28], [-10, 28]], 8, 4, goldL); for (let i = 0; i < 9; i++) { const a = i * D.TAU / 9; K.form(c, gold, [-6 + Math.cos(a - .45) * 11, -14 + Math.sin(a - .45) * 11], [-6 + Math.cos(a) * 19, -14 + Math.sin(a) * 19], [-6 + Math.cos(a + .45) * 11, -14 + Math.sin(a + .45) * 11]); } D.circle(c, -6, -14, 12, gold); D.ellipse(c, -9, -14, 9.5, 9, goldL); D.ellipse(c, -17, -11, 6.5, 5, goldL); D.circle(c, -22, -13, 2.4, ink); D.circle(c, -11, -17, 2, ink); K.blade(c, [[-21, -8], [-17, -6], [-12, -8]], 2.4, ink); 
    c.restore(); // león
    // capa y piernas
    K.form(c, wineD, [-52, -30], [-88, -8, -92, 46, -84 + wv(0), 96], [-66, 88, -54, 92, -44 + wv(1), 84], [-38, 40, -34, 0, -30, -26]); K.form(c, wine, [-50, -28], [-78, -6, -84, 44, -78 + wv(0), 86], [-66, 78, -60, 84, -56 + wv(1), 78], [-52, 40, -44, 0, -30, -26]);
    for (const [pts, x] of [[[[-26, 54], [-50, 86], [-74, 126]], -76], [[[-2, 54], [22, 82], [32, 126]], 34]]) { K.limb(c, pts, 30, 17, x < 0 ? steelD : steel); D.ellipse(c, pts[1][0], pts[1][1], 14, 13, goldD); D.ellipse(c, pts[1][0] + 1, pts[1][1] - 1.5, 11, 10, gold); K.form(c, redD, [x - 11, 118], [x + 8, 118], [x + 12, 126, x + 32, 126, x + 34, 136], [x - 12, 136]); K.form(c, '#e0603f', [x - 9, 119], [x + 7, 119], [x + 10, 127, x + 28, 127, x + 31, 132], [x - 10, 132]); }
    c.save(); c.translate(0, br);
    K.form(c, steelD, [-50, -28], [22, -28], [28, 10, 20, 40, 14, 58], [-42, 58], [-48, 40, -58, 10, -50, -28]); K.form(c, steel, [-46, -26], [16, -26], [20, 10, 12, 40, 6, 56], [-38, 56], [-44, 40, -52, 10, -46, -26]);
    K.form(c, goldD, [-48, 46], [18, 46], [24, 72], [12, 80, 4, 70], [-6, 84, -16, 71], [-28, 84, -36, 70], [-46, 78, -54, 70]); K.form(c, green, [-46, 46], [16, 46], [20, 68], [11, 74, 4, 64], [-6, 77, -16, 65], [-28, 77, -36, 64], [-44, 71, -50, 66]); K.blade(c, [[-50, 47], [-16, 52], [20, 47]], 9, gold);
    for (let i = 0; i < 10; i++) { const a = i * .628 + t * .1; K.form(c, gold, [-12 + Math.cos(a - .3) * 9, 26 + Math.sin(a - .3) * 9], [-12 + Math.cos(a) * 18, 26 + Math.sin(a) * 18], [-12 + Math.cos(a + .3) * 9, 26 + Math.sin(a + .3) * 9]); } D.circle(c, -12, 26, 10.5, goldL); // sol
    D.ellipse(c, 24, -14, 15, 17, steelD); D.ellipse(c, 23, -16, 11, 12, steelL);
    K.form(c, goldD, [-60, -32], [24, -32], [32, -6], [8, 14, -10, 6], [-34, 16, -66, 0]); K.form(c, green, [-56, -32], [20, -32], [26, -8], [6, 7, -10, -1], [-34, 9, -60, -3]); for (const [x, y] of [[-40, -10], [8, -12]]) { D.circle(c, x, y, 6, gold); D.circle(c, x, y, 2.8, red); }
    // cabeza
    c.save(); c.translate(-14, -34); c.rotate(Math.sin(t * .7) * .03); c.translate(14, 34);
    K.form(c, goldD, [-58, -96], [-74, -66, -64, -40, -44, -32], [-22, -34], [-26, -96]); K.form(c, gold, [-54, -96], [-66, -66, -58, -44, -42, -38], [-26, -40], [-26, -96]); for (const y of [-72, -58, -46]) K.blade(c, [[-60, y - 3], [-48, y + 2], [-36, y - 2]], 5, goldL);
    D.ellipse(c, -8, -74, 41, 37, skin); D.ellipse(c, 21, -62, 7, 5.5, '#ffab8c'); D.ellipse(c, -30, -62, 8, 5.5, '#ffab8c');
    K.form(c, beard, [-44, -66], [-34, -56, -18, -60, 2, -58], [20, -58, 28, -60, 32, -66], [35, -44, 22, -28, 10, -16], [-8, -22, -36, -34, -44, -66]); for (const k of [-1, 1]) K.form(c, beardL, [4, -61], [4 + k * 12, -65, 4 + k * 22, -56, 4 + k * 27, -48], [4 + k * 15, -48, 4 + k * 6, -50, 4, -55]); D.ellipse(c, 4, -48, 6.5, 3, ink); D.ellipse(c, 8, -66, 8, 6, '#eda678');
    c.save(); c.translate(3, -82); K.eyes(c, 15, 0, K.blink(t, 5) * .84, .6, ink); c.restore(); for (const k of [-1, 1]) K.limb(c, [[3 + k * 7, -94], [3 + k * 16, -98], [3 + k * 26, -95]], 7, 3, beard);
    K.limb(c, [[-46, -122], [-74, -126], [-84 + wv(2) * .5, -104]], 22, 6, wine); D.circle(c, -84 + wv(2) * .5, -98, 7, gold); // cola del sombrero
    K.form(c, wineD, [-72, -100], [-60, -118, 40, -122, 50, -104], [36, -92, -56, -88, -72, -100]); K.form(c, wine, [-70, -104], [-56, -122, 36, -124, 48, -107], [30, -99, -52, -96, -70, -104]); K.form(c, wine, [-52, -110], [-52, -152, 24, -156, 28, -112]);
    K.form(c, goldD, [-52, -106], [-56, -140], [-42, -128], [-32, -148], [-20, -130], [-10, -152], [2, -130], [14, -148], [22, -128], [36, -140], [31, -108], [-10, -100, -52, -106]); K.form(c, gold, [-50, -110], [-53, -135], [-41, -124], [-32, -143], [-20, -126], [-10, -147], [2, -126], [14, -143], [22, -124], [33, -135], [29, -112], [-10, -104, -50, -110]); for (const [x, y] of [[-36, -114], [-11, -112], [14, -114]]) D.circle(c, x, y, 3.4, red);
    c.restore();
    // lanza y brazo
    K.limb(c, [[-98, -142], [-32, 8], [22, 146]], 7, 9, '#8a5230'); K.form(c, '#8f97ab', [-105, -166], [-93, -148], [-97, -138], [-107, -142]);
    K.form(c, redD, [-100, -140], [-114, -132 + wv(0), -118, -128, -124, -134 + wv(1)], [-128 + wv(1) * .5, -96], [-112, -90 + wv(0), -98, -100, -82, -102]); K.form(c, red, [-98, -138], [-112, -130 + wv(0), -116, -126, -121, -131 + wv(1)], [-122 + wv(1) * .5, -101], [-110, -95 + wv(0), -98, -105, -84, -106]);
    K.limb(c, [[-52, -18], [-72, 8], [-36, 4]], 21, 14, steelD); K.limb(c, [[-53, -20], [-70, 5], [-38, 1]], 15, 10, steel); D.ellipse(c, -54, -20, 17, 16, steelD); D.ellipse(c, -55, -22, 13, 12, steelL); D.ellipse(c, -66, 6, 8, 8, gold); D.circle(c, -35, 2, 9.5, goldD); D.circle(c, -35.5, 1, 7.5, gold);
    c.restore();
  };
  // El segundo rey de las láminas, de pie: corona sobre gorro oscuro, barba gris, armadura negra con ribetes rojos y dorados, maza, y a su lado el estandarte con yelmo y escudo de tres coronas.
  const codexKing2 = (c, t) => {
    const gold = '#f2b93b', goldL = '#ffdd7a', goldD = '#c48a22', steel = '#3d4260', steelL = '#666d92', steelD = '#282c45', red = '#d23c33', redD = '#a32a2c', green = '#3b8a55', greenD = '#28653f', blue = '#2c4f9e', blueD = '#1f3a78', blueL = '#4a72c4', skin = '#ffcda3', hair = '#a9a6b6', hairD = '#7f7c92', wood = '#8a5230', ink = '#2a1a22', br = Math.sin(t * 1.2), wv = a => Math.sin(t * 2.2 + a) * 4;
    const crown = (x, y, k, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); K.form(c, goldL, [-11, 9], [-14, -8], [-6, -1], [0, -12], [6, -1], [14, -8], [11, 9]); K.form(c, goldD, [-11, 9], [-11.6, 5], [11.6, 5], [11, 9]); c.restore(); };
    K.form(c, '#4fa08c', [-130, 104], [130, 104], [130, 190], [-130, 190]); K.blade(c, [[-120, 142], [-60, 138], [0, 143]], 5, '#6fbba6'); K.blade(c, [[10, 162], [60, 158], [112, 163]], 5, '#6fbba6');
    // estandarte
    K.limb(c, [[72, -148], [72, 0], [72, 150]], 7, 9, wood); K.form(c, '#8f97ab', [72, -170], [81, -150], [72, -142], [63, -150]); D.ellipse(c, 72, 126, 9, 6, redD);
    K.form(c, goldD, [73, -142], [44, -146 + wv(0), 22, -168 + wv(1), 2, -150 + wv(2)], [-6, -140 + wv(2.4), -8, -122 + wv(2.6), -10, -112 + wv(3)], [6, -118 + wv(2.2), 10, -130 + wv(1.8), 20, -124 + wv(1.4)], [36, -104 + wv(.8), 54, -104 + wv(.4), 73, -102]);
    K.form(c, blue, [73, -138], [44, -141 + wv(0), 24, -162 + wv(1), 7, -147 + wv(2)], [0, -140 + wv(2.4), -1, -130 + wv(2.6), -3, -122 + wv(3)], [7, -127 + wv(2.2), 13, -136 + wv(1.8), 24, -128 + wv(1.4)], [38, -109 + wv(.8), 54, -109 + wv(.4), 73, -107]); crown(48, -125 + wv(.5) * .5, 1, .06);
    // lambrequines azules y dorados, yelmo
    for (const k of [-1, 1]) for (const [x, y, w, col] of [[36, 48, 22, gold], [42, 22, 24, blueD], [40, -10, 22, gold], [38, -38, 24, blue], [22, -60, 20, gold]]) { const q = br * 1.2; K.form(c, col, [72, 6], [72 + k * x * .5, y - 24 + q, 72 + k * (x - 4), y - 16 + q, 72 + k * x, y + q], [72 + k * (x + 7), y - 3 + q, 72 + k * (x + 7), y - 13 + q, 72 + k * (x + 1), y - 13 + q], [72 + k * (x + 16), y - 18 + q, 72 + k * (x + 14), y + w * .5 + q, 72 + k * (x - 4), y + w * .5 + q], [72 + k * x * .5, y + w * .6 + q, 72 + k * 12, 14, 72, 14]); }
    K.form(c, goldD, [49, -12], [46, -50, 98, -50, 95, -12], [92, 20], [72, 30], [52, 20]); K.form(c, gold, [52, -14], [51, -46, 88, -48, 87, -14], [84, 14], [70, 22], [56, 15]); K.blade(c, [[52, -12], [73, -4], [93, -13]], 8, ink); K.blade(c, [[72, -44], [75, -30], [73, -8]], 5, goldL); for (const k of [-1, 1]) K.blade(c, [[72 + k * 18, 8], [72 + k * 12, 18], [72 + k * 3, 26]], 6, red);
    c.save(); c.translate(72, 62); c.rotate(-.42); K.form(c, goldD, [-37, -37], [37, -37], [40, 10, 24, 36, 0, 47], [-24, 36, -40, 10, -37, -37]); K.form(c, blue, [-33, -33], [33, -33], [35, 8, 21, 31, 0, 42], [-21, 31, -35, 8, -33, -33]); K.blade(c, [[-28, -26], [-30, 0], [-18, 24]], 6, blueL); c.restore(); crown(56, 42, 1, .3); crown(73, 62, 1, .3); crown(90, 82, .95, .3);
    // banda con su nombre
    K.form(c, '#f7ecd0', [6, 128], [18, 118, 28, 134, 42, 130], [44, 144], [28, 150, 18, 134, 8, 142]); K.form(c, '#d9c79c', [42, 130], [54, 120], [56, 136], [44, 144]); K.blade(c, [[14, 131], [26, 138], [38, 137]], 2.6, redD);
    // capa verde, piernas rectas, rodilleras y zapatos rojos
    K.form(c, greenD, [-50, -34], [-76, 0, -74, 34, -66 + wv(0) * .6, 62], [20 + wv(1) * .6, 62], [40, 30, 34, -10, 18, -34]); K.form(c, green, [-50, -34], [-72, 0, -70, 30, -62 + wv(0) * .6, 56], [-44, 56], [-44, 0], [-34, -34]); K.form(c, green, [18, -34], [36, -8, 38, 28, 22 + wv(1) * .6, 56], [8, 56], [10, 0]);
    for (const x of [-34, 0]) { K.limb(c, [[x, 44], [x + 1, 86], [x + (x ? -4 : 5), 130]], 30, 18, x ? steelD : steel); K.blade(c, [[x - 11, 66], [x, 74], [x + 11, 65]], 5, gold); K.blade(c, [[x - 10, 108], [x, 116], [x + 10, 107]], 5, gold); D.ellipse(c, x + 1, 90, 14.5, 12, goldD); D.ellipse(c, x + 1, 88, 12, 9.5, gold); D.ellipse(c, x - 2, 85, 5, 3.5, goldL); }
    K.form(c, redD, [-48, 124], [-28, 124], [-26, 142], [-66, 142], [-68, 134, -54, 133, -48, 124]); K.form(c, '#e0503f', [-47, 126], [-30, 126], [-29, 138], [-62, 138], [-62, 134, -52, 135, -47, 126]); K.form(c, redD, [-4, 124], [16, 124], [20, 133, 34, 134, 36, 142], [-6, 142]); K.form(c, '#e0503f', [-2, 126], [14, 126], [18, 135, 28, 134, 31, 138], [-3, 138]);
    c.save(); c.translate(0, br);
    // peto
    K.form(c, steelD, [-52, -32], [20, -32], [28, 6, 18, 34, 16, 56], [-48, 56], [-50, 34, -60, 6, -52, -32]); K.form(c, steel, [-47, -30], [14, -30], [20, 6, 11, 34, 9, 54], [-43, 54], [-45, 34, -54, 6, -47, -30]); K.blade(c, [[-40, -14], [-44, 8], [-38, 30]], 6, steelL);
    K.form(c, goldD, [-20, -34], [-12, -34], [-10, -12, 6, 0, 22, 2], [20, 18], [2, 16, -10, 8, -16, 0], [-22, 8, -34, 16, -52, 18], [-54, 2], [-38, 0, -22, -12, -20, -34]); K.form(c, red, [-18, -30], [-14, -30], [-12, -9, 4, 4, 19, 6], [18, 13], [2, 12, -10, 3, -16, -6], [-22, 3, -34, 12, -50, 13], [-51, 6], [-36, 4, -20, -9, -18, -30]); for (const [x, y] of [[-41, 10], [-27, 3], [-5, 3], [9, 9]]) D.circle(c, x, y, 2.4, goldL);
    K.blade(c, [[-52, 24], [-16, 30], [20, 48]], 12, goldD); K.blade(c, [[-50, 25], [-16, 31], [18, 47]], 7, red);
    K.form(c, goldD, [-54, 46], [-18, 54, 6, 54, 22, 46], [22, 62], [4, 70, -20, 70, -54, 62]); K.form(c, gold, [-52, 48], [-18, 56, 6, 56, 20, 48], [20, 58], [4, 66, -20, 66, -52, 58]); for (let i = 0; i < 6; i++) { const x = -48 + i * 13, y = 66 + Math.sin(i / 5 * Math.PI) * 4; K.form(c, gold, [x, y - 3], [x + 6, y + 8, x + 3, y + 13, x, y + 13], [x - 3, y + 13, x - 6, y + 8, x, y - 3]); if (i % 2) D.circle(c, x, y - 7, 3, red); } // cinto con colgantes
    K.limb(c, [[14, 46], [32, 24], [42, 2]], 6, 5, '#b9bccb'); K.limb(c, [[22, 22], [32, 28], [44, 32]], 6, 6, gold); D.circle(c, 43, 0, 6, gold); // espada al cinto
    D.ellipse(c, 24, -16, 20, 20, goldD); for (let i = 0; i < 9; i++) D.circle(c, 24 + Math.cos(i * .698) * 17, -16 + Math.sin(i * .698) * 17, 5, gold); D.circle(c, 24, -16, 13, goldL); D.circle(c, 24, -16, 9, goldD); D.circle(c, 24, -16, 5.5, gold); // rodela del hombro
    // cabeza: la misma cara redonda que el resto
    c.save(); c.translate(-14, -34); c.rotate(Math.sin(t * .7 + 1) * .03); c.translate(14, 34);
    K.form(c, hairD, [-54, -96], [-72, -70, -66, -46, -56, -34], [-46, -40, -38, -36, -28, -34], [-26, -96]); K.form(c, hair, [-52, -96], [-65, -70, -60, -52, -52, -42], [-42, -48, -36, -44, -30, -42], [-26, -96]);
    D.ellipse(c, -8, -74, 41, 37, skin); D.ellipse(c, 21, -62, 7, 5.5, '#ffab8c'); D.ellipse(c, -30, -62, 8, 5.5, '#ffab8c');
    K.form(c, hair, [-46, -72], [-36, -56, -18, -60, 2, -58], [20, -58, 28, -60, 33, -68], [38, -50, 26, -34, 14, -30], [6, -26, 0, -32, -6, -27], [-24, -28, -42, -42, -46, -72]); K.blade(c, [[-34, -52], [-26, -40], [-14, -34]], 5, hairD); K.blade(c, [[24, -50], [18, -40], [8, -34]], 5, hairD); for (const k of [-1, 1]) K.form(c, '#c9c6d3', [4, -61], [4 + k * 12, -65, 4 + k * 22, -56, 4 + k * 27, -48], [4 + k * 15, -48, 4 + k * 6, -50, 4, -55]); D.ellipse(c, 4, -47, 6.5, 3, ink); D.ellipse(c, 8, -66, 8, 6, '#eda678');
    c.save(); c.translate(3, -82); K.eyes(c, 15, 0, K.blink(t, 8) * .84, .6, ink); c.restore(); for (const k of [-1, 1]) K.limb(c, [[3 + k * 7, -95], [3 + k * 16, -99], [3 + k * 26, -95]], 7, 3, hairD);
    K.form(c, steelD, [-58, -80], [-62, -112, -44, -132, -8, -132], [26, -132, 42, -116, 40, -100], [20, -110, -26, -112, -40, -92], [-46, -82, -52, -78, -58, -80]); for (let i = 0; i < 5; i++) D.circle(c, -53 + i * 4.5 + i * i * .7, -84 - i * 6.5, 2.8, goldL); // gorro con perlas
    K.form(c, goldD, [-54, -108], [-62, -146], [-46, -136], [-38, -156], [-24, -138], [-10, -160], [4, -138], [18, -156], [26, -136], [42, -146], [36, -106], [-10, -120, -54, -108]); K.form(c, gold, [-52, -112], [-58, -141], [-45, -132], [-38, -151], [-24, -134], [-10, -155], [4, -134], [18, -151], [25, -132], [38, -141], [33, -110], [-10, -124, -52, -112]); for (const [x, y] of [[-38, -123], [-10, -128], [18, -123]]) K.form(c, steelD, [x, y - 7], [x + 5, y], [x, y + 6], [x - 5, y]);
    c.restore();
    // maza y brazo
    K.limb(c, [[-98, -84], [-99, 30], [-98, 148]], 7, 8, wood); K.limb(c, [[-98, -118], [-98, -80], [-98, -40]], 10, 13, '#8f97ab'); for (const y of [-96, -80, -64]) K.blade(c, [[-106, y], [-98, y + 3], [-90, y]], 5, goldL); D.ellipse(c, -98, -40, 10, 6, gold); K.form(c, '#b9bccb', [-98, -152], [-91, -128], [-98, -116], [-105, -128]); K.form(c, '#8f97ab', [-94, -124], [-78, -134], [-82, -120], [-78, -106], [-94, -114]); K.form(c, '#8f97ab', [-102, -124], [-116, -119], [-102, -114]); D.circle(c, -98, -119, 6, gold); D.circle(c, -98, 146, 5, gold);
    K.limb(c, [[-52, -20], [-76, 6], [-94, 4]], 22, 14, steelD); K.limb(c, [[-53, -22], [-75, 3], [-92, 1]], 16, 10, steel); D.ellipse(c, -55, -22, 16, 15, goldD); D.ellipse(c, -56, -24, 12.5, 11, gold); K.limb(c, [[-78, 5], [-86, 4]], 17, 15, gold); D.circle(c, -98, 3, 10, redD); D.circle(c, -98.5, 2, 8, '#b9bccb');
    c.restore();
  };
  const plate = (c, t, two) => { // hoja de pergamino con doble filete rojo; se mece un poco
    c.rotate(-.05 + Math.sin(t * .7) * .012); c.scale(1.22, 1.22); D.round(c, -74, -100, 156, 214, 5, '#b98546'); D.round(c, -80, -106, 156, 214, 5, '#fff3d6'); D.round(c, -66, -92, 128, 186, 2, '#f1dfb4');
    for (const [x, y, w, h] of [[-64, -106, 1.6, 214], [58.4, -106, 1.6, 214], [-80, -90, 156, 1.6], [-80, 90, 156, 1.6]]) { c.fillStyle = '#c4564a'; c.fillRect(x, y, w, h); }
    c.save(); c.beginPath(); c.rect(-61, -87, 118, 176); c.clip(); c.translate(-1, 6); c.scale(.5, .5); (two ? codexKing2 : codexKing)(c, t); c.restore();
  };
  // Una lámina sale mojada del agua, flota un rato y sube despacio hasta deshacerse en la luz. y0: línea del agua. q: segundos desde que empezó a salir.
  const CYCLE = 26, ease = u => u * u * (3 - 2 * u), surface = (c, t, q, y0, two) => {
    const calm = q === 6, off = two ? 11 : 3, up = ease(Math.min(1, q / 3.4)), go = Math.max(0, q - 8.5) / 6.5; if (go >= 1) return;
    const wet = calm ? 0 : Math.max(0, 1 - Math.max(0, q - 2) / 5), y = y0 + 150 - up * 340 - go * go * 250 + Math.sin(t * 1.2 + off) * 6 * up, A = c.globalAlpha, tilt = (1 - up) * (two ? -.16 : .16) + Math.sin(t * .9 + off) * .025;
    const ring = (x, k, W) => { if (k <= 0 || k >= 1) return; c.globalAlpha = A * (1 - k) * .9; for (const s of [-1, 1]) K.blade(c, [[x - W * (.4 + k), y0 + 4], [x, y0 + 4 + s * (5 + k * 9)], [x + W * (.4 + k), y0 + 4]], 5 - k * 3, '#fffbe0'); c.globalAlpha = A; };
    if (q < 5) for (let i = 0; i < 4; i++) ring(0, (q - i * .8) / 2, 105); // ondas al romper el agua
    c.save(); c.beginPath(); c.rect(-260, y0 - 1200, 520, 1200); c.clip();
    if (go < .6) { c.globalAlpha = A * up * (1 - go / .6) * .22; c.save(); c.translate(0, y0 + 2); c.scale(1, .1); D.circle(c, 0, 0, 90, '#7a5230'); c.restore(); }
    c.globalAlpha = A * (1 - ease(go)); c.translate(0, y); c.rotate(tilt); c.save(); plate(c, t, two); // el giro propio de la lámina queda dentro
    if (wet > 0) { const B = c.globalAlpha; c.globalAlpha = B * wet * .34; D.round(c, -80, -106, 156, 214, 5, '#5d7f86'); c.globalAlpha = B * wet * .75; // papel empapado, con brillos y gotas que resbalan
      K.blade(c, [[-66, -40], [-40, -78], [-6, -98]], 9, '#ffffff'); K.blade(c, [[-68, 0], [-20, -62], [34, -100]], 5, '#ffffff');
      for (let i = 0; i < 9; i++) { const x = -68 + i * 17, v = (t * (.22 + i % 3 * .07) + i * .37) % 1, Y = -92 + v * 190; K.limb(c, [[x, Y - 16], [x + 1, Y]], 1, 5, '#eaf8fa'); D.circle(c, x + 1, Y, 3.4, '#eaf8fa'); } c.globalAlpha = B; }
    c.restore(); c.restore();
    if (wet > 0 && up > .5) for (let i = 0; i < 9; i++) { // goteo hasta el agua
      const per = .9 + i % 3 * .25, v = ((t + i * .31) % per) / per, x = -84 + i * 21, top = Math.min(y0, y + 128), Y = top + v * v * (y0 - top) * 1.25, end = v * v * 1.25; c.globalAlpha = A * wet;
      if (end < 1) K.form(c, '#e4f6f8', [x, Y - 11], [x + 5, Y - 2, x + 4, Y + 4, x, Y + 4], [x - 4, Y + 4, x - 5, Y - 2, x, Y - 11]); else ring(x, (end - 1) / .25, 16); }
    if (go > 0) for (let i = 0; i < 14; i++) { const v = (t * .3 + i * .29) % 1; c.globalAlpha = A * Math.sin(Math.PI * v) * Math.sin(Math.PI * Math.min(1, go)) * .9; D.circle(c, -85 + i * 41 % 175, y + 130 + v * 60 - i * 13 % 40, 2.2 + i % 3, '#fffbe0'); } // luz que deja al irse
    c.globalAlpha = A;
  };
  // Las láminas salen por orden: la primera al llegar al río; la segunda, al avanzar hasta tenerla a la vista y nunca antes de que la primera lleve un rato fuera.
  // No empiezan hasta que la escena anterior ya no las tapa. Si el jugador se queda, se repiten. Todo vuelve a empezar cuando el río deja de verse unos segundos.
  const show = { from: [null, null], last: 0 };
  const sheets = (c, w, h, t, calm, view) => {
    if (t < show.last || t - show.last > 3) show.from = [null, null]; show.last = t;
    const m = c.getTransform(), W = c.canvas.width / m.a, solid = view.clear > .55; // W: ancho visible, en unidades de la capa
    (W < 1000 ? [1290, 1560] : [1370, 1780]).forEach((x, i) => K.spread(c, w, x, 200, () => {
      const X = c.getTransform().e / m.a, F = show.from;
      if (F[i] === null && solid && X > 0 && X < W * (i ? .86 : .95) && (!i || (F[0] !== null && t - F[0] > 6))) F[i] = t;
      if (calm) surface(c, t, 6, h - 46, i > 0); else if (F[i] !== null) surface(c, t, (t - F[i]) % CYCLE, h - 46, i > 0);
    }));
  };
  G.registerTheme('camoes-rio', {
    name: 'Ríos neblinosos', defaultSkin: 'camoes', tide: 'out', entities: { ...K.entities,
      ledge(c, P, w) { D.round(c, 0, 0, w, 22, 11, P.ledgeDark); D.round(c, 0, -3, w, 18, 9, P.ledge); D.round(c, 10, 1, w - 20, 4, 2, P.ledgeLight); for (const x of [10, w - 10]) { D.circle(c, x, 5, 7, P.ledgeLight); D.circle(c, x, 5, 3.5, P.ledgeDark); } },
      mover(c, P, w, h) { // barca de remos: proa y popa levantadas, banco, remo y farol. Se pisa en y = 0
        const m = w / 2;
        K.limb(c, [[w - 12, -30], [w - 34, 8], [w - 58, 50]], 6, 5, '#f0c48a'); K.blade(c, [[w - 48, 34], [w - 60, 54], [w - 68, 72]], 17, '#f0c48a'); // remo
        K.form(c, P.moverDark, [-32, -42], [-20, -12, 0, 0, 24, 0], [w - 24, 0], [w, 0, w + 20, -12, w + 32, -42], [w + 40, -8, w + 8, h + 20, w - 34, h + 22], [34, h + 22], [-8, h + 20, -40, -8, -32, -42]);
        K.form(c, P.mover, [-32, -42], [-20, -12, 0, -2, 24, -2], [w - 24, -2], [w, -2, w + 20, -12, w + 32, -42], [w + 35, -14, w + 10, 9, w - 20, 9], [20, 9], [-10, 9, -35, -14, -32, -42]); // borda
        K.blade(c, [[-26, -22], [0, 1], [m, 1.5], [w, 1], [w + 26, -22]], 5, P.moverLight); K.blade(c, [[-6, 14], [m, 19], [w + 6, 14]], 4, '#5f2c1c'); for (const x of [26, m, w - 26]) D.circle(c, x, 13, 2.6, P.moverLight);
        for (const k of [0, 1]) D.circle(c, k ? w + 32 : -32, -43, 6.5, P.moverLight);
        D.glow(c, -31, -20, 46, '255,214,120', .55); K.limb(c, [[-32, -40], [-32, -34]], 3, 3, '#5f2c1c'); D.round(c, -39, -35, 14, 20, 4, '#5f2c1c'); D.round(c, -36, -32, 8, 14, 3, '#ffe08a'); // farol
      },
      water: K.water(['#dcaa58', '#a97a3c', '#f6d490', '#fff6dc']),
      enemy(c, P, t, dead) { // sapo
        const s = Math.sin(t * 9); if (!dead) for (const k of [-1, 1]) D.ellipse(c, k * 17 + s * k * 3, -4 - Math.max(0, s * k) * 4, 11, 5, '#2e6b34');
        c.scale(1 + s * .03, dead ? .35 : 1 - s * .035); D.ellipse(c, 0, -20, 28, 18, '#3f8a3f'); D.ellipse(c, 0, -23, 26, 16, '#74c04f'); D.ellipse(c, 6, -15, 18, 9, '#dff2a8');
        for (const x of [4, 18]) D.circle(c, x, -38, 9, '#74c04f'); K.face(c, 5, -38, P.ink, 13); for (const [x, y] of [[-14, -28], [-19, -20], [-7, -33]]) D.circle(c, x, y, 3, '#3f8a3f'); K.blade(c, [[-3, -21], [10, -16], [25, -22]], 3.8, P.ink);
      } },
    palette: {
      ink: '#1d2b45', sky: ['#f0a45c', '#ffcf86', '#fff0cc'], abyss: '150,92,58',
      ground: '#9a6a48', groundDeep: '#4a3138', groundMark: '#c4915f', cap: '#a9b84a', capLight: '#f0ea8e', capShade: '#66752f',
      ledge: '#b0764a', ledgeDark: '#6b4030', ledgeLight: '#e6b98a', mover: '#e08a4a', moverDark: '#8a4526', moverLight: '#ffd0a0',
      check: '#ff7fa8', post: '#fff7ee', goal: '#ffcf3f', goalAlt: '#ff8ac0', spring: '#ff8ac0', springDark: '#b04a80'
    },
    tiles: { radius: 26, scallop: 30, capDepth: 24, mark(c, P, rnd) { D.ellipse(c, 0, 0, 14 + rnd() * 16, 8 + rnd() * 6, P.groundMark + '66', rnd() * .6 - .3); } },
    air: K.air('#ffe9c0c8'),
    layers: [
      { parallax: .05, fill: '#f2bd78', paint(c, w, h) {
        K.wrap(c, w, 1130, () => { D.glow(c, 0, 440, 330, '255,250,210', .95); D.circle(c, 0, 440, 56, '#fffbe0'); });
        for (const [x, W, H] of [[200, 380, 210], [700, 460, 170], [1450, 440, 220], [1780, 380, 190]]) K.wrap(c, w, x, () => D.ellipse(c, 0, h, W, H, '#eab27c'));
        K.mist(c, w, h - 230, 230, '255,244,214', .85);
      } },
      { parallax: .12, shift: 736, fill: '#eebb6c', paint(c, w, h) {
        for (const [x, s] of [[120, 1], [640, .8], [1080, 1.1], [1700, .9]]) K.wrap(c, w, x, () => willow(c, h - 40, s, '#b98a5a', '#d3b06a', '#e2c47e'));
        c.fillStyle = '#f2c274'; c.fillRect(0, h - 78, w, 90); for (let i = 0; i < 34; i++) K.glint(c, i * 131 % (w - 90), h - 68 + i * 17 % 60, 54 + i * 23 % 40, 3.4, i % 3 ? '#ffe6ae' : '#fffbe0');
        K.mist(c, w, h - 150, 130, '255,248,224', .5);
      }, live(c, w, h, t, calm, view) { sheets(c, w, h, t, calm, view); K.spread(c, w, 1080, 460, () => { c.translate(0, h - 66); c.scale(1.1, 1.1); stroll(c, t); }); } },
      { parallax: .2, shift: 1145, fill: '#8a7a3a', floor: K.scatter(31, 170, ['#7a6b31', '#9a8a45', '#ad9c52', '#b98a5a', '#d0a673'], (P, x, y, s, r, i) => { if (i % 6 === 5) { K.oval(P[3], x, y, 17 * s, 8 * s); K.oval(P[4], x - 3 * s, y - 2.5 * s, 10 * s, 3.6 * s); } else K.tuft(P[i % 3], x, y, s, r); }), paint(c, w, h, rnd) {
        K.wrap(c, w, 95, () => willow(c, h, .95, '#7a5138', '#a58f3f', '#bfa64e'));
        for (let i = 0; i < 40; i++) { const x = rnd() * w, H = 50 + rnd() * 70, b = rnd() * 20 - 10; K.wrap(c, w, x, () => { K.limb(c, [[0, h + 4], [b * .3, h - H * .5], [b, h - H - (i % 2 ? 34 : 0)]], 8, 1.5, '#8a7a3a'); if (i % 2) { c.save(); c.translate(b * 1.02, h - H - 12); c.rotate(b * .012); D.ellipse(c, 0, 0, 5.5, 15, '#8a4f2e'); D.ellipse(c, -1.6, -3, 1.6, 8, '#b07446'); c.restore(); } else K.limb(c, [[0, h + 4], [-b * .6 - 6, h - H * .4], [-b * 1.6 - 16, h - H * .62]], 8, 1, '#8a7a3a'); }); }
        c.fillStyle = '#8a7a3a'; c.fillRect(0, h - 18, w, 24); K.mist(c, w, h - 100, 110, '255,240,206', .4);
      } }
    ],
    props: [
      { every: 3, paint(c, P, rnd, t) { for (const k of [-1, 0, 1]) { const b = Math.sin(t * 1.4 + k) * 3, H = 48 + rnd() * 24 - Math.abs(k) * 10; K.limb(c, [[k * 7, 2], [k * 8, -H * .5], [k * 12 + b, -H - 18]], 6.5, 1.5, '#7f8a3a'); D.ellipse(c, k * 12.2 + b, -H - 5, 4.6, 12, '#b5683c', k * .08); K.limb(c, [[k * 7, 2], [k * 16 + 3, -H * .35], [k * 24 + 8 + b, -H * .5]], 6, 1, '#98a548'); } } },
      { every: 5, paint(c, P, rnd, t) { const H = 26 + rnd() * 14, b = Math.sin(t * 1.6 + H) * 3; K.limb(c, [[0, 2], [-2, -H * .5], [b, -H]], 6, 2.5, '#7f8a3a'); for (let i = -2; i < 3; i++) D.ellipse(c, b + i * 6, -H - 5 + Math.abs(i) * 2, 5, 11, i % 2 ? '#ffc2dc' : '#ff8ab8', i * .42); } }
    ],
    light: { color: '255,240,214', radius: 200, alpha: .07 },
    ambient: { count: 22, colors: ['#fffbe0', '#ffffff', '#ffe08a'], size: 4, fall: -10, drift: 14, shape: 'circle' },
    particles: { jump: { colors: ['#ffffff', '#b9f0a0'] }, land: { colors: ['#ffffff', '#c9e8e0'] }, stomp: { colors: ['#74c04f', '#dff2a8'] } }
  });
})(globalThis.G ??= {});
