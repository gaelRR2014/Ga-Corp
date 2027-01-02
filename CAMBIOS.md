# Cambios

Aquí se apunta cada cambio, **el más nuevo arriba**. Así las dos cuentas de Claude (casa e insti) saben qué ha hecho la otra.

Formato:

```
## AAAA-MM-DD · Cuenta de casa | Cuenta del insti
- Qué se ha cambiado (archivo o sistema)
- Qué se ha subido y qué no
- Qué queda pendiente
```

## 2027-01-02 (11) · Cuenta de casa
- Nuevo juego en la Ga Store: **Furia 27** (fútbol 3D, de IGames). Archivo `furia27.html` (el que mandó Gael, sin cambios) y logo `furia27-logo.png`.
- Graphical OS, Futurepad y OpenG: entrada en la tienda (Juegos · Fútbol · IGames), se abre en su ventana, carpeta IGames, en horizontal en GOS/FP, y el personaje de GaBot Pro se esconde mientras se juega.
- Subido.

## 2027-01-02 (10) · Cuenta de casa
- APK 2.06: las apps de Android salen aunque el sistema no sea la pantalla de inicio predeterminada (`androidApps`, `androidIcon` y `openAndroidApp` ya no miran `isDefaultHome`). Nuevo `openAndroidAppWin(p, a, x, y, w, h)`: abre la app en ventana flotante de Android en ese hueco (`ActivityOptions.setLaunchBounds` + modo freeform). `androidFreeform()` dice si la tablet tiene ventanas flotantes y `openDevSettings()` abre Opciones de desarrollador.
- Android no deja meter apps de otros dentro de nuestra ventana: por eso se usa la ventana flotante (Gael lo ha elegido). Si la tablet no tiene ventanas flotantes, salen a pantalla completa y se avisa una vez.
- Graphical OS y Futurepad: la ventana flotante ocupa la pantalla del sistema, debajo de la barra de arriba.
- OpenG: apps de Android como iconos sueltos en el escritorio (doble toque = ventana flotante centrada). Clic derecho: Quitar del escritorio; en Ajustes > Sistema (APK) "Volver a ponerlas".
- Webs de la Ga Store: ahora se abren en el Navegador de cada sistema (pestaña nueva). En la web, las que no se dejan meter dentro (YouTube, Gmail...) siguen como antes.
- Subido.

## 2027-01-02 (9) · Cuenta de casa
- GaBot (GOS, OpenG y Futurepad), plan Gratis: ya no se puede poner clave de Gemini ni elegir modelo (se esconden en Ajustes y no se guardan). Los textos ya no dicen "añade tu clave": dicen que cambies al plan Simple o Pro.
- GaBot Pro fuera del sistema:
  - Windows 1.3.1: si el personaje está activado, al apagar OpenG solo se cierra OpenG y el personaje se queda. Hay un icono junto al reloj (Abrir OpenG, Quitar el personaje, Salir). Al encender el ordenador sale solo el personaje (`--solo-personaje`), o OpenG si está elegido "abrir al encender".
  - Ajustes de GaBot Pro: avisos más claros (hay que marcar "Fuera del sistema"; con una APK antigua pide la 2.05; si el permiso de Accesibilidad sale en gris, cómo permitir ajustes restringidos).
- Discord: el canal viejo #clave-aip-gabot se deja como está (lo ha dicho Gael).
- Subido.

## 2027-01-02 (8) · Cuenta de casa
- GaBot Pro fuera del sistema. En GaBot > Ajustes > GaBot Pro hay una casilla nueva (solo sale dentro de la APK o del .exe).
- Android (APK 2.05): servicio de accesibilidad `GaAccess.java` (+ `res/xml/ga_access.xml`). El personaje flota encima de cualquier app (ventana de accesibilidad, no hace falta otro permiso), se arrastra, se duerme y abre un chat. Con Gemini usa las apps: ver la pantalla (lista de elementos + foto con números en Android 11+), pulsar, escribir, bajar, abrir apps, atrás e inicio. Puente: `GaAndroid.petOutside(json)`, `petPerms()`, `openAccessSettings()`. Gael tiene que encender "GaBot Pro (…)" en Accesibilidad.
- Windows (1.3.0): `windows/pet.js`, `gabot-pet.html`, `petpre.js`. Ventana transparente siempre encima, deja pasar los clics, sigue el cursor (siempre / cada 10 s / no), se queda aunque se cierre OpenG. Usa el ordenador: foto de pantalla con cuadrícula 0-1000, ratón, teclado, rueda y abrir programas (PowerShell). Puente: `GaWindows.petOutside(cfg)`.
- `gabot_pet.js`: `syncOut()` manda personaje, clave, modelo y seguimiento a la app; el personaje de la web se esconde mientras está fuera.
- Pagar, comprar, borrar, desinstalar, apagar o cerrar sesión: pide confirmación en el chat.
- Probado con puentes falsos (no se puede probar Android ni Windows de verdad aquí).
- Subido.

## 2027-01-02 (7) · Cuenta de casa
- Navegador (GOS/FP) en la APK: las webs salían en negro. Al abrir una web se ponía `position:relative` en la pestaña (`.crview`), que se quedaba con alto 0, y la WebView de Chromium no se enseñaba. Quitado.
- Subido.

## 2027-01-02 (6) · Cuenta de casa
- Navegador (GOS/FP): ocupa toda la ventana de la app, sin el título "Navegador" ni márgenes (clase `crapp` en `#app`, puesta después de abrir porque `openApp` cambia la clase de la ventana).
- Subido.

## 2027-01-02 (5) · Cuenta de casa
- **Navegador de Graphical OS y Futurepad nuevo, estilo Chrome** (`B.browser` en `graphicalos.html`, clases `.cr*`): barra con atrás, adelante, barra de direcciones (con recargar), contador de pestañas y menú ⋮. Pantalla de inicio con el nombre del buscador, buscador grande, accesos directos con icono de la web (se añaden con "Añadir" y se quitan manteniendo pulsado; `cfg.brSites`) y "Recientes" (`cfg.brHist`). Pestañas (también de incógnito) con vista de tarjetas. Menú: nueva pestaña, incógnito, historial, borrar historial, cambiar buscador y abrir fuera.
  - En la APK sigue con Chromium de verdad (`gaNB`); en la web, con marco.
- Subido.

## 2027-01-02 (4) · Cuenta de casa
- GaBot y el personaje: si Google da 500/502/503/504 ("mucha demanda"), sale el aviso "Ahora mismo Google tiene muchísima gente usando Gemini. Prueba otra vez en un rato." (sin repetir solo: Gael no lo quiere).
- Subido.

## 2027-01-02 (3) · Cuenta de casa
- Personaje: se quedaba en "Mirando la pantalla..." porque la foto (html2canvas en la web) podía tardar muchísimo o no acabar nunca. Ahora la foto tiene un límite de 4 a 6 s: si tarda más, sigue sin foto y, en la web, ya no la intenta más en esa sesión (`h2cSlow`). Cada pregunta a Gemini tiene un límite de 45 s ("Google está tardando mucho").
- Subido.

## 2027-01-02 (2) · Cuenta de casa
- **Modelos de Gemini nuevos**: Google ya no da `gemini-2.5-flash` a usuarios nuevos (404). GaBot: lista con 3.5 Flash-Lite (recomendado), 3.6 Flash y 3.8 Flash; los modelos viejos guardados se cambian solos. Simple usa 3.5 Flash-Lite; Pro, 3.6 Flash.
  - GaBot y el personaje: si Google dice que un modelo ya no está (o no es para esa clave), prueban el que recomienda Google en el mensaje y luego otros, y se acuerdan del que funciona (`gabot_model_ok` y `gabot_model_ok_<plan>`).
- Subido.

## 2027-01-02 · Cuenta de casa
- GaBot > Ajustes: botón **"Probar clave"** (pregunta a Google con `GET /v1beta/models` si la clave funciona). Al guardar, la clave se limpia de espacios y comillas.
- Personaje: usa primero la clave de GaBot de ese sistema y, si Google la rechaza, prueba con la guardada en la cuenta (`gabot_get_key`). El aviso dice cuál falla: la tuya, las dos, o que en ese sistema no has puesto ninguna.
- Subido.

