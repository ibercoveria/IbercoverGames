// Permite instalar el juego y abrirlo sin conexión. El juego se guarda entero al instalar; la música, la primera vez que suena.
const VERSION = '%VERSION%', FILES = '%ARCHIVOS%', SUMS = '%SUMAS%', AUDIO = '%AUDIO%', SHELL = 'juego-' + VERSION, SOUND = 'audio-1';
const base = new URL('./', self.location).href;
// Al instalar solo se descarga lo que ha cambiado: lo demás se copia de la versión anterior. Cada archivo se comprueba con su huella y se
// vuelve a pedir si falla o si llega uno antiguo; GitHub Pages rechaza a veces una petición, y antes una sola dejaba al móvil sin actualizar.
const pause = ms => new Promise(r => setTimeout(r, ms));
const good = async (r, i) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('') === SUMS[i];
async function download(i) {
  for (let n = 0; ; n++) {
    try { const r = await fetch(`${FILES[i]}?${SUMS[i]}${n || ''}`, { cache: 'reload' }); if (r.ok && await good(r, i)) return r; } catch { /* sin red un momento */ }
    if (n === 6) throw new Error(`No llega ${FILES[i]}`); await pause(400 * 2 ** n);
  }
}
async function install() {
  const c = await caches.open(SHELL), old = await Promise.all((await caches.keys()).filter(k => k.startsWith('juego-') && k !== SHELL).map(k => caches.open(k))), queue = FILES.map((_, i) => i);
  const one = async i => {
    const key = base + FILES[i]; let r; for (const o of [c, ...old]) { r = await o.match(key); if (r && await good(r, i)) break; r = null; }
    r ??= await download(i); if (FILES[i] === 'index.html') await c.put(base, r.clone()); await c.put(key, r);
  };
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()); }));
  await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(install()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('juego-') && k !== SHELL) await caches.delete(k);
  const c = await caches.open(SOUND), keep = new Set(Object.entries(AUDIO).map(([f, v]) => base + f + '?' + v)); for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));
// El audio se pide por trozos: se responde con el trozo de la copia completa.
async function sound(request, file) {
  const c = await caches.open(SOUND), key = base + file + '?' + AUDIO[file]; let full = await c.match(key);
  if (!full) { const r = await fetch(key); if (r.status !== 200) return r; await c.put(key, r.clone()).catch(() => {}); full = r; }
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || ''); if (!range || !range[1]) return full;
  const data = await full.arrayBuffer(), from = Number(range[1]), to = Math.min(range[2] ? Number(range[2]) : Infinity, data.byteLength - 1);
  if (from >= data.byteLength) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${data.byteLength}` } });
  return new Response(data.slice(from, to + 1), { status: 206, headers: { 'content-type': 'audio/mpeg', 'accept-ranges': 'bytes', 'content-length': String(to - from + 1), 'content-range': `bytes ${from}-${to}/${data.byteLength}` } });
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || !url.href.startsWith(base)) return; // el servidor del ranking va siempre por la red
  const file = decodeURIComponent(url.pathname.slice(new URL(base).pathname.length));
  if (file in AUDIO) return e.respondWith(sound(e.request, file));
  if (e.request.mode === 'navigate' && (file === '' || file === 'index.html')) return e.respondWith(caches.open(SHELL).then(c => c.match('./')).then(r => r || fetch(e.request)));
  if (FILES.includes(file)) e.respondWith(caches.open(SHELL).then(c => c.match(base + file)).then(r => r || fetch(e.request)));
});
