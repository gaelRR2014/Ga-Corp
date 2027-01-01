# Copia las animaciones de cambio (switch_anim.js) y el cambio con un toque (switch_now.js)
# dentro de cambio.html (marcas SWA) y de graphicalos.html y openg.html (marcas GASWITCH).
# También el Navegador con Chromium (nb_native.js, marcas GANB) y el personaje de GaBot Pro (gabot_pet.js, marcas GAPET).
# Después hay que construir Futurepad: python3 herramientas/futurepad/fp_build.py
import os
R = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(R))
rd = lambda n: open(os.path.join(R, n), encoding='utf-8').read().strip()
anim, now, nbn, pet = rd('switch_anim.js'), rd('switch_now.js'), rd('nb_native.js'), rd('gabot_pet.js')
def put(f, a, b, txt):
    p = os.path.join(ROOT, f); h = open(p, encoding='utf-8').read()
    i, j = h.index(a) + len(a), h.index(b)
    h = h[:i] + '\n' + txt.replace('</script', '<\\/script') + '\n' + h[j:]
    open(p, 'w', encoding='utf-8').write(h); print(f, 'ok')
put('cambio.html', '<script type="text/plain" id="swa">/*SWA*/', '/*SWA-FIN*/</script>', anim)
for f in ('graphicalos.html', 'openg.html'):
    put(f, '/*GASWITCH*/', '/*GASWITCH-FIN*/', anim + '\n' + now)
    put(f, '/*GANB*/', '/*GANB-FIN*/', nbn)
    put(f, '/*GAPET*/', '/*GAPET-FIN*/', pet)