## 2027-01-01 (7) · Cuenta de casa
- **Arreglo**: el personaje decía "No he podido contestar" siempre que usaba herramientas. Era `ver_pantalla` con `parameters:{type:'object',properties:{}}` (Gemini no acepta un objeto vacío, y daba 400). Ahora no lleva parámetros. Los errores ya dicen el motivo.
- **Ve la pantalla**: con cada mensaje y después de cada `ver_pantalla` le llega a Gemini una foto de la pantalla, con el número (id) de cada elemento dibujado encima, y la lista de elementos. Solo se manda la foto más nueva. Si Gemini no acepta la foto en ese paso, se repite sin ella.
  - Foto: OpenG para Windows 1.2.0 (`GaWindows.capture`, `webContents.capturePage`), APK 2.04 (`GaAndroid.screenshot`, dibuja la vista con las pestañas del Navegador incluidas) y, en la web, html2canvas de jsDelivr (no ve dentro de los marcos).
- Subido.

## 2027-01-01 (6) · Cuenta de casa
- **El personaje de GaBot Pro usa el sistema por ti** (Gemini con herramientas, en `gabot_pet.js`): `ver_pantalla` (lista de botones, campos y enlaces que se ven en la app abierta, también dentro de sus marcos de la misma web, cada uno con id), `abrir_app`, `cerrar_app`, `pulsar`, `escribir` (con Intro opcional; en listas elige la opción), `buscar` y `desplazar`. Se ve su cursor moviéndose y haciendo clic. Puede cambiar ajustes, buscar en apps, escribir notas, cerrar apps...
  - Seguridad: `pulsar` no deja pagar, transferir, comprar, borrar, restablecer, cerrar sesión... (`RISKY`) si el modelo no pone `confirmado=true`, y el modelo tiene la orden de preguntar antes en el chat.
  - Hasta 12 pasos por orden. Se pasan de vuelta las `thoughtSignature` de Gemini (se reenvía el `content` tal cual). Mientras trabaja, la ventanita se esconde y vuelve al acabar.
  - OpenG: `ogPetApi.close(id)` para cerrar ventanas.
  - Lo que está fuera de la web (apps de Android, webs de otros sitios dentro del Navegador) no lo puede tocar.
- Subido.

## 2027-01-01 (5) · Cuenta de casa
- GaBot: la ventana de Ajustes no cabía en el móvil y no se llegaba a Guardar. Ahora `.modal` tiene `max-height` y se puede bajar, y los botones Cancelar y Guardar se quedan siempre abajo (`position:sticky`). Texto "Eres Pro para siempre" (dueños).
- Subido.

## 2027-01-01 (4) · Cuenta de casa
- **"Elige tu plan" al abrir GaBot**: Gratis (solo respuestas sencillas, sin IA), Simple (5,00 €, Flash-Lite) y Pro (9,99 €, modelo más potente y respuestas más desarrolladas, con personaje). `gaGabotPlan(caja, idGa, abrir)` en `gabot_pet.js`; lo usan `gabotGate` (GOS/FP) e `initGabotOG` (OpenG). Guarda `localStorage.gabot_plan` (y `gabot_plan_choice = 'free'` si elige Gratis). En Ajustes de GaBot sale "Tu plan" con el botón "Cambiar de plan" (`postMessage({type:'gabot-plans'})`).
- **Personaje**: mira al cursor (se gira hacia él e inclina la cabeza). "Seguir el cursor": Siempre, Cada 10 segundos o No (`gabot_pet.follow = 'always' | '10s' | 'no'`). Si le dices "abre Gaelix" (o abre, ejecuta, inicia, ve a...), saca su cursor, va hasta el icono si se ve, hace clic y abre la app. OpenG enseña sus apps con `window.ogPetApi` (porque su código va dentro de una función).
- Subido.

## 2027-01-01 (3) · Cuenta de casa
- **GaBot Pro (9,99 € al mes de G Bank)**: personaje que vive en la pantalla de OpenG, Futurepad y Graphical OS.
  - Supabase: tabla `gabot_pro` y RPC `gabot_pro_until(p_ga)` (los dueños, siempre) y `gabot_pro_pay(p_ga, p_account)` (cobra 9,99 y también alarga GaBot normal).
  - Dentro de GaBot (Ajustes): sección "GaBot Pro" (comprar, encender el personaje, seguir el cursor y elegir entre 10). Guarda `localStorage.gabot_pet = {on, who, follow}` y avisa al sistema con `postMessage({type:'gabot-pet'})`.
  - Personajes: Gasu, Mimi, Kiro, Panda, Shado, Zyron, Flare, Kage, Dex y Bubu. Dibujos de Gael recortados en `gabot-pets/<nombre>.webp` (3x4 de 128 px: fila 1 quieto, 2 andar, 3 hablar, 4 sentado/dormido).
  - `herramientas/comun/gabot_pet.js` (marcas `GAPET`, con `swa_build.py`). En OpenG sigue el cursor, se sienta a los 20 s y se duerme al minuto. En GOS/FP pasea por abajo, se arrastra con el dedo (y cae al suelo) y se duerme al minuto sin tocarlo. Se esconde con juegos abiertos, en el bloqueo, en reposo y al apagar.
  - Al tocarlo se abre una ventanita de chat. Contesta como GaBot (su clave de Gemini y su modelo; si no tiene, la clave de admin de `gabot_get_key`). Se puede minimizar solo mientras escribes: queda el texto y la conversación, y se abre otra vez tocando al personaje.
- Subido.

## 2027-01-01 (2) · Cuenta de casa
- **Navegador con Chromium de verdad** (abre cualquier web, también YouTube, Google, Instagram...), solo en las apps:
  - **OpenG para Windows 1.1.0**: pestañas `<webview>` (`webviewTag`), sesión `persist:nav` (incógnito: `incogN`, sin guardar). Sin puente ni Node en las webs; agente de usuario sin "Electron"; ventanas nuevas en la misma pestaña.
  - **APK 2.03**: una WebView de Android por pestaña, encima del hueco de la pestaña (`root` FrameLayout). Puente: `nbCreate`, `nbLoad`, `nbRect`, `nbShow`, `nbNav`, `nbDestroy`; eventos a la web con `gaNBEvent(id, tipo, a, b)`. El botón Atrás de Android vuelve atrás en la web abierta. En Android las cookies se comparten, así que el incógnito solo no guarda historial.
  - Web: `herramientas/comun/nb_native.js` (`gaNB.create(caja, {incog}, {onUrl, onTitle, onLoading, onNav, onGone})`), copiado en GOS y OpenG (marcas `GANB`) con `swa_build.py`. En la APK, cada 120 ms mira dónde está el hueco (recortado por lo que lo contiene) y si algo lo tapa (5 puntos con `elementFromPoint`); si está tapado o no se ve, esconde la WebView. Si el hueco desaparece, la borra.
  - OpenG (`initBrowser`) y GOS/Futurepad (`B.browser`): si hay `gaNB.mode()`, usan esto; todos los buscadores se abren dentro y no sale el aviso de "se rechazó la conexión". En la web normal sigue el marco de siempre.
- Subido.

## 2027-01-01 · Cuenta de casa
- **OpenG para Windows** (`OpenG-Setup.exe`). Carpeta `windows/` (Electron: `main.js`, `preload.js`, `package.json`, `icon.png`). La construye GitHub con `.github/workflows/windows.yml` cuando cambia `windows/**`, y la sube a la versión (release) **windows** de GitHub: `https://github.com/gaelRR2014/Ga-Corp/releases/download/windows/OpenG-Setup.exe` (no va en `descargas/` porque pesa unos 80 MB).
  - Abre `https://ga-corporation.vercel.app/openg`. Lo de fuera se abre en el navegador. F11 = pantalla completa o ventana. Si la web se cae, se recarga.
  - Puente `window.GaWindows` (`get`, `set`, `quit`, `shutdown`). Ajustes en `ajustes.json` del PC: `fullscreen`, `autostart`, `power` (`close`, `shutdown` o `ask`).
  - OpenG: en Ajustes > Sistema, bloque "App para Windows" (dentro del .exe: pantalla completa, abrir al encender el PC y qué hacer al apagar; fuera: botón de descarga). En la Ga Store, "OpenG para Windows" arriba de Apps (no sale dentro del .exe).
  - Apagar: `gaWinPower()` en `home_ask.js` (lo llama `gaLeaveLauncher`).
  - Sin firma de pago: Windows avisa la primera vez ("Más información > Ejecutar de todas formas").
  - `windows/` está en `.vercelignore`.
- Subido.

## 2026-12-31 (5) · Cuenta de casa
- **"Sin pantalla de bloqueo"** en Ajustes de Graphical OS y Futurepad (interruptor `#nlb`, `cfg.noLock`, se guarda por usuario y en la cuenta). Con él puesto, cada vez que se iba a enseñar el bloqueo (al abrir, al despertar del reposo, al encender) se pasa directo al inicio con `doUnlock()` (MutationObserver sobre `#lock`, antes de que se vea). Si hay PIN o Face ID, tampoco se piden (lo dice el texto del ajuste). OpenG no cambia.
- Subido.

