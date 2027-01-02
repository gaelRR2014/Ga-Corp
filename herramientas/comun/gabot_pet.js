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
const GAMES=['futurerush','deadzone','furia27','sekhmet','zonacero','paleocraft','georush','marea','dinorun','flappy'];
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
/* seguir el cursor: 'always' (siempre), '10s' (cada 10 segundos) o 'no' */
const followMode=()=>{const f=opts().follow;return f===false||f==='no'?'no':f==='10s'?'10s':'always'};

const CSS=`
#gpet{position:fixed;left:0;top:0;z-index:2147482000;width:var(--s);height:var(--s);touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer;will-change:transform;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
#gpet .sp{position:absolute;inset:0;background-repeat:no-repeat;background-size:calc(var(--s)*3) calc(var(--s)*4);image-rendering:auto}
#gpet .sp{transform:rotate(var(--tilt,0deg));transform-origin:50% 85%;transition:transform .25s ease}
#gpet.flip .sp{transform:scaleX(-1) rotate(var(--tilt,0deg))}
#gpet-cur{position:fixed;left:0;top:0;z-index:2147482002;width:26px;height:26px;pointer-events:none;transition:transform .8s cubic-bezier(.45,0,.2,1);filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
#gpet-cur.click svg{transform:scale(.8)}#gpet-cur svg{transition:transform .12s}
#gpet-ring{position:fixed;z-index:2147482001;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid #7fb0ff;pointer-events:none;animation:gpetr .5s ease-out forwards}
@keyframes gpetr{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}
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
const st={next10:0,acting:false,x:0,y:0,tx:0,ty:0,vx:0,mode:'idle',frame:0,ft:0,last:Date.now(),drag:null,wait:0,talking:false,busy:false,mx:-1,my:-1,mt:0,fall:0};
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
function openChat(){const P=PETS[who]||PETS.gasu;try{el.querySelector('.dot').textContent='...'}catch(e){}chat.querySelector('.hd span').textContent=P.n;chat.classList.remove('hide');el.classList.remove('min');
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
  const mine=String(s.apiKey||'').replace(/[\s"'`]+/g,'');
  if(!adminKey){const u=uid();if(u){const k=await rpc('gabot_get_key',{p_id:u});if(typeof k==='string')adminKey=k.trim()}}
  /* primero la tuya (la de GaBot en este sistema); si no hay, la guardada en tu cuenta */
  return mine?{k:mine,src:'tuya',alt:adminKey&&adminKey!==mine?adminKey:'',m:s.model,p:s.personaStyle}:{k:adminKey,src:'cuenta',alt:'',m:s.model,p:s.personaStyle}}
