import re, base64, json, sys, os
# Construye futurepad.html a partir de graphicalos.html + openg.html y los archivos de esta carpeta.
# Uso (desde la raíz del repositorio):  python3 herramientas/futurepad/fp_build.py
# NUNCA edites futurepad.html a mano: cambia estos archivos (o graphicalos.html/openg.html) y vuelve a construir.
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')) + '/'
SRC_GOS = ROOT+'graphicalos.html'
SRC_OG = ROOT+'openg.html'
OUT = ROOT+'futurepad.html'
s = open(SRC_GOS).read()
og = open(SRC_OG).read()
ICONS = json.load(open(HERE+'icons.json'))
def b64f(p): return base64.b64encode(open(p, 'rb').read()).decode()
LOGO = 'data:image/webp;base64,' + b64f(HERE+'logo.webp')
ROUND = 'data:image/webp;base64,' + b64f(HERE+'round.webp')
WALL = 'data:image/jpeg;base64,' + b64f(HERE+'wall.jpg')

def R(a, b, cnt=1):
    global s
    n = s.count(a)
    assert n == cnt, ('NO ENCONTRADO' if n == 0 else 'REPETIDO %d' % n, a[:90])
    s = s.replace(a, b)

def cut(start, end, new):
    """sustituye desde start (incluido) hasta end (incluido)"""
    global s
    i = s.index(start); j = s.index(end, i) + len(end)
    assert s.count(start) == 1, ('start repetido', start[:60])
    s = s[:i] + new + s[j:]

# ---------- apps incrustadas: guardar en claves propias de Futurepad ----------
def Ropt(a, b):
    """como R, pero si Graphical OS ya trae el cambio, no hace nada"""
    if a in s: R(a, b)

def cutopt(start, end, new):
    if start in s: cut(start, end, new)

def fix_app(h):
    h = h.replace('localStorage.gos||', 'localStorage.fpad||').replace("localStorage.gos ||", "localStorage.fpad ||")
    h = h.replace("'gos_notes'", "'fp_notes'").replace("'gos_photos'", "'fp_photos'")
    return h
def recode(m):
    pre, b, post = m.group(1), m.group(2), m.group(3)
    try: h = base64.b64decode(b).decode('utf8')
    except Exception: return m.group(0)
    h2 = fix_app(h)
    if h2 == h: return m.group(0)
    return pre + base64.b64encode(h2.encode()).decode() + post
s = re.sub(r"((?:SRC\.[a-z]+=|'[a-z]+': )')(PC[A-Za-z0-9+/=]{1000,})(')", recode, s)

# ---------- cabecera ----------
R('<link rel="manifest" href="/gos.webmanifest">', '<link rel="manifest" href="/futurepad.webmanifest">')
R('<meta name="apple-mobile-web-app-title" content="Graphical OS">', '<meta name="apple-mobile-web-app-title" content="Futurepad">')
R('<meta name="theme-color" content="#05060b">', '<meta name="theme-color" content="#060a1c">')
R('<title>Graphical OS</title>', '<title>Futurepad</title>')
s = re.sub(r'<link rel="icon" type="image/png" href="data:image/png;base64,[A-Za-z0-9+/=]+">', '<link rel="icon" type="image/png" href="' + LOGO + '">', s, count=1)
s = re.sub(r'<link rel="apple-touch-icon" href="data:image/png;base64,[A-Za-z0-9+/=]+">', '<link rel="apple-touch-icon" href="' + LOGO + '">', s, count=1)
s = re.sub(r'<img class="boot-logo" alt="Graphical OS" src="data:image/webp;base64,[A-Za-z0-9+/=]+">', '<img class="boot-logo" alt="Futurepad" src="' + ROUND + '" style="mix-blend-mode:normal;-webkit-mask-image:none;mask-image:none;border-radius:50%;width:170px;height:170px;filter:drop-shadow(0 0 34px rgba(90,170,255,.45))">', s, count=1)
R('letter-spacing:.5px">Graphical OS</div>', 'letter-spacing:.5px">Futurepad</div>')

