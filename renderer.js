// ══════════════════════════════════════════════════════════════════════
// VoxSplit — Renderer Process
// ══════════════════════════════════════════════════════════════════════

// Application State
let state = {
  source: 'local',
  audioPath: '',
  youtubeUrl: '',
  numSpeakers: 2,
  segments: [],
  speakerStats: {},
  selectedSpeakers: [],
  outputDir: '',
  outputFiles: []
};

// ── Status Bar Helpers ──
function setStatus(text, state = 'ready') {
  const indicator = document.getElementById('statusBarIndicator');
  const textEl = document.getElementById('statusBarText');
  if (textEl) textEl.textContent = text;
  if (indicator) {
    indicator.className = 'status-indicator';
    if (state === 'processing') indicator.classList.add('processing');
    else if (state === 'offline') indicator.classList.add('offline');
    // 'ready' = default green, no extra class
  }
}

function setStatusItems(text) {
  const el = document.getElementById('statusBarItems');
  if (el) el.textContent = text;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  // ── Window Controls ──
  document.getElementById('window-minimize-btn')?.addEventListener('click', () => {
    if (window.electronAPI?.minimizeWindow) window.electronAPI.minimizeWindow();
  });
  document.getElementById('window-maximize-btn')?.addEventListener('click', () => {
    if (window.electronAPI?.maximizeWindow) window.electronAPI.maximizeWindow();
  });
  document.getElementById('window-close-btn')?.addEventListener('click', () => {
    if (window.electronAPI?.closeWindow) window.electronAPI.closeWindow();
    else window.close();
  });

  // ── Progress Listener ──
  // Remove any stale listeners before attaching a fresh one (prevents accumulation on reuse)
  window.api.removeProgressListener();
  window.api.onProgress((data) => {
    updateProgress(data);
  });

  // ── About Modal ──
  const aboutBtn = document.getElementById('about-btn');
  const aboutOverlay = document.getElementById('aboutOverlay');
  const aboutCloseBtn = document.getElementById('aboutCloseBtn');
  const aboutGithubLink = document.getElementById('aboutGithubLink');

  if (aboutBtn && aboutOverlay) {
    aboutBtn.addEventListener('click', () => {
      aboutOverlay.classList.add('active');
    });
  }

  if (aboutCloseBtn && aboutOverlay) {
    aboutCloseBtn.addEventListener('click', () => {
      aboutOverlay.classList.remove('active');
    });
  }

  if (aboutOverlay) {
    aboutOverlay.addEventListener('click', (e) => {
      if (e.target === aboutOverlay) {
        aboutOverlay.classList.remove('active');
      }
    });
  }

  // Escape key closes About modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && aboutOverlay?.classList.contains('active')) {
      aboutOverlay.classList.remove('active');
    }
  });

  if (aboutGithubLink) {
    aboutGithubLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.api?.openExternal) {
        window.api.openExternal('https://github.com/sanchez314c/vox-split');
      }
    });
  }

  // ── Source Toggle Buttons ──
  document.getElementById('btnLocal').addEventListener('click', () => setSource('local'));
  document.getElementById('btnYoutube').addEventListener('click', () => setSource('youtube'));

  // ── Browse Buttons ──
  document.getElementById('browseFileBtn').addEventListener('click', browseFile);
  document.getElementById('browseOutputBtn').addEventListener('click', browseOutputFolder);

  // ── Navigation Buttons ──
  document.getElementById('nextBtn').addEventListener('click', goToStep2);
  document.getElementById('backBtn').addEventListener('click', goToStep1);
  document.getElementById('extractSelectedBtn').addEventListener('click', extractSelected);
  document.getElementById('extractAllBtn').addEventListener('click', extractAll);
  document.getElementById('openFolderBtn').addEventListener('click', openOutputFolder);
  document.getElementById('startOverBtn').addEventListener('click', startOver);
});

