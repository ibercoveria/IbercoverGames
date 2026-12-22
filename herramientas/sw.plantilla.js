// Permite instalar el juego y abrirlo sin conexión. El juego se guarda entero al instalar; la música, la primera vez que suena.
const VERSION = '%VERSION%', FILES = '%ARCHIVOS%', AUDIO = '%AUDIO%', SHELL = 'juego-' + VERSION, SOUND = 'audio-1';
const base = new URL('./', self.location).href;
self.addEventListener('install', e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(['./', ...FILES].map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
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