# ---------- CSS ----------
css = open(HERE+'fp.css').read().replace('#home.in~#hb{display:none}', '#hb{display:none}#app.show~#hb{display:block}#appll.show~#hb{display:block}')
i = s.index('</style></head>')
s = s[:i] + css + ':root{--fpwall:url(' + WALL + ')}\n' + s[i:]

# ---------- HTML ----------
cut('<div id="home">', '<div id="dock" class="glass rf"></div></div>', '<div id="home"><div id="pages"><div id="strip"></div></div><div id="dots"></div><div id="dock" class="glass rf"></div></div>')
cutopt('<div id="cc" class="glass rf">', '<div id="nl"></div>\n  </div>', '<div id="cc"></div>\n  <div id="ncp"><div class="nt-t" id="nct"></div><div class="nt-d" id="ncd"></div><div class="nt-h"><span>Notificaciones</span><button id="ncclr">Borrar todo</button></div><div id="ncl"></div><div class="grab"></div></div>')
Ropt('<div id="sb"><span id="sbt"></span><span>Wi‑Fi<span class="bat"><i></i></span></span></div>', '<div id="sb"><span id="sbl"><span id="sbt"></span><span id="sbd"></span></span><span id="sbr"><span id="sbw"></span><span id="sbp">100%</span><span class="bat"><i></i></span></span></div>')

# ---------- claves propias (no se mezcla con Graphical OS en el mismo navegador) ----------
s = s.replace('localStorage.gos=', 'localStorage.fpad=').replace('localStorage.gos||', 'localStorage.fpad||')
s = s.replace("JSON.parse(localStorage.gos||'{}')", "JSON.parse(localStorage.fpad||'{}')")
s = s.replace("'gos_", "'fp_").replace('localStorage.gosn', 'localStorage.fpn').replace("'gosn'", "'fpn'")
R("const PER=['ga_sess_base','gbank_remote_account_id','gos',", "const PER=['ga_sess_base','gbank_remote_account_id','fpad',")
R("let nm='Usuario';try{const c=JSON.parse(g('gos')||'{}');", "let nm='Usuario';try{const c=JSON.parse(g('fpad')||'{}');")
R("const cfg=Object.assign({theme:'dark',acc:'#7aa7ff',wall:-1,wallImg:'/walls/gos.jpg',lock:-1,lockImg:'/walls/gos.jpg',rf:false,br:100,wifi:true,bt:true,air:false},S);",
  "const cfg=Object.assign({theme:'dark',acc:'#7aa7ff',wall:-1,wallImg:'/fp-walls/7.jpg',lock:-1,lockImg:'/fp-walls/7.jpg',rf:false,br:100,wifi:true,bt:true,air:false,vol:80},S);")

# ---------- fondo por defecto: olas azules ----------
R("const r=document.documentElement,w=WALLS[cfg.wall]||WALLS[0],ws=$('#wall').style,wimg=cfg.wall<0&&cfg.wallImg;",
  "const r=document.documentElement,w=WALLS[Math.max(0,cfg.wall-1)]||WALLS[0],ws=$('#wall').style,wimg=cfg.wall<0&&cfg.wallImg;$('#wall').classList.toggle('fpw',cfg.wall===0);")
R("$('#br').value=cfg.br;\n}", "$('#br').value=cfg.br;if(typeof paintCC==='function')paintCC();\n}")
R("$('#lock').style.background=(cfg.lock<0&&cfg.lockImg)?'url('+cfg.lockImg+') center/cover':LOCKS[Math.max(0,cfg.lock)];",
  "$('#lock').style.background=(cfg.lock<0&&cfg.lockImg)?'url('+cfg.lockImg+') center/cover':cfg.lock===0?'var(--fpwall) center/cover':LOCKS[Math.max(0,cfg.lock-1)];")
