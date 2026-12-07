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
