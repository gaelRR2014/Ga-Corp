# Leer y guardar las apps que van dentro de Graphical OS y OpenG (en base64).
# Ejemplo: import emb; h=emb.get(emb.G,'llamadas'); ...; emb.put(emb.G,'llamadas',h)
# leer/escribir apps incrustadas (base64) en graphicalos.html y openg.html
import re,base64
import os
_R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
G=os.path.join(_R,'graphicalos.html'); O=os.path.join(_R,'openg.html')
def _find(path,app):
    s=open(path).read()
    if path==G: m=re.search(r"(SRC\.%s\s*=\s*['\"])([A-Za-z0-9+/=]+)(['\"])"%app,s) or re.search(r"(['\"]?%s['\"]?\s*:\s*['\"])([A-Za-z0-9+/=]{200,})(['\"])"%app,s)
    else: m=re.search(r"(const %s_HTML_B64\s*=\s*\")([A-Za-z0-9+/=]+)(\")"%app.upper(),s)
    return s,m
def get(path,app):
    s,m=_find(path,app); return base64.b64decode(m.group(2)).decode('utf-8')
def put(path,app,html):
    s,m=_find(path,app); b=base64.b64encode(html.encode('utf-8')).decode()
    s=s[:m.start(2)]+b+s[m.end(2):]; open(path,'w').write(s)
