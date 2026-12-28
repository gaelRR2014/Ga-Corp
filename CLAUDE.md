# Ga Corporation: guía para Claude

Este repositorio es de **Gael**. Aquí trabajan **dos cuentas de Claude**: la de casa y la del insti. Las dos se coordinan con este archivo y con `CAMBIOS.md`.

## Antes de empezar (siempre)

1. Haz `git pull` para tener lo último. Puede que la otra cuenta haya subido cosas.
2. Lee `CAMBIOS.md` de arriba abajo, por lo menos las últimas entradas.
3. Si vas a tocar algo que la otra cuenta dejó a medias, apunta en `CAMBIOS.md` que lo continúas.

## Normas de Gael (obligatorias)

- Háblale en **español**, con frases cortas y sencillas.
- **No uses emojis en Graphical OS.**
- **No le pidas pegar claves ni contraseñas.** Los secretos (Discord, TURN...) solo van en Supabase, y los pone él.
- Confírmale las cosas antes de dar algo por hecho.
- Antes de un cambio o una mejora importante que tenga varias opciones, **hazle preguntas**.
- **Solo sube cambios a GitHub cuando te diga "súbelo"** (o "sí" o "claro" a "¿Lo subo?"). Si te dice "súbelo sin preguntar", sí puedes.
- Los **SQL se ejecutan al momento** en Supabase, y además se le mandan a Gael por si falla el sistema al subir.
- Al subir, **sustituye las versiones antiguas por las nuevas** y comprueba que no haya archivos repetidos. Si hay repetidos, deja el más reciente y borra el otro.
- No guardes nunca códigos de admin ni el código de confirmación del terminal, ni en el repositorio ni en ningún otro sitio.
- Los mensajes de Discord los manda él. Enséñaselos primero.

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| `openg.html` | **OpenG**, el sistema de escritorio. Web: `/openg` y `/` |
| `graphicalos.html` | **Graphical OS**, el sistema para móvil. Web: `/gos` |
| `futurepad.html` | **Futurepad**, el sistema para tablet. Web: `/futurepad` y `/fp`. **Se construye solo, no lo edites a mano** (mira más abajo) |
| `monitor.html` | Monitor del admin: uso, dinero e interruptor de **mantenimiento** |
| `gaelix.html`, `gamail.html`, `camara.html`, `noticias.html`, `sekhmet.html`, `deadzone.html`, `CodeUP.html`, `Zona_Cero.html` | Webs y apps sueltas |
| `marea-alta.html` | **Marea Alta**, juego battle royale con online (`ma_*` en Supabase). Web: `/marea` |
| `sw.js` | Service worker: notificaciones push y **modo sin conexión** |
| `vercel.json` | Rutas de la web |
| `descargas/` | APKs de OpenG y Graphical OS |
| `fp-walls/` | Fondos de Futurepad |
| `herramientas/futurepad/` | Archivos con los que se construye Futurepad |
| `herramientas/comun/` | Trozos de código que comparten los tres sistemas, y `emb.py` |

### Apps dentro de los sistemas

Muchas apps (Chat, Llamadas, Paleocraft, Geo Rush...) van **dentro** de `graphicalos.html` y `openg.html` como HTML en base64:

- En Graphical OS: `SRC.llamadas='...'`
- En OpenG: `const LLAMADAS_HTML_B64="..."`

Para cambiarlas, usa `herramientas/comun/emb.py`. Lee el HTML, cámbialo y guárdalo **en los dos sistemas**:

```python
import sys; sys.path.insert(0, 'herramientas/comun'); import emb
for f in (emb.G, emb.O):
    h = emb.get(f, 'llamadas')
    h = h.replace('antes', 'después')
    emb.put(f, 'llamadas', h)
```

### Construir Futurepad

Futurepad se construye a partir de `graphicalos.html`, `openg.html` y `herramientas/futurepad/*`:

```
python3 herramientas/futurepad/fp_build.py
```

