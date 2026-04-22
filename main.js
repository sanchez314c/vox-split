const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const fs = require('fs');

let mainWindow;

// Python environment path (will be set up)
const PYTHON_PATH = path.join(__dirname, '.venv', 'bin', 'python');
const SCRIPTS_PATH = path.join(__dirname, 'python');

// Linux-specific Chromium flags for stability and transparency
if (process.platform === 'linux') {
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('enable-transparent-visuals');
  app.commandLine.appendSwitch('disable-gpu-compositing');
}

const isMac = process.platform === 'darwin';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 700,
    minHeight: 500,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: true,
    roundedCorners: true,
    ...(isMac ? { titleBarStyle: 'hiddenInset' } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // Required for preload.js to use require() in Electron 41+
      // NEVER set experimentalFeatures: true — breaks contextBridge IPC on Linux
    },
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, 'icon.png'),
  });

  // Remove menu bar completely
  mainWindow.setMenuBarVisibility(false);
  mainWindow.setMenu(null);

  mainWindow.loadFile('index.html');

  // Prevent navigation away from app origin
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  // Prevent new window creation (e.g. target="_blank")
  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });

  // Show when ready to prevent white flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools only with explicit --dev flag
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  // 300ms delay on Linux for transparent visual initialization
  if (process.platform === 'linux') {
    setTimeout(createWindow, 300);
  } else {
    createWindow();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// ── Window Control IPC Handlers ──
ipcMain.handle('minimize-window', async () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('maximize-window', async () => {
  if (mainWindow) {
    mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
  }
});

ipcMain.handle('close-window', async () => {
  if (mainWindow) mainWindow.close();
});

// ── Application IPC Handlers ──

// Open file dialog
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Audio File',
    filters: [
      { name: 'Audio Files', extensions: ['wav', 'mp3', 'flac', 'ogg', 'm4a'] },
      { name: 'All Files', extensions: ['*'] }
    ],
    properties: ['openFile']
  });
  return result.canceled ? null : result.filePaths[0];
});

// Open folder dialog
ipcMain.handle('dialog:openFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Output Folder',
    properties: ['openDirectory', 'createDirectory']
  });
  return result.canceled ? null : result.filePaths[0];
});

// Run diarization
ipcMain.handle('process:diarize', async (event, audioPath, numSpeakers) => {
  // Validate inputs at IPC boundary
  if (typeof audioPath !== 'string' || !audioPath.trim()) {
    throw new Error('Invalid audio path');
  }
  const resolvedAudioPath = path.resolve(audioPath);
  if (!fs.existsSync(resolvedAudioPath) || !fs.statSync(resolvedAudioPath).isFile()) {
    throw new Error(`Audio file not found: ${resolvedAudioPath}`);
  }
  const speakers = Number(numSpeakers);
  if (!Number.isInteger(speakers) || speakers < 1 || speakers > 20) {
    throw new Error('numSpeakers must be an integer between 1 and 20');
  }

  return new Promise((resolve, reject) => {
    const pythonScript = path.join(SCRIPTS_PATH, 'diarize.py');

    // Check if Python environment exists
    const pythonCmd = fs.existsSync(PYTHON_PATH) ? PYTHON_PATH : 'python3';

    const proc = spawn(pythonCmd, [pythonScript, resolvedAudioPath, speakers.toString()]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      const text = data.toString();
      stdout += text;
      // Guard: window may have closed while Python was running
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('process:progress', text);
      }
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        try {
          // Parse JSON result from last line of stdout
          const lines = stdout.trim().split('\n');
          const resultLine = lines[lines.length - 1];
          const result = JSON.parse(resultLine);
          resolve(result);
        } catch (e) {
          reject(new Error(`Failed to parse result: ${e.message}\nOutput: ${stdout}`));
        }
      } else {
        reject(new Error(`Diarization failed (code ${code}): ${stderr || stdout}`));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to start process: ${err.message}`));
    });
  });
});

// Run extraction
ipcMain.handle('process:extract', async (event, audioPath, segments, speakers, outputDir) => {
  // Validate inputs at IPC boundary
  if (typeof audioPath !== 'string' || !audioPath.trim()) {
    throw new Error('Invalid audio path');
  }
  const resolvedAudioPath = path.resolve(audioPath);
  if (!fs.existsSync(resolvedAudioPath) || !fs.statSync(resolvedAudioPath).isFile()) {
    throw new Error(`Audio file not found: ${resolvedAudioPath}`);
  }
  if (!Array.isArray(segments) || !Array.isArray(speakers)) {
    throw new Error('segments and speakers must be arrays');
  }
  if (typeof outputDir !== 'string' || !outputDir.trim()) {
    throw new Error('Invalid output directory');
  }

  return new Promise((resolve, reject) => {
    const pythonScript = path.join(SCRIPTS_PATH, 'extract.py');
    const pythonCmd = fs.existsSync(PYTHON_PATH) ? PYTHON_PATH : 'python3';

    // Pass data as JSON argument
    const args = [
      pythonScript,
      resolvedAudioPath,
      JSON.stringify(segments),
      JSON.stringify(speakers),
      path.resolve(outputDir)
    ];

    const proc = spawn(pythonCmd, args);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      const text = data.toString();
      stdout += text;
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('process:progress', text);
      }
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        try {
          const lines = stdout.trim().split('\n');
          const resultLine = lines[lines.length - 1];
          const result = JSON.parse(resultLine);
          resolve(result);
        } catch (e) {
          reject(new Error(`Failed to parse result: ${e.message}`));
        }
      } else {
        reject(new Error(`Extraction failed: ${stderr || stdout}`));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to start process: ${err.message}`));
    });
  });
});

