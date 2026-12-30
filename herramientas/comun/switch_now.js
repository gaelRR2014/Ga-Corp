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
  let done=false;
  const go=()=>{if(done)return;done=true;
    try{if(A&&A.isGaInstalled&&A.openGaSystem&&A.isGaInstalled(to)&&A.openGaSystem(to,JSON.stringify(s||{})))return}catch(e){}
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
