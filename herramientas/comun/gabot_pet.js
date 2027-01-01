/* GaBot Pro: personaje que vive en la pantalla de OpenG, Futurepad y Graphical OS.
   Se activa en GaBot > Ajustes > GaBot Pro (guarda localStorage.gabot_pet = {on, who, follow}).
   Solo con GaBot Pro (RPC gabot_pro_until). Contesta igual que GaBot (su clave de Gemini y su modelo).
   Dibujos: /gabot-pets/<nombre>.webp (3 columnas x 4 filas de 128 px).
   Fila 1: quieto · fila 2: andar · fila 3: hablar/contento · fila 4: sentado, sentado, dormido.
   Copiado en graphicalos.html y openg.html (marcas GAPET) con herramientas/comun/swa_build.py. */
(function(){
if(window.gaPet)return;
const PETS={
  gasu:{n:'Gasu',p:'un chico gamer alegre, con cascos, que se emociona con los videojuegos'},
  mimi:{n:'Mimi',p:'una chica gamer dulce y cariñosa con orejas de gata, que a veces dice "miau"'},
  kiro:{n:'Kiro',p:'un chico tranquilo y muy listo, de pelo blanco, que explica las cosas con calma'},
  panda:{n:'Panda',p:'un chico con traje de panda, gracioso, un poco perezoso y que adora el bambú'},
  shado:{n:'Shado',p:'un guerrero de las sombras misterioso y serio, pero amable'},
  zyron:{n:'Zyron',p:'un robot futurista con cascos de luz, preciso y con humor tecnológico'},
  flare:{n:'Flare',p:'un chico de fuego lleno de energía, que todo lo dice con entusiasmo'},
  kage:{n:'Kage',p:'un ninja sigiloso que habla poco y va al grano'},
  dex:{n:'Dex',p:'un chico chulo y relajado con gafas de sol, muy seguro de sí mismo'},
  bubu:{n:'Bubu',p:'una bolita azul blandita y tierna que rebota de alegría'}
};
window.GABOT_PETS=PETS;
const SB='https://aaclovaunhpikwfnvcvv.supabase.co',KEY='sb_publishable_g4sz6-h1bvSV5fGiGIkhXw_Flfp_XHF';
const rpc=(fn,p)=>fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(p)}).then(r=>r.ok?r.json().catch(()=>null):null).catch(()=>null);
const T=document.title||'';const SYS=/futurepad/i.test(T)?'Futurepad':/graphical/i.test(T)?'Graphical OS':'OpenG';
const DESK=SYS==='OpenG';
const GAMES=['futurerush','deadzone','sekhmet','zonacero','paleocraft','georush','marea','dinorun','flappy'];
const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const opts=()=>{try{return JSON.parse(ls('gabot_pet')||'{}')||{}}catch(e){return{}}};
function uid(){try{if(typeof cfg!=='undefined'&&cfg&&cfg.uid)return String(cfg.uid)}catch(e){}
  try{if(typeof loadGaAccountId==='function'&&loadGaAccountId())return String(loadGaAccountId())}catch(e){}
  return ls('ga_account_id')||''}
/* ¿tiene GaBot Pro? se guarda la fecha para no preguntar a cada rato */
let proUntil=+ls('gabot_pro_until')||0,proT=0;
function checkPro(){const u=uid();if(!u){proUntil=0;apply();return}
  rpc('gabot_pro_until',{p_ga:u}).then(d=>{if(d===null&&proUntil)return;proUntil=d?Date.parse(d):0;try{localStorage.setItem('gabot_pro_until',String(proUntil))}catch(e){}apply()})}
const isPro=()=>proUntil>Date.now();

