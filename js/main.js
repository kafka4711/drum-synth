const STORAGE_KEY = 'drum-synth-state-v1';
const VOICE_IDS = VOICES.map((v) => v.id);

// ---------- Zustand ----------

function defaultState() {
  return {
    bpm: 120,
    swing: 0,
    volume: 0.8,
    selected: 'kick',
    muted: {},
    params: defaultParams(),
    pattern: parsePattern(PRESETS[0].pattern, VOICE_IDS, STEPS),
  };
}

function loadState() {
  const state = defaultState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return state;
    for (const key of ['bpm', 'swing', 'volume']) {
      if (typeof saved[key] === 'number') state[key] = saved[key];
    }
    if (VOICE_IDS.includes(saved.selected)) state.selected = saved.selected;
    for (const id of VOICE_IDS) {
      state.muted[id] = Boolean(saved.muted?.[id]);
      if (Array.isArray(saved.pattern?.[id])) {
        state.pattern[id] = Array.from({ length: STEPS }, (_, i) => Boolean(saved.pattern[id][i]));
      }
      for (const key of Object.keys(state.params[id])) {
        const value = saved.params?.[id]?.[key];
        if (typeof value === 'number') state.params[id][key] = value;
      }
    }
  } catch {
    // Kaputter Speicherstand: Standardwerte verwenden
  }
  return state;
}

let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), 200);
}

const state = loadState();
const engine = new DrumEngine();
engine.setVolume(state.volume);

const cells = {}; // voiceId -> Array der Step-Buttons
const rows = {}; // voiceId -> Zeilen-Element

const sequencer = new Sequencer(engine, {
  getState: () => state,
  voiceIds: VOICE_IDS,
  onStep: highlightStep,
});

async function playVoice(id) {
  await engine.start();
  engine.trigger(id, state.params[id]);
  const row = rows[id];
  row.classList.remove('hit');
  void row.offsetWidth; // Animation neu starten
  row.classList.add('hit');
}

// ---------- Transport ----------

const playBtn = document.getElementById('play');
const bpmInput = document.getElementById('bpm');
const bpmRange = document.getElementById('bpm-range');
const swingInput = document.getElementById('swing');
const swingOut = document.getElementById('swing-value');
const volumeInput = document.getElementById('volume');
const presetSelect = document.getElementById('preset');

function setPlaying(playing) {
  playBtn.textContent = playing ? '■ Stop' : '▶ Play';
  playBtn.setAttribute('aria-pressed', String(playing));
}

async function togglePlay() {
  await sequencer.toggle();
  setPlaying(sequencer.playing);
}

playBtn.addEventListener('click', togglePlay);

function setBpm(value) {
  const bpm = Math.min(240, Math.max(40, Math.round(Number(value) || 120)));
  state.bpm = bpm;
  bpmInput.value = bpm;
  bpmRange.value = bpm;
  saveState();
}
bpmRange.addEventListener('input', () => setBpm(bpmRange.value));
bpmInput.addEventListener('change', () => setBpm(bpmInput.value));

function setSwing(value) {
  state.swing = Number(value);
  swingInput.value = state.swing;
  swingOut.textContent = `${Math.round(state.swing * 100)} %`;
  saveState();
}
swingInput.addEventListener('input', () => setSwing(swingInput.value));

volumeInput.addEventListener('input', () => {
  state.volume = Number(volumeInput.value);
  engine.setVolume(state.volume);
  saveState();
});

for (const [i, preset] of PRESETS.entries()) {
  presetSelect.add(new Option(preset.name, String(i)));
}
presetSelect.addEventListener('change', () => {
  const preset = PRESETS[Number(presetSelect.value)];
  if (!preset) return;
  state.pattern = parsePattern(preset.pattern, VOICE_IDS, STEPS);
  setBpm(preset.bpm);
  setSwing(preset.swing);
  renderPattern();
  presetSelect.value = '';
  saveState();
});

document.getElementById('clear').addEventListener('click', () => {
  for (const id of VOICE_IDS) state.pattern[id].fill(false);
  renderPattern();
  saveState();
});

// ---------- Step-Raster ----------

const grid = document.getElementById('grid');

function buildGrid() {
  for (const voice of VOICES) {
    const row = document.createElement('div');
    row.className = 'row';
    row.dataset.voice = voice.id;

    const name = document.createElement('button');
    name.className = 'voice-name';
    name.innerHTML = `<span>${voice.name}</span><kbd>${voice.key.toUpperCase()}</kbd>`;
    name.title = `${voice.name} spielen und bearbeiten (Taste ${voice.key.toUpperCase()})`;
    name.addEventListener('click', () => {
      selectVoice(voice.id);
      playVoice(voice.id);
    });

    const mute = document.createElement('button');
    mute.className = 'mute';
    mute.textContent = 'M';
    mute.title = 'Stummschalten';
    mute.addEventListener('click', () => {
      state.muted[voice.id] = !state.muted[voice.id];
      renderMute(voice.id);
      saveState();
    });

    row.append(name, mute);

    cells[voice.id] = [];
    for (let step = 0; step < STEPS; step++) {
      const cell = document.createElement('button');
      cell.className = 'step';
      if (Math.floor(step / 4) % 2) cell.classList.add('alt');
      cell.dataset.voice = voice.id;
      cell.dataset.step = String(step);
      cell.setAttribute('aria-label', `${voice.name} Schritt ${step + 1}`);
      cells[voice.id].push(cell);
      row.append(cell);
    }

    rows[voice.id] = row;
    grid.append(row);
  }
}

