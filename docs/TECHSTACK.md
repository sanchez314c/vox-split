# Tech Stack — VoxSplit

## Frontend / Shell

| Technology | Version | Purpose |
|------------|---------|---------|
| Electron | ^28.3.3 | Desktop app framework |
| HTML5 | — | App shell (index.html) |
| CSS3 | — | Styling, glass morphism UI |
| JavaScript (ES2022) | — | Renderer logic |

## Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.10+ | Audio processing runtime |
| SpeechBrain | latest | Speaker diarization and x-vector embeddings |
| torchaudio | latest | Audio loading and manipulation |
| pydub | latest | Audio segment export |
| yt-dlp | latest | YouTube audio extraction |

## Electron Layer

| Technology | Purpose |
|------------|---------|
| ipcMain / ipcRenderer | Main↔Renderer communication |
| contextBridge | Secure API exposure via preload.js |
| child_process.spawn | Python subprocess execution |
| dialog API | File/folder pickers |
| shell API | Open folder in file manager |

## Node Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| electron | ^28.3.3 | App runtime |
| electron-builder | ^24.13.3 | Packaging (AppImage, deb) |
| yt-dlp-wrap | ^2.3.12 | yt-dlp Node wrapper |

## ML Models

| Model | Location | Purpose |
|-------|----------|---------|
| spkrec-xvect-voxceleb | `pretrained_models/` | Speaker x-vector embedding |

## Platform Support

| Platform | Status | Notes |
|----------|--------|-------|
| Linux | Primary | Tested, Electron sandbox fix applied |
| macOS | Supported | Native titlebar inset |
| Windows | Supported | Batch launcher provided |

## Build Output

| Format | Command | Notes |
|--------|---------|-------|
| AppImage | `npm run build` | Linux universal |
| .deb | `npm run build:deb` | Debian/Ubuntu |

## Design System

Neo-Noir Glass Monitor — custom CSS design system with:
- Glassmorphism panels
- Dark theme (`#0d0d0d` background)
- Accent: cyan/teal (`#00d4ff`)
- Frameless transparent window
