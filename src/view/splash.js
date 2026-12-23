// Pantalla de inicio (3,5 s): cae el rayo y forma el logo «Ibercover Challenge». Después sus tres piezas, de seis vértices cada una, se
// convierten en el símbolo de Ibercover Studio y «Challenge» pasa a «Studio», mientras «Ibercover» se queda quieto.
// Al pasar al menú las letras se desvanecen y los hexágonos acaban justo encima de los del menú, que aparecen debajo. Un toque o una tecla la salta.
(function (G) {
  const box = document.getElementById('splash'), mark = document.querySelector('#menu .logo'); if (!box) return;
  const logo = Object.assign(new Image(), { src: 'assets/ibercover-studio-oscuro.png' }); // el completo, que solo sale aquí
  const over = document.createElement('canvas'), clip = document.createElement('canvas'), o = over.getContext('2d'), inner = clip.getContext('2d'); // para la zona donde se mezclan los dos colores
  const c = box.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Vértices en el mismo orden: [rayo, en unidades del icono; símbolo, en las de assets/simbolo.svg]
  const PARTS = [
    { bolt: [[1278, 352], [1038, 960], [1386, 946], [743, 1641], [975, 1058], [626, 1075]], hex: [[36.5, 5.1], [48, 25], [36.5, 44.9], [13.5, 44.9], [2, 25], [13.5, 5.1]], from: [0, 200, 200], to: [0, 200, 200], side: -1 },
    { bolt: [[1304, 410], [1064, 1018], [1412, 1004], [769, 1699], [1001, 1116], [652, 1133]], hex: [[51.5, 12.6], [63, 32.5], [51.5, 52.4], [28.5, 52.4], [17, 32.5], [28.5, 12.6]], from: [255, 0, 0], to: [255, 0, 0], side: 1 },
    { bolt: [[1217, 506], [1038, 960], [1386, 946], [829, 1548], [1001, 1116], [652, 1133]], hex: [[40.8, 12.6], [48, 25], [36.5, 44.9], [24.2, 44.9], [17, 32.5], [28.5, 12.6]], from: [255, 238, 240], to: [255, 200, 200], side: 0 }
  ];
  const END = 3.5, HEX_W = 64.4, IMG = { w: 900, h: 601, x: 290, sym: 320, name: [360, 480], sub: 562 }; // medidas del logo en su PNG: name, filas de «Ibercover»; sub, inicio de «Studio»
  const STUDIO = [[225, 28], [311, 31], [400, 28], [490, 28], [580, 5], [646, 29]]; // x y ancho de cada letra
  // Letras de «Challenge» con las medidas de «Studio»: 39 de alto, trazo de 4,6 en vertical y 4,1 en horizontal, esquinas de 7,4.
  // C, E y A salen de la C, la E y la V de «Ibercover»; H, L, N y G siguen la misma construcción.
  const h = 39, v = 4.6, b = 4.1, box4 = (...q) => q.map(([x, y, w, a]) => `M${x} ${y}h${w}v${a}h${-w}z`).join('');
  const arch = (w, up, low) => `M${w} ${up}V7.4Q${w} 0 ${w - 7.4} 0H7.4Q0 0 0 7.4V${h - 7.4}Q0 ${h} 7.4 ${h}H${w - 7.4}Q${w} ${h} ${w} ${h - 7.4}V${low}h${-v}V${h - 8}Q${w - v} ${h - b} ${w - 8.4} ${h - b}H8.4Q${v} ${h - b} ${v} ${h - 8}V8Q${v} ${b} 8.4 ${b}H${w - 8.4}Q${w - v} ${b} ${w - v} 8V${up}z`;
  const GLYPHS = {
    C: [28.5, arch(28.5, 12.6, 26.3)], H: [28.5, box4([0, 0, v, h], [28.5 - v, 0, v, h], [v, 17.4, 28.5 - 2 * v, b])],
    A: [33, `M0 ${h}L13.8 0H19.2L33 ${h}H28.1L25 30H8L4.9 ${h}zM9.4 26H23.6L16.5 5.6z`], L: [23, box4([0, 0, v, h], [v, h - b, 23 - v, b])],
    E: [25, box4([0, 0, v, h], [v, 0, 25 - v, b], [v, 17.4, 22.3 - v, b], [v, h - b, 25 - v, b])], N: [29.5, `M0 ${h}V0H5.2L24.9 30.6V0H29.5V${h}H24.3L4.6 8.4V${h}z`],
    G: [28.5, arch(28.5, 12.6, 18.4) + box4([15.5, 18.4, 13 - v, b])]
  };
  const CHALLENGE = (() => { const list = [...'CHALLENGE'].map(l => GLYPHS[l]), gap = 56, all = list.reduce((a, [w]) => a + w + gap, -gap); let x = IMG.w / 2 - all / 2; return list.map(([w, d], i) => { const q = { x, w, path: new Path2D(d), to: STUDIO[Math.round(i * 5 / 8)] }; x += w + gap; return q; }); })();
  const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), mix = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - (1 - k) ** 3, soft = k => k * k * (3 - 2 * k), back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
  let t = 0, last = 0, done = false;

  function finish() {
    if (done) return; done = true; document.body.classList.remove('starting'); box.remove();
    removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true);
  }
  function skip(e) { e.preventDefault(); e.stopPropagation(); finish(); }

  function draw() {
    const dpr = Math.min(2, devicePixelRatio || 1), W = box.clientWidth || innerWidth, H = box.clientHeight || innerHeight;
    if (box.width !== Math.round(W * dpr) || box.height !== Math.round(H * dpr)) { box.width = Math.round(W * dpr); box.height = Math.round(H * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const hit = span(t, 0, .16), place = calm ? 1 : soft(span(t, .55, .95)), text = calm ? 1 : soft(span(t, .85, 1.2)), morph = calm ? +(t > 2) : back(span(t, 2, 2.5)), go = calm ? 0 : soft(span(t, 2.95, 3.35));
    // El negro del icono se abre en hexágono y deja ver el fondo de marca
    const open = out(span(t, .6, 1.3)) * Math.hypot(W, H) * .62;
    c.fillStyle = '#0f0f0f'; c.fillRect(0, 0, W, H);
    if (open > 0) {
      const ring = r => { c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(W / 2 + r * Math.cos(i * Math.PI / 3), H / 2 + r * Math.sin(i * Math.PI / 3)); c.closePath(); };
      c.globalCompositeOperation = 'destination-out'; ring(open); c.fill(); c.globalCompositeOperation = 'source-over';
      for (const [d, col] of [[14, '#ff0000'], [4, '#00c8c8']]) { ring(open + d); c.strokeStyle = col; c.lineWidth = 10; c.stroke(); }
    }
    // Sitio del logo: grande y en el centro; al final, donde sus hexágonos coinciden con los del menú (assets/simbolo.svg, que empieza en 0,3 y mide 65)
    const r = mark.getBoundingClientRect(), s1 = r.width / 65, k1 = s1 * HEX_W / IMG.sym, big = Math.min(W * .74, H * .62, 460), w = mix(big, IMG.w * k1, go), x = mix((W - big) / 2, r.left - IMG.x * k1 + .3 * s1, go), y = mix((H - big * IMG.h / IMG.w) / 2, r.top + .4 * s1, go), k = w / IMG.w, words = text * (1 - soft(span(t, 2.9, 3.15)));
    if (words > 0 && logo.naturalWidth) {
      const q = logo.naturalWidth / IMG.w, wide = IMG.w * text, [n0, n1] = IMG.name; c.globalAlpha = words; // las letras se descubren del centro a los lados
      c.drawImage(logo, (IMG.w - wide) / 2 * q, n0 * q, wide * q, (n1 - n0) * q, x + (IMG.w - wide) / 2 * k, y + n0 * k, wide * k, (n1 - n0) * k);
      c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.rect((IMG.w - wide) / 2, IMG.sub - 8, wide, h + 16); c.clip(); c.fillStyle = '#ff0000';
      // Cada letra de «Challenge» se pliega camino de su sitio en «Studio», y allí se despliega la nueva.
      CHALLENGE.forEach((g, n) => { const u = calm ? morph : soft(span(t, 2 + n * .025, 2.26 + n * .025)); if (u >= 1) return; c.save(); c.translate(mix(g.x + g.w / 2, g.to[0] + g.to[1] / 2, u), IMG.sub + h / 2); c.scale(1 - u * .4, 1 - u); c.translate(-g.w / 2, -h / 2); c.fill(g.path); c.restore(); });
      STUDIO.forEach(([sx, sw], n) => { const u = calm ? morph : back(span(t, 2.22 + n * .04, 2.5 + n * .04)), a = h * Math.max(0, u); if (a > 0) c.drawImage(logo, (sx - 1) * q, IMG.sub * q, (sw + 2) * q, h * q, sx - 1, IMG.sub + (h - a) / 2, sw + 2, a); });
      c.restore(); c.globalAlpha = 1;
    }
    const hs = IMG.sym / HEX_W * k, hx = x + IMG.x * k - .3 * hs, hy = y - 3.4 * hs; // símbolo dentro del logo
    const bs = Math.min(W * .8, H * .72, 560) / 1347, jolt = t < .7 && !calm ? (1 - hit) * 1 + .05 * Math.sin(t * 70) * (1 - span(t, .2, .6)) : 0, pop = 1 + .12 * Math.sin(span(t, .16, .4) * Math.PI);
    const shape = (g, p) => { // una pieza, a medio camino entre el rayo y el símbolo
      g.beginPath();
      p.bolt.forEach(([bx, by], i) => {
        const px = mix(W / 2 + (bx - 1019) * bs * pop + p.side * jolt * W * .5, x + (IMG.w / 2 + (bx - 1019) * .225) * k, place), py = mix(H / 2 + (by - 1025) * bs * pop + p.side * jolt * H * .9, y + (122 + (by - 1025) * .225) * k, place);
        g.lineTo(mix(px, hx + p.hex[i][0] * hs, morph), mix(py, hy + p.hex[i][1] * hs, morph));
      });
      g.closePath(); const m = Math.max(0, Math.min(1, morph)); g.fillStyle = g.strokeStyle = `rgb(${p.from.map((v, i) => Math.round(mix(v, p.to[i], m)))})`;
      g.fill(); if (m) { g.lineJoin = 'round'; g.lineWidth = 3.4 * hs * m; g.stroke(); }
    };
    const [cyan, red, both] = PARTS; shape(c, cyan); shape(c, red);
    if (!morph || morph === 1) { if (hit === 1 || calm) shape(c, both); } // la pieza clara nace cuando se juntan las otras dos
    else { // mientras cambia de forma, y en el rebote, es justo la zona común de las otras dos: así no asoma ni deja huecos
      const m = 60 * k, ox = x - m, oy = y - m; over.width = Math.ceil((w + 2 * m) * dpr); over.height = Math.ceil((IMG.name[0] * k + 2 * m) * dpr);
      o.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr); shape(o, cyan); o.globalCompositeOperation = 'source-in'; clip.width = over.width; clip.height = over.height; inner.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr); shape(inner, { ...red, from: both.from, to: both.to });
      o.setTransform(1, 0, 0, 1, 0, 0); o.drawImage(clip, 0, 0); c.drawImage(over, ox, oy, over.width / dpr, over.height / dpr);
      const elbow = 1 - span(morph, 0, .3); if (elbow) { c.globalAlpha = elbow; shape(c, both); c.globalAlpha = 1; } // los codos del rayo, que sí la rebasan, se despiden poco a poco
    }
    const flash = calm ? 0 : (t > .14 ? .4 * (1 - span(t, .14, .42)) : 0); if (flash) { c.fillStyle = `rgba(255,238,240,${flash})`; c.fillRect(0, 0, W, H); }
    document.body.classList.toggle('arriving', t > 3.15);
  }

  function frame(now) {
    if (done) return;
    t += Math.min(.05, (now - last) / 1000 || 0); last = now; if (t >= END) { document.body.classList.remove('arriving'); return finish(); }
    draw(); requestAnimationFrame(frame);
  }
  try { if (sessionStorage.renovada) { sessionStorage.removeItem('renovada'); finish(); return; } } catch { /* sin almacenamiento */ } // recarga para estrenar versión: la entrada ya se ha visto
  addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true);
  const begin = () => requestAnimationFrame(frame); // con el logo ya descargado; si tarda, empieza igual
  Promise.race([logo.decode?.().catch(() => {}), new Promise(r => setTimeout(r, 1200))]).then(begin);
  G.splash = { at(s) { t = s; draw(); } };
})(globalThis.G ??= {});
