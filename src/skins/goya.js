// Goya en tres versiones: el niño de Fuendetodos con su carboncillo, el pintor con levita y paleta, y el Goya de la luz, con las velas del sombrero encendidas.
(function (G) {
  const D = G.draw, K = G.trazo, S = G.goya;
  const C = { coat: '#2f6b62', coatD: '#1d4640', coatL: '#5aa093', vest: '#e8b23c', vestD: '#b97f1f', shirt: '#fffaf0', shirtD: '#dcd6cc', skin: '#ffcda3', skinD: '#eda678', hair: '#3a2420', hairL: '#6a463a', hat: '#2b2633', hatD: '#17131d', hatL: '#575064', band: '#c8344a', ink: '#1d1420', hose: '#e9dcc4', hoseD: '#c6b697', boot: '#5b3322', bootD: '#3f2217', gold: '#ffcb45', gold2: '#e0922a', gold3: '#fff0b0' };
  // Goya envejece con el recorrido: 0 joven, 1 en la corte, 2 tras la enfermedad y 3 en Burdeos. Sin escenario (menús) se ve el pintor de la corte.
  const EDAD = { amanecer: 0, fuendetodos: 0, retablo: 0, ebro: 0, calles: 0, italia: 0, pilar: 0, palacio: 1, caprichos: 2, desastres: 2, burdeos: 3, tinta: 3, regreso: 3 }, ROPA = [{ hair: '#3a2420', hairL: '#6a463a', coat: '#a8562f', coatD: '#73351d', coatL: '#d98452' }, { hair: '#3a2420', hairL: '#6a463a', coat: '#2f6b62', coatD: '#1d4640', coatL: '#5aa093' }, { hair: '#8a7f7a', hairL: '#c4bab2', coat: '#4a4a6a', coatD: '#2f2f48', coatL: '#7a7aa0' }, { hair: '#e4ded6', hairL: '#ffffff', coat: '#5a4a44', coatD: '#3a2e2a', coatL: '#8a766c' }];
  let edad = null, reloj = 0; const mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const viste = p => { const goal = EDAD[(p.theme || '').slice(5)] ?? 1, dt = p.t - reloj; reloj = p.t; edad = !p.theme || edad === null || dt < 0 || dt > .5 || goal < edad - .01 ? goal : Math.min(goal, edad + dt / 1.5); if (!p.theme) edad = null; const e = edad ?? goal, i = Math.min(2, Math.floor(e)); for (const k in ROPA[0]) C[k] = mezcla(ROPA[i][k], ROPA[i + 1][k], e - i); return e; };
  const gafas = (c, x1, x2, y, r) => { for (const x of [x1, x2]) { c.beginPath(); c.arc(x, y, r, 0, D.TAU); c.arc(x, y, r - 1.8, 0, D.TAU, true); c.fillStyle = '#d99a2b'; c.fill(); } K.blade(c, [[x1 + r - 1, y - 1], [(x1 + x2) / 2, y - 3], [x2 - r + 1, y - 1]], 2, '#d99a2b'); };
  const aloft = p => p.anim === 'win' || (!p.grounded && p.air < 0);
  // Pincel: origen en la mano, apunta hacia arriba.
  const brush = S.brush = (c, L, tip = '#c8344a', wood = '#a8672a', gold) => { K.limb(c, [[0, L * .42], [0, -L * .1], [0, -L * .42]], L * .05, L * .085, wood); D.round(c, -L * .055, -L * .56, L * .11, L * .16, 2, gold || '#c9d3e0'); K.form(c, tip, [-L * .055, -L * .55], [-L * .13, -L * .72, -L * .04, -L * .86, L * .03, -L], [L * .05, -L * .86, L * .13, -L * .7, L * .055, -L * .55]); };
  const palette = S.palette = (c, s) => { c.save(); c.scale(s, s); K.form(c, '#8a5227', [-23, 3], [-26, -17, 4, -24, 20, -13], [31, -4, 23, 15, 6, 16], [-2, 16, 0, 8, -7, 9], [-15, 12, -22, 12, -23, 3]); K.form(c, '#c98a4a', [-22, 0], [-25, -19, 4, -26, 19, -15], [29, -7, 21, 11, 6, 12], [-2, 12, 0, 5, -7, 6], [-15, 9, -21, 9, -22, 0]); for (const [x, y, r, q] of [[-13, -8, 4.6, '#e23b4c'], [-2, -14, 4.6, '#ffc93d'], [9, -12, 4.6, '#3f8fd6'], [16, -3, 4.2, '#fff6e4'], [9, 5, 4, '#2f9e6a']]) { D.circle(c, x, y, r, q); K.blade(c, [[x - 2.4, y], [x - 1, y - 2.2], [x + 1.6, y - 2.4]], 1.5, '#ffffffaa'); } c.restore(); };
  // Sombrero de copa ancha con canutillos para las velas. y: altura del ala; w: medio ancho del ala. lit: velas encendidas.
  const hat = (c, x, y, w, h, tilt, lit, t, gold) => { c.save(); c.translate(x, y); c.rotate(tilt); const b = gold ? '#8a5a14' : C.band;
    const cs = [[-.62, .9], [-.22, 1.06], [.22, 1.06], [.62, .9]];
    if (lit) D.glow(c, 0, -h - 6, 34, '255,206,110', .6);
    K.form(c, C.hatD, [-w * .66, 1], [-w * .7, -h * .6, -w * .84, -h * .8, -w * .8, -h], [-w * .3, -h * 1.13, w * .3, -h * 1.13, w * .8, -h], [w * .84, -h * .8, w * .7, -h * .6, w * .66, 1]);
    K.form(c, C.hat, [-w * .6, 1], [-w * .62, -h * .6, -w * .74, -h * .8, -w * .7, -h * .98], [-w * .2, -h * 1.09, w * .2, -h * 1.09, w * .5, -h * 1.02], [w * .52, -h * .7, w * .42, -h * .4, w * .42, 1]); K.blade(c, [[-w * .46, -h * .3], [-w * .5, -h * .6], [-w * .54, -h * .88]], w * .13, C.hatL);
    K.form(c, b, [-w * .67, -h * .06], [-w * .66, -h * .34], [0, -h * .22, w * .66, -h * .34], [w * .67, -h * .06]); if (gold) K.blade(c, [[-w * .6, -h * .2], [0, -h * .12], [w * .6, -h * .2]], 2.4, C.gold);
    K.form(c, C.hatD, [-w * 1.08, -4], [-w * .6, 7, w * .6, 7, w * 1.08, -4], [w * .7, 11, -w * .7, 11, -w * 1.08, -4]); K.form(c, gold ? C.gold2 : C.hat, [-w * 1.08, -5], [-w * .6, 2, w * .6, 2, w * 1.08, -5], [w * .66, 7, -w * .66, 7, -w * 1.08, -5]);
    for (const [u, v] of [[-.5, .02], [-.17, .07], [.17, .07], [.5, .02]]) { if (lit) { const X = u * w * 1.35, Y = -h * .05 - 6 * (1 - v), H = h * .5 + (Math.abs(u) < .3 ? 3 : 0); D.round(c, X - 3.4, Y - H, 6.8, H, 2, '#e8cfa0'); D.round(c, X - 3.4, Y - H, 4.6, H, 2, '#fff8e6'); S.flame(c, X, Y - H - 1, .52, t + u * 5); D.round(c, X - 4.6, Y - 6, 9.2, 8, 2, C.gold2); D.round(c, X - 4.6, Y - 6, 5, 8, 2, C.gold); continue; } D.round(c, u * w - 2.6, -h * .02 - 9 * (1 - v), 5.2, 9, 1.6, C.gold2); D.round(c, u * w - 2.6, -h * .02 - 9 * (1 - v), 3, 9, 1.4, C.gold); }
    c.restore(); };
  const eye = (c, x, y, s, p, look = 0) => { if (p.blink) return K.blade(c, [[x - 4 * s, y], [x, y + 2.4 * s], [x + 4 * s, y]], 3 * s, C.ink); D.ellipse(c, x, y, 5 * s, 6.6 * s, '#fff'); D.ellipse(c, x + 1.2 * s, y + s + p.air * 2, 2.8 * s, 4.2 * s, C.ink); D.circle(c, x + 2 * s, y - s + p.air * 2, 1.2 * s, '#fff'); };

  // PEQUEÑO: el niño de Fuendetodos, con un carboncillo y un sombrero que le viene grande.
  function mini(c, p) {
    const e = viste(p);
    const [f1, f2] = G.limbs.feet(p, 11), hand = aloft(p) ? [26, -50] : p.grounded ? [19 - Math.sin(p.phase) * 7 * p.speed, -15] : [27, -34], back = p.grounded ? [-16 + Math.sin(p.phase) * 8 * p.speed, -13] : [-20, -26], bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 3 * p.speed + Math.sin(p.t * 2.6) * .8 : 0;
    const shoe = ([x, y, r], far) => { c.save(); c.translate(x * .85, y); c.rotate(r); D.round(c, -6, -15, 11, 9, 2, far ? C.hoseD : C.hose); D.round(c, -8, -9, 18, 10, [5, 8, 4, 4], far ? C.bootD : C.boot); c.restore(); };
    shoe(f1, 1); K.limb(c, [[-9, -20 - bob], back], 8, 6, C.shirtD); D.circle(c, back[0], back[1], 5, C.skinD);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .12);
    D.round(c, -13, -26, 27, 19, 9, C.coatD); D.round(c, -10, -26, 24, 17, 8, C.shirt); K.form(c, C.coat, [-12, -25], [-3, -27], [0, -18, 0, -8], [-12, -8], [-15, -16, -12, -25]); K.form(c, C.coat, [14, -24], [9, -27], [8, -16, 8, -8], [13, -8], [16, -16, 14, -24]); D.round(c, -13, -12, 27, 6, 3, C.boot); D.circle(c, 4, -9, 2, C.gold);
    D.ellipse(c, -3, -42, 24, 20, C.hair); for (const [x, y, q] of [[-24, -46, 7], [-26, -37, 7], [-23, -29, 6.4], [-16, -25, 5.6]]) D.circle(c, x, y, q, C.hair); for (const [x, y] of [[-26, -40], [-23, -30]]) K.blade(c, [[x - 2, y + 4], [x - 1, y - 2], [x + 4, y - 3]], 2.4, C.hairL); D.ellipse(c, 2, -41, 21.5, 18.5, C.skin); D.ellipse(c, -14, -38, 4.4, 5.6, C.skinD); D.ellipse(c, 6, -33, 4.6, 3, '#ffb09a'); 
    if (p.anim === 'jump' || p.anim === 'win') D.ellipse(c, 13, -29.5, 4.4, 4, '#8c2136'); else K.blade(c, [[8, -30.4], [13.5, -28], [18.5, -30.8]], 2.2, '#8c3b34'); K.form(c, C.skinD, [13, -40], [22, -38, 21, -33, 14, -34]);
    eye(c, 4, -42, .92, p); eye(c, 17, -42, .92, p); if (e > 2.5) gafas(c, 4.6, 17.6, -41.6, 7.4); K.form(c, C.hair, [-20, -40], [-22, -58, 10, -62, 24, -50], [14, -51, 9, -49, 5, -46], [2, -50, -3, -50, -7, -45], [-9, -48, -12, -44, -13, -38], [-17, -35, -19, -36, -20, -40]);
    hat(c, 0, -53 - Math.max(0, p.air) * 5, 25, 21, -.13 + Math.sin(p.phase) * .04 * p.speed, 0, p.t); c.restore(); shoe(f2);
    c.save(); c.translate(...hand); c.rotate(.5); K.limb(c, [[0, 7], [0, -14]], 5, 2.4, '#3a3036'); c.restore(); K.limb(c, [[10, -20 - bob], hand], 8, 6.4, C.shirt); D.circle(c, hand[0], hand[1], 5.4, C.skin);
  }

  const head = (c, p, power) => { // cabeza del pintor adulto: patillas largas, pelo revuelto, mirada viva
    D.ellipse(c, -2, -86, 18.5, 17, C.hair); for (const [x, y, q] of [[-18, -92, 6], [-21, -84, 6.4], [-20, -76, 6], [-15, -70, 5.4]]) D.circle(c, x, y, q, C.hair); for (const [x, y] of [[-20, -86], [-19, -77]]) K.blade(c, [[x - 2, y + 3], [x - 1, y - 2], [x + 4, y - 3]], 2.2, C.hairL); D.ellipse(c, 3, -85, 16, 16.5, C.skin); D.ellipse(c, -9, -83, 3.6, 4.8, C.skinD);
    D.ellipse(c, 6, -74.5, 11, 6, C.skin); if (!(p.edad < .5)) K.form(c, C.hair, [-14, -92], [-13, -80, -11, -70, -2, -68], [4, -68, 4, -72, 0, -74], [-5, -77, -5, -84, -4, -92]); if (!(p.edad < .5)) K.blade(c, [[-10, -88], [-9, -78], [-3, -71]], 2.6, C.hairL); // patilla
    K.form(c, C.skinD, [11, -88], [14, -84, 21, -82, 18, -78], [15, -77, 11, -78, 10, -80]); const open = p.cast || p.anim === 'jump' || p.anim === 'win'; if (open) D.ellipse(c, 10.5, -72.6, 3.6, 3, '#6b1626'); else K.blade(c, [[6, -73.4], [11, -71.8], [15, -74]], 1.9, '#8c3b34');
    eye(c, 5, -87.5, .74, p); eye(c, 15.4, -87.5, .7, p); if (p.edad > 2.5) gafas(c, 5.4, 16, -87, 6); const q = power ? 2 : 0; K.limb(c, [[8.5, -93.5 + q], [-1, -96.5]], 4.4, 1.6, C.hair); K.limb(c, [[12, -93.5 + q], [21, -97]], 4.4, 1.6, C.hair);
    K.form(c, C.hair, [-18, -84], [-22, -102, 6, -106, 20, -97], [12, -99, 6, -97, 0, -97], [-6, -96, -9, -92, -11, -86], [-14, -82, -17, -81, -18, -84]); };
  const cravat = c => { K.form(c, C.shirtD, [-9, -72], [-6, -60, 10, -58, 16, -70], [8, -66, 0, -66, -9, -72]); K.form(c, C.shirt, [-8, -72], [-2, -64, 12, -64, 16, -71], [16, -64, 12, -61], [15, -52, 8, -48], [4, -52, 3, -60], [-6, -62, -8, -72]); K.blade(c, [[4, -62], [7, -57], [7, -51]], 2, C.shirtD); };

  // GRANDE: el pintor, con levita, paleta y pincel.
  function big(c, p) {
    p.edad = viste(p);
    const k = Math.min(1, p.speed * 1.3), up = Math.max(0, p.air) * 18, sway = p.speed * 20 + Math.sin(p.t * 2.4) * 2, feet = G.limbs.feet(p, 17).map(([x, y, r]) => [x * 1.1, y * 1.5, r]), [f1, f2] = feet, bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 5 * p.speed + Math.sin(p.t * 2.2) : 0;
    const back = p.grounded ? (p.anim === 'win' ? [-32, -84] : [-25 + Math.sin(p.phase) * 13 * k, -43]) : [-31, -60], hand = aloft(p) ? [33, -97] : p.grounded ? [25 - Math.sin(p.phase) * 11 * k, -48] : [33, -64];
    const leg = (f, hip, far) => { const kx = (hip + f[0]) / 2 + 4, ky = (-36 + f[1]) / 2 - 4; K.limb(c, [[hip, -38 - bob], [kx, ky], [f[0], f[1] - 12]], 11, 8, far ? C.hoseD : C.hose); c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); D.round(c, -8, -21, 15, 20, 4, far ? C.bootD : C.boot); D.round(c, -9, -10, 24, 11, [4, 9, 3, 3], far ? C.bootD : C.boot); D.round(c, -10, -23, 19, 5, 2.5, far ? C.boot : '#8a5230'); c.restore(); };
    leg(f1, -5, 1); c.save(); c.translate(0, -bob); c.rotate(p.lean * .06); // faldones
    K.form(c, C.coatD, [-15, -48], [-20 - sway * .5, -36 - up * .4, -24 - sway, -26 - up, -25 - sway, -15 - up], [-14 - sway * .6, -14 - up * .7, -3, -20], [2, -46]); c.restore();
    K.limb(c, [[-13, -63 - bob], [(-13 + back[0]) / 2 - 5, (-63 + back[1]) / 2 + 2], back], 11, 8.5, C.coatD); c.save(); c.translate(back[0] - 5, back[1] - 3); c.rotate(-.25); palette(c, .86); c.restore(); D.circle(c, back[0], back[1], 5.4, C.skinD); leg(f2, 6);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .06);
    K.form(c, C.coat, [-15, -69], [15, -69], [20, -54, 15, -37], [-13, -37], [-20, -54, -15, -69]); K.form(c, C.vest, [0, -67], [13, -67], [15, -52, 12, -38], [3, -38], [2, -54, 0, -67]); D.round(c, 2, -42, 12, 6, 2, C.vestD); for (const y of [-55, -49, -43]) D.circle(c, 8, y, 1.7, '#fff6d8');
    K.form(c, C.coatL, [-3, -69], [4, -66, 5, -58, 2, -48], [-3, -56, -9, -60, -3, -69]); K.form(c, C.coatL, [14, -69], [19, -62, 17, -54, 12, -48], [12, -58, 14, -69]); D.ellipse(c, -13, -65, 7, 6, C.coatL); D.circle(c, -4, -45, 1.8, C.gold);
    cravat(c); head(c, p); hat(c, 1, -98 - Math.max(0, p.air) * 6, 21, 21, -.05, 0, p.t); c.restore();
    c.save(); c.translate(...hand); c.rotate(aloft(p) ? .15 : .42); brush(c, 46); c.restore();
    const ex = (13 + hand[0]) / 2 + (aloft(p) ? 5 : 0), ey = (-63 - bob + hand[1]) / 2 + 5; K.limb(c, [[13, -63 - bob], [ex, ey], hand], 11.5, 8.5, C.coat); D.circle(c, 13, -63 - bob, 6.4, C.coatL); D.round(c, hand[0] - 6, hand[1] - 1, 9, 6, 3, C.shirt); D.circle(c, hand[0], hand[1], 5.8, C.skin);
  }

  // SUPERPODER: Goya de la luz. Sombrero con las velas encendidas, levita de pan de oro, capa y un pincel como una lanza.
  function power(c, p) {
    viste({ t: p.t });
    const cast = p.cast || 0, k = Math.min(1, p.speed * 1.3), up = Math.max(0, p.air) * 20, sway = p.speed * 26 + Math.sin(p.t * 2.4) * 2 + cast * 12; let feet = G.limbs.feet(p, 17).map(([x, y, r]) => [x * 1.2, y * 1.5, r]); if (cast && p.grounded) feet = [[-22, 0, 0], [18, 0, 0]]; const [f1, f2] = feet, bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 5 * p.speed + Math.sin(p.t * 2.2) : 0, win = p.anim === 'win';
    const back = win ? [-34, -92] : cast ? [-35, -52] : p.grounded ? [-29 + Math.sin(p.phase) * 15 * k, -45] : [-36, -64], hand = win || (!p.grounded && p.air < 0 && !cast) ? [37, -98] : cast ? [45, -72] : p.grounded ? [32 - Math.sin(p.phase) * 11 * k, -52] : [38, -68];
    D.glow(c, 0, -118, 130, '255,205,100', .45);
    const leg = (f, hip, far) => { const kx = (hip + f[0]) / 2 + 5, ky = (-38 + f[1]) / 2 - 4; K.limb(c, [[hip, -40 - bob], [kx, ky], [f[0], f[1] - 12]], 13, 10, far ? '#4b4152' : '#6a5d73'); c.save(); c.translate(f[0], f[1]); c.rotate(f[2]); D.round(c, -9, -25, 17, 24, 4, far ? C.gold2 : C.gold); D.round(c, 3, -22, 3.4, 16, 1.6, far ? C.gold : C.gold3); D.round(c, -10, -10, 27, 11, [4, 10, 3, 3], far ? '#a8681a' : C.gold2); D.round(c, -11, -27, 21, 6, 3, far ? C.gold : C.gold3); c.restore(); };
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .06); const cape = (dx, dy, col) => K.form(c, col, [6, -78], [-30 - sway * .3, -74 - up * .4, -34 - sway * .7 + dx, -40 - up * .7, -44 - sway * 1.25 + dx, -8 - up + dy], [-32 - sway, -14 - up + dy, -25 - sway * .8, -4 - up * .8 + dy], [-13 - sway * .5, -13 - up * .6 + dy, 2 - sway * .2, -8 + dy]); cape(-3, 4, C.gold); cape(0, 0, '#8c1c35'); K.form(c, '#d8344a', [4, -78], [-26 - sway * .3, -71 - up * .4, -30 - sway * .7, -40 - up * .7, -38 - sway * 1.2, -10 - up], [-25 - sway * .9, -14 - up], [-16 - sway * .4, -44, 4, -62]); c.restore();
    leg(f1, -7, 1); const arm = (sx, h, far, bend) => { const ex = (sx + h[0]) / 2 + bend, ey = (-67 - bob + h[1]) / 2 + 4; K.limb(c, [[sx, -66 - bob], [ex, ey], h], 14, 10, far ? '#b0741c' : C.gold2); K.limb(c, [[ex, ey], h], 13, 12, far ? C.gold2 : C.gold); D.circle(c, h[0], h[1], 7, far ? C.skinD : C.skin); D.round(c, h[0] - 9 + (far ? 5 : 0), h[1] - 4, 7, 10, 3, C.shirt); };
    arm(-17, back, 1, -5); leg(f2, 8);
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .07);
    K.form(c, C.gold2, [-18, -48], [-26 - sway * .3, -34, -26 - sway * .4, -24], [-12, -20, -2, -26], [6, -48]); K.form(c, C.gold, [-19, -77], [19, -77], [27, -58, 17, -39], [-15, -39], [-25, -58, -19, -77]); K.form(c, C.gold3, [-12, -76], [-20, -60, -14, -48], [-10, -58, -4, -70, -4, -76]);
    K.form(c, '#fff6e0', [2, -76], [16, -76], [19, -58, 15, -40], [5, -40], [4, -58, 2, -76]); K.blade(c, [[10, -68], [11, -56], [10, -42]], 1.8, '#d9b98a'); K.form(c, C.gold2, [-2, -77], [6, -72, 7, -62, 3, -50], [-4, -58, -9, -66, -2, -77]); K.form(c, C.gold2, [18, -77], [25, -70, 22, -58, 15, -50], [15, -62, 18, -77]);
    for (const [x, y, r] of [[-12, -52, .4], [-15, -60, -.3], [-7, -46, 1]]) { c.save(); c.translate(x, y); c.rotate(r); K.shape(c, [[-3, 0], [0, -4], [4, -1], [1, 3]], C.gold3); c.restore(); } D.round(c, -17, -44, 35, 6, 3, '#8c1c35'); D.circle(c, 6, -41, 4.6, C.gold2); D.circle(c, 6, -41.4, 2.8, C.gold3);
    c.translate(1, -9); cravat(c); head(c, p, 1); hat(c, 1, -97 - Math.max(0, p.air) * 4, 24, 23, -.04, 1, p.t, 1); c.restore();
    c.save(); c.translate(...hand); c.rotate(cast ? 1.25 : win ? .1 : .3 + p.speed * .25); c.save(); c.translate(0, -62); D.glow(c, 0, 0, 46, '255,214,90', .8); c.restore(); brush(c, 84, C.gold3, C.gold2, '#fff6d8'); K.blade(c, [[-3, -52], [-4, -64], [1, -78]], 4, '#ffffff'); c.restore();
    arm(16, hand, 0, cast ? 0 : win ? 6 : 1); c.save(); c.translate(16, -69 - bob); for (const [y, w] of [[4, 14], [0, 12]]) { K.form(c, y ? C.gold2 : C.gold3, [-w, y], [-w, y - 10, w, y - 10, w, y + 2], [w * .5, y + 6, -w * .5, y + 6, -w, y]); } c.restore();
  }
  // Lo que lanza: una pincelada de luz.
  S.stroke = (c, t, s = 1, dir = 1) => { c.save(); c.scale(s * dir, s); D.glow(c, 6, 0, 78, '255,214,90', .9); const y = x => Math.sin(x * .05 - t * 9) * 6; for (const [dy, x0, x1, w, col] of [[-9, -96, 18, 11, C.gold2], [8, -118, 24, 12, '#ff8a3d'], [0, -108, 46, 30, C.gold], [-3, -80, 40, 15, C.gold3], [-2, -40, 34, 6, '#ffffff']]) K.limb(c, [[x1, dy + y(x1)], [(x0 + x1) / 2, dy + y((x0 + x1) / 2)], [x0, dy + y(x0)]], w, .6, col); for (const [x, q, r] of [[52, -13, 5], [60, 8, 4], [-60, 20, 3.4], [-90, -16, 3]]) D.circle(c, x, q + y(x), r, r > 4 ? C.gold : C.gold3); c.restore(); };
  G.registerSkin('goya', { name: 'Goya', accent: '#2f6b62', draw: mini, drawBig: big, drawPower: power });
})(globalThis.G ??= {});
