# CLAUDE.md — VoxSplit

## Project Overview

VoxSplit is an Electron + Python desktop application for speaker diarization and audio extraction. It identifies individual speakers in audio files and exports isolated speaker tracks.

## Architecture

- **Frontend**: Electron (main.js, renderer.js, index.html, styles.css, preload.js)
- **Backend**: Python scripts in `python/` (diarize.py, extract.py, youtube_download.py)
- **Models**: Pretrained speaker embedding models in `pretrained_models/`
- **Python Environment**: `.venv/` (local virtualenv)

## Running the App

```bash
# Linux (recommended)
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat

# Manual
npm start          # production mode
npm run dev        # with logging
```

## Key Files

| File | Purpose |
|------|---------|
| `main.js` | Electron main process, IPC handlers, Python spawner |
| `renderer.js` | UI logic, event handling |
| `preload.js` | Context bridge for secure IPC |
| `index.html` | App shell |
| `styles.css` | Neo-Noir Glass Monitor design system |
| `python/diarize.py` | Speaker diarization via SpeechBrain |
| `python/extract.py` | Audio segment extraction |
| `python/youtube_download.py` | yt-dlp audio download |

## Electron Notes

- Linux: uses `no-sandbox`, `enable-transparent-visuals`, `disable-gpu-compositing` flags
- Transparent frameless window with 300ms init delay on Linux
- IPC bridge via contextIsolation + preload.js (never nodeIntegration)
- **NEVER** set `experimentalFeatures: true` — breaks contextBridge IPC on Linux

## Python Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Ports

This app does not run a server. All processing is local via Python subprocess spawning.

## Author

J. Michaels | GitHub: sanchez314c | https://github.com/sanchez314c
