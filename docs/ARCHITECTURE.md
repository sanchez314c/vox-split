# VoxSplit Architecture

## System Overview

VoxSplit is a hybrid Electron + Python desktop application. The Electron frontend provides the user interface and manages application lifecycle, while Python subprocesses handle the computationally intensive ML audio processing.

```
┌─────────────────────────────────────────────────────────────────┐
│                         Electron Process                        │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Main Process (main.js)                                    │ │
│  │  - Window creation & lifecycle                             │ │
│  │  - IPC handlers (dialog, shell, process spawning)          │ │
│  │  - Python subprocess management                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                              │                                  │
│                              ▼                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Renderer Process (renderer.js + index.html)               │ │
│  │  - UI state management                                     │ │
│  │  - User workflow orchestration                             │ │
│  │  - IPC calls to main process                               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                              │                                  │
│                    ┌─────────┴─────────┐                        │
│                    ▼                   ▼                        │
│          ┌─────────────────┐  ┌─────────────────┐              │
│          │   preload.js    │  │   Context       │              │
│          │  (IPC Bridge)   │  │   Bridge API    │              │
│          └─────────────────┘  └─────────────────┘              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Python Subprocesses                          │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────┐ │
│  │  diarize.py      │  │  extract.py      │  │youtube_       │ │
│  │  - Load audio    │  │  - Slice segments│  │download.py    │ │
│  │  - Run diarizer  │  │  - Concatenate   │  │- Fetch video  │ │
│  │  - Return JSON   │  │  - Write WAVs    │  │- Convert WAV  │ │
│  └──────────────────┘  └──────────────────┘  └───────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     External Resources                          │
│  - simple-diarizer models (downloaded on first run)            │
│  - YouTube (via yt-dlp)                                        │
│  - Local filesystem (audio input/output)                        │
└─────────────────────────────────────────────────────────────────┘
```

## Components

### Main Process (main.js)

The Electron main process is the application's entry point and orchestrator.

**Responsibilities:**
- Create and manage the application window
- Handle all IPC (Inter-Process Communication) from the renderer
- Spawn Python subprocesses for audio processing
- Manage native dialogs and shell operations
- Apply platform-specific Electron flags

**Key Functions:**
- `createWindow()` — Initializes the frameless transparent window
- IPC handlers for dialog operations (file/folder pickers)
- IPC handlers for processing operations (diarize, extract, download)
- IPC handlers for shell operations (open folder, open URL)

**Platform-Specific Behavior:**
- Linux: Applies `--no-sandbox`, `--enable-transparent-visuals`, `--disable-gpu-compositing`
- Linux: 300ms delay before window creation for transparency initialization
- macOS: Uses `titleBarStyle: 'hiddenInset'` for custom title bar
- All platforms: Frameless window with custom window controls

### Renderer Process (renderer.js)

The renderer process runs the UI logic in the browser window.

**Responsibilities:**
- Manage application state (step, audio path, speakers, etc.)
- Handle user interactions and navigation
- Invoke IPC calls to main process
- Update UI based on processing progress
- Render speaker lists and output file lists

**State Machine:**
```
Step 1: File Selection
    ↓ [Next]
Step 2: Processing
    ↓ [Auto-advance]
Step 3: Speaker Selection
    ↓ [Extract]
Step 2 (temporary) → Step 4: Complete
    ↓ [Start Over]
Step 1
```

**Key Functions:**
- `setSource()` — Toggle between local file and YouTube
- `runProcessing()` — Orchestrates download (if YouTube) and diarization
- `populateSpeakerList()` — Renders detected speakers with checkboxes
- `runExtraction()` — Processes selected speakers into WAV files

### Preload Script (preload.js)

Secure bridge between renderer and main process using Electron's contextBridge.

**Exposed API:**
- Dialog operations: `openFileDialog()`, `openFolderDialog()`
- Processing: `diarize()`, `extract()`, `downloadYoutube()`
- Utilities: `getTempDir()`, `openFolder()`, `openExternal()`
- Window controls: `minimizeWindow()`, `maximizeWindow()`, `closeWindow()`
- Progress listener: `onProgress(callback)`

**Security:**
- Context isolation enabled
- Node integration disabled
- No direct Node.js API access from renderer

### Python Scripts

Three independent Python scripts handle audio processing. Each communicates via stdout (progress) and final JSON result.

#### diarize.py

**Purpose:** Speaker diarization using simple-diarizer library

**Arguments:**
- `audio_path`: Path to input audio file
- `num_speakers`: Number of speakers to detect (1-20)

**Process:**
1. Validates audio file exists
2. Initializes Diarizer with xvector embeddings
3. Runs diarization with spectral clustering
4. Calculates speaker statistics (segment count, total duration)
5. Returns JSON with segments and stats

**Output Format:**
```json
{
  "segments": [
    {"start": 0.0, "end": 2.5, "label": 0},
    {"start": 2.5, "end": 5.0, "label": 1}
  ],
  "stats": {
    "0": {"count": 45, "total_duration": 180.5},
    "1": {"count": 32, "total_duration": 120.3}
  },
  "num_segments": 77,
  "num_speakers": 2
}
```

#### extract.py

**Purpose:** Extract audio segments for selected speakers