## 2026-12-31 (4) · Cuenta de casa
- **OpenG en negro en la APK** (Gael: todo negro, sin el aviso "No se ha podido iniciar").
  - Causa más probable: una copia de la página guardada a medias (se cortó internet al bajarla). `sw.js` la servía siempre y el script no llegaba a ejecutarse.
  - `sw.js`: `htmlOk()` (la página tiene que acabar en `</html>`). Una copia a medias no se guarda, y si ya hay una, se borra y se baja de nuevo.
  - APK 2.02: `onRenderProcessGone` (si se cae el motor de la web, se vuelve a abrir) y un vigilante: si a los 20 s no está `__ogReady`/`__gosReady`, borra la caché y carga `?ga-fresh=1` (una vez).
- Subido.

## 2026-12-31 (3) · Cuenta de casa
- **Apagar = salir al inicio del aparato** (APK 2.01). Si el sistema es el inicio predeterminado y se apaga (GOS/FP: mantener el botón lateral > Apagar; OpenG: menú Apagar y botón de apagar del bloqueo), después de la pantalla de apagado se abre el inicio que traía el aparato.
  - Puente nuevo `GaAndroid.openStockLauncher()` (busca las apps de inicio que no son `com.gacorp.*`, mejor la del sistema). Manifest: `<queries>` con MAIN/HOME.
  - Web: `gaLeaveLauncher()` en `home_ask.js` (marcas `GAHOME`). Sin la APK 2.01 no hace nada.
  - Android no deja cambiar el inicio predeterminado desde una app: si pulsas el botón de inicio, vuelve al sistema (apagado; se enciende tocando).
  - `android/version.txt` = 2.01.
- Subido.

## 2026-12-31 (2) · Cuenta de casa
- **Gaelix: vídeos y fotos no se veían**. Las publicaciones se guardan en el proyecto de Supabase **"Gaelix"** (`rxeuuhjslafgpqfxmpee`, cubo `media`) y estaba **pausado** (plan gratis, por no usarse). Restaurado: ya se ven.
  - Para que no vuelva a pasar: tarea `gaelix-despierto` en pg_cron del proyecto "Gael OS" (cada 8 h hace una consulta al proyecto Gaelix con la clave pública).
  - El texto del error de vídeo ahora dice "No se ha podido cargar el vídeo. Prueba otra vez en un rato." (antes pedía subirlo en MP4, y no era eso).
- **Graphical OS más rápido y fluido** (y Futurepad, que se construye de él). Bloque `<style id="gos-perf">` y un `<script>` al final del `<head>` de `graphicalos.html`:
  - Lo cerrado (apps, centro de control, notificaciones) queda con `visibility:hidden` y sin desenfoque, así no se dibuja.
  - App abierta del todo (clase `done`, se pone 480 ms después de abrir): sin `backdrop-filter`, fondo con color fijo detrás (`--appbase`). Se nota mucho en juegos y webs.
  - En táctil: desenfoques más suaves en el centro de control y notificaciones; sin `background-attachment:fixed` ni `mix-blend-mode`.
  - `setInterval` de 2 s o más no se ejecuta con la pantalla apagada (consultas a internet).
  - Ojo: el bloque CSS de Futurepad (`fp.css`) se mete justo antes de `</style></head>`, que ahora es el final de `gos-perf`.
- Subido.

## 2026-12-31 · Cuenta de casa
- **El fallo de verdad de "Futurepad desde OpenG sin usuarios ni Face ID"**: Gael usa las APK. Con la APK vieja (sin `openGaSystem`) el cambio abría la web de Futurepad *dentro* de la app de OpenG, y esa app no tiene los datos de Futurepad (cada APK guarda los suyos).
  - Ahora, dentro de una APK, solo se cambia abriendo la APK del otro sistema. Si la APK es vieja: aviso "Hace falta la APK 2.00". Si el otro no está instalado: aviso con "Descargar APK". En la web sigue igual.
  - `gaSwitchMsg()` en `switch_now.js` (copiado con `swa_build.py`).
- La construcción de la APK 2.00 estaba atascada en cola: cancelada y lanzada otra vez a mano (run 52858172723).
- Subido.

## 2026-12-30 (7) · Cuenta de casa
- **Al cambiar de sistema ya no hay que volver a actualizar**:
  - Web: se llega con `?ga-fresh=1` y `sw.js` baja esa página primero de internet (8 s como mucho; si no, la copia). Luego se quita `?ga-fresh=1` de la dirección.
  - APK (o si el aviso ya estaba): al llegar (`gaArrived()`), si sale "Hay una versión nueva" en los 30 s siguientes, se pone sola sin pulsar Actualizar (`ready()` del aviso en GOS y OpenG).
- **Futurepad/GOS ya no pisan el usuario al llegar de OpenG**: si el sistema ya está configurado, no se cambia la cuenta. Si uno de los usuarios del aparato tiene esa cuenta Ga, se pasa a él (`gaFindUser` + `GOS_USERS.switchTo`), con su bloqueo y Face ID. Si no, sale "¿Quién eres?" como al abrir normal (se borra `gos_picked` al llegar).
- OpenG igual: si ya tiene cuenta y perfil, no se pisan.
- Subido.

## 2026-12-30 (6) · Cuenta de casa
- **Cambio con un toque**: al pulsar el icono de "Cambio entre sistemas" (o el botón del centro de control, el panel rápido o Ajustes) ya no se abre la app: se cambia directamente con la animación. `window.gaSwitchNow()` en `herramientas/comun/switch_now.js`, copiado junto a `switch_anim.js` en `graphicalos.html` y `openg.html` (marcas `GASWITCH`) con `python3 herramientas/comun/swa_build.py`; luego construir Futurepad.
  - `openApp('cambio')` llama a `gaSwitchNow()`. OpenG → Futurepad, Futurepad → OpenG. En Graphical OS sale un aviso: solo puede usar Graphical OS.
  - APK: abre la APK del otro si está instalada; si no, la web. Sigue mandando `fromLauncher` para preguntar por el inicio.
  - `cambio.html` se queda, pero ya no se abre desde los sistemas.
- Subido.

## 2026-12-30 (5) · Cuenta de casa
- **Cambiar el inicio predeterminado al cambiar de sistema** (`herramientas/comun/home_ask.js`, copiado en `graphicalos.html` y `openg.html` entre las marcas `GAHOME`; Futurepad lo recibe con el build).
  - Si "Cambio entre sistemas" se usa desde el sistema que es el inicio predeterminado, la sesión lleva `fromLauncher`. El sistema nuevo pregunta "¿Quieres que X sea tu inicio?" y, si dice que sí, abre la pantalla de Android para elegirlo (`openLauncherSettings`).
  - Solo en la APK, y solo si el nuevo no es ya el inicio. Necesita la APK 2.00 (abrir una APK desde otra).
- Subido.

## 2026-12-30 (4) · Cuenta de casa
- **Animaciones al cambiar de sistema** (`herramientas/comun/switch_anim.js`, `window.gaSwitchAnim`). Van copiadas dentro de `cambio.html` entre las marcas `SWA`: si cambias `switch_anim.js`, ejecuta `python3 herramientas/comun/swa_build.py`.
  - De OpenG a Futurepad: al azar entre 1 Portal y 3 Partículas (Gael no quiere la 2 Cristal).
  - De Futurepad a OpenG: al azar entre 5 Túnel y 6 Barrido de luz (no quiere la 4 Baldosas).
  - Se dibuja en la página del sistema (no en la app), dura unos 2,6 s y luego abre la web o la APK del otro. En la web y en la APK.
- Subido. La construcción de la APK 2.00 (run 52841118961) sigue en cola en GitHub.

## 2026-12-30 (3) · Cuenta de casa
- **App "Cambio entre sistemas"** (`cambio.html`, logo `cambio-logo.png`, en la Ga Store de los tres). Reglas: desde OpenG → OpenG y Futurepad; desde Futurepad → OpenG y Futurepad; desde Graphical OS → solo Graphical OS. En la APK: "Abrir" abre la APK del otro sistema si está instalada; si no, "Instalar APK" o "Abrir web". En la web: abre la web del otro en la misma pestaña.
  - La app pide al sistema que cambie de dirección con `postMessage({type:'ga-goto'})` (el iframe está en sandbox).
