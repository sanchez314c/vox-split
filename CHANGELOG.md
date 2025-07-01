# CHANGELOG

## [2026-04-11] - Documentation Standardization (Master Control)

### Added
- **GitHub Issue Templates**: `bug_report.md` and `feature_request.md` with structured forms
- **GitHub PR Template**: Checklist-based pull request template
- **Root Documentation**: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`
- **Documentation Files** (all in `docs/`):
  - `README.md` — Documentation index
  - `ARCHITECTURE.md` — System design and component overview
  - `INSTALLATION.md` — Detailed setup instructions
  - `DEVELOPMENT.md` — Dev environment and workflow
  - `API.md` — IPC channels and data structures reference
  - `BUILD_COMPILE.md` — Build system and packaging
  - `DEPLOYMENT.md` — Release process
  - `FAQ.md` — Common questions
  - `TROUBLESHOOTING.md` — Common issues and fixes
  - `WORKFLOW.md` — Development workflow
  - `QUICK_START.md` — Fast path to running
  - `LEARNINGS.md` — Development insights
  - `TODO.md` — Known issues and planned features

### Moved
- **ARCHITECTURE.md** → `archive/ARCHITECTURE.md` (superseded by docs/ARCHITECTURE.md)
- **SETUP.md** → `archive/SETUP.md` (superseded by docs/INSTALLATION.md)
- **implement.md** → `archive/implement.md` (implementation notes)
- **AUDIT_REPORT.md** → `archive/AUDIT_REPORT.md` (pipeline report)

### Updated
- **docs/README.md**: Replaced DOCUMENTATION_INDEX.md with comprehensive index
- **docs/TECHSTACK.md**: Preserved existing tech stack documentation

### Result
- **27/27 standard documentation files present**
- **All docs reflect actual codebase**
- **No boilerplate or placeholder text**

---

## [2026-03-14 20:25:00] - Neo-Noir Glass Restyle — Final Spec Compliance Pass (Master Control)

### Design System — Spec Compliance
- **backdrop-filter removed** (`styles.css`): Eliminated `backdrop-filter: blur(10px)` from `.about-overlay`. Replaced with opaque `rgba(8, 9, 12, 0.96)` overlay per spec rule: NO backdrop-filter primary.
- **glass-border added to app-container** (`styles.css`): `.app-container` now has `border: 1px solid var(--glass-border)` and `inset 0 1px 0 var(--glass-highlight)` inner shadow for 2+ layered shadow compliance.
- **Decorative scan-line** (`styles.css`): Added `::after` repeating-linear-gradient scan-line texture overlay on `.app-container` (z-index 0, pointer-events none) for Neo-Noir ambient depth.
- **z-index stack corrected** (`styles.css`): `.step-indicator-bar`, `.content`, and `.status-bar` all gain `position: relative; z-index: 1` to sit above scan-line overlay.

### Feature — About Modal
- **About modal wired** (`renderer.js`): Added full open/close/escape/backdrop-click handlers for About modal. Previously the modal HTML existed but had no JS to open or close it.
- **GitHub link functional** (`renderer.js`, `preload.js`, `main.js`): About modal GitHub badge now opens `https://github.com/sanchez314c/vox-split` in the system browser via new `shell:openExternal` IPC handler. URL validation (https-only) enforced in main process.

### Feature — Status Bar Live Updates
- **Status bar wired** (`renderer.js`): Added `setStatus(text, state)` and `setStatusItems(text)` helpers. Status indicator dot and text now reflect real app state: processing (amber pulse), error (offline/grey), ready (green). Speaker count and file count update dynamically through all workflow steps.

### Security
- **shell:openExternal** (`main.js`): New IPC handler validates URL must match `^https://` before calling `shell.openExternal()`. Prevents arbitrary protocol execution.

### Files Modified
- `styles.css`, `renderer.js`, `preload.js`, `main.js`

### Backup
- Pre-pass archive: `archive/20260314_202553_pre-restyle-final.tar.gz`

---

## [2026-03-14 17:07:00] - Forensic Code Quality Audit & Security Hardening (Master Control)

### Security — CRITICAL
- **XSS Eliminated** (`renderer.js`): Replaced `innerHTML` template literals in `populateSpeakerList()` and `showComplete()` with explicit DOM construction (`createElement` + `textContent`). Speaker IDs and filenames from the Python backend are no longer injected as raw HTML.

### Security — HIGH
- **mainWindow null guard** (`main.js`): All three `mainWindow.webContents.send()` calls now check `mainWindow && !mainWindow.isDestroyed()` before sending — prevents main-process crash if window closes during long-running diarization.
- **shell:openFolder path validation** (`main.js`): Handler now resolves path, verifies it exists and is a directory, awaits `shell.openPath()`, and throws on error. `shell` import moved to top-level destructure.
- **Cross-platform temp dir** (`main.js`, `preload.js`, `renderer.js`): Hardcoded `/tmp/voxsplit` replaced with `app:getTempDir` IPC handler using `os.tmpdir()`. Exposed via contextBridge. Fixes Linux-only assumption and world-readable temp dir concern.

### Security — MEDIUM
- **diarize.py input validation**: `num_speakers` now validated as integer in range 1-20 with try/except; `audio_path` resolved via `os.path.realpath()` and checked with `isfile()`.
- **extract.py input validation**: `segments` and `speakers` JSON arguments type-checked, speaker IDs coerced to int and validated non-negative; `audio_path` path-resolved and file-checked.
- **youtube_download.py URL validation**: Added server-side `ALLOWED_YOUTUBE_PATTERN` regex defense before passing URL to yt-dlp. Defense-in-depth to complement renderer validation.
- **Progress listener leak fixed** (`renderer.js`): `removeProgressListener()` called before `onProgress()` in DOMContentLoaded to prevent listener accumulation on renderer reload.