// Source Toggle
function setSource(source) {
  state.source = source;

  const btnLocal = document.getElementById('btnLocal');
  const btnYoutube = document.getElementById('btnYoutube');
  const localInput = document.getElementById('localInput');
  const youtubeInput = document.getElementById('youtubeInput');

  if (source === 'local') {
    btnLocal.classList.add('active');
    btnYoutube.classList.remove('active');
    localInput.classList.remove('hidden');
    youtubeInput.classList.add('hidden');
  } else {
    btnLocal.classList.remove('active');
    btnYoutube.classList.add('active');
    localInput.classList.add('hidden');
    youtubeInput.classList.remove('hidden');
  }
}

// File Browser
async function browseFile() {
  const filePath = await window.api.openFileDialog();
  if (filePath) {
    document.getElementById('filePath').value = filePath;
    state.audioPath = filePath;

    // Set default output directory
    const dir = filePath.substring(0, filePath.lastIndexOf('/'));
    document.getElementById('outputDir').value = dir;
    state.outputDir = dir;
  }
}

async function browseOutputFolder() {
  const folderPath = await window.api.openFolderDialog();
  if (folderPath) {
    document.getElementById('outputDir').value = folderPath;
    state.outputDir = folderPath;
  }
}

// Navigation
function showStep(stepNum) {
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  document.getElementById(`step${stepNum}`).classList.add('active');
  document.getElementById('stepText').textContent = `Step ${stepNum} of 4`;
}

function goToStep1() {
  showStep(1);
}

async function goToStep2() {
  const rawSpeakers = parseInt(document.getElementById('numSpeakers').value, 10);
  if (isNaN(rawSpeakers) || rawSpeakers < 1 || rawSpeakers > 10) {
    alert('Please select a valid number of speakers (1-10).');
    return;
  }
  state.numSpeakers = rawSpeakers;

  if (state.source === 'local') {
    const filePath = document.getElementById('filePath').value;
    if (!filePath) {
      alert('Please select an audio file.');
      return;
    }
    state.audioPath = filePath;
  } else {
    const url = document.getElementById('youtubeUrl').value.trim();
    if (!url) {
      alert('Please enter a YouTube URL.');
      return;
    }
    if (!isValidYoutubeUrl(url)) {
      alert('Please enter a valid YouTube URL.');
      return;
    }
    state.youtubeUrl = url;
  }

  showStep(2);
  await runProcessing();
}

function isValidYoutubeUrl(url) {
  // Accepts watch, shorts, youtu.be, mobile m., with optional query params after 11-char video ID
  const pattern = /^https?:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/)[\w-]{11}|youtu\.be\/[\w-]{11})(?:[?&][\w=&.%-]*)?$/;
  return pattern.test(url);
}

// Processing
async function runProcessing() {
  const statusEl = document.getElementById('processStatus');
  const progressEl = document.getElementById('progressText');

  try {
    setStatus('Processing...', 'processing');

    // If YouTube, download first
    if (state.source === 'youtube') {
      statusEl.textContent = 'Downloading from YouTube...';
      progressEl.textContent = 'Fetching audio...';
      setStatus('Downloading audio...', 'processing');

      const tempDir = await window.api.getTempDir();
      const result = await window.api.downloadYoutube(state.youtubeUrl, tempDir);
      state.audioPath = result.path;

      // Set output dir to temp if not set
      if (!state.outputDir) {
        state.outputDir = tempDir;
        document.getElementById('outputDir').value = state.outputDir;
      }
    }

    statusEl.textContent = 'Running Speaker Diarization...';
    progressEl.textContent = 'Analyzing audio for speaker patterns...';
    setStatus('Diarizing...', 'processing');

    const result = await window.api.diarize(state.audioPath, state.numSpeakers);

    state.segments = result.segments;
    state.speakerStats = result.stats;

    const speakerCount = Object.keys(state.speakerStats).length;
    setStatus('Ready', 'ready');
    setStatusItems(`${speakerCount} speaker${speakerCount !== 1 ? 's' : ''} detected`);

    populateSpeakerList();
    showStep(3);

  } catch (error) {
    console.error('Processing error:', error);
    statusEl.textContent = 'Error';
    progressEl.textContent = error.message;
    setStatus('Error', 'offline');

    // Show error with back button option
    setTimeout(() => {
      if (confirm(`Error: ${error.message}\n\nGo back to try again?`)) {
        setStatus('Ready', 'ready');
        setStatusItems('0 speakers');
        showStep(1);
      }
    }, 500);
  }
}

