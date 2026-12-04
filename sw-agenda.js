// Agenda Bloom in English — recebe as notificações no celular
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = {corpo: e.data ? e.data.text() : ""}; }
  if (typeof d.badge === "number" && self.navigator.setAppBadge) {
    (d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge()).catch(() => {});
  }
  e.waitUntil(self.registration.showNotification(d.titulo || "Agenda Bloom", {
    body: d.corpo || "",
    icon: "icone-agenda-192.png",
    badge: "icone-agenda-192.png",
    tag: d.tag || undefined,
    data: {url: d.url || "agenda.html"}
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "agenda.html";
  e.waitUntil(self.clients.matchAll({type: "window", includeUncontrolled: true}).then(lista => {
    for (const c of lista) {
      if (c.url.split("#")[0] === url.split("#")[0] && "focus" in c) { c.navigate && c.navigate(url).catch(() => {}); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
