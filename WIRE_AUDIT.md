# WIRE_AUDIT.md — VoxSplit Full-Stack Data Flow Trace

**Date:** 2026-04-17
**Stack:** Electron 41 + Python subprocess
**Architecture:** index.html → renderer.js → preload.js (contextBridge) → main.js (ipcMain) → python/*.py

---

## Wire Inventory

### Layer 1: DOM → Renderer (index.html → renderer.js)

| DOM ID | renderer.js Line | Action | Status |
|--------|-----------------|--------|--------|
| `window-minimize-btn` | 39 | click → electronAPI.minimizeWindow() | GOOD |
| `window-maximize-btn` | 42 | click → electronAPI.maximizeWindow() | GOOD |
| `window-close-btn` | 45 | click → electronAPI.closeWindow() | GOOD |
| `about-btn` | 58 | click → show aboutOverlay | GOOD |
| `aboutOverlay` | 59, 75 | click (backdrop) → close | GOOD |
| `aboutCloseBtn` | 69 | click → close about | GOOD |
| `aboutGithubLink` | 61, 90 | click → api.openExternal(github) | GOOD |
| `stepText` | 164 | textContent update | GOOD |
| `step1`–`step4` | 163 | classList toggle (active) | GOOD |
| `btnLocal` | 100, 120 | click → setSource('local') | GOOD |
| `btnYoutube` | 101, 121 | click → setSource('youtube') | GOOD |
| `localInput` | 123 | classList toggle (hidden) | GOOD |
| `youtubeInput` | 124 | classList toggle (hidden) | GOOD |
| `filePath` | 142, 180, 513 | value read/write | GOOD |
| `browseFileBtn` | 104 | click → browseFile() | GOOD |
| `youtubeUrl` | 187, 514 | value read/write | GOOD |
| `numSpeakers` | 172, 516 | value read/write | GOOD |
| `nextBtn` | 108 | click → goToStep2() | GOOD |
| `processStatus` | 214, 401, 421 | textContent update | GOOD |
| `progressText` | 215, 271, 402, 422 | textContent update | GOOD |
| `progressFill` | — | CSS-only decorative animation | DECORATIVE |
| `speakerList` | 282 | innerHTML rebuild | GOOD |
| `speakerTitle` | 283 | textContent update | GOOD |
| `outputDir` | 147, 155, 393, 515 | value read/write | GOOD |
| `browseOutputBtn` | 105 | click → browseOutputFolder() | GOOD |
| `backBtn` | 109 | click → goToStep1() | GOOD |
| `extractSelectedBtn` | 110 | click → extractSelected() | GOOD |
| `extractAllBtn` | 111 | click → extractAll() | GOOD |
| `openFolderBtn` | 112 | click → openOutputFolder() | GOOD |
| `startOverBtn` | 113 | click → startOver() | GOOD |
| `completeTitle` | 435 | textContent update | GOOD |
| `outputFiles` | 436 | innerHTML rebuild | GOOD |
| `completeSummary` | 437 | textContent update | GOOD |
| `statusBarIndicator` | 20 | className update | GOOD |
| `statusBarText` | 21 | textContent update | GOOD |
| `statusBarItems` | 32 | textContent update | GOOD |

### Layer 2: Renderer → Preload → Main (window.api / window.electronAPI → ipcMain.handle)

| renderer.js Call | preload.js Method | IPC Channel | main.js Handler | Status |
|-----------------|-------------------|-------------|-----------------|--------|
| `window.api.openFileDialog()` | line 5 | `dialog:openFile` | line 113 | GOOD |
| `window.api.openFolderDialog()` | line 6 | `dialog:openFolder` | line 126 | GOOD |
| `window.api.diarize(path, num)` | line 9 | `process:diarize` | line 135 | GOOD |
| `window.api.extract(path, segs, spks, dir)` | line 10-11 | `process:extract` | line 196 | GOOD |
| `window.api.downloadYoutube(url, dir)` | line 12 | `process:downloadYoutube` | line 264 | GOOD |
| `window.api.getTempDir()` | line 15 | `app:getTempDir` | line 317 | GOOD |
| `window.api.openFolder(path)` | line 18 | `shell:openFolder` | line 331 | GOOD |
| `window.api.openExternal(url)` | line 19 | `shell:openExternal` | line 322 | GOOD |
| `window.electronAPI.minimizeWindow()` | line 33 | `minimize-window` | line 96 | GOOD |
| `window.electronAPI.maximizeWindow()` | line 34 | `maximize-window` | line 100 | GOOD |
| `window.electronAPI.closeWindow()` | line 35 | `close-window` | line 106 | GOOD |

### Layer 3: Main → Renderer Events (webContents.send → ipcRenderer.on)

| main.js Send | preload.js Listener | renderer.js Handler | Status |
|-------------|--------------------|--------------------|--------|
| `process:progress` (line 165, 233, 287) | `ipcRenderer.on('process:progress')` (line 23) | `window.api.onProgress(cb)` → `updateProgress()` (line 53) | GOOD |

### Layer 4: Main → Python Subprocess Wires

#### diarize.py

| Wire | main.js (line) | Python (argv) | stdout Protocol | Status |
|------|---------------|---------------|-----------------|--------|
| Spawn args | `spawn(python, [script, audioPath, numSpeakers])` (155) | `sys.argv[1]`=audio_path, `sys.argv[2]`=num_speakers | Progress lines (flush) + final JSON `{segments, stats, num_segments, num_speakers}` | GOOD |
| Parse | Last line JSON.parse (179) | JSON result (82) | Renderer uses `segments`, `stats` | GOOD |
| Validation | main.js: 1≤N≤20 int (144-147) | Python: 1≤N≤20 int (17-19) | Matching ranges | GOOD |

#### extract.py

| Wire | main.js (line) | Python (argv) | stdout Protocol | Status |
|------|---------------|---------------|-----------------|--------|
| Spawn args | `spawn(python, [script, audioPath, segments_json, speakers_json, outputDir])` (217-223) | `sys.argv[1]`=audio_path, `[2]`=segments JSON, `[3]`=speakers JSON, `[4]`=output_dir | Progress lines + final JSON `{files, total_duration, count}` | GOOD |
| Parse | Last line JSON.parse (247) | JSON result (124) | Renderer uses `files`, `total_duration` | GOOD |
| Validation | main.js: array checks (205-207) | Python: validates structure (23-47) | Matching | GOOD |

#### youtube_download.py

| Wire | main.js (line) | Python (argv) | stdout Protocol | Status |
|------|---------------|---------------|-----------------|--------|
| Spawn args | `spawn(python, [script, url, outputDir])` (278) | `sys.argv[1]`=url, `[2]`=output_dir | Progress lines + final JSON `{path, title, duration}` | GOOD |
| Parse | Last line JSON.parse (299) | JSON result (113) | Renderer uses `path` | GOOD |
| URL validation | main.js regex (266) | Python regex (22-23) | Matching patterns | GOOD |

---

## Summary

| Metric | Count |
|--------|-------|
| **Wires traced** | 42 |
| **Dead wires** | 0 |
| **Orphans** | 0 |
| **Fixes applied** | 0 |

### Notes

1. **`progressFill`** (index.html:113) — has `id` but renderer.js never references it. Purely CSS-driven decorative element (`progressPulse` animation). Not a functional dead wire.
2. **Extra data fields** — diarize.py returns `num_segments` and `num_speakers` that renderer.js doesn't use. Harmless extra data in JSON response, not a wire issue.
3. **Security** — all IPC boundaries validate inputs. Python validates argv independently. Defense-in-depth on URL patterns (renderer + main.js + python all validate YouTube URLs).

---

**Status:** DONE