- Si cambias Graphical OS u OpenG, vuelve a construir Futurepad para que también le lleguen los cambios.
- Si el build falla en un `R(...)` o un `cut(...)`, es que el texto que busca ha cambiado en `graphicalos.html`. Hay que arreglar ese reemplazo en `fp_build.py`.
- Lo propio de Futurepad (inicio, widgets, carpetas, centro de control y fondos) está en `fp_home.js`, `fp_cc.js`, `fp_walls.js`, `fp_apps.js` y `fp.css`.
- Graphical OS usa el mismo centro de control que Futurepad. Está copiado dentro de `graphicalos.html` entre las marcas `GOSCC` y `GOSCSS` (origen: `herramientas/comun/gos_cc.js` y `cc.css`). Si cambias `fp_cc.js`, cámbialo también ahí.

## Publicar

- **Vercel** publica solo cada vez que se sube algo a `main` (proyecto `ga-corporation`). Suele tardar menos de un minuto.
- Después de subir, comprueba en Vercel que el último despliegue está en **READY**.
- Antes de subir, comprueba el JavaScript de cada `<script>` con `node --check` y busca archivos repetidos:
  - `git ls-files | tr 'A-Z' 'a-z' | sed 's/\.[^.]*$//' | sort | uniq -d`
  - El nombre `openg` (de `openg.html` y `openg.webmanifest`) y `futurepad` (de `futurepad.html` y `futurepad.webmanifest`) salen repetidos a propósito. No son un problema.
- Firma los commits con el nombre de la cuenta en el mensaje, por ejemplo: `(cuenta del insti)`.

## Base de datos (Supabase)

- Proyecto **"Gael OS"** (`aaclovaunhpikwfnvcvv`).
- Las webs usan la clave pública (publishable). La de servicio no se usa nunca en el navegador.
- Casi todo va por funciones RPC:
  - `ga_*`: cuentas Ga y guardado.
  - `chat_*`: Chat.
  - `gp_*`: Llamadas.
  - `glx_*`: Gaelix.
  - `admin_*`: panel de admin. Necesitan el token del admin.
- Funciones edge:
  - `ga-push`: notificaciones.
  - `ga-turn`: servidores TURN para Llamadas. Ahora usa ExpressTURN con los secretos `TURN_USER`, `TURN_PASS` y `TURN_URLS` (ya puestos por Gael).
  - Además hay funciones de Discord.
- Antes de cambiar una tabla, mira cómo está ahora.

## Mantenimiento

Hay una pantalla de mantenimiento para los tres sistemas. Mientras está encendida, solo entra el admin principal, y él ve un aviso naranja abajo.

- **Desde el monitor** (`/monitor.html`), en la sección "Mantenimiento".
- **Desde Supabase (SQL)**, si Gael te lo pide:

```sql
-- encender
update ga_maintenance set is_on = true, msg = 'Estamos mejorando el sistema.', until_txt = 'a las 18:00', updated_at = now(), updated_by = 'Claude' where id = 1;
-- apagar
update ga_maintenance set is_on = false, updated_at = now(), updated_by = 'Claude' where id = 1;
```

La columna `systems` dice a qué sistemas afecta: `'openg'`, `'gos'` o `'futurepad'`.

## Sin conexión

`sw.js` guarda una copia de cada sistema cuando se abre con internet.

- Sin internet funcionan las apps que no usan Supabase: Geo Rush, Paleocraft, Notas, Calculadora, Reloj, Calendario, Galería, Archivos y Ajustes.
- La lista de apps que **necesitan** internet está en `herramientas/comun/offline_snip.js`, que va copiado dentro de `graphicalos.html` y `openg.html`.
- Si añades una app que usa Supabase, ponla también en esa lista.

## Cómo probar

- Sirve la carpeta con `python3 -m http.server` y abre las páginas con Playwright y Chrome.
- Simula Supabase con rutas falsas (`page.route`) si no hay red.
- Prueba en horizontal (1280x800) y en vertical (800x1280 en tablet, 412x860 en móvil).
- Hazle fotos de cómo va quedando y mándaselas a Gael.
