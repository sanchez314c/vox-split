# VoxSplit Development Guide

Guide for developers working on VoxSplit.

## Development Environment

### Prerequisites

- Node.js 16+
- Python 3.10+
- Git
- IDE/Editor with JavaScript and Python support

### Initial Setup

```bash
# Clone repository
git clone https://github.com/sanchez314c/vox-split.git
cd vox-split

# Install dependencies
./setup.sh

# Or manually:
# python3 -m venv .venv
# source .venv/bin/activate
# pip install -r requirements.txt
# npm install
```

### Running in Development

**Standard mode:**
```bash
npm start
```

**With DevTools (for debugging):**
```bash
npm run dev
```

**Platform-specific launchers:**
```bash
./run-source-linux.sh    # Linux
./run-source-mac.sh      # macOS
run-source-windows.bat   # Windows
```

## Project Structure

```
vox-split/
├── main.js                  # Electron main process
├── preload.js               # IPC context bridge
├── renderer.js              # UI logic and state management
├── index.html               # App shell
├── styles.css               # Neo-Noir Glass Monitor design system
├── python/                  # Backend scripts
│   ├── diarize.py           # Speaker diarization
│   ├── extract.py           # Audio extraction
│   └── youtube_download.py  # YouTube download
├── requirements.txt         # Python dependencies
├── package.json             # Node dependencies and scripts
├── setup.sh                 # Automated setup
├── run-source-linux.sh      # Linux launcher
├── run-source-mac.sh        # macOS launcher
├── run-source-windows.bat   # Windows launcher
└── docs/                    # Documentation
```

## Code Conventions

### JavaScript (Electron)

- **Indentation**: 2 spaces
- **Naming**: camelCase for variables/functions, PascalCase for classes
- **Quotes**: Single quotes for strings
- **Semicolons**: Required
- **Comments**: JSDoc style for functions

```javascript
/**
 * Process audio file for speaker diarization
 * @param {string} audioPath - Path to audio file
 * @param {number} numSpeakers - Number of speakers to detect
 * @returns {Promise<DiarizeResult>}
 */
async function processDiarization(audioPath, numSpeakers) {
  // Implementation
}
```

### Python

- **Indentation**: 4 spaces (PEP 8)
- **Naming**: snake_case for functions/variables, PascalCase for classes
- **Type Hints**: Use for function signatures
- **Docstrings**: Google style for functions

```python
def process_audio(audio_path: str, num_speakers: int) -> dict:
    """Process audio file for speaker diarization.

    Args:
        audio_path: Path to audio file
        num_speakers: Number of speakers to detect

    Returns:
        Dictionary with segments and statistics
    """
    # Implementation
```

### CSS

- **Naming**: BEM-ish (block__element--modifier)
- **Units**: Use CSS custom properties from design token system
- **Organization**: Sections follow component order in HTML

```css
.speaker-item { /* block */ }
.speaker-item__checkbox { /* element */ }
.speaker-item--selected { /* modifier */ }
```

## Testing

### Manual Testing Checklist

**File Loading:**
- [ ] Load WAV file
- [ ] Load MP3 file
- [ ] Load FLAC file
- [ ] Load OGG file
- [ ] Load M4A file
- [ ] Cancel file dialog

**YouTube Download:**
- [ ] Valid YouTube watch URL
- [ ] YouTube Shorts URL
- [ ] youtu.be shortened URL
- [ ] Invalid URL rejection
- [ ] Network error handling

**Diarization:**
- [ ] 2 speakers
- [ ] 5 speakers
- [ ] 10 speakers
- [ ] Progress updates visible
- [ ] Speaker stats accurate

**Extraction:**
- [ ] Extract all speakers
- [ ] Extract selected speakers
- [ ] Verify output WAV files play
- [ ] Check output filenames
- [ ] Verify duration accuracy

**Platform-Specific:**
- [ ] Window drag works
- [ ] Minimize/maximize/close work
- [ ] About modal opens/closes
- [ ] File manager opens correctly

### Testing Python Scripts Directly

```bash
# Activate Python environment
source .venv/bin/activate

# Test diarization
python python/diarize.py /path/to/audio.wav 2

# Test extraction
python python/extract.py /path/to/audio.wav '[]' '[0]' /tmp/output

# Test YouTube download
python python/youtube_download.py 'https://youtube.com/watch?v=xxx' /tmp
```

## Debugging

### Electron Renderer (DevTools)

1. Run `npm run dev` to start with DevTools open
2. Use Console tab for JavaScript errors
3. Use Network tab to verify IPC calls
4. Use Sources tab to set breakpoints in renderer.js

### Electron Main Process

Main process logs go to the terminal. Add console.log() for debugging.

To debug main process with Chrome DevTools:

```javascript
// In main.js
mainWindow.webContents.openDevTools();
```

### Python Scripts

Python scripts print to stdout. In the app, progress lines appear in the UI.

To debug Python scripts directly:

```bash
source .venv/bin/activate
python python/diarize.py /path/to/audio.wav 2
```

Add `print()` statements with `flush=True` for immediate output.

### Common Issues

**"contextBridge not working"**
- Cause: `experimentalFeatures: true` breaks IPC on Linux
- Fix: Never set this flag in webPreferences

**"Window flickers on startup"**
- Cause: Transparency not initialized before window show
- Fix: 300ms delay on Linux (already implemented)

**"Python subprocess hangs"**
- Cause: JSON result not printed at end
- Fix: Ensure final `print(json.dumps(result))` is executed

## Building

### Development Build

Fast build without optimization:

```bash
npm run build:dev
```

### Production Build

Optimized build with minification:

```bash
npm run build        # Linux AppImage
npm run build:deb    # Linux DEB package
```

### Build Output

Build artifacts are in `dist/`:
- `VoxSplit-1.0.0.AppImage` — Portable Linux app
- `voxsplit_1.0.0_amd64.deb` — Debian package

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Update documentation
5. Update CHANGELOG.md
6. Commit: `git commit -m "Add amazing feature"`
7. Push: `git push origin feature/amazing-feature`
8. Open a Pull Request

See [CONTRIBUTING.md](../CONTRIBUTING.md) for detailed guidelines.

## Code Review Checklist

- [ ] Code follows project conventions
- [ ] Functions are documented with JSDoc/Docstrings
- [ ] Error handling is present
- [ ] User-facing text is human-readable
- [ ] No hardcoded paths or values
- [ ] IPC channels are properly named
- [ ] Security considerations addressed
- [ ] Cross-platform compatibility verified

## Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Commit and tag: `git tag v1.0.0`
4. Push tag: `git push origin v1.0.0`
5. Create GitHub Release
6. Build packages: `npm run build`
7. Upload packages to GitHub Release

See [WORKFLOW.md](WORKFLOW.md) for details.

## Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [simple-diarizer GitHub](https://github.com/jimmyyihua/simple-diarizer)
- [yt-dlp Documentation](https://github.com/yt-dlp/yt-dlp)
- [Project PRD](PRD.md) — Product requirements
- [Architecture Docs](ARCHITECTURE.md) — System design
