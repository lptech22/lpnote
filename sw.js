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

// Mushaf: aset, font, dan data ayat disimpan agar bisa dibuka offline
const MUSHAF = 'lpnote-mushaf-v1';
const MUSHAF_ASSETS = ['/mushaf/manifest.json', '/mushaf/img/icon-192.png', '/mushaf/img/icon-512.png', '/mushaf/img/maskable-512.png'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Amiri+Quran&family=Scheherazade+New&display=swap';
const isMushafFile = (url) =>
  (url.origin === self.location.origin && MUSHAF_ASSETS.includes(url.pathname)) ||
  url.origin === 'https://fonts.gstatic.com' ||
  url.href === FONT_CSS ||
  url.href.startsWith('https://api.quran.com/api/v4/');

// Ambil dari cache dulu; kalau belum ada, ambil dari internet lalu simpan
async function cacheFirst(href) {
  const c = await caches.open(MUSHAF);
  const hit = await c.match(href, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(href);
  if (res.ok) await c.put(href, res.clone()).catch(() => {});
  return res;
}

// Font harus disiapkan saat pasang, karena halaman pertama belum dikendalikan service worker
async function precacheMushaf() {
  await Promise.all(MUSHAF_ASSETS.map(p => cacheFirst(self.location.origin + p).catch(() => {})));
  try {
    const css = await (await cacheFirst(FONT_CSS)).text();
    const fonts = css.match(/https:\/\/fonts\.gstatic\.com\/[^)'"]+/g) || [];
    await Promise.all(fonts.map(u => cacheFirst(u).catch(() => {})));
  } catch (err) {}
}

// Audio tersimpan: elemen audio meminta potongan (Range), jadi dipotong dari file utuh
async function audio(req) {
  const hit = await (await caches.open('lpnote-mushaf-audio')).match(req.url, { ignoreVary: true });
  if (!hit) return fetch(req);
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return hit;
  const blob = await hit.blob();
  const start = Number(m[1]);
  const end = Math.min(m[2] ? Number(m[2]) : blob.size - 1, blob.size - 1);
  if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

// Samakan "/lp-radio/" dan "/lp-radio" agar cache-nya satu
const normPath = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);
const isAppPage = (pathname) => APP_PAGES.includes(normPath(pathname));

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(APP_PAGES.map(p => c.add(p).catch(() => {}))))
      .then(precacheMushaf)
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
  if (e.request.method !== 'GET') return;
  if (url.href.startsWith('https://everyayah.com/data/Ghamadi_40kbps/')) return e.respondWith(audio(e.request));
  if (isMushafFile(url)) return e.respondWith(cacheFirst(url.href));
  if (url.origin !== self.location.origin || !isAppPage(url.pathname)) return;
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
