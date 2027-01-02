/* Puente de la ventanita del personaje de GaBot Pro */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('GaPet', {
  get: () => ipcRenderer.invoke('pet:get'),
  act: a => ipcRenderer.invoke('pet:act', a),
  mouse: inside => ipcRenderer.send('pet:mouse', !!inside),
  chat: open => ipcRenderer.send('pet:chat', !!open),
  drag: on => ipcRenderer.send('pet:drag', !!on),
  model: m => ipcRenderer.send('pet:model', String(m || '')),
  off: () => ipcRenderer.send('pet:off'),
  on: (ch, fn) => { if (['pet:cfg', 'pet:cursor', 'pet:walk'].includes(ch)) ipcRenderer.on(ch, (e, d) => fn(d)); }
});
