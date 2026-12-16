/* ===== contestar desde la pantalla de llamada de la app de Android:
   directo a la llamada (sin logo ni bloqueo) y, al colgar, pantalla de bloqueo con PIN (sin logo) ===== */
(function(){
  window.gaCallMode=false;
  window.gaStartCall=function(){
    window.gaCallMode=true;
    try{localStorage.setItem('gp_auto_answer',String(Date.now()+45000))}catch(e){}
    const b=document.getElementById('boot');if(b){b.style.transition='none';b.classList.add('hide')}
    const gw=document.getElementById('gw');if(gw&&!gw.hidden)gw.hidden=true;
    try{L.classList.add('gone');$('#home').classList.add('in');greeted=1}catch(e){}
    try{window._gaPushApp=null;if(typeof cur!=='undefined'&&cur==='llamadas')return;if(typeof cur!=='undefined'&&cur)closeApp();setTimeout(()=>openApp('llamadas',document.querySelector('#home [data-id="llamadas"]')||document.body),cur?420:0)}catch(e){}
  };
  addEventListener('message',e=>{
    const d=e.data;if(!d||d.type!=='ga-call-ended'||!window.gaCallMode)return;
    window.gaCallMode=false;
    setTimeout(()=>{
      try{closeApp()}catch(x){}
      try{L.style.transform='';L.classList.remove('gone');$('#home').classList.remove('in')}catch(x){}
      try{window.GaAndroid&&GaAndroid.callEnded&&GaAndroid.callEnded()}catch(x){}
    },1700);
  });
  window.gaNativeCall=function(){try{if(window.GaAndroid&&GaAndroid.takeCall&&GaAndroid.takeCall())gaStartCall()}catch(e){}};
  gaNativeCall();
})();
