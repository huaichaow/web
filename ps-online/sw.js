// Offline cache for PS Online. The build writes the list of files and a version below.
const VERSION = '8263eb9fd15e';
const PRECACHE = ["assets/CameraRawDialog-CZp8x1Zb.js","assets/ContentAwareFillDialog-DjNcstmy.js","assets/KeyboardShortcutsDialog-BABj3AY0.js","assets/LiquifyDialog-kQB9M64A.js","assets/VanishingPointDialog-Cp_yfRDZ.js","assets/contentAware.worker-CCUqZT5J.js","assets/gif-DYW3QGX7.js","assets/index-COx70KHW.js","assets/index-DSS-YZfY.css","assets/psd-DTue5J9r.js","assets/svg-upEvPNpC.js","icon-maskable.svg","icon.svg","./","manifest.webmanifest"];
const CACHE = `ps-online-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(PRECACHE.map((p) => new URL(p, self.registration.scope).href)))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ps-online-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Pages: the network first so an update shows, the cached app shell offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match(new URL('./', self.registration.scope).href, { cacheName: CACHE })),
    );
    return;
  }
  // Hashed assets: the cache first, filling it from the network.
  e.respondWith(
    caches.match(req, { cacheName: CACHE }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            void caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
