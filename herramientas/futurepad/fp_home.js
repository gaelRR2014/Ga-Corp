/* ===================== FUTUREPAD: pantalla de inicio =====================
   6 columnas x 5 filas en todas las pantallas (mismos iconos y mismo orden),
   páginas, widgets que funcionan, dock y biblioteca de apps (deslizando a la izquierda) */
const COLS=6,ROWS=5,N=COLS*ROWS;
let editing=false,nox=false,pi=0,pages=[],press=null,drag=null,edgeT=0,pt={x:0,y:0},saveT=0;
const PG=$('#pages'),DK=$('#dock'),ST=$('#strip');
const DEF_INST=['gbank','chat','georush','gabot','zaplink','llamadas','gamail','gaelix','aimusic','gtransfer','camara','paleocraft','futurerush','zonacero','codeup','worktm','qrgen','writeg','pdfvisual','remotedesktop','noticias'];
const inst=()=>Array.isArray(cfg.inst)?cfg.inst:DEF_INST;
const vis=()=>APPS.filter(a=>(!a.dl||inst().includes(a.id))&&(!a.adm||(cfg.isAdm&&cfg.uid))&&(!a.droid||(window.__gaDroid&&(a.droid===2?!!cfg.droidMode:!cfg.droidMode)))).map(a=>a.id);
if(!cfg.dockV){cfg.dockV=1;cfg.dock=['chat','gamail','llamadas','gaelix','georush']}
/* carpetas: cfg.folders = {f_xxx:{n:'Nombre',apps:[...]}}; su id ocupa una casilla como una app */
/* carpetas guardadas o sincronizadas pueden venir rotas (null, sin apps...): se limpian para que no se quede la pantalla en negro */
const FOLD=()=>{let F=cfg.folders;if(!F||typeof F!=='object'||Array.isArray(F))F=cfg.folders={};for(const k of Object.keys(F)){const f=F[k];if(!f||typeof f!=='object'||!Array.isArray(f.apps)||!f.apps.length){delete F[k];continue}f.apps=f.apps.filter(a=>typeof a==='string');if(typeof f.n!=='string')f.n='Carpeta'}return F};
const isF=id=>typeof id==='string'&&id.indexOf('f_')===0;
/* las apps de Android solo existen en el dispositivo donde es la pantalla de inicio: en otro sitio se guardan pero no se ven */
const keepAnd=i=>typeof i==='string'&&i.indexOf('and:')===0&&!window.__gaDroid;
function folderApps(id){const f=FOLD()[id];return f&&Array.isArray(f.apps)?f.apps.filter(a=>vis().includes(a)):[]}
function inFolders(){const s=new Set();Object.keys(FOLD()).forEach(k=>folderApps(k).forEach(a=>s.add(a)));return s}
const okId=i=>isF(i)?folderApps(i).length>0:vis().includes(i);
const dockIds=()=>{const IF=inFolders();return (Array.isArray(cfg.dock)?cfg.dock:[]).filter(i=>okId(i)&&(isF(i)||!IF.has(i))).slice(0,6)};
/* carpetas con 1 app se deshacen; vacías desaparecen */
function cleanFolders(){
  const F=FOLD(),swap=(id,to)=>{pages.forEach(p=>{const k=p.indexOf(id);if(k>=0)p[k]=to});if(Array.isArray(cfg.dock))cfg.dock=cfg.dock.map(x=>x===id?to:x).filter(Boolean)};
  Object.keys(F).forEach(k=>{F[k].apps=(F[k].apps||[]).filter((a,i,l)=>(vis().includes(a)||keepAnd(a))&&l.indexOf(a)===i);const n=F[k].apps.length;if(n===0){delete F[k];swap(k,null)}else if(n===1&&!keepAnd(F[k].apps[0])){const a=F[k].apps[0];delete F[k];swap(k,a)}});
}
const hidden=()=>Array.isArray(cfg.hidden)?cfg.hidden:[];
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
/* ----- widgets ----- */
const WT={
 clock:{n:'Reloj',d:'Reloj de agujas',s:{s:[1,2],m:[2,2]}},
 weather:{n:'Clima',d:'El tiempo de tu ciudad',s:{s:[1,2],m:[2,2],l:[3,2]}},
 music:{n:'Música',d:'Reproductor de tus canciones',s:{m:[2,2],l:[3,2]}},
 controls:{n:'Controles',d:'Wi‑Fi, Bluetooth, silencio y giro',s:{s:[1,2],m:[2,1]}},
 calendar:{n:'Calendario',d:'Fecha y mes',s:{s:[1,2],m:[2,2]}},
 notes:{n:'Notas',d:'Tu última nota',s:{m:[2,2],l:[3,2]}},
 battery:{n:'Batería',d:'Carga del dispositivo',s:{s:[1,2]}}
};
const SZN={s:'Pequeño',m:'Mediano',l:'Grande'};
const wsz=w=>{const t=WT[w.k];return (t&&t.s[w.s])||[2,2]};
if(!cfg.fpWg){cfg.fpWg=1;cfg.wgs=[{id:'w1',k:'clock',s:'s',pg:0,c:0,r:0},{id:'w2',k:'weather',s:'m',pg:0,c:1,r:0},{id:'w3',k:'music',s:'m',pg:0,c:3,r:0},{id:'w4',k:'controls',s:'s',pg:0,c:5,r:0}]}
const wgs=()=>Array.isArray(cfg.wgs)?cfg.wgs:(cfg.wgs=[]);
function loadPages(){
  const V=vis(),D=dockIds(),H=hidden(),IF=inFolders();
  let p=Array.isArray(cfg.pages)&&cfg.pages.length?cfg.pages.map(x=>(Array.isArray(x)?x:[]).map(i=>i&&((okId(i)&&!D.includes(i)&&!H.includes(i)&&(isF(i)||!IF.has(i)))||keepAnd(i)||(isF(i)&&FOLD()[i]))?i:null)):null;
  if(!p){const first=['photos','camarafoto','browser','store','noticias','set','files','clock','notes','calc','cal','weather'];p=[new Array(12).fill(null).concat(first.filter(i=>V.includes(i)&&!D.includes(i)))]}
  const seen=new Set();p=p.map(pg=>pg.map(i=>{if(!i||seen.has(i))return null;seen.add(i);return i}));
  Object.keys(FOLD()).forEach(f=>{if(!seen.has(f)&&!D.includes(f)){p[p.length-1].push(f);seen.add(f)}});
  V.forEach(i=>{if(!seen.has(i)&&!D.includes(i)&&!H.includes(i)&&!IF.has(i)){p[p.length-1].push(i);seen.add(i)}});
  return p;
}
function blocked(pg,skip){const b=new Set();wgs().forEach(w=>{if(w.pg!==pg||w===skip)return;const [cw,rh]=wsz(w);for(let r=w.r;r<w.r+rh;r++)for(let c=w.c;c<w.c+cw;c++)b.add(r*COLS+c)});return b}
function fixWidgets(){
  const occ={};
  wgs().forEach(w=>{
    if(!WT[w.k]){w.dead=1;return}
    if(!WT[w.k].s[w.s])w.s=Object.keys(WT[w.k].s)[0];
    const [cw,rh]=wsz(w);w.pg=Math.max(0,w.pg|0);w.c=Math.max(0,Math.min(COLS-cw,w.c|0));w.r=Math.max(0,Math.min(ROWS-rh,w.r|0));
    const fits=(pg,c,r)=>{const o=occ[pg];if(!o)return true;for(let y=r;y<r+rh;y++)for(let x=c;x<c+cw;x++)if(o.has(y*COLS+x))return false;return true};
    let pg=w.pg,c=w.c,r=w.r;
    if(!fits(pg,c,r)){let ok=false;for(let p2=pg;!ok&&p2<pg+30;p2++)for(let rr=0;rr<=ROWS-rh&&!ok;rr++)for(let cc=0;cc<=COLS-cw&&!ok;cc++)if(fits(p2,cc,rr)){pg=p2;c=cc;r=rr;ok=true}}
    w.pg=pg;w.c=c;w.r=r;const s=occ[pg]||(occ[pg]=new Set());for(let y=r;y<r+rh;y++)for(let x=c;x<c+cw;x++)s.add(y*COLS+x);
  });
  cfg.wgs=wgs().filter(w=>!w.dead);
}
function norm(){
  fixWidgets();
  const maxW=wgs().reduce((m,w)=>Math.max(m,w.pg),-1);
  while(pages.length<=maxW)pages.push([]);
  const np=[],pend=[];
  pages.forEach((p,i)=>{const a=new Array(N).fill(null),b=blocked(i);(p||[]).forEach((id,k)=>{if(!id)return;if(k<N&&!b.has(k)&&!a[k])a[k]=id;else pend.push([i,id])});np.push(a)});
  const free=i=>{const b=blocked(i);return np[i].findIndex((x,k)=>!x&&!b.has(k))};
  pend.forEach(([i,id])=>{let j=i;for(;;){if(!np[j])np[j]=new Array(N).fill(null);const k=free(j);if(k>=0){np[j][k]=id;break}j++}});
  pages=np;
  const has=i=>pages[i].some(Boolean)||wgs().some(w=>w.pg===i);
  if(!editing){const keep=[],map={};pages.forEach((p,i)=>{if(has(i)){map[i]=keep.length;keep.push(p)}});wgs().forEach(w=>{if(map[w.pg]!=null)w.pg=map[w.pg]});pages=keep}
  if(!pages.length)pages=[new Array(N).fill(null)];
  if(editing&&has(pages.length-1))pages.push(new Array(N).fill(null));
  pi=Math.min(pi,pages.length);
}
const RM='<b class="rm" title="Quitar de inicio">'+FI.minus+'</b>';
function mkHome(id){if(isF(id))return mkFolder(id);const a=APPS.find(x=>x.id===id);if(!a)return null;const d=mk(a);d.insertAdjacentHTML('beforeend',RM);return d}
function mkFolder(id){const f=FOLD()[id];if(!f||!folderApps(id).length)return null;const d=document.createElement('div');d.className='app folder';d.dataset.id=id;
  d.innerHTML='<div class="ic fold">'+folderApps(id).slice(0,9).map(a=>'<img src="'+appImg(a)+'" alt="">').join('')+'</div><span>'+esc(f.n)+'</span>'+RM;
  d.onclick=()=>{if(editing||nox)return;openFolder(id)};d.oncontextmenu=e=>e.preventDefault();return d}