const CSS=`
#gpet{position:fixed;left:0;top:0;z-index:2147482000;width:var(--s);height:var(--s);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;will-change:transform;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
#gpet .sp{position:absolute;inset:0;background-repeat:no-repeat;background-size:calc(var(--s)*3) calc(var(--s)*4);image-rendering:auto}
#gpet.flip .sp{transform:scaleX(-1)}
#gpet.hide{display:none}
#gpet .dot{position:absolute;right:-4px;top:-6px;min-width:26px;height:22px;padding:0 6px;border-radius:12px;background:#fff;color:#223;font:700 13px system-ui;display:none;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.3)}
#gpet.min .dot{display:flex}
#gpet-chat{position:fixed;z-index:2147482001;width:min(300px,calc(100vw - 20px));max-height:min(380px,60vh);display:flex;flex-direction:column;border-radius:20px;overflow:hidden;
  background:rgba(22,24,38,.93);color:#fff;border:1px solid rgba(255,255,255,.16);box-shadow:0 18px 50px rgba(0,0,0,.45);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:14px/1.4 system-ui,-apple-system,sans-serif}
#gpet-chat.hide{display:none}
#gpet-chat .hd{display:flex;align-items:center;gap:8px;padding:10px 10px 8px 14px;font-weight:700}
#gpet-chat .hd span{flex:1}
#gpet-chat .hd button{width:28px;height:28px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;font:700 15px system-ui;cursor:pointer}
#gpet-chat .ms{flex:1;overflow:auto;padding:4px 12px 8px;display:flex;flex-direction:column;gap:6px;min-height:60px}
#gpet-chat .m{max-width:85%;padding:7px 11px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}
#gpet-chat .m.u{align-self:flex-end;background:#4f8bff}
#gpet-chat .m.b{align-self:flex-start;background:rgba(255,255,255,.1)}
#gpet-chat .m.w{opacity:.7;font-style:italic}
#gpet-chat form{display:flex;gap:6px;padding:8px;border-top:1px solid rgba(255,255,255,.08)}
#gpet-chat input{flex:1;min-width:0;border:0;border-radius:12px;padding:9px 11px;background:rgba(255,255,255,.1);color:#fff;font:inherit;outline:none}
#gpet-chat form button{border:0;border-radius:12px;padding:0 12px;background:#4f8bff;color:#fff;font:600 14px system-ui;cursor:pointer}
`;
let el=null,sp=null,chat=null,who='',raf=0;
const st={x:0,y:0,tx:0,ty:0,vx:0,mode:'idle',frame:0,ft:0,last:Date.now(),drag:null,wait:0,talking:false,busy:false,mx:-1,my:-1,mt:0,fall:0};
const S=()=>DESK?96:(Math.min(innerWidth,innerHeight)<600?72:90);
const ANIM={idle:{f:[0,1,0,2],ms:700},walk:{f:[3,4,5,4],ms:170},talk:{f:[6,7,8,7],ms:260},sit:{f:[9,10],ms:900},sleep:{f:[11],ms:1000},drag:{f:[7],ms:500}};
function setFrame(i){const s=S(),c=i%3,r=Math.floor(i/3);sp.style.backgroundPosition=(-c*s)+'px '+(-r*s)+'px'}
function build(){
  if(!document.getElementById('gpet-css')){const c=document.createElement('style');c.id='gpet-css';c.textContent=CSS;document.head.appendChild(c)}
  el=document.createElement('div');el.id='gpet';el.innerHTML='<div class="sp"></div><div class="dot">...</div>';sp=el.firstChild;document.body.appendChild(el);
  chat=document.createElement('div');chat.id='gpet-chat';chat.className='hide';
  chat.innerHTML='<div class="hd"><span></span><button data-a="min" title="Minimizar">–</button><button data-a="x" title="Cerrar">×</button></div><div class="ms"></div><form><input placeholder="Escribe a tu personaje..." maxlength="600" autocomplete="off"><button>Enviar</button></form>';
  document.body.appendChild(chat);
  chat.querySelector('[data-a=min]').onclick=()=>minimize();
  chat.querySelector('[data-a=x]').onclick=()=>closeChat();
  chat.querySelector('form').onsubmit=e=>{e.preventDefault();send()};
  const inp=chat.querySelector('input');inp.addEventListener('input',paintMin);inp.addEventListener('focus',paintMin);inp.addEventListener('blur',()=>setTimeout(paintMin,200));
  el.addEventListener('pointerdown',down);
  st.x=innerWidth-S()-40;st.y=floorY();st.tx=st.x;st.ty=st.y;
}
function floorY(){const s=S();return innerHeight-s-(DESK?60:110)}
function place(){el.style.setProperty('--s',S()+'px');el.style.transform='translate('+Math.round(st.x)+'px,'+Math.round(st.y)+'px)'}
function setMode(m){if(st.mode!==m){st.mode=m;st.frame=0;st.ft=0}}
function poke(){st.last=Date.now();if(st.mode==='sleep'||st.mode==='sit')setMode('idle')}
/* ---- arrastrar y tocar ---- */
function down(e){e.preventDefault();poke();const sx=e.clientX,sy=e.clientY,ox=st.x,oy=st.y;let moved=false;
  el.setPointerCapture&&el.setPointerCapture(e.pointerId);
  const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!moved&&Math.hypot(dx,dy)>8){moved=true;st.drag=1;setMode('drag')}
    if(moved){st.x=Math.max(0,Math.min(innerWidth-S(),ox+dx));st.y=Math.max(0,Math.min(innerHeight-S(),oy+dy));st.tx=st.x;st.ty=st.y;place();posChat()}};
  const up=()=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);
    if(moved){st.drag=null;if(!DESK){st.fall=1}setMode('idle');st.wait=Date.now()+2500}else tap()};
  el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