- **Seguir con la misma cuenta Ga**: `window.gaExportSession()` / `gaImportSession()` en GOS/FP y OpenG. En la web va por `localStorage.ga_switch` (dura 2 min); de APK a APK va en el extra `ga_session` del intent. OpenG sigue pidiendo la contraseña en su pantalla de bloqueo.
- Botón "Cambiar de sistema": centro de control de Futurepad (`swos` en `fp_cc.js`, se añade solo una vez a los que ya tenían orden), panel rápido de OpenG (`qp-swos`) y Ajustes (Futurepad y OpenG > Sistema). En Graphical OS no, porque solo puede usar Graphical OS.
- **APK 1.19**: `isGaInstalled(os)`, `openGaSystem(os, sesión)`, `<queries>` con los tres paquetes, y entrega de la sesión al abrir (`deliverSession`).
- Las actualizaciones ya saltan directamente a la última (web y APK); no hacía falta cambiar nada.
- **Versión 2.00** en los tres sistemas y en la APK. La versión de la APK es ahora la primera palabra de `android/version.txt` (el workflow la lee); las siguientes: 2.01, 2.02...
- **Animación de actualización** (`herramientas/comun/update_splash.js`, copiado en `graphicalos.html` y `openg.html`): sale una vez tras actualizar (`gos_seen_ver` / `fp_seen_ver` / `openg_seen_ver` distinto de `2.00`), 5 s, con logo, nombre y versión. A usuarios nuevos no. Esa vez no empieza en reposo.
- Subido.

## 2026-12-30 (2) · Cuenta de casa
- **Monitor** (`monitor.html`, el de la web y la app Monitor de los sistemas): nueva sección "Acceso en mantenimiento" (solo dueños) con los mismos interruptores que Administrar y la terminal (`admin_maint_allow_list/set`) y "Añadir" usuario Ga.
- **OpenG: red de seguridad al iniciar**: `window.__ogReady` al final del script principal. Si a los 7 s no ha arrancado, sale "No se ha podido iniciar" con Reintentar (borra la copia guardada de la página) / Reparar (además borra `openg_v1`, el aspecto). Si arrancó pero el logo de inicio sigue, se quita.
- GOS/FP: "Reintentar" y "Reparar" también borran la copia guardada de la página (por si la copia estaba mal).
- Subido.

## 2026-12-30 · Cuenta de casa
- **Arreglo de la pantalla en negro al iniciar** (GOS y FP). Si había carpetas guardadas o sincronizadas rotas (`null`, sin apps...) o páginas que no eran listas, un error en `inFolders`/`loadPages`/`gaDroidCheck` paraba el arranque antes de `const L` y se quedaba en negro.
  - `FOLD()` limpia las carpetas rotas (GOS y `fp_home.js`).
  - `gaDroidCheck` va en `try` y ya no se llama antes de tiempo; el primer `loadPages/render` va en `try` y, si falla, se rehace sin carpetas.
  - `window.__gosReady` marca que el sistema ha arrancado. Si a los 6 s no ha arrancado, sale "No se ha podido iniciar" con Reintentar / Reparar (Reparar borra solo carpetas, páginas y dock).
  - En la web, la pantalla negra del principio enseña "Toca dos veces para encender" durante 4 s.
- Subido.

## 2026-12-28 · Cuenta de casa
- **Marea Alta** (juego nuevo, `marea-alta.html`, web corta `/marea`): battle royale 3D original en un solo HTML, con motor propio en WebGL 2, bots, construcción, taquilla y bailes.
- **Online con Supabase**: tablas `ma_players`, `ma_friends` y `ma_rooms`, y funciones `ma_*`. El SQL ya está aplicado (copia en `herramientas/marea-alta/marea-alta.sql`). La partida va por canales de Realtime `marea:CÓDIGO`.
- No está metido en OpenG, Graphical OS ni Futurepad.
- Pendiente: probar el online con dos aparatos de verdad (solo se ha probado con un servidor simulado).
- Subido.

## 2026-12-24 (6) · Cuenta de casa
- La pantalla negra al abrir (reposo) ahora solo sale en la web. En la APK (sea o no la pantalla de inicio) se abre directo. Subido.

## 2026-12-24 (5) · Cuenta de casa
- **Ajustes (solo en la APK)**: "Úsanos como launcher predeterminado" (abre los ajustes de pantalla de inicio de Android) y "Permitir acceso a notificaciones" (abre el acceso a notificaciones), con su estado y la versión de la APK. GOS/FP en `B.set` (`#apks`), OpenG en Configuración > Sistema (`apkSetHtml`).
- OpenG también enseña las notificaciones de Android (`gaAndroidNotif` usa `notifList`).
- **Aviso de APK nueva (solo en la APK)**: GitHub escribe `descargas/version.json` al construir (`android.yml`); el sistema lo mira al abrir, al volver y cada hora, y si es mayor que `GaAndroid.version()` enseña "Nueva versión de la app" con Descargar / Ahora no.
- APK 1.18. Subido.

## 2026-12-24 (4) · Cuenta de casa
- **Carpetas en Graphical OS** (como las de Futurepad, mismo `cfg.folders`, ahora también se sincroniza): en modo editar, suelta una app en el centro de otra para hacer una carpeta (nombre automático: Android, IGames o Ga Corporation). Tocar la carpeta la abre; el nombre se cambia tocándolo; mantener pulsada una app la saca. Carpetas de 1 app se deshacen. Las carpetas no van al dock.
- **Apps de Android como apps del sistema** (GOS y FP, APK como pantalla de inicio): ids `and:paquete/actividad` en `APPS` (`droidSync`), iconos guardados en la caché `ga-droid-icons`. Se mueven y se meten en carpetas como cualquier app. En otros dispositivos se guardan pero no se ven (`keepAnd`).
- Al ponerlo como pantalla de inicio pregunta: apps de Android "En una carpeta" (carpeta `f_android`, las nuevas entran ahí) o "En la pantalla de inicio" (`cfg.droidMode`), y luego si quiere las notificaciones de Android.
- **Notificaciones de Android** (APK 1.17): `GaNotifListener` (NotificationListenerService). Salen en el centro de notificaciones con el icono de la app; tocarlas abre la app; "Borrar" también las quita en Android.
- Más rápido como launcher: no empieza en reposo, la web se queda preparada (`setRendererPriorityPolicy`, `setOffscreenPreRaster`).
- Subido.

## 2026-12-24 (3) · Cuenta de casa
- Arreglo: "La aplicación no se ha instalado porque el paquete no es válido". El service worker guardaba y servía una copia de las APK al abrir `/descargas/...` como página. Ahora `sw.js` no toca nunca `/descargas/` ni `.apk/.zip/.pdf` (ni otras navegaciones a archivos que no son `.html`) y al activarse borra las copias que hubiera. Subido.

## 2026-12-24 (2) · Cuenta de casa
- **APK 1.16: launcher.** `AndroidManifest.xml`: filtro HOME para poder elegir GOS, FP u OpenG como pantalla de inicio, y `<queries>` para ver las apps instaladas.
  - `MainActivity`: `isDefaultHome()`. Si es la pantalla de inicio predeterminada: Atrás manda `ga-back` (cierra lo abierto) y el botón de inicio manda `ga-home`.
  - Puente nuevo: `GaAndroid.isLauncher()`, `androidApps()`, `androidIcon(p, a)`, `openAndroidApp(p, a)`, `openLauncherSettings()`. Las de apps solo funcionan si es la predeterminada.
- **App "Apps de Android"** (`androidapps.html`, logo `androidapps-logo.png`) en GOS y FP: solo aparece si el sistema es la pantalla de inicio predeterminada (`window.__gaDroid`, `gaDroidCheck`). Lista, busca y abre las apps del móvil.
- OpenG puede ser pantalla de inicio, pero todavía no tiene la app "Apps de Android".

## 2026-12-24 · Cuenta de casa
- Al abrir normal (GOS y FP), el sistema empieza en reposo: pantalla negra; dos toques la encienden en la pantalla de bloqueo. La primera vez y tras Apagar/Reiniciar sigue saliendo el logo de arranque. Subido.

## 2026-12-23 (tarde, 13) · Cuenta de casa
- Acceso en mantenimiento: ahora solo Admin_Gael (`mod_owner()`) entra siempre; a GaelRR2014 se le puede quitar con su interruptor (va por `ga_maint_allow`). SQL ya ejecutado. Subido.

## 2026-12-23 (tarde, 12) · Cuenta de casa
- **Acceso en mantenimiento con interruptores** (Administrar y terminal de OpenG, solo dueños): comando `acceso-mantenimiento` (en Administrar, botón en "Admins y seguridad"). Lista dueños (siempre entran), admins y usuarios añadidos; "Añadir usuario" deja entrar a cualquier cuenta Ga. Usa la tabla que ya existía `ga_maint_allow` (la mira `ga_maint_status`).
- SQL `mantenimiento_permisos` ya ejecutado: `admin_maint_allow_list`, `admin_maint_allow_set`. Subido.

