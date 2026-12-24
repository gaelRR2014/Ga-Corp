/*GOSCC-START*/
const SVI=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const FI={
 minus:SVI('<path d="M6 12h12"/>'),size:SVI('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>'),
 lib:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18.5A2.5 2.5 0 1 1 7 16V5l12-2v12.5A2.5 2.5 0 1 1 17 13V7.2l-8 1.4z"/></svg>',
 prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 6v12L3 12zM21 6v12l-8-6z"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 6v12l8-6zM3 6v12l8-6z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/></svg>',
 wifi:SVI('<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/>'),
 bt:SVI('<path d="M6.5 6.5l11 11L12 23V1l5.5 5.5-11 11"/>'),
 bell:SVI('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
 belloff:SVI('<path d="M13.7 21a2 2 0 0 1-3.4 0"/><path d="M18.6 13A17.9 17.9 0 0 1 18 8"/><path d="M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.3-5M2 2l20 20"/>'),
 rot:SVI('<rect x="7" y="9" width="10" height="10" rx="2"/><path d="M10 9V7a2 2 0 0 1 4 0v2"/><path d="M20.5 12A8.5 8.5 0 0 0 6 6M3.5 12A8.5 8.5 0 0 0 18 18"/>'),
 air:SVI('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>'),
 share:SVI('<circle cx="12" cy="12" r="3"/><path d="M6.3 17.7a8 8 0 0 1 0-11.4M17.7 6.3a8 8 0 0 1 0 11.4M3.5 20.5a12 12 0 0 1 0-17M20.5 3.5a12 12 0 0 1 0 17"/>'),
 moon:SVI('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
 sun:SVI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
 vol:SVI('<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>'),
 torch:SVI('<path d="M8 2h8v5l-2 4v11h-4V11L8 7z"/><path d="M12 14v2"/>'),
 timer:SVI('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>'),
 calc:SVI('<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6.5h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h4"/>'),
 cam:SVI('<path d="M3 7h3l2-3h8l2 3h3v13H3z"/><circle cx="12" cy="13" r="4"/>'),
 notes:SVI('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>'),
 lock:SVI('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
 set:SVI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 rec:SVI('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>')
};

/* ----- reproductor de música (para el widget y el centro de control) ----- */
const FPM={list:[],i:0,a:new Audio(),
  pick(){const f=document.createElement('input');f.type='file';f.accept='audio/*';f.multiple=true;f.onchange=()=>{const l=[...f.files].map(x=>({n:x.name.replace(/\.[^.]+$/,''),u:URL.createObjectURL(x)}));if(!l.length)return;FPM.list=FPM.list.concat(l);FPM.i=FPM.list.length-l.length;FPM.load(true)};f.click()},
  load(play){const t=this.list[this.i];if(!t)return;this.a.src=t.u;if(play)this.a.play().catch(()=>{});paintMusic()},
  toggle(){if(!this.list.length){this.pick();return}if(this.a.paused)this.a.play().catch(()=>{});else this.a.pause()},
  next(){if(!this.list.length)return;this.i=(this.i+1)%this.list.length;this.load(true)},
  prev(){if(!this.list.length)return;if(this.a.currentTime>3){this.a.currentTime=0;return}this.i=(this.i-1+this.list.length)%this.list.length;this.load(true)},
  title(){const t=this.list[this.i];return t?t.n:'Sin canciones'}
};
FPM.a.volume=(cfg.vol==null?80:cfg.vol)/100;
['play','pause','ended'].forEach(ev=>FPM.a.addEventListener(ev,()=>{if(ev==='ended')FPM.next();else paintMusic()}));
function paintMusic(){
  document.querySelectorAll('[data-mtitle]').forEach(e=>e.textContent=FPM.title());
  document.querySelectorAll('[data-m=play]').forEach(b=>b.innerHTML=FPM.a.paused?FI.play:FI.pause);
}
addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||(typeof editing!=='undefined'&&editing))return;e.stopPropagation();const k=b.dataset.m;if(k==='play')FPM.toggle();else if(k==='next')FPM.next();else if(k==='prev')FPM.prev();else if(k==='pick')FPM.pick()},true);

