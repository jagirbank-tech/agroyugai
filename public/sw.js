// Only for notices to buyers. It stores nothing and does not touch the pages.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(d.title || 'एग्रो युग एआई', { body: d.body || 'तपाईंलाई मिल्ने नयाँ सामान आयो', icon: '/icon-192.png', badge: '/icon-192.png', lang: 'ne', data: { url: d.url || '/#kinbech' } })); });
self.addEventListener('notificationclick', e => { e.notification.close(); const u = new URL(e.notification.data.url, self.location.origin); if (u.origin === self.location.origin) e.waitUntil(self.clients.openWindow(u.href)); });
