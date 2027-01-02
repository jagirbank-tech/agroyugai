// The installed app opens without internet too. The newest version always comes first; the saved copy is only used when there is no connection.
const SHELL = 'agroyug-shell-1', FILES = ['/', '/districts.js', '/say.js', '/app.js', '/more.js', '/market.js', '/anudan.js', '/darta.js', '/install.js', '/manifest.webmanifest', '/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== SHELL) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  // Only the public page and its files. Never /api (prices, phone numbers, accounts) and never /admin.
  const key = r.mode === 'navigate' ? (u.pathname === '/' ? '/' : null) : FILES.includes(u.pathname) ? u.pathname : null; if (!key) return;
  e.respondWith((async () => {
    const c = await caches.open(SHELL);
    try { const x = await fetch(r); if (x.ok && !x.redirected) e.waitUntil(c.put(key, x.clone())); return x; }
    catch (err) { const old = await c.match(key); if (old) return old; throw err; }
  })());
});
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(d.title || 'एग्रो युग एआई', { body: d.body || 'तपाईंलाई मिल्ने नयाँ सामान आयो', icon: '/icon-192.png', badge: '/icon-192.png', lang: 'ne', data: { url: d.url || '/#kinbech' } })); });
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL(e.notification.data.url, self.location.origin); if (u.origin === self.location.origin) e.waitUntil(self.clients.openWindow(u.href)); });
