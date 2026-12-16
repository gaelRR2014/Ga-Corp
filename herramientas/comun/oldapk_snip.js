/* ===== app antigua de Android: pide instalar la nueva (avisos y tonos separados) ===== */
(function(){
  if(window.GaAndroid) return;                                   // ya es la app nueva
  const P=location.pathname, OSK=/futurepad|\/fp/.test(P)?'futurepad':/gos|graphical/.test(P)?'gos':'openg';
  if(OSK==='futurepad') return;                                  // Futurepad no tenía app antigua
  try{ const r=document.referrer||''; if(r.indexOf('android-app://')===0) localStorage.setItem('ga_old_apk', r.slice(14).split('/')[0]); }catch(e){}
  let old=''; try{ old=localStorage.getItem('ga_old_apk')||''; }catch(e){}
  const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
  if(!old||!standalone) return;
  try{ if(sessionStorage.getItem('ga_old_apk_later')) return; }catch(e){}
  const NAME=OSK==='gos'?'Graphical OS':'OpenG', FILE=OSK==='gos'?'GraphicalOS.apk':'OpenG.apk';
  function show(){
    if(document.getElementById('gaoldapk')) return;
    const d=document.createElement('div'); d.id='gaoldapk';
    d.style.cssText='position:fixed;inset:0;z-index:2147483500;display:flex;align-items:center;justify-content:center;padding:22px;box-sizing:border-box;background:rgba(0,0,0,.45);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-family:system-ui,sans-serif;color:#fff';
    d.innerHTML='<div style="width:min(400px,100%);padding:24px 22px 18px;border-radius:28px;background:rgba(30,34,52,.88);text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.3)">'
      +'<img src="/'+(OSK==='gos'?'gos':'openg')+'-icon-192.png" alt="" style="width:72px;height:72px;border-radius:20px">'
      +'<b style="display:block;font-size:19px;margin:14px 0 8px">Hay una app nueva de '+NAME+'</b>'
      +'<p style="margin:0 0 6px;opacity:.85;font-size:14.5px;line-height:1.5">Ahora los avisos tienen <b>tonos separados</b> (llamadas, chat, GaMail...) y las llamadas suenan aunque la app esté cerrada.</p>'
      +'<p style="margin:0 0 16px;opacity:.7;font-size:13.5px;line-height:1.45">1. Descarga la app nueva.<br>2. Desinstala esta app.<br>3. Instala la nueva y entra con tu cuenta Ga. No pierdes nada.</p>'
      +'<a href="/descargas/'+FILE+'" download="'+NAME+'.apk" style="display:block;padding:12px;border-radius:22px;background:#2f7bff;color:#fff;font-weight:600;text-decoration:none;margin-bottom:8px">Descargar la app nueva</a>'
      +'<button style="border:0;background:none;color:#fff;opacity:.7;font:500 14px system-ui,sans-serif;padding:8px">Más tarde</button></div>';
    d.querySelector('button').onclick=()=>{ try{ sessionStorage.setItem('ga_old_apk_later','1'); }catch(e){} d.remove(); };
    document.body.appendChild(d);
  }
  addEventListener('load',()=>setTimeout(show,2500));
})();
