// Offline-Speicher. Große Dateien (lib/) nur aus dem Speicher, die Seite selbst wird im Hintergrund aktualisiert.
// Bei neuer Erkennungs-Bibliothek die Nummer erhöhen.
const V = 'technik-check-1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'lib/vision_bundle.js', 'lib/vision_wasm_internal.js', 'lib/vision_wasm_internal.wasm', 'lib/pose_model_1.b64.txt', 'lib/pose_model_2.b64.txt'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const save = (req, res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(req, c)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const lib = url.origin === location.origin && url.pathname.includes('/lib/');
  e.respondWith(caches.match(req, {ignoreSearch: true}).then(hit => {
    if (hit && lib) return hit;
    const net = fetch(req).then(res => save(req, res));
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }   // sofort aus dem Speicher, neue Fassung fürs nächste Mal
    return net.catch(() => req.mode === 'navigate' ? caches.match('index.html') : new Response('', {status: 504}));
  }));
});