const BAT={p:100,ch:false};
try{navigator.getBattery&&navigator.getBattery().then(b=>{const up=()=>{BAT.p=Math.round(b.level*100);BAT.ch=b.charging;paintBattery()};up();b.addEventListener('levelchange',up);b.addEventListener('chargingchange',up)})}catch(e){}
function paintBattery(){
  const p=$('#sbp');if(p)p.textContent=BAT.p+'%';document.documentElement.style.setProperty('--batp',BAT.p+'%');
  document.querySelectorAll('[data-batp]').forEach(e=>e.textContent=BAT.p+'%');
}

/* interruptores (widget de controles y centro de control) */
window.gaDndOn=()=>!!cfg.dnd;
function syncDnd(){try{window.GaAndroid&&GaAndroid.setDnd&&GaAndroid.setDnd(!!cfg.dnd)}catch(e){}}
function paintToggles(){
  try{window.gaSimOffline&&gaSimOffline(cfg.wifi===false||!!cfg.air)}catch(e){}
  syncDnd();
  document.querySelectorAll('[data-tg]').forEach(b=>{const k=b.dataset.tg;b.classList.toggle('on',k==='dark'?cfg.theme==='dark':!!cfg[k])});
  const w=$('#sbw');if(w)w.innerHTML=cfg.air?FI.air:(cfg.wifi?FI.wifi:'');
}
async function setRot(on){
  try{if(on){await screen.orientation.lock(screen.orientation.type)}else screen.orientation.unlock()}catch(e){if(on)notify('Bloqueo de rotación','Solo funciona con Graphical OS en pantalla completa o instalado como app')}
}
addEventListener('click',e=>{
  const b=e.target.closest('[data-tg]');if(!b||(typeof editing!=='undefined'&&editing)||(b.closest('#cc')&&$('#cc').classList.contains('ed')))return;e.stopPropagation();
  const k=b.dataset.tg;if(k==='dark')cfg.theme=cfg.theme==='dark'?'light':'dark';else cfg[k]=!cfg[k];
  if(k==='air'&&cfg.air){cfg.wifi=false;cfg.bt=false};try{window.gaSimOffline&&gaSimOffline(cfg.wifi===false||!!cfg.air)}catch(e){}
  if(k==='rot')setRot(cfg.rot);
  if(k==='dnd'){syncDnd();notify('No molestar',cfg.dnd?'Activado: los avisos llegan sin sonido':'Desactivado')}
  apply();save();
},true);


