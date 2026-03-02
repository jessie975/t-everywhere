const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  translate: (text, sourceLang, targetLang) =>
    ipcRenderer.invoke('translate', text, sourceLang, targetLang),
  resizeWindow: (height) =>
    ipcRenderer.invoke('resize-window', height)
});
