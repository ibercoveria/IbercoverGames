// Brote: una semilla con dos hojas que ondean al moverse.
(function (G) {
  const D = G.draw;
  G.registerSkin('brote', { name: 'Brote', accent: '#ff4b4b', draw(c, p) {
    const body = '#ff5a4e', dark = '#c92b3c', light = '#ff9a7d', ink = '#3a1430';
    const [f1, f2] = G.limbs.feet(p), [h1, h2] = G.limbs.hands(p), bob = p.grounded ? Math.abs(Math.sin(p.phase)) * 4 * p.speed + Math.sin(p.t * 2.6) * 1 : 0;
    const boot = ([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); D.round(c, -9, -11, 21, 12, [7, 9, 4, 4], '#5b2a86'); D.round(c, -9, -3, 21, 4, 2, '#ffd23e'); c.restore(); };
    D.line(c, [[-6, -16], [f1[0], f1[1] - 8]], dark, 7); boot(f1);
    const far = [h2[0] + 5, h2[1]]; D.line(c, [[14, -30 - bob], far], dark, 7); D.circle(c, far[0], far[1], 6.5, '#ffd23e'); // el brazo del lado de la cara, detrás del cuerpo para no taparla
    c.save(); c.translate(0, -bob); c.rotate(p.lean * .16);
    const sway = -p.speed * 15 + Math.sin(p.t * 3) * 2 , lift = p.air * 12; // hojas
    for (const [a, b, col] of [[-19, -86, '#1f9a4a'], [15, -90, '#4fd15a']]) {
      c.beginPath(); c.moveTo(0, -60); c.bezierCurveTo(a * .2 + sway * .3, -72, a + sway, b + 2 - lift, a * 1.5 + sway * 1.5, b + 10 - lift); c.bezierCurveTo(a * 1.4 + sway, -66 - lift * .5, a * .7, -58, 0, -60); c.fillStyle = col; c.fill();
    }
    c.beginPath(); c.moveTo(0, -66); c.bezierCurveTo(18, -64, 27, -40, 24, -25); c.bezierCurveTo(21, -7, -21, -7, -24, -25); c.bezierCurveTo(-27, -40, -18, -64, 0, -66); c.fillStyle = dark; c.fill();
    c.beginPath(); c.moveTo(1, -64); c.bezierCurveTo(18, -62, 25, -40, 22, -27); c.bezierCurveTo(18, -13, -14, -13, -20, -27); c.bezierCurveTo(-24, -40, -14, -63, 1, -64); c.fillStyle = body; c.fill();
    D.ellipse(c, -9, -49, 4, 8, light, .5); D.ellipse(c, 7, -23, 12, 6, '#ffc9a8');
    const e = p.blink ? .12 : 1, ly = p.air * 2;
    for (const x of [4, 16]) { D.ellipse(c, x, -40, 5.6, 8 * e, '#fff'); if (!p.blink) D.ellipse(c, x + 1.6, -39 + ly, 3, 4.8, ink); }
    c.beginPath(); c.arc(11, -28, p.anim === 'jump' || p.anim === 'win' ? 4.5 : 4, 0, Math.PI); c.fillStyle = ink; c.fill();
    c.restore();
    D.line(c, [[6, -16], [f2[0], f2[1] - 8]], body, 7); boot(f2);
    D.line(c, [[-13, -31 - bob], h1], dark, 9); D.line(c, [[-13, -31 - bob], h1], body, 6); D.circle(c, h1[0], h1[1], 6.5, '#ffd23e'); // y el de la espalda, delante
  } });
})(globalThis.G ??= {});
