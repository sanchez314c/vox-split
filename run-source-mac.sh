#!/bin/bash
# run-source-mac.sh — VoxSplit macOS launcher
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== VoxSplit — Running from source (macOS) ==="

# ── Node / Electron app ───────────────────────────────────────────────────────
if [ -f "package.json" ]; then
  if [ ! -d "node_modules" ]; then
    echo "[setup] Installing Node dependencies..."
    npm install
  fi

  if [ -f "requirements.txt" ] && [ ! -d ".venv" ]; then
    echo "[setup] Creating Python virtualenv..."
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt -q
    deactivate
  fi

  echo "[launch] Starting Electron app..."
  npm start

# ── Pure Python app ───────────────────────────────────────────────────────────
elif [ -f "requirements.txt" ] || [ -f "pyproject.toml" ]; then
  if [ ! -d ".venv" ] && [ ! -d "venv" ]; then
    python3 -m venv .venv
  fi
  VENV_DIR=".venv"
  [ -d "venv" ] && VENV_DIR="venv"
  source "$VENV_DIR/bin/activate"
  [ -f "requirements.txt" ] && pip install -r requirements.txt -q
  python src/main.py 2>/dev/null || python main.py

elif [ -f "go.mod" ]; then
  go run ./cmd/... 2>/dev/null || go run .

elif [ -f "Cargo.toml" ]; then
  cargo run

else
  echo "[error] No recognized project type found"
  exit 1
fi