function updateProgress(data) {
  const progressEl = document.getElementById('progressText');
  if (data && typeof data === 'string') {
    // Clean up the progress text
    const lines = data.split('\n').filter(l => l.trim());
    if (lines.length > 0) {
      progressEl.textContent = lines[lines.length - 1];
    }
  }
}

function populateSpeakerList() {
  const listEl = document.getElementById('speakerList');
  const titleEl = document.getElementById('speakerTitle');

  const speakers = Object.keys(state.speakerStats);
  titleEl.textContent = `Found ${speakers.length} Speakers`;

  // Build speaker items using DOM construction (no innerHTML with untrusted data)
  listEl.innerHTML = '';
  speakers.forEach(speakerId => {
    const stats = state.speakerStats[speakerId];
    const duration = (stats.total_duration / 60).toFixed(1);
    const speakerIdInt = parseInt(speakerId, 10);

    const item = document.createElement('div');
    item.className = 'speaker-item';
    item.addEventListener('click', () => toggleSpeaker(speakerIdInt));

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'speaker-checkbox';
    checkbox.id = `speaker-${speakerIdInt}`;
    checkbox.checked = true;

    const icon = document.createElement('div');
    icon.className = 'speaker-icon';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const svgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    svgRect.setAttribute('x', '9'); svgRect.setAttribute('y', '2');
    svgRect.setAttribute('width', '6'); svgRect.setAttribute('height', '11');
    svgRect.setAttribute('rx', '3');
    const svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svgPath.setAttribute('d', 'M5 10a7 7 0 0 0 14 0');
    const svgLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    svgLine.setAttribute('x1', '12'); svgLine.setAttribute('y1', '19');
    svgLine.setAttribute('x2', '12'); svgLine.setAttribute('y2', '22');
    svg.appendChild(svgRect);
    svg.appendChild(svgPath);
    svg.appendChild(svgLine);
    icon.appendChild(svg);

    const info = document.createElement('div');
    info.className = 'speaker-info';

    const nameEl = document.createElement('div');
    nameEl.className = 'speaker-name';
    nameEl.textContent = `Speaker ${speakerIdInt}`;

    const statsEl = document.createElement('div');
    statsEl.className = 'speaker-stats';
    statsEl.textContent = `${stats.count} segments \u2022 ${duration} min total`;

    info.appendChild(nameEl);
    info.appendChild(statsEl);
    item.appendChild(checkbox);
    item.appendChild(icon);
    item.appendChild(info);
    listEl.appendChild(item);
  });

  // Select all by default
  state.selectedSpeakers = speakers.map(s => parseInt(s, 10));
}

function toggleSpeaker(speakerId) {
  const checkbox = document.getElementById(`speaker-${speakerId}`);
  checkbox.checked = !checkbox.checked;

  const item = checkbox.closest('.speaker-item');
  item.classList.toggle('selected', checkbox.checked);

  if (checkbox.checked) {
    if (!state.selectedSpeakers.includes(speakerId)) {
      state.selectedSpeakers.push(speakerId);
    }
  } else {
    state.selectedSpeakers = state.selectedSpeakers.filter(s => s !== speakerId);
  }
}

// Extraction
async function extractSelected() {
  // Get checked speakers
  const checked = [];
  document.querySelectorAll('.speaker-checkbox:checked').forEach(cb => {
    const id = parseInt(cb.id.replace('speaker-', ''));
    checked.push(id);
  });

  if (checked.length === 0) {
    alert('Please select at least one speaker to extract.');
    return;
  }

  state.selectedSpeakers = checked;
  await runExtraction();
}

async function extractAll() {
  state.selectedSpeakers = Object.keys(state.speakerStats).map(s => parseInt(s));
  await runExtraction();
}