async function send(){const inp=chat.querySelector('input'),t=inp.value.trim();if(!t||st.busy)return;inp.value='';poke();
  addMsg('u',t);
  /* "abre Gaelix": lo abre él con su cursor */
  const ap=appCmd(t);
  if(ap){if(ap.miss){addMsg('b','No encuentro la app "'+ap.miss+'". Mírala en la Ga Store.');return}
    addMsg('b','¡Voy! Abro '+ap.n+'.');st.talking=true;setTimeout(()=>{st.talking=false},1500);doOpen(ap);return}
  const w=addMsg('w','Pensando...');st.busy=true;st.talking=true;paintMin();
  try{const K=await key();const P=PETS[who]||PETS.gasu;
    if(!K.k)throw new Error('NOKEY');
    const sys='Eres '+P.n+', el personaje asistente de GaBot que vive en la pantalla de '+SYS+'. Eres '+P.p+'. '+(K.p?'Estilo extra: '+K.p+'. ':'')+
      'Además de hablar, puedes USAR EL SISTEMA por la persona con tus herramientas: abrir y cerrar apps, mirar la pantalla, pulsar botones e interruptores, escribir en campos, buscar y bajar la pantalla. '+
      'Ves la pantalla: con cada mensaje y cada vez que usas ver_pantalla te llega una captura con números rojos encima de cada elemento (el número es su id). Fíjate en la imagen para entender dónde está cada cosa. '+
      'Si te piden hacer algo en el sistema (buscar, escribir, cambiar un ajuste, cerrar una app...), hazlo tú con las herramientas, paso a paso, mirando la pantalla después de cada cambio. Para buscar en internet usa la app Navegador. Los ajustes están en la app Ajustes. Si algo no sale a la primera, prueba otra forma. '+
      'Nunca pagues, transfieras dinero, compres, borres cosas, cierres sesión ni envíes mensajes a otras personas sin que la persona lo confirme antes en el chat: pregúntale primero. '+
      'Al acabar, di en 1 o 2 frases qué has hecho. Si solo es una pregunta, contesta corto (2 a 4 frases), claro y amable. Responde siempre en el idioma de la persona.';
    /* modelo: Pro usa uno potente; si Google dice que ya no está, prueba el que recomiende y se acuerda del que funciona */
    const OLD=/^gemini-(1\.|2\.|3-flash-preview|3\.1-flash-lite$)/;
    let chain=[ls('gabot_model_ok'),(K.m&&!OLD.test(K.m)&&!/lite/.test(K.m))?K.m:null,'gemini-3.6-flash','gemini-3.5-flash','gemini-3.5-flash-lite'].filter((x,i,a)=>x&&a.indexOf(x)===i);
    let mdl=chain.shift();
    const contents=hist.map(h=>({role:h.r,parts:[{text:h.t}]}));
    /* con la pregunta va lo que hay en pantalla ahora mismo: la foto (con números) y la lista de elementos */
    try{w.textContent='Mirando la pantalla...';const sc=scan(),img=await within(shot(),6000).then(x=>x==='__tarde'?null:x);const lastU=contents[contents.length-1];
      lastU.parts.push({text:'[Pantalla ahora: app abierta = '+sc.app_abierta+'. Elementos: '+JSON.stringify(sc.elementos).slice(0,6000)+']'});
      if(img)lastU.parts.push({inlineData:{mimeType:'image/jpeg',data:img}})}catch(e){}
    let tx='',steps=0,hidden=false,wasOpen=!chat.classList.contains('hide');
    const ask=async cts=>{const ac=new AbortController();const t=setTimeout(()=>ac.abort(),45000);try{return await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(mdl)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':K.k},
        body:JSON.stringify({system_instruction:{parts:[{text:sys}]},contents:cts,tools:TOOLS}),signal:ac.signal})}finally{clearTimeout(t)}};
    const noImg=cts=>cts.map(c=>({role:c.role,parts:(c.parts||[]).filter(x=>!x.inlineData)}));
    for(;;){
      /* solo va la foto más nueva (gasta menos y no llena el límite) */
      {let seen=false;for(let i=contents.length-1;i>=0;i--){const ps=contents[i].parts||[];for(let j=ps.length-1;j>=0;j--){if(ps[j].inlineData){if(seen)ps.splice(j,1);else seen=true}}}}
      let r=await ask(contents);
      /* si Gemini no acepta la foto en ese paso, se repite sin fotos */
      if(r.status===400&&contents.some(c=>(c.parts||[]).some(x=>x.inlineData))){const r2=await ask(noImg(contents));if(r2.ok){r=r2;for(const c of contents)c.parts=(c.parts||[]).filter(x=>!x.inlineData)}}
      if(!r.ok){let det='';try{const j=await r.json();det=(j&&j.error&&j.error.message)||''}catch(x){}
        /* si tu clave no vale y hay otra guardada en tu cuenta, prueba con esa */
        if((r.status===400||r.status===401||r.status===403)&&/key|API_KEY|credential|token/i.test(det)&&K.alt){K.k=K.alt;K.alt='';K.src='cuenta (la tuya no funciona)';continue}
        if((r.status===404||r.status===400||r.status===403||r.status===429)&&/model|no longer available|not found|not supported|quota/i.test(det)){
          const sug=(/models\/([\w.-]+)/.exec(det.split(/use|usa/i).slice(1).join(' '))||[])[1];
          if(sug&&sug!==mdl&&!chain.includes(sug))chain.unshift(sug);
          if(chain.length){mdl=chain.shift();try{localStorage.removeItem('gabot_model_ok')}catch(x){}continue}}
        throw new Error('HTTP'+r.status+' '+det+' @'+K.src)}
      try{localStorage.setItem('gabot_model_ok',mdl)}catch(x){}
      const d=await r.json();const c=d.candidates&&d.candidates[0];const content=c&&c.content;const parts=(content&&content.parts)||[];
      const calls=parts.filter(x=>x.functionCall);
      if(!calls.length||steps>=12){tx=parts.map(x=>x.text||'').join('').trim();break}
      contents.push(content);const resp=[];
      for(const pc of calls){const fc=pc.functionCall;steps++;
        if(fc.name!=='ver_pantalla'&&!hidden&&wasOpen){hidden=true;chat.classList.add('hide');el.classList.add('min');el.querySelector('.dot').textContent='...'}
        w.textContent=({abrir_app:'Abriendo ',cerrar_app:'Cerrando ',pulsar:'Pulsando...',escribir:'Escribiendo...',buscar:'Buscando ',desplazar:'Bajando...',ver_pantalla:'Mirando la pantalla...'}[fc.name]||'Haciendo...')+((fc.args&&(fc.args.nombre||fc.args.texto&&fc.name==='buscar'&&fc.args.texto))||'');
        st.acting=true;const out=await tool(fc.name,fc.args||{});st.acting=false;
        resp.push({functionResponse:{name:fc.name,response:{result:out}}});
        if(fc.name==='ver_pantalla'){const img=await within(shot(),6000).then(x=>x==='__tarde'?null:x);if(img)resp.push({inlineData:{mimeType:'image/jpeg',data:img}})}}
      contents.push({role:'user',parts:resp})}
    curHide();
    if(hidden){chat.classList.remove('hide');el.classList.remove('min');posChat()}
    w.remove();addMsg('b',tx||(steps?'¡Hecho!':'No sé qué decir a eso.'));
    if(el.classList.contains('min')){el.querySelector('.dot').textContent='1'}
  }catch(e){st.acting=false;curHide();w.remove();const m=String(e.message||'');
    addMsg('e',/abort/i.test(m)||e.name==='AbortError'?'Google está tardando mucho en contestar. Prueba otra vez.':/HTTP50[0-4]/.test(m)?'Ahora mismo Google tiene muchísima gente usando Gemini. Prueba otra vez en un rato.':m==='NOKEY'?'Necesito la clave de Gemini: ponla en GaBot > Ajustes.':/HTTP429/.test(m)?'Se ha acabado el límite de Gemini por ahora. Prueba más tarde.':/HTTP40[013]/.test(m)&&/key|API_KEY|permission|credential|token/i.test(m)?(/@tuya/.test(m)?'Google no acepta tu clave (la que pusiste en GaBot de este sistema). Cópiala otra vez y pulsa "Probar clave" en GaBot > Ajustes.':/@cuenta \(/.test(m)?'Google no acepta ni tu clave ni la guardada en tu cuenta. Pon una nueva en GaBot > Ajustes y pulsa "Probar clave".':'En este sistema no has puesto tu clave en GaBot, y la guardada en tu cuenta no funciona. Pégala en GaBot > Ajustes de este sistema.'):'No he podido hacerlo ('+m.slice(0,140)+'). Prueba otra vez.').className='m b'}
  st.busy=false;setTimeout(()=>{st.talking=false},1800);paintMin()}
