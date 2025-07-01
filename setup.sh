#!/bin/bash
# VoxSplit Setup Script - Creates Python environment with dependencies

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VENV_DIR="$SCRIPT_DIR/.venv"

echo "=== VoxSplit Setup ==="
echo ""

# Check for conda
if command -v conda &> /dev/null; then
    echo "Using conda to create Python 3.10 environment..."

    # Create conda environment in .venv folder
    conda create -p "$VENV_DIR" python=3.10 -y

    # Activate and install dependencies
    source "$(conda info --base)/etc/profile.d/conda.sh"
    conda activate "$VENV_DIR"

    echo "Installing Python dependencies..."
    pip install simple-diarizer soundfile numpy yt-dlp torch torchaudio

    echo ""
    echo "Python environment created at: $VENV_DIR"

else
    echo "Conda not found. Using system Python with venv..."

    python3 -m venv "$VENV_DIR"
    source "$VENV_DIR/bin/activate"

    pip install --upgrade pip
    pip install simple-diarizer soundfile numpy yt-dlp torch torchaudio

    echo ""
    echo "Python environment created at: $VENV_DIR"
fi

# Install Node dependencies
echo ""
echo "Installing Node.js dependencies..."
cd "$SCRIPT_DIR"
npm install

echo ""
echo "=== Setup Complete ==="
echo ""
echo "To run VoxSplit:"
echo "  cd $SCRIPT_DIR"
echo "  npm start"
echo ""