function renderDock(){
  DK.innerHTML='';dockIds().forEach(id=>{const d=mkHome(id);if(d)DK.appendChild(d)});
  const sep=document.createElement('i');sep.className='sep';DK.appendChild(sep);
  const lb=document.createElement('div');lb.className='app libb';lb.dataset.lib=1;lb.innerHTML='<div class="ic lib-ic">'+FI.lib+'</div><span>Biblioteca</span>';
  lb.onclick=()=>{if(editing||nox)return;gotoPage(pages.length)};DK.appendChild(lb);
}
const WB='<b class="wb x" title="Quitar widget">'+FI.minus+'</b><b class="wb e" title="Cambiar tamaño">'+FI.size+'</b>';
function mkW(w){
  const [cw,rh]=wsz(w),d=document.createElement('div');
  d.className='wg glass';d.dataset.wid=w.id;d.style.gridColumn=(w.c+1)+' / span '+cw;d.style.gridRow=(w.r+1)+' / span '+rh;
  d.innerHTML='<div class="wgi"></div>'+WB;return d;
}
function render(auto){
  cleanFolders();norm();const fr=document.createDocumentFragment();
  pages.forEach((p,i)=>{const g=document.createElement('div');g.className='pg';
    wgs().filter(w=>w.pg===i).forEach(w=>g.appendChild(mkW(w)));
    p.forEach((id,k)=>{if(!id)return;const d=mkHome(id);if(!d)return;d.style.gridRow=String(Math.floor(k/COLS)+1);d.style.gridColumn=String(k%COLS+1);g.appendChild(d)});
    fr.appendChild(g)});
  const lib=document.createElement('div');lib.className='pg lib';lib.id='lib';fr.appendChild(lib);
  ST.innerHTML='';ST.appendChild(fr);renderDock();fillLib(true);
  $('#dots').innerHTML=pages.map(()=>'<i></i>').join('')+'<i class="ld"></i>';gotoPage(pi,false);
  layout();paintWidgets();
  cfg.pages=pages.map(p=>{const c=p.slice();while(c.length&&!c[c.length-1])c.pop();return c});
  const fo=$('#fold');if(fo&&fo.dataset.id&&!FOLD()[fo.dataset.id])closeFolder(true);
  clearTimeout(saveT);saveT=setTimeout(save,300);
}
function layout(){
  const r=PG.getBoundingClientRect();if(!r.width)return;
  /* huecos cuadrados: el lado es el mismo en ancho y alto, y la cuadrícula queda centrada */
  const side=Math.floor(Math.min(r.width/COLS,(r.height-8)/ROWS)),px=Math.max(0,(r.width-side*COLS)/2),py=Math.max(4,(r.height-side*ROWS)/2);
  const s=document.documentElement.style;s.setProperty('--pgpx',px+'px');s.setProperty('--pgpy',py+'px');s.setProperty('--cell',side+'px');
  const cw=side,ch=side,ic=Math.round(Math.max(38,Math.min(cw*.56,124)));s.setProperty('--ics',ic+'px');s.setProperty('--lbl',Math.round(Math.max(11,Math.min(16,ic*.17)))+'px');
}
let rsT=0;
function refit(){layout()}
addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(refit,120)});
try{new ResizeObserver(()=>{clearTimeout(rsT);rsT=setTimeout(refit,80)}).observe(PG)}catch(e){}
function gotoPage(n,anim){
  n=Math.max(0,Math.min(pages.length,n));pi=n;ST.style.transition=anim===false?'none':'';ST.style.transform='translate3d(-'+pi*100+'%,0,0)';
  [...$('#dots').children].forEach((d,i)=>d.classList.toggle('on',i===pi));
  $('#home').classList.toggle('atlib',pi===pages.length);
  if(pi===pages.length&&window.__fpReady)fillLib();
}
function setEdit(v){if(editing===v)return;editing=v;$('#os').classList.toggle('ed',v);if(!v){const g=$('#wgal');if(g)g.remove()}render(true)}
$('#done').onclick=()=>setEdit(false);
$('#addw').onclick=()=>openWGal();
function clearSlot(id){pages.forEach(p=>{const k=p.indexOf(id);if(k>=0)p[k]=null})}
function hideApp(id){
  if(isF(id)){const l=folderApps(id),f=FOLD()[id];const pg=pages.find(p=>p.includes(id))||pages[0];const k=pg.indexOf(id);delete FOLD()[id];if(k>=0)pg[k]=l[0]||null;l.slice(1).forEach(a=>pg.push(a));cfg.dock=(cfg.dock||[]).filter(x=>x!==id);render();notify('Inicio','Carpeta '+(f?f.n:'')+' deshecha: sus apps vuelven a la pantalla de inicio');return}
  clearSlot(id);cfg.dock=dockIds().filter(i=>i!==id);cfg.hidden=hidden().filter(i=>i!==id).concat(id);
  render();notify('Inicio',(APPS.find(a=>a.id===id)||{}).n+' quitada de inicio. La tienes en la biblioteca de apps.');
}
function showOnHome(id,quiet){
  cfg.hidden=hidden().filter(i=>i!==id);
  if(!pages.flat().includes(id)&&!dockIds().includes(id)){(pages[Math.min(pi,pages.length-1)]||pages[0]).push(id)}
  render();if(!quiet)notify('Inicio',(APPS.find(a=>a.id===id)||{}).n+' añadida a la pantalla de inicio');
}
/* añadir widget */
function openWGal(){
  document.querySelectorAll('#wgal').forEach(x=>x.remove());
  const o=document.createElement('div');o.id='wgal';
  o.innerHTML='<div class="c glass"><h3>Añadir widget<button id="wgx">Listo</button></h3><div class="wgl">'+Object.entries(WT).map(([k,t])=>'<div class="it glass"><b>'+t.n+'</b><small style="opacity:.75">'+t.d+'</small><div class="sz">'+Object.keys(t.s).map(s=>'<button data-k="'+k+'" data-s="'+s+'">'+SZN[s]+'</button>').join('')+'</div></div>').join('')+'</div></div>';
  $('#os').appendChild(o);
  const close=()=>{o.classList.remove('on');setTimeout(()=>o.remove(),300)};
  o.onclick=e=>{if(e.target===o)close()};o.querySelector('#wgx').onclick=close;
  o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{addWidget(b.dataset.k,b.dataset.s);close()});
  requestAnimationFrame(()=>o.classList.add('on'));
}
function addWidget(k,s){
  const w={id:'w'+Date.now().toString(36),k,s,pg:Math.min(pi,Math.max(0,pages.length-1)),c:0,r:0};
  const [cw,rh]=wsz(w);let ok=false;
  for(let p=w.pg;!ok&&p<w.pg+30;p++){const b=blocked(p);for(let r=0;r<=ROWS-rh&&!ok;r++)for(let c=0;c<=COLS-cw&&!ok;c++){let f=true;for(let y=r;y<r+rh&&f;y++)for(let x=c;x<c+cw&&f;x++)if(b.has(y*COLS+x))f=false;if(f){w.pg=p;w.c=c;w.r=r;ok=true}}}
  cfg.wgs=wgs().concat(w);render();gotoPage(w.pg);notify('Widgets',WT[k].n+' añadido');
}
/* ----- arrastrar apps y widgets ----- */
/* zona de la cuadrícula (sin los márgenes que la centran) */
function gridRect(pe){const b=pe.getBoundingClientRect(),cs=getComputedStyle(pe),l=parseFloat(cs.paddingLeft)||0,rr=parseFloat(cs.paddingRight)||0,t=parseFloat(cs.paddingTop)||0,bt=parseFloat(cs.paddingBottom)||0;return {left:b.left+l,top:b.top+t,right:b.right-rr,bottom:b.bottom-bt,width:b.width-l-rr,height:b.height-t-bt}}
function cellAt(x,y){const pe=ST.children[pi];if(!pe||pi>=pages.length)return null;const b=pe.getBoundingClientRect();if(x<b.left||x>b.right||y<b.top||y>b.bottom)return null;const r=gridRect(pe);/* en los márgenes de los lados o arriba/abajo se usa el hueco más cercano */const c=Math.max(0,Math.min(COLS-1,Math.floor((x-r.left)/(r.width/COLS)))),rw=Math.max(0,Math.min(ROWS-1,Math.floor((y-r.top)/(r.height/ROWS))));return {c,r:rw,rect:r}}
function startDrag(el){
  const r=$('#os').getBoundingClientRect(),g=el.querySelector('.ic').cloneNode(true);
  g.id='ghost';$('#os').appendChild(g);el.classList.add('dragging');
  const sph=document.createElement('div');sph.id='sph';$('#os').appendChild(sph);
  const id=el.dataset.id,base=pages.map(p=>{const c=p.slice();while(c.length<N)c.push(null);const k=c.indexOf(id);if(k>=0)c[k]=null;return c});
  drag={id,from:el.closest('#dock')?'dock':'page',g,r,tgt:null,dock:false,slot:-1,sph,sx:pt.x,sy:pt.y,moved:false,pid:press?press.pid:null,base,bdock:dockIds().filter(i=>i!==id),extra:[],pk:-1,prev:null,ppg:-1};moveDrag();
}
function startWDrag(el){
  if(!el)return;const w=wgs().find(x=>x.id===el.dataset.wid);if(!w)return;
  const r=$('#os').getBoundingClientRect(),b=el.getBoundingClientRect(),g=el.cloneNode(true);
  g.id='wghost';g.style.cssText='position:absolute;z-index:50;pointer-events:none;margin:0;width:'+b.width+'px;height:'+b.height+'px';$('#os').appendChild(g);el.classList.add('dragging');
  const ph=document.createElement('div');ph.id='wph';$('#os').appendChild(ph);
  drag={kind:'w',w,g,r,ph,ox:pt.x-b.left,oy:pt.y-b.top,bw:b.width,bh:b.height,c:w.c,rw:w.r,ok:true};moveDrag();
}
function moveDrag(){
  if(!drag.moved&&drag.sx!=null&&Math.hypot(pt.x-drag.sx,pt.y-drag.sy)>12){drag.moved=true;$('#os').classList.add('dmv')}
  const {g,r}=drag,ez=Math.max(48,r.width*.045),edgeOK=x=>x-r.left<ez?-1:(r.right-x<ez?1:0);
  if(drag.kind==='w'){
    g.style.transform='translate3d('+(pt.x-r.left-drag.ox)+'px,'+(pt.y-r.top-drag.oy)+'px,0) scale(1.03)';
    const pe=ST.children[Math.min(pi,pages.length-1)],pr=gridRect(pe),cwp=pr.width/COLS,rhp=pr.height/ROWS,[cw,rh]=wsz(drag.w);
    const c=Math.max(0,Math.min(COLS-cw,Math.round((pt.x-drag.ox-pr.left)/cwp))),rw=Math.max(0,Math.min(ROWS-rh,Math.round((pt.y-drag.oy-pr.top)/rhp)));
    let ok=pi<pages.length;if(ok){wgs().forEach(o=>{if(o===drag.w||o.pg!==pi)return;const [ow,oh]=wsz(o);if(c<o.c+ow&&o.c<c+cw&&rw<o.r+oh&&o.r<rw+rh)ok=false})}
    drag.c=c;drag.rw=rw;drag.ok=ok;
    drag.ph.style.cssText='display:block;left:'+(pr.left-r.left+c*cwp)+'px;top:'+(pr.top-r.top+rw*rhp)+'px;width:'+(cw*cwp)+'px;height:'+(rh*rhp)+'px;border-color:'+(ok?'rgba(255,255,255,.85)':'#ff6b81');
  }else{
    g.style.transform='translate3d('+(pt.x-r.left-g.offsetWidth/2)+'px,'+(pt.y-r.top-g.offsetHeight/2)+'px,0) scale(1.08)';
    const db=DK.getBoundingClientRect();drag.dock=pt.y>db.top-14&&pt.y<db.bottom+10&&pt.x>db.left-20&&pt.x<db.right+20;
    DK.classList.toggle('over',drag.dock);
    document.querySelectorAll('.app.tgt').forEach(x=>x.classList.remove('tgt'));
    if(drag.dock){let best=null,bd=1e9;DK.querySelectorAll('.app:not(.dragging):not(.libb)').forEach(x=>{const b=x.getBoundingClientRect(),d=Math.hypot(pt.x-(b.left+b.width/2),pt.y-(b.top+b.height/2));if(d<bd){bd=d;best=x}});drag.tgt=bd<140?best:null;if(drag.tgt)drag.tgt.classList.add('tgt');drag.slot=-1;drag.sph.style.display='none'}
    else{
      const ce=cellAt(pt.x,pt.y);drag.slot=-1;drag.tgt=null;
      if(ce){const k=ce.r*COLS+ce.c;if(!blocked(pi).has(k)){drag.slot=k;
        const cwp=ce.rect.width/COLS,rhp=ce.rect.height/ROWS,cx=ce.rect.left+(ce.c+.5)*cwp,cy=ce.rect.top+(ce.r+.42)*rhp,near=Math.hypot(pt.x-cx,pt.y-cy)<Math.min(cwp,rhp)*.36;
        const shown=(drag.prev&&drag.ppg===pi?drag.prev:drag.base)[pi]||[],o=shown[k];
        if(o&&o!==drag.id&&near&&!drag.extra.some(x=>isF(x))){const t=ST.children[pi].querySelector('.app[data-id="'+o+'"]');if(t){t.classList.add('tgt');drag.tgt=t}}
        if(drag.tgt){clearTimeout(drag.sT);drag.pk=-2}else if(k!==drag.pk){drag.pk=k;clearTimeout(drag.sT);drag.sT=setTimeout(()=>{if(drag&&drag.pk===k&&drag.slot===k&&!drag.tgt&&!drag.merge)showPrev(k)},o&&o!==drag.id?380:140)}
        drag.sph.style.cssText='display:block;left:'+(ce.rect.left-r.left+ce.c*cwp)+'px;top:'+(ce.rect.top-r.top+ce.r*rhp)+'px;width:'+cwp+'px;height:'+rhp+'px'}}
      if(drag.slot<0){drag.sph.style.display='none';if(drag.pk!==-1){drag.pk=-1;clearTimeout(drag.sT);drag.sT=setTimeout(()=>{if(drag&&drag.slot<0)showPrev(-1)},250)}}
      /* encima de otra app un momento: se juntan en una carpeta */
      const tid=drag.tgt&&drag.tgt.dataset.id;
      if(tid!==drag.mid){drag.mid=tid||null;drag.merge=false;clearTimeout(drag.mT);document.querySelectorAll('.app.mrg').forEach(x=>x.classList.remove('mrg'));
        if(tid&&!isF(drag.id)){const t=drag.tgt;drag.mT=setTimeout(()=>{if(drag&&drag.mid===tid){drag.merge=true;t.classList.add('mrg');navigator.vibrate&&navigator.vibrate(10)}},550)}}
    }
  }
  const edge=drag.dock?0:edgeOK(pt.x);
  $('#home').classList.toggle('edgeL',edge<0&&pi>0);$('#home').classList.toggle('edgeR',edge>0&&pi<pages.length-1);
  if(edge&&!edgeT)edgeT=setTimeout(()=>{edgeT=0;if(!drag)return;const n=pi+edge;if(n>=0&&n<pages.length){if(drag.kind!=='w')showPrev(-1);gotoPage(n);drag.pk=-1;navigator.vibrate&&navigator.vibrate(8)}},480);else if(!edge){clearTimeout(edgeT);edgeT=0}
}
function endDrag(){
  clearTimeout(edgeT);edgeT=0;
  $('#os').classList.remove('dmv');$('#home').classList.remove('edgeL','edgeR');
  if(drag.kind==='w'){const d=drag;drag=null;d.g.remove();d.ph.remove();if(d.ok&&pi<pages.length){d.w.pg=pi;d.w.c=d.c;d.w.r=d.rw}render();return}
  const d=drag,{id,g,tgt}=d,toDock=d.dock,slot=d.slot,merge=d.merge,moved=d.moved,ids=[id].concat(d.extra);
  clearTimeout(d.mT);clearTimeout(d.sT);d.sph.remove();DK.classList.remove('over');drag=null;$('#home').classList.remove('edgeL','edgeR');
  document.querySelectorAll('.app.tgt,.app.mrg').forEach(x=>x.classList.remove('tgt','mrg'));
  const land=()=>{render();const el=[...ST.children[Math.min(pi,pages.length-1)].querySelectorAll('.app'),...DK.querySelectorAll('.app')].find(x=>x.dataset.id===id),ic=el&&el.querySelector('.ic');
    if(!ic){g.remove();return}const b=ic.getBoundingClientRect(),r=d.r;el.style.opacity='0';g.removeAttribute('data-n');
    g.style.transition='transform .26s cubic-bezier(.2,.9,.25,1)';g.style.transform='translate3d('+(b.left-r.left)+'px,'+(b.top-r.top)+'px,0) scale(1)';
    setTimeout(()=>{g.remove();el.style.opacity=''},270)};
  if(!moved&&isF(id)&&!d.extra.length){g.remove();render();openFolder(id);return}
  if(merge&&tgt&&!toDock&&!ids.some(x=>isF(x))&&slot>=0&&pi<pages.length){
    g.remove();const tid=tgt.dataset.id;pages=d.base;cfg.dock=d.bdock.filter(x=>!ids.includes(x));pages.forEach(p=>ids.forEach(x=>{const k=p.indexOf(x);if(k>=0)p[k]=null}));
    if(isF(tid)){FOLD()[tid].apps.push(...ids);render();openFolder(tid);return}
    const fid='f_'+Date.now().toString(36),p=pages[pi];FOLD()[fid]={n:folderName(tid,id),apps:[tid].concat(ids)};
    const k=p.indexOf(tid);if(k>=0)p[k]=fid;else p[slot]=fid;render();openFolder(fid,true);return;
  }
  if(toDock){
    let D=d.bdock.filter(x=>!ids.includes(x)),k=D.length;if(tgt){k=D.indexOf(tgt.dataset.id);const b=tgt.getBoundingClientRect();if(pt.x>b.left+b.width/2)k++}
    D.splice(Math.max(0,k),0,...ids);pages=d.base;pages.forEach(p=>ids.forEach(x=>{const q=p.indexOf(x);if(q>=0)p[q]=null}));
    while(D.length>6){const out=D.find(x=>!ids.includes(x))||D[D.length-1];D.splice(D.indexOf(out),1);const p=pages[Math.min(pi,pages.length-1)],h=p.findIndex((x,q)=>!x&&!blocked(Math.min(pi,pages.length-1)).has(q));if(h>=0)p[h]=out;else p.push(out)}
    cfg.dock=D;land();return;
  }
  if(slot<0||pi>=pages.length){showPrev(-1);g.remove();render();return}   // suelto fuera: todo vuelve a su sitio
  const P=prevLayout(slot,d);
  if(P){pages=P;cfg.dock=d.bdock.filter(x=>!ids.includes(x))}
  else{/* página llena: se intercambian */pages=d.base;const p=pages[pi],o=p[slot];p[slot]=id;const fp=pages.findIndex(q=>q===p);
    if(o){const h=p.findIndex((x,q)=>!x&&!blocked(pi).has(q));if(h>=0)p[h]=o;else p.push(o)}
    d.extra.forEach(x=>{pages.forEach(q=>{const z=q.indexOf(x);if(z>=0)q[z]=null});p.push(x)});cfg.dock=d.bdock.filter(x=>!ids.includes(x))}
  land();
}
/* ---- colocación como en iPad: las apps se apartan para hacer hueco ---- */
function insertAt(p,k,id,bl){
  while(k<N&&bl.has(k))k++;if(k>=N){p.push(id);return N}
  if(!p[k]){p[k]=id;return k}
  const Q=[];let h=k;for(;h<N;h++){if(bl.has(h))continue;Q.push(h);if(!p[h]&&h!==k)break}
  if(h<N){for(let i=Q.length-1;i>0;i--)p[Q[i]]=p[Q[i-1]];p[k]=id;return k}
  /* sin hueco detrás: buscar hueco delante */
  const B=[];let g=k;for(;g>=0;g--){if(bl.has(g))continue;B.push(g);if(!p[g]&&g!==k)break}
  if(g>=0){for(let i=B.length-1;i>0;i--)p[B[i]]=p[B[i-1]];p[k]=id;return k}
  /* página llena: la última pasa a la página siguiente */
  const last=p[Q[Q.length-1]];for(let i=Q.length-1;i>0;i--)p[Q[i]]=p[Q[i-1]];p[k]=id;p.push(last);return k;
}
function prevLayout(k,d){
  d=d||drag;if(!d||k<0||pi>=pages.length)return null;
  const P=d.base.map(p=>p.slice()),ids=[d.id].concat(d.extra);P.forEach(p=>ids.forEach(x=>{const q=p.indexOf(x);if(q>=0)p[q]=null}));
  const p=P[pi],bl=blocked(pi);let at=k;for(const x of ids){at=insertAt(p,at,x,bl);if(at>=N)break;at++}
  return P;
}
/* mueve las apps de la página con animación hasta la vista previa (k=-1: como estaban) */
function showPrev(k){
  if(!drag||drag.kind==='w')return;const pg=ST.children[pi];if(!pg||pi>=pages.length)return;
  const P=k<0?null:prevLayout(k);drag.prev=P;drag.ppg=P?pi:-1;const L=(P||drag.base)[pi]||[];
  const els=[...pg.querySelectorAll('.app')].filter(x=>!x.classList.contains('dragging'));
  const r0=new Map(els.map(e=>[e,e.getBoundingClientRect()]));
  els.forEach(e=>{const q=L.indexOf(e.dataset.id);if(q<0||q>=N){e.classList.add('gone');return}e.classList.remove('gone');e.style.gridRow=String(Math.floor(q/COLS)+1);e.style.gridColumn=String(q%COLS+1)});
  els.forEach(e=>{const a=r0.get(e),b=e.getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;if(dx||dy)e.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.9,.25,1)'})});
}
/* varias a la vez: mientras arrastras, toca otras apps con otro dedo */
function addExtra(el){
  if(!drag||drag.kind==='w'||!el)return;const id=el.dataset.id;if(!id||id===drag.id||drag.extra.includes(id)||isF(id))return;
  drag.extra.push(id);const ic=el.querySelector('.ic'),b=ic.getBoundingClientRect(),r=drag.r,f=ic.cloneNode(true);
  f.className+=' flyx';f.style.cssText='position:absolute;left:0;top:0;z-index:29;pointer-events:none;width:'+b.width+'px;height:'+b.height+'px;transform:translate3d('+(b.left-r.left)+'px,'+(b.top-r.top)+'px,0)';$('#os').appendChild(f);
  el.classList.add('dragging');
  requestAnimationFrame(()=>{f.style.transition='transform .32s cubic-bezier(.3,1.2,.4,1),opacity .32s';f.style.transform='translate3d('+(pt.x-r.left-b.width/2)+'px,'+(pt.y-r.top-b.height/2)+'px,0) scale(.6)';f.style.opacity='.2'});
  setTimeout(()=>f.remove(),340);
  drag.g.dataset.n=1+drag.extra.length;navigator.vibrate&&navigator.vibrate(8);
  if(drag.prev&&drag.slot>=0)showPrev(drag.slot);
}
/* ----- gestos: tocar, mantener pulsado, deslizar páginas ----- */
function down(e){
  if(drag&&drag.kind!=='w'&&drag.pid!=null&&e.pointerId!==drag.pid){e.preventDefault();e.stopPropagation();addExtra(e.target.closest('.app:not(.libb)'));return}
  if(drag)return;
  pt={x:e.clientX,y:e.clientY};
  if(e.target.closest('.rm')){const a=e.target.closest('.app');if(a){e.preventDefault();hideApp(a.dataset.id)}press=null;return}
  const inLib=!!e.target.closest('#lib');
  const w=e.target.closest('.wg');
  if(w&&!inLib){
    if(e.target.closest('.wb.x')){e.preventDefault();press=null;cfg.wgs=wgs().filter(x=>x.id!==w.dataset.wid);render();return}
    if(e.target.closest('.wb.e')){e.preventDefault();press=null;const o=wgs().find(x=>x.id===w.dataset.wid);if(o){const ks=Object.keys(WT[o.k].s);o.s=ks[(ks.indexOf(o.s)+1)%ks.length];render()}return}
    press={w,x:e.clientX,y:e.clientY,t:0,sw:false,up:false,inDock:false,wedit:editing,btn:!!e.target.closest('button')};
    if(!editing&&!press.btn)press.t=setTimeout(()=>{if(!press)return;navigator.vibrate&&navigator.vibrate(15);setEdit(true);startWDrag(ST.querySelector('.wg[data-wid="'+w.dataset.wid+'"]'))},450);
    return;
  }
  const a=inLib?null:e.target.closest('.app:not(.libb)');
  press={a,x:e.clientX,y:e.clientY,t:0,sw:false,up:false,inDock:!!e.target.closest('#dock'),lib:inLib,pid:e.pointerId};
  if(a&&editing){startDrag(a);return}
  if(a)press.t=setTimeout(()=>{
    if(!press)return;navigator.vibrate&&navigator.vibrate(15);
    const id=a.dataset.id,dk=press.inDock;setEdit(true);
    const el=[...(dk?DK:PG).querySelectorAll('.app')].find(x=>x.dataset.id===id);if(el&&press)startDrag(el);
  },450);
}
PG.addEventListener('pointerdown',down);DK.addEventListener('pointerdown',down);
addEventListener('pointermove',e=>{
  if(drag&&drag.pid!=null&&e.pointerId!==drag.pid)return;
  pt={x:e.clientX,y:e.clientY};if(!press)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(press.wedit&&!drag&&press.w){if(Math.hypot(dx,dy)>8)startWDrag(ST.querySelector('.wg[data-wid="'+press.w.dataset.wid+'"]'));return}
  if(!drag&&!press.sw&&!press.up&&Math.hypot(dx,dy)>10){clearTimeout(press.t);if(Math.abs(dx)>=Math.abs(dy)*1.2)press.sw=true;else press.up=true}
  if(drag){moveDrag();return}
  if(press.sw&&!press.inDock){const w=PG.clientWidth||1;let off=-pi*w+dx;if((pi===0&&dx>0)||(pi===pages.length&&dx<0))off=-pi*w+dx*.3;ST.style.transition='none';ST.style.transform='translate3d('+off+'px,0,0)'}
});
function release(e){
  if(drag&&drag.pid!=null&&e.pointerId!==drag.pid)return;
  if(!press)return;clearTimeout(press.t);
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(drag)endDrag();
  else if(press.wedit&&press.w){}
  else if(press.w&&!press.btn&&!press.sw&&!press.up&&Math.hypot(dx,dy)<10&&!editing){const o=wgs().find(x=>x.id===press.w.dataset.wid),to={clock:'clock',weather:'weather',calendar:'cal',notes:'notes'}[o&&o.k];if(to)openApp(to,press.w)}
  else if(press.sw){const w=PG.clientWidth||1;gotoPage(Math.abs(dx)>w*.16?pi+(dx<0?1:-1):pi);nox=true;setTimeout(()=>nox=false,80)}
  else if(press.up){nox=true;setTimeout(()=>nox=false,80)}
  press=null;
}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
/* ----- biblioteca de apps ----- */
const CATS=[['Sistema',['set','files','photos','camarafoto','cal','clock','weather','notes','calc','browser','store']],['Comunicación',['chat','llamadas','gamail','gaelix','noticias']],['Juegos',['georush','paleocraft','zonacero','futurerush','sekhmet','deadzone','furia27']],['Productividad',['writeg','pdfvisual','qrgen','gtransfer','zaplink','gabot','codeup','worktm','remotedesktop','gastudio']],['Ocio y hogar',['aimusic','camara','gbank']]];
function catList(){
  const V=vis(),used=new Set(),out=[];
  const rec=(cfg.recent||[]).filter(i=>V.includes(i)).slice(0,4);if(rec.length)out.push(['Recientes',rec]);
  CATS.forEach(([n,l])=>{const x=l.filter(i=>V.includes(i));x.forEach(i=>used.add(i));if(x.length)out.push([n,x])});
  const rest=V.filter(i=>!used.has(i));if(rest.length)out.push(['Webs y otras',rest]);
  return out;
}
const appImg=id=>{const a=APPS.find(x=>x.id===id);return a&&a.img||''};
function fillLib(keep){
  const L=$('#lib');if(!L)return;
  if(!L.firstChild){L.innerHTML='<div class="lib-h"><input class="lib-q glass" id="libq" placeholder="Biblioteca de apps" autocomplete="off"></div><div id="libb"></div>';L.querySelector('#libq').oninput=()=>fillLib()}
  const q=(L.querySelector('#libq').value||'').trim().toLowerCase(),box=L.querySelector('#libb');
  if(q){
    const l=vis().map(id=>APPS.find(a=>a.id===id)).filter(a=>a&&a.n.toLowerCase().includes(q)).sort((x,y)=>x.n.localeCompare(y.n,'es'));
    box.innerHTML='<div class="lib-l glass">'+(l.length?l.map(a=>'<div class="lib-r" data-id="'+a.id+'"><img src="'+a.img+'" alt=""><b>'+esc(a.n)+'</b></div>').join(''):'<p class="nc-empty">No hay apps con ese nombre</p>')+'</div>';
  }else{
    box.innerHTML='<div class="lib-g">'+catList().map(([n,l],ci)=>{
      const big=l.length>4?l.slice(0,3):l.slice(0,4);
      return '<div class="lib-c"><div class="lib-b glass">'+big.map(id=>'<span class="ia" data-id="'+id+'"><img src="'+appImg(id)+'" alt=""></span>').join('')+(l.length>4?'<span class="mini" data-cat="'+esc(n)+'">'+l.slice(3,7).map(id=>'<img src="'+appImg(id)+'" alt="">').join('')+'</span>':'')+'</div><span>'+esc(n)+'</span></div>'}).join('')+'</div>';
  }
  box.querySelectorAll('[data-id]').forEach(x=>libPress(x,x.dataset.id));
  box.querySelectorAll('[data-cat]').forEach(x=>x.onclick=()=>{const c=catList().find(z=>z[0]===x.dataset.cat);if(c)libSheet(c[0],c[1])});
}
function libPress(el,id){
  let t=0,sx=0,sy=0,lp=false;
  el.addEventListener('pointerdown',ev=>{sx=ev.clientX;sy=ev.clientY;lp=false;t=setTimeout(()=>{lp=true;navigator.vibrate&&navigator.vibrate(15);appSheet(id,el)},500)});
  el.addEventListener('pointermove',ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8)clearTimeout(t)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>clearTimeout(t)));
  el.oncontextmenu=ev=>{ev.preventDefault();appSheet(id,el)};
  el.onclick=()=>{if(lp||nox)return;const s=$('#libsh');if(s)s.remove();openApp(id,el)};
}
function libSheet(name,l){
  document.querySelectorAll('#libsh').forEach(x=>x.remove());
  const o=document.createElement('div');o.id='libsh';o.innerHTML='<div class="c glass"><h3>'+esc(name)+'</h3><div class="gr"></div></div>';
  const g=o.querySelector('.gr');l.forEach(id=>{const a=APPS.find(x=>x.id===id);if(!a)return;const d=mk(a);d.onclick=null;libPress(d,id);g.appendChild(d)});
  o.onclick=e=>{if(e.target===o){o.classList.remove('on');setTimeout(()=>o.remove(),250)}};
  $('#os').appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
}
function appSheet(id,el){
  document.querySelectorAll('#fpm').forEach(x=>x.remove());
  const a=APPS.find(q=>q.id===id);if(!a)return;
  const onHome=pages.flat().includes(id)||inFolders().has(id),inDock=dockIds().includes(id),R=[];
  R.push(['Abrir',()=>{const s=$('#libsh');if(s)s.remove();openApp(id,el)}]);
  if(onHome||inDock)R.push(['Quitar de la pantalla de inicio',()=>hideApp(id)]);else R.push(['Añadir a la pantalla de inicio',()=>showOnHome(id)]);
  if(inDock)R.push(['Quitar del dock',()=>{cfg.dock=dockIds().filter(i=>i!==id);showOnHome(id,true);notify('Inicio',a.n+' quitada del dock')}]);
  else if(dockIds().length<6)R.push(['Añadir al dock',()=>{clearSlot(id);cfg.hidden=hidden().filter(i=>i!==id);cfg.dock=dockIds().concat(id);render();notify('Inicio',a.n+' añadida al dock')}]);
  if(a.url)R.push(['Editar web',()=>editWeb(id)]);
  const m=document.createElement('div');m.id='fpm';
  m.innerHTML='<div class="c glass"><div class="hd"><img src="'+a.img+'" alt=""><div><b>'+esc(a.n)+'</b><small>'+(a.dl?'Instalada desde Ga Store':'App del sistema')+'</small></div></div>'+R.map((r,i)=>'<button data-i="'+i+'">'+r[0]+'</button>').join('')+(a.dl?'<button class="red" id="fpun">Desinstalar</button>':'<button class="dis" disabled>Desinstalar · App del sistema</button>')+'</div>';
  $('#os').appendChild(m);
  const close=()=>{m.classList.remove('on');setTimeout(()=>m.remove(),220)};
  m.onclick=e=>{if(e.target===m)close()};
  m.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{close();R[+b.dataset.i][1]()});
  const un=m.querySelector('#fpun');if(un)un.onclick=()=>{if(!un.dataset.ok){un.dataset.ok=1;un.textContent='Toca otra vez para desinstalar';return}close();const s=$('#libsh');if(s)s.remove();uninstall(id)};
  requestAnimationFrame(()=>m.classList.add('on'));
}
function dwMenu(a,el){appSheet(a.id,el)}
function openDrawer(){gotoPage(pages.length)}
function closeDrawer(){}
function fillDrawer(){fillLib()}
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
addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||editing)return;e.stopPropagation();const k=b.dataset.m;if(k==='play')FPM.toggle();else if(k==='next')FPM.next();else if(k==='prev')FPM.prev();else if(k==='pick')FPM.pick()},true);
/* ----- contenido de los widgets ----- */
const MOON='<svg viewBox="0 0 48 48"><path d="M33 31a14 14 0 0 1-16-22 15 15 0 1 0 22 18 14 14 0 0 1-6 4z" fill="#f4f6ff"/></svg>';
let wxCache=null,wxBusy=false;
async function wxData(){
  const pl=cfg.wx||{name:'Madrid',lat:40.4168,lon:-3.7038},key=pl.lat+','+pl.lon;
  if(wxCache&&wxCache.k===key&&Date.now()-wxCache.t<15*60e3)return wxCache.d;
  if(wxBusy)return wxCache&&wxCache.d;wxBusy=true;
  try{const d=await(await fetch('https://api.open-meteo.com/v1/forecast?latitude='+pl.lat+'&longitude='+pl.lon+'&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2')).json();wxCache={k:key,t:Date.now(),d};return d}
  catch(e){return wxCache&&wxCache.d}finally{wxBusy=false}
}
const wxIcon=(code,day)=>{const ic=WXC(code)[1];if(!day&&(ic==='sun'||ic==='psun'))return MOON;return WXI[ic]};
const CLOCKF=(()=>{let s='<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="94" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.25)" stroke-width="1.5"/>';
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,l=i%5?4:9,r1=88,r2=r1-l;s+='<line x1="'+(100+r1*Math.sin(a)).toFixed(1)+'" y1="'+(100-r1*Math.cos(a)).toFixed(1)+'" x2="'+(100+r2*Math.sin(a)).toFixed(1)+'" y2="'+(100-r2*Math.cos(a)).toFixed(1)+'" stroke="#fff" stroke-opacity="'+(i%5?.45:.9)+'" stroke-width="'+(i%5?1.2:2.4)+'" stroke-linecap="round"/>'}
  for(let h=1;h<=12;h++){const a=h*30*Math.PI/180;s+='<text x="'+(100+68*Math.sin(a)).toFixed(1)+'" y="'+(100-68*Math.cos(a)+7).toFixed(1)+'" text-anchor="middle" font-size="19" font-weight="500" fill="#fff" font-family="-apple-system,Segoe UI,Roboto,sans-serif">'+h+'</text>'}
  return s+'<line class="hh" x1="100" y1="100" x2="100" y2="58" stroke="#fff" stroke-width="6" stroke-linecap="round"/><line class="mh" x1="100" y1="100" x2="100" y2="34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><line class="sh" x1="100" y1="116" x2="100" y2="26" stroke="#ff453a" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="100" r="5" fill="#fff"/><circle cx="100" cy="100" r="2.4" fill="#ff453a"/></svg>'})();
