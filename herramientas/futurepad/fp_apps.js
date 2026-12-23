/* ===== Futurepad: iconos nuevos y apps que vienen de OpenG ===== */
IMG.logo=FPLOGO;
APPS.push({id:'writeg',n:'WriteG',w:1,dl:1},{id:'pdfvisual',n:'PDF Visual',w:1,dl:1},{id:'remotedesktop',n:'Escritorio remoto',dl:1});
APPS.forEach(a=>{if(FPI[a.id])a.img=FPI[a.id]});
APPS.forEach(a=>{if(a.id==='photos'){a.n='Galería';a.img='galeria-logo.png'}});
/* recuerda las últimas apps abiertas (para la biblioteca) */
function fpRecent(id){cfg.recent=[id].concat((cfg.recent||[]).filter(x=>x!==id)).slice(0,8)}
/* Escritorio remoto (igual que en OpenG) */
B.remotedesktop=function(b){
  const K='gbank_remote_account_id',PRICE=2;
  const acc=()=>{try{return localStorage.getItem(K)}catch(e){return null}};
  b.innerHTML='<div class="sec glass" style="padding:18px">Comprobando acceso…</div>';
  const pay=()=>{
    b.innerHTML='<div class="sec glass" style="padding:20px;line-height:1.5"><b style="font-size:18px">Escritorio remoto</b><p style="color:var(--sub);margin:8px 0 14px">Ve en directo una pantalla compartida por código. Es de pago: <b>'+PRICE.toFixed(2)+' €</b> de G Bank, una sola vez para tu cuenta.</p><input class="fi" id="rdc" placeholder="Número de tarjeta G Bank" maxlength="9" inputmode="numeric"><input class="fi" id="rdp" type="password" placeholder="Contraseña"><div id="rde" style="color:#ff6b81;font-size:13px;min-height:18px;margin-bottom:6px"></div><button class="btn" id="rdb">Pagar '+PRICE.toFixed(2)+' € y activar</button></div>';
    const e=b.querySelector('#rde'),bt=b.querySelector('#rdb');
    bt.onclick=async()=>{const c=b.querySelector('#rdc').value.trim(),p=b.querySelector('#rdp').value;e.textContent='';if(!c||!p){e.textContent='Escribe tu tarjeta y contraseña de G Bank';return}
      bt.disabled=true;bt.textContent='Comprobando…';
      try{const id=await rpc('gbank_login',{p_card_number:c,p_password:p});try{localStorage.setItem(K,id)}catch(x){}await rpc('remote_pay_access',{p_account_id:id});gate()}
      catch(x){bt.disabled=false;bt.textContent='Pagar '+PRICE.toFixed(2)+' € y activar';const m=x.message||'';e.textContent=/BAD_PASSWORD/.test(m)?'Contraseña incorrecta':/NOT_FOUND/.test(m)?'No existe esa tarjeta en G Bank':/INSUFFICIENT_FUNDS/.test(m)?'No tienes saldo suficiente en G Bank':m}};
  };
  const view=()=>{
    b.innerHTML='<div class="sec glass" style="padding:16px"><p style="color:var(--sub);margin:0 0 10px">Escribe el código que te da el otro sistema al pulsar «Compartir pantalla».</p><div style="display:flex;gap:8px"><input class="fi" id="rcode" placeholder="CÓDIGO" maxlength="8" style="margin:0;text-transform:uppercase;letter-spacing:3px"><button class="gbtn" id="rgo">Conectar</button><button class="gbtn" id="rout" style="display:none">Salir</button></div><div id="rst" style="font-size:13px;color:var(--sub);margin-top:8px">Sin conexión.</div></div><div class="sec glass" style="padding:0;overflow:hidden;min-height:50vh;display:grid;place-items:center;background:#000"><img id="rimg" alt="" style="width:100%;display:none"><span id="rph" style="color:#aaa;padding:30px;text-align:center">Aún no hay nada que mostrar.</span></div>';
    let poll=null,code=null;const st=(t,er)=>{const s=b.querySelector('#rst');s.textContent=t;s.style.color=er?'#ff6b81':''};
    const stop=()=>{clearInterval(poll);poll=null};
    const tick=async()=>{if(!b.isConnected){stop();return}if(!code)return;
      try{const d=await rpc('remote_get_frame',{p_code:code}),f=Array.isArray(d)?d[0]:d;
        if(!f||!f.active){st('Han dejado de compartir la pantalla.',true);return}
        if(f.image){const im=b.querySelector('#rimg');im.src=f.image;im.style.display='block';b.querySelector('#rph').style.display='none';st('Conectado · hace '+Math.max(0,Math.round((Date.now()-new Date(f.updated_at))/1000))+' s')}else st('Conectado, esperando la primera imagen…')}
      catch(x){st('No se encuentra esa sesión o ya ha terminado.',true)}};
    b.querySelector('#rgo').onclick=async()=>{const c=b.querySelector('#rcode').value.trim().toUpperCase();if(!c){st('Escribe un código.',true);return}st('Conectando…');
      try{const d=await rpc('remote_get_frame',{p_code:c}),f=Array.isArray(d)?d[0]:d;if(!f||!f.active){st('Código no válido o la sesión no está activa.',true);return}
        code=c;b.querySelector('#rcode').disabled=true;b.querySelector('#rgo').style.display='none';b.querySelector('#rout').style.display='';stop();tick();poll=setInterval(tick,1500)}catch(x){st('Código no válido o la sesión no está activa.',true)}};
    b.querySelector('#rout').onclick=()=>{stop();code=null;view()};
  };
  const gate=async()=>{const id=acc();let ok=false;if(id){try{ok=!!await rpc('remote_check_access',{p_account_id:id})}catch(e){}}if(!b.isConnected)return;ok?view():pay()};
  gate();
};
STORE.push(
 {id:'writeg',t:'app',g:'Productividad',d:'Procesador de textos: escribe, da formato y guarda tus documentos.'},
 {id:'pdfvisual',t:'app',g:'Productividad',d:'Abre y lee documentos PDF.'},
 {id:'remotedesktop',t:'app',g:'Sistema',d:'Ve en directo la pantalla que otro sistema comparte contigo por código.'}
);
