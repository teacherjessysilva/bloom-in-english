/* Bloom in English · Sala de Materiais — recebe os avisos no celular/computador */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { corpo: e.data ? e.data.text() : '' }; }
  const bolinha = (typeof d.badge === 'number' && d.badge > 0 && self.navigator.setAppBadge)
    ? self.navigator.setAppBadge(d.badge).catch(() => {}) : Promise.resolve();
  e.waitUntil(bolinha.then(() => self.registration.showNotification(d.titulo || 'Bloom in English', {
    body: d.corpo || '',
    icon: 'icone-192.png',
    badge: 'icone-192.png',
    tag: d.tag || undefined,
    data: { url: d.url || self.registration.scope }
  })));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(lista => {
    for (const c of lista) {
      if (c.url.split('#')[0] === url.split('#')[0] && 'focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); }
    }
    return clients.openWindow(url);
  }));
});