/* ---- abrir apps con su cursor ---- */
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function appList(){const out=[];try{
  const AP=window.ogPetApi?window.ogPetApi.apps():(typeof APPS!=='undefined'?APPS:null);
  if(AP){const APPS=AP;if(Array.isArray(APPS))APPS.forEach(a=>a&&a.id&&out.push({id:a.id,n:a.n||a.name||a.id}));else Object.keys(APPS).forEach(k=>out.push({id:k,n:(APPS[k]&&APPS[k].name)||k}))}}catch(e){}return out}
function appCmd(t){const m=/^\s*(?:oye\s+|por favor\s+|porfa\s+)?(?:abre(?:me)?|abrir|open|ejecuta|inicia|lanza|entra en|ve a|vete a)\s+(?:la\s+app\s+(?:de\s+)?|la\s+aplicacion\s+(?:de\s+)?|el\s+juego\s+|el\s+|la\s+|los\s+|las\s+)?(.{2,40}?)[\s.!?¡¿]*(?:por favor)?[\s.!?]*$/i.exec(t);
  if(!m)return null;const q=norm(m[1]);if(!q)return null;const L=appList();
  const f=L.find(a=>norm(a.n)===q||norm(a.id)===q)||L.find(a=>norm(a.n).replace(/ /g,'')===q.replace(/ /g,''))||L.find(a=>norm(a.n).startsWith(q)||q.startsWith(norm(a.n)))||L.find(a=>norm(a.n).includes(q));
  return f?{id:f.id,n:f.n}:{miss:m[1].trim()}}
function iconOf(id){const c=document.querySelectorAll('[data-id="'+id+'"],[data-app="'+id+'"]');
  for(const e of c){if(e.closest('#gpet-chat,#gpet'))continue;const r=e.getBoundingClientRect();if(r.width<16||r.height<16||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)continue;
    const h=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(h&&(h===e||e.contains(h)))return e}return null}
function doOpen(ap){const s=S();st.acting=true;
  const c=document.createElement('div');c.id='gpet-cur';c.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 11-6.5 1 3.6 7.2-2.7 1.3-3.6-7.3L4 20z" fill="#fff" stroke="#1d2340" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const sx=st.x+s*.7,sy=st.y+s*.45;c.style.transform='translate('+sx+'px,'+sy+'px)';document.body.appendChild(c);
  const ic=iconOf(ap.id);let tx,ty;if(ic){const r=ic.getBoundingClientRect();tx=r.left+r.width/2;ty=r.top+r.height/2}else{tx=innerWidth/2;ty=innerHeight/2}
  /* el personaje mira hacia donde va */
  el.classList.toggle('flip',tx<st.x+s/2);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transform='translate('+(tx-4)+'px,'+(ty-2)+'px)'}));
  setTimeout(()=>{c.classList.add('click');const g=document.createElement('div');g.id='gpet-ring';g.style.left=tx+'px';g.style.top=ty+'px';document.body.appendChild(g);setTimeout(()=>g.remove(),600);
    setTimeout(()=>{c.classList.remove('click');try{minimizeQuiet();if(window.ogPetApi)window.ogPetApi.open(ap.id);else if(typeof openApp==='function')openApp(ap.id,ic||document.body)}catch(e){}
      setTimeout(()=>{c.style.transition='opacity .3s';c.style.opacity='0';setTimeout(()=>c.remove(),350);st.acting=false},500)},180)},850)}
function minimizeQuiet(){if(!chat.classList.contains('hide')){chat.classList.add('hide');el.classList.add('min');el.querySelector('.dot').textContent='...'}}
/* ===== Modo asistente: el personaje usa el sistema por ti (Gemini con herramientas) =====
   Puede ver lo que hay en pantalla, pulsar, escribir, abrir y cerrar apps, buscar, bajar y subir.
   No paga, no transfiere, no borra ni envía mensajes a otras personas sin que lo confirmes en el chat. */
const RISKY=/pagar|pago|transfer|enviar dinero|comprar|suscrib|borrar|eliminar|restablecer|reiniciar|formatear|cerrar sesi|desinstalar|bloquear usuario|denunciar/i;
let snap=new Map();
function topCtx(){/* dónde buscar: la app abierta (y sus marcos de la misma web) o la pantalla de inicio */
  const roots=[];
  if(DESK){const W=window.ogPetApi?window.ogPetApi.wins():null;let best=null,bz=-1;
    if(W)for(const k in W){const w=W[k];if(!w||w.minimized||!w.el||!w.el.isConnected)continue;const z=+getComputedStyle(w.el).zIndex||0;if(z>bz){bz=z;best={id:k,el:w.el}}}
    if(best)return{app:best.id,roots:[best.el,document.querySelector('#taskbar')].filter(Boolean)};
    return{app:null,roots:[document.querySelector('#desktop-icons')||document.querySelector('.desktop-icons')||document.body,document.querySelector('#taskbar')].filter(Boolean)}}
  const a=document.querySelector('#app.show')||document.querySelector('#appll.show');
  let id=null;try{id=typeof cur!=='undefined'?cur:null}catch(e){}
  if(a)return{app:id,roots:[a]};
  return{app:null,roots:[document.getElementById('home')||document.body]}}
