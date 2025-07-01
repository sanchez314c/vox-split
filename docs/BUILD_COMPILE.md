# VoxSplit Build & Compile Guide

How to build VoxSplit for distribution on Linux, macOS, and Windows.

## Build System Overview

VoxSplit uses **electron-builder** for packaging and distribution.

- **Build Tool**: electron-builder 24.13.3
- **Output Formats**: AppImage (Linux), DEB (Linux)
- **Build Config**: `package.json` → `build` section

## Prerequisites

### All Platforms
- Node.js 16+
- npm or yarn

### Platform-Specific

**Linux:**
```bash
sudo apt install rpm fakeroot
```

**macOS:**
- Xcode Command Line Tools
- (Optional) Wine for Windows builds

**Windows:**
- Visual Studio Build Tools
- (Optional) Wine for Linux builds

## Development Build

Quick build without optimization for testing:

```bash
npm run build:dev
```

This creates an unpacked build in `dist/` without full packaging.

## Production Builds

### Linux AppImage (Portable)

```bash
npm run build:appimage
```

**Output:** `dist/VoxSplit-1.0.0.AppImage`

**Usage:**
```bash
chmod +x dist/VoxSplit-1.0.0.AppImage
./dist/VoxSplit-1.0.0.AppImage
```

---

### Linux DEB Package

```bash
npm run build:deb
```

**Output:** `dist/voxsplit_1.0.0_amd64.deb`

**Installation:**
```bash
sudo dpkg -i dist/voxsplit_1.0.0_amd64.deb
```

**Launch:**
```bash
voxsplit
```

---

### Linux Generic Build

```bash
npm run build
```

Builds the default target (AppImage) as configured in package.json.

---

## Build Configuration

The build configuration is in `package.json`:

```json
{
  "build": {
    "appId": "com.voxsplit.app",
    "productName": "VoxSplit",
    "publish": null,
    "linux": {
      "target": ["AppImage"],
      "category": "AudioVideo",
      "icon": "icon.png"
    },
    "extraResources": [
      {"from": "python", "to": "python"},
      {"from": ".venv", "to": ".venv"}
    ]
  }
}
```

### Key Settings

| Setting | Value | Purpose |
|---------|-------|---------|
| `appId` | `com.voxsplit.app` | Unique application identifier |
| `productName` | `VoxSplit` | Application name in files/menus |
| `publish` | `null` | Disable auto-publishing |
| `target` | `AppImage` | Output format |
| `category` | `AudioVideo` | Linux desktop category |
| `extraResources` | python, .venv | Bundle Python environment |

---

## Packaging Details

### Included Files

**Electron App:**
- `main.js`, `preload.js`, `renderer.js`
- `index.html`, `styles.css`
- `icon.png`, `icon-titlebar.png`
- `node_modules/` (production dependencies only)

**Extra Resources:**
- `python/` directory (diarize.py, extract.py, youtube_download.py)
- `.venv/` directory (Python virtual environment)

**Excluded:**
- Dev dependencies (Electron dev tools, etc.)
- Source maps
- Tests

### File Structure After Build

```
VoxSplit-1.0.0.AppImage
└── (mounted)
    ├── VoxSplit
    │   ├── resources
    │   │   ├── app.asar        (Electron app)
    │   │   ├── python/          (Python scripts)
    │   │   └── .venv/           (Python environment)
    │   └── locales/
    └── AppRun
```

---

## Platform-Specific Notes

### Linux

**AppImage:**
- Portable, no installation required
- Bundles all dependencies
- Works on most Linux distributions

**DEB Package:**
- Installs to `/opt/VoxSplit/`
- Creates desktop entry in applications menu
- Can be uninstalled via package manager

**Dependencies:**
- AppImage bundles everything
- DEB recommends but doesn't require system libraries

### macOS

**Not currently configured.** To add macOS builds:

1. Add to `package.json` build config:
```json
"mac": {
  "target": ["dmg"],
  "category": "public.app-category.audio-video-editing"
}
```

2. Build:
```bash
npm run build -- --mac
```

**Output:** `dist/VoxSplit-1.0.0.dmg`

### Windows

**Not currently configured.** To add Windows builds:

1. Install Wine on Linux or use Windows

2. Add to `package.json` build config:
```json
"win": {
  "target": ["nsis"],
  "icon": "icon.ico"
}
```

3. Build:
```bash
npm run build -- --win
```

**Output:** `dist/VoxSplit Setup 1.0.0.exe`

---

## Build Troubleshooting

### "electron-builder not found"

Install electron-builder:
```bash
npm install --save-dev electron-builder
```

---

### "Icon not found"

Ensure `icon.png` exists in project root:
```bash
ls -la icon.png
```

For Windows, need `icon.ico`. For macOS, need `icon.icns`.

---

### "Python environment not found in build"

The build includes `.venv/` via `extraResources`. Ensure:
1. `.venv/` exists before building
2. Python is 3.10 (matches target platform)
3. All dependencies installed: `pip install -r requirements.txt`

---

### "AppImage won't run"

Make executable:
```bash
chmod +x dist/VoxSplit-1.0.0.AppImage
```

If FUSE errors:
```bash
./dist/VoxSplit-1.0.0.AppImage --appimage-extract
./squashfs-root/AppRun
```

---

### "DEB package dependencies unmet"

Install system dependencies:
```bash
sudo apt install libsndfile1 ffmpeg
```

---

## Signing and Notarization (macOS)

Not currently implemented. To add:

1. Get Apple Developer certificate
2. Add to build config:
```json
"mac": {
  "hardenedRuntime": true,
  "gatekeeperAssess": false,
  "entitlements": "build/entitlements.mac.plist",
  "entitlementsInherit": "build/entitlements.mac.plist"
}
```

3. Notarize via electron-builder notarization

---

## Automated Builds (CI/CD)

To set up automated builds:

### GitHub Actions

Create `.github/workflows/build.yml`:

```yaml
name: Build

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 16
      - run: npm install
      - run: npm run build:appimage
      - uses: actions/upload-artifact@v3
        with:
          name: VoxSplit-Linux
          path: dist/*.AppImage
```

---

## Release Process

1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Commit changes
4. Create git tag: `git tag v1.0.0`
5. Push tag: `git push origin v1.0.0`
6. Build: `npm run build:appimage`
7. Create GitHub Release
8. Upload `dist/VoxSplit-1.0.0.AppImage`

See [DEPLOYMENT.md](DEPLOYMENT.md) for full release process.

---

## Next Steps

- [DEPLOYMENT.md](DEPLOYMENT.md) — Release and distribution
- [DEVELOPMENT.md](DEVELOPMENT.md) — Dev environment guide
- [ARCHITECTURE.md](ARCHITECTURE.md) — System design
