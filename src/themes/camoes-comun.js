// Piezas que comparten los escenarios de Camões, para que todo el viaje tenga el mismo trazo.
(function (G) {
  const D = G.draw;
  const K = G.camoes = Object.create(G.trazo); // las piezas comunes están en comun.js

  // Pluma de escribir. Origen en la punta, crece hacia arriba. L: largo; col, dark, nib: claro, oscuro y cañón.
  K.quill = (c, L, col, dark, nib) => {
    K.form(c, dark, [0, -L * .2], [L * .24, -L * .4, L * .2, -L * .84, L * .1, -L], [-L * .16, -L * .84, -L * .17, -L * .42, 0, -L * .2]);
    K.form(c, col, [-L * .005, -L * .22], [L * .1, -L * .46, L * .1, -L * .8, L * .1, -L], [-L * .16, -L * .84, -L * .17, -L * .42, -L * .005, -L * .22]);
    K.shape(c, [[L * .19, -L * .56], [L * .06, -L * .52], [L * .2, -L * .63]], nib); K.shape(c, [[-L * .13, -L * .5], [-L * .02, -L * .47], [-L * .14, -L * .57]], nib);
    K.limb(c, [[0, 0], [L * .01, -L * .45], [L * .08, -L * .93]], L * .055, L * .012, nib);
  };

  // Lo que se recoge y se pisa es igual en todo el viaje; cambian los colores de cada escenario.
  K.entities = {
    gem(c, P, t) { // página del manuscrito
      c.translate(0, Math.sin(t * 2) * 5); c.rotate(-.14 + Math.sin(t * 1.3) * .1);
      D.round(c, -21, -25, 44, 54, 6, '#a8672a'); D.round(c, -22, -28, 42, 53, 6, '#fff6dc');
      for (let i = 0; i < 4; i++) D.round(c, -14, -17 + i * 9, i === 3 ? 15 : 26, 4, 2, '#5a6fb5');
      D.circle(c, 11, 15, 7, '#d8344a'); D.circle(c, 10, 14, 3, '#ff8a8a');
    },
    goal(c, P, t, won) { // el libro terminado, sobre un atril
      D.round(c, -9, -58, 18, 58, 5, '#7a3f1c'); D.round(c, -38, -10, 76, 12, 6, '#a65a28');
      const y = -96 - (won ? 14 + Math.sin(t * 6) * 5 : Math.sin(t * 2) * 4);
      D.glow(c, 0, y - 6, 120, '255,214,90', won ? .75 : .5);
      if (!D.plain) for (let i = 0; i < 10; i++) { const a = i * D.TAU / 10 + t * (won ? 1.8 : .35); K.limb(c, [[Math.cos(a) * 76, y - 6 + Math.sin(a) * 64], [Math.cos(a) * 98, y - 6 + Math.sin(a) * 84]], 11, 1.5, i % 2 ? P.goal : P.goalAlt); }
      c.translate(0, y); D.round(c, -66, -32, 132, 74, 9, '#b3263e');
      for (const k of [-1, 1]) {
        c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(k * 30, -46, k * 59, -30); c.lineTo(k * 59, 30); c.quadraticCurveTo(k * 30, 16, 0, 34); c.closePath(); c.fillStyle = k < 0 ? '#fff9e8' : '#f3e3bd'; c.fill();
      }
      for (let i = 0; i < 4; i++) D.line(c, [[-48, -20 + i * 11], [-14, -21 + i * 11]], '#5a6fb5', 3.5);
      c.save(); c.translate(31, 17); D.ellipse(c, 0, 4, 25, 13, '#a9cf94'); c.translate(0, -7); K.castle(c, .105, '#e8663a', '#a63c1f'); c.restore(); // y vuelve a Lisboa
    }
  };
  // Gaviota gruñona de Lisboa.
  K.gull = (c, P, t, dead) => {
    const s = Math.sin(t * 9); if (!dead) for (const k of [-1, 1]) { const x = k * 6 + s * k * 5; K.limb(c, [[k * 6, -13], [x, -3]], 6, 3.6, '#ff9a2e'); K.form(c, '#ff9a2e', [x - 4, 0], [x - 2, -6, x + 3, -5], [x + 11, -2, x + 11, 0]); }
    c.scale(1 + s * .02, dead ? .35 : 1 - s * .025);
    K.form(c, '#5f7190', [-18, -30], [-32, -36, -44, -35], [-38, -30, -40, -26], [-34, -24, -36, -19], [-26, -18, -18, -14]);
    K.form(c, '#cfdbe8', [-28, -24], [-26, -44, 0, -46, 14, -40], [30, -30, 24, -8, -2, -8], [-18, -8, -28, -14, -28, -24]); K.form(c, '#ffffff', [-27, -26], [-24, -44, 0, -46, 14, -40], [28, -30, 20, -13, -2, -13], [-16, -13, -25, -17, -27, -26]); D.circle(c, 13, -38, 14, '#ffffff');
    K.form(c, '#8ea2bd', [8, -28], [2, -38, -14, -38, -30, -26], [-26, -24, -25, -21], [-20, -21, -18, -17], [-6, -14, 6, -18, 8, -28]);
    K.form(c, '#ff9a2e', [22, -40], [32, -40, 40, -33], [41, -28, 37, -27], [32, -30, 21, -29]); K.face(c, 10, -40, P.ink, 10);
  };
  K.house = (c, w, H, wall, shade, roof, h, rnd) => { // origen: esquina inferior izquierda, y = h
    const y = h - H; D.round(c, 0, y, w, H + 30, 4, wall); D.round(c, w - 16, y, 16, H + 30, 4, shade);
    K.shape(c, [[-12, y + 4], [w * .18, y - 44], [w * .82, y - 44], [w + 12, y + 4]], roof);
    for (let x = -4; x < w + 6; x += 16) D.circle(c, x + 4, y + 4, 8, roof);
    const n = Math.max(1, Math.floor((w - 24) / 46)), gap = w / n;
    for (let r = 0; r * 74 < H - 50; r++) for (let i = 0; i < n; i++) {
      const x = gap * (i + .5) - 12, yy = y + 28 + r * 74; if (rnd() < .14) continue;
      D.round(c, x - 4, yy - 4, 32, 45, [18, 18, 3, 3], '#fffaf0'); D.round(c, x, yy, 24, 37, [14, 14, 2, 2], '#4a6fa5'); D.round(c, x + 11, yy, 3, 37, 0, '#fffaf0');
      if (rnd() < .4) { D.round(c, x - 7, yy + 34, 38, 9, 3, '#b9502c'); for (const k of [0, 9, 18, 26]) D.circle(c, x + k, yy + 32, 6, k % 2 ? '#ff6f7d' : '#4caf5a'); }
    }
  };
  K.castle = (c, s, a, b, flag = true) => { // flag: false deja solo el asta, para los castillos cuya bandera ondea aparte
    c.save(); c.scale(s, s);
    for (const [x, w, H] of [[-190, 380, 70], [-190, 62, 128], [-72, 74, 108], [44, 58, 142], [140, 52, 104]]) {
      D.round(c, x, -H, w, H + 30, 2, a); D.round(c, x + w - 12, -H, 12, H + 30, 2, b);
      for (let k = x; k < x + w - 8; k += 21) D.round(c, k, -H - 13, 13, 17, 2, a);
    }
    K.limb(c, [[73, -150], [73, -208]], 6, 2.5, b); if (flag) K.shape(c, [[75, -204], [118, -194], [75, -180]], '#e2574c'); c.restore();
  };
  // Catedral de dos torres. Origen en la base.
  K.cathedral = (c, s, a, b, roof) => { c.save(); c.scale(s, s); D.round(c, -74, -150, 148, 170, 4, a); K.shape(c, [[-60, -150], [0, -190], [60, -150]], b);
    for (const k of [-1, 1]) { D.round(c, k * 62 - 27, -230, 54, 250, 4, a); D.round(c, k * 62 + 11, -230, 16, 250, 2, b); K.shape(c, [[k * 62 - 32, -228], [k * 62, -330], [k * 62 + 32, -228]], roof); for (const y of [-206, -150]) D.round(c, k * 62 - 11, y, 20, 38, [10, 10, 2, 2], b); }
    D.circle(c, 0, -112, 24, b); D.circle(c, 0, -112, 15, '#8fc3dd'); D.round(c, -20, -56, 40, 76, [20, 20, 0, 0], b); c.restore(); };
  K.azulejo = (c, P, rnd) => {
    if (rnd() < .35) return D.round(c, -22, -4, 44, 7, 3, '#e3bf8a');
    D.round(c, -15, -15, 30, 30, 3, '#ffffff'); for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); D.ellipse(c, 0, -7, 3.6, 6, P.groundMark); D.circle(c, 11, -11, 2.6, P.groundMark); c.restore(); } D.circle(c, 0, 0, 2.6, '#ffc93d');
  };
})(globalThis.G ??= {});
