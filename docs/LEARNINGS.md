# VoxSplit Development Learnings

Notes from development, gotchas, and things that didn't work.

## Electron Gotchas

### Context Isolation is Non-Negotiable

**Lesson:** Always use `contextIsolation: true` and a preload script.

**Why:** Direct nodeIntegration is insecure. The preload bridge is the only safe way to expose APIs to the renderer.

**Gotcha:** The preload script must expose everything the renderer needs. No direct access to Node.js APIs from renderer.

---

### experimentalFeatures Breaks IPC on Linux

**Lesson:** NEVER set `experimentalFeatures: true` in webPreferences.

**Why:** This flag breaks contextBridge IPC on Linux. The renderer cannot communicate with the main process.

**Cost:** 2 hours of debugging why IPC calls were failing.

**Fix:** Remove the flag. If you need experimental features, find another way.

---

### Transparent Window Flash on Linux

**Lesson:** Electron windows flash white before transparency initializes on Linux.

**Solution:** Add 300ms delay before calling `createWindow()` on Linux only.

```javascript
if (process.platform === 'linux') {
  setTimeout(createWindow, 300);
} else {
  createWindow();
}
```

**Why:** Chromium needs time to initialize compositing before transparency works.

---

### Drag Regions Must Be Explicit

**Lesson:** If you use `-webkit-app-region: drag`, you MUST opt-out every interactive element.

**Fix:** Add `-webkit-app-region: no-drag` to:
- Buttons
- Inputs
- Selects
- Links
- Any clickable element

**Gotcha:** Forgetting this makes UI unclickable. The window drags instead of buttons working.

---

## Python Subprocess Gotchas

### JSON Result Must Be Last Line

**Lesson:** Python scripts should print progress to stdout, but the final line must be valid JSON.

**Pattern:**
```python
print("Processing...", flush=True)
# ... do work ...
print(json.dumps(result))
```

**Why:** The Electron main process parses the last line of stdout as JSON. Any trailing output breaks parsing.

---

### Flush Stdout for Progress

**Lesson:** Always use `flush=True` when printing progress.

**Why:** Python buffers stdout. Without flushing, the renderer doesn't see progress updates until the buffer fills or the process exits.

```python
print("Loading model...", flush=True)
```

---

### Type Conversion Between Python and JSON

**Lesson:** JSON keys are always strings, even if you use integers in Python.

**Gotcha:**
```python
stats = {0: {...}, 1: {...}}  # Python dict with int keys
json.dumps(stats)  # Becomes {"0": {...}, "1": {...}}
```

**Fix:** When parsing in JavaScript, convert back:
```javascript
const speakerId = parseInt(key, 10);
```

---

### Path Traversal Prevention

**Lesson:** Always resolve paths before passing to subprocess.

**Fix:**
```python
audio_path = os.path.realpath(audio_path)
if not os.path.exists(audio_path):
    raise ValueError("File not found")
```

**Why:** Prevents symlink attacks and ensures consistent paths.

---

## UI/UX Learnings

### Select All by Default

**Lesson:** In multi-select lists, select all items by default.

**Why:** Users expect "all" unless they specifically want to exclude something. Deselecting is easier than selecting.

**Implementation:**
```javascript
state.selectedSpeakers = speakers.map(s => parseInt(s, 10));
```

---

### Progress Feedback is Critical

**Lesson:** Long-running operations must show progress.

**Why:** Without feedback, users think the app crashed. Diarization can take minutes.

**Solution:** Stream Python stdout to UI as progress events.

---

### Error Recovery with Back Button

**Lesson:** When operations fail, offer to go back and try again.

**Why:** Users don't want to restart the app. They want to fix the issue and retry.

**Pattern:**
```javascript
setTimeout(() => {
  if (confirm(`Error: ${error}\n\nGo back?`)) {
    showStep(1);
  }
}, 500);
```

---

## ML/Audio Learnings

### Speaker Count is a Hard Constraint

**Lesson:** The diarizer treats `num_speakers` as a hard constraint, not a hint.

**Implication:** If you specify 3 speakers but there are 2, one speaker gets split into 2 IDs. If there are 4, 2 get merged.

**Best Practice:** Use the actual number of speakers. If unsure, slightly higher is better than lower.

---

### Stereo to Mono Conversion

**Lesson:** Always convert stereo audio to mono before processing.

**Why:** Diarization models expect mono. Stereo can cause issues.

**Implementation:**
```python
if len(audio.shape) > 1:
    audio = audio.mean(axis=1)
```

---

### First Run Downloads Models

**Lesson:** The first run downloads ML models (~500MB) with no progress indication.

**User Impact:** Users think the app is frozen.

**Mitigation:** Show a "Downloading models..." message before first diarization. (Not yet implemented)

---

## YouTube Download Gotchas

### Filename Sanitization is Required

**Lesson:** YouTube video titles contain characters that break shell commands.

**Fix:** Strip problematic characters:
```python
def sanitize_filename(name):
    name = re.sub(r'[<>:"/\\|?*()\'`$!&;]', '', name)
    name = name.replace(' ', '_')
    return name.strip('_')
```

---

### yt-dlp Output Must Be Captured

**Lesson:** yt-dlp outputs to both stdout and stderr.

**Fix:** Redirect stderr to stdout:
```python
process = subprocess.Popen(
    cmd,
    stdout=subprocess.PIPE,
    stderr=subprocess.STDOUT,  # Redirect stderr to stdout
    text=True
)
```

---

## Platform-Specific Gotchas

### Linux Sandbox Requires Kernel Flag

**Lesson:** Electron's sandbox needs `kernel.unprivileged_userns_clone=1` on Linux.

**Temporary Fix:** Apply in run script: `sudo sysctl -w kernel.unprivileged_userns_clone=1`

**Permanent Fix:** Add to `/etc/sysctl.conf`:
```
kernel.unprivileged_userns_clone=1
```

---

### macOS Title Bar Style

**Lesson:** Use `titleBarStyle: 'hiddenInset'` on macOS for custom title bars.

**Why:** Provides the system traffic lights (red/yellow/green) while allowing custom title bar content.

---

## Architecture Decisions

### Why Python Subprocesses Instead of Node.js

**Rationale:**
- ML libraries (simple-diarizer, torch) are Python-native
- No good Node.js equivalents
- Python subprocess isolation prevents ML crashes from crashing Electron
- Proven, stable libraries

**Trade-off:** Slower communication (IPC vs in-process), but worth it for library access.

---

### Why simple-diarizer Instead of Custom

**Rationale:**
- Pre-built, tested pipeline
- Handles xvector embeddings and clustering
- Active development
- Good documentation

**Trade-off:** Less control, but faster development. Custom implementation would take weeks.

---

## Future Improvements

### What We'd Do Differently

1. **Add Tests Earlier:** No tests existed initially. Adding them now is harder.
2. **Better Error Messages:** Generic errors don't help users. Specific error messages reduce support burden.
3. **Progress for Model Download:** First run is confusing without progress.
4. **Batch Processing:** Processing multiple files is a common request.
5. **CLI Interface:** Power users want command-line access.

---

## Resources That Helped

- [Electron Security Checklist](https://www.electronjs.org/docs/latest/tutorial/security)
- [simple-diarizer Documentation](https://github.com/jimmyyihua/simple-diarizer)
- [yt-dlp Documentation](https://github.com/yt-dlp/yt-dlp)
- [Python SoundFile Docs](https://pysoundfile.readthedocs.io/)

---

## Contributing Your Learnings

If you work on VoxSplit and discover something new, please add it here.

Pull requests welcome!
