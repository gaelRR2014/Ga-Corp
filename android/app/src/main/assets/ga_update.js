/* Ga Corporation (APK): mira si hay una versión nueva del sistema y la baja con barra.
   Va dentro de la APK, así funciona aunque la copia guardada de la web sea vieja. */
(function () {
  if (window.__gaApkUpd) return; window.__gaApkUpd = 1;
  var CACHE = 'ga-offline-v1';
  function page() {
    var p = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/openg';
    p = ({ '/graphicalos': '/gos', '/fp': '/futurepad' })[p] || p;
    return location.origin + p;
  }
  function box() {
    var d = document.getElementById('ga-upd'); if (d) return d;
    d = document.createElement('div'); d.id = 'ga-upd';
    d.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 40px);transform:translateX(-50%);z-index:2147483200;width:min(92vw,370px);box-sizing:border-box;padding:12px 14px;border-radius:20px;background:rgba(22,24,38,.9);backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 36px rgba(0,0,0,.4);color:#fff;font:14px/1.35 system-ui,-apple-system,sans-serif';
    d.innerHTML = '<div style="display:flex;align-items:center;gap:10px"><div style="flex:1;min-width:0"><b style="display:block;font-size:14.5px">Actualización de ' + (document.title || 'el sistema') + '</b><span data-t style="opacity:.75;font-size:13px"></span></div><span data-b style="display:flex;gap:6px"></span></div><div data-bar style="margin-top:9px;height:5px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden"><i style="display:block;height:100%;width:0;border-radius:3px;background:#7aa7ff;transition:width .25s"></i></div>';
    document.body.appendChild(d); return d;
  }
  function prog(p) {
    var d = box(); d.querySelector('[data-t]').textContent = 'Descargando versión nueva... ' + p + '%';
    d.querySelector('[data-b]').innerHTML = ''; d.querySelector('[data-bar]').style.display = ''; d.querySelector('[data-bar] i').style.width = p + '%';
  }
  function ready() {
    var d = box(); d.dataset.ready = '1';
    d.querySelector('[data-t]').textContent = 'Hay una versión nueva';
    d.querySelector('[data-bar]').style.display = 'none';
    d.querySelector('[data-b]').innerHTML = '<button data-y style="border:0;border-radius:999px;padding:8px 14px;background:#7aa7ff;color:#0b1020;font:700 13.5px system-ui,sans-serif">Actualizar</button><button data-n aria-label="Cerrar" style="border:0;border-radius:50%;width:32px;height:32px;background:rgba(255,255,255,.12);color:#fff;font:600 15px system-ui,sans-serif">\u00d7</button>';
    d.querySelector('[data-y]').onclick = function () { d.remove(); location.reload(); };
    d.querySelector('[data-n]').onclick = function () { d.remove(); };
  }
  var busy = false, last = 0;
  async function check() {
    if (busy || Date.now() - last < 20000 || !window.caches || !document.body) return;
    busy = true; last = Date.now();
    try {
      var key = page(), c = await caches.open(CACHE), m = await c.match(key);
      if (!m) return;                                   /* sin copia: la página ya viene de internet */
      var url = location.href.split('#')[0], h = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      var et = h.headers.get('etag'), oldEt = m.headers.get('etag');
      if (et && oldEt && et === oldEt) return;
      var old = await m.arrayBuffer();
      var r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return;
      var total = old.byteLength || 1, rd = r.body.getReader(), parts = [], got = 0, t0 = 0, shown = false;
      for (;;) {
        var x = await rd.read(); if (x.done) break;
        parts.push(x.value); got += x.value.length;
        if (Date.now() - t0 > 200) { t0 = Date.now(); if (shown || got > 30000) { shown = true; prog(Math.min(99, Math.round(got / total * 100))); } }
      }
      var buf = await new Blob(parts).arrayBuffer(), same = buf.byteLength === old.byteLength;
      if (same) { var p = new Uint8Array(buf), q = new Uint8Array(old); for (var i = 0; i < p.length; i++) if (p[i] !== q[i]) { same = false; break; } }
      if (same) { var d = document.getElementById('ga-upd'); if (d && !d.dataset.ready) d.remove(); return; }
      var hd = { 'Content-Type': r.headers.get('content-type') || 'text/html; charset=utf-8' }; if (et || r.headers.get('etag')) hd.ETag = et || r.headers.get('etag');
      await c.put(key, new Response(buf, { headers: hd }));
      ready();
    } catch (e) {} finally { busy = false; }
  }
  window.gaApkCheck = check;
  setTimeout(check, 2500);
})();
