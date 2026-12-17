const CACHE = 'tien-dien-v1';
const VO = ['./', 'index.html', 'app.js', 'calc.js', 'manifest.json', 'icon.svg'];

self.oninstall = (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(VO)));
self.onactivate = (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
);

// Mạng trước, lỗi mạng thì lấy bản đã lưu; Tesseract tải từ CDN cũng được lưu lại cho lần sau.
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
