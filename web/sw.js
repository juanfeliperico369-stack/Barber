// Sin internet: la app se guarda al abrirla; los modelos de visión (19 MB), la primera vez que se usan.
const V = '__VERSION__', CASCO = `bs-${V}`, VISION = 'bs-vision-__VISION__', LISTA = /*LISTA*/[]/*FIN*/;
self.addEventListener('install', e => e.waitUntil(caches.open(CASCO).then(c => c.addAll(LISTA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('bs-') && k !== CASCO && k !== VISION).map(k => caches.delete(k)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const vision = u.pathname.includes('/vision/');
  e.respondWith(caches.open(vision ? VISION : CASCO).then(async c => {
    const m = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')); if (m) return m;
    const r = await fetch(e.request); if (r.ok && vision) c.put(e.request, r.clone()); return r;
  }));
});
