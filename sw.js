/* Ga Corporation: hace que OpenG, Graphical OS y Futurepad se puedan instalar como app (y convertir en APK)
   y que funcionen SIN CONEXIÓN con las apps que no necesitan internet (juegos, notas, calculadora...).
   Abre al momento con la copia guardada; la versión nueva se baja por detrás y el sistema avisa para actualizar. */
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
  /* las APK y otros archivos no se guardan nunca (una copia vieja daba "el paquete no es válido") */
  try { const c = await caches.open(CACHE); for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p.startsWith('/descargas/') || /\.(apk|zip|pdf)$/i.test(p)) await c.delete(r); } } catch (x) {}
  await self.clients.claim();
})()));
const offlinePage = () => new Response(
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0c1c;color:#fff;font:16px system-ui,sans-serif;text-align:center;padding:24px;box-sizing:border-box">' +
  '<div><b style="font-size:20px">Sin conexión</b><p style="opacity:.8">Abre este sistema una vez con internet y después funcionará también sin conexión.</p>' +
  '<button onclick="location.reload()" style="margin-top:8px;padding:10px 22px;border:0;border-radius:20px;background:#2f7bff;color:#fff;font-size:15px">Reintentar</button></div></body>',
  { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
/* espera la red unos segundos; si no contesta (o no hay red), usa la copia */
/* una página bajada a medias (se cortó internet) no se guarda ni se usa: dejaría el sistema en negro */
function htmlOk(buf) { try { const b = new Uint8Array(buf); if (b.length < 2000) return false; return new TextDecoder().decode(b.subarray(Math.max(0, b.length - 2048))).toLowerCase().includes('</html>'); } catch (x) { return false; } }
function withTimeout(pr, ms) { return new Promise((ok, ko) => { const t = setTimeout(() => ko(new Error('lento')), ms); pr.then(r => { clearTimeout(t); ok(r); }, er => { clearTimeout(t); ko(er); }); }); }
async function tell(key, msg) {
  for (const cl of await self.clients.matchAll({ type: 'window' })) if (pageOf(cl.url) === key) cl.postMessage(msg);
}
let checking = {};
async function checkNew(key, url, old, c) {
  if (checking[key]) return; checking[key] = 1;
  try {
    const r = await fetch(url, { cache: 'no-cache', credentials: 'same-origin' });
    if (!r.ok || r.type !== 'basic') return;
    const et = r.headers.get('etag'), oldEt = old.headers.get('etag');
    if (et && oldEt && et === oldEt) { try { r.body.cancel(); } catch (x) {} return; }
    /* se baja con progreso; el tamaño de la copia vieja sirve para calcular el % */
    const oldBuf = await old.arrayBuffer(), total = Number(r.headers.get('content-length')) > oldBuf.byteLength * 0.8 ? Number(r.headers.get('content-length')) : oldBuf.byteLength;
    const rd = r.body.getReader(), parts = []; let got = 0, last = 0, shown = false;
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      parts.push(value); got += value.length;
      const now = Date.now();
      if (now - last > 200) { last = now; if (!et || shown || got > 30000) { shown = true; tell(key, { type: 'ga-dl', p: Math.min(99, Math.round(got / total * 100)) }); } }
    }
    const buf = await new Blob(parts).arrayBuffer();
    if (!htmlOk(buf)) { if (shown) tell(key, { type: 'ga-dl-none' }); return; }
    let same = buf.byteLength === oldBuf.byteLength;
    if (same) { const p = new Uint8Array(buf), q = new Uint8Array(oldBuf); for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) { same = false; break; } }
    if (same) { if (shown) tell(key, { type: 'ga-dl-none' }); return; }
    const h = { 'Content-Type': r.headers.get('content-type') || 'text/html; charset=utf-8' }; if (et) h.ETag = et;
    await c.put(key, new Response(buf, { headers: h }));
    await c.put(key + '?ga-nueva=1', new Response('1'));
    tellUpdate(key);
  } finally { delete checking[key]; }
}
const pageOf = url => { try { const v = new URL(url); return new URL(PAGE(v.pathname), location.origin).href; } catch (x) { return ''; } };
const pongs = {};
async function tellUpdate(key) {
  const cls = (await self.clients.matchAll({ type: 'window' })).filter(cl => pageOf(cl.url) === key);
  for (const cl of cls) { cl.postMessage({ type: 'ga-update' }); cl.postMessage({ type: 'ga-ping' }); }
  await new Promise(ok => setTimeout(ok, 4000));
  /* las páginas viejas no saben enseñar el aviso: se recargan solas para coger la versión nueva */
  for (const cl of cls) if (!pongs[cl.id] && cl.navigate) { try { await cl.navigate(cl.url); } catch (x) {} }
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  /* descargas (APK) y archivos que no son páginas: siempre directos de internet, sin copia */
  if (u.origin === location.origin && (u.pathname.startsWith('/descargas/') || /\.(apk|zip|pdf)$/i.test(u.pathname))) return;
  if (req.mode === 'navigate' && u.origin === location.origin && /\.[a-z0-9]{2,5}$/i.test(u.pathname) && !/\.html?$/i.test(u.pathname)) return;
  if (req.mode === 'navigate' && u.origin === location.origin) {
    /* abre al momento con la copia guardada; la versión nueva se baja por detrás
       (con barra de progreso en el sistema) y luego sale "Hay una versión nueva · Actualizar" */
    const key = new URL(PAGE(u.pathname), location.origin).href;
    e.respondWith((async () => {
      const c = await caches.open(CACHE); let m = await c.match(key);
      /* viene de Cambiar de sistema: primero la versión de internet, así no hay que volver a actualizar */
      if (m && u.searchParams.has('ga-fresh')) {
        try { const r = await withTimeout(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }), 8000);
          if (r.ok && r.type === 'basic') { const buf = await r.clone().arrayBuffer(); if (!htmlOk(buf)) throw new Error('a medias'); const h = { 'Content-Type': r.headers.get('content-type') || 'text/html; charset=utf-8' }; const et = r.headers.get('etag'); if (et) h.ETag = et;
            await c.put(key, new Response(buf, { headers: h })); await c.delete(key + '?ga-nueva=1'); return r; } } catch (x) {}
      }
      if (m) { let ok = false; try { ok = htmlOk(await m.clone().arrayBuffer()); } catch (x) {} if (!ok) { await c.delete(key); m = null; } }
      if (!m) {
        const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') { const cl = r.clone(); cl.arrayBuffer().then(buf => { if (htmlOk(buf)) c.put(key, new Response(buf, { headers: { 'Content-Type': cl.headers.get('content-type') || 'text/html; charset=utf-8', ...(cl.headers.get('etag') ? { ETag: cl.headers.get('etag') } : {}) } })); }).catch(() => {}); } return r; });
        try { return await withTimeout(net, 60000); } catch (x) { return offlinePage(); }
      }
      await c.delete(key + '?ga-nueva=1');
      e.waitUntil(checkNew(key, req.url, m.clone(), c).catch(() => {}));
      return m;
    })());
    return;
  }
  if (u.origin === location.origin) {
    if (u.pathname.startsWith('/descargas/') || u.pathname === '/sw.js') return;
    /* imágenes: primero la copia (abre más rápido) y se actualiza por detrás */
    if (/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(u.pathname)) {
      e.respondWith((async () => {
        const c = await caches.open(CACHE), m = await c.match(req, { ignoreSearch: true });
        const net = fetch(req).then(r => { if (r.ok && r.type === 'basic') c.put(req, r.clone()); return r; });
        if (m) { e.waitUntil(net.catch(() => {})); return m; }
        return net;
      })());
      return;
    }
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
  const d = e.data || {}, src = e.source; if (!src || !src.url) return;
  const key = pageOf(src.url);
  if (d.type === 'ga-pong') { pongs[src.id] = 1; return; }
  /* el sistema vuelve a primer plano (APK o app abierta mucho rato): mirar si hay versión nueva */
  if (d.type === 'ga-check') { e.waitUntil(caches.open(CACHE).then(async c => { const m = await c.match(key); if (m) await checkNew(key, src.url, m, c); }).catch(() => {})); return; }
  if (d.type === 'ga-upd?') e.waitUntil(caches.open(CACHE).then(c => c.match(key + '?ga-nueva=1')).then(m => { if (m) src.postMessage({ type: 'ga-update' }); }));
  if (d.type === 'ga-upd-clear') e.waitUntil(caches.open(CACHE).then(c => c.delete(key + '?ga-nueva=1')));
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
