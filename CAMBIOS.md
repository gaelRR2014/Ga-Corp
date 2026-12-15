# Cambios

Aquí se apunta cada cambio, **el más nuevo arriba**. Así las dos cuentas de Claude (casa e insti) saben qué ha hecho la otra.

Formato:

```
## AAAA-MM-DD · Cuenta de casa | Cuenta del insti
- Qué se ha cambiado (archivo o sistema)
- Qué se ha subido y qué no
- Qué queda pendiente
```

---

## 2026-12-15 (noche) · Cuenta de casa
- **Llamadas**: la función `ga-turn` ya da servidores TURN de **ExpressTURN** (gratis). Usa los secretos `TURN_USER`, `TURN_PASS` y `TURN_URLS` (`free.expressturn.com:3478`), que Gael ya ha puesto en Supabase. Comprobado: funciona.
- Ya no hace falta metered.ca ni Cloudflare (la función los sigue aceptando si algún día se ponen).

## 2026-12-15 · Cuenta de casa
- **Coordinación**:
  - Nuevos `CLAUDE.md` (normas y cómo está montado todo) y `CAMBIOS.md`.
  - Los archivos para construir Futurepad están ahora en `herramientas/futurepad/`. Antes solo los tenía la cuenta de casa.
  - `herramientas/comun/emb.py` sirve para editar las apps que van dentro de los sistemas.
- **Mantenimiento**:
  - Nueva tabla `ga_maintenance` y funciones `ga_maint_status`, `admin_maint_get` y `admin_maint_set`. El SQL ya está aplicado en Supabase.
  - Interruptor en el monitor y pantalla de mantenimiento en los tres sistemas. El admin principal puede seguir entrando.
- Subido a GitHub: sí (cuando Gael dijo "súbelo").

## 2026-12-15 · Cuenta de casa
- **Sin conexión** en OpenG (1.84), Graphical OS (1.57) y Futurepad:
  - `sw.js` guarda copia de los sistemas.
  - Aviso de "Sin conexión" y apps que necesitan internet bloqueadas con un mensaje.
  - Lo que se cambia sin internet se sube al volver la conexión (ganan los cambios del aparato).
  - En OpenG se puede desbloquear sin internet si antes se ha entrado con internet en ese aparato.
- **Llamadas**:
  - La respuesta se reenvía si se pierde, y hay reintento con reinicio de red.
  - Nueva función edge `ga-turn`.
  - Hecho después con ExpressTURN (mira la entrada de arriba).
- **Futurepad 1.3**:
  - Centro de control más pequeño, que se edita manteniendo pulsado y arrastrando, con "Deshacer" al quitar un control.
  - Arreglado: al editar desaparecían la mitad de los controles.
  - Los huecos de las apps son cuadrados.
- Subido: sí.

## 2026-12-14 · Cuenta de casa
- **Futurepad 1.2**: 6 fondos nuevos (`fp-walls/`), fondo propio para inicio y bloqueo, logo nuevo, centro de control editable, mover varias apps a la vez y cambiar de página llevando la app al borde.
- **Futurepad 1.1**: carpetas como en iPad.
- **Futurepad 1.0**: sistema para tablet con estilo de cristal líquido, construido a partir de Graphical OS y OpenG.

## Pendiente de antes
- Gael tiene que probar Paleocraft en los ordenadores del insti. Si sale el aviso de WebGL, hay que mandar una foto de `chrome://gpu`.
- Cambiar en Supabase la plantilla del correo "Confirm signup" para que use `{{ .Token }}`.
- Puede que más adelante se haga una APK de Futurepad.
