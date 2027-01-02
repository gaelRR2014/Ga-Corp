/* GaBot Pro fuera del sistema (Windows): el personaje flota encima de todo y puede usar el ordenador
   (mirar la pantalla, mover el ratón, pulsar, escribir, teclas, bajar y abrir apps). Se enciende desde OpenG. */
const { BrowserWindow, ipcMain, screen, desktopCapturer, clipboard, app } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const W = 360, H = 480, PET = 96;
const file = () => path.join(app.getPath('userData'), 'gabot-pet.json');
let pc = { on: false, who: 'gasu', key: '', alt: '', model: '', persona: '', follow: '10s' };
let pw = null, ps = null, follow = null, lastMove = 0, drag = null, chatOpen = false;

function load() { try { Object.assign(pc, JSON.parse(fs.readFileSync(file(), 'utf8'))); } catch (e) {} }
function save() { try { fs.writeFileSync(file(), JSON.stringify(pc)); } catch (e) {} }
const pub = () => ({ on: !!pc.on, who: pc.who, follow: pc.follow, model: pc.model, persona: pc.persona, hasKey: !!(pc.key || pc.alt) });

/* PowerShell que se queda abierto: mueve el ratón y pulsa teclas */
function psh() {
  if (ps && !ps.killed) return ps;
  ps = spawn('powershell.exe', ['-NoProfile', '-NoLogo', '-ExecutionPolicy', 'Bypass', '-Command', '-'], { windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] });
  ps.on('exit', () => { ps = null; });
  ps.stdin.write(`Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System; using System.Runtime.InteropServices;
public class GaIn {
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, int d, IntPtr e);
  [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, IntPtr e);
}
"@
[GaIn]::SetProcessDPIAware() | Out-Null
`);
  return ps;
}
const run = cmd => new Promise(r => { try { psh().stdin.write(cmd + '\n'); } catch (e) {} setTimeout(r, 120); });
const wait = ms => new Promise(r => setTimeout(r, ms));

/* 0-1000 de la foto -> píxeles reales de la pantalla principal */
function toPx(x, y) {
  const d = screen.getPrimaryDisplay(), b = d.bounds, s = d.scaleFactor || 1;
  const nx = Math.max(0, Math.min(1000, +x || 0)), ny = Math.max(0, Math.min(1000, +y || 0));
  return [Math.round((b.x + nx / 1000 * b.width) * s), Math.round((b.y + ny / 1000 * b.height) * s)];
}
const sk = t => String(t).replace(/[+^%~(){}\[\]]/g, m => '{' + m + '}');
const KEYS = { enter: '{ENTER}', intro: '{ENTER}', esc: '{ESC}', escape: '{ESC}', tab: '{TAB}', borrar: '{BACKSPACE}', backspace: '{BACKSPACE}', suprimir: '{DEL}', delete: '{DEL}', arriba: '{UP}', abajo: '{DOWN}', izquierda: '{LEFT}', derecha: '{RIGHT}', up: '{UP}', down: '{DOWN}', left: '{LEFT}', right: '{RIGHT}', inicio: '{HOME}', fin: '{END}', home: '{HOME}', end: '{END}', espacio: ' ', space: ' ', f5: '{F5}', f11: '{F11}', repag: '{PGUP}', avpag: '{PGDN}', pageup: '{PGUP}', pagedown: '{PGDN}' };
const MODS = { ctrl: '^', control: '^', alt: '%', shift: '+', mayus: '+' };

