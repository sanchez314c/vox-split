#!/bin/bash
# run-source-linux.sh — VoxSplit Linux launcher
# Handles Electron sandbox fix, dependency install, and app launch
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== VoxSplit — Running from source (Linux) ==="

# ── Electron sandbox fix ──────────────────────────────────────────────────────
# Required for Electron on Linux when not running as root
if grep -q '"electron"' package.json 2>/dev/null; then
  echo "[portfix] Applying Electron sandbox kernel flag..."
  sudo sysctl -w kernel.unprivileged_userns_clone=1 2>/dev/null || true
fi

# ── Node / Electron app ───────────────────────────────────────────────────────
if [ -f "package.json" ]; then
  # Install dependencies if node_modules is missing
  if [ ! -d "node_modules" ]; then
    echo "[setup] Installing Node dependencies..."
    npm install
  fi

  # Set up Python venv if requirements exist and venv is missing
  if [ -f "requirements.txt" ] && [ ! -d ".venv" ]; then
    echo "[setup] Creating Python virtualenv..."
    python3 -m venv .venv
    echo "[setup] Installing Python requirements..."
    source .venv/bin/activate
    pip install -r requirements.txt -q
    deactivate
  fi

  echo "[launch] Starting Electron app..."
  npm start

# ── Pure Python app ───────────────────────────────────────────────────────────
elif [ -f "requirements.txt" ] || [ -f "pyproject.toml" ]; then
  if [ ! -d ".venv" ] && [ ! -d "venv" ]; then
    echo "[setup] Creating Python virtualenv..."
    python3 -m venv .venv
  fi
  VENV_DIR=".venv"
  [ -d "venv" ] && VENV_DIR="venv"
  source "$VENV_DIR/bin/activate"
  [ -f "requirements.txt" ] && pip install -r requirements.txt -q
  python src/main.py 2>/dev/null || python main.py

# ── Go app ────────────────────────────────────────────────────────────────────
elif [ -f "go.mod" ]; then
  go run ./cmd/... 2>/dev/null || go run .

# ── Rust app ─────────────────────────────────────────────────────────────────
elif [ -f "Cargo.toml" ]; then
  cargo run

else
  echo "[error] No recognized project type found (package.json, requirements.txt, go.mod, Cargo.toml)"
  exit 1
fi