function tap(){if(chat.classList.contains('hide')||el.classList.contains('min'))openChat();else closeChat()}
/* ---- ventanita de chat ---- */
let hist=[];
function openChat(){const P=PETS[who]||PETS.gasu;chat.querySelector('.hd span').textContent=P.n;chat.classList.remove('hide');el.classList.remove('min');
  if(!hist.length)addMsg('b','¡Hola! Soy '+P.n+'. ¿En qué te ayudo?');posChat();setTimeout(()=>{try{chat.querySelector('input').focus()}catch(e){}},50);paintMin()}
function closeChat(){chat.classList.add('hide');el.classList.remove('min');hist=[];chat.querySelector('.ms').innerHTML='';chat.querySelector('input').value=''}
/* minimizar: solo mientras escribes (queda el texto y la conversación); se abre otra vez tocando al personaje */
function canMin(){const i=chat.querySelector('input');return !chat.classList.contains('hide')&&(document.activeElement===i||!!i.value.trim()||st.busy)}
function paintMin(){chat.querySelector('[data-a=min]').style.display=canMin()?'':'none'}
function minimize(){if(!canMin())return;chat.classList.add('hide');el.classList.add('min')}
function posChat(){if(chat.classList.contains('hide'))return;const s=S(),w=chat.offsetWidth||300,h=chat.offsetHeight||260;
  let x=st.x+s/2-w/2,y=st.y-h-8;if(y<8)y=Math.min(innerHeight-h-8,st.y+s+8);x=Math.max(8,Math.min(innerWidth-w-8,x));
  chat.style.left=Math.round(x)+'px';chat.style.top=Math.round(y)+'px'}
function addMsg(k,t){const m=document.createElement('div');m.className='m '+k;m.textContent=t;const ms=chat.querySelector('.ms');ms.appendChild(m);ms.scrollTop=ms.scrollHeight;if(k!=='w'&&k!=='e')hist.push({r:k==='u'?'user':'model',t});if(hist.length>12)hist=hist.slice(-12);return m}
let adminKey='';
async function key(){let s={};try{s=JSON.parse(ls('gabot_state_v1')||'{}')}catch(e){}
  if(s.apiKey)return{k:s.apiKey,m:s.model,p:s.personaStyle};
  if(!adminKey){const u=uid();if(u){const k=await rpc('gabot_get_key',{p_id:u});if(typeof k==='string')adminKey=k}}
  return{k:adminKey,m:s.model,p:s.personaStyle}}
async function send(){const inp=chat.querySelector('input'),t=inp.value.trim();if(!t||st.busy)return;inp.value='';poke();
  addMsg('u',t);const w=addMsg('w','Pensando...');st.busy=true;st.talking=true;paintMin();
  try{const K=await key();const P=PETS[who]||PETS.gasu;
    if(!K.k)throw new Error('NOKEY');
    const sys='Eres '+P.n+', el personaje de GaBot que vive en la pantalla de '+SYS+'. Eres '+P.p+'. '+(K.p?'Estilo extra: '+K.p+'. ':'')+
      'Contestas corto (2 a 4 frases), claro, amable y útil, sin emojis raros ni listas largas. Responde siempre en el idioma de la persona.';
    const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(K.m||'gemini-3.1-flash-lite')+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':K.k},
      body:JSON.stringify({system_instruction:{parts:[{text:sys}]},contents:hist.map(h=>({role:h.r,parts:[{text:h.t}]}))})});
    if(!r.ok)throw new Error('HTTP'+r.status);
    const d=await r.json();const c=d.candidates&&d.candidates[0];const tx=c&&c.content&&(c.content.parts||[]).map(p=>p.text||'').join('').trim();
    w.remove();addMsg('b',tx||'No sé qué decir a eso.');
    if(el.classList.contains('min')){el.querySelector('.dot').textContent='1'}
  }catch(e){w.remove();const m=String(e.message||'');
    addMsg('e',m==='NOKEY'?'Necesito la clave de Gemini: ponla en GaBot > Ajustes.':/HTTP429/.test(m)?'Se ha acabado el límite de Gemini por ahora. Prueba más tarde.':'No he podido contestar. Prueba otra vez.').className='m b'}
  st.busy=false;setTimeout(()=>{st.talking=false},1800);paintMin()}