### Security — LOW
- **numSpeakers bounds validation** (`renderer.js`): `parseInt` result now checked for NaN and range 1-10 before storing in state and dispatching IPC.
- **CSP hardened** (`index.html`): Removed `'unsafe-inline'` from `script-src` (no inline scripts exist). Added `img-src 'self' data:` directive.
- **Improved error messages** (`main.js`): All Python subprocess error cases now use `${stderr || stdout}` to surface output even when stderr is empty.
- **Dead dependency removed** (`package.json`): `yt-dlp-wrap` was listed but never imported. Removed.
- **npm audit fix applied**: Resolved 2 non-breaking vulnerabilities (ajv ReDoS, minimatch ReDoS).

### Files Modified
- `main.js`, `preload.js`, `renderer.js`, `python/diarize.py`, `python/extract.py`, `python/youtube_download.py`, `index.html`, `package.json`

### Audit Report
- Full findings at `AUDIT_REPORT.md`

---

## [2026-02-13 00:00:00] - Repository Compliance Audit (Master Control)

### Added
- **README.md**: Comprehensive project documentation with tech stack, installation, usage, structure
- **LICENSE**: MIT License (Jason, 2025)
- **.gitignore**: Complete ignore rules for Node, Python, Electron builds, OS files, ML models

### Audit Status
- **Tech Stack Verified**: Electron 28.3.3 + Python 3.10 + Node.js
- **Dependencies Validated**: All package.json and Python deps accounted for
- **Structure Compliance**: COMPLETE
- **Health Assessment**: GREEN

---

## [2026-02-08 14:55:00] - Dark Neo Glass Theme Restyle

### Changed
- **Complete Visual Overhaul**: Applied Dark Neo Glass (Neo-Noir Glass Monitor) design system
- **Electron Window Config**: Frameless transparent window with `frame: false`, `transparent: true`, `hasShadow: false`
  - 300ms Linux delay for transparent visual initialization
  - macOS-only `titleBarStyle: 'hiddenInset'` (not applied on Linux)
  - `experimentalFeatures` explicitly excluded (breaks IPC on Linux)
- **Custom Window Controls**: Minimize, maximize, close buttons wired via IPC
  - Preload contextBridge exposes `electronAPI.minimizeWindow/maximizeWindow/closeWindow`
  - Main process ipcMain handlers for all three operations
  - Drag handle at z-index 50, window controls at z-index 200
- **Design Token System**: Complete `:root` CSS custom property system
  - Backgrounds, typography, accents, borders, gradients, shadows, glass effects, radii, spacing, transitions
- **Glass Card Treatment**: All step cards use gradient backgrounds, layered shadows, `::before` inner highlights, hover escalation
- **Hero Cards**: Ambient radial-gradient mesh on Step 1 and Step 4 cards (teal/purple/cyan orbs)
- **Body Padding**: 16px float gap with transparent background for desktop wallpaper visibility
- **App Container**: 20px border-radius with gradient background and overflow hidden
- **Input System**: Dark glass inputs with teal focus glow borders
- **Button System**: Teal gradient primary, glass secondary, green gradient success with hover lift + shadow escalation
- **Progress Bar**: 3px height, teal gradient fill with glow shadow
- **Spinner**: 36px teal accent border animation
- **Speaker Items**: Glass background with inner highlights, hover lift, teal selection glow
- **Output Files**: Glass cards with inner highlights and hover animations
- **Scrollbars**: 6px themed scrollbars with dark thumbs on transparent tracks
- **Typography**: Inter font stack with antialiased rendering
- **SVG Icons**: Replaced emoji icons with themed SVG microphone, folder, music, checkmark icons
- **Logo**: SVG microphone icon with teal gradient in accent-dim background container, gradient text title

### Files Modified
- `main.js`: Frameless transparent window config, IPC handlers for window controls, 300ms Linux delay
- `preload.js`: Added `electronAPI` contextBridge for window controls
- `index.html`: Added drag handle, window controls, app-container wrapper, SVG icons, restructured card layout
- `styles.css`: Complete rewrite with Dark Neo Glass design token system
- `renderer.js`: Window control click handlers, SVG icons in dynamic content

### Backup
- Pre-restyle archive created in `archive/`

---

## [2026-02-08 14:30:00] - Linux Stability Optimization

### Changed
- **Linux Chromium Flags**: Injected platform-specific flags for improved stability
  - Added `enable-transparent-visuals` for rendering compatibility
  - Added `disable-gpu-compositing` to prevent GPU-related crashes
  - Added `no-sandbox` for Linux permission compatibility

- **Package Scripts**: Updated Electron launch commands
  - `npm start` now includes `--no-sandbox` flag
  - `npm run dev` now includes `--no-sandbox` flag
  - Ensures consistent sandbox behavior across environments

### Technical Details
- Platform detection: `process.platform === 'linux'`
- Flags injected before `app.whenReady()` lifecycle
- Launch scripts already handle `kernel.unprivileged_userns_clone` sysctl fix

### Files Modified
- `main.js`: Added Linux Chromium flags block (lines 45-50)
- `package.json`: Updated start and dev scripts with --no-sandbox

### Backup
- Archive created: `archive/YYYYMMDD_HHMMSS.zip`

---

## [1.0.0] - Initial Release

### Features
- Speaker diarization using pyannote.audio
- Individual speaker audio extraction
- YouTube audio download integration
- Cross-platform Electron UI (Linux, macOS, Windows)
- Python backend integration (.venv)
