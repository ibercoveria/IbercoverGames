// Luís de Camões en cartoon: laurel, gorguera, barba cobriza y el ojo derecho cerrado. Dos figuras:
//   draw     el pequeño (64 de alto): cabezón, simple, con una hoja del poema.
//   drawPower  el del superpoder: con armadura.
//   drawBig  el grande (105 de alto): esbelto, con capa larga, espada y el libro, porque ya sabe más.
// Perspectiva: miran a la derecha y se les ve la cara, así que el brazo y la pierna de ese lado están al fondo (detrás del cuerpo, en tono oscuro) y los del lado de la espalda, delante, con el hombro a la vista.
(function (G) {
  const D = G.draw;
  const C = { coat: '#2f3f86', coatDark: '#1e2a5e', coatLight: '#5268bd', gold: '#ffcb45', skin: '#ffcda3', skinD: '#eda678', hair: '#b8501f', hairD: '#86340f', red: '#c8324a', redD: '#8c1c35', ink: '#2a1630', hose: '#efe6d6', hoseD: '#c9bfae' };
  const aloft = p => p.anim === 'win' || (!p.grounded && p.air < 0);
  const closed = (c, x, y, r, w) => { c.beginPath(); c.arc(x, y, r, .15, Math.PI - .15); c.strokeStyle = C.ink; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const leaf = (c, x, y, L, a, col) => D.ellipse(c, x, y, L, L * .48, col, a);

  function mini(c, p) {
    const [f1, f2] = G.limbs.feet(p, 11), hand = aloft(p) ? [27, -50] : p.grounded ? [17 + Math.sin(p.phase) * 7 * p.speed, -13] : [27, -34], back = p.grounded ? [-15 - Math.sin(p.phase) * 8 * p.speed, -13] : [-20, -26];
    const bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 3 * p.speed + Math.sin(p.t * 2.6) * .8 : 0;
    const boot = ([x, y, r], far) => { c.save(); c.translate(x * .85, y); c.rotate(r); D.round(c, -8, -9, 18, 10, [5, 8, 4, 4], far ? '#63301a' : '#7a3b1d'); c.restore(); };
    boot(f2, true); // al fondo: pierna, y brazo con la hoja del poema
    c.save(); c.translate(...hand); c.rotate(-.2); D.round(c, -4, -16, 16, 19, 3, '#fff6dc'); for (const y of [-12, -7]) D.line(c, [[-1, y], [8, y]], '#5a6fb5', 2); c.restore();
    D.line(c, [[10, -19 - bob], hand], C.coatDark, 7); D.circle(c, hand[0], hand[1], 5.2, C.skinD);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .12);
    D.round(c, -13, -25, 27, 19, 9, C.coatDark); D.round(c, -11, -25, 25, 16, 8, C.coat); D.round(c, -12, -11, 25, 7, 4, C.red); D.circle(c, 6, -16, 2, C.gold);
    D.ellipse(c, -3, -43, 24, 21, C.hairD); D.ellipse(c, 2, -42, 22, 19.5, C.skin); D.ellipse(c, -15, -40, 4.5, 5.5, C.skinD); // cabeza
    c.beginPath(); c.moveTo(-15, -38); c.quadraticCurveTo(4, -32, 23, -36); c.quadraticCurveTo(20, -20, 6, -20); c.quadraticCurveTo(-11, -21, -15, -38); c.fillStyle = C.hair; c.fill();
    for (let i = 0; i < 5; i++) D.ellipse(c, -11 + i * 6, -22 + (i === 2 ? 1 : 0), 4.6, 4.4, i % 2 ? '#ffffff' : '#dfe5f5');
    D.line(c, [[11, -34], [2, -32]], C.hairD, 4); D.line(c, [[11, -34], [20, -33]], C.hairD, 4); if (p.anim === 'jump' || p.anim === 'win') D.ellipse(c, 11, -28.5, 3.6, 3, C.ink); else D.ellipse(c, 11, -29, 3, 1.6, C.ink); D.ellipse(c, 13, -38, 4, 3.2, C.skinD);
    closed(c, 3, -45, 4.6, 2.8); if (p.blink) D.line(c, [[13, -44], [20, -44]], C.ink, 2.8); else { D.ellipse(c, 17, -45, 5, 6.6, '#fff'); D.ellipse(c, 18.2, -44 + p.air * 2, 2.8, 4.2, C.ink); D.circle(c, 19, -46 + p.air * 2, 1.1, '#fff'); }
    c.beginPath(); c.moveTo(-25, -36); c.quadraticCurveTo(-30, -65, 0, -65); c.quadraticCurveTo(20, -65, 23, -52); c.quadraticCurveTo(6, -58, -8, -54); c.quadraticCurveTo(-15, -46, -16, -34); c.quadraticCurveTo(-22, -30, -25, -36); c.fillStyle = C.hair; c.fill();
    for (let i = 0; i < 4; i++) { const x = -18 + i * 12, y = -59 - Math.sin((i + .5) / 4 * Math.PI) * 6; leaf(c, x, y - 2, 8, -.7, '#2f9e44'); leaf(c, x + 3, y + 3, 7, .35, '#6fd04f'); }
    c.restore(); boot(f1);
    D.line(c, [[-9, -18 - bob], back], C.coat, 7); D.circle(c, -9, -18 - bob, 4.8, C.coatLight); D.circle(c, back[0], back[1], 5.2, C.skin); // delante: el brazo del lado de la espalda
  }

  function big(c, p) {
    const k = Math.min(1, p.speed * 1.3), up = Math.max(0, p.air) * 20, sway = p.speed * 26 + Math.sin(p.t * 2.4) * 2;
    const feet = G.limbs.feet(p, 17).map(([x, y, r]) => [x * 1.1, y * 1.5, r]), [f1, f2] = feet, bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 5 * p.speed + Math.sin(p.t * 2.2) : 0;
    const back = p.grounded ? (p.anim === 'win' ? [-32, -84] : [-23 - Math.sin(p.phase) * 15 * k, -38]) : [-31, -60], hand = aloft(p) ? [33, -97] : p.grounded ? [22 + Math.sin(p.phase) * 11 * k, -44] : [33, -64];
    const leg = (f, hip, col, dark) => { const kx = (hip + f[0]) / 2 + 5, ky = (-36 + f[1]) / 2 - 4; D.line(c, [[hip, -36 - bob], [kx, ky], [f[0], f[1] - 12]], col, 8.5); c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); D.round(c, -8, -21, 15, 20, 4, dark ? '#63301a' : '#7a3b1d'); D.round(c, -9, -10, 24, 11, [4, 9, 3, 3], dark ? '#63301a' : '#7a3b1d'); D.round(c, -10, -23, 19, 6, 3, '#a65a28'); c.restore(); };
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .06); // capa larga y espada, detrás
    c.beginPath(); c.moveTo(4, -69); c.quadraticCurveTo(-24 - sway * .4, -60 - up * .4, -27 - sway, -19 - up); c.quadraticCurveTo(-14 - sway * .7, -13 - up * .7, 4 - sway * .2, -20); c.closePath(); c.fillStyle = C.redD; c.fill();
    c.beginPath(); c.moveTo(4, -69); c.quadraticCurveTo(-20 - sway * .3, -58 - up * .4, -20 - sway * .9, -21 - up); c.lineTo(-9 - sway * .5, -18 - up * .6); c.quadraticCurveTo(-8, -46, 8, -62); c.closePath(); c.fillStyle = C.red; c.fill();
    D.line(c, [[-4, -39], [-34, -25]], '#aeb8cf', 4); D.line(c, [[-2, -46], [-9, -33]], C.gold, 4); c.restore();
    // al fondo: el brazo con el libro y su pierna
    c.save(); c.translate(...hand); c.rotate(p.grounded ? -.2 : -.08); D.round(c, -5, -25, 23, 29, 3, C.redD); D.round(c, -3, -23, 21, 25, 2, '#fff6dc'); D.round(c, -7, -26, 21, 29, 3, '#d8344a'); D.round(c, -2, -20, 11, 9, 2, C.gold); D.line(c, [[-6, -22], [-6, 0]], C.redD, 2.5); c.restore();
    const ex = (13 + hand[0]) / 2 + (aloft(p) ? 5 : -1), ey = (-63 - bob + hand[1]) / 2 + 4; D.line(c, [[13, -63 - bob], [ex, ey], hand], C.coatDark, 9); D.circle(c, hand[0], hand[1], 5.6, C.skinD);
    leg(f2, 6, C.hoseD, true); leg(f1, -5, C.hose);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .07);
    D.round(c, -17, -43, 35, 17, 9, C.redD); D.round(c, -15, -43, 33, 14, 8, C.red); for (const x of [-9, -1, 7, 13]) D.round(c, x, -42, 3, 13, 1.5, C.gold); // calzas
    c.beginPath(); c.moveTo(-15, -69); c.lineTo(15, -69); c.quadraticCurveTo(20, -54, 13, -39); c.lineTo(-12, -39); c.quadraticCurveTo(-19, -54, -15, -69); c.fillStyle = C.coat; c.fill(); D.ellipse(c, -8, -57, 3, 8, C.coatLight, .1);
    for (const y of [-61, -54, -47]) D.circle(c, 7, y, 1.9, C.gold); D.line(c, [[-13, -41], [14, -41]], C.gold, 3.5);
    // cabeza
    D.ellipse(c, -2, -86, 18, 17, C.hairD); D.ellipse(c, 3, -85, 16, 16.5, C.skin); D.ellipse(c, -9, -83, 3.6, 4.8, C.skinD);
    for (let i = 0; i < 7; i++) D.ellipse(c, -15 + i * 5.4, -69 + Math.abs(i - 3) * -.5, 4.7, 5, i % 2 ? '#ffffff' : '#dfe5f5');
    c.beginPath(); c.moveTo(-9, -82); c.quadraticCurveTo(-1, -77, 5, -78); c.quadraticCurveTo(14, -80, 19, -80); c.quadraticCurveTo(20, -68, 13, -58); c.quadraticCurveTo(-5, -64, -9, -82); c.fillStyle = C.hair; c.fill(); D.line(c, [[7, -70], [12, -62]], C.hairD, 2);
    D.line(c, [[11, -78.5], [4, -77], [0, -79]], C.hairD, 3.4); D.line(c, [[11, -78.5], [17, -77], [21, -80]], C.hairD, 3.4); const open = p.anim === 'jump' || p.anim === 'win'; D.ellipse(c, 11, -73.5, open ? 3.4 : 2.8, open ? 3 : 1.4, C.ink);
    c.beginPath(); c.moveTo(10, -88); c.lineTo(17.5, -81.5); c.lineTo(9, -81); c.closePath(); c.fillStyle = C.skinD; c.fill();
    closed(c, 3.5, -88, 3.6, 2.4); D.line(c, [[-1, -94], [6, -94.5]], C.hairD, 2.8); if (p.blink) D.line(c, [[12, -87], [18, -87]], C.ink, 2.4); else { D.ellipse(c, 15, -88, 3.7, 4.8, '#fff'); D.ellipse(c, 16, -87.4 + p.air * 1.4, 2.1, 3.1, C.ink); } D.line(c, [[12, -95.5], [18, -94.5]], C.hairD, 2.8);
    c.beginPath(); c.moveTo(-18, -80); c.quadraticCurveTo(-22, -104, 1, -104); c.quadraticCurveTo(17, -104, 19, -94); c.quadraticCurveTo(6, -99, -4, -96); c.quadraticCurveTo(-10, -90, -10, -79); c.quadraticCurveTo(-15, -75, -18, -80); c.fillStyle = C.hair; c.fill();
    for (let i = 0; i < 6; i++) { const x = -16 + i * 6.6, y = -99 - Math.sin((i + .6) / 6 * Math.PI) * 5; leaf(c, x, y - 1, 6.4, -.75 - p.air * .1, '#2f9e44'); leaf(c, x + 2, y + 3, 5.6, .35 - p.air * .1, '#6fd04f'); } D.circle(c, -18, -95, 2.4, C.gold);
    c.restore();
    // delante: el brazo del lado de la espalda, con el hombro a la vista
    D.line(c, [[-12, -62 - bob], [(-12 + back[0]) / 2 - 4, (-62 + back[1]) / 2 + 2], back], C.coat, 9.5); D.circle(c, -12, -62 - bob, 6.5, C.coatLight); D.circle(c, back[0], back[1], 6, C.skin);
  }

  // Con el superpoder: armadura, laurel de oro y pluma larga como una lanza. pose.cast: 1 mientras escribe un verso en el aire.
  const K = G.camoes, GOLD = '#ffcb45', GOLD2 = '#e0922a', GOLD3 = '#fff0b0', A = { ...C, red: '#d8344a', st: '#b4c3da', stD: '#73849f', stL: '#f2f7fd', stDD: '#4c5b78' };
  const power = (c, p) => {
    const cast = p.cast || 0, k = Math.min(1, p.speed * 1.3), up = Math.max(0, p.air) * 20, sway = p.speed * 26 + Math.sin(p.t * 2.4) * 2 + cast * 12;
    let feet = G.limbs.feet(p, 17).map(([x, y, r]) => [x * 1.2, y * 1.5, r]); if (cast && p.grounded) feet = [[-22, 0, 0], [18, 0, 0]]; const [f1, f2] = feet, bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 5 * p.speed + Math.sin(p.t * 2.2) : 0;
    const win = p.anim === 'win', back = win ? [-34, -92] : cast ? [-36, -52] : p.grounded ? [-29 - Math.sin(p.phase) * 15 * k, -42] : [-36, -64];
    const hand = win || (!p.grounded && p.air < 0 && !cast) ? [37, -98] : cast ? [44, -76] : p.grounded ? [31 + Math.sin(p.phase) * 11 * k, -48] : [38, -68];
    const leg = (f, hip, far) => { const kx = (hip + f[0]) / 2 + 5, ky = (-38 + f[1]) / 2 - 4, a = far ? A.stD : A.st, b = far ? A.stDD : A.stD; D.line(c, [[hip, -38 - bob], [kx, ky]], b, 12); D.line(c, [[kx, ky], [f[0], f[1] - 12]], a, 11.5);
      c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); D.round(c, -9, -22, 17, 21, 4, a); D.round(c, 3, -20, 4, 15, 2, far ? A.st : A.stL); D.round(c, -10, -10, 27, 11, [4, 10, 3, 3], b); K.blade(c, [[-6, -8], [4, -10], [13, -6]], 3.4, far ? A.st : A.stL); D.round(c, -10, -24.5, 19, 4.4, 2.2, far ? GOLD2 : GOLD); c.restore();
      D.circle(c, kx + 1, ky, 6, b); D.circle(c, kx + 1.4, ky - .8, 4.4, far ? A.st : A.stL); };
    c.save(); c.translate(hand[0] + 14, hand[1] - 26); D.glow(c, 0, 0, 58, '255,214,90', .7); c.restore();
    // capa: más larga, con ribete de oro
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .06);
    const cape = (dx, dy, col) => { c.beginPath(); c.moveTo(6, -76); c.bezierCurveTo(-30 - sway * .3, -72 - up * .4, -34 - sway * .7 + dx, -40 - up * .7, -42 - sway * 1.25 + dx, -8 - up + dy); c.quadraticCurveTo(-30 - sway, -13 - up + dy, -24 - sway * .8, -5 - up * .8 + dy); c.quadraticCurveTo(-12 - sway * .5, -13 - up * .6 + dy, 2 - sway * .2, -8 + dy); c.closePath(); c.fillStyle = col; c.fill(); };
    cape(-3, 4, GOLD); cape(0, 0, A.redD); K.form(c, A.red, [4, -76], [-26 - sway * .3, -70 - up * .4, -30 - sway * .7, -40 - up * .7, -36 - sway * 1.2, -10 - up], [-24 - sway * .9, -14 - up], [-16 - sway * .4, -44, 4, -62]); c.restore();
    const arm = (sx, h, far, bend) => { const a = far ? A.stD : A.st, ex = (sx + h[0]) / 2 + bend, ey = (-67 - bob + h[1]) / 2 + 4; D.line(c, [[sx, -65 - bob], [ex, ey]], far ? A.coatDark : A.coat, 11); D.line(c, [[ex, ey], h], a, 11.5); D.circle(c, ex, ey, 6.4, far ? GOLD2 : GOLD); D.circle(c, h[0], h[1], 7.4, far ? A.stDD : A.stD); D.circle(c, h[0] + .6, h[1] - 1.2, 5.6, a); };
    // al fondo: el brazo con la pluma de oro, larga como una lanza, su hombrera y su pierna
    c.save(); c.translate(...hand); c.rotate(cast ? 1.12 : win ? .1 : .32 + p.speed * .25); c.translate(0, 30); K.quill(c, 98, GOLD3, GOLD, GOLD2); c.restore();
    arm(16, hand, true, cast ? 0 : win ? 6 : 1); D.ellipse(c, 19, -67 - bob, 10, 8, A.stDD); D.ellipse(c, 19, -69 - bob, 9, 6.5, A.stD); leg(f2, 8, true); leg(f1, -7, false);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .07);
    // faldar de placas
    D.round(c, -20, -46, 41, 14, 7, A.redD); for (const [x, w, q] of [[-21, 15, A.stD], [-7, 15, A.st], [8, 14, A.stD]]) { D.round(c, x, -46, w, 17, [2, 2, 8, 8], q); D.round(c, x + 2, -33, w - 4, 2.6, 1.3, GOLD); }
    // coraza
    K.form(c, A.stD, [-20, -76], [20, -76], [27, -58, 16, -41], [-15, -41], [-25, -58, -20, -76]); K.form(c, A.st, [-15, -76], [20, -76], [26, -58, 15, -42], [-8, -42], [-17, -58, -15, -76]);
    K.form(c, A.stL, [9, -73], [20, -73], [23, -60, 17, -50], [15, -62, 9, -73]); K.blade(c, [[1, -73], [5, -58], [3, -43]], 2.6, A.stD);
    c.save(); c.translate(-2, -58); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); K.form(c, A.red, [-2.2, 0], [-4.6, -10], [4.6, -10], [2.2, 0]); c.restore(); } c.restore(); // cruz de las velas
    D.round(c, -17, -46, 34, 5.5, 2.7, GOLD); D.circle(c, 3, -43.5, 4.4, GOLD2); D.circle(c, 3, -44, 2.6, GOLD3);
    // cabeza
    c.save(); c.translate(1, -11);
    D.ellipse(c, -2, -86, 18, 17, A.hairD); D.ellipse(c, 3, -85, 16, 16.5, A.skin); D.ellipse(c, -9, -83, 3.6, 4.8, A.skinD);
    for (let i = 0; i < 7; i++) D.ellipse(c, -15 + i * 5.4, -69 + Math.abs(i - 3) * -.5, 4.7, 5, i % 2 ? '#ffffff' : '#dfe5f5');
    c.beginPath(); c.moveTo(-9, -82); c.quadraticCurveTo(-1, -77, 5, -78); c.quadraticCurveTo(14, -80, 19, -80); c.quadraticCurveTo(20, -68, 13, -58); c.quadraticCurveTo(-5, -64, -9, -82); c.fillStyle = A.hair; c.fill(); K.limb(c, [[7, -70], [12, -61]], 3, .8, A.hairD);
    K.limb(c, [[11, -78.5], [4, -77], [-1, -80]], 4.4, 1, A.hairD); K.limb(c, [[11, -78.5], [17, -77], [22, -81]], 4.4, 1, A.hairD); const open = cast || p.anim === 'jump' || win; D.ellipse(c, 11, -73.5, open ? 3.8 : 2.8, open ? 3.4 : 1.4, A.ink);
    K.shape(c, [[10, -88], [17.5, -81.5], [9, -81]], A.skinD);
    K.blade(c, [[-.5, -88], [3.5, -84.6], [7.5, -88]], 3, A.ink); K.limb(c, [[8, -92], [-2, -95.5]], 3.8, 1.2, A.hairD); if (p.blink) K.blade(c, [[11, -87], [15, -86], [19, -87]], 3, A.ink); else { D.ellipse(c, 15, -88, 3.9, 4.9, '#fff'); D.ellipse(c, 16.2, -87.4, 2.2, 3.2, A.ink); D.circle(c, 16.9, -88.8, .8, '#fff'); } K.limb(c, [[11.5, -92.5], [20, -96]], 3.8, 1.2, A.hairD);
    c.beginPath(); c.moveTo(-18, -80); c.quadraticCurveTo(-22, -104, 1, -104); c.quadraticCurveTo(17, -104, 19, -94); c.quadraticCurveTo(6, -99, -4, -96); c.quadraticCurveTo(-10, -90, -10, -79); c.quadraticCurveTo(-15, -75, -18, -80); c.fillStyle = A.hair; c.fill();
    for (let i = 0; i < 6; i++) { const x = -16 + i * 6.6, y = -99 - Math.sin((i + .6) / 6 * Math.PI) * 5; D.ellipse(c, x, y - 1, 7.4, 3.5, GOLD2, -.75 - p.air * .1); D.ellipse(c, x + 2, y + 3, 6, 2.9, GOLD, .35 - p.air * .1); D.ellipse(c, x - .6, y - 1.8, 4, 1.3, GOLD3, -.75 - p.air * .1); }
    c.restore();
    c.restore();
    arm(-17, back, false, -4); // delante: el brazo del lado de la espalda, con la hombrera grande
    c.save(); c.translate(0, -bob); { const x = -17; K.form(c, A.stDD, [x - 11, -61], [x - 13, -73, x - 4, -75], [x + 9, -75, x + 13, -56], [x + 2, -52, x - 11, -61]); K.form(c, A.stD, [x - 10, -63], [x - 12, -74, x - 3, -75], [x + 8, -75, x + 12, -59], [x + 1, -56, x - 10, -63]); K.form(c, A.st, [x - 9, -66], [x - 9, -75, x - 3, -76], [x + 8, -75, x + 11, -63], [x + 1, -61, x - 9, -66]); K.blade(c, [[x - 5, -72], [x + 2, -73.5], [x + 7, -68]], 3, A.stL); } c.restore();
  };


  G.registerSkin('camoes', { name: 'Camões', accent: '#c8452e', wink: true, draw: mini, drawBig: big, drawPower: power });
})(globalThis.G ??= {});
