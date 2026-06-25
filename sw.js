const CACHE = 'v2';
const CDN_ASSETS = [
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(CDN_ASSETS)));
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.map(k => k !== CACHE && caches.delete(k)))
        )
    );
});

self.addEventListener('fetch', e => {
    const req = e.request;

    if (req.mode === 'navigate') {
        e.respondWith(
            fetch(req)
                .then(res => {
                    const copy = res.clone();
                    caches.open(CACHE).then(c => c.put(req, copy));
                    return res;
                })
                .catch(() => caches.match(req))
        );
        return;
    }

    if (CDN_ASSETS.includes(req.url)) {
        e.respondWith(caches.match(req).then(r => r || fetch(req)));
        return;
    }

    // everything else: network only
});