/* ---- ¿esconderse? (juegos abiertos) ---- */
function covered(){try{const q=id=>document.getElementById(id);
  if(DESK){const l=q('lock-screen'),o=q('shutdown-screen'),b=q('boot'),u=q('profile-setup-overlay');
    return (l&&!l.classList.contains('hidden'))||(o&&!o.classList.contains('hidden'))||(b&&!b.classList.contains('hide')&&getComputedStyle(b).display!=='none')||(u&&!u.classList.contains('hide'))}
  const l=q('lock'),z=q('gsblk'),o=q('gsoff');return (l&&!l.classList.contains('gone'))||(z&&z.classList.contains('on'))||(o&&o.classList.contains('on'))}catch(e){return false}}
function gameOpen(){try{
  if(DESK){if(typeof openWindows!=='undefined')return GAMES.some(g=>openWindows[g]&&!openWindows[g].minimized);return false}
  if(typeof cur!=='undefined'&&cur)return GAMES.includes(cur)||/juego|game/i.test(String(cur));
}catch(e){}return false}
/* ---- movimiento ---- */
function tick(now){raf=requestAnimationFrame(tick);if(!el)return;
  const hide=gameOpen()||covered()||document.hidden;el.classList.toggle('hide',hide);if(hide){if(!chat.classList.contains('hide'))chat.classList.add('hide'),el.classList.add('min');return}
  const s=S(),idle=Date.now()-st.last;
  if(!st.drag){
    if(st.fall){st.y=Math.min(floorY(),st.y+14);if(st.y>=floorY()){st.fall=0}}
    else if(st.talking||st.busy||!chat.classList.contains('hide')){setMode('talk')}
    else if(idle>60000){setMode('sleep')}
    else if(DESK&&opts().follow!==false&&st.mx>=0&&Date.now()-st.mt<5000){st.tx=Math.max(0,Math.min(innerWidth-s,st.mx+24));st.ty=Math.max(0,Math.min(innerHeight-s,st.my+18))}
    else if(!DESK&&Date.now()>st.wait&&idle<60000){st.wait=Date.now()+3000+Math.random()*5000;if(Math.random()<.6)st.tx=20+Math.random()*(innerWidth-s-40);st.ty=floorY()}
    if(DESK&&!(st.mx>=0&&Date.now()-st.mt<5000)&&idle>20000&&idle<=60000&&st.mode!=='talk')setMode('sit');
    if(st.mode!=='talk'&&st.mode!=='sleep'&&!st.fall){
      const dx=st.tx-st.x,dy=st.ty-st.y,d=Math.hypot(dx,dy),sp=DESK?5:2.2;
      if(d>4){st.x+=dx/d*Math.min(sp,d);st.y+=dy/d*Math.min(sp,d);if(Math.abs(dx)>2)el.classList.toggle('flip',dx<0);if(st.mode!=='sit'||d>40)setMode('walk')}
      else if(st.mode==='walk')setMode('idle');
    }
    if(!DESK&&!st.fall)st.y=Math.min(st.y,floorY());
  }
  const A=ANIM[st.mode]||ANIM.idle;if(now-st.ft>A.ms){st.ft=now;st.frame=(st.frame+1)%A.f.length;setFrame(A.f[st.frame])}
  place();posChat()}
function apply(){const o=opts(),on=!!o.on&&isPro()&&!!PETS[o.who];
  if(!on){if(el){cancelAnimationFrame(raf);el.remove();chat.remove();el=null;chat=null;hist=[]}return}
  if(!el)build();
  if(who!==o.who){who=o.who;const base=(location.origin&&location.origin!=='null'?location.origin:'https://ga-corporation.vercel.app');sp.style.backgroundImage='url("'+base+'/gabot-pets/'+who+'.webp")';if(!chat.classList.contains('hide'))chat.querySelector('.hd span').textContent=PETS[who].n}
  setFrame(0);place();if(!raf||!el.isConnected){}cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
addEventListener('mousemove',e=>{st.mx=e.clientX;st.my=e.clientY;st.mt=Date.now();if(DESK)poke()},{passive:true});
addEventListener('pointerdown',()=>{if(!DESK)poke()},{passive:true});
addEventListener('resize',()=>{if(el){st.x=Math.min(st.x,innerWidth-S());st.y=Math.min(st.y,floorY());st.tx=st.x;st.ty=st.y;place()}});
addEventListener('storage',e=>{if(e.key==='gabot_pet'||e.key==='gabot_pro_until'){proUntil=+ls('gabot_pro_until')||proUntil;apply()}});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.type==='gabot-pet'){proUntil=+ls('gabot_pro_until')||proUntil;apply()}});
window.gaPet={apply,checkPro,pets:PETS};
const start=()=>{apply();checkPro();clearInterval(proT);proT=setInterval(checkPro,30*60*1000)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(start,1500));else setTimeout(start,1500);
})();
