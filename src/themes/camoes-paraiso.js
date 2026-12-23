// 4 y 5. El valle seco y el paraíso: el mismo paisaje, dibujado dos veces. Al avanzar, revive.
// Se inspira en la isla que Venus prepara a los navegantes en el canto IX: limones, granadas, lirios y rosas.
(function (G) {
  const D = G.draw, K = G.camoes;
  // Todo lo que revive se dibuja con g: 0 seco, 1 florecido. Cada pieza brota en su momento (a: cuándo empieza, d: cuánto tarda).
  const part = (g, a, d) => Math.max(0, Math.min(1, (g - a) / d)), soft = q => q * q * (3 - 2 * q), pop = q => q <= 0 ? 0 : q >= 1 ? 1 : 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2; // pop: se pasa un poco y se asienta
  const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), mix = (a, b, q) => { if (q <= 0) return a; if (q >= 1) return b; const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * q))})`; };
  const chance = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // azar fijo: siempre brota igual
  const spread = K.spread;
  const once = fn => { let v; return () => v ??= fn(); }; // trazos que se calculan una vez y se reutilizan
  const FERN = once(() => [0, 1].map(odd => { const o = new Path2D(); for (let i = -3; i <= 3; i++) { if (Math.abs(i % 2) !== odd) continue; const a = -Math.PI / 2 + i * .36, L = 74 - Math.abs(i) * 7; for (let k = 1; k < 7; k++) { const q = k / 7 * L, x = Math.cos(a) * q, y = Math.sin(a) * q + Math.abs(i) * k * .9, l = 11 - k; for (const m of [-1, 1]) { const b = a + m * .9, u = x + Math.cos(b) * l, v = y + Math.sin(b) * l; o.moveTo(u + Math.cos(b) * l, v + Math.sin(b) * l); o.ellipse(u, v, l, l * .34, b, 0, D.TAU); } } } return o; }));
  const fern = (c, s, cols) => { c.save(); c.scale(s, s); FERN().forEach((o, i) => { c.fillStyle = cols[i]; c.fill(o); }); c.restore(); };
  // Árbol: el tronco seco siempre está; la copa se forma bola a bola, cada una desde su centro, y al final sale la fruta.
  const BALLS = [[-120, -290, 62, 0], [124, -284, 62, 0], [-62, -350, 72, 0], [70, -350, 74, 0], [0, -330, 80, 0], [-126, -304, 42, 1], [112, -304, 42, 1], [-62, -372, 50, 1], [58, -374, 52, 1]], UNDER = [0, 1, 2, 3, 4, 0, 1, 2, 3];
  const FRUIT = [[-150, -262], [-104, -248], [-58, -286], [-10, -276], [44, -292], [96, -252], [146, -262], [-80, -340], [24, -346], [98, -330]];
  const WOOD = once(() => { // [ramas, luz, sombra]: ramas curvas que se afinan hasta la punta
    const wood = new Path2D(), light = new Path2D(), dark = new Path2D(), limb = (o, w0, w1, ...pts) => K.ribbon(o, pts, u => w0 + (w1 - w0) * u ** .8);
    wood.moveTo(-74, 14); wood.bezierCurveTo(-44, 6, -32, -14, -29, -52); wood.bezierCurveTo(-26, -96, -36, -128, -32, -176); wood.lineTo(30, -176); wood.bezierCurveTo(24, -128, 22, -92, 30, -48); wood.bezierCurveTo(36, -16, 50, 4, 78, 14); wood.bezierCurveTo(48, 10, 36, 8, 22, 14); wood.lineTo(-20, 14); wood.bezierCurveTo(-36, 8, -52, 10, -74, 14); wood.closePath();
    limb(wood, 38, 3, [-12, -140], [-34, -196], [-86, -238], [-128, -306]); limb(wood, 32, 3, [-2, -150], [-22, -226], [-40, -290], [-72, -366]); limb(wood, 30, 3, [8, -150], [18, -230], [46, -296], [54, -376]); limb(wood, 38, 3, [12, -140], [42, -198], [96, -232], [138, -300]);
    for (const [w, ...pts] of [[13, [-72, -228], [-112, -234], [-158, -268]], [12, [-52, -210], [-74, -262], [-104, -330]], [11, [-34, -270], [-22, -318], [-20, -378]], [8, [-50, -318], [-84, -344], [-98, -372]], [11, [36, -276], [68, -318], [104, -350]], [8, [48, -320], [34, -350], [26, -384]], [13, [82, -226], [124, -226], [164, -258]], [11, [64, -214], [84, -256], [92, -308]], [7, [-104, -262], [-132, -276], [-150, -306]], [7, [116, -262], [118, -294], [112, -322]], [6, [-112, -234], [-138, -236], [-162, -230]], [6, [124, -227], [150, -224], [172, -234]]]) limb(wood, w, 1, ...pts);
    limb(light, 11, 1, [-34, -8], [-20, -60], [-22, -130], [-40, -192], [-84, -230], [-116, -282]); limb(light, 7, 1, [-12, -176], [-26, -238], [-48, -300]); limb(light, 7, 1, [34, -184], [66, -212], [104, -232]);
    limb(dark, 4, 15, [20, -168], [13, -110], [18, -54], [44, 8]); dark.ellipse(-3, -112, 8, 15, .12, 0, D.TAU);
    return [wood, light, dark];
  });
  const tree = (c, h, s, g, n, dead, live, fruit) => {
    const a = chance(n) * .24, up = soft(part(g, a, .4)), born = i => a + chance(n * 9 + UNDER[i]) * .34 + (i > 4 ? .08 : 0);
    c.save(); c.translate(0, h); c.scale(n % 2 ? s : -s, s); WOOD().forEach((o, i) => { c.fillStyle = mix(dead.wood[i], live.wood[i], up); c.fill(o); });
    BALLS.forEach(([x, y, r, top], i) => { const q = pop(part(g, born(i), .24)); if (q > 0) D.circle(c, x, y, r * q, live.crown[top]); });
    FRUIT.forEach(([x, y], i) => {
      const q = pop(part(g, a + .48 + chance(n * 17 + i) * .16, .12)); if (q <= 0) return; c.save(); c.translate(x, y); c.scale(q, q);
      if (fruit === 'limon') { D.ellipse(c, 0, 0, 11, 14, '#ffd935', .3); D.ellipse(c, -3, -4, 3, 5, '#fff6a8', .3); } else { D.circle(c, 0, 0, 13, '#e0453f'); D.circle(c, -4, -4, 4, '#ff9a86'); K.shape(c, [[-5, 10], [0, 20], [5, 10]], '#a82a34'); }
      c.restore();
    });
    c.restore();
  };
  // El rey de las Indias: un grabado a una sola tinta que se adivina en la bruma del cielo. Origen en el centro de la cara; mira a la izquierda.
  const engraving = (c, t) => {
    const ink = '#4d9099', L = (w, ...p) => K.blade(c, p, w, ink), b = Math.sin(t * .8) * 2.5, open = K.blink(t, 3); c.translate(0, Math.sin(t * 1.1) * 1.5);
    c.save(); c.globalAlpha *= .3; K.form(c, '#ffffff', [-150, 190], [-140, 110, -90, 84, -40, 66], [-52, 30, -50, -10, -48, -34], [-62, -74], [0, -108], [92, -66], [50, -30], [54, 10, 46, 40, 40, 60], [100, 74, 146, 110, 156, 190]); c.restore();
    c.globalAlpha *= .62;
    // bonete de cuatro picos
    L(6, [-50, -36], [-54, -56], [-64, -76]); L(6, [-66, -75], [-30, -98], [6, -106]); L(6, [2, -107], [50, -92], [96, -66]); L(7, [97, -67], [74, -48], [46, -36]); L(7, [-52, -35], [-4, -48], [50, -36]); L(4, [-50, -44], [-2, -58], [52, -46]); L(4, [2, -104], [10, -80], [4, -56]);
    for (let i = 0; i < 8; i++) L(3, [16 + i * 9, -90 + i * 4], [14 + i * 7, -74 + i * 3.4], [14 + i * 4.6, -56 + i * 2]);
    // cara
    L(5, [-46, -34], [-50, -10], [-44, 16]); L(5, [48, -36], [53, -14], [45, 12]); L(5, [47, -14], [60, -18], [57, 2], [46, 8]); L(3, [50, -8], [55, -8], [51, 1]);
    for (const x of [-26, 12]) { if (open > .3) { L(4.5, [x - 13, -8], [x, -19], [x + 13, -8]); L(3, [x - 11, -6], [x, 1], [x + 11, -6]); D.ellipse(c, x - 3 + Math.sin(t * .5) * 2, -9, 4.4, 6.2, ink); } else L(4.5, [x - 13, -8], [x, -2], [x + 13, -8]); L(6, [x - 15, -22], [x, -31], [x + 16, -23]); }
    L(4.5, [-12, -14], [-20, 6], [-19, 13], [-8, 14]);
    // bigote y barba larga
    L(8, [-12, 21], [-28, 20], [-42, 36]); L(8, [-8, 21], [10, 19], [28, 36]); L(4, [-20, 33], [-10, 36], [2, 33]); L(6, [-44, 14], [-50, 50], [-36, 84], [-20 + b, 122]); L(6, [46, 10], [44, 50], [22, 86], [-8 + b, 124]);
    for (const [x, y, q, e] of [[-34, 42, -36, 84], [-24, 46, -26, 100], [-13, 44, -17, 112], [-2, 46, -9, 112], [10, 44, 2, 98], [22, 42, 12, 84], [33, 34, 26, 66]]) L(4, [x, y], [x - 5, (y + e) / 2], [q + b, e]);
    // cuello alto y capa
    L(5, [44, 44], [52, 58], [46, 76]); L(6, [46, 52], [96, 72], [124, 78]); L(6, [120, 76], [92, 98], [66, 104]); L(6, [104, 88], [140, 116], [156, 188]); L(6, [-48, 62], [-96, 82], [-134, 118], [-150, 188]); L(5, [66, 104], [40, 140], [30, 190]); L(5, [-46, 74], [-66, 130], [-62, 190]);
    for (let i = 0; i < 6; i++) { L(3, [84 + i * 9, 104 + i * 4], [80 + i * 9, 128 + i * 4], [82 + i * 9, 150 + i * 4]); L(3, [-82 - i * 9, 98 + i * 6], [-84 - i * 9, 118 + i * 6], [-80 - i * 9, 140 + i * 6]); }
  };
  // Aves, con el mismo cartoon redondo que el resto. Miran a la derecha; el aleteo va con t.
  const wing = (c, x, y, W, H, k, a, b, tip) => { // ala con plumas redondeadas; k: 1 arriba, -1 abajo
    c.save(); c.translate(x, y); c.scale(1, Math.abs(k) < .12 ? .12 : k); const f = (q, col) => K.form(c, col, [W * .46 * q, 0], [W * .5 * q, -H * .5 * q, W * .15 * q, -H * .95 * q, -W * .22 * q, -H * q], [-W * .46 * q, -H * .96 * q, -W * .36 * q, -H * .78 * q], [-W * .66 * q, -H * .72 * q, -W * .48 * q, -H * .54 * q], [-W * .76 * q, -H * .44 * q, -W * .52 * q, -H * .3 * q], [-W * .7 * q, -H * .1 * q, -W * .4 * q, 0]); f(1, tip); f(.8, a); f(.52, b); c.restore();
  };
  const parrotHead = c => { D.circle(c, 0, 0, 19, '#ffc62e'); D.ellipse(c, 6, 1, 12, 11, '#ffffff'); D.ellipse(c, 6, -2, 3.8, 5.2, '#27213c'); D.circle(c, 7.3, -4, 1.5, '#ffffff'); K.form(c, '#2f8fd0', [-17, -8], [-12, -22, 6, -24, 14, -13], [4, -14, -6, -10, -17, -8]); K.form(c, '#33293f', [13, -9], [30, -10, 33, 6, 25, 16], [24, 8, 20, 5, 13, 6]); K.form(c, '#5a4b68', [14, 6], [20, 6, 22, 9], [20, 15, 13, 11]); };
  // Las dos aves tienen un solo cuerpo que pasa de posado (u = 0) a vuelo (u = 1): cambian el giro, el cuello, las patas y las alas, no el dibujo.
  const lerp = (a, b, u) => a + (b - a) * u, blend = (A, B, u) => A.map((p, i) => [lerp(p[0], B[i][0], u), lerp(p[1], B[i][1], u)]);
  // Guacamayo; mira a la derecha. Origen en las patas al estar posado. duck: 0 a 1, se agacha para tomar impulso.
  K.macaw = (c, t, u, duck = 0, f = t) => { // f: tiempo de aleteo
    const k = Math.sin(f * 12), rot = lerp(-1.02 + Math.sin(t * 1.3) * .02 + duck * .3, -.14, u), HX = 37, HY = -15, fold = 1 - Math.min(1, u * 2.5), open = Math.min(1, u * 1.8);
    if (u < 1) for (const x of [-5, 8]) K.limb(c, [[x * .6 - 2, -20 + duck * 5], [x, -8], [x + 1, 1 - u * 10]], 9 * (1 - u), 7 * (1 - u), '#6b5a62');
    c.translate(lerp(-3, 0, u), lerp(-38 + duck * 8, -30 - k * 5, u)); c.rotate(rot);
    if (open) { c.globalAlpha *= open; wing(c, 8, -8, 58 * open, 66 * open, k, '#256aac', '#2f7fd0', '#1c5488'); c.globalAlpha /= open; }
    for (const [y, e, col] of [[2, 24, '#2f7fd0'], [6, 34, '#e2574c'], [-2, 12, '#5fb4f0']]) K.limb(c, blend([[-22, y * .5], [-60, y * .8 - 4], [-98, e * .45 - 14]], [[-24, y * .5], [-66, y + 4], [-104, e]], u), 17, 5, col); // cola
    K.form(c, '#ffc62e', [-36, 4], [-28, -20, 14, -26, 38, -14], [46, 6, 14, 24, -8, 20], [-24, 18, -34, 12, -36, 4]); K.form(c, '#2f7fd0', [-37, 3], [-26, -20, 12, -26, 32, -17], [14, -8, -12, 0, -37, 3]);
    if (fold) { c.save(); c.translate(20, -9); c.scale(1, .4 + fold * .6); K.form(c, '#1f5fa8', [2, -9], [-22, -20, -56, -12, -88, 2], [-64, 10, -40, 15, -16, 14], [2, 12, 9, 0, 2, -9]); K.form(c, '#2f7fd0', [1, -8], [-20, -17, -46, -10, -68, 1], [-48, 8, -32, 11, -14, 10], [1, 9, 7, 0, 1, -8]); K.form(c, '#5fb4f0', [-1, -6], [-14, -13, -30, -8, -44, 0], [-30, 5, -20, 6, -10, 5], [0, 4, 4, -1, -1, -6]); c.restore(); } // ala plegada
    if (open) wing(c, -2, -2, 64 * open, 80 * open, k, '#2f7fd0', '#5fb4f0', '#1f5fa8');
    c.translate(HX, HY); c.rotate(-rot * lerp(1, .5, u) + Math.sin(t * 2.2) * .1 * (1 - u)); c.translate(lerp(4, 3, u), lerp(-3, -1, u)); parrotHead(c);
  };
  // Flamenco; mira a la derecha. Posado descansa sobre una pata, con el cuello en ese; origen en el pie. En vuelo estira cuello y patas.
  K.flamingo = (c, t, u, duck = 0, f = t) => {
    const pink = '#ff94b4', deep = '#f26d94', soft = '#ffc4d5', dark = '#4a2f45', k = Math.sin(f * 7.5), n = Math.sin(f * 7.5 - .8) * 5 * u, sway = Math.sin(t * 1.1) * 2 * (1 - u), fold = 1 - Math.min(1, u * 2.5), open = Math.min(1, u * 1.8), low = duck * 16;
    c.translate(0, lerp(-122 + low, -k * 7, u)); c.rotate(lerp(-.1, -.06, u));
    if (open) { c.globalAlpha *= open; wing(c, 10, -8, 70 * open, 84 * open, k, '#e2608a', deep, dark); c.globalAlpha /= open; }
    const legs = [[[[8, 14], [24 - duck * 10, 52 - low * .4], [2, 66 - low * .2]], 4], [[[-4, 14], [-4 + duck * 14, 66 - low * .5], [-12, 121 - low]], 11]]; // una recogida y la otra en el suelo
    legs.forEach(([rest, y], i) => { const q = blend(rest, [[-22, y], [-64, y + 5 - n * .4], [-108, y + 2 - n]], u), [x, Y] = q[2], a = lerp(i ? Math.PI : 2.4, 0, u); K.limb(c, q, 8, 3.6, deep); if (u < .5) D.circle(c, q[1][0], q[1][1], 4.2 * (1 - u), deep); c.save(); c.translate(x, Y); c.rotate(a); K.form(c, deep, [4, -3], [-10, -7, -20, -2], [-10, 4, 4, 3]); c.restore(); });
    K.form(c, pink, [-46, -4], [-34, -10, -26, -22, 0, -22], [28, -22, 42, -10, 40, 2], [36, 20, 4, 26, -16, 20], [-30, 16, -36, 4, -46, -4]); D.ellipse(c, 6, 11, 22, 7, soft, .06);
    const neck = blend([[24, -2], [52, -6], [50, -42], [34, -70], [44, -100 + sway], [58, -106 + sway]], [[26, -4], [48, 5], [68, 3], [84, -5 + n * .4], [98, -14 + n * .7], [108, -20 + n]], u); c.beginPath(); K.ribbon(c, neck, v => 25 - 13 * Math.min(1, v * 1.7)); c.fillStyle = pink; c.fill();
    if (fold) { c.save(); c.translate(20, -4); c.scale(1, .4 + fold * .6); K.form(c, dark, [-30, 2], [-56, -2, -70, 2, -84, 12], [-64, 14, -48, 14, -30, 10]); K.form(c, deep, [6, -10], [-20, -24, -52, -10, -74, 7], [-52, 11, -30, 18, -8, 13], [8, 9, 12, -2, 6, -10]); K.form(c, soft, [2, -8], [-16, -17, -36, -8, -52, 3], [-34, 7, -22, 10, -8, 7], [4, 4, 7, -2, 2, -8]); c.restore(); } // ala plegada
    if (open) wing(c, -4, -4, 78 * open, 100 * open, k, pink, soft, dark);
    const e = neck[5]; c.translate(e[0] + 5, e[1] - 2); c.rotate(lerp(.3, 0, u)); D.ellipse(c, 0, 0, 17, 15, pink); D.ellipse(c, 5, -3, 4.6, 5.8, '#ffffff'); D.ellipse(c, 6.2, -2.4, 2.8, 4, '#27213c'); D.circle(c, 7.2, -4.2, 1.1, '#ffffff'); K.form(c, '#fff0e4', [12, -8], [30, -8, 36, 4, 30, 15], [26, 8, 20, 8, 11, 8]); K.form(c, '#3a2a44', [29, -2], [35, 4, 34, 11, 30, 16], [27, 11, 24, 9, 22, 8], [27, 6, 29, 2, 29, -2]);
  };
  // Las aves vuelan por el cielo lejano a velocidad constante: corras, pares o vuelvas atrás, avanzan igual. SKY es cuánto las arrastra la cámara, como al cielo.
  const SKY = .05, NEAR = .36, frame = c => { const m = c.getTransform(); return { x0: m.e / m.a, W: c.canvas.width / m.a }; }; // bordes de la pantalla en medidas de la capa
  const sky = { fly: -1, pass: -1, done: false };
  const slip = (s, x0, w) => { const d = x0 - s.x0; s.x0 = x0; return d - Math.round(d / w) * w; }; // lo que se ha movido la capa desde el fotograma anterior
  const takeoff = (q, rise) => { const go = Math.max(0, q - .3); return { duck: Math.sin(Math.PI * Math.min(1, q / .42)), u: soft(Math.min(1, go / rise)), go }; }; // se agacha y salta
  // Primero el loro, que espera posado en su rama a que se le vea. Al despegar se aleja hacia el cielo y deja de depender del árbol.
  const parrot = (c, w, h, t, calm) => {
    const s = parrot, { x0, W } = frame(c); if (x0 + w < W - 1) return; // una vez por fotograma, con la última copia de la capa: las anteriores quedan por debajo de la siguiente
    const dt = t - (s.last ?? -9), HOME = 660, Y = h - 322, spots = [x0 + HOME, x0 + HOME - w]; s.last = t;
    if (dt > 1 || dt < 0) { s.seen = 0; s.gone = false; s.born = t; sky.fly = sky.pass = -1; sky.done = false; s.x0 = x0; }
    const slide = slip(s, x0, w), z = calm ? 1 : pop(part(t, s.born, .45));
    const q = sky.fly < 0 ? 0 : t - sky.fly, dip = sky.fly < 0 ? 0 : Math.sin(Math.min(q, 2) * 9) * Math.exp(-q * 2.5) * .06; // la rama cede y rebota
    for (const x of spots) if (x > -200 && x < W + 80 && z > 0) {
      c.save(); c.translate(x - x0 + 84, Y + 14); c.scale(z, z); c.rotate(-dip); K.limb(c, [[0, 6], [-50, -2], [-88, -9], [-116, -26]], 15, 2, '#7a5138'); K.limb(c, [[-84, -10], [-100, -6], [-112, -8]], 6, 1.5, '#7a5138'); K.limb(c, [[-6, 1], [-50, -5], [-90, -14]], 4, 1.5, '#a8714a');
      for (const [a, b, r] of [[-116, -28, .9], [-112, -8, .1], [-104, -20, 1.7]]) { c.save(); c.translate(a, b); c.rotate(r); K.blade(c, [[4, 0], [-9, -2], [-22, 1]], 11, '#52bd62'); c.restore(); }
      c.save(); c.rotate(dip); D.circle(c, 8, 12, 58, V.near.crown[0]); D.circle(c, 2, 2, 42, V.near.crown[1]); for (const [X, y] of [[-27, 20], [38, 4]]) { D.circle(c, X, y, 13, '#e0453f'); D.circle(c, X - 4, y - 4, 4, '#ff9a86'); K.shape(c, [[X - 5, y + 10], [X, y + 20], [X + 5, y + 10]], '#a82a34'); } c.restore(); // la rama nace dentro de la copa: el follaje tapa su arranque y solo asoma la punta
      if (sky.fly < 0) { c.translate(-84, -14); K.macaw(c, t, 0); } c.restore();
    }
    if (sky.fly < 0) {
      const x = spots.find(x => x > W * .1 && x < W * .85); if (calm || x === undefined || c.globalAlpha < .8 || (s.seen += dt) < .6) return;
      sky.fly = t; s.x = x; return;
    }
    if (s.gone) return;
    const { duck, u, go } = takeoff(q, .55), far = part(go, 0, 1.2); s.x += 230 * soft(Math.min(1, go / .7)) * Math.min(dt, .1) + slide * (NEAR + (SKY - NEAR) * far) / NEAR; if (s.x > W + 160) { s.gone = true; return; }
    const k = 1 - .3 * part(go, 0, 2.5); c.save(); c.translate(s.x - x0, Y - 44 * soft(Math.min(1, go / .9)) - 16 * Math.max(0, go - .45)); c.scale(k, k); K.macaw(c, t, u, duck, go); c.restore();
  };
  // El flamenco descansa sobre una pata en el río. Unos segundos después del loro echa a volar en sentido contrario, por detrás de los árboles de delante.
  const MID = .16, flamingo = (c, w, h, t, calm, view) => {
    const s = flamingo, { x0, W } = frame(c); if (x0 + w < W - 1) return; const dt = t - (s.last ?? -9), HOME = W < 1000 ? 635 : 830, Y = h - 42; s.last = t;
    if (dt > 1 || dt < 0) { s.born = t; s.seen = 0; s.x0 = x0; }
    const slide = slip(s, x0, w); if (sky.done) return;
    const ring = (x, q) => { if (q > 0 && q < 1) { const A = c.globalAlpha; c.globalAlpha = A * (1 - q); for (const v of [-1, 1]) K.blade(c, [[x - 14 - q * 34, Y], [x, Y + v * (3 + q * 4)], [x + 14 + q * 34, Y]], 3, '#ffffff'); c.globalAlpha = A; } }; // ondas en el agua
    if (sky.pass < 0) {
      const z = .8 * (calm ? 1 : pop(part(t, s.born, .5))), spots = [x0 + HOME, x0 + HOME - w];
      if (z > 0) for (const x of spots) if (x > -120 && x < W + 120) { ring(x - x0 + 9, t * .4 % 1); c.save(); c.translate(x - x0, Y); c.scale(-z, z); K.flamingo(c, t, 0); c.restore(); }
      const x = spots.find(x => x > W * .1 && x < W * .95); if (x !== undefined) s.seen += Math.min(.1, Math.max(0, dt));
      if (calm || x === undefined || view.clear < .9 || !(sky.fly >= 0 ? t - sky.fly > 1.4 : s.seen > 4)) return; sky.pass = t; s.x = x; s.from = x - x0; return;
    }
    const q = t - sky.pass, { duck, u, go } = takeoff(q, .9), far = part(go, .2, 1.4); s.x += slide * (MID + (SKY - MID) * far) / MID - 175 * soft(Math.min(1, go / 1.1)) * Math.min(dt, .1); if (s.x < -170) { sky.done = true; return; }
    for (const d of [0, .25]) ring(s.from + 9, (go - d) / .9);
    c.save(); c.translate(s.x - x0, Y - 98 * u - 215 * soft(Math.min(1, go / 2.6)) - Math.sin(Math.max(0, go - 2.6) * .6) * 14); c.scale(-.8, .8); K.flamingo(c, t, u, duck, go); c.restore();
  };
  const FLOORS = [
    K.scatter(21, 150, ['#6c5745', '#8d7560', '#a08a72', '#5d4a3b'], (P, x, y, s, r, i) => { if (i % 3 === 0) { K.oval(P[1], x, y, 15 * s, 7 * s, r() * .4 - .2); K.oval(P[2], x - 3 * s, y - 2 * s, 8 * s, 3 * s); } else if (i % 3 === 1) K.tuft(P[0], x, y, s * .8, r); else { const a = r() * 6; for (const k of [0, 2.2, 4.1]) { const u = x + Math.cos(a + k) * 26 * s, v = y + Math.sin(a + k) * 11 * s, W = 2.4 * s; P[3].moveTo(x - W, y); P[3].lineTo(u, v); P[3].lineTo(x + W, y + W); P[3].closePath(); } } }),
    K.scatter(22, 190, ['#27804c', '#3aa263', '#55bd72', '#fff3f6', '#ffd24d', '#ff8fa8'], (P, x, y, s, r, i) => { if (i % 5 === 4) { const o = P[i % 2 ? 3 : 5]; for (let k = 0; k < 5; k++) K.oval(o, x + Math.cos(k * 1.257) * 6 * s, y + Math.sin(k * 1.257) * 5 * s, 4.6 * s, 3.8 * s); K.oval(P[4], x, y, 3.2 * s, 2.8 * s); } else K.tuft(P[i % 3], x, y, s, r); })
  ];
  const S = { meadow: '#a08a6c', bush: ['#a58c6b', '#97795a'], front: '#7a6350', fern: ['#a8744a', '#8f6242'], mid: { wood: ['#96806a', '#ad9880', '#836e5a'] }, near: { wood: ['#6f5748', '#957a66', '#54403a'] } }; // seco
  const V = { meadow: '#66bf73', river: '#7fdcea', foam: '#ffffff', fall: '#8fe0f0', bush: ['#74cc79', '#56b86c'], front: '#2f8f58', fern: ['#57c06a', '#37a35a'], mid: { wood: ['#8f7a5e', '#ab9675', '#7a664e'], crown: ['#5fbd77', '#82d48a'] }, near: { wood: ['#7a5138', '#a8714a', '#5c3a2a'], crown: ['#2f9e54', '#52bd62'] } }; // vivo
  const DRY = { sun: '255,246,220', cloud: '#f3e6cb', hill: '#b9a78e', hill2: '#c6b69c', far: '#cdbda2', snow: '#d9cbb2', mist: '248,236,210', ...S, g: 0 };
  const sprout = (c, g, r) => { const q = pop(part(g, .25 + r * .45, .25)); c.scale(q, q); return q > 0; }; // plantas del suelo
  // El río: en seco solo hay un cauce hundido y agrietado. Al revivir, el agua brota en tres manantiales y se extiende hasta juntarse.
  const SPRINGS = [330, 930, 1530], stream = (c, w, h, g) => {
    const y = x => h - 46 + Math.sin(x / w * D.TAU * 4) * 7, W = x => 14 + 3 * Math.sin(x / w * D.TAU * 6 + 1), away = x => Math.min(...SPRINGS.map(q => { const d = Math.abs(x - q) % w; return Math.min(d, w - d); })) / 300;
    const level = x => soft(part(g, .1 + away(x) * .42, .2)), band = (k, col) => { c.beginPath(); for (let x = 0; x <= w; x += 12) c.lineTo(x, y(x) - k(x)); for (let x = w; x >= 0; x -= 12) c.lineTo(x, y(x) + k(x)); c.closePath(); c.fillStyle = col; c.fill(); };
    band(x => W(x) + 3.5, mix('#bda685', '#3f9f62', soft(g))); band(W, mix('#7d6652', '#4fae9c', soft(part(g, .3, .6)))); // orilla y lecho
    if (g < .85) { c.save(); c.globalAlpha *= 1 - part(g, .45, .4); for (let i = 0; i < 46; i++) { const x = 18 + i * 39 + chance(i + 200) * 16, v = y(x), d = W(x) - 1, m = (chance(i + 240) - .5) * 18; K.streak(c, [[x - m, v - d], [x + 4, v - 1], [x + m, v + d]], 3.4, '#4e3d33'); if (i % 2) K.streak(c, [[x + 4, v - 1], [x + 17, v + 3], [x + 31, v - 1]], 2.6, '#4e3d33'); else K.glint(c, x + 9, v - 6, 17, 2.6, '#a38a6d'); } c.restore(); } // barro cuarteado
    if (g <= .1) return;
    band(x => W(x) * level(x), V.river);
    for (let i = 0; i < 18; i++) { const x = 6 + i * 100, q = level(x + 30); if (q > .5) K.glint(c, x, y(x + 30) + (i % 3 - 1) * 4, (50 + i * 17 % 32) * q, 2.6, V.foam); }
    if (g < .8) for (const x of SPRINGS) { const k = Math.sin(Math.PI * part(g, .08, .62)); if (k <= 0) continue; // borbotones
      K.form(c, V.river, [x - 26, y(x) + 3], [x - 12, y(x) - 2, x - 11, y(x) - 34 * k, x, y(x) - 36 * k], [x + 11, y(x) - 34 * k, x + 12, y(x) - 2, x + 26, y(x) + 3]); K.blade(c, [[x - 4, y(x) - 2], [x - 5, y(x) - 16 * k], [x, y(x) - 30 * k]], 5, V.foam);
      for (let i = 0; i < 8; i++) { const v = (g * 9 + i * .29) % 1, d = (i % 2 ? 1 : -1) * (10 + chance(i + 260) * 26); D.circle(c, x + d * v, y(x) - k * (30 + 60 * v - 88 * v * v), 3.6 * (1 - v * .5), i % 3 ? V.river : V.foam); } }
  };
  // La arboleda del fondo, con el río.
  const grove = (c, w, h, g) => {
    const k = soft(g), col = n => mix(S[n], V[n], k);
    for (let i = 0; i < 12; i++) { const s = .42 + chance(i + 40) * .2; spread(c, w, i * 150, 130, () => tree(c, h - 82, s, g, i + 1, S.mid, V.mid)); }
    for (let i = 0; i < 20; i++) { const q = part(g, chance(i + 70) * .55, .3), o = i % 2; spread(c, w, i * 92, 80, () => { const r = 40 + chance(i + 90) * 28; if (q < 1) D.circle(c, 0, h - 50, r, S.bush[o]); if (q > 0) D.circle(c, 0, h - 50, r * pop(q), V.bush[o]); }); }
    c.fillStyle = col('meadow'); c.fillRect(0, h - 72, w, 78); stream(c, w, h, g);
  };
  // El jardín de delante: limoneros, granado, helechos, lirios y rosas.
  const garden = (c, w, h, g) => {
    [[210, 1, 'limon'], [800, .9, 'granada'], [1390, 1.04, 'limon']].forEach(([x, s, f], i) => spread(c, w, x, 220, () => tree(c, h, s, g, i + 21, S.near, V.near, f)));
    for (let i = 0; i < 11; i++) { const q = part(g, chance(i + 110) * .5, .3), s = .9 + chance(i + 130) * .5; spread(c, w, 60 + i * 166, 120, () => { c.translate(0, h - 6); if (q < 1) fern(c, s, S.fern); if (q > 0) fern(c, s * pop(q), V.fern); }); }
    for (let i = 0; i < 16; i++) { const q = pop(part(g, .3 + chance(i + 150) * .52, .18)); if (q > 0) spread(c, w, 20 + i * 113, 40, () => { c.translate(0, h - 38 - chance(i + 170) * 34); (i % 2 ? K.rose : K.lily)(c, 1.15 * q); }); }
    c.fillStyle = mix(S.front, V.front, soft(g)); c.fillRect(0, h - 14, w, 20);
  };
  const sun = (c, w, A) => K.wrap(c, w, 980, () => D.glow(c, 0, 400, 260, A.sun, .8)), indias = (c, w, t) => K.spread(c, w, 905, 190, () => { c.translate(0, 392); c.scale(1.15, 1.15); engraving(c, t); });
  // Montañas con la cascada: en seco queda la grieta en la roca; al revivir, el agua cae de arriba abajo.
  const range = (c, w, h, A, g, air = 1) => { // air: opacidad de la bruma, que es translúcida y no debe sumarse a la del otro escenario
    const a = c.globalAlpha;
    for (const [x, W, H, col] of [[120, 330, 330, A.hill], [560, 300, 280, A.hill2], [1330, 340, 340, A.hill], [1720, 280, 270, A.hill2], [960, 330, 200, A.far]]) K.wrap(c, w, x, () => { K.shape(c, [[-W, h + 4], [-W * .55, h - H * .55], [-W * .3, h - H * .62], [0, h - H], [W * .22, h - H * .7], [W * .5, h - H * .5], [W, h + 4]], col); K.shape(c, [[0, h - H], [W * .22, h - H * .7], [W * .1, h - H * .42], [-W * .06, h - H * .7]], A.snow); });
    K.wrap(c, w, 960, () => {
      const q = soft(part(g, 0, .3)), H = 222 * q; if (q < 1) K.streak(c, [[0, h - 196], [-7, h - 150], [5, h - 104], [-3, h - 50], [2, h]], 15, '#a8947a');
      if (q > 0) { D.round(c, -17, h - 214, 34, H, 12, V.fall); for (const x of [-8, 3]) D.round(c, x, h - 206, 5, Math.max(0, H - 16), 2, V.foam); }
    });
    c.globalAlpha = a * air; K.mist(c, w, h - 150, 160, A.mist, .8); c.globalAlpha = a;
  };
  const scene = A => [ // A = colores; las formas y posiciones no cambian entre seco y vivo
    { parallax: .1, shift: 1269, fill: A.far, paint(c, w, h) {
      sun(c, w, A);
    }, live: A.g ? (c, w, h, t) => indias(c, w, t) : undefined, grow: A.g ? (c, w, h, g, t) => { sun(c, w, A); c.globalAlpha *= soft(g); indias(c, w, t); } : undefined },
    { parallax: .1, shift: 1269, fill: A.far, paint(c, w, h) { range(c, w, h, A, A.g); }, grow: A.g ? (c, w, h, g) => { range(c, w, h, DRY, g, 1 - soft(g)); c.save(); c.globalAlpha *= soft(g); range(c, w, h, A, g); c.restore(); } : undefined },
    ...[[.16, 'meadow', grove], [.36, 'front', garden]].map(([parallax, fill, draw]) => ({ parallax, fill: A[fill], paint: (c, w, h) => draw(c, w, h, A.g), grow: A.g ? draw : undefined, live: A.g ? fill === 'front' ? parrot : flamingo : undefined, floor: fill === 'front' ? FLOORS[A.g] : undefined }))
  ];
  K.rose = (c, s) => { c.save(); c.scale(s, s); for (const [x, y, r] of [[-9, 4, 11], [9, 4, 11], [0, -6, 13]]) D.circle(c, x, y, r, '#c9283c'); D.circle(c, 0, 0, 10, '#ee4a57'); c.beginPath(); c.arc(0, 0, 5, 0, 4.4); c.strokeStyle = '#ffa3a3'; c.lineWidth = 2.6; c.stroke(); c.restore(); };
  K.lily = (c, s) => { c.save(); c.scale(s, s); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); K.shape(c, [[-3, 0], [-8, -14], [0, -27], [8, -14], [3, 0]], i % 2 ? '#ffffff' : '#ffe9ee'); c.restore(); } for (let i = 0; i < 5; i++) D.circle(c, Math.cos(i * 1.26) * 6, Math.sin(i * 1.26) * 6, 2.2, '#ffb52e'); c.restore(); };
  G.registerTheme('camoes-seco', {
    name: 'El valle seco', defaultSkin: 'camoes', entities: { ...K.entities, ledge: G.themes['camoes-rio'].entities.ledge,
      enemy(c, P, t, dead) { // caracol
        const s = Math.sin(t * 5), q = s * 2.5; c.scale(.86, dead ? .36 : .86);
        K.form(c, '#c99a5e', [-40 - q, 0], [-30, -9, -16, -13, 4, -13], [12, -14, 12, -24, 16, -32], [22, -42, 40, -38, 38, -24], [37, -14, 40, -6, 36 + q, 0]); K.form(c, '#efcf96', [2, -11], [14, -12, 14, -24, 18, -31], [23, -39, 37, -36, 35, -24], [33, -12, 24, -5, 2, -5]);
        for (const [x, d] of [[22, -3], [34, 3]]) { K.limb(c, [[x, -33], [x + d * .4, -42], [x + d + s, -50]], 6.5, 4, '#c99a5e'); D.circle(c, x + d + s, -52, 6.4, '#ffffff'); D.circle(c, x + d + s + 1.6, -51.4, 3, P.ink); K.limb(c, [[x + d + s + (d < 0 ? 4 : -4), -56], [x + d + s + (d < 0 ? -7 : 7), -61]], 5, 2.4, P.ink); }
        K.blade(c, [[25, -20], [30, -21.5], [35, -19]], 3, P.ink); // ceño y boca
        c.save(); c.translate(-10, -30); c.rotate(s * .03); D.circle(c, 0, 0, 25, '#7d4630'); D.circle(c, -1, -1.5, 22.5, '#b56b45'); c.beginPath(); K.ribbon(c, Array.from({ length: 13 }, (_, i) => { const a = i * .82 + 1.2, r = 19.5 - i * 1.5; return [Math.cos(a) * r - 1, Math.sin(a) * r - 1]; }), u => 8.5 - u * 5); c.fillStyle = '#7d4630'; c.fill(); K.blade(c, [[-17, -10], [-9, -19], [3, -20]], 5, '#dd9a6c'); c.restore(); } },
    palette: { ink: '#33262b', sky: ['#c9b79c', '#e6d6b8', '#f8ecd2'], abyss: '74,58,52', ground: '#b39a7c', groundDeep: '#5f4a42', groundMark: '#8a7058', cap: '#cbb08a', capLight: '#eedfc0', capShade: '#7d6450',
      ledge: '#a08064', ledgeDark: '#5f4636', ledgeLight: '#d9bf9c', mover: '#a08064', moverDark: '#5f4636', moverLight: '#d9bf9c', check: '#6fbf4f', goal: '#ffcf3f', goalAlt: '#ff7a3d', spring: '#6fbf4f', springDark: '#3d7a34' },
    tiles: { radius: 18, scallop: 46, capDepth: 12, mark(c, P, rnd) { let x = 0, y = -14; const p = [[0, y]]; for (let i = 0; i < 4; i++) p.push([x += rnd() * 22 - 11, y += 9]); K.streak(c, p, 8, P.groundMark); const [a, b] = p[2]; K.streak(c, [[a - 1, b - 2], [a + 9, b + 2], [a + 20, b + 12]], 6, P.groundMark); } }, // grietas
    air: K.air(DRY.cloud), layers: scene(DRY),
    props: [
      { every: 4, paint(c, P, rnd) { const s = .9 + rnd() * .4; for (const [col, x, q] of [['#94683f', -9, .9], ['#94683f', 11, .85], ['#c49355', 1, 1.15]]) { c.beginPath(); K.tuft(c, x, 3, s * q * 1.5, rnd); c.fillStyle = col; c.fill(); } } }, // mata de hierba seca
      { every: 5, paint(c, P, rnd, t) { const b = Math.sin(t * 2) * 2; K.limb(c, [[0, 2], [-2, -10], [b, -22]], 6, 2, '#5fae45'); D.ellipse(c, b + 9, -24, 10, 5, '#8fdc5f', -.5); D.ellipse(c, b - 9, -20, 10, 5, '#6fbf4f', .5); D.glow(c, 0, -20, 34, '200,255,150', .4); } } // primer brote
    ],
    ambient: { count: 16, colors: ['#a8744a', '#cba06a'], size: 5, fall: 34, drift: -44, shape: 'leaf' },
    particles: { jump: { colors: ['#eedfc0'] }, land: { colors: ['#eedfc0', '#cbb08a'] }, stomp: { colors: ['#a4683f', '#5b3a33'] } }
  });
  G.registerTheme('camoes-paraiso', {
    name: 'El paraíso', morphFrom: 'camoes-seco', entities: { enemy: G.themes['camoes-rio'].entities.enemy },
    palette: { ink: '#1d3a33', sky: ['#7fd0e6', '#c9f0e4', '#fff6d2'], abyss: '24,98,92', ground: '#a8794f', groundDeep: '#4d3a3a', groundMark: '#c99a6a', cap: '#4cc25a', capLight: '#c3f58a', capShade: '#1d8248',
      ledge: '#b0764a', ledgeDark: '#6b4030', ledgeLight: '#e6b98a', check: '#ff5a72', spring: '#ff6f91', springDark: '#b0385c' },
    tiles: { radius: 24, scallop: 26, capDepth: 24, mark(c, P, rnd) { D.ellipse(c, 0, 0, 12 + rnd() * 14, 8 + rnd() * 5, P.groundMark + '80', rnd() * .6 - .3); } },
    air: K.air('#ffffffd8'), layers: scene({ sun: '255,250,214', hill: '#8fcfae', hill2: '#a6dcb8', far: '#b9e6c4', snow: '#d5f5dc', mist: '240,255,236', ...V, g: 1 }),
    props: [
      { every: 4, paint(c, P, rnd, t, g = 1) { const H = 30 + rnd() * 18; if (!sprout(c, g, rnd())) return; const b = Math.sin(t * 1.5 + H) * 3; K.limb(c, [[0, 2], [-2, -H * .5], [b, -H]], 6.5, 2.5, '#23804a'); D.ellipse(c, 9, -H * .35, 12, 5, '#37a35a', -.5); c.translate(b, -H); K.lily(c, .85); } },
      { every: 4, paint(c, P, rnd, t, g = 1) { if (!sprout(c, g, rnd())) return; for (const [x, y, r] of [[-17, -14, 17], [17, -14, 17], [0, -26, 20]]) D.circle(c, x, y, r, '#2a9150'); for (const [x, y] of [[-18, -20], [3, -36], [19, -18]]) { c.save(); c.translate(x, y); K.rose(c, .72); c.restore(); } } }
    ],
    ambient: { count: 20, colors: ['#ffffff', '#ffb3c4', '#fff3a0'], size: 5, fall: 18, drift: -24, shape: 'leaf' },
    particles: { jump: { colors: ['#ffffff', '#c3f58a'] }, land: { colors: ['#ffffff', '#c3f58a'] }, stomp: { colors: ['#74c04f', '#dff2a8'] } }
  }, 'camoes-seco');
})(globalThis.G ??= {});
