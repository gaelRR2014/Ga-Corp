/* Ga Corporation: pantalla de "sistema actualizado" (máx. 5 s) con el nombre del sistema y la versión.
   Se copia dentro de graphicalos.html (y de ahí a futurepad.html) y de openg.html.
   window.gaUpdateSplash({name, ver, img, c1, c2}) la enseña; sale sola o tocando. */
(function(){
  if(window.gaUpdateSplash) return;
  const CSS = `
#ga-ups{position:fixed;inset:0;z-index:2147483300;overflow:hidden;background:#04050b;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;align-items:center;justify-content:center;animation:gu-out .6s 4.4s ease-in forwards;cursor:pointer}
#ga-ups *{box-sizing:border-box}
#ga-ups .bg{position:absolute;inset:-20%;background:radial-gradient(circle at 50% 46%,var(--c1) 0%,transparent 38%),radial-gradient(circle at 30% 70%,var(--c2) 0%,transparent 42%),radial-gradient(circle at 75% 25%,var(--c2) 0%,transparent 35%);opacity:0;filter:blur(40px);animation:gu-bg 4.4s ease-out forwards}
#ga-ups .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(circle at 50% 50%,#000 0%,transparent 65%);-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 0%,transparent 65%);opacity:0;transform:perspective(600px) rotateX(55deg) translateY(30%) scale(1.6);animation:gu-grid 4.4s ease-out forwards}
#ga-ups .ring{position:absolute;left:50%;top:44%;width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;border:2px solid var(--c1);opacity:0;animation:gu-ring 1.8s .5s ease-out forwards}
#ga-ups .ring.r2{animation-delay:.9s;border-color:var(--c2)}
#ga-ups .ring.r3{animation-delay:1.3s}
#ga-ups .ray{position:absolute;left:50%;top:44%;width:2px;height:46vmax;margin-left:-1px;transform-origin:50% 0;background:linear-gradient(var(--c1),transparent 70%);opacity:0;animation:gu-ray 2.6s ease-out forwards}
#ga-ups .dot{position:absolute;left:50%;top:44%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 12px var(--c1);opacity:0;animation:gu-dot 2.4s ease-out forwards}
#ga-ups .box{position:relative;display:flex;flex-direction:column;align-items:center;transform:translateY(-3vh)}
#ga-ups .logo{width:min(30vmin,150px);height:min(30vmin,150px);border-radius:24%;box-shadow:0 0 0 1px rgba(255,255,255,.18),0 20px 60px rgba(0,0,0,.5),0 0 80px var(--c1);opacity:0;transform:scale(.4) rotate(-12deg);filter:blur(12px);animation:gu-logo 1.1s .35s cubic-bezier(.2,1.4,.4,1) forwards;object-fit:cover}
#ga-ups .shine{position:absolute;top:0;left:50%;width:min(30vmin,150px);height:min(30vmin,150px);margin-left:calc(min(30vmin,150px) / -2);border-radius:24%;overflow:hidden;pointer-events:none}
#ga-ups .shine::after{content:"";position:absolute;top:-50%;left:-120%;width:60%;height:200%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);transform:rotate(20deg);animation:gu-shine 1s 1.3s ease-in-out forwards}
#ga-ups .name{margin-top:26px;font-size:min(11vw,64px);font-weight:800;letter-spacing:.02em;display:flex;white-space:pre}
#ga-ups .name span{display:inline-block;opacity:0;transform:translateY(40px) scale(.8);filter:blur(8px);animation:gu-let .7s cubic-bezier(.2,1.3,.4,1) forwards}
#ga-ups .ver{margin-top:6px;font-size:min(17vw,104px);font-weight:900;line-height:1;background:linear-gradient(100deg,#fff 0%,var(--c1) 40%,#fff 50%,var(--c2) 60%,#fff 100%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;opacity:0;transform:scale(1.8);filter:blur(14px);animation:gu-ver .8s 2s cubic-bezier(.2,1.2,.4,1) forwards,gu-sweep 2s 2.4s linear forwards}
#ga-ups .tag{margin-top:14px;font-size:min(4.2vw,17px);letter-spacing:.32em;text-transform:uppercase;opacity:0;animation:gu-tag .7s 2.7s ease-out forwards}
#ga-ups .bar{margin-top:20px;width:min(54vw,260px);height:4px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden;opacity:0;animation:gu-tag .4s 2.8s ease-out forwards}
#ga-ups .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--c1),var(--c2));animation:gu-fill 1.3s 2.9s ease-in-out forwards}
@keyframes gu-bg{0%{opacity:0;transform:scale(.6)}30%{opacity:.9}100%{opacity:.75;transform:scale(1.05)}}
@keyframes gu-grid{0%{opacity:0}40%{opacity:1}100%{opacity:.7;transform:perspective(600px) rotateX(55deg) translateY(20%) scale(1.6)}}
@keyframes gu-ring{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(5)}}
@keyframes gu-ray{0%{opacity:0;height:0}30%{opacity:.7}100%{opacity:0;height:46vmax}}
@keyframes gu-dot{0%{opacity:0;transform:rotate(var(--a)) translateY(0)}20%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(var(--d))}}
@keyframes gu-logo{to{opacity:1;transform:scale(1) rotate(0);filter:blur(0)}}
@keyframes gu-shine{to{left:160%}}
@keyframes gu-let{to{opacity:1;transform:none;filter:blur(0)}}
@keyframes gu-ver{to{opacity:1;transform:scale(1);filter:blur(0)}}
@keyframes gu-sweep{from{background-position:100% 0}to{background-position:0 0}}
@keyframes gu-tag{to{opacity:.85}}
@keyframes gu-fill{to{width:100%}}
@keyframes gu-out{to{opacity:0;transform:scale(1.08);visibility:hidden}}
`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  window.gaUpdateSplash = function(o){
    o = o || {};
    if(document.getElementById('ga-ups') || !document.body) return;
    if(!document.getElementById('ga-ups-css')){ const st = document.createElement('style'); st.id = 'ga-ups-css'; st.textContent = CSS; document.head.appendChild(st); }
    const d = document.createElement('div'); d.id = 'ga-ups';
    d.style.setProperty('--c1', o.c1 || '#7aa7ff'); d.style.setProperty('--c2', o.c2 || '#b07aff');
    let fx = '<div class="bg"></div><div class="grid"></div><div class="ring"></div><div class="ring r2"></div><div class="ring r3"></div>';
    for(let i = 0; i < 16; i++) fx += '<div class="ray" style="transform:rotate(' + (i * 22.5) + 'deg);animation-delay:' + (0.4 + (i % 4) * 0.08) + 's"></div>';
    for(let i = 0; i < 26; i++) fx += '<div class="dot" style="--a:' + (i * 137.5 % 360) + 'deg;--d:' + (22 + (i * 7 % 20)) + 'vmin;animation-delay:' + (0.6 + (i % 6) * 0.07) + 's"></div>';
    const name = String(o.name || 'Ga Corporation');
    const letters = [...name].map((ch, i) => '<span style="animation-delay:' + (1.15 + i * 0.06).toFixed(2) + 's">' + esc(ch) + '</span>').join('');
    d.innerHTML = fx + '<div class="box">' + (o.img ? '<img class="logo" src="' + esc(o.img) + '" alt=""><div class="shine"></div>' : '') +
      '<div class="name">' + letters + '</div><div class="ver">' + esc(o.ver || '') + '</div><div class="tag">' + esc(o.tag || 'Sistema actualizado') + '</div><div class="bar"><i></i></div></div>';
    const end = () => { if(d.parentNode) d.remove(); };
    d.addEventListener('click', end);
    d.addEventListener('animationend', e => { if(e.animationName === 'gu-out') end(); });
    setTimeout(end, 5200);
    document.body.appendChild(d);
  };
})();
