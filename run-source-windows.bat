@echo off
REM run-source-windows.bat — VoxSplit Windows launcher
echo === VoxSplit — Running from source (Windows) ===

if exist "package.json" (
    if not exist "node_modules" (
        echo [setup] Installing Node dependencies...
        call npm install
    )
    if exist "requirements.txt" (
        if not exist ".venv" (
            echo [setup] Creating Python virtualenv...
            python -m venv .venv
            call .venv\Scripts\activate
            pip install -r requirements.txt -q
            call deactivate
        )
    )
    echo [launch] Starting Electron app...
    call npm start
) else if exist "requirements.txt" (
    if not exist ".venv" (
        if not exist "venv" (
            python -m venv .venv
        )
    )
    if exist ".venv" (
        call .venv\Scripts\activate
    ) else (
        call venv\Scripts\activate
    )
    pip install -r requirements.txt -q
    python src\main.py 2>nul || python main.py
) else (
    echo [error] No recognized project type found
    exit /b 1
)
