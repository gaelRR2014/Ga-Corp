/* ===== fondos de Futurepad: olas, 6 fotos del sistema, colores y foto propia ===== */
const FPW=[7,1,2,3,4,5,6].map(n=>({src:'/fp-walls/'+n+'.jpg',th:'/fp-walls/t'+n+'.jpg'}));
const isFpw=s=>typeof s==='string'&&s.indexOf('/fp-walls/')===0;
function curBg(t){
  if(t==='home')return cfg.wall<0&&cfg.wallImg?'url('+cfg.wallImg+') center/cover':cfg.wall===0?'var(--fpwall) center/cover':(w=>'linear-gradient(135deg,'+w[1]+','+w[2]+')')(WALLS[cfg.wall-1]||WALLS[0]);
  return cfg.lock<0&&cfg.lockImg?'url('+cfg.lockImg+') center/cover':cfg.lock===0?'var(--fpwall) center/cover':(LOCKS[cfg.lock-1]||LOCKS[0]);
}
function wallPicker(t,done){
  const home=t==='home',sel=home?(cfg.wall<0?cfg.wallImg:'k'+cfg.wall):(cfg.lock<0?cfg.lockImg:'k'+cfg.lock);
  const tile=(key,bg,lab)=>'<button class="wpk'+(key===sel?' on':'')+'" data-k="'+esc(key)+'" style="background:'+bg+'">'+(lab?'<span>'+lab+'</span>':'')+'</button>';
  const ph=photosList();
  const o=bgSheet('<div class="wph"><h3>'+(home?'Fondo de inicio':'Fondo de bloqueo')+'</h3><button id="wpx" class="wpx">Listo</button></div>'+
    '<div class="wpprev" style="background:'+curBg(t)+'"></div>'+
    '<label class="wpboth"><input type="checkbox" id="wpb"> Poner también en '+(home?'la pantalla de bloqueo':'la pantalla de inicio')+'</label>'+
    '<div class="wps">Futurepad</div><div class="wpg">'+tile('k0','var(--fpwall) center/cover','Olas')+FPW.map(w=>tile(w.src,'url('+w.th+') center/cover')).join('')+'</div>'+
    '<div class="wps">Colores</div><div class="wpg sm">'+(home?WALLS.map((w,k)=>tile('k'+(k+1),'linear-gradient(135deg,'+w[1]+','+w[2]+')')):LOCKS.map((g,k)=>tile('k'+(k+1),g))).join('')+'</div>'+
    '<div class="wps">Tus fotos</div><div class="wpg">'+'<button class="wpk add" id="wpdev"><b>+</b><span>Subir foto</span></button>'+ph.map(p=>tile('ph'+p.id,'url('+p.src+') center/cover')).join('')+'</div>'+
    '<input type="file" id="wpf" accept="image/*" hidden>');
  o.classList.add('wpo');
  const both=()=>o.querySelector('#wpb').checked;
  const mark=k=>{o.querySelectorAll('.wpk').forEach(b=>b.classList.toggle('on',b.dataset.k===k));o.querySelector('.wpprev').style.background=curBg(t)};
  const setK=(tt,k)=>{if(tt==='home')cfg.wall=k;else cfg.lock=k};
  o.querySelectorAll('.wpk[data-k]').forEach(b=>b.onclick=async()=>{
    const k=b.dataset.k,tg=both()?['home','lock']:[t];
    if(k[0]==='k'){const n=+k.slice(1);tg.forEach(tt=>setK(tt,tt===t||n<=(tt==='home'?WALLS:LOCKS).length?n:0));apply();save()}
    else if(k.indexOf('ph')===0){const p=ph.find(x=>'ph'+x.id===k);if(p)await setBg(both()?'both':t,p.src)}
    else await setBg(both()?'both':t,k);
    mark(k);done&&done();
  });
  const f=o.querySelector('#wpf');o.querySelector('#wpdev').onclick=()=>f.click();
  f.onchange=e=>{const x=e.target.files[0];if(!x)return;const r=new FileReader();r.onload=async()=>{await setBg(both()?'both':t,r.result);o.remove();done&&done()};r.readAsDataURL(x)};
  o.querySelector('#wpx').onclick=()=>{o.remove();done&&done()};
}
