// Lumo: un farolillo con visera y antena. Misma física que Brote, otra silueta.
(function (G) {
  const D = G.draw;
  G.registerSkin('lumo', { name: 'Lumo', accent: '#ffc928', draw(c, p) {
    const [f1, f2] = G.limbs.feet(p, 13), [h1, h2] = G.limbs.hands(p), bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 3 * p.speed + Math.sin(p.t * 2.6) : 0;
    const foot = ([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); D.round(c, -10, -9, 21, 10, 5, '#f4f7ff'); c.restore(); };
    D.line(c, [[8, -14], [f2[0], f2[1] - 6]], '#4b5a86', 6); foot(f2);
    const far = [h2[0] + 7, h2[1]]; D.line(c, [[18, -28 - bob], far], '#4b5a86', 6); D.circle(c, far[0], far[1], 6, '#c9d2ff'); // el brazo del lado de la cara, detrás del cuerpo
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .14);
    const ax = -p.speed * 14 + Math.sin(p.t * 3) * 2, ay = -80 - p.air * 6;
    c.beginPath(); c.moveTo(0, -60); c.quadraticCurveTo(0, -72, ax, ay); c.strokeStyle = '#4b5a86'; c.lineWidth = 4; c.stroke();
    D.glow(c, ax, ay, 26, '255,240,170', .8); D.circle(c, ax, ay, 6.5, '#fffbe0');
    D.round(c, -25, -63, 50, 52, 17, '#cc7f0c'); D.round(c, -25, -63, 47, 48, 16, '#ffc928'); D.round(c, -18, -59, 16, 6, 3, '#fff0a8');
    D.round(c, -10, -49, 34, 24, 11, '#132a4a');
    for (const x of [2, 15]) p.blink ? D.round(c, x - 4, -38, 8, 3, 1.5, '#8dfff0') : D.round(c, x - 3.5, -44 + p.air * 2, 7, p.anim === 'win' ? 6 : 13, 3.5, '#8dfff0');
    c.restore();
    D.line(c, [[-8, -14], [f1[0], f1[1] - 6]], '#6a7bb0', 6); foot(f1);
    D.line(c, [[-17, -28 - bob], h1], '#6a7bb0', 6); D.circle(c, h1[0], h1[1], 6, '#f4f7ff');
  } });
})(globalThis.G ??= {});