// Download YouTube audio
ipcMain.handle('process:downloadYoutube', async (event, url, outputDir) => {
  // Validate URL at IPC boundary — accepts youtube.com/watch?v=, /shorts/, youtu.be/, with optional query params
  const ytPattern = /^https?:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/)[\w-]{11}|youtu\.be\/[\w-]{11})(?:[?&][\w=&.%-]*)?$/;
  if (typeof url !== 'string' || !ytPattern.test(url)) {
    throw new Error('Invalid YouTube URL');
  }
  if (typeof outputDir !== 'string' || !outputDir.trim()) {
    throw new Error('Invalid output directory');
  }

  return new Promise((resolve, reject) => {
    const pythonScript = path.join(SCRIPTS_PATH, 'youtube_download.py');
    const pythonCmd = fs.existsSync(PYTHON_PATH) ? PYTHON_PATH : 'python3';

    const proc = spawn(pythonCmd, [pythonScript, url, outputDir]);

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      const text = data.toString();
      stdout += text;
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('process:progress', text);
      }
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        try {
          const lines = stdout.trim().split('\n');
          const resultLine = lines[lines.length - 1];
          const result = JSON.parse(resultLine);
          resolve(result);
        } catch (e) {
          reject(new Error(`Failed to parse result: ${e.message}`));
        }
      } else {
        reject(new Error(`Download failed: ${stderr || stdout}`));
      }
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to start process: ${err.message}`));
    });
  });
});

// Get OS temp directory (cross-platform, avoids hardcoded /tmp)
ipcMain.handle('app:getTempDir', async () => {
  return path.join(os.tmpdir(), 'voxsplit');
});

// Open external URL in default system browser
ipcMain.handle('shell:openExternal', async (event, url) => {
  // Validate URL is a safe https link before opening
  if (typeof url !== 'string' || !/^https:\/\//i.test(url)) {
    throw new Error(`Invalid URL: only https:// links are permitted`);
  }
  await shell.openExternal(url);
});

// Open folder in file manager — validate path exists and restrict to safe locations
ipcMain.handle('shell:openFolder', async (event, folderPath) => {
  if (typeof folderPath !== 'string' || !folderPath.trim()) {
    throw new Error('Invalid folder path');
  }
  // Resolve to absolute and verify it's an accessible directory
  const resolved = path.resolve(folderPath);

  // Block system-critical directories from being opened
  const blockedPrefixes = ['/etc', '/proc', '/sys', '/boot', '/root', '/var'];
  if (blockedPrefixes.some(p => resolved.startsWith(p + '/') || resolved === p)) {
    throw new Error(`Access denied: cannot open system directory`);
  }

  if (!fs.existsSync(resolved)) {
    throw new Error(`Folder not found: ${resolved}`);
  }
  const stat = fs.statSync(resolved);
  if (!stat.isDirectory()) {
    throw new Error(`Path is not a directory: ${resolved}`);
  }
  const err = await shell.openPath(resolved);
  if (err) {
    throw new Error(`Failed to open folder: ${err}`);
  }
});
