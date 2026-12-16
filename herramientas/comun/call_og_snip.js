/* ===== contestar desde la pantalla de llamada de la app de Android:
   directo a la llamada (sin logo ni bloqueo) y, al colgar, pantalla de bloqueo (sin logo) ===== */
(function(){
  window.gaCallMode=false;
  window.gaStartCall=function(){
    window.gaCallMode=true;
    try{localStorage.setItem('gp_auto_answer',String(Date.now()+45000))}catch(e){}
    const b=document.getElementById('boot');if(b){b.style.transition='none';b.classList.add('hide');b.style.display='none'}
    try{window.hideLockScreen&&hideLockScreen()}catch(e){}
    try{window._gaPushApp=null;openApp('llamadas')}catch(e){}
  };
  addEventListener('message',e=>{
    const d=e.data;if(!d||d.type!=='ga-call-ended'||!window.gaCallMode)return;
    window.gaCallMode=false;
    setTimeout(()=>{
      try{const b=document.getElementById('boot');if(b){b.style.display=''}}catch(x){}
      try{window.showLockScreen&&window.showLockScreen()}catch(x){}
      try{window.GaAndroid&&GaAndroid.callEnded&&GaAndroid.callEnded()}catch(x){}
    },1700);
  });
  window.gaNativeCall=function(){try{if(window.GaAndroid&&GaAndroid.takeCall&&GaAndroid.takeCall())gaStartCall()}catch(e){}};
  gaNativeCall();
  setTimeout(gaNativeCall,1200);
  try{ const ls=document.getElementById('lock-screen'); if(ls) new MutationObserver(()=>{ if(window.gaCallMode&&!ls.classList.contains('hidden')) ls.classList.add('hidden'); }).observe(ls,{attributes:true,attributeFilter:['class']}); }catch(e){}
})();
