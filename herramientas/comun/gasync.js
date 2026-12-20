/*GASYNC-START*/
/* Sincronizar entre aparatos (la web, la APK, el móvil y la tablet).
   Solo se sube lo que cambias, y cada pocos segundos se mira si has cambiado algo en otro aparato.
   Si cambias lo mismo en los dos a la vez, gana el último que se sube.
   Original en herramientas/comun/gasync.js (va copiado dentro de graphicalos.html y openg.html). */
window.GaSync=function(o){
  const BK='ga_sync_base_'+o.kind,enc=v=>JSON.stringify(v===undefined?null:v);
  const h=v=>{const s=enc(v);let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a,33)^c;b=Math.imul(b,31)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)+s.length.toString(36)};
  let base=null;try{base=JSON.parse(localStorage.getItem(BK)||'null')}catch(e){}
  const keep=()=>{try{localStorage.setItem(BK,JSON.stringify(base))}catch(e){}};
  const pend=s=>{const p={};let n=0;for(const k in s){if(h(s[k])!==base.h[k]){p[k]=s[k];n++}}return n?p:null};
  const merge=(uid,p)=>o.call('ga_state_merge',{p_id:uid,p_kind:o.kind,p_patch:p});
  async function run(){
    const uid=o.id();if(!uid||navigator.onLine===false||(o.paused&&o.paused()))return false;
    if(!base||base.uid!==uid){
      /* primera vez en este aparato: manda lo que hay en la cuenta (salvo cambios sin conexión) */
      const r=await o.call('ga_state_get',{p_id:uid,p_kind:o.kind,p_since:0});
      const c=r&&r.state&&typeof r.state==='object'?r.state:{},s=o.get(),lw=!!(o.localWins&&o.localWins());
      base={uid,ts:r?r.ts:0,h:{}};const take={},push={};
      for(const k in s){if(k in c&&!lw)take[k]=c[k];else push[k]=s[k]}
      for(const k in c)if(!(k in s))take[k]=c[k];
      for(const k in take)base.h[k]=h(take[k]);
      keep();if(Object.keys(take).length)o.apply(take,true);
      if(Object.keys(push).length){const m=await merge(uid,push);for(const k in push)base.h[k]=h(push[k]);if(m&&m.prev===base.ts)base.ts=m.ts;keep()}
      return true;
    }
    const p=pend(o.get());
    if(p){
      const m=await merge(uid,p);
      for(const k in p)base.h[k]=h(p[k]);
      if(m&&m.prev===base.ts){base.ts=m.ts;keep();return true}  /* nadie más había cambiado nada */
      keep();
    }
    const r=await o.call('ga_state_get',{p_id:uid,p_kind:o.kind,p_since:base.ts||0});
    if(!r)return false;
    if(r.state&&typeof r.state==='object'){
      const now=o.get(),take={};
      for(const k in r.state){
        const hc=h(r.state[k]);if(hc===base.h[k])continue;
        if(k in now&&h(now[k])!==base.h[k])continue;  /* lo has cambiado aquí y aún no se ha subido: gana lo tuyo */
        take[k]=r.state[k];base.h[k]=hc;
      }
      base.ts=r.ts;keep();
      if(Object.keys(take).length)o.apply(take,false);
    }else{base.ts=r.ts;keep()}
    return true;
  }
  let busy=null,again=false;
  function sync(){
    if(busy){again=true;return busy}
    busy=run().catch(e=>{if(/NOT_FOUND/.test((e&&e.message)||'')&&o.gone)o.gone();return false})
      .finally(()=>{busy=null;if(again){again=false;setTimeout(sync,300)}});
    return busy;
  }
  const tick=()=>{if(document.visibilityState==='visible')sync()};
  setInterval(tick,o.every||10000);
  document.addEventListener('visibilitychange',tick);
  addEventListener('focus',tick);addEventListener('pageshow',tick);
  addEventListener('online',()=>setTimeout(sync,1000));
  addEventListener('ga-resume',()=>sync());
  return {sync,reset(){base=null;try{localStorage.removeItem(BK)}catch(e){}},pending(){return !!(base&&pend(o.get()))}};
};
/*GASYNC-END*/
