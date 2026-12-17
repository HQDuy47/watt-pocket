const CACHE = 'watt-pocket-v3';
const SHELL = ['/', '/manifest.json', '/icon.svg'];

self.oninstall = (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
self.onactivate = (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
);

// Network first, cache as fallback; hashed JS/CSS and Tesseract from the CDN get cached on first load.
self.onfetch = (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
};
