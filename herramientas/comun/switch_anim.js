/* Ga Corporation: animaciones al cambiar de sistema (OpenG <-> Futurepad).
   window.gaSwitchAnim(n, from, to, done, hold): n = 1..6, from/to = {name, img, c1, c2}. Dura unos 3 s.
   Con hold = true no se desvanece al final: llama a done() y se queda tapando mientras se abre el otro sistema.
   Se copia dentro de cambio.html (entre las marcas SWA) con herramientas/comun/swa_build.py. */
(function(){
  if(window.gaSwitchAnim) return;
  const CSS = `
#ga-swa{position:fixed;inset:0;z-index:2147483400;overflow:hidden;background:#04050b;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
#ga-swa *{box-sizing:border-box}
#ga-swa .scene{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
#ga-swa .card{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:18px}
#ga-swa .lg{width:min(26vmin,140px);height:min(26vmin,140px);border-radius:24%;object-fit:cover;box-shadow:0 0 0 1px rgba(255,255,255,.18),0 20px 60px rgba(0,0,0,.5),0 0 70px var(--g)}
#ga-swa .nm{font-size:min(9vw,54px);font-weight:800;letter-spacing:.02em}
#ga-swa .sm{font-size:min(3.6vw,15px);letter-spacing:.3em;text-transform:uppercase;opacity:.75}
#ga-swa .scene.from{z-index:1}#ga-swa .scene.to{z-index:2}#ga-swa .ring,#ga-swa .flash,#ga-swa .pt,#ga-swa .hole,#ga-swa .halo{z-index:3}#ga-swa .beam{z-index:4}
#ga-swa .glow{position:absolute;inset:-20%;filter:blur(50px);opacity:.55}
/* 1 · Portal */
#ga-swa.a1 .from{animation:s1-out .9s ease-in forwards}
#ga-swa.a1 .from .glow{background:radial-gradient(circle at 50% 50%,var(--f1),transparent 45%)}
#ga-swa.a1 .hole{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:radial-gradient(circle,var(--t1),var(--t2) 60%,transparent 70%);box-shadow:0 0 60px var(--t1),0 0 140px var(--t2);transform:scale(0);animation:s1-hole 1s .45s cubic-bezier(.6,0,.3,1) forwards}
#ga-swa.a1 .to{background:#04050b;clip-path:circle(0% at 50% 50%);animation:s1-rev 1s 1s cubic-bezier(.6,0,.2,1) forwards}#ga-swa.a1 .to .card{animation:s1-in .8s 1.25s cubic-bezier(.2,1.3,.4,1) both}
#ga-swa.a1 .halo{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;box-shadow:0 0 0 4px var(--t1),0 0 40px 10px var(--t2);opacity:0;animation:s1-halo 1s 1s cubic-bezier(.6,0,.2,1) forwards}
#ga-swa.a1 .to .glow{background:radial-gradient(circle at 50% 50%,var(--t1),transparent 45%),radial-gradient(circle at 20% 80%,var(--t2),transparent 40%)}
@keyframes s1-out{60%{transform:scale(.5) rotate(25deg);opacity:1;filter:blur(2px)}100%{transform:scale(0) rotate(90deg);opacity:0;filter:blur(8px)}}
@keyframes s1-hole{0%{transform:scale(0);opacity:1}70%{transform:scale(5);opacity:1}100%{transform:scale(9);opacity:0}}
@keyframes s1-rev{to{clip-path:circle(80% at 50% 50%)}}
@keyframes s1-halo{0%{opacity:1;transform:scale(1)}85%{opacity:.8}100%{opacity:0;transform:scale(160)}}
@keyframes s1-in{from{opacity:0;transform:scale(1.6);filter:blur(16px)}to{opacity:1;transform:none;filter:none}}
/* 2 · Cristal */
#ga-swa.a2 .from .glow{background:radial-gradient(circle at 50% 50%,var(--f1),transparent 50%)}
#ga-swa.a2 .to .glow{background:radial-gradient(circle at 50% 50%,var(--t1),transparent 50%),radial-gradient(circle at 80% 20%,var(--t2),transparent 45%)}
#ga-swa.a2 .from{animation:s2-out 1.1s .3s cubic-bezier(.7,0,.3,1) forwards}
#ga-swa.a2 .to{transform:translateX(100%);animation:s2-in 1.1s .5s cubic-bezier(.7,0,.3,1) forwards}
#ga-swa.a2 .pane{position:absolute;top:8%;bottom:8%;width:46%;border-radius:40px;background:linear-gradient(135deg,rgba(255,255,255,.35),rgba(255,255,255,.08));border:1.5px solid rgba(255,255,255,.55);z-index:3;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 1px 0 rgba(255,255,255,.5);left:110%;animation:s2-pane 1.5s .2s cubic-bezier(.6,0,.3,1) forwards}
#ga-swa.a2 .pane.p2{animation-delay:.32s;opacity:.6;top:16%;bottom:16%}
@keyframes s2-out{to{transform:translateX(-100%) scale(.85);filter:blur(10px);opacity:.2}}
@keyframes s2-in{to{transform:none}}
@keyframes s2-pane{to{left:-60%}}
/* 3 · Partículas */
#ga-swa.a3 .from .glow{background:radial-gradient(circle at 50% 50%,var(--f1),transparent 45%)}
#ga-swa.a3 .to .glow{background:radial-gradient(circle at 50% 50%,var(--t1),transparent 45%)}
#ga-swa.a3 .from{animation:s3-out .5s .55s ease-in forwards}
#ga-swa.a3 .to{opacity:0;animation:s3-in .6s 1.55s ease-out forwards}
#ga-swa.a3 .pt{position:absolute;left:50%;top:44%;width:9px;height:9px;margin:-4.5px;border-radius:3px;background:var(--f1);opacity:0;animation:s3-pt 1.7s .5s cubic-bezier(.5,0,.3,1) forwards}
@keyframes s3-out{to{opacity:0;transform:scale(1.15);filter:blur(10px)}}
@keyframes s3-in{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}
@keyframes s3-pt{0%{opacity:1;transform:translate(var(--x0),var(--y0));background:var(--f1)}45%{opacity:1;transform:translate(var(--x1),var(--y1)) rotate(180deg);background:#fff}100%{opacity:0;transform:translate(var(--x2),var(--y2)) rotate(360deg);background:var(--t1)}}
/* 4 · Baldosas */
#ga-swa.a4 .tiles{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);perspective:900px}
#ga-swa.a4 .tl{position:relative;transform-style:preserve-3d;animation:s4-flip .7s cubic-bezier(.6,0,.3,1) forwards}
#ga-swa.a4 .tl i,#ga-swa.a4 .tl b{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
#ga-swa.a4 .tl i{background:linear-gradient(135deg,var(--f1),var(--f2));opacity:.9}
#ga-swa.a4 .tl b{background:linear-gradient(135deg,var(--t1),var(--t2));transform:rotateY(180deg)}
#ga-swa.a4 .from{animation:s3-out .4s .25s ease-in forwards;z-index:4}
#ga-swa.a4 .tiles{z-index:3}#ga-swa.a4 .to{opacity:0;z-index:4;animation:s4-in .7s 1.55s cubic-bezier(.2,1.3,.4,1) forwards}
#ga-swa.a4 .tiles{animation:s4-dim .6s 1.5s ease forwards}
@keyframes s4-flip{to{transform:rotateY(180deg)}}
@keyframes s4-in{from{opacity:0;transform:translateY(30px) scale(.9)}to{opacity:1;transform:none}}
@keyframes s4-dim{to{opacity:.35}}
/* 5 · Túnel */
#ga-swa.a5 .ring{position:absolute;left:50%;top:50%;width:60vmax;height:60vmax;margin:-30vmax;border-radius:50%;border:3px solid var(--c);opacity:0;transform:scale(.05);animation:s5-ring 1.5s cubic-bezier(.5,0,1,1) forwards}
#ga-swa.a5 .from{animation:s5-out .7s .2s ease-in forwards}
#ga-swa.a5 .from .glow{background:radial-gradient(circle at 50% 50%,var(--f1),transparent 45%)}
#ga-swa.a5 .to{opacity:0;animation:s5-in .8s 1.45s cubic-bezier(.2,1.2,.4,1) forwards}
#ga-swa.a5 .to .glow{background:radial-gradient(circle at 50% 50%,var(--t1),transparent 45%),radial-gradient(circle at 70% 70%,var(--t2),transparent 40%)}
#ga-swa.a5 .flash{position:absolute;inset:0;background:radial-gradient(circle,#fff,var(--t1) 40%,transparent 70%);opacity:0;animation:s5-flash .6s 1.25s ease-out forwards}
@keyframes s5-ring{0%{opacity:0;transform:scale(.05)}20%{opacity:.9}100%{opacity:0;transform:scale(2.2)}}
@keyframes s5-out{to{opacity:0;transform:scale(3);filter:blur(12px)}}
@keyframes s5-in{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}
@keyframes s5-flash{0%{opacity:0}30%{opacity:.9}100%{opacity:0}}
/* 6 · Barrido de luz */
#ga-swa.a6 .from .glow{background:radial-gradient(circle at 40% 50%,var(--f1),transparent 50%)}
#ga-swa.a6 .to{clip-path:polygon(-40% 0,-20% 0,-60% 100%,-80% 100%);animation:s6-wipe 1.2s .45s cubic-bezier(.7,0,.3,1) forwards}
#ga-swa.a6 .to .glow{background:radial-gradient(circle at 60% 50%,var(--t1),transparent 50%),radial-gradient(circle at 20% 20%,var(--t2),transparent 40%)}
#ga-swa.a6 .to{background:#04050b}
#ga-swa.a6 .beam{position:absolute;top:-20%;bottom:-20%;width:14vmax;left:-30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);transform:skewX(-20deg);filter:blur(6px);animation:s6-beam 1.2s .45s cubic-bezier(.7,0,.3,1) forwards}
#ga-swa.a6 .to .nm span{display:inline-block;opacity:0;animation:s6-let .4s ease-out forwards}
@keyframes s6-wipe{to{clip-path:polygon(-40% 0,160% 0,120% 100%,-80% 100%)}}
@keyframes s6-beam{to{left:130%}}
@keyframes s6-let{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
/* final común: se va */
#ga-swa{animation:sw-end .35s 2.65s ease forwards}
@keyframes sw-end{to{opacity:0;visibility:hidden}}
`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const card = (s, word, letters) => '<div class="card"><img class="lg" src="' + esc(s.img) + '" alt="" style="--g:' + s.c1 + '"><div class="nm">' +
    (letters ? [...s.name].map((ch, i) => '<span style="animation-delay:' + (1.2 + i * 0.05).toFixed(2) + 's">' + esc(ch) + '</span>').join('') : esc(s.name)) +
    '</div><div class="sm">' + word + '</div></div>';
  window.gaSwitchAnim = function(n, from, to, done, hold){
    n = Math.max(1, Math.min(6, n | 0 || 1));
    if(!document.getElementById('ga-swa-css')){ const st = document.createElement('style'); st.id = 'ga-swa-css'; st.textContent = CSS; document.head.appendChild(st); }
    const old = document.getElementById('ga-swa'); if(old) old.remove();
    const d = document.createElement('div'); d.id = 'ga-swa'; d.className = 'a' + n;
    if(hold) d.style.animation = 'none';
    [['--f1', from.c1], ['--f2', from.c2], ['--t1', to.c1], ['--t2', to.c2]].forEach(([k, v]) => d.style.setProperty(k, v));
    let extra = '';
    if(n === 1) extra = '<div class="hole"></div><div class="halo"></div>';
    if(n === 2) extra = '<div class="pane"></div><div class="pane p2"></div>';
    if(n === 3){ for(let i = 0; i < 70; i++){ const a = i * 137.5 * Math.PI / 180, r0 = 4 + (i % 9) * 6, r1 = 20 + (i * 13 % 32), a2 = a + 2.4;
        extra += '<i class="pt" style="--x0:' + (Math.cos(a) * r0).toFixed(1) + 'px;--y0:' + (Math.sin(a) * r0).toFixed(1) + 'px;--x1:' + (Math.cos(a) * r1).toFixed(1) + 'vmin;--y1:' + (Math.sin(a) * r1).toFixed(1) + 'vmin;--x2:' + (Math.cos(a2) * r0 * .7).toFixed(1) + 'px;--y2:' + (Math.sin(a2) * r0 * .7).toFixed(1) + 'px;animation-delay:' + (0.45 + (i % 7) * 0.03).toFixed(2) + 's"></i>'; } }
    if(n === 4){ extra = '<div class="tiles">'; for(let r = 0; r < 3; r++) for(let c = 0; c < 4; c++) extra += '<div class="tl" style="animation-delay:' + (0.35 + (r + c) * 0.11).toFixed(2) + 's"><i></i><b></b></div>'; extra += '</div>'; }
    if(n === 5){ for(let i = 0; i < 9; i++) extra += '<div class="ring" style="--c:' + (i < 5 ? from.c1 : to.c1) + ';animation-delay:' + (i * 0.12).toFixed(2) + 's"></div>'; extra += '<div class="flash"></div>'; }
    if(n === 6) extra = '';
    d.innerHTML = '<div class="scene from"><div class="glow"></div>' + card(from, 'Saliendo de', false) + '</div>' + extra +
      '<div class="scene to"><div class="glow"></div>' + card(to, 'Entrando en', n === 6) + '</div>' + (n === 6 ? '<div class="beam"></div>' : '');
    const end = () => { if(d.parentNode) d.remove(); if(done) done(); };
    if(hold){ setTimeout(() => { if(done) done(); }, 2650); setTimeout(() => { if(d.parentNode) d.remove(); }, 9000);
      document.addEventListener('visibilitychange', function v(){ if(document.hidden){ setTimeout(() => { if(d.parentNode) d.remove(); }, 300); document.removeEventListener('visibilitychange', v); } }); }
    else d.addEventListener('animationend', e => { if(e.animationName === 'sw-end') end(); });
    document.body.appendChild(d);
    return d;
  };
})();