function labelOf(e){const t=(e.getAttribute('aria-label')||e.getAttribute('title')||e.getAttribute('placeholder')||'').trim();
  let x=(e.innerText||e.textContent||'').replace(/\s+/g,' ').trim();if(e.tagName==='INPUT'||e.tagName==='TEXTAREA'){x=(e.value?'valor: '+String(e.value).slice(0,40):'')}
  if(e.tagName==='SELECT'){x='opciones: '+[...e.options].map(o=>o.text).slice(0,8).join(' / ')+' (elegida: '+(e.options[e.selectedIndex]||{}).text+')'}
  if(e.dataset&&e.dataset.id&&!t&&!x)x=e.dataset.id;
  const nm=(t&&x&&!x.includes(t)?t+' · '+x:(t||x)).slice(0,80);
  if(e.type==='checkbox'||e.classList.contains('tg')||e.getAttribute('role')==='switch')return nm+(e.checked||e.classList.contains('on')||e.getAttribute('aria-checked')==='true'?' [activado]':' [desactivado]');
  return nm}
function kindOf(e){const t=e.tagName;if(t==='INPUT'){const y=(e.type||'text').toLowerCase();return y==='checkbox'?'casilla':y==='range'?'deslizador':['button','submit'].includes(y)?'botón':'campo de texto'}
  if(t==='TEXTAREA'||e.isContentEditable)return 'campo de texto';if(t==='SELECT')return 'lista';if(t==='A')return 'enlace';return 'botón'}
function visibleIn(e,doc,off){const r=e.getBoundingClientRect();if(r.width<6||r.height<6)return null;
  const W=doc.defaultView;if(r.bottom<0||r.right<0||r.top>W.innerHeight||r.left>W.innerWidth)return null;
  const cs=W.getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return null;
  const cx=Math.min(W.innerWidth-1,Math.max(0,r.left+r.width/2)),cy=Math.min(W.innerHeight-1,Math.max(0,r.top+r.height/2));
  const h=doc.elementFromPoint(cx,cy);if(!h||!(h===e||e.contains(h)||h.contains(e)))return null;
  const x=off.x+r.left+r.width/2,y=off.y+r.top+r.height/2;if(x<0||y<0||x>innerWidth||y>innerHeight)return null;return{x,y}}
const SEL='button,a[href],input:not([type=hidden]),textarea,select,summary,[role=button],[role=tab],[role=switch],[role=checkbox],[role=menuitem],[contenteditable=true],[data-id],[data-act],[data-p],[data-k],[onclick],.tg,.li,.nb-tile,.nb-tab,.gs-btn,.d-icon,.tb-app';
function scan(){snap=new Map();const C=topCtx(),out=[];let n=0;
  const walk=(root,doc,off,depth)=>{if(!root||depth>2)return;
    root.querySelectorAll(SEL).forEach(e=>{if(n>=90||e.closest('#gpet,#gpet-chat'))return;const p=visibleIn(e,doc,off);if(!p)return;const l=labelOf(e);if(!l)return;
      const id=++n;snap.set(id,{e,doc,off});out.push({id,tipo:kindOf(e),texto:l})});
    root.querySelectorAll('iframe').forEach(f=>{let d=null;try{d=f.contentDocument}catch(x){}if(!d||!d.body)return;const r=f.getBoundingClientRect();if(r.width<20||r.height<20)return;walk(d.body,d,{x:off.x+r.left,y:off.y+r.top},depth+1)})};
  C.roots.forEach(r=>walk(r,document,{x:0,y:0},0));
  const L=appList(),nm=C.app?((L.find(a=>a.id===C.app)||{}).n||C.app):null;
  return{app_abierta:nm||'ninguna (pantalla de inicio)',elementos:out}}
/* ---- captura de la pantalla (para que la vea): Windows (.exe) y APK hacen una foto de verdad; en la web se dibuja con html2canvas ---- */
let h2c=null,h2cSlow=false;
function loadH2C(){if(window.html2canvas)return Promise.resolve(window.html2canvas);if(h2c)return h2c;
  h2c=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';s.onload=()=>ok(window.html2canvas);s.onerror=()=>{h2c=null;ko(new Error('h2c'))};document.head.appendChild(s)});return h2c}
async function rawShot(){
  try{const W=window.GaWindows;if(W&&W.capture){const d=await W.capture();if(d)return d}}catch(e){}
  try{const A=window.GaAndroid;if(A&&A.screenshot){const b=A.screenshot();if(b)return 'data:image/jpeg;base64,'+b}}catch(e){}
  if(h2cSlow)return null;
  try{const H=await loadH2C();const c=await H(document.body,{x:scrollX,y:scrollY,width:innerWidth,height:innerHeight,windowWidth:innerWidth,windowHeight:innerHeight,scale:Math.min(1,1000/innerWidth),useCORS:true,logging:false,backgroundColor:'#000',
      ignoreElements:e=>e.id==='gpet'||e.id==='gpet-chat'||e.id==='gpet-cur'});return c.toDataURL('image/jpeg',.7)}catch(e){}
  return null}
/* pone encima de la foto el número de cada elemento (así sabe qué id es cada cosa) */
/* la foto nunca puede dejarlo parado: si tarda más de 4 s, sigue sin foto (y en la web ya no lo intenta más) */
const within=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r('__tarde'),ms))]);
async function shot(){const src0=await within(rawShot().catch(()=>null),4000);
  if(src0==='__tarde'){if(!(window.GaWindows&&window.GaWindows.capture)&&!(window.GaAndroid&&window.GaAndroid.screenshot))h2cSlow=true;return null}
  const src=src0;if(!src)return null;
  return await new Promise(res=>{const im=new Image();im.onload=()=>{try{const sc=Math.min(1,1024/im.width),cw=Math.round(im.width*sc),ch=Math.round(im.height*sc);
      const c=document.createElement('canvas');c.width=cw;c.height=ch;const g=c.getContext('2d');g.drawImage(im,0,0,cw,ch);
      const k=cw/innerWidth;g.font='bold '+Math.max(11,Math.round(13*k*1.2))+'px system-ui,sans-serif';g.textBaseline='middle';
      snap.forEach((o,id)=>{try{const r=o.e.getBoundingClientRect();const x=(o.off.x+r.left)*k,y=(o.off.y+r.top)*k;const t=String(id),w=g.measureText(t).width+8,h=16;
        g.fillStyle='rgba(255,40,90,.9)';g.fillRect(x,y,w,h);g.fillStyle='#fff';g.fillText(t,x+4,y+h/2+1)}catch(e){}});
      res(c.toDataURL('image/jpeg',.72).split(',')[1])}catch(e){res(null)}};im.onerror=()=>res(null);im.src=src})}
