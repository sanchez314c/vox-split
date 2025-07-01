const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Dialog operations
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  openFolderDialog: () => ipcRenderer.invoke('dialog:openFolder'),

  // Processing operations
  diarize: (audioPath, numSpeakers) => ipcRenderer.invoke('process:diarize', audioPath, numSpeakers),
  extract: (audioPath, segments, speakers, outputDir) =>
    ipcRenderer.invoke('process:extract', audioPath, segments, speakers, outputDir),
  downloadYoutube: (url, outputDir) => ipcRenderer.invoke('process:downloadYoutube', url, outputDir),

  // App utilities
  getTempDir: () => ipcRenderer.invoke('app:getTempDir'),

  // Shell operations
  openFolder: (path) => ipcRenderer.invoke('shell:openFolder', path),
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),

  // Progress listener
  onProgress: (callback) => {
    ipcRenderer.on('process:progress', (event, data) => callback(data));
  },

  removeProgressListener: () => {
    ipcRenderer.removeAllListeners('process:progress');
  }
});

// Window controls API
contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),
});