async function runExtraction() {
  const outputDir = document.getElementById('outputDir').value;
  if (!outputDir) {
    alert('Please select an output folder.');
    return;
  }
  state.outputDir = outputDir;

  showStep(2);
  document.getElementById('processStatus').textContent = 'Extracting Speakers...';
  document.getElementById('progressText').textContent = `Extracting ${state.selectedSpeakers.length} speaker(s)...`;
  setStatus('Extracting...', 'processing');
  setStatusItems(`${state.selectedSpeakers.length} speaker(s) queued`);

  try {
    const result = await window.api.extract(
      state.audioPath,
      state.segments,
      state.selectedSpeakers,
      state.outputDir
    );

    state.outputFiles = result.files;
    setStatus('Complete', 'ready');
    setStatusItems(`${result.files.length} file(s) extracted`);
    showComplete(result);

  } catch (error) {
    console.error('Extraction error:', error);
    document.getElementById('processStatus').textContent = 'Error';
    document.getElementById('progressText').textContent = error.message;
    setStatus('Error', 'offline');

    setTimeout(() => {
      if (confirm(`Error: ${error.message}\n\nGo back to try again?`)) {
        setStatus('Ready', 'ready');
        showStep(3);
      }
    }, 500);
  }
}

function showComplete(result) {
  const titleEl = document.getElementById('completeTitle');
  const filesEl = document.getElementById('outputFiles');
  const summaryEl = document.getElementById('completeSummary');

  const count = result.files.length;
  titleEl.textContent = count > 1 ? `Extracted ${count} Speakers!` : 'Extraction Complete!';

  // Build output file entries using DOM construction (no innerHTML with untrusted data)
  filesEl.innerHTML = '';
  result.files.forEach(file => {
    const fileEl = document.createElement('div');
    fileEl.className = 'output-file';

    const iconEl = document.createElement('div');
    iconEl.className = 'output-file-icon';
    const svg2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg2.setAttribute('width', '14');
    svg2.setAttribute('height', '14');
    svg2.setAttribute('viewBox', '0 0 24 24');
    svg2.setAttribute('fill', 'none');
    svg2.setAttribute('stroke', 'currentColor');
    svg2.setAttribute('stroke-width', '2');
    svg2.setAttribute('stroke-linecap', 'round');
    svg2.setAttribute('stroke-linejoin', 'round');
    const svgPath2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svgPath2.setAttribute('d', 'M9 18V5l12-2v13');
    const svgCircle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    svgCircle1.setAttribute('cx', '6'); svgCircle1.setAttribute('cy', '18'); svgCircle1.setAttribute('r', '3');
    const svgCircle2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    svgCircle2.setAttribute('cx', '18'); svgCircle2.setAttribute('cy', '16'); svgCircle2.setAttribute('r', '3');
    svg2.appendChild(svgPath2);
    svg2.appendChild(svgCircle1);
    svg2.appendChild(svgCircle2);
    iconEl.appendChild(svg2);

    const infoEl = document.createElement('div');
    infoEl.className = 'output-file-info';

    const nameEl = document.createElement('div');
    nameEl.className = 'output-file-name';
    nameEl.textContent = `Speaker ${parseInt(file.speaker, 10)}`;

    const pathEl = document.createElement('div');
    pathEl.className = 'output-file-path';
    pathEl.textContent = file.filename;

    infoEl.appendChild(nameEl);
    infoEl.appendChild(pathEl);
    fileEl.appendChild(iconEl);
    fileEl.appendChild(infoEl);
    filesEl.appendChild(fileEl);
  });

  const totalDuration = (result.total_duration / 60).toFixed(1);
  summaryEl.textContent = `Total duration: ${totalDuration} min \u2022 Saved to: ${state.outputDir}`;

  showStep(4);
}

function openOutputFolder() {
  window.api.openFolder(state.outputDir);
}

function startOver() {
  // Reset state
  state = {
    source: 'local',
    audioPath: '',
    youtubeUrl: '',
    numSpeakers: 2,
    segments: [],
    speakerStats: {},
    selectedSpeakers: [],
    outputDir: '',
    outputFiles: []
  };

  // Reset UI
  document.getElementById('filePath').value = '';
  document.getElementById('youtubeUrl').value = '';
  document.getElementById('outputDir').value = '';
  document.getElementById('numSpeakers').value = '2';
  setSource('local');
  setStatus('Ready', 'ready');
  setStatusItems('0 speakers');

  showStep(1);
}
