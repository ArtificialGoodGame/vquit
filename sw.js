const version = 'vquit-2';
const files = ['./','index.html','style.css','app.js','arabic.woff2','bold.woff2','manifest.webmanifest',
  'icon192.png','icon512.png','scene0.webp','scene1.webp','scene2.webp','scene3.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.delete('vquit-1').then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(version).then(async cache =>
    await cache.match(event.request, {ignoreSearch:true}) || fetch(event.request)));
});
