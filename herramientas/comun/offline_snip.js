/* ===== quitar el Wi-Fi en el centro de control = sin conexión de verdad ===== */
(function(){
  const pd=Object.getOwnPropertyDescriptor(Navigator.prototype,'onLine');
  const real=()=>{try{return pd&&pd.get?pd.get.call(navigator):true}catch(e){return true}};
  let sim=false;try{sim=localStorage.getItem('ga_sim_off')==='1'}catch(e){}
  try{Object.defineProperty(Navigator.prototype,'onLine',{configurable:true,enumerable:true,get(){return real()&&!sim}})}catch(e){try{Object.defineProperty(navigator,'onLine',{configurable:true,get(){return real()&&!sim}})}catch(x){}}
  const block=u=>{try{const x=new URL(u,location.href);return x.origin!==location.origin}catch(e){return true}};
  const of=window.fetch&&window.fetch.bind(window);
  if(of)window.fetch=function(u,o){if(sim){const url=typeof u==='string'?u:(u&&u.url)||'';if(block(url))return Promise.reject(new TypeError('Failed to fetch'))}return of(u,o)};
  const OWS=window.WebSocket;
  if(OWS){const W=function(u,p){if(sim)throw new DOMException('Sin conexión','NetworkError');return p===undefined?new OWS(u):new OWS(u,p)};W.prototype=OWS.prototype;['CONNECTING','OPEN','CLOSING','CLOSED'].forEach(k=>W[k]=OWS[k]);window.WebSocket=W}
  const oo=XMLHttpRequest.prototype.open,os=XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open=function(m,u){this._gaU=u;return oo.apply(this,arguments)};
  XMLHttpRequest.prototype.send=function(){if(sim&&block(this._gaU||'')){const x=this;setTimeout(()=>{try{x.dispatchEvent(new Event('error'))}catch(e){}},0);return}return os.apply(this,arguments)};
  window.gaSimOff=()=>sim;
  window.gaSimOffline=function(off){off=!!off;if(off===sim)return;sim=off;try{off?localStorage.setItem('ga_sim_off','1'):localStorage.removeItem('ga_sim_off')}catch(e){}
    try{dispatchEvent(new Event(off?'offline':'online'))}catch(e){}};
})();
/* ===== sin conexión: aviso arriba y apps que necesitan internet ===== */
(function(){
  const NET=new Set(['browser','weather','gbank','gabot','zaplink','gtransfer','llamadas','gamail','codeup','aimusic','gaelix','camara','remotedesktop','worktm','monitor','zonacero','noticias','gastudio']);
  window.gaNeedsNet=id=>navigator.onLine===false&&NET.has(id);
  const st=document.createElement('style');st.textContent=
   '#gaoff{position:fixed;left:50%;top:10px;transform:translate(-50%,-60px);z-index:2147483000;display:flex;align-items:center;gap:8px;padding:7px 15px;border-radius:20px;background:rgba(30,32,44,.78);color:#fff;font:600 13px system-ui,sans-serif;-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .45s cubic-bezier(.2,1.2,.35,1);pointer-events:none}'+
   '#gaoff.on{transform:translate(-50%,0)}#gaoff svg{width:16px;height:16px}'+
   '#gaoffd{position:fixed;inset:0;z-index:2147483001;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);font-family:system-ui,sans-serif;animation:gaoffi .25s}'+
   '@keyframes gaoffi{from{opacity:0}}'+
   '#gaoffd>div{width:min(360px,88vw);padding:22px 22px 18px;border-radius:26px;background:rgba(32,36,54,.82);color:#fff;text-align:center;-webkit-backdrop-filter:blur(28px) saturate(1.8);backdrop-filter:blur(28px) saturate(1.8);box-shadow:0 24px 60px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.3);animation:gaoffs .35s cubic-bezier(.2,1.2,.35,1)}'+
   '@keyframes gaoffs{from{transform:scale(.9);opacity:0}}'+
   '#gaoffd b{display:block;font-size:18px;margin:8px 0 6px}#gaoffd p{margin:0 0 6px;opacity:.85;font-size:14px;line-height:1.45}#gaoffd small{display:block;opacity:.6;font-size:12.5px;line-height:1.4;margin-bottom:14px}'+
   '#gaoffd button{border:0;padding:10px 28px;border-radius:20px;background:#2f7bff;color:#fff;font:600 15px system-ui,sans-serif}'+
   '#gaoffd i{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.12)}#gaoffd i svg{width:28px;height:28px}';
  document.head.appendChild(st);
  const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 4.2-2.6M19 12.9a10 10 0 0 0-2.4-1.7M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01"/></svg>';
  const pill=document.createElement('div');pill.id='gaoff';pill.innerHTML=IC+'<span>Sin conexión</span>';
  const add=()=>{if(!pill.isConnected)document.body.appendChild(pill)};
  if(document.body)add();else addEventListener('DOMContentLoaded',add);
  const upd=()=>{add();pill.classList.toggle('on',navigator.onLine===false);if(navigator.onLine===false)clearTimeout(pill.t),pill.t=setTimeout(()=>pill.classList.remove('on'),6000)};
  addEventListener('online',()=>{pill.querySelector('span').textContent='Conectado';pill.classList.add('on');clearTimeout(pill.t);pill.t=setTimeout(()=>{pill.classList.remove('on');pill.querySelector('span').textContent='Sin conexión'},2200)});
  addEventListener('offline',upd);setTimeout(upd,1500);
  window.gaNoNet=name=>{
    const d=document.createElement('div');d.id='gaoffd';
    d.innerHTML='<div><i>'+IC+'</i><b>Sin conexión</b><p>'+String(name||'Esta app').replace(/[<>&]/g,'')+' necesita internet.</p><small>Si es por el Wi-Fi, vuelve a activarlo en el centro de control. Sin internet puedes usar Geo Rush, Paleocraft (individual), Future Rush (contra bots), la Ga Store, el Chat (solo ver tus chats), la Cámara, Notas, Calculadora, Reloj, Calendario, la galería, los archivos y los ajustes.</small><button>Vale</button></div>';
    d.onclick=e=>{if(e.target===d||e.target.tagName==='BUTTON')d.remove()};document.body.appendChild(d);
  };
})();
