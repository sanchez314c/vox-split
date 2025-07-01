# VoxSplit Installation Guide

Complete installation instructions for VoxSplit on Linux, macOS, and Windows.

## System Requirements

### All Platforms
- **Node.js**: 16.0 or higher
- **Python**: 3.10 or higher
- **Disk Space**: 500MB for app + dependencies, 2GB+ recommended for model cache

### Linux
- **Distribution**: Ubuntu 20.04+ or equivalent
- **System Libraries**:
  ```bash
  sudo apt install libsndfile1 ffmpeg
  ```

### macOS
- **Version**: macOS 10.15 (Catalina) or later
- **Xcode Command Line Tools** (for building some Python packages)

### Windows
- **Version**: Windows 10 or 11
- **Visual C++ Build Tools** (for some Python packages)

## Quick Install (Automated)

The easiest way to install VoxSplit is using the automated setup script.

```bash
git clone https://github.com/sanchez314c/vox-split.git
cd vox-split
./setup.sh
```

This script:
1. Creates a Python 3.10 virtual environment in `.venv/`
2. Installs all Python dependencies
3. Installs all Node.js dependencies

## Manual Install

If the automated script fails, follow these manual steps.

### Step 1: Clone Repository

```bash
git clone https://github.com/sanchez314c/vox-split.git
cd vox-split
```

### Step 2: Create Python Environment

**Using conda (recommended):**
```bash
conda create -p .venv python=3.10 -y
conda activate ./.venv
```

**Using venv:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Step 3: Install Python Dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

This installs:
- simple-diarizer (speaker diarization)
- torch & torchaudio (ML framework)
- soundfile (audio I/O)
- numpy (array processing)
- yt-dlp (YouTube download)

### Step 4: Install Node Dependencies

```bash
npm install
```

This installs:
- electron (desktop framework)
- electron-builder (packaging)

### Step 5: Verify Installation

```bash
# Check Python version
python --version  # Should be 3.10+

# Check Node version
node --version   # Should be 16+

# Verify dependencies
pip list | grep simple-diarizer
npm list | grep electron
```

## Platform-Specific Setup

### Linux

**Electron Sandbox Fix:**

VoxSplit requires unprivileged user namespaces on Linux. The run script handles this temporarily, but for a permanent fix:

```bash
echo "kernel.unprivileged_userns_clone=1" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

**Why:** Electron's sandbox feature requires this kernel flag to spawn Python subprocesses.

### macOS

**No additional setup required.** The app runs with the default macOS configuration.

**Note:** On Apple Silicon Macs, Rosetta 2 may be required for some Python packages. Install via:
```bash
softwareupdate --install-rosetta
```

### Windows

**No additional setup required.** The app runs with the default Windows configuration.

**Note:** Windows Defender may flag the Electron executable. This is a false positive — add an exclusion if needed.

## Running VoxSplit

### Development Mode

**Linux:**
```bash
./run-source-linux.sh
```

**macOS:**
```bash
./run-source-mac.sh
```

**Windows:**
```bash
run-source-windows.bat
```

**Or use npm:**
```bash
npm start          # Production mode
npm run dev        # With DevTools
```

### Building for Distribution

**Linux AppImage:**
```bash
npm run build:appimage
```

**Linux DEB Package:**
```bash
npm run build:deb
```

**Linux Generic:**
```bash
npm run build
```

Output files are in `dist/`.

## Troubleshooting

### "Module not found: simple-diarizer"

The Python environment wasn't created or activated properly.

```bash
# Recreate the environment
rm -rf .venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### "libsndfile.so: cannot open shared object"

Install the system library:

```bash
sudo apt install libsndfile1
```

### "yt-dlp not found"

Install yt-dlp in the Python environment:

```bash
source .venv/bin/activate
pip install yt-dlp
```

### Electron fails to start with sandbox error

**Linux only:** Apply the kernel flag:

```bash
sudo sysctl -w kernel.unprivileged_userns_clone=1
```

Or use the run script which applies it automatically.

### Models download fails on first run

The simple-diarizer model download may fail due to network issues. The app will retry on next run. You can also manually download the model to `pretrained_models/`.

### Permission denied when writing output files

Ensure the output directory is writable:

```bash
chmod +w /path/to/output/directory
```

Or choose a different output directory in the app.

## Uninstallation

To completely remove VoxSplit:

```bash
# Remove the repository
rm -rf vox-split

# Remove the virtual environment (if outside repo)
rm -rf ~/.local/share/vox-split  # or wherever you cloned it
```

No system-wide files are installed. Everything is contained within the repository directory.

## Next Steps

- Read [QUICK_START.md](QUICK_START.md) for your first use
- See [DEVELOPMENT.md](DEVELOPMENT.md) for development setup
- Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for common issues
