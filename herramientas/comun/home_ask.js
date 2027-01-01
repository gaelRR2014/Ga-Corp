/* Al cambiar de sistema desde el que era el inicio predeterminado: pregunta si el nuevo debe ser el inicio. (copiado en GOS y OpenG, marcas GAHOME) */
window.gaAskHome=function(){try{
  const t=+localStorage.getItem('ga_ask_home')||0;if(!t)return;
  const A=window.GaAndroid;if(!A||!A.isLauncher||!A.openLauncherSettings){localStorage.removeItem('ga_ask_home');return}
  if(Date.now()-t>180000||A.isLauncher()){localStorage.removeItem('ga_ask_home');return}
  if(document.getElementById('ga-home-ask'))return;
  localStorage.removeItem('ga_ask_home');
  const n=(document.title||'Este sistema').split(/[·|-]/)[0].trim();
  const d=document.createElement('div');d.id='ga-home-ask';
  d.style.cssText='position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:system-ui,-apple-system,sans-serif';
  d.innerHTML='<div style="width:min(88vw,380px);background:rgba(28,30,40,.96);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.5)"><div style="font-size:19px;font-weight:700;margin-bottom:8px">¿Quieres que '+n.replace(/[<>&"]/g,'')+' sea tu inicio?</div><div style="font-size:14px;opacity:.75;line-height:1.45;margin-bottom:18px">Antes usabas otro sistema como inicio predeterminado. Si dices que sí, se abre la pantalla de Android para elegirlo: toca '+n.replace(/[<>&"]/g,'')+'.</div><div style="display:flex;gap:10px;justify-content:flex-end"><button data-r="no" style="border:0;border-radius:14px;padding:11px 16px;background:rgba(255,255,255,.1);color:#fff;font-size:15px">Ahora no</button><button data-r="si" style="border:0;border-radius:14px;padding:11px 16px;background:#4f8bff;color:#fff;font-size:15px;font-weight:600">Sí, cambiar</button></div></div>';
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b&&e.target!==d)return;d.remove();if(b&&b.dataset.r==='si')try{A.openLauncherSettings()}catch(x){}});
  document.body.appendChild(d);
}catch(e){}};
window.gaMarkHome=function(s){try{if(s&&s.fromLauncher){localStorage.setItem('ga_ask_home',String(Date.now()));setTimeout(window.gaAskHome,1800)}}catch(e){}};
setTimeout(window.gaAskHome,2500);
/* al apagar el sistema en la APK, si es el inicio predeterminado: se va al inicio que traía el aparato */
window.gaLeaveLauncher=function(){try{if(window.gaWinPower)gaWinPower()}catch(e){}try{const A=window.GaAndroid;if(A&&A.isLauncher&&A.openStockLauncher&&A.isLauncher())setTimeout(()=>{try{A.openStockLauncher()}catch(e){}},700)}catch(e){}};
/* OpenG para Windows (.exe): al apagar, hace lo que diga Ajustes (cerrar la app, apagar el PC o preguntar) */
window.gaWinPower=function(){try{const W=window.GaWindows;if(!W)return;setTimeout(()=>{W.get().then(c=>{const p=(c&&c.power)||'close';
  if(p==='shutdown')W.shutdown();
  else if(p==='ask'&&window.gaSwitchMsg)gaSwitchMsg('Apagar','¿Qué quieres hacer?',[['Quedarme'],['Cerrar OpenG',()=>W.quit()],['Apagar el PC',()=>W.shutdown()]]);
  else W.quit()}).catch(()=>{})},900)}catch(e){}};