async function pressKeys(combo) {
  const parts = String(combo || '').toLowerCase().split('+').map(s => s.trim()).filter(Boolean);
  if (!parts.length) return false;
  if (parts.length === 1 && (parts[0] === 'win' || parts[0] === 'windows')) { await run('[GaIn]::keybd_event(0x5B,0,0,[IntPtr]::Zero); [GaIn]::keybd_event(0x5B,0,2,[IntPtr]::Zero)'); return true; }
  if (parts[0] === 'win' || parts[0] === 'windows') {
    const k = parts[1].toUpperCase().charCodeAt(0);
    await run(`[GaIn]::keybd_event(0x5B,0,0,[IntPtr]::Zero); [GaIn]::keybd_event(${k},0,0,[IntPtr]::Zero); [GaIn]::keybd_event(${k},0,2,[IntPtr]::Zero); [GaIn]::keybd_event(0x5B,0,2,[IntPtr]::Zero)`); return true;
  }
  let pre = '', key = '';
  for (const p of parts) { if (MODS[p]) pre += MODS[p]; else key = KEYS[p] || (p.length === 1 ? sk(p) : '{' + p.toUpperCase() + '}'); }
  if (!key) return false;
  await run(`[System.Windows.Forms.SendKeys]::SendWait('${(pre + (pre && key.length === 1 ? key : key)).replace(/'/g, "''")}')`);
  return true;
}

async function typeText(t, enter) {
  const old = clipboard.readText();
  clipboard.writeText(String(t || ''));
  await run(`[System.Windows.Forms.SendKeys]::SendWait('^v')`);
  await wait(250);
  if (enter) await run(`[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')`);
  setTimeout(() => { try { clipboard.writeText(old); } catch (e) {} }, 800);
}

/* foto de la pantalla principal (el personaje se esconde un momento para no taparla) */
async function shot() {
  const d = screen.getPrimaryDisplay(), s = d.scaleFactor || 1;
  const w = Math.round(d.size.width * s), h = Math.round(d.size.height * s), sc = Math.min(1, 1280 / w);
  try { if (pw) pw.setOpacity(0); await wait(80);
    const src = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: Math.round(w * sc), height: Math.round(h * sc) } });
    const m = src.find(x => String(x.display_id) === String(d.id)) || src[0];
    return m ? m.thumbnail.toDataURL() : null;
  } catch (e) { return null; } finally { if (pw) pw.setOpacity(1); }
}

async function act(a) {
  a = a || {};
  /* al pulsar, el personaje no recibe el clic */
  if (pw && ['click', 'scroll'].includes(a.t)) pw.setIgnoreMouseEvents(true);
  try { return await act2(a); } finally { if (pw) pw.setIgnoreMouseEvents(true, { forward: true }); }
}
async function act2(a) {
  switch (a.t) {
    case 'shot': return { img: await shot() };
    case 'click': { const [x, y] = toPx(a.x, a.y); const b = a.derecho ? [8, 16] : [2, 4];
      await run(`[GaIn]::SetCursorPos(${x},${y}); Start-Sleep -Milliseconds 60; [GaIn]::mouse_event(${b[0]},0,0,0,[IntPtr]::Zero); [GaIn]::mouse_event(${b[1]},0,0,0,[IntPtr]::Zero)` +
        (a.doble ? `; Start-Sleep -Milliseconds 90; [GaIn]::mouse_event(2,0,0,0,[IntPtr]::Zero); [GaIn]::mouse_event(4,0,0,0,[IntPtr]::Zero)` : ''));
      await wait(700); return { ok: true }; }
    case 'type': await typeText(a.texto, a.enviar); await wait(500); return { ok: true };
    case 'keys': { const ok = await pressKeys(a.teclas); await wait(600); return ok ? { ok: true } : { error: 'No conozco esas teclas' }; }
    case 'scroll': { const p = a.x != null ? toPx(a.x, a.y) : null; const n = (a.direccion === 'arriba' ? 1 : -1) * 120 * 4;
      await run((p ? `[GaIn]::SetCursorPos(${p[0]},${p[1]}); ` : '') + `[GaIn]::mouse_event(0x800,0,0,${n},[IntPtr]::Zero)`); await wait(600); return { ok: true }; }
    case 'open': { await pressKeys('win'); await wait(900); await typeText(a.nombre, false); await wait(1200);
      await run(`[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')`); await wait(2000); return { ok: true }; }
  }
  return { error: 'No sé hacer eso' };
}

function place() {
  const wa = screen.getPrimaryDisplay().workArea;
  return { x: wa.x + wa.width - W - 12, y: wa.y + wa.height - H - 8 };
}