function pointOf(o){const r=o.e.getBoundingClientRect();return{x:o.off.x+r.left+r.width/2,y:o.off.y+r.top+r.height/2}}
function curMove(x,y){return new Promise(res=>{let c=document.getElementById('gpet-cur');
  if(!c){c=document.createElement('div');c.id='gpet-cur';c.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M4 2l15 11-6.5 1 3.6 7.2-2.7 1.3-3.6-7.3L4 20z" fill="#fff" stroke="#1d2340" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const s=S();c.style.transform='translate('+(st.x+s*.7)+'px,'+(st.y+s*.45)+'px)';document.body.appendChild(c)}
  el.classList.toggle('flip',x<st.x+S()/2);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transform='translate('+(x-4)+'px,'+(y-2)+'px)'}));setTimeout(res,820)})}
function curClick(x,y){const c=document.getElementById('gpet-cur');if(c){c.classList.add('click');setTimeout(()=>c.classList.remove('click'),160)}
  const g=document.createElement('div');g.id='gpet-ring';g.style.left=x+'px';g.style.top=y+'px';document.body.appendChild(g);setTimeout(()=>g.remove(),600)}
function curHide(){const c=document.getElementById('gpet-cur');if(c){c.style.transition='opacity .3s';c.style.opacity='0';setTimeout(()=>c.remove(),350)}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function fire(e,type,o){const W=e.ownerDocument.defaultView;const Ev=/^key/.test(type)?W.KeyboardEvent:/^pointer/.test(type)?(W.PointerEvent||W.MouseEvent):/^mouse|click/.test(type)?W.MouseEvent:W.Event;e.dispatchEvent(new Ev(type,Object.assign({bubbles:true,cancelable:true,composed:true},o||{})))}
function setVal(e,v){const W=e.ownerDocument.defaultView;const P=e.tagName==='TEXTAREA'?W.HTMLTextAreaElement.prototype:W.HTMLInputElement.prototype;const d=Object.getOwnPropertyDescriptor(P,'value');if(d&&d.set)d.set.call(e,v);else e.value=v}
async function tool(name,a){a=a||{};
  try{
  if(name==='ver_pantalla')return scan();
  if(name==='abrir_app'){const ap=appCmd('abre '+(a.nombre||''));if(!ap||ap.miss)return{error:'No existe esa app'};
    const ic=iconOf(ap.id);let x=innerWidth/2,y=innerHeight/2;if(ic){const r=ic.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2}
    await curMove(x,y);curClick(x,y);if(window.ogPetApi)window.ogPetApi.open(ap.id);else if(typeof openApp==='function')openApp(ap.id,ic||document.body);await wait(1100);return{ok:true,abierta:ap.n}}
  if(name==='cerrar_app'){const C=topCtx();let id=C.app;if(a.nombre){const ap=appCmd('abre '+a.nombre);if(ap&&!ap.miss)id=ap.id}
    if(!id)return{error:'No hay ninguna app abierta'};
    if(DESK){if(window.ogPetApi&&window.ogPetApi.close)window.ogPetApi.close(id)}else if(typeof closeApp==='function')closeApp();
    await wait(500);return{ok:true,cerrada:id}}
  if(name==='pulsar'){const o=snap.get(+a.id);if(!o||!o.e.isConnected)return{error:'Ese elemento ya no está. Vuelve a mirar la pantalla.'};
    const lab=labelOf(o.e);if(RISKY.test(lab)&&a.confirmado!==true)return{error:'Esto ("'+lab+'") necesita que la persona lo confirme antes en el chat. Pregúntale.'};
    const p=pointOf(o);await curMove(p.x,p.y);curClick(p.x,p.y);
    const e=o.e;try{e.focus&&e.focus({preventScroll:true})}catch(x){}
    ['pointerdown','mousedown','pointerup','mouseup'].forEach(t=>fire(e,t,{clientX:p.x-o.off.x,clientY:p.y-o.off.y,button:0}));e.click();await wait(700);return{ok:true,pulsado:lab}}
  if(name==='escribir'){const o=snap.get(+a.id);if(!o||!o.e.isConnected)return{error:'Ese campo ya no está. Vuelve a mirar la pantalla.'};
    const e=o.e,txt=String(a.texto==null?'':a.texto).slice(0,500);const p=pointOf(o);await curMove(p.x,p.y);curClick(p.x,p.y);
    try{e.focus({preventScroll:true})}catch(x){}
    if(e.tagName==='SELECT'){const op=[...e.options].find(x=>x.text.toLowerCase().includes(txt.toLowerCase())||x.value===txt);if(!op)return{error:'Esa opción no está en la lista'};e.value=op.value;fire(e,'input');fire(e,'change');await wait(400);return{ok:true,elegido:op.text}}
    if(e.isContentEditable){e.textContent='';for(const ch of txt){e.textContent+=ch;fire(e,'input');await wait(25)}}
    else{if(a.borrar!==false)setVal(e,'');let v=e.value||'';for(const ch of txt){v+=ch;setVal(e,v);fire(e,'input');await wait(txt.length>80?5:30)}fire(e,'change')}
    if(a.enviar){['keydown','keypress','keyup'].forEach(t=>fire(e,t,{key:'Enter',code:'Enter',keyCode:13,which:13}));const f=e.form;if(f){try{f.requestSubmit?f.requestSubmit():f.submit()}catch(x){}}}
    await wait(700);return{ok:true}}
  if(name==='desplazar'){const C=topCtx();const dir=a.direccion==='arriba'?-1:1;let done=false;
    const tryScroll=(root,doc)=>{const cand=[...root.querySelectorAll('*')].filter(x=>x.scrollHeight>x.clientHeight+40&&/auto|scroll/.test(doc.defaultView.getComputedStyle(x).overflowY)).sort((p,q)=>q.clientHeight*q.clientWidth-p.clientHeight*p.clientWidth)[0];
      if(cand){cand.scrollBy({top:dir*cand.clientHeight*.8,behavior:'smooth'});done=true}
      root.querySelectorAll('iframe').forEach(f=>{if(done)return;try{const d=f.contentDocument;if(d&&d.scrollingElement&&d.scrollingElement.scrollHeight>d.defaultView.innerHeight+40){d.defaultView.scrollBy({top:dir*d.defaultView.innerHeight*.8,behavior:'smooth'});done=true}else if(d)tryScroll(d.body,d)}catch(x){}})};
    C.roots.forEach(r=>{if(!done)tryScroll(r,document)});await wait(600);return done?{ok:true}:{error:'Aquí no hay nada que bajar'}}
  if(name==='buscar'){if(a.app){const r=await tool('abrir_app',{nombre:a.app});if(r.error)return r}
    const s=scan();const f=s.elementos.find(x=>x.tipo==='campo de texto'&&/busca|search|buscar|escrib|direcci/i.test(x.texto))||s.elementos.find(x=>x.tipo==='campo de texto');
    if(!f)return{error:'No hay dónde buscar en esta app',pantalla:s};return await tool('escribir',{id:f.id,texto:a.texto,enviar:true})}
  return{error:'Herramienta desconocida'}
  }catch(err){return{error:String(err&&err.message||err)}}}
const TOOLS=[{functionDeclarations:[
  {name:'ver_pantalla',description:'Mira la pantalla ahora mismo: te llega una captura de pantalla con números encima de cada botón, campo y enlace, y la lista de esos elementos con su id. Úsala antes de pulsar o escribir, y otra vez después de cada cambio.'},
  {name:'abrir_app',description:'Abre una app del sistema por su nombre (Ajustes, Navegador, Gaelix, Notas, Calculadora...).',parameters:{type:'object',properties:{nombre:{type:'string'}},required:['nombre']}},
  {name:'cerrar_app',description:'Cierra la app abierta (o la que digas por su nombre).',parameters:{type:'object',properties:{nombre:{type:'string'}}}},
  {name:'pulsar',description:'Pulsa un botón, enlace, interruptor, icono o pestaña de la pantalla por su id (de ver_pantalla). Para pagar, transferir, borrar, comprar o cerrar sesión pon confirmado=true SOLO si la persona ya lo ha confirmado en el chat.',parameters:{type:'object',properties:{id:{type:'integer'},confirmado:{type:'boolean'}},required:['id']}},
  {name:'escribir',description:'Escribe texto en un campo (por su id). enviar=true pulsa Intro al acabar. En una lista, elige la opción que diga ese texto.',parameters:{type:'object',properties:{id:{type:'integer'},texto:{type:'string'},enviar:{type:'boolean'},borrar:{type:'boolean'}},required:['id','texto']}},
  {name:'buscar',description:'Busca algo en una app: la abre (si dices cuál) y escribe en su buscador.',parameters:{type:'object',properties:{texto:{type:'string'},app:{type:'string'}},required:['texto']}},
  {name:'desplazar',description:'Baja o sube la pantalla de la app abierta para ver más.',parameters:{type:'object',properties:{direccion:{type:'string',enum:['abajo','arriba']}},required:['direccion']}}
]}];
/* ---- ¿esconderse? (juegos abiertos) ---- */
function covered(){try{const q=id=>document.getElementById(id);
  if(DESK){const l=q('lock-screen'),o=q('shutdown-screen'),b=q('boot'),u=q('profile-setup-overlay');
    return (l&&!l.classList.contains('hidden'))||(o&&!o.classList.contains('hidden'))||(b&&!b.classList.contains('hide')&&getComputedStyle(b).display!=='none')||(u&&!u.classList.contains('hide'))}
  const l=q('lock'),z=q('gsblk'),o=q('gsoff');return (l&&!l.classList.contains('gone'))||(z&&z.classList.contains('on'))||(o&&o.classList.contains('on'))}catch(e){return false}}
function gameOpen(){try{
  if(DESK){const W=window.ogPetApi?window.ogPetApi.wins():(typeof openWindows!=='undefined'?openWindows:null);if(W)return GAMES.some(g=>W[g]&&!W[g].minimized);return false}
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
    else if(st.acting){}
    else if(DESK&&followMode()==='always'&&st.mx>=0&&Date.now()-st.mt<5000){st.tx=Math.max(0,Math.min(innerWidth-s,st.mx+24));st.ty=Math.max(0,Math.min(innerHeight-s,st.my+18))}
    else if(followMode()==='10s'&&st.mx>=0&&Date.now()>=st.next10){st.next10=Date.now()+10000;st.tx=Math.max(0,Math.min(innerWidth-s,st.mx+24));st.ty=DESK?Math.max(0,Math.min(innerHeight-s,st.my+18)):floorY();if(!DESK)st.wait=Date.now()+9000}
    else if(!DESK&&Date.now()>st.wait&&idle<60000){st.wait=Date.now()+3000+Math.random()*5000;if(Math.random()<.6)st.tx=20+Math.random()*(innerWidth-s-40);st.ty=floorY()}
    if(DESK&&!(followMode()==='always'&&st.mx>=0&&Date.now()-st.mt<5000)&&idle>20000&&idle<=60000&&st.mode!=='talk'&&Math.hypot(st.tx-st.x,st.ty-st.y)<5)setMode('sit');
    if(st.mode!=='talk'&&st.mode!=='sleep'&&!st.fall){
      const dx=st.tx-st.x,dy=st.ty-st.y,d=Math.hypot(dx,dy),sp=DESK?5:2.2;
      if(d>4){st.x+=dx/d*Math.min(sp,d);st.y+=dy/d*Math.min(sp,d);if(Math.abs(dx)>2)el.classList.toggle('flip',dx<0);if(st.mode!=='sit'||d>40)setMode('walk')}
      else if(st.mode==='walk')setMode('idle');
    }
    if(!DESK&&!st.fall)st.y=Math.min(st.y,floorY());
  }
  /* mira al cursor: se gira hacia su lado e inclina un poco la cabeza */
  if(st.mx>=0&&st.mode!=='sleep'&&!st.drag&&Math.hypot(st.tx-st.x,st.ty-st.y)<5){const cx=st.x+s/2,cy=st.y+s*.3,dx=st.mx-cx,dy=st.my-cy;
    if(Math.abs(dx)>20)el.classList.toggle('flip',dx<0);
    const ang=Math.max(-10,Math.min(10,(dy/Math.max(80,Math.hypot(dx,dy)))*12*(dx<0?-1:1)));el.style.setProperty('--tilt',ang.toFixed(1)+'deg')}
  else el.style.setProperty('--tilt','0deg');
  const A=ANIM[st.mode]||ANIM.idle;if(now-st.ft>A.ms){st.ft=now;st.frame=(st.frame+1)%A.f.length;setFrame(A.f[st.frame])}
  place();posChat()}
/* Fuera del sistema: el personaje vive en la app de Android (encima de todas las apps) o en la de Windows (encima de todas las ventanas) */
function outMode(){try{if(window.GaAndroid&&window.GaAndroid.petOutside)return 'apk';if(window.GaWindows&&window.GaWindows.petOutside)return 'win'}catch(e){}return ''}
let outSent='';
async function syncOut(){const b=outMode();if(!b)return;const o=opts(),on=!!o.out&&!!o.on&&isPro()&&!!PETS[o.who];
  let K={};if(on){try{K=await key()}catch(e){}}
  const c={on,who:o.who||'gasu',key:on?(K.k||''):'',alt:on?(K.alt||''):'',model:String(K.m||''),persona:String(K.p||'').slice(0,300),follow:o.follow===false?'no':(o.follow||'always')};
  const sig=JSON.stringify(c);if(sig===outSent)return;outSent=sig;
  try{if(b==='apk')window.GaAndroid.petOutside(sig);else await window.GaWindows.petOutside(c)}catch(e){outSent=''}}
function outInfo(){const m=outMode();let p={access:true,shot:true};if(m==='apk'){try{p=JSON.parse(window.GaAndroid.petPerms())}catch(e){}}
  const old=!m&&(window.GaAndroid?'apk':window.GaWindows?'win':'');return {mode:m,perms:p,old}}
function openAccess(){try{window.GaAndroid.openAccessSettings()}catch(e){}}
function apply(){syncOut();const o=opts(),on=!!o.on&&isPro()&&!!PETS[o.who]&&!(o.out&&outMode());
  if(!on){if(el){cancelAnimationFrame(raf);el.remove();chat.remove();el=null;chat=null;hist=[]}return}
  if(!el)build();
  if(who!==o.who){who=o.who;const base=(location.origin&&location.origin!=='null'?location.origin:'https://ga-corporation.vercel.app');sp.style.backgroundImage='url("'+base+'/gabot-pets/'+who+'.webp")';if(!chat.classList.contains('hide'))chat.querySelector('.hd span').textContent=PETS[who].n}
  setFrame(0);place();if(!raf||!el.isConnected){}cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
addEventListener('mousemove',e=>{st.mx=e.clientX;st.my=e.clientY;st.mt=Date.now();if(DESK)poke()},{passive:true});
addEventListener('pointerdown',e=>{if(!DESK){poke();if(!el||!el.contains(e.target)){st.mx=e.clientX;st.my=e.clientY;st.mt=Date.now()}}},{passive:true});
addEventListener('resize',()=>{if(el){st.x=Math.min(st.x,innerWidth-S());st.y=Math.min(st.y,floorY());st.tx=st.x;st.ty=st.y;place()}});
addEventListener('storage',e=>{if(e.key==='gabot_pet'||e.key==='gabot_pro_until'){proUntil=+ls('gabot_pro_until')||proUntil;apply()}});
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.type==='gabot-pet'){proUntil=+ls('gabot_pro_until')||proUntil;apply()}});
window.gaPet={apply,checkPro,pets:PETS,outInfo,openAccess};
/* ===== "Elige tu plan" al abrir GaBot: Gratis, Simple (5,00 €) o Pro (9,99 €) =====
   gaGabotPlan(caja, idCuentaGa, abrir): comprueba el plan y, si no hay, enseña los tres.
   Deja localStorage.gabot_plan = 'free' | 'simple' | 'pro' para que GaBot sepa cómo contestar. */