## 2026-12-23 (tarde, 11) · Cuenta de casa
- Administrar (GOS y FP): "Instalar Monitor" y "Solicitudes del Monitor" están ahora en el menú principal (sección "Monitor de Ga Corporation"), sin entrar en ningún sistema. Se quitan de Sistema. El comando `monitor` funciona desde cualquier sitio. Subido.

## 2026-12-23 (tarde, 10) · Cuenta de casa
- Futurepad: faltaba "dos toques en un hueco vacío del inicio = bloquear" (estaba en el bloque GOSCC de Graphical OS, que en FP se cambia por `fp_cc.js`). Añadido al final de `fp_cc.js`. El botón lateral, el menú Apagar/Reiniciar y los dos toques en el bloqueo ya estaban en FP. Subido.

## 2026-12-23 (tarde, 9) · Cuenta de casa
- **APK 1.15**: `android/app/src/main/assets/ga_update.js` va dentro de la APK y se ejecuta al terminar de cargar y al volver a la app (`onPageFinished` y `onResume` en `MainActivity`). Compara el ETag de la copia guardada (`ga-offline-v1`) con el de internet; si cambia, baja la página con barra, la guarda y enseña "Hay una versión nueva · Actualizar". Funciona aunque la copia guardada de la web sea vieja. Subido.

## 2026-12-23 (tarde, 8) · Cuenta de casa
- La APK (y la app abierta mucho rato) no se recarga al volver, así que nunca miraba si había versión nueva. Ahora, al volver a primer plano y cada 5 minutos, el sistema manda `ga-check` al service worker (y hace `registration.update()`), que baja la nueva con barra y avisa. Subido.

## 2026-12-23 (tarde, 7) · Cuenta de casa
- **Actualizaciones con barra** (`sw.js` `checkNew`): al abrir desde la copia, se mira el ETag; si cambia, se baja la versión nueva por trozos y el sistema enseña "Actualización de ... · Descargando versión nueva... X%" con barra, y al acabar "Hay una versión nueva · Actualizar".
- Las páginas viejas (sin este aviso) no contestan al `ga-ping` y el service worker las recarga solas una vez (`client.navigate`). Subido.

## 2026-12-23 (tarde, 6) · Cuenta de casa
- **Pantalla de bloqueo al instante** (GOS y FP): script justo después de `#lock` que pone fondo, hora y fecha antes de que cargue el resto (`gos_lockbg` guarda el degradado elegido). Fondo oscuro de reserva mientras carga la imagen. Ya no hay pantalla negra al abrir normal.
- **Doble toque en la pantalla de bloqueo = reposo** (`gosSleep`). Un toque sigue abriendo el PIN (espera 0,3 s para distinguirlo).
- Subido.

## 2026-12-23 (tarde, 5) · Cuenta de casa
- **Abrir más rápido** (`sw.js`): los tres sistemas se abren al momento con la copia guardada; la versión nueva se baja por detrás. Si ha cambiado, se guarda una marca (`<página>?ga-nueva=1` en la caché; ojo: la caché quita los `#`) y el sistema enseña "Hay una versión nueva · Actualizar" (script junto al registro de `sw.js` en `graphicalos.html` y `openg.html`).
- Imágenes del mismo sitio: primero la copia y se actualizan por detrás.
- La pantalla negra del arranque normal vuelve a quitarse al terminar de cargar (máx. 0,9 s), porque quitándola antes se veía el fallo. Subido.

## 2026-12-23 (tarde, 4) · Cuenta de casa
- **Logo de arranque** (GOS y FP): solo sale la primera vez (sin `setupV`) y después de Apagar o Reiniciar (`gos_bootanim`). Al abrir normal (clase `noboot`) sale una pantalla negra sin logo que se quita en cuanto se pinta el primer fotograma (máx. 0,25 s), para que no se vea el sistema montándose. Subido.

## 2026-12-23 (tarde, 3) · Cuenta de casa
- **Apps preinstaladas para usuarios nuevos** (GOS y FP): solo Noticias + las del sistema (Cámara, Galería, Ajustes, Ga Store, Calculadora, Calendario, Archivos, Navegador, Clima, Reloj, Notas). Si `cfg.setupV` no existe y no hay `cfg.inst`, se pone `cfg.inst=['noticias']`. Los usuarios de antes no pierden apps.
- **Administrar** solo aparece si la cuenta Ga es de admin (`adm:1`, `gaAdmCheck` con el RPC nuevo `ga_is_admin(p_id)`: dueños, `admin_staff` y `admin_pc_admins`). SQL ya ejecutado.
- Etiquetas para iPhone (Añadir a pantalla de inicio) en los tres sistemas.
- Subido.

## 2026-12-23 (tarde, 2) · Cuenta de casa
- **Galería** (GOS y FP): la app `photos` ahora se llama Galería, con logo `galeria-logo.png`. Fotos agrupadas por día; visor a pantalla completa con deslizar, doble toque y pellizco para ampliar, Fondo, Descargar (APK: `GaAndroid.saveStart`) y Borrar.
- **Botón lateral, mantener pulsado**: menú Apagar / Reiniciar / Cancelar.
  - Apagar: "Apagando..." y pantalla negra con botón de encendido (como OpenG). Al encender, el sistema se recarga.
  - Reiniciar: "Reiniciando..." y recarga (se cierran todas las apps).
  - Después de los dos, solo se desbloquea con PIN (`gos_pinreq`). Tras meter el PIN, Face ID vuelve a funcionar.

## 2026-12-23 (tarde) · Cuenta de casa
- **App Monitor** (GOS y FP) para admins totales: no está en la Ga Store; se instala desde Administrar > Sistema > Monitor (con sesión de admin). Al instalar se manda una solicitud a GaelRR2014 y Admin_Gael (aviso push).
  - Al abrirla (`monitorGate` en `graphicalos.html`): esperando / "Su solicitud ha sido rechazada. Inténtelo de nuevo más tarde" / a los 10 minutos "¿Desea volver a intentarlo?" con "Enviar solicitud" o "Desinstalar aplicación". Si la aceptan, abre `monitor.html`.
  - Los dueños aceptan o rechazan en el monitor ("Solicitudes del Monitor") o en Administrar > Sistema > Solicitudes monitor.
  - SQL `monitor_permisos` ya ejecutado.
- **Chat: Enviado y Visto.** Una marca = enviado, dos = visto; el texto sale en tu último mensaje. Se actualiza cada 3 s.
  - Necesita el SQL `chat_visto.sql` (columna `read_at` y `chat_get_messages` devuelve `seen` y `seen_at`). Ya ejecutado.
- **Ajustes > Restablecer dispositivo** (GOS y FP): pregunta 3 veces y borra solo el perfil actual de ese dispositivo con sus datos (`GOS_USERS.wipeMe`). Si es el único perfil, el sistema vuelve a la bienvenida. La cuenta Ga en la nube no se borra.
- **Botón lateral de reposo** (GOS y FP): botón colgante en el borde derecho (se puede mover arriba y abajo). Pone la pantalla en negro; dos toques la encienden en la pantalla de bloqueo.

## 2026-12-23 · Cuenta de casa
- **Ga Studio**: logo nuevo y arreglado el vídeo que se quedaba en negro con el tiempo parado (en el móvil): los vídeos van dentro de una caja invisible de la página y el tiempo lo lleva un reloj propio.
- **Chat** (GOS, FP y OpenG): color de mis burbujas, de las suyas y fondo (colores, degradados o foto), para todos los chats y uno distinto por chat. Botón de paleta en cada chat. Código en `herramientas/comun/chat_look.html` (copiado dentro del Chat entre `CHATLOOK-START` y `CHATLOOK-END`). Se guarda en `chat_look_v1` del aparato.
- **Fondos nuevos para usuarios nuevos**: GOS `walls/gos.jpg`, FP `fp-walls/7.jpg` (también en la lista de fondos), OpenG `walls/openg.jpg` (`w10`). Inicio y bloqueo.
- **App Cámara** nueva (GOS y FP): `camarafoto.html` + `camarafoto-logo.png`. Fotos a la Galería, vídeos se descargan (APK: Descargas), cámara delantera/trasera, flash, temporizador, cuadrícula y zoom. La de seguridad ahora se llama "Cámara de seguridad". El botón de cámara del centro de control abre la nueva.
- **Sin conexión**: Chat (lee los chats guardados, no envía; `gaChatCall` en `herramientas/comun/chat_cache.js`, copiado en GOS y OpenG), Future Rush solo Práctica contra bots, Paleocraft solo individual (bloque `OFFMODE` dentro de cada juego), Ga Store instala sin internet (se sube al volver).
- **Face ID**: hasta 3 caras con nombre; al guardar pide frente, los dos lados, arriba y abajo (11 huellas); detector y puntos de la cara más precisos (`faceLandmark68Net`, 224 px). Ajustes > Face ID > Caras. Las caras antiguas se convierten solas.
- Subido.