function startFollow() {
  clearInterval(follow);
  follow = setInterval(() => {
    if (!pw) return;
    const c = screen.getCursorScreenPoint(), b = pw.getBounds();
    const px = b.x + W - PET / 2 - 12, py = b.y + H - PET / 2 - 8;
    pw.webContents.send('pet:cursor', { dx: c.x - px, dy: c.y - py });
    if (drag) { pw.setPosition(Math.round(c.x - drag.ox), Math.round(c.y - drag.oy)); return; }
    if (chatOpen || pc.follow === 'no') return;
    const now = Date.now();
    if (pc.follow === '10s' && now - lastMove < 10000) return;
    const dx = c.x - px, dy = c.y - py, dist = Math.hypot(dx, dy);
    if (dist < 140) { if (pc.follow === '10s') lastMove = now; return; }
    const step = Math.min(dist - 120, pc.follow === 'always' ? 7 : 14);
    pw.setPosition(Math.round(b.x + dx / dist * step), Math.round(b.y + dy / dist * step));
    pw.webContents.send('pet:walk', dx < 0 ? -1 : 1);
  }, 40);
}

function openPet() {
  if (pw) { pw.webContents.send('pet:cfg', pub()); return; }
  const p = place();
  pw = new BrowserWindow({
    width: W, height: H, x: p.x, y: p.y, frame: false, transparent: true, resizable: false, movable: true,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: false, focusable: true, show: false, backgroundColor: '#00000000',
    webPreferences: { preload: path.join(__dirname, 'petpre.js'), contextIsolation: true, sandbox: true, spellcheck: false }
  });
  pw.setAlwaysOnTop(true, 'screen-saver');
  pw.setVisibleOnAllWorkspaces(true);
  pw.setIgnoreMouseEvents(true, { forward: true });
  pw.loadFile(path.join(__dirname, 'gabot-pet.html'));
  pw.once('ready-to-show', () => { pw.showInactive(); pw.webContents.send('pet:cfg', pub()); });
  pw.on('closed', () => { pw = null; clearInterval(follow); });
  pw.webContents.on('will-navigate', e => e.preventDefault());
  pw.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  startFollow();
}
function closePet() { clearInterval(follow); if (pw) { pw.destroy(); pw = null; } }

let onChange = () => {};
function setup(cb) {
  if (cb) onChange = cb;
  load();
  /* desde OpenG */
  ipcMain.handle('gw:pet', (e, o) => {
    if (o && typeof o === 'object') {
      for (const k of ['who', 'key', 'alt', 'model', 'persona', 'follow']) if (typeof o[k] === 'string') pc[k] = o[k].slice(0, 400);
      if ('on' in o) pc.on = !!o.on;
      save();
      if (pc.on) openPet(); else closePet();
      onChange();
    }
    return pub();
  });
  /* desde la ventanita del personaje (solo desde ella) */
  const mine = e => pw && e.sender === pw.webContents;
  ipcMain.handle('pet:get', e => mine(e) ? { ...pub(), key: pc.key, alt: pc.alt, modelOk: pc.modelOk || '' } : null);
  ipcMain.on('pet:mouse', (e, inside) => { if (mine(e)) pw.setIgnoreMouseEvents(!inside, { forward: true }); });
  ipcMain.on('pet:chat', (e, open) => { if (!mine(e)) return; chatOpen = !!open; if (open) pw.focus(); else pw.blur(); });
  ipcMain.on('pet:drag', (e, on) => { if (!mine(e)) return;
    if (on) { const c = screen.getCursorScreenPoint(), b = pw.getBounds(); drag = { ox: c.x - b.x, oy: c.y - b.y }; } else { drag = null; lastMove = Date.now(); } });
  ipcMain.on('pet:model', (e, m) => { if (mine(e) && typeof m === 'string') { pc.modelOk = m; save(); } });
  ipcMain.handle('pet:act', (e, a) => mine(e) ? act(a) : null);
  ipcMain.on('pet:off', e => { if (mine(e)) off(); });
  if (pc.on) openPet();
}

function off() { pc.on = false; save(); closePet(); onChange(); }

module.exports = { setup, closePet, off, isOn: () => !!pc.on, cfg: () => pc };