function renderPattern() {
  for (const id of VOICE_IDS) {
    cells[id].forEach((cell, step) => {
      const on = state.pattern[id][step];
      cell.classList.toggle('on', on);
      cell.setAttribute('aria-pressed', String(on));
    });
  }
}

function renderMute(id) {
  rows[id].classList.toggle('muted', Boolean(state.muted[id]));
  rows[id].querySelector('.mute').setAttribute('aria-pressed', String(Boolean(state.muted[id])));
}

let lastStep = -1;
function highlightStep(step) {
  if (lastStep >= 0) for (const id of VOICE_IDS) cells[id][lastStep].classList.remove('current');
  if (step >= 0) for (const id of VOICE_IDS) cells[id][step].classList.add('current');
  lastStep = step;
}

// Klicken und Ziehen zum Setzen/Löschen mehrerer Steps
let paintValue = null;

function paint(cell) {
  const { voice, step } = cell.dataset;
  if (state.pattern[voice][step] === paintValue) return;
  state.pattern[voice][step] = paintValue;
  cell.classList.toggle('on', paintValue);
  cell.setAttribute('aria-pressed', String(paintValue));
  saveState();
}

grid.addEventListener('pointerdown', (e) => {
  const cell = e.target.closest('.step');
  if (!cell) return;
  e.preventDefault();
  const { voice, step } = cell.dataset;
  paintValue = !state.pattern[voice][step];
  paint(cell);
});
grid.addEventListener('pointermove', (e) => {
  if (paintValue === null) return;
  const cell = document.elementFromPoint(e.clientX, e.clientY)?.closest('.step');
  if (cell) paint(cell);
});
window.addEventListener('pointerup', () => (paintValue = null));
window.addEventListener('pointercancel', () => (paintValue = null));

// Tastaturbedienung der Step-Buttons (Enter/Leertaste)
grid.addEventListener('click', (e) => {
  const cell = e.target.closest('.step');
  if (!cell || e.detail !== 0) return; // nur echte Tastatur-"Klicks"
  paintValue = !state.pattern[cell.dataset.voice][cell.dataset.step];
  paint(cell);
  paintValue = null;
});

// ---------- Parameter ----------

const paramsPanel = document.getElementById('params');

function formatValue(def, value) {
  if (def.unit === 's') return `${Math.round(value * 1000)} ms`;
  if (def.unit === 'Hz') return value >= 1000 ? `${(value / 1000).toFixed(1)} kHz` : `${value} Hz`;
  if (def.unit === '×') return `${Number(value).toFixed(1)}×`;
  return `${Math.round(value * 100)} %`;
}

function selectVoice(id) {
  state.selected = id;
  for (const vid of VOICE_IDS) rows[vid].classList.toggle('selected', vid === id);
  renderParams();
  saveState();
}

function renderParams() {
  const voice = VOICES.find((v) => v.id === state.selected);
  paramsPanel.replaceChildren();

  const heading = document.createElement('h2');
  heading.textContent = voice.name;
  const reset = document.createElement('button');
  reset.className = 'small';
  reset.textContent = 'Zurücksetzen';
  reset.addEventListener('click', () => {
    state.params[voice.id] = defaultParams()[voice.id];
    renderParams();
    saveState();
    playVoice(voice.id);
  });
  const header = document.createElement('div');
  header.className = 'params-header';
  header.append(heading, reset);
  paramsPanel.append(header);

  const list = document.createElement('div');
  list.className = 'param-list';
  for (const def of voice.params) {
    const inputId = `param-${voice.id}-${def.id}`;
    const wrap = document.createElement('div');
    wrap.className = 'param';

    const label = document.createElement('label');
    label.htmlFor = inputId;
    label.textContent = def.label;

    const output = document.createElement('output');
    output.htmlFor = inputId;
    output.textContent = formatValue(def, state.params[voice.id][def.id]);

    const input = document.createElement('input');
    input.type = 'range';
    input.id = inputId;
    input.min = def.min;
    input.max = def.max;
    input.step = def.step;
    input.value = state.params[voice.id][def.id];
    input.addEventListener('input', () => {
      state.params[voice.id][def.id] = Number(input.value);
      output.textContent = formatValue(def, input.value);
      saveState();
    });
    input.addEventListener('change', () => playVoice(voice.id));

    wrap.append(label, output, input);
    list.append(wrap);
  }
  paramsPanel.append(list);
}

// ---------- Tastatur ----------

document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  const tag = e.target.tagName;
  const typing = tag === 'INPUT' && e.target.type !== 'range';
  if (typing || tag === 'SELECT' || tag === 'TEXTAREA') return;

  if (e.code === 'Space') {
    e.preventDefault();
    togglePlay();
    return;
  }
  const voice = VOICES.find((v) => v.key === e.key.toLowerCase());
  if (voice) {
    selectVoice(voice.id);
    playVoice(voice.id);
  }
});

// ---------- Start ----------

buildGrid();
renderPattern();
for (const id of VOICE_IDS) renderMute(id);
selectVoice(state.selected);
setBpm(state.bpm);
setSwing(state.swing);
volumeInput.value = state.volume;
setPlaying(false);
