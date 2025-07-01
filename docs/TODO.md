# VoxSplit TODO

Known issues, planned features, and technical debt.

## Priority Legend

- 🔴 High — Critical bug or blocking feature
- 🟡 Medium — Important but not blocking
- 🟢 Low — Nice to have or backlog

---

## 🔴 High Priority

### Security

- [ ] **Audit dependencies for vulnerabilities**
  - Run `npm audit` and `pip audit` regularly
  - Update vulnerable packages
  - Document security policy

- [ ] **Add input sanitization for YouTube URLs**
  - Currently regex validation only
  - Add more comprehensive URL validation
  - Prevent potential injection attacks

### Stability

- [ ] **Handle corrupt audio files gracefully**
  - Current: Crashes or hangs
  - Should: Show error message and return to Step 1

- [ ] **Add timeout for long-running operations**
  - Diarization can hang indefinitely on large files
  - Add reasonable timeout with cancellation option

---

## 🟡 Medium Priority

### Features

- [ ] **Batch processing**
  - Process multiple files in sequence
  - Queue multiple YouTube downloads
  - Progress indicator for batch

- [ ] **Save/load project files**
  - Save diarization results to re-open later
  - Export speaker assignments
  - Re-extract different speakers without re-diarizing

- [ ] **Speaker renaming**
  - Allow users to name speakers (e.g., "Alice", "Bob")
  - Save names in project file
  - Use names in output filenames

- [ ] **Output format options**
  - MP3, FLAC, OGG in addition to WAV
  - Quality/bitrate settings
  - Sample rate conversion

- [ ] **CLI interface**
  - Command-line tool for power users
  - Scriptable operations
  - Example: `voxsplit --input audio.wav --speakers 2 --output ./`

### Performance

- [ ] **Optimize large file handling**
  - Stream audio instead of loading entire file into memory
  - Show memory usage warning
  - Implement chunking for very long files

- [ ] **Cache ML models in long-running process**
  - Currently models load on every diarization
  - Keep Python daemon alive between operations
  - Significant speedup for repeated use

- [ ] **Parallel processing**
  - Run multiple diarizations in parallel
  - Multi-core utilization
  - Queue management for batch operations

### User Experience

- [ ] **Better progress indication**
  - Show actual progress percentage (not just spinner)
  - Estimate time remaining
  - Show which step is active (loading, diarizing, etc.)

- [ ] **Undo/Redo**
  - Undo last extraction
  - Revert to previous speaker selection
  - Restore previous output directory

- [ ] **Drag and drop**
  - Drop audio file onto app to load
  - Drop folder to set output directory

- [ ] **Recent files list**
  - Remember last 5 processed files
  - Quick re-processing of common files

---

## 🟢 Low Priority

### Nice to Have

- [ ] **Audio preview**
  - Play segments before extraction
  - Verify speaker detection accuracy
  - Seek through audio

- [ ] **Visual waveform**
  - Show audio waveform in UI
  - Highlight speaker segments
  - Click to jump to position

- [ ] **Export options**
  - Merge selected speakers into one file
  - Export segment timestamps (SRT, VTT)
  - Export statistics (CSV, JSON)

- [ ] **Themes**
  - Light mode option
  - Custom accent colors
  - High contrast mode

- [ ] **Internationalization**
  - Translations for UI
  - Locale-specific formatting
  - Multi-language support

### Technical Debt

- [ ] **Add automated tests**
  - Unit tests for JavaScript functions
  - Integration tests for Python scripts
  - End-to-end tests with Playwright

- [ ] **TypeScript migration**
  - Convert JavaScript to TypeScript
  - Type safety for IPC interfaces
  - Better IDE support

- [ ] **Code splitting**
  - Separate UI from business logic
  - Reusable components
  - Better organization for larger features

- [ ] **Documentation improvements**
  - API documentation for each Python script
  - Architecture diagrams
  - Video tutorials

---

## Known Issues

### Platform-Specific

**Linux:**
- Transparency flash on startup (mitigated with 300ms delay, but not perfect)
- Window controls sometimes unresponsive (workaround: use keyboard shortcuts)

**macOS:**
- Gatekeeper may block unsigned app (workaround: right-click → Open)
- Python package builds may fail on Apple Silicon (workaround: use Rosetta or universal builds)

**Windows:**
- SmartScreen warning for unsigned app (workaround: "More info" → "Run anyway")
- Path length limits for deep directories (workaround: use shallow output directories)

### Limitations

- **Speaker count accuracy:** Quality degrades above 6 speakers
- **Audio length:** Very long files (>2 hours) may run out of memory
- **YouTube:** Only works with public videos (private/unlisted not supported)
- **Output format:** WAV only (no built-in compression)

---

## Deprecated Features

None currently.

---

## Future Considerations

### Major Features (Requires Significant Work)

- [ ] **Real-time diarization**
  - Process live audio streams
  - Speaker separation in real-time
  - Requires different ML approach

- [ ] **Cloud processing option**
  - Upload to server for faster processing
  - Use GPU instances for speed
  - Privacy implications to consider

- [ ] **Speaker identification**
  - Identify known speakers across recordings
  - Voice fingerprinting
  - Requires building speaker database

- [ ] **Video support**
  - Process video files directly
  - Extract audio automatically
  - Export video with isolated audio tracks

---

## Contributing

Want to work on something? Check [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

**Good First Issues:**
- Add input sanitization
- Better error messages
- Progress improvements

**Experienced Contributors:**
- Batch processing
- CLI interface
- Performance optimizations

---

**Last Updated:** 2026-04-11