**Arguments:**
- `audio_path`: Path to input audio file
- `segments_json`: JSON string of segments from diarization
- `speakers_json`: JSON array of speaker IDs to extract
- `output_dir`: Directory for output WAV files

**Process:**
1. Parses segments and speakers from JSON arguments
2. Loads audio file with soundfile
3. Converts stereo to mono if needed
4. For each selected speaker:
   - Collects all segments for that speaker
   - Concatenates segments into single audio array
   - Writes WAV file: `<original>_speaker_<N>.wav`
5. Returns JSON with output file info

**Output Format:**
```json
{
  "files": [
    {"speaker": 0, "path": "/path/to/audio_speaker_0.wav", "filename": "audio_speaker_0.wav", "duration": 180.5}
  ],
  "total_duration": 180.5,
  "count": 1
}
```

#### youtube_download.py

**Purpose:** Download YouTube video and convert to WAV audio

**Arguments:**
- `url`: YouTube URL
- `output_dir`: Directory for downloaded audio

**Process:**
1. Validates URL format (YouTube watch, shorts, or youtu.be)
2. Fetches video metadata via yt-dlp
3. Sanitizes video title for filename
4. Downloads audio with yt-dlp and converts to WAV
5. Returns JSON with file path and metadata

**Output Format:**
```json
{
  "path": "/tmp/voxsplit/video_title.wav",
  "title": "Video Title",
  "duration": 180
}
```

## Data Flow

### Diarization Flow

```
User clicks "Next"
    ↓
renderer.js: goToStep2()
    ↓
IPC invoke: process:diarize(audioPath, numSpeakers)
    ↓
main.js spawns: python diarize.py <audio> <num_speakers>
    ↓
diarize.py: Progress lines to stdout
    ↓
main.js: Captures stdout, sends process:progress events
    ↓
renderer.js: Updates progress text in UI
    ↓
diarize.py: Final JSON line
    ↓
main.js: Parses JSON, resolves Promise
    ↓
renderer.js: Receives result, populates speaker list
```

### Extraction Flow

```
User clicks "Extract Selected"
    ↓
renderer.js: extractSelected()
    ↓
IPC invoke: process:extract(audioPath, segments, speakers, outputDir)
    ↓
main.js spawns: python extract.py <args>
    ↓
extract.py: Progress lines to stdout
    ↓
main.js: Captures stdout, sends process:progress events
    ↓
renderer.js: Updates progress text
    ↓
extract.py: Final JSON line
    ↓
main.js: Parses JSON, resolves Promise
    ↓
renderer.js: Receives result, shows complete screen
```

## IPC Channels

### Renderer → Main (invoke)

| Channel | Purpose |
|---------|---------|
| `dialog:openFile` | Open file picker for audio files |
| `dialog:openFolder` | Open folder picker for output directory |
| `process:diarize` | Run speaker diarization |
| `process:extract` | Extract selected speakers |
| `process:downloadYoutube` | Download YouTube audio |
| `app:getTempDir` | Get OS temp directory |
| `shell:openFolder` | Open folder in file manager |
| `shell:openExternal` | Open URL in browser |
| `minimize-window` | Minimize window |
| `maximize-window` | Toggle maximize |
| `close-window` | Close application |

### Main → Renderer (send)

| Channel | Payload | Purpose |
|---------|---------|---------|
| `process:progress` | `string` | Progress text from Python subprocess |

## Security Architecture

### Context Isolation
- Renderer cannot access Node.js APIs directly
- All communication through preload.js bridge
- Explicit API surface limits what renderer can do

### Input Validation
- File paths resolved via `os.path.realpath()` (prevents symlink traversal)
- YouTube URLs validated on both client and server
- Speaker count validated (1-20 range)

### Subprocess Security
- Arguments passed as array (not shell string)
- No shell=True in subprocess calls
- Python scripts validate inputs before processing

### CSP Policy
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  font-src 'self' https://fonts.gstatic.com;
  img-src 'self' data:;
  connect-src https://fonts.googleapis.com https://fonts.gstatic.com
">
```

## Design Decisions

### Why Python Subprocesses?
- ML libraries (simple-diarizer, torch) are Python-native
- Isolates heavy processing from UI thread
- Allows using scientific Python stack without Node.js bindings
- Subprocess crashes don't crash the Electron app

### Why simple-diarizer?
- Pre-built speaker diarization pipeline
- Uses proven xvector embeddings
- Handles spectral clustering automatically
- Active maintenance and documentation

### Why Electron?
- Cross-platform desktop app with web technologies
- Access to native dialogs and file system
- Familiar development model (HTML/CSS/JS)
- Easy packaging and distribution

### Why Frameless Window?
- Custom UI design (Neo-Noir Glass Monitor)
- Consistent appearance across platforms
- Full control over title bar and window controls

## Performance Considerations

### Diarization Speed
- Depends on audio length and number of speakers
- Typically 1-5 seconds per minute of audio
- No progress indication from simple-diarizer (model loading is silent)

### Memory Usage
- ML models loaded into Python subprocess memory
- Audio files loaded entirely into memory (numpy arrays)
- Large files (>1 hour) may cause memory issues

### Optimization Opportunities
- Stream audio processing instead of loading entire file
- Cache models in long-running Python daemon
- Parallel processing for multiple files
