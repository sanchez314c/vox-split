# VoxSplit FAQ

Frequently asked questions about VoxSplit.

## General Questions

### What is VoxSplit?

VoxSplit is a desktop application that separates speakers in audio recordings. It identifies individual speakers and exports each person's voice as a separate audio file. Useful for interviews, podcasts, meetings, and any multi-person recording.

### What platforms does it support?

Linux, macOS, and Windows.

### Is VoxSplit free?

Yes, VoxSplit is open source under the MIT License. Free to use, modify, and distribute.

### Does VoxSplit require internet?

No, all processing happens locally on your machine. The only exception is the YouTube download feature, which obviously requires internet.

### How many speakers can it detect?

2 to 10 speakers. The diarization quality decreases with higher numbers. For best results, use the actual number of speakers in your recording.

---

## Installation Questions

### Do I need to install Python?

Yes, Python 3.10 or higher is required. The automated setup script (`./setup.sh`) will create a virtual environment and install all dependencies.

### Why does the Linux version need a kernel flag?

Electron's sandbox feature requires `kernel.unprivileged_userns_clone=1` on Linux. The run script (`run-source-linux.sh`) applies this flag automatically. See [INSTALLATION.md](INSTALLATION.md) for permanent fix.

### Can I install without npm?

No, Electron requires Node.js and npm. However, you can download pre-built binaries (AppImage or DEB) from [GitHub Releases](https://github.com/sanchez314c/vox-split/releases).

### Where are the Python dependencies installed?

In the `.venv/` directory within the VoxSplit folder. This keeps dependencies isolated from your system Python.

---

## Usage Questions

### What audio formats are supported?

WAV, MP3, FLAC, OGG, and M4A for input. Output is always WAV format.

### Can I process video files?

Not directly. You must extract audio first. For YouTube videos, VoxSplit handles this automatically. For local video files, use a tool like ffmpeg to extract audio first.

### How long does processing take?

Roughly 1-5 seconds per minute of audio, depending on:
- Audio length
- Number of speakers
- CPU speed
- Whether models are cached (first run downloads models)

### What if I specify the wrong number of speakers?

The diarization will still work, but quality may suffer. If you specify 3 speakers but there are actually 2, one speaker may be split across two IDs. If you specify 2 but there are 3, two speakers may be merged.

### Can I pause or resume processing?

No, processing must complete in one session. For long recordings, ensure your computer won't sleep or shut down during processing.

---

## Output Questions

### Where are the extracted files saved?

To the output directory you select in Step 3. By default, this is the same folder as your input file.

### What is the naming format?

`<original_filename>_speaker_<N>.wav`

For example, if your input is `interview.wav`, you'll get:
- `interview_speaker_0.wav`
- `interview_speaker_1.wav`

### Why are some files empty or very short?

If a speaker has very little speaking time, their extracted file may be short. You can deselect these speakers in Step 3 to avoid creating unnecessary files.

### Can I change the output format?

No, VoxSplit always outputs WAV format. This ensures maximum compatibility and quality. You can convert to other formats using external tools if needed.

---

## Technical Questions

### How does the diarization work?

VoxSplit uses the `simple-diarizer` library, which:
1. Extracts xvector embeddings from audio segments
2. Applies spectral clustering to group similar voices
3. Assigns speaker labels to each segment

The underlying ML models are from SpeechBrain.

### What ML models are used?

- **Speaker embeddings**: xvector-voxceleb (pre-trained on VoxCeleb dataset)
- **Clustering**: Spectral clustering

Models are automatically downloaded on first run and cached in `pretrained_models/`.

### Is my audio data sent anywhere?

No. All processing happens locally on your machine. No data is sent to external servers, except for YouTube downloads (which go directly to YouTube via yt-dlp).

### Can I use VoxSplit in a commercial project?

Yes, VoxSplit is licensed under MIT, which allows commercial use. See [LICENSE](../LICENSE) for details.

---

## Troubleshooting Questions

### Why does diarization fail?

Common causes:
- Corrupt or unsupported audio file
- Too many speakers specified for the audio
- Out of memory (large audio files)
- Missing Python dependencies

Solutions: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

### Why does YouTube download fail?

Common causes:
- Invalid or private YouTube URL
- Network connectivity issues
- Missing ffmpeg (required for audio conversion)

Solutions: Install ffmpeg (`sudo apt install ffmpeg` on Linux) and verify URL is public.

### Why does the app crash on startup?

**Linux only:** You may need the kernel flag for Electron sandbox:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

See [INSTALLATION.md](INSTALLATION.md) for permanent fix.

### Why is the app window blank or white?

This is a transparency initialization issue on Linux. The 300ms delay in `run-source-linux.sh` should prevent this. If you still see it, try:

```bash
export ELECTRON_ENABLE_LOGGING=1
./run-source-linux.sh
```

Check the console for errors.

---

## Feature Requests

### Will you add real-time processing?

Not planned. The current ML approach requires the full audio file for accurate diarization. Real-time would require a different technical approach.

### Will you add a batch processing mode?

Planned for future versions. You can currently process multiple files by running the app multiple times.

### Will you add speaker identification (names)?

Not planned. VoxSplit identifies distinct speakers but cannot tell you who they are. You would need to label them manually after extraction.

### Will you add a CLI?

Planned for future versions. Currently, VoxSplit is GUI-only.

---

## Contributing Questions

### How can I contribute?

See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines. We accept:
- Bug reports
- Feature requests
- Pull requests
- Documentation improvements

### Can I use VoxSplit in my own project?

Yes, it's open source under MIT License. You can:
- Fork the repository
- Modify the code
- Distribute your own version
- Use it commercially

Just provide attribution to the original project.

### Where do I report bugs?

Open an issue on GitHub: https://github.com/sanchez314c/vox-split/issues

Use the bug report template and include:
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, versions)

---

## Still Have Questions?

- Check the [documentation](README.md)
- Search [existing issues](https://github.com/sanchez314c/vox-split/issues)
- Open a [new issue](https://github.com/sanchez314c/vox-split/issues/new)
- Email: software@jasonpaulmichaels.co
