# VoxSplit

![Electron](https://img.shields.io/badge/Electron-28.3.3-47848F?logo=electron)
![Python](https://img.shields.io/badge/Python-3.10-3776AB?logo=python)
![Node](https://img.shields.io/badge/Node.js-Required-339933?logo=node.js)
![License](https://img.shields.io/badge/License-MIT-green)
![Platform](https://img.shields.io/badge/Platform-Linux%20%7C%20macOS%20%7C%20Windows-lightgrey)

Desktop app for speaker diarization and audio extraction. Load an audio file (or pull one from YouTube), tell it how many speakers to expect, and it splits each voice into its own WAV file.

## What It Does

VoxSplit identifies individual speakers in a recording and exports each one as a separate audio track. Useful for interviews, podcasts, meetings, or any multi-person recording where you want isolated voice tracks.

**Features:**

- Speaker diarization via `simple-diarizer` (xvector embeddings + spectral clustering)
- Extracts each speaker's segments into a concatenated WAV file
- YouTube download built in — paste a URL and it fetches and converts automatically
- Supports WAV, MP3, FLAC, OGG, M4A input
- 2 to 10 speakers configurable
- Frameless glass UI with custom window controls
- Cross-platform: Linux, macOS, Windows

## Tech Stack

**Frontend**
- Electron 28.3.3
- HTML5 + CSS3 (Dark Neo Glass design)
- Vanilla JavaScript with Electron IPC

**Backend**
- Python 3.10
- `simple-diarizer` (xvec model, spectral clustering)
- `soundfile` + `numpy` for audio I/O and processing
- `yt-dlp` for YouTube download
- `torch` + `torchaudio` (required by diarizer)

**Build**
- `electron-builder` for AppImage and DEB packaging

## Quick Start

### Prerequisites

- Node.js 16+
- Python 3.10+ (conda or venv)
- Linux: `sudo apt install libsndfile1`
- ffmpeg (needed for YouTube audio conversion)

### Setup

```bash
git clone <repo-url>
cd vox-split

# Automated setup — creates .venv and installs all dependencies
./setup.sh
```

Or manually:

```bash
npm install
conda create -p .venv python=3.10 -y
conda activate ./.venv
pip install -r requirements.txt
```

### Run

```bash
# Linux
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat

# Or via npm
npm start
```

### Build

```bash
npm run build        # AppImage
npm run build:deb    # DEB package
```

## Usage

The app walks you through 4 steps:

1. **Select source** — pick a local audio file or paste a YouTube URL, set speaker count
2. **Processing** — diarization runs, progress shown in real time
3. **Speaker selection** — review detected speakers with segment counts and duration, pick which ones to extract
4. **Done** — output files listed, click to open the folder

Output files are named `<original_filename>_speaker_<N>.wav`.

## Configuration

### Speaker Count

Set to your best estimate before running. The diarizer uses this as a hard constraint. If unsure, err slightly high rather than low.

### Python Environment

The app looks for `.venv/bin/python` at startup. If not found, it falls back to `python3` on the system PATH. Run `./setup.sh` to create the environment.

### Linux Electron Sandbox

On most Linux systems you need:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

The run script handles this automatically. For a permanent fix:

```bash
echo "kernel.unprivileged_userns_clone=1" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

## Project Structure

```
vox-split/
├── main.js                  # Electron main process — window setup, IPC handlers
├── preload.js               # Context bridge (secure IPC between main/renderer)
├── renderer.js              # UI logic, state management, API calls
├── index.html               # App structure
├── styles.css               # Dark Neo Glass design tokens and component styles
├── python/
│   ├── diarize.py           # Runs simple-diarizer, returns segment JSON
│   ├── extract.py           # Reads audio, slices segments, writes WAV files
│   └── youtube_download.py  # Wraps yt-dlp CLI, converts to WAV
├── pretrained_models/       # Model cache (spkrec-xvect-voxceleb, auto-downloaded)
├── requirements.txt         # Python dependencies
├── setup.sh                 # One-command environment setup
├── run-source-linux.sh      # Dev launcher (Linux)
├── run-source-mac.sh        # Dev launcher (macOS)
├── run-source-windows.bat   # Dev launcher (Windows)
└── package.json             # Node deps, electron-builder config
```

## Troubleshooting

**Missing libsndfile**
```bash
sudo apt install libsndfile1
```

**YouTube download fails**
```bash
# Update yt-dlp
conda activate ./.venv && pip install --upgrade yt-dlp
# Also check ffmpeg is installed
sudo apt install ffmpeg
```

**Python environment not found**
```bash
ls .venv/bin/python   # verify it exists
./setup.sh            # recreate if missing
```

**Black/white flash on Linux startup**
This is the 300ms transparency delay in `main.js`. It's intentional — Chromium needs time to initialize compositing on Linux.

## License

MIT — see [LICENSE](LICENSE)

## Author

J. Michaels
