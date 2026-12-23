// Abre la web publicada en Chrome como la primera vez en un móvil: elige nick, mira los candados y el ranking, y vuelve a abrirla sin conexión.
// Uso: npm i --no-save playwright-core && node herramientas/comprobar-web.js https://direccion/
const { chromium } = require('playwright-core'), assert = require('node:assert'), url = process.argv[2];
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errors = []; let shaky = false;
  p.on('pageerror', e => errors.push(e.message)); p.on('framenavigated', f => { if (f === p.mainFrame() && shaky) { shaky = false; errors.length = 0; } }); p.on('response', r => { if (r.status() < 400) return; const what = `${r.status()} ${r.url()}`; if (r.status() === 503) { shaky = true; console.log('GitHub Pages:', what); } else errors.push(what); }); // un 503 suelto es pasajero: la página se recarga sola
  await p.goto(url); await p.waitForSelector('#welcome[open]', { timeout: 20000 }); await p.fill('#nick', 'Robot ' + Math.random().toString(36).slice(2, 8)); await p.click('#welcome .big'); await p.waitForSelector('#welcome', { state: 'hidden', timeout: 20000 });
  try {
    assert.deepEqual(await p.evaluate(() => G.config.route.map(id => G.online.open(id))), [true, false, false], 'solo el primer mundo abierto');
    await p.click('#ranks'); await p.waitForFunction(() => !/Cargando/.test(document.getElementById('where').textContent)); console.log('Ranking:', await p.textContent('#where')); await p.click('#back');
    await p.evaluate(() => navigator.serviceWorker.ready); const m = await (await ctx.request.get(new URL('manifest.json', url).href)).json(); assert.equal(m.name, 'Ibercover Challenge');
    for (const id of ['goya', 'camoes']) { // fichas: el vídeo en bucle arranca solo y al tocarlo se abre el entero
      const plays = q => p.waitForFunction(q => { const v = document.querySelector(q); return v && !v.paused && v.currentTime > .3; }, q, { timeout: 30000 });
      await p.evaluate(id => { G.openFicha(id); G.ficha.page('proyecto'); }, id); await plays('#ficha .reel video'); await p.click('#ficha .reel'); await plays('#ficha .film video'); await p.click('#ficha .film .big'); await p.click('#ficha .foot .big'); console.log('Ficha con vídeo:', id);
    }
    const cdp = await ctx.newCDPSession(p), bad = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito'); assert.deepEqual(bad, [], 'se puede instalar');
    await ctx.setOffline(true); await p.reload(); await p.waitForFunction(() => document.getElementById('me') && !document.body.classList.contains('starting'), null, { timeout: 20000 }); assert.equal(await p.isVisible('#play'), true); await ctx.setOffline(false);
  } finally { await ctx.setOffline(false); await p.evaluate(() => G.online.remove()); await b.close(); }
  assert.deepEqual(errors, []); console.log('Web correcta');
})().catch(e => { console.error(e); process.exit(1); });
