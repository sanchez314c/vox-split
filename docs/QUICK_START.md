# VoxSplit Quick Start

Get VoxSplit running in 5 minutes.

## Prerequisites

Check you have:
- [ ] Node.js 16+ — run `node --version`
- [ ] Python 3.10+ — run `python3 --version`
- [ ] Git — run `git --version`

## Install

```bash
# Clone repository
git clone https://github.com/sanchez314c/vox-split.git
cd vox-split

# Run automated setup
./setup.sh
```

This creates a Python environment and installs all dependencies.

## Run

```bash
# Linux
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat
```

## First Use

1. **Select Source** — Click "Local File" or "YouTube URL"
2. **Browse** — Click "Browse" to select an audio file (or paste YouTube URL)
3. **Speakers** — Choose how many speakers are in the audio (2-10)
4. **Next** — Click "Next" to start processing
5. **Wait** — Diarization runs (progress shown)
6. **Select** — Choose which speakers to extract (all selected by default)
7. **Extract** — Click "Extract Selected" or "Extract All"
8. **Done** — Click "Open Folder" to access extracted WAV files

## You Should See

- Frameless dark window with teal accents
- 4-step process (File Selection → Processing → Speaker Selection → Complete)
- Detected speakers with segment counts and durations
- Extracted WAV files in your output folder

## Troubleshooting

**"command not found"**
- Install Node.js: `sudo apt install nodejs npm` (Linux)
- Install Python: `sudo apt install python3 python3-venv` (Linux)

**"libsndfile.so missing"**
```bash
sudo apt install libsndfile1
```

**White screen on Linux**
- Use the run script: `./run-source-linux.sh`
- Don't run `electron .` directly

**YouTube download fails**
```bash
sudo apt install ffmpeg
```

## Next Steps

- Read [README.md](../README.md) for full documentation
- Check [FAQ.md](FAQ.md) for common questions
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for issues
- Review [ARCHITECTURE.md](ARCHITECTURE.md) for how it works

## What Now?

Try it with:
- A podcast episode (2-4 speakers)
- An interview recording
- A YouTube video

The extracted WAV files can be used in:
- Audio editing software (Audacity, Reaper)
- Video editing software
- Transcription tools
- Any application that needs isolated voice tracks