window.gaGabotPlan=function(box,gid,open){
  const rpcE=(fn,p)=>fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(p)}).then(async r=>{const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&(j.message||j.hint))||('HTTP '+r.status));return j});
  const setPlan=p=>{try{localStorage.setItem('gabot_plan',p)}catch(e){}};
  const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const wrap=h=>'<div style="max-width:560px;width:100%;margin:auto;padding:20px;box-sizing:border-box;font:14px/1.45 system-ui,-apple-system,sans-serif;color:#eef">'+h+'</div>';
  const css0=box.style.cssText;box.style.cssText+=';display:flex;align-items:center;justify-content:center;overflow:auto;background:#0d0d14';
  box.innerHTML=wrap('<div style="opacity:.7">Comprobando tu plan…</div>');
  const go=p=>{setPlan(p);box.style.cssText=css0;box.innerHTML='';open(p)};
  Promise.all([rpc('gabot_pro_until',{p_ga:String(gid)}),rpc('gabot_check_ga',{p_ga:String(gid)})]).then(([pu,ok])=>{
    if(pu&&Date.parse(pu)>Date.now()){try{localStorage.setItem('gabot_pro_until',String(Date.parse(pu)))}catch(e){}return go('pro')}
    if(ok)return go('simple');
    if(ls('gabot_plan_choice')==='free')return go('free');
    choose()});
  function card(k,t,price,d,c){return '<button data-p="'+k+'" style="text-align:left;border:1.5px solid '+c+';border-radius:18px;background:rgba(255,255,255,.05);color:inherit;padding:14px 16px;cursor:pointer;font:inherit;display:block;width:100%;margin-bottom:10px">'+
    '<div style="display:flex;align-items:baseline;gap:8px"><b style="font-size:17px">'+t+'</b><span style="margin-left:auto;font-weight:700;color:'+c+'">'+price+'</span></div><div style="opacity:.8;margin-top:4px">'+d+'</div></button>'}
  function choose(){box.innerHTML=wrap('<div style="font-size:22px;font-weight:800;margin-bottom:4px">Elige tu plan</div><div style="opacity:.7;margin-bottom:14px">Puedes cambiarlo cuando quieras en Ajustes de GaBot.</div>'+
      card('free','Gratis','0 €','Solo permite preguntas muy simples.','#9aa3b8')+
      card('simple','Simple','5,00 € al mes','Puedes tener conversaciones más desarrolladas.','#4f8bff')+
      card('pro','Pro','9,99 € al mes','Respuestas bastante más desarrolladas que Simple y un personaje en tu pantalla como asistente.','#b36bff'));
    box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;if(p==='free'){try{localStorage.setItem('gabot_plan_choice','free')}catch(e){}go('free')}else pay(p)})}
  function pay(p){const price=p==='pro'?'9,99':'5,00';
    box.innerHTML=wrap('<div style="font-size:20px;font-weight:800;margin-bottom:6px">GaBot '+(p==='pro'?'Pro':'Simple')+'</div><div style="opacity:.8;margin-bottom:14px">Cuesta <b>'+price+' € al mes</b> de tu cuenta de G Bank. Si se te acaba el mes, vuelves al plan Gratis hasta que pagues otra vez.</div>'+
      '<input id="gpl-c" placeholder="Número de tarjeta G Bank" maxlength="9" inputmode="numeric" style="width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:12px;margin-bottom:8px;background:rgba(255,255,255,.1);color:#fff;font:inherit">'+
      '<input id="gpl-p" type="password" placeholder="Contraseña" style="width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:12px;margin-bottom:8px;background:rgba(255,255,255,.1);color:#fff;font:inherit">'+
      '<div id="gpl-e" style="color:#ff7a7a;min-height:20px;margin-bottom:6px"></div>'+
      '<div style="display:flex;gap:8px"><button id="gpl-b" style="flex:1;border:0;border-radius:12px;padding:12px;background:'+(p==='pro'?'#8d5bff':'#4f8bff')+';color:#fff;font:700 15px system-ui;cursor:pointer">Pagar '+price+' € (1 mes)</button><button id="gpl-x" style="border:0;border-radius:12px;padding:12px 16px;background:rgba(255,255,255,.1);color:#fff;font:600 14px system-ui;cursor:pointer">Atrás</button></div>');
    box.querySelector('#gpl-x').onclick=choose;
    const b=box.querySelector('#gpl-b'),e=box.querySelector('#gpl-e');
    b.onclick=async()=>{const c=box.querySelector('#gpl-c').value.trim(),pw=box.querySelector('#gpl-p').value;e.textContent='';
      if(!c||!pw){e.textContent='Escribe tu tarjeta y contraseña de G Bank';return}
      b.disabled=true;b.textContent='Comprobando…';
      try{const id=await rpcE('gbank_login',{p_card_number:c,p_password:pw});
        if(p==='pro'){const u=await rpcE('gabot_pro_pay',{p_ga:String(gid),p_account:String(id)});try{localStorage.setItem('gabot_pro_until',String(Date.parse(u)))}catch(x){}
          const o=opts();if(!o.who){o.who='gasu';o.on=true;try{localStorage.setItem('gabot_pet',JSON.stringify(o))}catch(x){}}apply()}
        else await rpcE('gabot_pay_ga',{p_ga:String(gid),p_account:String(id)});
        try{localStorage.setItem('gabot_gbank_account_id',id);localStorage.removeItem('gabot_plan_choice')}catch(x){}
        go(p)}
      catch(x){b.disabled=false;b.textContent='Pagar '+price+' € (1 mes)';const m=String(x.message||'');
        e.textContent=/BAD_PASSWORD/.test(m)?'Contraseña incorrecta':/NOT_FOUND/.test(m)?'No existe esa tarjeta en G Bank':/INSUFFICIENT_FUNDS/.test(m)?'No tienes saldo suficiente en G Bank':'No se ha podido pagar. Prueba otra vez.'}}}
};
const start=()=>{apply();checkPro();clearInterval(proT);proT=setInterval(checkPro,30*60*1000)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>setTimeout(start,1500));else setTimeout(start,1500);
})();
