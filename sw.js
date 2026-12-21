/* Ga Corporation: hace que OpenG, Graphical OS y Futurepad se puedan instalar como app (y convertir en APK)
   y que funcionen SIN CONEXIÓN con las apps que no necesitan internet (juegos, notas, calculadora...).
   Con internet siempre se carga la última versión de la web y se guarda una copia para cuando no haya. */
const CACHE = 'ga-offline-v1';
const LIBS = [
  'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];
const CDN = /^(cdn\.jsdelivr\.net|fastly\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
/* las direcciones de cada sistema (la misma página puede abrirse con varios nombres) */
const PAGE = p => {
  p = p.replace(/\/+$/, '').replace(/\.html$/, '') || '/openg';
  return ({ '/graphicalos': '/gos', '/fp': '/futurepad' })[p] || p;
};
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(LIBS.map(u =>
    fetch(u, { mode: 'no-cors' }).then(r => c.put(u, r)).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k.startsWith('ga-offline')) await caches.delete(k);
  await self.clients.claim();
})()));
const offlinePage = () => new Response(
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0c1c;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
  '<div><b style="font-size:20px">Sin conexión</b><p style="opacity:.8">Abre este sistema una vez con internet y después funcionará también sin conexión.</p>' +
  '<button onclick="location.reload()" style="margin-top:8px;padding:10px 22px;border:0;border-radius:20px;background:#2f7bff;color:#fff;font-size:15px">Reintentar</button></div></body>',
  { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
/* espera la red unos segundos; si no contesta (o no hay red), usa la copia */
function withTimeout(pr, ms) { return new Promise((ok, ko) => { const t = setTimeout(() => ko(new Error('lento')), ms); pr.then(r => { clearTimeout(t); ok(r); }, er => { clearTimeout(t); ko(er); }); }); }
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (req.mode === 'navigate' && u.origin === location.origin) {
    const key = new URL(PAGE(u.pathname), location.origin).href;
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const net = fetch(req).then(r => { if (r.ok) c.put(key, r.clone()); return r; });
      try { return await withTimeout(net, (await c.match(key)) ? 7000 : 60000); }
      catch (x) { return (await c.match(key)) || offlinePage(); }
    })());
    return;
  }
  if (u.origin === location.origin) {
    if (u.pathname.startsWith('/descargas/') || u.pathname === '/sw.js') return;
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try { const r = await fetch(req); if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }
      catch (x) { const m = await c.match(req, { ignoreSearch: true }); if (m) return m; throw x; }
    })());
    return;
  }
  if (CDN.test(u.hostname)) {
    /* librerías: primero la copia (no cambian), y se actualiza por detrás */
    e.respondWith((async () => {
      const c = await caches.open(CACHE), m = await c.match(req, { ignoreVary: true });
      const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; });
      if (m) { net.catch(() => {}); return m; }
      return net;
    })());
  }
});
self.addEventListener('message', e => {
  if (e.data === 'ga-skip-waiting') self.skipWaiting();
});

/* Notificaciones: llegan aunque OpenG o Graphical OS estén cerrados.
   Si el sistema está abierto delante de ti, no se repite (el propio sistema ya te avisa). */
/* cada aviso sale con el logo de su app (carpeta notif/) */
const LOGOS = ['chat','llamadas','gamail','gaelix','gtransfer','gbank','gabot','noticias','camara','paleocraft','zaplink','codeup'];
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Ga Corporation', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cs.some(c => c.visibilityState === 'visible' && c.focused)) return;
    const os = d.os === 'openg' ? 'openg' : d.os === 'fp' ? 'fp' : 'gos', call = d.app === 'llamadas';
    await self.registration.showNotification(d.title || 'Ga Corporation', {
      body: d.body || '', tag: d.tag || undefined, renotify: !!d.tag,
      icon: LOGOS.includes(d.app) ? '/notif/' + d.app + '.png' : '/' + os + '-icon-192.png', badge: '/ga-badge.png',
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
