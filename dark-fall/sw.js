// Dark Fall: the worker of the outer address (/dark-fall/). It only keeps the small page that leads to the game
// (/dark-fall/dark-fall/, which has its own worker), so the app starts without internet. It also takes over from the
// game's own old worker (M089 and earlier lived at this address), which would otherwise go on serving the old game.
const CACHE = 'dfdoor-1';
const SCOPE = new URL(self.registration.scope), PAGE = new URL('index.html', SCOPE).href;
const keep = async () => {
  const r = await fetch(PAGE, { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  await (await caches.open(CACHE)).put(PAGE, r);
};
self.addEventListener('install', e => e.waitUntil(keep()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data && e.data.type === 'df-activate') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== SCOPE.origin) return;
  if (u.pathname !== SCOPE.pathname && u.pathname !== SCOPE.pathname + 'index.html') return;
  e.respondWith((async () => {
    const hit = await caches.match(PAGE, { cacheName: CACHE });
    if (!hit) return fetch(e.request);
    e.waitUntil(keep().catch(() => {}));
    return hit;
  })());
});
