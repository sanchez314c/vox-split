# Documentation Index — VoxSplit

## Core Docs

| File | Description |
|------|-------------|
| [README.md](../README.md) | Project overview, features, quick start |
| [SETUP.md](../SETUP.md) | Installation and environment setup |
| [ARCHITECTURE.md](../ARCHITECTURE.md) | System design and component diagram |
| [CHANGELOG.md](../CHANGELOG.md) | Version history and release notes |
| [VERSION_MAP.md](../VERSION_MAP.md) | Active versions and locations |
| [implement.md](../implement.md) | Feature roadmap and build spec |

## Agent & AI Docs

| File | Description |
|------|-------------|
| [CLAUDE.md](../CLAUDE.md) | Instructions for Claude AI agents |
| [AGENTS.md](../AGENTS.md) | Instructions for all AI coding agents |

## Technical Reference

| File | Description |
|------|-------------|
| [docs/TECHSTACK.md](TECHSTACK.md) | Full tech stack reference |

## Scripts

| File | Platform | Description |
|------|----------|-------------|
| [run-source-linux.sh](../run-source-linux.sh) | Linux | Launch from source |
| [run-source-mac.sh](../run-source-mac.sh) | macOS | Launch from source |
| [run-source-windows.bat](../run-source-windows.bat) | Windows | Launch from source |
| [setup.sh](../setup.sh) | Linux/macOS | Initial environment setup |

## Source Files

| File | Description |
|------|-------------|
| `main.js` | Electron main process |
| `renderer.js` | Renderer process / UI logic |
| `preload.js` | Context bridge |
| `index.html` | App shell |
| `styles.css` | Stylesheet (Neo-Noir Glass Monitor design) |
| `python/diarize.py` | Speaker diarization |
| `python/extract.py` | Audio segment extraction |
| `python/youtube_download.py` | YouTube audio download |