const WG={
 clock(el,w){el.innerHTML='<div class="w-clock '+w.s+'">'+CLOCKF+(w.s==='m'?'<div class="cdg"><b data-dig></b><small data-dat></small></div>':'')+'</div>'},
 async weather(el,w){
  const pl=cfg.wx||{name:'Madrid'};
  el.innerHTML='<div class="w-wx '+w.s+'"><div class="wt1"><div class="city">'+esc(pl.name)+FI.pin+'</div></div><div class="tmp">--°</div></div>';
  const d=await wxData();if(!d||!d.current||!el.isConnected)return;
  const c=d.current,[tx]=WXC(c.weather_code),now=new Date(),hr=[];
  const H=d.hourly;let k=H.time.findIndex(t=>new Date(t)>now);if(k<0)k=0;
  const nh=w.s==='l'?7:5;for(let i=k;i<k+nh&&i<H.time.length;i++)hr.push('<div><span>'+String(new Date(H.time[i]).getHours()).padStart(2,'0')+'h</span>'+wxIcon(H.weather_code[i],H.is_day[i])+'<span>'+Math.round(H.temperature_2m[i])+'°</span></div>');
  el.innerHTML='<div class="w-wx '+w.s+'"><div class="wt1"><div class="city">'+esc(pl.name)+FI.pin+'</div>'+(w.s==='s'?'<span class="ic2">'+wxIcon(c.weather_code,c.is_day)+'</span>':'')+'</div>'+
   '<div class="wt1" style="align-items:center"><span class="tmp">'+Math.round(c.temperature_2m)+'°</span>'+(w.s!=='s'?'<span class="ic2" style="margin-left:auto">'+wxIcon(c.weather_code,c.is_day)+'</span>':'')+'</div>'+
   '<div class="wt1"><span class="desc" style="margin-left:0;text-align:left">'+tx+'<small>Máx. '+Math.round(d.daily.temperature_2m_max[0])+'° Mín. '+Math.round(d.daily.temperature_2m_min[0])+'°</small></span></div>'+
   '<div class="hrs">'+hr.join('')+'</div></div>';
 },
 music(el,w){el.innerHTML='<div class="w-mu '+w.s+'"><span class="note">'+FI.note+'</span><div class="top"><div class="art" data-m="pick" title="Elegir canciones"></div><div class="ti"><b data-mtitle></b><small>'+(FPM.list.length?'Tu música':'Toca la imagen para elegir canciones')+'</small></div></div><div class="ctl"><button data-m="prev">'+FI.prev+'</button><button data-m="play"></button><button data-m="next">'+FI.next+'</button></div></div>';paintMusic()},
 controls(el,w){el.innerHTML='<div class="w-ct '+w.s+'"><button data-tg="wifi">'+FI.wifi+'</button><button data-tg="bt">'+FI.bt+'</button><button data-tg="dnd">'+FI.belloff+'</button><button data-tg="rot">'+FI.rot+'</button></div>';paintToggles()},
 calendar(el,w){
  const d=new Date(),y=d.getFullYear(),m=d.getMonth(),f=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
  let g='<div class="mg">'+['L','M','X','J','V','S','D'].map(x=>'<span class="h">'+x+'</span>').join('');for(let i=0;i<f;i++)g+='<span></span>';for(let i=1;i<=n;i++)g+='<span'+(i===d.getDate()?' class="t"':'')+'>'+i+'</span>';g+='</div>';
  el.innerHTML='<div class="w-cal '+w.s+'"><div class="l"><span class="wd">'+d.toLocaleDateString('es-ES',{weekday:'long'})+'</span><span class="dn">'+d.getDate()+'</span><span class="mo">'+d.toLocaleDateString('es-ES',{month:'long'})+'</span></div>'+(w.s==='m'?g:'')+'</div>'},
 notes(el,w){const l=notesList().slice().sort((a,b)=>b.t-a.t),n=l[0];el.innerHTML='<div class="w-nt"><div class="h">'+FI.notes+'Notas</div>'+(n?'<b>'+esc(noteTitle(n))+'</b><p>'+esc((n.text||'').split('\n').slice(1).join('\n').trim()||'')+'</p>':'<p>Aún no tienes notas. Toca para escribir una.</p>')+'</div>'},
 battery(el,w){const p=BAT.p,c=2*Math.PI*40;el.innerHTML='<div class="w-bt"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="9"/><circle cx="50" cy="50" r="40" fill="none" stroke="'+(p<=20?'#ff453a':'#30d158')+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+(c*p/100).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="20" font-weight="700" fill="#fff">'+p+'%</text></svg><b>'+(BAT.ch?'Cargando':'Batería')+'</b></div>'}
};
const BAT={p:100,ch:false};
try{navigator.getBattery&&navigator.getBattery().then(b=>{const up=()=>{BAT.p=Math.round(b.level*100);BAT.ch=b.charging;paintBattery()};up();b.addEventListener('levelchange',up);b.addEventListener('chargingchange',up)})}catch(e){}
function paintBattery(){
  const p=$('#sbp');if(p)p.textContent=BAT.p+'%';document.documentElement.style.setProperty('--batp',BAT.p+'%');
  document.querySelectorAll('[data-batp]').forEach(e=>e.textContent=BAT.p+'%');
  wgs().filter(w=>w.k==='battery').forEach(w=>{const el=ST.querySelector('.wg[data-wid="'+w.id+'"] .wgi');if(el)WG.battery(el,w)});
}
function paintWidgets(){wgs().forEach(w=>{const el=ST.querySelector('.wg[data-wid="'+w.id+'"] .wgi');if(el&&WG[w.k])WG[w.k](el,w)});updClk()}
setInterval(()=>{if(!document.hidden)wgs().filter(w=>w.k==='weather').forEach(w=>{const el=ST.querySelector('.wg[data-wid="'+w.id+'"] .wgi');if(el)WG.weather(el,w)})},15*60e3+5000);
var lastDay=new Date().getDate();
function updClk(){
  if(!window.__fpReady)return;const d=new Date(),h=d.getHours()%12,m=d.getMinutes(),s=d.getSeconds();
  document.querySelectorAll('.w-clock').forEach(c=>{const q=(k,a)=>{const e=c.querySelector(k);if(e)e.setAttribute('transform','rotate('+a+' 100 100)')};q('.hh',h*30+m/2);q('.mh',m*6+s/10);q('.sh',s*6)});
  document.querySelectorAll('[data-dig]').forEach(e=>{const t=d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});if(e.textContent!==t)e.textContent=t});
  document.querySelectorAll('[data-dat]').forEach(e=>{const t=d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric'});if(e.textContent!==t)e.textContent=t});
  if(d.getDate()!==lastDay){lastDay=d.getDate();paintWidgets()}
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
  try{if(on){await screen.orientation.lock(screen.orientation.type)}else screen.orientation.unlock()}catch(e){if(on)notify('Bloqueo de rotación','Solo funciona con Futurepad en pantalla completa o instalado como app')}
}
addEventListener('click',e=>{
  const b=e.target.closest('[data-tg]');if(!b||editing||(b.closest('#cc')&&$('#cc').classList.contains('ed')))return;e.stopPropagation();
  const k=b.dataset.tg;if(k==='dark')cfg.theme=cfg.theme==='dark'?'light':'dark';else cfg[k]=!cfg[k];
  if(k==='air'&&cfg.air){cfg.wifi=false;cfg.bt=false};try{window.gaSimOffline&&gaSimOffline(cfg.wifi===false||!!cfg.air)}catch(e){}
  if(k==='rot')setRot(cfg.rot);
  if(k==='dnd'){syncDnd();notify('No molestar',cfg.dnd?'Activado: los avisos llegan sin sonido':'Desactivado')}
  apply();save();
},true);

window.__fpReady=1;

/* ===== carpetas: abrir, renombrar, varias páginas y sacar apps ===== */
function folderName(a,b){const an=x=>String(x).indexOf('and:')===0;if(an(a)&&an(b))return 'Android';const c=CATS.find(([n,l])=>l.includes(a)&&l.includes(b));return c?c[0]:'Carpeta'}
function closeFolder(now){const o=$('#fold');if(!o)return;const inp=o.querySelector('.fn');if(inp&&FOLD()[o.dataset.id]){const v=inp.value.trim()||'Carpeta';if(FOLD()[o.dataset.id].n!==v){FOLD()[o.dataset.id].n=v;setTimeout(()=>render(true),0)}}
  if(now){o.remove();return}o.classList.remove('on');setTimeout(()=>o.remove(),260)}
function openFolder(id,rename){
  document.querySelectorAll('#fold').forEach(x=>x.remove());
  const f=FOLD()[id];if(!f)return;const PER=12,l=folderApps(id),np=Math.max(1,Math.ceil(l.length/PER));let fp=0;
  const o=document.createElement('div');o.id='fold';o.dataset.id=id;
  o.innerHTML='<input class="fn" maxlength="24" spellcheck="false"><div class="fc glass"><div class="fpg"><div class="fst"></div></div><div class="fdots"></div></div><p class="ftip">Mantén pulsada una app para sacarla de la carpeta</p>';
  o.querySelector('.fn').value=f.n;
  const st=o.querySelector('.fst');
  for(let k=0;k<np;k++){const g=document.createElement('div');g.className='fgr';l.slice(k*PER,k*PER+PER).forEach(aid=>{const a=APPS.find(x=>x.id===aid);if(!a)return;const d=mk(a);d.onclick=null;folderApp(d,aid,id);g.appendChild(d)});st.appendChild(g)}
  const dots=o.querySelector('.fdots');dots.innerHTML=np>1?Array.from({length:np},()=>'<i></i>').join(''):'';
  const go=n=>{fp=Math.max(0,Math.min(np-1,n));st.style.transform='translate3d(-'+fp*100+'%,0,0)';[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===fp))};go(0);
  let sx=null;const pgEl=o.querySelector('.fpg');
  pgEl.addEventListener('pointerdown',e=>{sx=e.clientX});pgEl.addEventListener('pointerup',e=>{if(sx!=null&&Math.abs(e.clientX-sx)>50){go(fp+(e.clientX<sx?1:-1));o.dataset.sw=1;setTimeout(()=>delete o.dataset.sw,60)}sx=null});
  o.querySelector('.fn').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
  o.addEventListener('pointerdown',e=>{if(e.target===o)closeFolder()});
  $('#os').appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));
  if(rename)setTimeout(()=>{const i=o.querySelector('.fn');i.focus();i.select()},300);
}
function folderApp(el,aid,fid){
  let t=0,sx=0,sy=0,lp=false;
  el.addEventListener('pointerdown',ev=>{sx=ev.clientX;sy=ev.clientY;lp=false;t=setTimeout(()=>{lp=true;navigator.vibrate&&navigator.vibrate(15);pullOut(aid,fid)},480)});
  el.addEventListener('pointermove',ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>8)clearTimeout(t)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,()=>clearTimeout(t)));
  el.oncontextmenu=ev=>{ev.preventDefault()};
  el.onclick=()=>{const o=$('#fold');if(lp||(o&&o.dataset.sw))return;closeFolder(true);openApp(aid,el)};
}
/* sacar una app: sale de la carpeta y se queda pegada al dedo para colocarla */
function pullOut(aid,fid){
  const f=FOLD()[fid];if(!f)return;f.apps=f.apps.filter(x=>x!==aid);closeFolder(true);
  if(pi>=pages.length)pi=Math.max(0,pages.length-1);
  editing=true;$('#os').classList.add('ed');
  const pg=pages[pi]||pages[0];pg.push(aid);render(true);
  const el=ST.children[pi]&&ST.children[pi].querySelector('.app[data-id="'+aid+'"]');
  if(!el)return;press={a:el,x:pt.x,y:pt.y,t:0,sw:false,up:false,inDock:false};startDrag(el);drag.moved=true;moveDrag();
}
