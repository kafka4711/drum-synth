// Beispiel-Patterns. "x" = Schlag, "." = Pause, 16 Zeichen pro Spur.

const PRESETS = [
  {
    name: 'Rock',
    bpm: 110,
    swing: 0,
    pattern: {
      kick: 'x.......x.x.....',
      snare: '....x.......x...',
      closedHat: 'x.x.x.x.x.x.x.x.',
    },
  },
  {
    name: 'House',
    bpm: 124,
    swing: 0,
    pattern: {
      kick: 'x...x...x...x...',
      clap: '....x.......x...',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..x...x...x...x.',
    },
  },
  {
    name: 'Boom Bap',
    bpm: 90,
    swing: 0.2,
    pattern: {
      kick: 'x......x..x.....',
      snare: '....x.......x...',
      closedHat: 'x.x.x.x.x.x.x.x.',
      openHat: '..............x.',
    },
  },
  {
    name: 'Breakbeat',
    bpm: 132,
    swing: 0.08,
    pattern: {
      kick: 'x.x.......x..x..',
      snare: '....x..x.x..x...',
      closedHat: 'x.x.x.x.x.x.x.x.',
      tom: '..............xx',
    },
  },
];

/** Wandelt die String-Notation in Boolean-Arrays für alle Stimmen um. */
function parsePattern(pattern, voiceIds, steps) {
  return Object.fromEntries(
    voiceIds.map((id) => {
      const row = pattern[id] ?? '';
      return [id, Array.from({ length: steps }, (_, i) => row[i] === 'x')];
    }),
  );
}
