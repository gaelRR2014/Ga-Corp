/*CHATCACHE-START: el Chat sin conexión enseña la copia guardada de tus chats y mensajes (no entran nuevos ni se puede enviar). Original en herramientas/comun/chat_cache.js */
window.gaChatCall=async function(fn,params,net){
  const READ=/^(chat_list_conversations|chat_get_messages|chat_list_friends|chat_get_profile|chat_get_photos|chat_get_image)$/;
  const WRITE=/^chat_(send|update|add|remove|delete|block|unblock)/;
  const off=navigator.onLine===false,IDX='chat_off_idx';
  const h=s=>{let a=5381;for(let i=0;i<s.length;i++)a=Math.imul(a,33)^s.charCodeAt(i);return (a>>>0).toString(36)};
  if(!READ.test(fn)){if(off&&WRITE.test(fn))return {data:null,error:{message:'Sin conexión: ahora no se puede enviar. Cuando vuelva internet, inténtalo otra vez.'}};return net()}
  const k='chat_off_'+h(fn+'|'+JSON.stringify(params||{}));
  const get=()=>{try{const v=localStorage.getItem(k);return v===null?undefined:JSON.parse(v)}catch(e){return undefined}};
  const put=d=>{try{const t=JSON.stringify(d===undefined?null:d);if(t.length>200000)return;localStorage.setItem(k,t);let l=JSON.parse(localStorage.getItem(IDX)||'[]').filter(x=>x!==k);l.push(k);while(l.length>80)localStorage.removeItem(l.shift());localStorage.setItem(IDX,JSON.stringify(l))}catch(e){}};
  if(!off){let r;try{r=await net()}catch(e){r={data:null,error:{message:String(e&&e.message||e)}}}
    if(r&&!r.error){put(r.data);return r}
    const c=get();return c!==undefined?{data:c,error:null}:r}
  const c=get();
  if(c!==undefined)return {data:c,error:null};
  return {data:/^chat_(list|get_messages|get_photos)/.test(fn)?[]:null,error:null};
};
/*CHATCACHE-END*/