# en Ajustes: el primer fondo es el de Futurepad
R("WALLS.forEach((w,k)=>{const i=document.createElement('i');i.style.background='linear-gradient(135deg,'+w[1]+','+w[2]+')';i.onclick=()=>{cfg.wall=k;apply();save();ui()};b.querySelector('#wp').appendChild(i)});",
  "[null].concat(WALLS).forEach((w,k)=>{const i=document.createElement('i');i.style.background=w?'linear-gradient(135deg,'+w[1]+','+w[2]+')':'var(--fpwall) center/cover';i.onclick=()=>{cfg.wall=k;apply();save();ui()};b.querySelector('#wp').appendChild(i)});")
R("LOCKS.forEach((g,k)=>{const i=document.createElement('i');i.style.background=g;i.onclick=()=>{cfg.lock=k;apply();save();ui()};b.querySelector('#lp').appendChild(i)});",
  "[null].concat(LOCKS).forEach((g,k)=>{const i=document.createElement('i');i.style.background=g||'var(--fpwall) center/cover';i.onclick=()=>{cfg.lock=k;apply();save();ui()};b.querySelector('#lp').appendChild(i)});")

# ---------- selector de fondos nuevo (olas, 6 fotos, colores y foto propia) ----------
R("""    b.querySelectorAll('#wp i').forEach((x,i)=>x.classList.toggle('on',i===cfg.wall));
    b.querySelectorAll('#lp i').forEach((x,i)=>x.classList.toggle('on',i===cfg.lock));
    [['#bgfw',cfg.wall<0&&cfg.wallImg],['#bgfl',cfg.lock<0&&cfg.lockImg]].forEach(([q,im])=>{const x=b.querySelector(q);if(!x)return;x.classList.toggle('on',!!im);x.style.backgroundImage=im?'url('+im+')':'';x.textContent=im?'':'Foto'});""",
  """    [['#wp','home'],['#lp','lock']].forEach(([q,t])=>{const x=b.querySelector(q+' i');if(x)x.style.background=curBg(t)});""")
cut("  [null].concat(WALLS).forEach((w,k)=>{const i=document.createElement('i');", "b.querySelector('#wp').append(mkPh('home'));b.querySelector('#lp').append(mkPh('lock'));",
  """  [['#wp','home'],['#lp','lock']].forEach(([q,t])=>{const c=b.querySelector(q);c.className='wpcur';c.innerHTML='<i></i><button>Cambiar</button>';c.onclick=()=>wallPicker(t,ui)});""")
R("try{src=await shrinkBg(src)}catch(e){notify('Fondo','No se ha podido usar esa imagen');return}", "if(!isFpw(src))try{src=await shrinkBg(src)}catch(e){notify('Fondo','No se ha podido usar esa imagen');return}")
R("const k=Math.min(1,900/Math.max(im.width,im.height))", "const k=Math.min(1,1600/Math.max(im.width,im.height))")
R("ok(c.toDataURL('image/jpeg',.78))", "ok(c.toDataURL('image/jpeg',.8))")
R("""<img src="'+IMG.logo+'" style="width:54px;height:54px;border-radius:14px">""", """<img src="'+IMG.logo+'" style="width:64px;height:64px;border-radius:50%;filter:drop-shadow(0 0 12px rgba(90,170,255,.4))">""")

# ---------- barra de estado con fecha ----------
R("$('#ld').textContent=ds+(cfg.user?' · '+cfg.user:'');","$('#ld').textContent=ds.charAt(0).toUpperCase()+ds.slice(1)+(cfg.user?' · '+cfg.user:'');")
R("['#sbt','#lt'].forEach(s=>$(s).textContent=t);",
  "['#sbt','#lt'].forEach(s=>$(s).textContent=t);{const cap=x=>x.charAt(0).toUpperCase()+x.slice(1).replace('.','');const sd=$('#sbd');if(sd)sd.textContent=cap(d.toLocaleDateString('es-ES',{weekday:'short'}))+', '+d.getDate()+' '+cap(d.toLocaleDateString('es-ES',{month:'short'}))}")