## 2026-12-21 · Cuenta de casa
- **Futurepad en Administrar (GOS y FP) y en la terminal de OpenG**: ahora se elige OpenG, Graphical OS o Futurepad.
  - Lo mismo que en GOS (apps de cada cuenta, desinstalar, notas), pero sobre `state_fp`.
  - Sistema de Futurepad: `usuarios` (quién lo usa y cuándo), `ajustes <cuenta>`, `reiniciar-inicio`, `reiniciar-fondos`, `quitar-pin`, `galeria`, `borrar-galeria` y `mantenimiento` (solo admin principal; enciende o apaga solo Futurepad sin tocar lo demás).
  - El código está en `fpCmd()` (igual en el Administrar de `graphicalos.html` y en `openg.html`).
- SQL `admin_futurepad`: `admin_get_state`/`admin_put_state` aceptan `fp`, `admin_apps`, `admin_list_ga` (`apps_fp`), `admin_uninstall_os`, y nuevas `admin_fp_users`, `admin_fp_settings`, `admin_fp_reset`. Trigger `ga_state_ts` en `ga_accounts`: si el admin cambia algo, los aparatos se enteran con la sincronización nueva.
- Futurepad: si la galería llega vacía desde la cuenta (borrada por el admin), se vacía también en el aparato (`fp_build.py`).
- SQL `admin_futurepad` ya ejecutado.
- **Noticias preinstalada** en todas las cuentas y los tres sistemas: GOS (`newsInst`), FP (`DEF_INST` en `fp_home.js` + `newsInst`), OpenG (`newsInstalled`). Se añade sola al abrir y se sincroniza.
- **Puntito rojo con el número** en el logo de la app (GOS y FP): Chat (mensajes sin leer), GaMail (correos sin leer), Llamadas (perdidas) y G Bank (pagos recibidos). Funciones `bdgN`, `setBadge`, `paintBadges`; se guarda en `gos_nseen_badge` / `fp_nseen_badge`.
- **Avisos con el logo de su app** (no el del sistema): carpeta `notif/` con los logos para la web (`sw.js`, lista `LOGOS`) y `res/drawable-nodpi/logo_<app>.png` en la APK (`GaMessagingService`: icono grande + nombre de la app). APK 1.14.
- Subido.

## 2026-12-20 · Cuenta de casa
- **Sincronizar bien entre aparatos** (web y APK) en OpenG, Graphical OS y Futurepad. Antes cada aparato subía todo de golpe y pisaba lo del otro, y la APK casi nunca bajaba los cambios.
- Ahora va con `herramientas/comun/gasync.js` (copiado dentro de `graphicalos.html` y `openg.html`, entre `GASYNC-START` y `GASYNC-END`): solo se sube lo que cambia (`ga_state_merge`) y cada 10 s, al volver a la app y al volver internet se mira si hay algo nuevo (`ga_state_get`, muy rápido si no hay cambios).
- SQL `sincronizar_aparatos` ya ejecutado: columna `state_ts` en `ga_accounts`, funciones `ga_state_merge`, `ga_state_get`, `ga_state_stamp`. Las funciones viejas `ga_save_state*` también actualizan la marca.
- APK 1.13: al volver a la app avisa a la web (`ga-resume`) para que traiga los cambios al momento.
- Futurepad: en `fp_build.py` ahora se cambia `SYNC_KIND='gos'` por `'fp'`.
- Subido.

## 2026-12-19 · Cuenta de casa
- **Animaciones más rápidas** en GOS y FP: solo se animan `transform` y `opacity`, tiempos de .2 a .35 s (antes casi el doble), arranque en 1,1 s. Bloque de CSS antes de `</head>` en `graphicalos.html` y al final de `fp.css`.
- **Girar la pantalla**: GOS ahora funciona en horizontal (inicio en dos mitades, `LAND()` y `rowsNow`). Futurepad ya giraba.
- **Juegos obligados en horizontal** (GOS y FP): `LANDG=['deadzone','zonacero','paleocraft','futurerush','sekhmet']`. En la app de Android usa `GaAndroid.setOrientation(...)` (nuevo en `MainActivity.java`, APK 1.12). En la web intenta `screen.orientation.lock`; si no puede, sale el aviso "Gira el dispositivo" (`#rotq`).
- **Dead Zone** también en GOS y FP (carga `deadzone.html`, con su online).
- **Future Rush**: 5 circuitos nuevos (glaciar, cañón, neón, volcán, órbita), coche Fénix y **modo historia** (5 capítulos, 15 pruebas con estrellas, rival Kai). Se guarda en la cuenta (`profile.story`).
- **Ga Studio** (`gastudio.html` + `gastudio-logo.png`): editor de imagen (ajustes, filtros, recorte, girar, texto, dibujo, formas, deshacer) y de vídeo (clips, recortar, cortar, velocidad, volumen, filtros, fundidos, textos con tiempo, música, 16:9/9:16/1:1/4:5, exportar MP4/WebM). Pide la cuenta Ga (`ga_svc_token`, `gx_login`). Guarda en la Galería (GOS `gos_photos`, FP `fp_photos`) y descarga (en el APK va a Descargas). Proyectos en la cuenta: SQL `gastudio` (bucket `gastudio`, tablas `gs_projects`/`gs_uploads`, funciones `gs_*`). Está en los 3 sistemas y en la lista de apps que necesitan internet.
- SQL `gastudio` ya ejecutado en Supabase.
- Futurepad: Dead Zone en Juegos y Ga Studio en Productividad (`fp_home.js`).
- Subido.

## 2026-12-17 (noche 2) · Cuenta de casa
- Face ID más rápido y como en el iPhone (GOS y FP):
  - La cámara ya no se ve en el bloqueo. Sale un icono de Face ID animado (`#fidL` en el bloqueo, `#fidP` en el teclado del PIN).
  - Empieza a buscar la cara en cuanto sale la pantalla de bloqueo (lo vigila un `MutationObserver` sobre `#lock` y `visibilitychange`). Si te reconoce: check y "Desliza hacia arriba para abrir", y entras sin PIN (`fidOK`). Si falla a los 8 s: el icono tiembla, sale el PIN y tocando el icono se repite. Si te reconoce con el teclado abierto, entra solo.
  - Más rápido: los modelos se cargan y se "calientan" al arrancar (una pasada en un canvas), cámara de 320 px, detector con `inputSize` 160, sin pausas entre intentos. Con distancia < 0.38 basta una vez; si no, 2 veces < 0.45.
  - El código que usa `L` va dentro de `setTimeout(...,0)` porque `L` se crea más abajo en el script.
- Subido.

## 2026-12-17 (noche) · Cuenta de casa
- **Face ID con la cámara** en Graphical OS y Futurepad (Gael eligió hacerlo con la cámara, sabiendo que es menos seguro que el desbloqueo del móvil: una foto podría engañarlo).
  - Ajustes > Face ID (hace falta tener PIN). Pide el PIN, hace 5 fotos de la cara y guarda solo los números de la cara en el aparato (`gos_faceid` / `fp_faceid`, no se sincroniza).
  - En el bloqueo, la cámara mira la cara mientras sale el teclado del PIN. Si te reconoce 2 veces seguidas (distancia < 0.45), desbloquea. Si a los 9 s no te reconoce, se queda el PIN (tocando el círculo se repite).
  - Usa `@vladmandic/face-api@1.7.15` desde jsdelivr (unpkg de reserva). Los modelos (unos 7 MB) se bajan la primera vez, así que hace falta internet. Código en `graphicalos.html`, cerca de `askPin`.
- Subido.

## 2026-12-17 (tarde 5) · Cuenta de casa
- Dead Zone en OpenG: no dejaba crear mundo porque al iframe le faltaba `allow-forms` (los formularios no se enviaban). Arreglado.
- Dead Zone **online** (gratis): se entra con la cuenta Ga, hay amigos propios de Dead Zone (código de amigo de 6 letras) y mundos con código de 6 números.
  - Supabase: tablas `deadz_*` y funciones `dz_*` (SQL `deadzone_online`, ya ejecutado).
  - El anfitrión mueve a todos los zombis y los manda por Realtime (canal `deadzone-<código>`, eventos `p`, `z`, `zh`, `zd`, `zk`, `nz`). Los invitados los ven, les pegan a través de él (`zh`) y él les quita vida (`zd`). Cada uno tiene su historia y su botín.
  - El código del online va dentro de `deadzone.html` (antes de `window.__cm`). Los invitados no guardan partida.
