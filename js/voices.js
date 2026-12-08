// Definitionen der Drum-Stimmen: Name, Tastaturkürzel und Parameter.
// Die eigentliche Klangerzeugung steckt in engine.js.

const VOICES = [
  {
    id: 'kick',
    name: 'Kick',
    key: 'a',
    params: [
      { id: 'tune', label: 'Tune', min: 30, max: 120, step: 1, default: 50, unit: 'Hz' },
      { id: 'punch', label: 'Punch', min: 1, max: 8, step: 0.1, default: 4, unit: '×' },
      { id: 'decay', label: 'Decay', min: 0.1, max: 1.5, step: 0.01, default: 0.5, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.9, unit: '' },
    ],
  },
  {
    id: 'snare',
    name: 'Snare',
    key: 's',
    params: [
      { id: 'tune', label: 'Tune', min: 100, max: 400, step: 1, default: 190, unit: 'Hz' },
      { id: 'snappy', label: 'Snappy', min: 0, max: 1, step: 0.01, default: 0.7, unit: '' },
      { id: 'decay', label: 'Decay', min: 0.05, max: 0.6, step: 0.01, default: 0.2, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.8, unit: '' },
    ],
  },
  {
    id: 'clap',
    name: 'Clap',
    key: 'd',
    params: [
      { id: 'tone', label: 'Tone', min: 600, max: 3000, step: 10, default: 1200, unit: 'Hz' },
      { id: 'decay', label: 'Decay', min: 0.05, max: 1, step: 0.01, default: 0.3, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.7, unit: '' },
    ],
  },
  {
    id: 'closedHat',
    name: 'Closed Hat',
    key: 'f',
    params: [
      { id: 'tone', label: 'Tone', min: 4000, max: 12000, step: 50, default: 7000, unit: 'Hz' },
      { id: 'decay', label: 'Decay', min: 0.02, max: 0.2, step: 0.005, default: 0.05, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.5, unit: '' },
    ],
  },
  {
    id: 'openHat',
    name: 'Open Hat',
    key: 'g',
    params: [
      { id: 'tone', label: 'Tone', min: 4000, max: 12000, step: 50, default: 7000, unit: 'Hz' },
      { id: 'decay', label: 'Decay', min: 0.1, max: 1, step: 0.01, default: 0.35, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.45, unit: '' },
    ],
  },
  {
    id: 'tom',
    name: 'Tom',
    key: 'h',
    params: [
      { id: 'tune', label: 'Tune', min: 60, max: 300, step: 1, default: 120, unit: 'Hz' },
      { id: 'decay', label: 'Decay', min: 0.1, max: 1, step: 0.01, default: 0.4, unit: 's' },
      { id: 'level', label: 'Level', min: 0, max: 1, step: 0.01, default: 0.8, unit: '' },
    ],
  },
];

function defaultParams() {
  return Object.fromEntries(
    VOICES.map((v) => [v.id, Object.fromEntries(v.params.map((p) => [p.id, p.default]))]),
  );
}
