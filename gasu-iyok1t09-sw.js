// Gasu: recibe las notificaciones de los recordatorios aunque la app esté cerrada
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let d = { titulo: "Gasu te recuerda", texto: "Tienes un recordatorio" };
  try { d = Object.assign(d, e.data.json()); } catch (_) {}
  e.waitUntil((async () => {
    await self.registration.showNotification(d.titulo, {
      body: d.texto,
      icon: "/gasu-iyok1t09-icon192.png",
      badge: "/gasu-iyok1t09-badge.png",
      vibrate: [200, 100, 200, 100, 300],
      tag: d.id || "gasu",
      data: { url: "/gasu-iyok1t09.html" }
    });
    const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    ventanas.forEach(v => v.postMessage({ tipo: "recordatorio", texto: d.texto, id: d.id }));
  })());
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const abierta = ventanas.find(v => v.url.includes("/gasu-iyok1t09"));
    if (abierta) return abierta.focus();
    return self.clients.openWindow("/gasu-iyok1t09.html");
  })());
});
