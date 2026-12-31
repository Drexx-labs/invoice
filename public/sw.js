// Push only, no caching: invoice and payment data must always come from the server.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  const d = event.data?.json()?.data || {};
  event.waitUntil(
    self.registration.showNotification(d.title || 'Drexx Invoice', {
      body: d.body || '',
      icon: '/icon-192.png',
      tag: d.tag,
      data: { url: d.url || '/dashboard' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/dashboard', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (all) => {
      const open = all.find((c) => c.url.startsWith(self.location.origin));
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