- Terminal de OpenG: nueva app **Dead Zone** con `mundos-online`, `agregar-amigos`, `quitar-amigos` y `borrar-mundo-online` (`admin_dz_*`).
- Subido.

## 2026-12-17 (tarde 4) · Cuenta de casa
- Juego nuevo **Dead Zone** (de **IGames**): `deadzone.html` (12 MB, con los modelos 3D dentro) + `deadzone-logo.png`. **Solo en OpenG**: Ga Store > Juegos, con `dev:'IGames'`, y ventana con iframe (`renderDeadZoneOG`). No usa Supabase ni manda nada fuera (solo fuentes de Google).
- Paleocraft: la versión nueva que mandó Gael era la que ya tenía OpenG, pero sin las protecciones (CDN de reserva y aviso en vez de pantalla negra). He puesto la copia de OpenG (nueva + protecciones) también en Graphical OS y Futurepad. En GOS, la sesión del juego (`paleocraft.session`) ya no se copia a la cuenta Ga (como en OpenG).
- Subido.

## 2026-12-17 (tarde 3) · Cuenta de casa
- Subido lo de la cuenta del insti (venía en un zip porque no pudo subirlo): descargas de GTransfer y GaMail en la APK y webs de la Ga Store en ventana.
- Mejorado lo de las webs (GOS, FP, OpenG):
  - Las que no dejan abrirse dentro (Gmail, YouTube, Discord, Outlook, Word, Excel... lista `GA_NOFRAME`) ya no salen en blanco. En la APK se abren en una **Custom Tab** (ventana del navegador dentro de la app, `GaAndroid.openWeb`, dependencia `androidx.browser`). En la web sale un panel con el botón "Abrir".
  - Google se abre dentro con `?igu=1`.
  - Solo se aceptan direcciones `http(s)` y se escapan las comillas (las webs se pueden editar).
  - En FP el "Abrir fuera" va encima de la web (en FP la cabecera está oculta).
- APK 1.11: la construye GitHub al subir `android/**`.
- Pendiente (seguridad): el puente `GaAndroid` también llega a los iframes de otras webs (Android lo pone en todos los marcos). Mejor pasar a `addWebMessageListener` con origen permitido.
- Subido.

## 2026-12-17 · Cuenta del insti
- APK: la app guarda las descargas (`saveStart/saveChunk/saveEnd` en MainActivity); GTransfer y GaMail las usan. Hay que actualizar la APK (1.11).
- Webs de la Ga Store: se abren en ventana (GOS, FP, OpenG), con "Abrir fuera" por si la web no se deja.

## 2026-12-17 (tarde 2) · Cuenta de casa
- Llamadas en **segundo plano** (los tres sistemas):
  - GOS/FP: Llamadas va en su propia capa `#appll` (el CSS de `#app` ahora es `:is(#app,#appll)`). Si cierras la app durante una llamada, el iframe sigue vivo y arriba sale un aviso verde "En llamada · nombre · tiempo" para volver. Sin llamada se cierra como siempre.
  - OpenG: al minimizar, la ventana de Llamadas se oculta con `visibility` (no `display:none`) y sale el mismo aviso verde.
  - La app Llamadas expone `window.gaCallInfo()`.
- Llamadas: duran **como máximo 2 horas**. Aviso 5 minutos antes y luego se cuelga sola.
- Subido.

## 2026-12-17 (tarde) · Cuenta de casa
- Admin: la sesión de la Terminal (OpenG) y de la app **Administrar** (GOS/FP) se guarda en el dispositivo (`localStorage`, `ga_admin_exp`) y dura **2 horas**, aunque recargues o cierres. En Supabase, `admin_login` y `admin_pc_login` ahora dan 2 h. OJO: Administrar lo he cambiado directamente en `SRC.administrar` (no está `admin_build.py` en el repositorio).
- Centro de control (GOS y FP): abre en cuanto el dedo baja un poco (sin esperar a soltar). La animación es más rápida (0,24 s y casillas sin desenfoque).
- Chat: **apodos**. En la ficha del amigo hay un campo "Apodo" (`chat_set_nick`, tabla `ga_nicknames`). En las listas sale el apodo y debajo el @usuario. En Llamadas, si no tienes a esa persona en Contactos, sale su apodo (historial, bloqueados, marcar número y llamada entrante: `gp_nick_of`, `gp_nicks`).
- Bloqueo (GOS y FP): las teclas del PIN se marcan al instante al tocarlas y al deslizar el dedo por encima (cuenta la tecla al entrar en ella).
- Wi-Fi del centro de control (los tres sistemas): al quitarlo, el sistema se queda **sin conexión de verdad** (`gaSimOffline` en `offline_snip.js`). `navigator.onLine` da false, se bloquean las peticiones a fuera, sale el aviso y las apps que necesitan internet no se abren.
- Bugs:
  - Chat en OpenG maximizado: al escribir, toda la pantalla subía, la lista de la izquierda quedaba en negro y no se podía subir en los mensajes. Arreglado con `min-height:0` y `focus({preventScroll:true})`.
  - Visor de fotos del Chat: botón de cerrar y Esc.
  - Work TM: con la sesión de G Bank leía mal la tarjeta (`{accountId:...}`), así que las misiones salían "Fallada" y no cobraban. Arreglado. Borrados los intentos malos para que se puedan repetir hoy.
- SQL: `apodos` y `admin_2h` (ya en Supabase).
- Subido.

## 2026-12-17 · Cuenta de casa
- Juego nuevo **Tumba de Sekhmet** (`sekhmet.html` + `sekhmet-logo.png`, plataformas y acertijos en una pirámide). Está en la Ga Store de los tres sistemas, en Juegos (no viene instalado).
- Revisado lo de la cuenta del insti (app Administrar, subida por Gael desde GitHub): no ha borrado nada. Falta en el repositorio `herramientas/comun/admin_build.py`.
- Subido.

## 2026-12-16 · Cuenta del insti
- App nueva **Administrar** en Graphical OS y Futurepad (no en OpenG): las mismas opciones que la Terminal, en visual, con inicio de sesión de admin.
  - Se genera con `python3 herramientas/comun/admin_build.py` (saca la lógica de la terminal de `openg.html`). Después, construir Futurepad.
- Colores suaves. Arriba Atrás e Inicio; Salir es una tarjeta abajo.

## 2026-12-16 (noche, 5) · Cuenta de casa
- Monitor: logo propio en la pestaña (`monitor-icon-192.png`), en `monitor.html` y en el artefacto de Claude.
- Mantenimiento: la cuenta **GaelRR2014** también puede entrar con el mantenimiento encendido (ve el aviso naranja). Nueva tabla `ga_maint_allow` y `ga_maint_status` cambiada (SQL ya en Supabase).
- Subido.

## 2026-12-16 (noche, 8) · Cuenta de casa
- App nueva **Noticias** (`noticias.html` + `noticias-logo.png`), en la Ga Store de los tres sistemas (no viene instalada).
  - Todos leen las noticias de su sistema. Escriben los dueños y los Admin total (`news_writer`).
  - Cada noticia lleva título, texto, una foto opcional y para qué sistemas es. Al publicar, llega una notificación a todos.
  - SQL: tabla `ga_news`, `news_list`, `news_can_write`, `news_post` y `news_delete` (migración `noticias`).

## 2026-12-16 (noche, 7) · Cuenta de casa
- Pagos: todo lo que se paga en las apps va a la tarjeta de Gael **453846032** (`sys_config.pay_card`, función `ga_pay_card()` y cobro con `ga_charge`). Esto incluye GaBot, Gaelix, Zona Cero, Escritorio remoto y Paleocraft (`paleo_pay_card`). Si paga Gael con su propia tarjeta, no se mueve dinero.
- GaBot: **5 € al mes** (`gabot_access.paid_until`). Si se acaba el mes, se corta hasta que vuelva a pagar. A quien ya lo tenía se le ha dado un mes. Los dueños no pagan.
- Gaelix: **15 € la primera vez, para todos** (`glx_profiles.paid_at`, `glx_pay`). Hasta que se paga, `glx_uid_ok` da `GLX_PAGO` y sale la pantalla de pago. Los dueños no pagan.
- SQL: `pagos_a_gael` (ya puesto en Supabase).