# ---------- iconos y apps nuevas ----------
i = s.index('const SRC={')
s = s[:i] + 'const FPI=' + json.dumps(ICONS) + ';\nconst FPLOGO="' + ROUND + '";\n' + s[i:]
og_b64 = lambda k: re.search(r'const %s = "([A-Za-z0-9+/=]+)"' % k, og).group(1)
i = s.index("SRC.paleocraft='")
s = s[:i] + "SRC.writeg='" + og_b64('WRITEG_HTML_B64') + "';\nSRC.pdfvisual='" + og_b64('PDFVISUAL_HTML_B64') + "';\n" + s[i:]
i = s.index('/* apps web (iframes) y puente con Supabase */')
s = s[:i] + open(HERE+'fp_apps.js').read() + '\n' + open(HERE+'fp_walls.js').read() + '\n' + s[i:]
R("a.url?urlApp(a,w):a.w?webApp(id,w.querySelector('.ab')):B[id](w.querySelector('.ab'));w.className=a.w||a.url?'show web':'show';cur=id;",
  "a.url?urlApp(a,w):a.w?webApp(id,w.querySelector('.ab')):B[id](w.querySelector('.ab'));w.className=a.w||a.url?'show web':'show';cur=id;fpRecent(id);cc(false);ncp(false);save();")

# ---------- pantalla de inicio nueva ----------
cut('/* pantalla de inicio: páginas, dock, cajón de apps, quitar y mover apps */', "$('#dwb').onclick=openDrawer;", open(HERE+'fp_home.js').read())

# ---------- avisos: No molestar y centro de notificaciones ----------
# (No molestar: los avisos salen igual pero sin sonido; ya viene así de Graphical OS)
cutopt('function renderNT(){\n  $(\'#nl\')', "const c=$('#nc');if(c)c.onclick=()=>{NT.length=0;renderNT();$('#bn').classList.remove('on')};\n}",
  "function renderNT(){\n  const l=$('#ncl');if(!l)return;\n  const ico=t=>{const a=APPS.find(x=>x.img&&(x.n===t||String(t).indexOf(x.n)===0));return '<img src=\"'+(a?a.img:IMG.logo)+'\" alt=\"\">'};\n  l.innerHTML=NT.length?NT.slice(0,60).map(n=>'<div class=\"n glass\">'+ico(n.t)+'<div class=\"tx\"><b>'+esc(n.t)+'</b>'+esc(n.m)+'</div><small>'+n.h+'</small></div>').join(''):'<p class=\"nc-empty\">No hay notificaciones</p>';\n  const c=$('#ncclr');if(c)c.style.visibility=NT.length?'':'hidden';\n}")

# ---------- centro de control nuevo ----------
if '/*GOSCSS-START*/' in s:
    cut('/*GOSCSS-START*/', '/*GOSCSS-END*/\n', '')
if '/*GOSCC-START*/' in s:
    cut('/*GOSCC-START*/', '/*GOSCC-END*/', open(HERE+'fp_cc.js').read())
else:
    cut("$('#lk').onclick=()=>{cc(false);closeApp();L.classList.remove('gone');$('#home').classList.remove('in')};", "$('#br').oninput=e=>{cfg.br=+e.target.value;apply();save()};",
        open(HERE+'fp_cc.js').read())

