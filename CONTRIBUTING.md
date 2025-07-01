# Contributing to VoxSplit

Thank you for your interest in contributing to VoxSplit. This document covers how to set up a development environment and contribute code.

## Development Setup

### Prerequisites
- Node.js 16+
- Python 3.10+
- Git

### Clone and Install
```bash
git clone https://github.com/sanchez314c/vox-split.git
cd vox-split

# Install Python dependencies
./setup.sh

# Install Node dependencies
npm install
```

### Run from Source
```bash
# Linux
./run-source-linux.sh

# macOS
./run-source-mac.sh

# Windows
run-source-windows.bat

# Or use npm
npm start         # production mode
npm run dev       # with DevTools
```

## Project Structure
```
vox-split/
├── main.js              # Electron main process
├── preload.js           # IPC context bridge
├── renderer.js          # UI logic
├── index.html           # App shell
├── styles.css           # Neo-Noir Glass Monitor design
├── python/              # Backend scripts
│   ├── diarize.py
│   ├── extract.py
│   └── youtube_download.py
└── docs/                # Documentation
```

## Code Conventions

### JavaScript
- Use camelCase for variables and functions
- 2-space indentation
- Use template literals for strings
- Prefer const over let

### Python
- Follow PEP 8
- Use snake_case for functions and variables
- Type hints where appropriate
- Docstrings for all public functions

### CSS
- Use CSS custom properties (design tokens) from styles.css
- Follow BEM-ish naming: `.component-element-modifier`
- Mobile-first not applicable (desktop app)

## Testing
Manual testing is currently required:
1. Load various audio formats (WAV, MP3, FLAC, OGG, M4A)
2. Test YouTube download functionality
3. Test speaker counts from 2-10
4. Verify extraction produces playable WAV files
5. Test on all target platforms (Linux, macOS, Windows)

## Submitting Changes

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Update CHANGELOG.md
5. Commit (`git commit -m "Add amazing feature"`)
6. Push (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Pull Request Guidelines
- Use the PR template
- Keep changes focused and atomic
- Update documentation for UI changes
- Test on at least one platform before submitting

## Getting Help
- Open an issue for bugs or feature requests
- Check existing documentation in `docs/`
- Review the PRD for project scope

## Code of Conduct
By participating, you agree to uphold the [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
