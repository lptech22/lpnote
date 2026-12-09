const CACHE = 'lp-radio-v3';
const PAGE = '/radio-fm';
const STATE_URL = '/__radio_state';
const TAG = 'lp-radio';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(PAGE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Status radio disimpan di cache agar tetap terbaca meski service worker sempat berhenti
async function getState() {
  const c = await caches.open(CACHE);
  const r = await c.match(STATE_URL);
  return r ? r.json() : { on: false };
}
async function setState(st) {
  const c = await caches.open(CACHE);
  await c.put(STATE_URL, new Response(JSON.stringify(st), { headers: { 'Content-Type': 'application/json' } }));
}

function options(st) {
  const playing = st.status === 'playing';
  return {
    body: st.body,
    icon: st.icon,
    tag: TAG,
    silent: true,
    requireInteraction: true,
    renotify: false,
    actions: playing
      ? [{ action: 'pause', title: 'Jeda' }, { action: 'stop', title: 'Berhenti' }]
      : [{ action: 'play', title: 'Lanjut' }, { action: 'stop', title: 'Berhenti' }]
  };
}

async function showNotif(payload) {
  const st = { ...payload, on: true, shownAt: Date.now() };
  await setState(st);
  try {
    await self.registration.showNotification(st.title, options(st));
  } catch (err) {
    // Izin notifikasi belum diberikan atau ditolak
  }
}

async function hideNotif() {
  const st = await getState();
  await setState({ ...st, on: false });
  const list = await self.registration.getNotifications({ tag: TAG });
  list.forEach(n => n.close());
}

self.addEventListener('message', e => {
  const m = e.data || {};
  if (m.type === 'show') e.waitUntil(showNotif(m.payload));
  if (m.type === 'hide') e.waitUntil(hideNotif());
});

// Swipe/tutup oleh pengguna: munculkan lagi selama radio masih menyala
self.addEventListener('notificationclose', e => {
  e.waitUntil((async () => {
    const st = await getState();
    // Batas waktu mencegah loop jika Chrome menganggap pembaruan sebagai penutupan
    if (st.on && Date.now() - (st.shownAt || 0) > 1500) {
      try { await self.registration.showNotification(st.title, options(st)); } catch (err) {}
    }
  })());
});

// Tombol di notifikasi dan klik badan notifikasi
self.addEventListener('notificationclick', e => {
  const action = e.action;
  e.waitUntil((async () => {
    if (action === 'stop') {
      // Tandai mati dulu, baru tutup notifikasi, agar tidak dimunculkan lagi
      const st = await getState();
      await setState({ ...st, on: false });
      const list = await self.registration.getNotifications({ tag: TAG });
      list.forEach(n => n.close());
    }
    const wins = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const win = wins.find(w => w.url.includes(PAGE));
    if (win) {
      if (action) win.postMessage({ type: 'cmd', cmd: action });
      return win.focus();
    }
    return clients.openWindow(PAGE);
  })());
});

// Halaman radio: network-first, cache sebagai cadangan saat offline
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname !== PAGE) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(PAGE, copy));
      }
      return res;
    }).catch(() => caches.match(PAGE))
  );
});
