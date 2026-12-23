// Service worker voor de startpagina (scope "/").
// Bemoeit zich alleen met de eigen bestanden van de portal; alle andere verzoeken
// (de spellen, die elk hun eigen service worker hebben) gaan ongemoeid door.
const VERSION = 'portal-v3';
const FILES = [
  '/',
  '/manifest.webmanifest',
  '/icons/lumi2d.png',
  '/icons/dozendoolhof.png',
  '/icons/rekenwereld.png',
  '/icons/taalwereld.png',
  '/icons/galgje.png',
  '/icons/kleurenbus.png',
  '/icons/favicon.png',
  '/icons/apple-touch-icon.png',
  '/icons/portal-192.png',
  '/icons/portal-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('portal-') && k !== VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!FILES.includes(path)) return; // niet van ons: gewoon doorlaten

  if (path === '/') {
    // Startpagina: eerst online proberen (altijd de nieuwste), anders uit de cache.
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(VERSION).then((c) => c.put('/', copy));
          return res;
        })
        .catch(() => caches.match('/'))
    );
    return;
  }

  // Plaatjes en manifest: uit de cache, anders online.
  event.respondWith(caches.match(path).then((hit) => hit || fetch(event.request)));
});
