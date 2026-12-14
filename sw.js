/* Ga Corporation: hace que OpenG y Graphical OS se puedan instalar como app (y convertir en APK).
   No guarda copias: siempre se carga la última versión de la web. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0c1c;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
    'Sin conexión. Conéctate a internet para usar Ga Corporation.</body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});

/* Notificaciones: llegan aunque OpenG o Graphical OS estén cerrados.
   Si el sistema está abierto delante de ti, no se repite (el propio sistema ya te avisa). */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Ga Corporation', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cs.some(c => c.visibilityState === 'visible' && c.focused)) return;
    const os = d.os === 'openg' ? 'openg' : d.os === 'fp' ? 'fp' : 'gos', call = d.app === 'llamadas';
    await self.registration.showNotification(d.title || 'Ga Corporation', {
      body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
      icon: '/' + os + '-icon-192.png', badge: '/ga-badge.png',
      vibrate: call ? [400, 200, 400, 200, 400] : [120],
      requireInteraction: call,
      data: { url: '/' + (os === 'fp' ? 'futurepad' : os) + (d.app ? '?app=' + encodeURIComponent(d.app) : ''), os }
    });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {}, url = data.url || '/gos', os = data.os || 'gos';
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const same = cs.find(c => new URL(c.url).pathname.replace(/\.html$/, '').replace('/graphicalos', '/gos').replace('/futurepad', '/fp').startsWith('/' + os));
    if (same) { try { same.postMessage({ gaPushOpen: data }); } catch (x) {} return same.focus(); }
    return self.clients.openWindow(url);
  })());
});
