/* ===== mantenimiento: se enciende desde el monitor de admin; el admin principal puede seguir entrando ===== */
(function(){
  const P=location.pathname,OSK=/futurepad|\/fp/.test(P)?'futurepad':/gos|graphical/.test(P)?'gos':'openg';
  const ICO={openg:'/openg-icon-192.png',gos:'/gos-icon-192.png',futurepad:'/fp-icon-192.png'}[OSK];
  const NAME={openg:'OpenG',gos:'Graphical OS',futurepad:'Futurepad'}[OSK];
  const SBU='https://aaclovaunhpikwfnvcvv.supabase.co',KEY='sb_publishable_g4sz6-h1bvSV5fGiGIkhXw_Flfp_XHF';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const st=document.createElement('style');st.textContent=
   '#gamt{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;font-family:system-ui,sans-serif;color:#fff;'+
   'background:radial-gradient(120% 80% at 20% 0%,#2b3a8f,transparent 60%),radial-gradient(100% 70% at 100% 100%,#6a2f9e,transparent 60%),#0b0e22;animation:gamtI .4s}'+
   '@keyframes gamtI{from{opacity:0}}'+
   '#gamt .bx{width:min(420px,100%);text-align:center;padding:30px 26px 24px;border-radius:30px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);'+
   '-webkit-backdrop-filter:blur(30px) saturate(1.8);backdrop-filter:blur(30px) saturate(1.8);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.35)}'+
   '#gamt img{width:86px;height:86px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,.45)}'+
   '#gamt h1{font-size:24px;margin:18px 0 8px}#gamt p{margin:0 0 8px;opacity:.85;line-height:1.5;font-size:15px}'+
   '#gamt .un{display:inline-block;margin:6px 0 4px;padding:6px 14px;border-radius:14px;background:rgba(255,255,255,.12);font-size:14px;font-weight:600}'+
   '#gamt .bar{height:4px;border-radius:2px;background:rgba(255,255,255,.15);overflow:hidden;margin:18px 0 16px}#gamt .bar i{display:block;height:100%;width:35%;border-radius:2px;background:linear-gradient(90deg,#6fb1ff,#b38cff);animation:gamtB 1.6s ease-in-out infinite}'+
   '@keyframes gamtB{from{transform:translateX(-100%)}to{transform:translateX(290%)}}'+
   '#gamt button{border:0;padding:10px 26px;border-radius:20px;background:#2f7bff;color:#fff;font:600 15px system-ui,sans-serif}'+
   '#gamtb{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483600;display:flex;align-items:center;gap:10px;padding:8px 10px 8px 16px;border-radius:20px;'+
   'background:rgba(255,149,0,.92);color:#1a1200;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35)}'+
   '#gamtb button{border:0;background:rgba(0,0,0,.18);color:inherit;border-radius:12px;padding:4px 10px;font:600 12px system-ui,sans-serif}';
  let last='';
  function show(j){
    const key=JSON.stringify(j||{});if(key===last)return;last=key;
    const o=document.getElementById('gamt'),b=document.getElementById('gamtb');if(o)o.remove();if(b)b.remove();
    if(!j||!j.on)return;
    if(!st.isConnected)document.head.appendChild(st);
    if(j.admin){
      if(sessionStorage.getItem('gamt_hide')===String(j.since))return;
      const n=document.createElement('div');n.id='gamtb';n.innerHTML='<span>Mantenimiento activo: solo tú puedes entrar</span><button>Ocultar</button>';
      n.querySelector('button').onclick=()=>{try{sessionStorage.setItem('gamt_hide',String(j.since))}catch(e){}n.remove()};document.body.appendChild(n);return;
    }
    const d=document.createElement('div');d.id='gamt';
    d.innerHTML='<div class="bx"><img src="'+ICO+'" alt=""><h1>'+NAME+' está en mantenimiento</h1><p>'+esc(j.msg||'Estamos mejorando el sistema. Vuelve en un rato.')+'</p>'+
      (j.until?'<span class="un">Vuelve: '+esc(j.until)+'</span>':'')+'<div class="bar"><i></i></div><button>Reintentar</button></div>';
    d.querySelector('button').onclick=()=>{last='';chk(true)};
    document.body.appendChild(d);
  }
  async function chk(force){
    if(navigator.onLine===false)return;
    try{
      const r=await fetch(SBU+'/rest/v1/rpc/ga_maint_status',{method:'POST',cache:'no-store',headers:{apikey:KEY,'Content-Type':'application/json'},
        body:JSON.stringify({p_ga_token:localStorage.getItem('ga_svc_token')||null,p_os:OSK})});
      if(!r.ok)return;const j=await r.json();show(j);
    }catch(e){}
  }
  const go=()=>{chk();setInterval(()=>{if(document.visibilityState==='visible')chk()},60000)};
  if(document.body)go();else addEventListener('DOMContentLoaded',go);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')chk()});
  addEventListener('online',()=>chk());
})();
