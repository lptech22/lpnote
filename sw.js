// sw.js: service worker bersama untuk semua aplikasi di LP Note.
// Cara menambah aplikasi: tambahkan alamat halamannya ke APP_PAGES. Halaman lain tidak disentuh.

const CACHE_PREFIX = 'lpnote-pages-';
const CACHE = CACHE_PREFIX + 'v1';

// Cache lama dari versi sebelumnya yang ikut dihapus saat aktif
const LEGACY_CACHES = ['lp-radio-v2', 'lp-radio-v3', 'lp-radio-v4'];

// Alamat halaman aplikasi yang di-cache (network-first, cache sebagai cadangan saat offline)
const APP_PAGES = [
  '/lp-radio',
  '/mushaf',
];

// Samakan "/lp-radio/" dan "/lp-radio" agar cache-nya satu
const normPath = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);
const isAppPage = (pathname) => APP_PAGES.includes(normPath(pathname));

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(APP_PAGES.map(p => c.add(p).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k =>
        (k.startsWith(CACHE_PREFIX) && k !== CACHE) || LEGACY_CACHES.includes(k)
      ).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || !isAppPage(url.pathname)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(normPath(url.pathname), copy));
      }
      return res;
    }).catch(() => caches.match(normPath(url.pathname)))
  );
});
