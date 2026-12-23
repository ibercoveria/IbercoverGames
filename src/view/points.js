// Ventana de puntos: qué suma y qué resta cada cosa. Los valores salen de G.POINTS y los dibujos, del propio mundo.
(function (G) {
  const D = G.draw, S = 112, BIG = 520, cap = s => s[0].toUpperCase() + s.slice(1);
  const signed = n => (n > 0 ? '+' : '−') + Math.abs(n).toLocaleString('es-ES');
  const short = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

  // Dibuja algo del juego en un icono: lo recorta, lo centra y le pone el contorno oscuro del marcador.
  function icon(cv, paint) {
    const pic = document.createElement('canvas'), c = pic.getContext('2d', { willReadFrequently: true }); pic.width = pic.height = BIG; cv.width = cv.height = S;
    c.translate(BIG / 2, BIG * .62); c.scale(1.6, 1.6); c.save(); D.unlit(() => paint(c)); c.restore();
    let x0 = 0, y0 = 0, x1 = BIG, y1 = BIG;
    try {
      const data = c.getImageData(0, 0, BIG, BIG), px = data.data; for (let i = 3; i < px.length; i += 4) if (px[i] < 190) px[i] = 0; c.putImageData(data, 0, 0); // fuera sombras y transparencias: el contorno las volvería una mancha
      x0 = y0 = BIG; x1 = y1 = 0;
      for (let y = 0; y < BIG; y += 2) for (let x = 0; x < BIG; x += 2) if (px[(y * BIG + x) * 4 + 3] > 150) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    } catch { /* un protagonista hecho con imágenes no deja leer píxeles: se dibuja sin recortar */ }
    const o = cv.getContext('2d'), k = (S - 18) / Math.max(x1 - x0, y1 - y0, 1), dx = S / 2 - (x0 + x1) / 2 * k, dy = S / 2 - (y0 + y1) / 2 * k, put = (x, y) => o.drawImage(pic, dx + x, dy + y, BIG * k, BIG * k);
    for (let a = 0; a < 20; a++) put(Math.cos(a * Math.PI / 10) * 6, Math.sin(a * Math.PI / 10) * 6);
    o.globalCompositeOperation = 'source-in'; o.fillStyle = '#0d0b1e'; o.fillRect(0, 0, S, S); o.globalCompositeOperation = 'source-over'; put(0, 0);
  }
  const clock = c => {
    D.circle(c, 0, -30, 30, '#00c8c8'); D.circle(c, 0, -30, 23, '#ffffff');
    for (const [a, l, w] of [[-.6, 13, 4], [1.1, 18, 3]]) { c.save(); c.translate(0, -30); c.rotate(a); c.beginPath(); c.moveTo(-w, 3); c.quadraticCurveTo(-w * .4, -l * .6, 0, -l); c.quadraticCurveTo(w * .4, -l * .6, w, 3); c.closePath(); c.fillStyle = '#0d0b1e'; c.fill(); c.restore(); }
    D.circle(c, 0, -30, 4, '#ff0000');
  };

  G.showPoints = function (list, world, L, skinId) {
    const P = G.POINTS, at = x => G.themes[(L.zones.find(z => x < z.x1) || L.zones.at(-1)).themeId || world.themeId], draw = (o, fn) => c => { const q = at(o.x); fn(q.entities, q.palette, c); };
    const enemy = L.enemies[0], coin = L.coins[0], gem = L.gems[0], ask = L.blocks.some(b => b.type === 'question');
    const fallen = { t: 0, phase: 0, speed: 0, air: 1, lean: 0, blink: false, grounded: false, big: false, crouch: false, anim: 'fall' };
    const rows = [
      ask && ['Acertar una pregunta', signed(P.right), c => D.badge(c, 0, -30, 26, 1)],
      ask && ['Cada acierto seguido', signed(P.streak), c => { D.badge(c, -20, -44, 17, 1); D.badge(c, 20, -20, 17, 1); }],
      gem && [cap(world.gems || 'gemas'), signed(P.gem), draw(gem, (E, Q, c) => E.gem(c, Q, 0, 0))],
      enemy && ['Saltar sobre un enemigo', signed(P.stomp), draw(enemy, (E, Q, c) => E.enemy(c, Q, 0, false))],
      L.boss && ['Vencer al enemigo final', signed(P.boss), c => { const E = G.bosses[L.boss.id]; c.scale(.42, .42); E.draw(c, { t: 0, v: E.poses.idle, dir: -1 }); }],
      coin && ['Monedas', signed(P.coin), draw(coin, (E, Q, c) => E.coin(c, Q, 0, 0))],
      ['Llegar a la meta', signed(P.finish), draw(L.goal, (E, Q, c) => E.goal(c, Q, 0, false))],
      ['Cada caída', signed(P.death), c => { c.rotate(.5); G.skins[skinId].draw(c, fallen); }, 'less'],
      ['Camino perfecto', signed(P.full), c => { c.translate(0, -30); c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 15 : 34, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = '#ffc21a'; c.fill(); }, 'time', `sin caer ni una vez, con todas las monedas${gem ? `, ${world.gems || 'gemas'}` : ''}, enemigos y aciertos.`],
      ['Tiempo', signed(P.time), clock, 'time', `si llegas en ${short(L.par)}. En la mitad de tiempo, el doble; si tardas el doble, la mitad.`]
    ].filter(Boolean);
    list.replaceChildren(...rows.map(([name, pts, paint, kind, more], i) => {
      const li = document.createElement('li'), cv = document.createElement('canvas'), b = document.createElement('b'), s = document.createElement('span'), box = document.createElement('div');
      li.className = kind || ''; li.style.setProperty('--i', i); cv.setAttribute('aria-hidden', 'true'); icon(cv, paint); b.textContent = pts; s.textContent = name; box.append(s, b);
      if (more) { const m = document.createElement('small'); m.textContent = more; box.append(m); }
      li.append(cv, box); return li;
    }));
  };
})(globalThis.G ??= {});
