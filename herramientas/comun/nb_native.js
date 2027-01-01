/* Navegador con Chromium de verdad (abre cualquier web, también las que no dejan meterse en un marco).
   - OpenG para Windows: <webview> de Electron.  - APK: una WebView de Android encima del hueco de la pestaña.
   En la web normal no hay: gaNB.mode() es null y el Navegador sigue con su marco de siempre.
   Copiado en graphicalos.html y openg.html (marcas GANB) con herramientas/comun/swa_build.py. */
(function(){
if(window.gaNB)return;
const A=()=>window.GaAndroid,W=()=>window.GaWindows;
const mode=()=>{try{if(W()&&W().webview)return 'win';if(A()&&A().nbCreate)return 'apk'}catch(e){}return null};
let seq=0;const H={};
window.gaNBEvent=function(id,type,a,b){const h=H[id];if(!h)return;try{
  if(type==='url'){if(a&&a!=='about:blank'){h.url=a;h.cb.onUrl&&h.cb.onUrl(a)}}
  else if(type==='title'){h.cb.onTitle&&h.cb.onTitle(a)}
  else if(type==='loading'){h.cb.onLoading&&h.cb.onLoading(!!a)}
  else if(type==='nav'){h.back=!!a;h.fwd=!!b;h.cb.onNav&&h.cb.onNav(h.back,h.fwd)}
  else if(type==='gone'){h.dead=1;h.cb.onGone&&h.cb.onGone()}
}catch(e){}};
function apk(box,o,cb){
  const id=++seq,ph=document.createElement('div');
  ph.style.cssText='position:absolute;inset:0;background:#fff';box.appendChild(ph);
  const h={id,cb,url:'',back:false,fwd:false,last:'',off:0};H[id]=h;
  A().nbCreate(id,!!o.incog);
  /* ¿se ve el hueco? Si algo lo tapa (un menú, otra ventana) o no está, la WebView se esconde */
  const inside=(x,y)=>{const e=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,x)),Math.min(innerHeight-1,Math.max(0,y)));return !!e&&(e===ph||ph.contains(e))};
  /* el hueco, recortado por lo que lo contiene (ventanas, marcos con bordes) y por la pantalla */
  function clip(el){const r=el.getBoundingClientRect();let L=r.left,T=r.top,R=r.right,B=r.bottom;
    for(let p=el.parentElement;p&&p!==document.documentElement;p=p.parentElement){const cs=getComputedStyle(p);
      if(cs.overflow!=='visible'||cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=p.getBoundingClientRect();L=Math.max(L,q.left);T=Math.max(T,q.top);R=Math.min(R,q.right);B=Math.min(B,q.bottom)}}
    L=Math.max(L,0);T=Math.max(T,0);R=Math.min(R,innerWidth);B=Math.min(B,innerHeight);
    return{left:L,top:T,right:R,bottom:B,width:Math.max(0,R-L),height:Math.max(0,B-T)}}
  function sync(){if(!H[id])return;let vis=false,r=null;
    if(ph.isConnected){h.off=0;if(!document.hidden&&!h.hold){r=clip(ph);
      if(r.width>30&&r.height>30){const x1=r.left+24,x2=r.right-24,y1=r.top+24,y2=r.bottom-24,cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;
        vis=inside(cx,cy)&&inside(x1,y1)&&inside(x2,y1)&&inside(x1,y2)&&inside(x2,y2)}}}
    else if(++h.off>20){h.destroy();return}
    const k=vis?[r.left,r.top,r.width,r.height].map(Math.round).join(','):'x';
    if(k!==h.last){h.last=k;try{if(vis)A().nbRect(id,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height));else A().nbShow(id,false)}catch(e){}}}
  h.t=setInterval(sync,120);setTimeout(sync,0);
  h.load=u=>{h.url=u;try{A().nbLoad(id,u)}catch(e){}};
  h.goBack=()=>A().nbNav(id,'back');h.goFwd=()=>A().nbNav(id,'fwd');h.reload=()=>A().nbNav(id,'reload');
  h.hide=on=>{h.hold=!!on;sync()};
  h.destroy=()=>{if(!H[id])return;clearInterval(h.t);delete H[id];try{A().nbDestroy(id)}catch(e){}ph.remove()};
  return h;
}
function win(box,o,cb){
  const id=++seq,wv=document.createElement('webview');
  wv.setAttribute('partition',o.incog?'incog'+id:'persist:nav');wv.setAttribute('allowpopups','');
  wv.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff';
  const h={id,cb,url:'',back:false,fwd:false,ready:false,pend:null};H[id]=h;
  const nav=()=>{try{h.back=wv.canGoBack();h.fwd=wv.canGoForward()}catch(e){}cb.onNav&&cb.onNav(h.back,h.fwd)};
  wv.addEventListener('dom-ready',()=>{if(!h.ready){h.ready=true;if(h.pend){const u=h.pend;h.pend=null;wv.loadURL(u)}}});
  const onU=e=>{if(e.url&&e.url!=='about:blank'){h.url=e.url;cb.onUrl&&cb.onUrl(e.url)}nav()};
  wv.addEventListener('did-navigate',onU);wv.addEventListener('did-navigate-in-page',e=>{if(e.isMainFrame!==false)onU(e)});
  wv.addEventListener('page-title-updated',e=>cb.onTitle&&cb.onTitle(e.title));
  wv.addEventListener('did-start-loading',()=>cb.onLoading&&cb.onLoading(true));
  wv.addEventListener('did-stop-loading',()=>{cb.onLoading&&cb.onLoading(false);nav()});
  wv.addEventListener('render-process-gone',()=>{h.dead=1;cb.onGone&&cb.onGone()});
  wv.src='about:blank';box.appendChild(wv);
  h.load=u=>{h.url=u;if(h.ready)wv.loadURL(u).catch(()=>{});else h.pend=u};
  h.goBack=()=>{try{wv.goBack()}catch(e){}};h.goFwd=()=>{try{wv.goForward()}catch(e){}};h.reload=()=>{try{wv.reload()}catch(e){}};
  h.hide=()=>{};
  h.destroy=()=>{delete H[id];wv.remove()};
  return h;
}
window.gaNB={mode,create(box,o,cb){const m=mode();if(!m)return null;return m==='win'?win(box,o||{},cb||{}):apk(box,o||{},cb||{})}};
})();
