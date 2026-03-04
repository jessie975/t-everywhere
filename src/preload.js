const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  translate: (text, sourceLang, targetLang) =>
    ipcRenderer.invoke('translate', text, sourceLang, targetLang),
  resizeWindow: (height) =>
    ipcRenderer.invoke('resize-window', height),
  getConfig: () =>
    ipcRenderer.invoke('get-config'),
  saveConfig: (config) =>
    ipcRenderer.invoke('save-config', config),
  onConfigUpdate: (callback) =>
    ipcRenderer.on('config-updated', callback)
});
