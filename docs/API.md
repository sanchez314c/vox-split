# VoxSplit API Reference

Complete reference for all IPC channels, data structures, and Python script interfaces.

## Table of Contents

- [IPC API (Renderer ↔ Main)](#ipc-api-renderer--main)
- [Python Script API](#python-script-api)
- [Data Structures](#data-structures)
- [Event Reference](#event-reference)

---

## IPC API (Renderer ↔ Main)

All IPC communication goes through the preload.js context bridge. The renderer invokes handlers in the main process.

### Dialog Operations

#### openFileDialog()

Open native file picker for audio files.

**Invoke:**
```javascript
const filePath = await window.api.openFileDialog();
```

**Returns:** `string | null` — Full path to selected file, or null if canceled

**Filters:**
- WAV, MP3, FLAC, OGG, M4A
- All Files (*)

**Implementation:** `main.js` line 103-113

---

#### openFolderDialog()

Open native folder picker for output directory.

**Invoke:**
```javascript
const folderPath = await window.api.openFolderDialog();
```

**Returns:** `string | null` — Full path to selected directory, or null if canceled

**Options:**
- `createDirectory: true` — Allow creating new folders

**Implementation:** `main.js` line 116-122

---

### Processing Operations

#### diarize(audioPath, numSpeakers)

Run speaker diarization on an audio file.

**Invoke:**
```javascript
const result = await window.api.diarize(audioPath, numSpeakers);
```

**Parameters:**
- `audioPath: string` — Full path to audio file
- `numSpeakers: number` — Number of speakers to detect (1-10)

**Returns:** `Promise<DiarizeResult>`

**Implementation:** `main.js` line 125-170

**Process:**
1. Spawns Python subprocess: `python diarize.py <audioPath> <numSpeakers>`
2. Streams stdout progress to renderer via `process:progress` events
3. Parses final JSON line as result

---

#### extract(audioPath, segments, speakers, outputDir)

Extract selected speakers to separate WAV files.

**Invoke:**
```javascript
const result = await window.api.extract(audioPath, segments, speakers, outputDir);
```

**Parameters:**
- `audioPath: string` — Full path to source audio file
- `segments: Segment[]` — Array of segments from diarization
- `speakers: number[]` — Speaker IDs to extract
- `outputDir: string` — Directory for output files

**Returns:** `Promise<ExtractResult>`

**Implementation:** `main.js` line 173-223

**Process:**
1. Spawns Python subprocess with JSON-encoded arguments
2. Streams stdout progress to renderer
3. Parses final JSON line as result

---

#### downloadYoutube(url, outputDir)

Download YouTube video and convert to WAV audio.

**Invoke:**
```javascript
const result = await window.api.downloadYoutube(url, outputDir);
```

**Parameters:**
- `url: string` — YouTube URL (watch, shorts, or youtu.be)
- `outputDir: string` — Directory for downloaded audio

**Returns:** `Promise<YoutubeResult>`

**Implementation:** `main.js` line 226-267

**Process:**
1. Spawns Python subprocess
2. yt-dlp downloads and converts audio
3. Returns file path and metadata

---

### Utility Operations

#### getTempDir()

Get OS temp directory with voxsplit subfolder.

**Invoke:**
```javascript
const tempDir = await window.api.getTempDir();
```

**Returns:** `string` — Path like `/tmp/voxsplit` (Linux), `/var/folders/.../voxsplit` (macOS)

**Implementation:** `main.js` line 270-272

---

### Shell Operations

#### openFolder(path)

Open folder in native file manager.

**Invoke:**
```javascript
await window.api.openFolder(path);
```

**Parameters:**
- `path: string` — Directory path

**Validation:**
- Path must exist
- Path must be a directory

**Implementation:** `main.js` line 284-298

---

#### openExternal(url)

Open URL in default browser.

**Invoke:**
```javascript
await window.api.openExternal(url);
```

**Parameters:**
- `url: string` — HTTPS URL only

**Validation:**
- Must start with `https://`

**Implementation:** `main.js` line 275-281

---

### Window Controls

#### minimizeWindow()

Minimize application window.

**Invoke:**
```javascript
await window.electronAPI.minimizeWindow();
```

**Implementation:** `main.js` line 86-88

---

#### maximizeWindow()

Toggle maximize/restore window.

**Invoke:**
```javascript
await window.electronAPI.maximizeWindow();
```

**Implementation:** `main.js` line 90-94

---

#### closeWindow()

Close application window.

**Invoke:**
```javascript
await window.electronAPI.closeWindow();
```

**Implementation:** `main.js` line 96-98

---

## Python Script API

Python scripts communicate via command-line arguments and stdout.

### diarize.py

**Usage:**
```bash
python diarize.py <audio_path> <num_speakers>
```

**Arguments:**
- `audio_path: string` — Path to audio file (resolved via realpath)
- `num_speakers: int` — Number of speakers (1-20)

**Stdout:**
- Progress lines (unstructured text)
- Final line: JSON result

**Stderr:**
- Error messages

**Exit Codes:**
- `0` — Success
- `1` — Error (details in stderr)

**Implementation:** `python/diarize.py`

---

### extract.py

**Usage:**
```bash
python extract.py <audio_path> <segments_json> <speakers_json> <output_dir>
```

**Arguments:**
- `audio_path: string` — Path to audio file
- `segments_json: string` — JSON array of Segment objects
- `speakers_json: string` — JSON array of speaker IDs
- `output_dir: string` — Output directory path

**Stdout:**
- Progress lines
- Final line: JSON result

**Stderr:**
- Error messages

**Exit Codes:**
- `0` — Success
- `1` — Error

**Implementation:** `python/extract.py`

---

### youtube_download.py

**Usage:**
```bash
python youtube_download.py <url> <output_dir>
```

**Arguments:**
- `url: string` — YouTube URL
- `output_dir: string` — Output directory

**Stdout:**
- yt-dlp output (pass-through)
- Final line: JSON result

**Stderr:**
- Error messages

**Exit Codes:**
- `0` — Success
- `1` — Error

**Implementation:** `python/youtube_download.py`

---

## Data Structures

### Segment

Audio segment with speaker label.

```typescript
type Segment = {
  start: number;    // Start time in seconds
  end: number;      // End time in seconds
  label: number;    // Speaker ID (0-based integer)
};
```

---

### SpeakerStats

Statistics for a detected speaker.

```typescript
type SpeakerStats = {
  count: number;           // Number of segments
  total_duration: number;  // Total speaking time in seconds
};
```

---

### DiarizeResult

Result from speaker diarization.

```typescript
type DiarizeResult = {
  segments: Segment[];
  stats: Record<string, SpeakerStats>;  // Key is stringified speaker ID
  num_segments: number;
  num_speakers: number;
};
```

---

### OutputFile

Information about an extracted speaker file.

```typescript
type OutputFile = {
  speaker: number;    // Speaker ID
  path: string;       // Full path to output file
  filename: string;   // Filename only
  duration: number;   // Duration in seconds
};
```

---

### ExtractResult

Result from speaker extraction.

```typescript
type ExtractResult = {
  files: OutputFile[];
  total_duration: number;  // Sum of all extracted durations
  count: number;           // Number of files created
};
```

---

### YoutubeResult

Result from YouTube download.

```typescript
type YoutubeResult = {
  path: string;       // Full path to downloaded WAV file
  title: string;      // Video title
  duration: number;   // Video duration in seconds
};
```

---

## Event Reference

Events sent from Main Process to Renderer.

### process:progress

Progress update from Python subprocess.

**Payload:** `string` — Progress text line

**Listener:**
```javascript
window.api.onProgress((data) => {
  console.log(data); // Progress text
});
```

**Remove Listener:**
```javascript
window.api.removeProgressListener();
```

**Implementation:** `main.js` lines 142, 196, 240 — sends progress from Python stdout

---

## Error Handling

All IPC handlers return rejected Promises on error. Always use try-catch:

```javascript
try {
  const result = await window.api.diarize(audioPath, numSpeakers);
  // Handle success
} catch (error) {
  // Handle error
  console.error(error.message);
}
```

Common error messages:
- `"File not found: <path>"` — Audio file doesn't exist
- `"Invalid num_speakers argument"` — Speaker count out of range
- `"Missing dependency: <package>"` — Python package not installed
- `"Failed to parse result"` — JSON parsing failed

---

## Security Notes

### Input Validation

All inputs are validated before being passed to Python:

- **File paths**: Resolved via `os.path.realpath()`, existence checked
- **YouTube URLs**: Validated with regex on both client and server
- **Speaker counts**: Range checked (1-20 for Python, 1-10 for UI)

### Path Traversal Prevention

- `os.path.realpath()` resolves symlinks before validation
- No shell command injection (subprocess uses array arguments)

### Context Isolation

Renderer cannot access Node.js APIs directly. All communication through preload.js bridge.
