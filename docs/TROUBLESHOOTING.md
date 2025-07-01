# VoxSplit Troubleshooting Guide

Common issues and how to fix them.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Startup Issues](#startup-issues)
- [Processing Issues](#processing-issues)
- [Output Issues](#output-issues)
- [Platform-Specific Issues](#platform-specific-issues)

---

## Installation Issues

### "Module not found: simple-diarizer"

**Problem:** Python dependency not installed.

**Solution:**
```bash
cd vox-split
source .venv/bin/activate
pip install -r requirements.txt
```

If `.venv` doesn't exist:
```bash
./setup.sh
```

---

### "command not found: npm"

**Problem:** Node.js not installed.

**Solution:**
```bash
# Ubuntu/Debian
sudo apt install nodejs npm

# macOS
brew install node

# Verify
node --version  # Should be 16+
npm --version
```

---

### "python3: command not found"

**Problem:** Python not installed or not in PATH.

**Solution:**
```bash
# Ubuntu/Debian
sudo apt install python3 python3-venv

# macOS
brew install python@3.10

# Verify
python3 --version  # Should be 3.10+
```

---

### "libsndfile.so: cannot open shared object"

**Problem:** Missing system library for audio I/O.

**Solution:**
```bash
sudo apt install libsndfile1
```

---

## Startup Issues

### "Electron failed to install correctly"

**Problem:** Electron binary corrupted or incomplete.

**Solution:**
```bash
rm -rf node_modules
npm install
npm start
```

---

### White screen on startup

**Problem:** Transparency not initialized (Linux only).

**Solution:**
Use the run script which handles the delay:
```bash
./run-source-linux.sh
```

Don't run `electron .` directly on Linux.

---

### "Cannot find module 'preload.js'"

**Problem:** Working directory incorrect.

**Solution:**
```bash
cd vox-split  # Go to project root
npm start
```

---

### Window doesn't appear

**Problem:** Electron launched but window not visible.

**Solution:**
Check if process is running:
```bash
ps aux | grep electron
```

If running, check for errors:
```bash
npm run dev  # Opens DevTools
```

---

## Processing Issues

### "File not found: <path>"

**Problem:** Audio file path incorrect or file doesn't exist.

**Solution:**
- Verify file exists: `ls -la /path/to/audio.wav`
- Use absolute paths, not relative
- Check file permissions: `chmod +r /path/to/audio.wav`

---

### "Invalid num_speakers argument"

**Problem:** Speaker count out of range (1-20).

**Solution:**
- Select between 2-10 speakers in UI
- Python script allows 1-20, but UI limits to 10

---

### "Missing dependency: torch"

**Problem:** ML framework not installed.

**Solution:**
```bash
source .venv/bin/activate
pip install torch torchaudio
```

---

### Diarization hangs indefinitely

**Problem:** Large file or ML model loading.

**Solution:**
- Wait 2-5 minutes for first run (downloads models)
- Check if process is using CPU: `top`
- Kill and restart if truly stuck: `pkill -f diarize`

---

### "Failed to parse result"

**Problem:** Python script didn't output valid JSON.

**Solution:**
Run Python script directly to see error:
```bash
source .venv/bin/activate
python python/diarize.py /path/to/audio.wav 2
```

Look for errors in output.

---

### YouTube download fails

**Problem:** Various causes.

**Solutions:**

1. **Update yt-dlp:**
```bash
source .venv/bin/activate
pip install --upgrade yt-dlp
```

2. **Install ffmpeg:**
```bash
sudo apt install ffmpeg
```

3. **Check URL is valid:**
- Must be public video (not private/unlisted)
- Must be YouTube (not other sites)

4. **Network issue:**
- Check internet connection
- Try different video

---

## Output Issues

### No output files created

**Problem:** Extraction failed silently.

**Solution:**
1. Check output directory is writable:
```bash
ls -ld /path/to/output
chmod +w /path/to/output
```

2. Run extract script manually:
```bash
source .venv/bin/activate
python python/extract.py /path/to/audio.wav '[]' '[0]' /tmp/output
```

---

### Output files are silent

**Problem:** Audio extraction produced empty files.

**Possible Causes:**
- Speaker had no speaking segments
- All segments were filtered out
- Audio file was corrupt

**Solution:**
Check speaker stats in Step 3. If duration is 0, that speaker has no audio.

---

### Output files play too fast/slow

**Problem:** Sample rate mismatch.

**Solution:**
This shouldn't happen with VoxSplit (uses original sample rate). If it does, it's a bug. Please report with:
- Input file format
- Output file format
- Player used

---

## Platform-Specific Issues

### Linux

#### Sandbox error: "credentials.cc: Permission denied"

**Solution:**
```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

Or use run script which applies this automatically:
```bash
./run-source-linux.sh
```

#### Window controls don't work

**Problem:** Title bar drag region interfering.

**Solution:**
This is a known issue. Click slightly below the window controls, or use keyboard:
- Alt+F4 (close)
- Super+↓ (minimize)
- Super+↑ (maximize)

#### AppImage won't run

**Solution:**
```bash
chmod +x VoxSplit-1.0.0.AppImage
./VoxSplit-1.0.0.AppImage
```

If FUSE error:
```bash
./VoxSplit-1.0.0.AppImage --appimage-extract
./squashfs-root/AppRun
```

---

### macOS

#### "VoxSplit is damaged and can't be opened"

**Problem:** Gatekeeper blocking app.

**Solution:**
```bash
xattr -cr /Applications/VoxSplit.app
```

Or right-click app → Open → confirm.

#### Python import errors

**Problem:** Python architecture mismatch.

**Solution:**
Rebuild Python environment:
```bash
rm -rf .venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

---

### Windows

#### "Windows protected your PC"

**Problem:** SmartScreen blocking unsigned app.

**Solution:**
Click "More info" → "Run anyway".

#### "MSVCP140.dll missing"

**Problem:** Visual C++ Redistributable not installed.

**Solution:**
Download and install from Microsoft:
https://aka.ms/vs/17/release/vc_redist.x64.exe

---

## Debug Mode

To enable detailed logging:

```bash
# Linux/macOS
ELECTRON_ENABLE_LOGGING=1 npm run dev

# Windows
set ELECTRON_ENABLE_LOGGING=1
npm run dev
```

This opens DevTools and logs all Electron activity.

---

## Getting Help

If none of these solutions work:

1. **Check existing issues:** https://github.com/sanchez314c/vox-split/issues
2. **Search error message:** Copy error into search engine
3. **Open new issue:** Use bug report template with:
   - VoxSplit version
   - OS and version
   - Python and Node versions
   - Full error message
   - Steps to reproduce

---

## Next Steps

- [FAQ.md](FAQ.md) — Common questions
- [INSTALLATION.md](INSTALLATION.md) — Setup guide
- [DEVELOPMENT.md](DEVELOPMENT.md) — Debugging tips
