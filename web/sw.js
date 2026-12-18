// Keeps the play page, the game and the importer available offline. Network first, so a new deploy is picked up as soon as there is a connection.
// The game data (pnj.pack) never goes through here: it lives in IndexedDB, written by play.html.
const CACHE = 'pnj-play-1';
const FILES = ['play.html', 'play.webmanifest', 'play-icon-192.png', 'play-icon-512.png', 'play-apple-180.png', 'builder.js', 'aac.wasm', 'play/pacnjump.js', 'play/pacnjump.wasm'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
