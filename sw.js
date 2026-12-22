// Se retira el guardado viejo: dejaba a la gente con la página anterior (22-dic-2026).
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (x) { return caches.delete(x); })); }).then(function () { return self.registration.unregister(); }));
});
