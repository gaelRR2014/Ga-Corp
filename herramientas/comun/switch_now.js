/* Cambio entre sistemas con un toque: al pulsar el icono se cambia directamente (sin abrir la app).
   OpenG -> Futurepad, Futurepad -> OpenG. Graphical OS solo puede usar Graphical OS.
   APK: abre la APK del otro si está instalada; si no, la web. Copiado en GOS y OpenG (marcas GASWITCH) con swa_build.py. */
window.gaSwitchNow=function(){try{
  const SYS={openg:{n:'OpenG',img:'/openg-icon-192.png',url:'/openg',c1:'#7a6bff',c2:'#3fb8ff'},futurepad:{n:'Futurepad',img:'/fp-icon-192.png',url:'/futurepad',c1:'#2fd6b0',c2:'#4f8bff'}};
  const t=document.title||'';const here=/futurepad/i.test(t)?'futurepad':/graphical/i.test(t)?'gos':'openg';
  if(here==='gos'){try{notify('Cambio entre sistemas','Desde Graphical OS solo se puede usar Graphical OS.')}catch(e){}return false}
  if(window.__gaSwitching)return false;window.__gaSwitching=1;setTimeout(()=>{window.__gaSwitching=0},6000);
  const to=here==='openg'?'futurepad':'openg';
  let s=null;try{s=window.gaExportSession?gaExportSession():null}catch(e){}
  const A=window.GaAndroid;
  try{if(s&&A&&A.isLauncher&&A.isLauncher())s.fromLauncher=1}catch(e){}
  /* en la APK, el otro sistema tiene sus datos (usuarios, Face ID...) en su propia app: abrir su web aquí dentro sale vacía.
     Así que solo se cambia abriendo su APK; si no se puede, se explica qué hacer */
  if(A){let can=false,inst=false;try{can=!!(A.isGaInstalled&&A.openGaSystem);inst=can&&A.isGaInstalled(to)}catch(e){}
    if(!inst){window.__gaSwitching=0;
      gaSwitchMsg(can?SYS[to].n+' no está instalado':'Hace falta la APK 2.00',
        can?'Instala la app de '+SYS[to].n+' para pasar a ella con tus usuarios y tu Face ID.'
           :'Para pasar a '+SYS[to].n+' con tus usuarios y tu Face ID, esta app y la de '+SYS[to].n+' tienen que tener la versión 2.00. Cuando esté lista te saldrá el aviso de APK nueva.',
        can?[['Ahora no'],['Descargar APK',()=>{location.href='/descargas/'+(to==='openg'?'OpenG':'Futurepad')+'.apk'}]]:[['Entendido']]);
      return false}}
  let done=false;
  const go=()=>{if(done)return;done=true;
    try{if(A&&A.openGaSystem(to,JSON.stringify(s||{})))return}catch(e){}
    if(A){window.__gaSwitching=0;const x=document.getElementById('ga-swa');if(x)x.remove();gaSwitchMsg('No se ha podido abrir '+SYS[to].n,'Ábrelo desde la pantalla de inicio de Android.',[['Entendido']]);return}
    try{if(s)localStorage.setItem('ga_switch',JSON.stringify(Object.assign({t:Date.now()},s)))}catch(e){}
    location.href=SYS[to].url+'?ga-fresh=1'};
  const L=here==='openg'?[1,3]:[5,6];
  const sys=k=>({name:SYS[k].n,img:SYS[k].img,c1:SYS[k].c1,c2:SYS[k].c2});
  try{gaSwitchAnim(L[Math.floor(Math.random()*L.length)],sys(here),sys(to),go,true)}catch(e){go()}
  setTimeout(go,4000);return true;
}catch(e){return false}};
/* al llegar de otro sistema: si hay una versión nueva, se pone sola (sin volver a pulsar Actualizar) */
window.gaArrived=function(){window.__gaArrived=Date.now();try{const c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(c){c.postMessage({type:'ga-upd?'});c.postMessage({type:'ga-check'})}}catch(e){}};
(function(){let w=false;try{w=/[?&]ga-fresh=1/.test(location.search)||!!localStorage.getItem('ga_switch')}catch(e){}
  if(/[?&]ga-fresh=1/.test(location.search))try{history.replaceState(history.state,'',location.pathname+location.search.replace(/[?&]ga-fresh=1/,'').replace(/^&/,'?')+location.hash)}catch(e){}
  if(w){window.__gaArrived=Date.now();try{sessionStorage.removeItem('gos_picked');sessionStorage.removeItem('fp_picked')}catch(e){}addEventListener('load',()=>setTimeout(window.gaArrived,800))}})();
/* aviso sencillo (sin emojis) */
window.gaSwitchMsg=function(title,text,btns){try{const o=document.getElementById('ga-swm');if(o)o.remove();
  const e=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const d=document.createElement('div');d.id='ga-swm';
  d.style.cssText='position:fixed;inset:0;z-index:2147483300;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font-family:system-ui,-apple-system,sans-serif';
  d.innerHTML='<div style="width:min(88vw,390px);background:rgba(28,30,40,.97);color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:24px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.5)"><div style="font-size:19px;font-weight:700;margin-bottom:8px">'+e(title)+'</div><div style="font-size:14px;opacity:.78;line-height:1.45;margin-bottom:18px">'+e(text)+'</div><div style="display:flex;gap:10px;justify-content:flex-end">'+
    btns.map((b,i)=>'<button data-i="'+i+'" style="border:0;border-radius:14px;padding:11px 16px;font-size:15px;color:#fff;'+(i===btns.length-1?'background:#4f8bff;font-weight:600':'background:rgba(255,255,255,.1)')+'">'+e(b[0])+'</button>').join('')+'</div></div>';
  d.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b&&ev.target!==d)return;d.remove();if(b){const f=btns[+b.dataset.i][1];if(f)f()}});
  document.body.appendChild(d)}catch(e){}};