/* ===== centro de control (deslizar desde arriba a la derecha) y notificaciones (arriba a la izquierda) ===== */
const CFI={
 photo:SVI('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
 qr:SVI('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3M21 14v.01M17 21h4v-4M14 18v3"/>'),
 folder:SVI('<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
 calen:SVI('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>'),
 cloud:SVI('<path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>'),
 phone:SVI('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>'),
 globe:SVI('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
 bot:SVI('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>'),
 plus:SVI('<path d="M12 5v14M5 12h14"/>'),
 edit:SVI('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')
};
/* catálogo de controles: n = nombre, h = html */
const CCT={
 conn:{n:'Conexiones',h:()=>'<div class="ccb glass c-conn" data-id="conn"><button class="cr" data-tg="air" title="Modo avión">'+FI.air+'</button><button class="cr" data-act="share" title="Compartir (GTransfer)">'+FI.share+'</button><button class="cr" data-tg="wifi" title="Wi‑Fi">'+FI.wifi+'</button><button class="cr" data-tg="bt" title="Bluetooth">'+FI.bt+'</button></div>'},
 mus:{n:'Música',h:()=>'<div class="ccb glass c-mus" data-id="mus"><div class="cm-t" data-mtitle></div><div class="cm-c"><button data-m="prev">'+FI.prev+'</button><button data-m="play"></button><button data-m="next">'+FI.next+'</button></div></div>'},
 rot:{n:'Bloqueo de rotación',h:()=>'<button class="ccb glass" data-id="rot" data-tg="rot" title="Bloqueo de rotación">'+FI.rot+'</button>'},
 dark:{n:'Modo oscuro',h:()=>'<button class="ccb glass" data-id="dark" data-tg="dark" title="Modo oscuro">'+FI.moon+'</button>'},
 slb:{n:'Brillo',h:()=>'<div class="ccb glass c-sl" data-id="slb" id="slb" title="Brillo"><i class="fill"></i><span>'+FI.sun+'</span></div>'},
 slv:{n:'Volumen',h:()=>'<div class="ccb glass c-sl" data-id="slv" id="slv" title="Volumen"><i class="fill"></i><span>'+FI.vol+'</span></div>'},
 dnd:{n:'No molestar',h:()=>'<button class="ccb glass c-wide" data-id="dnd" data-tg="dnd"><i>'+FI.moon+'</i><span><b>No molestar</b><small id="dnds">Desactivado</small></span></button>'},
 torch:{n:'Linterna',h:()=>'<button class="ccb glass" data-id="torch" data-act="torch" title="Linterna">'+FI.torch+'</button>'},
 timer:{n:'Temporizador',h:()=>'<button class="ccb glass" data-id="timer" data-act="app:clock" title="Temporizador">'+FI.timer+'</button>'},
 calc:{n:'Calculadora',h:()=>'<button class="ccb glass" data-id="calc" data-act="app:calc" title="Calculadora">'+FI.calc+'</button>'},
 cam:{n:'Cámara',h:()=>'<button class="ccb glass" data-id="cam" data-act="app:camarafoto" title="Cámara">'+FI.cam+'</button>'},
 notes:{n:'Notas',h:()=>'<button class="ccb glass" data-id="notes" data-act="app:notes" title="Notas">'+FI.notes+'</button>'},
 silent:{n:'Silencio',h:()=>'<button class="ccb glass" data-id="silent" data-tg="silent" title="Silencio">'+FI.bell+'</button>'},
 bat:{n:'Batería',h:()=>'<div class="ccb glass cbat" data-id="bat"><span data-batp>100%</span><small style="font-weight:500;opacity:.7">Batería</small></div>'},
 lk:{n:'Bloquear pantalla',h:()=>'<button class="ccb glass" data-id="lk" id="lk" title="Bloquear pantalla">'+FI.lock+'</button>'},
 set:{n:'Ajustes',h:()=>'<button class="ccb glass c-wide" data-id="set" data-act="app:set"><i>'+FI.set+'</i><span><b>Ajustes</b><small>Fondos y cuenta</small></span></button>'},
 photos:{n:'Galería',h:()=>'<button class="ccb glass" data-id="photos" data-act="app:photos" title="Galería">'+CFI.photo+'</button>'},
 qrgen:{n:'Código QR',h:()=>'<button class="ccb glass" data-id="qrgen" data-act="app:qrgen" title="Código QR">'+CFI.qr+'</button>'},
 files:{n:'Archivos',h:()=>'<button class="ccb glass" data-id="files" data-act="app:files" title="Archivos">'+CFI.folder+'</button>'},
 cal:{n:'Calendario',h:()=>'<button class="ccb glass" data-id="cal" data-act="app:cal" title="Calendario">'+CFI.calen+'</button>'},
 weather:{n:'Clima',h:()=>'<button class="ccb glass" data-id="weather" data-act="app:weather" title="Clima">'+CFI.cloud+'</button>'},
 llamadas:{n:'Llamadas',h:()=>'<button class="ccb glass" data-id="llamadas" data-act="app:llamadas" title="Llamadas">'+CFI.phone+'</button>'},
 browser:{n:'Navegador',h:()=>'<button class="ccb glass" data-id="browser" data-act="app:browser" title="Navegador">'+CFI.globe+'</button>'},
 gabot:{n:'GaBot',h:()=>'<button class="ccb glass" data-id="gabot" data-act="app:gabot" title="GaBot">'+CFI.bot+'</button>'}
};
const CC_DEF=['conn','mus','rot','dark','slb','slv','dnd','torch','timer','calc','cam','notes','silent','bat','lk','set'];
const CC_FIX=['set'];   // Ajustes siempre está (para poder volver a editar)
function ccOrder(){let o=Array.isArray(cfg.ccOrder)?cfg.ccOrder.filter((k,i,l)=>CCT[k]&&l.indexOf(k)===i):CC_DEF.slice();CC_FIX.forEach(k=>{if(!o.includes(k))o.push(k)});return o}
const ccEd=()=>$('#cc').classList.contains('ed');
function buildCC(){
  const c=$('#cc');
  c.innerHTML='<div class="ccg">'+ccOrder().map(k=>CCT[k].h()).join('')+'</div>'+
   '<div class="ccbar"><button id="ccadd" class="glass">'+CFI.plus+'<span>Añadir controles</span></button><button id="cced" class="glass">'+CFI.edit+'<span>Editar</span></button><button id="ccok">Listo</button></div>'+
   '<input type="range" id="br" min="40" max="100" hidden><div class="grab"></div>';
  c.querySelectorAll('.ccg>.ccb').forEach((b,i)=>{b.style.setProperty('--i',i);b.insertAdjacentHTML('beforeend','<em class="ccx" title="Quitar">'+FI.minus+'</em>')});
  const sl=(el,get,set)=>{if(!el)return()=>{};const paint=()=>{const v=get();el.querySelector('.fill').style.height=v+'%';el.classList.toggle('low',v<22)};
    const at=e=>{const r=el.getBoundingClientRect();set(Math.round(Math.max(0,Math.min(1,(r.bottom-e.clientY)/r.height))*100));paint()};
    el.addEventListener('pointerdown',e=>{if(ccEd())return;e.stopPropagation();el.setPointerCapture(e.pointerId);el.classList.add('act');at(e);el.onpointermove=at});
    el.addEventListener('pointerup',()=>{el.classList.remove('act');if(el.onpointermove){el.onpointermove=null;save()}});paint();return paint};
  window.paintBr=sl($('#slb'),()=>Math.round((cfg.br-40)/60*100),v=>{cfg.br=40+Math.round(v*.6);apply()});
  window.paintVol=sl($('#slv'),()=>cfg.vol==null?80:cfg.vol,v=>{cfg.vol=v;FPM.a.volume=v/100});
  const lk=$('#lk');if(lk)lk.onclick=()=>{if(ccEd())return;cc(false);closeApp();L.classList.remove('gone');$('#home').classList.remove('in')};
  $('#cced').onclick=()=>ccEdit(true);$('#ccok').onclick=()=>ccEdit(false);$('#ccadd').onclick=ccAddSheet;
  if(window.__fpReady)paintCC();
}
buildCC();
/* acciones de los botones */
$('#cc').addEventListener('click',e=>{
  if(ccEd()){if(!e.target.closest('.ccg'))return;const x=e.target.closest('.ccx');if(x)ccRemove(x.closest('.ccb'));e.stopPropagation();return}
  const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;
  const go=id=>{cc(false);if(cur)closeApp();setTimeout(()=>openApp(id,b),cur?460:0)};
  if(k==='torch'){cc(false);const t=document.createElement('div');t.id='torch';t.textContent='Toca para apagar la linterna';t.onclick=()=>{t.remove();$('#os').style.filter='brightness('+cfg.br/100+')'};$('#os').style.filter='none';$('#os').appendChild(t)}
  else if(k==='share')go('gtransfer');else if(k.indexOf('app:')===0)go(k.slice(4));
},true);
/* los interruptores no cambian mientras se edita */
addEventListener('click',e=>{if(ccEd()&&e.target.closest('#cc .ccg')&&!e.target.closest('.ccx')){e.stopImmediatePropagation();e.preventDefault()}},true);
/* ---- editar: quitar, añadir y reordenar ---- */
function ccSave(){cfg.ccOrder=[...$('#cc').querySelectorAll('.ccg>.ccb')].map(b=>b.dataset.id);save()}
function ccFlip(fn){const g=$('#cc .ccg'),els=[...g.children],r0=new Map(els.map(e=>[e,e.getBoundingClientRect()]));fn();
  [...g.children].forEach(e=>{const a=r0.get(e);if(!a||e.classList.contains('ph'))return;const b=e.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;if(!dx&&!dy)return;
    e.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'})})}
function ccEdit(on){const c=$('#cc');if(on)c.classList.remove('anim');c.classList.toggle('ed',on);if(!on){ccSave();notify('Centro de control','Cambios guardados')}}
function ccRemove(b){if(!b||b.dataset.rm||CC_FIX.includes(b.dataset.id))return;b.dataset.rm=1;
  const id=b.dataset.id,at=[...b.parentNode.children].indexOf(b);
  b.style.animation='none';b.animate([{transform:'scale(1)',opacity:1,filter:'blur(0)'},{transform:'scale(1.06)',opacity:1,offset:.25},{transform:'scale(.2)',opacity:0,filter:'blur(6px)'}],{duration:260,easing:'ease-in'}).onfinish=()=>{ccFlip(()=>b.remove());ccSave();ccUndo(id,at)}}
/* deshacer: por si lo quitas sin querer */
function ccUndo(id,at){
  let u=$('#ccundo');if(!u){u=document.createElement('button');u.id='ccundo';$('#cc').appendChild(u)}
  u.innerHTML='Has quitado <b>'+esc(CCT[id].n)+'</b> <span>Deshacer</span>';u.classList.add('on');clearTimeout(u.t);u.t=setTimeout(()=>u.classList.remove('on'),3500);
  u.onclick=()=>{u.classList.remove('on');const o=ccOrder().filter(k=>k!==id);o.splice(Math.min(at,o.length),0,id);cfg.ccOrder=o;save();const ed=ccEd();buildCC();$('#cc').classList.toggle('ed',ed);
    const n=$('#cc').querySelector('.ccg>[data-id="'+id+'"]');if(n)n.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:300,easing:'ease-out'})};
}
function ccAddSheet(){
  const have=ccOrder(),rest=Object.keys(CCT).filter(k=>!have.includes(k));
  const o=bgSheet('<div class="wph"><h3>Añadir controles</h3><button id="ccax" class="wpx">Listo</button></div>'+(rest.length?'<div class="ccal">'+rest.map(k=>'<button data-k="'+k+'"><i>'+CFI.plus+'</i>'+esc(CCT[k].n)+'</button>').join('')+'</div>':'<p class="empty" style="opacity:.7">Ya tienes todos los controles puestos</p>'));
  o.classList.add('wpo');o.querySelector('#ccax').onclick=()=>o.remove();
  o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;cfg.ccOrder=ccOrder().concat(k);save();b.remove();
    const ed=ccEd();buildCC();$('#cc').classList.toggle('ed',ed);
    const n=$('#cc').querySelector('.ccg>[data-id="'+k+'"]');if(n){n.animate([{transform:'scale(.3)',opacity:0},{transform:'scale(1.06)',opacity:1,offset:.7},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});n.scrollIntoView({block:'nearest',behavior:'smooth'})}
    if(!o.querySelector('[data-k]'))o.remove()});
}
/* mantener pulsado = editar y, sin soltar, ya se puede arrastrar; en edición se arrastra para cambiar el orden */
(function(){
  const c=$('#cc');let lp=null,dr=null,scT=0;
  const grab=(b,e)=>{const r=b.getBoundingClientRect();dr={b,ox:e.clientX-r.left,oy:e.clientY-r.top,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId,r,last:null}};
  c.addEventListener('pointerdown',e=>{
    const b=e.target.closest('.ccg>.ccb');if(!b||e.target.closest('.ccx'))return;
    if(!ccEd()){if(e.target.closest('.c-sl'))return;
      lp={x:e.clientX,y:e.clientY,t:setTimeout(()=>{lp=null;ccEdit(true);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}grab(b,e);dr.x0=-999},520)};return}
    e.preventDefault();grab(b,e);
  });
  /* hueco al que va: el control más cercano al dedo (con margen para que no salte de un lado a otro) */
  const pick=(x,y)=>{let best=null,bd=1e9;c.querySelectorAll('.ccg>.ccb').forEach(o=>{if(o===dr.b)return;const r=o.getBoundingClientRect();
    const inside=x>r.left+r.width*.18&&x<r.right-r.width*.18&&y>r.top+r.height*.18&&y<r.bottom-r.height*.18;if(!inside)return;
    const d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));if(d<bd){bd=d;best=o}});return best};
  const autoScroll=y=>{clearInterval(scT);const r=c.getBoundingClientRect(),v=y<r.top+60?-8:y>r.bottom-60?8:0;if(v)scT=setInterval(()=>{c.scrollTop+=v},16)};
  addEventListener('pointermove',e=>{
    if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10){clearTimeout(lp.t);lp=null}
    if(!dr||e.pointerId!==dr.id)return;
    if(!dr.on){if(dr.x0!==-999&&Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0)<6)return;dr.on=true;
      const g=dr.b.cloneNode(true);g.classList.add('ccghost');g.style.width=dr.r.width+'px';g.style.height=dr.r.height+'px';c.appendChild(g);dr.g=g;dr.b.classList.add('ph');
      g.animate([{transform:'translate('+dr.r.left+'px,'+dr.r.top+'px) scale(1)'},{transform:'translate('+dr.r.left+'px,'+dr.r.top+'px) scale(1.08)'}],{duration:160})}
    e.preventDefault();
    dr.g.style.transform='translate('+(e.clientX-dr.ox)+'px,'+(e.clientY-dr.oy)+'px) scale(1.08) rotate('+Math.max(-4,Math.min(4,(e.clientX-(dr.px||e.clientX))*.4))+'deg)';dr.px=e.clientX;
    autoScroll(e.clientY);
    const o=pick(e.clientX,e.clientY);
    if(!o){dr.last=null;return}
    if(o===dr.last||dr.busy)return;
    const g=o.parentNode,l=[...g.children],a=l.indexOf(dr.b),z=l.indexOf(o);
    dr.last=o;dr.busy=1;setTimeout(()=>{if(dr)dr.busy=0},200);ccFlip(()=>g.insertBefore(dr.b,a<z?o.nextSibling:o));
    try{navigator.vibrate&&navigator.vibrate(5)}catch(x){}
  },{passive:false});
  const end=e=>{if(lp){clearTimeout(lp.t);lp=null}clearInterval(scT);if(!dr||(e&&e.pointerId!==dr.id))return;const d=dr;dr=null;if(!d.on)return;
    const r=d.b.getBoundingClientRect();d.g.style.transition='transform .28s cubic-bezier(.2,1.1,.3,1)';d.g.style.transform='translate('+r.left+'px,'+r.top+'px) scale(1)';
    setTimeout(()=>{d.g.remove();d.b.classList.remove('ph');ccSave()},280)};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  /* reflejos: la luz sigue al dedo o a la inclinación de la tablet */
  const lt=(x,y)=>{c.style.setProperty('--lx',x+'px');c.style.setProperty('--ly',y+'px')};
  c.addEventListener('pointermove',e=>lt(e.clientX,e.clientY));
  addEventListener('deviceorientation',e=>{if(!c.classList.contains('open')||e.gamma==null)return;lt(innerWidth*(.5+Math.max(-1,Math.min(1,e.gamma/40))*.5),innerHeight*(.25+Math.max(-1,Math.min(1,(e.beta-40)/50))*.3))});
})();
function paintCC(){
  paintToggles();if(window.paintBr)paintBr();if(window.paintVol)paintVol();
  const s=$('#dnds');if(s)s.textContent=cfg.dnd?'Activado':'Desactivado';
  paintMusic();
}
function cc(o){
  const c=$('#cc');if(o)ncp(false);
  if(!o&&ccEd())ccEdit(false);
  if(o&&!c.classList.contains('open')){if([...c.querySelectorAll('.ccg>.ccb')].map(b=>b.dataset.id).join()!==ccOrder().join())buildCC();c.classList.remove('anim');void c.offsetWidth;c.classList.add('anim');c.style.setProperty('--lx',(innerWidth*.7)+'px');c.style.setProperty('--ly','40px')}
  c.classList.toggle('open',o);$('#scrim').classList.toggle('on',o||$('#ncp').classList.contains('open'));if(o)paintCC()}