## 2026-12-16 (noche, 6) · Cuenta de casa
- OpenG: en la primera pantalla hay una opción nueva, "Crear cuenta Ga Corporation" (cuenta + correo @gacorp.com con `ga_register_mail`; después entra igual que al iniciar sesión).
- Admins:
  - **Dueños**: `admin_gael` (admin principal) y `gaelrr2014` (función `admin_owners()`). Los dos entran con el rol `full`, son los únicos que pueden dar o quitar admin, ven el monitor y aprueban.
  - "Admin Admin" ahora se llama **Admin total** (tipo `total` en `admin_staff`): puede hacer todo menos dar o quitar admins y las alertas de seguridad. Terminal: `admin total > usuario`.
  - **Admin apps** sigue igual: `admin apps > usuario > chat, gbank`.
  - Lo peligroso de un Admin total (borrar una cuenta Ga, borrar una tarjeta con dinero, reiniciar todo, borrar todos los usuarios) se pide con `admin_total_request`. Los dueños lo aceptan o rechazan en el monitor (sección "Aprobaciones de Admin total", `admin_total_list` y `admin_total_decide`) y les llega una notificación. Al aprobarlo, la terminal del Admin total lo hace sola. En el servidor lo vigila `admin_total_gate`.
- Subido.

## 2026-12-16 (noche, 4) · Cuenta de casa
- **Pantalla de mantenimiento nueva** con el diseño de Gael (logo de Ga Corporation, "FUERA DE SERVICIO", engranaje y barra). Sale encima de OpenG, Graphical OS y Futurepad en su misma dirección (no cambia la URL).
  - En pantallas estrechas se pone en vertical.
  - Comprueba cada 20 s, así que sale y se quita sola sin recargar. Si alguien la quita a mano, vuelve a salir, y el teclado no llega al sistema de debajo.
  - Código en `herramientas/comun/maint_snip.js` (copiado en `graphicalos.html` y `openg.html`; Futurepad reconstruido).
- **Monitor (artefacto de Claude "Monitor Ga Corporation")**: interruptor de mantenimiento que enciende o apaga los tres sistemas (usa el conector de Supabase).
- Subido.

## 2026-12-16 (noche, 4) · Cuenta de casa
- Ga Store (los tres sistemas): donde ponía "OpenG" como creador ahora pone "Ga Corporation". Las webs ponen Google, Microsoft o Discord. Webs nuevas: Gmail y Google.
- Gaelix: si el robot duda (porno > 0,25, hentai > 0,3 o sexy > 0,55, sin llegar a bloquear), la publicación se sube oculta (`review = 'pendiente'`) y se manda al canal de Discord `dudas-avisos-gaelix` (1582846907762352311) con los botones "Bloquear contenido" y "Publicar". Al bloquear, se elige "Falta leve" o "Falta grave". Cualquiera del canal puede decidir.
  - SQL: `glx_reviews`, `glx_review_request`, `glx_review_decide`, `glx_review_msg`, `glx_notify` (notificación + GaMail si tiene).
  - Función `discord-interactions` v4: botones `glx:pub|blk|back|leve|grave:ID`.
  - A la persona le sale "Verificando por la Administración de Ga Corporation…".
- Subido.

## 2026-12-16 (noche, 3) · Cuenta de casa
- Gaelix: **Automod**. Un robot revisa antes de publicar o enviar:
  - Fotos, vídeos y foto de perfil: en el dispositivo, con NSFWJS (TensorFlow.js de jsdelivr + modelo en `glx-modelo/`). Porno o hentai: aviso grave. Poca ropa o poses provocativas: aviso leve. Si el robot no puede revisar, no deja subir.
  - Textos de publicaciones, comentarios y mensajes privados: en Supabase, con la lista de palabras de la tabla `glx_automod_words`. Contenido sexual: aviso grave. Insultos: aviso leve.
  - Lo bloqueado no se publica. Se guarda en `glx_automod_log`, se pone el aviso con `glx_warn_internal` (1 grave o 3 leves bloquean) y le llega una notificación a la cuenta.
  - SQL nuevo: `glx_automod_scan`, `glx_automod_hit`, `glx_automod_text`, `glx_automod_report`, `glx_rules_accept` y `glx_remind`. `glx_comment_add` y `glx_msg_send` ahora devuelven jsonb.
- Gaelix: la primera vez salen las **Normas de Gaelix** (qué se puede y qué no, y cómo va el robot). Hay que marcar la casilla para entrar. También están en Ajustes.
- Gaelix: **ya no hace falta Discord** (ni vincular la cuenta ni estar en el servidor). Cada semana sale un recordatorio con el enlace del servidor, hasta que pulsas "Ya estoy en el servidor".
- Subido. SQL en Supabase (migración `gaelix_automod`).

## 2026-12-16 (noche, 2) · Cuenta de casa
- Graphical OS 1.59 y Futurepad: "No molestar" ya no oculta los avisos. Salen igual y se guardan en la lista, pero sin sonido. Dura hasta que lo apagas.
- Llamadas: con "No molestar" del sistema, la llamada entra sin tono ni vibración (mira `parent.gaDndOn()`). OpenG no tiene "No molestar", así que allí sigue sonando.
- APK 1.10: la web le pasa "No molestar" con `GaAndroid.setDnd()`. Con él encendido, los avisos y las llamadas van al canal `silencio_v1` (sin sonido) y la llamada no abre la pantalla grande.
- Subido.

## 2026-12-16 (noche) · Cuenta de casa
- Graphical OS 1.58: centro de control nuevo, igual que el de Futurepad (se puede editar, mover, quitar con Deshacer y añadir controles).
- Graphical OS: centro de notificaciones como en Futurepad. Desliza desde arriba a la izquierda para verlas y desde arriba a la derecha para el centro de control.
- Graphical OS: si tocas dos veces un hueco vacío de la pantalla de inicio, se bloquea.
- El código está en `herramientas/comun/gos_cc.js` y `herramientas/comun/cc.css`. Va dentro de `graphicalos.html` entre `/*GOSCC-START*/ ... /*GOSCC-END*/` y `/*GOSCSS-START*/ ... /*GOSCSS-END*/`. `fp_build.py` lo cambia por lo de Futurepad al construir.
- Futurepad reconstruido (queda igual). APKs 1.9 construidas.
- Subido.

---

## 2026-12-16 (tarde) · Cuenta de casa
- **Contestar desde la pantalla de llamada** (apps de Android): abre la llamada directamente, sin logo de carga, sin bloqueo del sistema y sin desbloquear el móvil. Al colgar sale la pantalla de bloqueo (con PIN si lo hay), sin logo. Código en `herramientas/comun/call_gos_snip.js` y `call_og_snip.js`; Llamadas contesta sola con `gp_auto_answer` y avisa al colgar con `ga-call-ended`.
- **Colgar desde la pantalla de llamada** (o el botón del aviso): rechaza la llamada para los dos. La app llama a `gp_call_set` con la sesión que le pasa la web (`GaAndroid.setAuth`), y quien llama lo ve con la nueva función `gp_call_status`.
- Botones de colgar y contestar con los dibujos de Gael (`android/app/src/main/res/drawable-nodpi/`).
- Arreglo OpenG: `showLockScreen`, `hideLockScreen` y `pullStateFromSupabase` no se veían desde fuera de su bloque (salía el error "pullStateFromSupabase is not defined").

## 2026-12-16 · Cuenta de casa
- **Apps de Android nuevas** (carpeta `android/`, rama `android`): Graphical OS, OpenG y Futurepad con canales de aviso propios (Llamadas con pantalla de llamada, Chat, GaMail, Gaelix, G Transfer, Otras), cada uno con su tono.
  - Paquetes `com.gacorp.graphicalos`, `com.gacorp.openg` y `com.gacorp.futurepad` (proyecto de Firebase `ga-corporation-2026`).
  - Las construye GitHub (`.github/workflows/android.yml`) y deja las APKs en `descargas/`. Firma con la llave cifrada `android/ga.keystore.enc` y el secreto `ANDROID_KEYSTORE_PASS` (lo puso Gael en GitHub).
  - Supabase: tabla `ga_push_fcm`, funciones `ga_push_subscribe_fcm` y `ga_push_unsubscribe_fcm`, aviso de fin de llamada (`llamadas_fin`). La función `ga-push` también manda por Firebase con el secreto `FCM_SERVICE_ACCOUNT` (lo puso Gael).
  - Las webs se conectan con la app con `window.GaAndroid` (token de avisos y abrir apps desde un aviso).
- **Sincronización**: Graphical OS y Futurepad guardan también el PIN de bloqueo y más ajustes. Los tres sistemas traen lo último de la cuenta al volver a la app o a la pestaña.
- **Arreglo OpenG**: `ogIsDirty` no se veía desde `pullGaAccountState` y fallaba al traer lo guardado al iniciar sesión.
- Gael probó las apps nuevas y funcionan. Ya están en `main` y en `/descargas` (GraphicalOS.apk, OpenG.apk y Futurepad.apk).
- Quien abra la app antigua (la de PWABuilder) ve un aviso para descargar la nueva y desinstalar la antigua (`herramientas/comun/oldapk_snip.js`).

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
