# Copia switch_anim.js dentro de cambio.html, entre las marcas SWA.
import os, re
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(R))
js = open(os.path.join(R, 'switch_anim.js'), encoding='utf-8').read()
p = os.path.join(ROOT, 'cambio.html'); h = open(p, encoding='utf-8').read()
a, b = '<script type="text/plain" id="swa">/*SWA*/', '/*SWA-FIN*/</script>'
i, j = h.index(a) + len(a), h.index(b)
h = h[:i] + '\n' + js.replace('</script', '<\\/script') + '\n' + h[j:]
open(p, 'w', encoding='utf-8').write(h); print('cambio.html: animaciones copiadas')