function ncp(o){if(o){$('#cc').classList.remove('open');renderNT();tickNC()}$('#ncp').classList.toggle('open',o);$('#scrim').classList.toggle('on',o||$('#cc').classList.contains('open'))}
function tickNC(){const d=new Date(),a=$('#nct'),b=$('#ncd');if(a)a.textContent=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});if(b){const t=d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});b.textContent=t.charAt(0).toUpperCase()+t.slice(1)}}
setInterval(()=>{if($('#ncp').classList.contains('open'))tickNC()},5000);
$('#scrim').onclick=()=>{cc(false);ncp(false)};
$('#sbl').onclick=()=>ncp(!$('#ncp').classList.contains('open'));
$('#sbr').onclick=()=>cc(!$('#cc').classList.contains('open'));
/* deslizar desde el borde de arriba: izquierda = notificaciones, derecha = centro de control */
let tpS=null;
addEventListener('pointerdown',e=>{tpS=e.clientY<38?{x:e.clientX,y:e.clientY}:null},true);
addEventListener('pointerup',e=>{if(tpS&&e.clientY-tpS.y>36){if(tpS.x<innerWidth/2)ncp(true);else cc(true)}tpS=null},true);
/* se abre en cuanto el dedo baja un poco, sin esperar a soltar */
addEventListener('pointermove',e=>{if(tpS&&e.clientY-tpS.y>22){const l=tpS.x<innerWidth/2;tpS=null;if(l)ncp(true);else cc(true)}},true);
/* deslizar hacia arriba sobre el panel lo cierra (no mientras se edita) */
['#cc','#ncp'].forEach(q=>{let y0=null;$(q).addEventListener('pointerdown',e=>{if(!e.target.closest('.c-sl')&&!ccEd())y0=e.clientY});$(q).addEventListener('pointerup',e=>{if(y0!=null&&y0-e.clientY>50&&!ccEd()){cc(false);ncp(false)}y0=null})});
$('#ncclr').onclick=()=>{NT.forEach(n=>{if(n.k)try{GaAndroid.dismissAndroidNotif(n.k)}catch(e){}});NT.length=0;renderNT();$('#bn').classList.remove('on')};

/* pulsar dos veces en un hueco vacío de la pantalla de inicio: bloquea (como el botón del candado) */
(function(){
  let t0=0,x0=0,y0=0;
  const empty=e=>{const h=$('#home');if(!h||!h.classList.contains('in')||!e.target.closest('#home'))return false;
    if(e.target.closest('.app,.ic,.wg,#dock,button,a,input,.pg-dots,#ed,.dots'))return false;
    if(typeof editing!=='undefined'&&editing)return false;if(typeof cur!=='undefined'&&cur)return false;return true};
  addEventListener('pointerup',e=>{
    if(!empty(e)){t0=0;return}
    const n=Date.now();
    if(n-t0<350&&Math.hypot(e.clientX-x0,e.clientY-y0)<40){t0=0;cc(false);ncp(false);try{closeApp()}catch(x){}L.style.transform='';L.classList.remove('gone');$('#home').classList.remove('in');try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}return}
    t0=n;x0=e.clientX;y0=e.clientY;
  },true);
})();
window.__fpReady=1;paintToggles();paintBattery();try{paintCC()}catch(e){}
/*GOSCC-END*/