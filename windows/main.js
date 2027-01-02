/* OpenG para Windows (Ga Corporation): abre OpenG de la web en su propia app.
   Lo de dentro se actualiza solo desde la web. Ajustes propios de Windows en ajustes.json. */
const { app, BrowserWindow, ipcMain, shell, session, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const pet = require('./pet');

const HOST = 'ga-corporation.vercel.app';
const START = 'https://' + HOST + '/openg';

if (!app.requestSingleInstanceLock()) { app.quit(); }

const cfgFile = () => path.join(app.getPath('userData'), 'ajustes.json');
let cfg = { fullscreen: true, autostart: false, power: 'close' };
function loadCfg() { try { Object.assign(cfg, JSON.parse(fs.readFileSync(cfgFile(), 'utf8'))); } catch (e) {} }
function saveCfg() { try { fs.writeFileSync(cfgFile(), JSON.stringify(cfg)); } catch (e) {} }
const ours = url => { try { return new URL(url).host === HOST; } catch (e) { return false; } };

let win = null;
function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 800, minHeight: 560,
    fullscreen: !!cfg.fullscreen,
    backgroundColor: '#000000',
    title: 'OpenG',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: false, webviewTag: true }
  });
  win.loadURL(START);
  /* lo que no es de Ga Corporation se abre en el navegador */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (ours(url)) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png') } };
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (!ours(url)) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); } });
  /* F11: pantalla completa o ventana */
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });
  /* si la web se cae, se vuelve a cargar en vez de quedarse en negro */
  win.webContents.on('render-process-gone', () => { setTimeout(() => { try { win.loadURL(START); } catch (e) {} }, 800); });
  win.webContents.on('did-fail-load', (e, code, desc, url, main) => { if (main && code !== -3) setTimeout(() => { try { win.loadURL(START); } catch (x) {} }, 5000); });
  /* Navegador de OpenG: pestañas <webview> (Chromium de verdad), sin puente ni Node */
  win.webContents.on('will-attach-webview', (e, wp, params) => {
    delete wp.preload; wp.nodeIntegration = false; wp.contextIsolation = true; wp.sandbox = true;
    const src = params.src || '';
    if (!(src === 'about:blank' || /^https?:/i.test(src))) e.preventDefault();
    if (!/^(persist:nav|incog\d+)$/.test(params.partition || '')) params.partition = 'persist:nav';
  });
  win.on('closed', () => { win = null; });
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } else createWindow(); });
app.on('window-all-closed', () => app.quit());
/* las webs del Navegador: ventanas nuevas se abren en la misma pestaña; enlaces raros, en Windows */
app.on('web-contents-created', (e, wc) => {
  if (wc.getType() !== 'webview') return;
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) wc.loadURL(url); else if (/^(mailto|tel):/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (ev, url) => { if (!/^(https?|about|data|blob):/i.test(url)) { ev.preventDefault(); if (/^(mailto|tel):/i.test(url)) shell.openExternal(url); } });
});
const plainUA = ua => ua.replace(/\s(Electron|OpenG|openg-windows)\/\S+/gi, '');
function navSession(s) {
  try { s.setUserAgent(plainUA(s.getUserAgent())); } catch (x) {}
  const allow = ['fullscreen', 'clipboard-sanitized-write', 'pointerLock'];
  s.setPermissionRequestHandler((wc, perm, cb) => cb(allow.includes(perm)));
  s.setPermissionCheckHandler((wc, perm) => allow.includes(perm));
}
app.on('session-created', s => { try { if (s !== session.defaultSession) navSession(s); } catch (x) {} });

app.whenReady().then(() => {
  loadCfg();
  Menu.setApplicationMenu(null);
  const ok = ['media', 'notifications', 'clipboard-read', 'clipboard-sanitized-write', 'fullscreen', 'display-capture', 'geolocation', 'pointerLock'];
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, d) => cb(ok.includes(perm) && ours((d && d.requestingUrl) || wc.getURL())));
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => ok.includes(perm) && ours(origin || ''));

  ipcMain.handle('gw:get', () => ({ ...cfg, version: app.getVersion(), fullscreenNow: !!(win && win.isFullScreen()) }));
  ipcMain.handle('gw:set', (e, o) => {
    if (!o || typeof o !== 'object') return cfg;
    if ('fullscreen' in o) { cfg.fullscreen = !!o.fullscreen; if (win) win.setFullScreen(cfg.fullscreen); }
    if ('autostart' in o) { cfg.autostart = !!o.autostart; try { app.setLoginItemSettings({ openAtLogin: cfg.autostart }); } catch (x) {} }
    if ('power' in o && ['close', 'shutdown', 'ask'].includes(o.power)) cfg.power = o.power;
    saveCfg();
    return cfg;
  });
  /* foto de la ventana (para que el personaje de GaBot Pro vea la pantalla) */
  ipcMain.handle('gw:capture', async () => {
    if (!win) return null;
    try { const img = await win.webContents.capturePage(); const sz = img.getSize(); const r = sz.width > 1024 ? img.resize({ width: 1024 }) : img;
      return 'data:image/jpeg;base64,' + r.toJPEG(72).toString('base64'); } catch (e) { return null; }
  });
  ipcMain.handle('gw:quit', () => { setTimeout(() => app.quit(), 100); return true; });
  ipcMain.handle('gw:shutdown', () => { exec('shutdown /s /t 0'); setTimeout(() => app.quit(), 300); return true; });

  try { app.setLoginItemSettings({ openAtLogin: !!cfg.autostart }); } catch (x) {}
  createWindow();
  /* GaBot Pro fuera del sistema */
  pet.setup();
});
