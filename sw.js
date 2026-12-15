// Keeps a copy of the app's own files so it opens without internet.
// Saved data is not here: it lives in the browser's database.
const CACHE = 'next-step-e0b719774849';
const FILES = ["./","assets/index-IyYTTMqp.js","assets/index-aATxPgVx.css","icon-192.png","icon-512.png","icon-maskable.png","icon.svg","manifest.webmanifest"];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k.startsWith('next-step-') && k !== CACHE);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // ignoreVary: hosts often send "Vary: Origin", which would hide our own saved files.
    const saved = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true, ignoreVary: true });
    return saved ?? fetch(request);
  })());
});
