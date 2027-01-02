/* Puente para OpenG: solo lo ve la web de Ga Corporation */
const { contextBridge, ipcRenderer } = require('electron');
if (location.host === 'ga-corporation.vercel.app') {
  contextBridge.exposeInMainWorld('GaWindows', {
    webview: true,
    get: () => ipcRenderer.invoke('gw:get'),
    set: o => ipcRenderer.invoke('gw:set', o),
    capture: () => ipcRenderer.invoke('gw:capture'),
    quit: () => ipcRenderer.invoke('gw:quit'),
    shutdown: () => ipcRenderer.invoke('gw:shutdown'),
    petOutside: o => ipcRenderer.invoke('gw:pet', o || null)
  });
}