# ---------- sincronizar TODO con la cuenta Ga (hueco propio de Futurepad) ----------
R("const SYNC_KIND='gos';", "const SYNC_KIND='fp';")
R("const snap=()=>({theme:cfg.theme,", "const fpPhotos=()=>{const l=LS.get('fp_photos',[]);let n=0;return l.filter(p=>(n+=(p.src||'').length)<2200000)};\nconst snap=()=>({ccOrder:cfg.ccOrder||null,folders:cfg.folders||{},pin:cfg.pin||null,wgs:cfg.wgs,fpWg:cfg.fpWg,recent:cfg.recent,wx:cfg.wx||null,eng:cfg.eng||null,vol:cfg.vol,dnd:!!cfg.dnd,silent:!!cfg.silent,wifi:cfg.wifi,bt:cfg.bt,air:cfg.air,photos:fpPhotos(),theme:cfg.theme,")
R("const nts=d.notes;delete d.notes;if(Array.isArray(nts))LS.set('fp_notes',nts);",
  "const nts=d.notes;delete d.notes;if(Array.isArray(nts))LS.set('fp_notes',nts);\n      const phs=d.photos;delete d.photos;if(Array.isArray(phs)&&(phs.length||!first))try{localStorage.setItem('fp_photos',JSON.stringify(phs))}catch(x){}\n      if(d.pin===null)delete cfg.pin;if(d.ccOrder===null)delete d.ccOrder;")
R("if(k==='gos_notes')try{queueSync()}catch(x){}", "if(k==='fp_notes'||k==='fp_photos')try{queueSync()}catch(x){}") if "if(k==='gos_notes')" in s else None
if "if(k==='fp_notes')try{queueSync()}catch(x){}" in s:
    R("if(k==='fp_notes')try{queueSync()}catch(x){}", "if(k==='fp_notes'||k==='fp_photos')try{queueSync()}catch(x){}")

# ---------- textos ----------
R("<b>Graphical OS</b><br><span style=\"color:var(--sub);font-size:14px\">Versión 2.00 · Ga Corporation</span>", "<b>Futurepad</b><br><span style=\"color:var(--sub);font-size:14px\">Versión 2.00 · Ga Corporation</span>")
R("sy.innerHTML='<div class=\"sth\">Sistema</div><div style=\"color:var(--sub);font-size:14px;margin-bottom:12px\">Instala Graphical OS como aplicación en tu móvil o tablet Android, con avisos y tonos propios aunque esté cerrada. Lo de dentro se actualiza solo.</div><a href=\"/descargas/GraphicalOS.apk\" download=\"Graphical OS.apk\" style=\"display:flex;align-items:center;justify-content:center;height:46px;border-radius:23px;background:var(--acc,#7aa7ff);color:#fff;font-weight:600;text-decoration:none\">Descargar APK</a>';",
  "sy.innerHTML='<div class=\"sth\">Sistema</div><div style=\"color:var(--sub);font-size:14px;margin-bottom:12px\">Instala Futurepad como aplicación en tu tablet Android, con avisos y tonos propios aunque esté cerrada. Lo de dentro se actualiza solo.</div><a href=\"/descargas/Futurepad.apk\" download=\"Futurepad.apk\" style=\"display:flex;align-items:center;justify-content:center;height:46px;border-radius:23px;background:var(--acc,#7aa7ff);color:#fff;font-weight:600;text-decoration:none\">Descargar APK</a>';")
s = s.replace('Graphical OS', 'Futurepad')   # textos que quedan (bienvenida, avisos, tienda...)
s = s.replace("var OS='gos';", "var OS='futurepad';")
R("function ga(){if(OS==='gos'){try{var c=JSON.parse(ls('gos')||'{}');", "function ga(){if(OS==='futurepad'){try{var c=JSON.parse(ls('fpad')||'{}');")
R("if(OS==='gos'){var a=document.querySelector('#app.show .ah');", "if(OS==='futurepad'){var a=document.querySelector('#app.show .ah');")
R("try{if(OS!=='openg'&&OS!=='gos'&&window.top!==window)return}", "try{if(OS!=='openg'&&OS!=='futurepad'&&window.top!==window)return}")
R("const OS = 'gos', SBU =", "const OS = 'fp', SBU =")
R("(OS === 'openg' ? 'OpenG' : 'Futurepad')", "(OS === 'openg' ? 'OpenG' : 'Futurepad')")
open(OUT, 'w').write(s)
print('ok', len(s))
