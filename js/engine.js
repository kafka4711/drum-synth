// Klangerzeugung mit der Web Audio API. Alle Sounds werden synthetisch
// aus Oszillatoren und Rauschen erzeugt – es werden keine Samples geladen.

const SILENT = 0.001; // Zielwert für exponentielle Hüllkurven (0 ist nicht erlaubt)
const HAT_BASE_FREQ = 40;
const HAT_RATIOS = [2, 3, 4.16, 5.43, 6.79, 8.21]; // klassisches 808-Metall-Spektrum

class DrumEngine {
  constructor() {
    this.ctx = null;
    this.volume = 0.8;
    this.openHatGain = null;
  }

  /** Muss aus einer Nutzeraktion heraus aufgerufen werden (Autoplay-Regeln der Browser). */
  async start() {
    if (!this.ctx) {
      const ctx = new AudioContext();
      this.ctx = ctx;

      this.master = ctx.createGain();
      this.master.gain.value = this.volume;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.1;

      this.master.connect(comp).connect(ctx.destination);
      this.noiseBuffer = createNoiseBuffer(ctx, 2);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  setVolume(value) {
    this.volume = value;
    if (this.master) this.master.gain.setTargetAtTime(value, this.ctx.currentTime, 0.01);
  }

  /** Spielt die Stimme `id` mit den Parametern `p` zum Zeitpunkt `time` (AudioContext-Zeit). */
  trigger(id, p, time = this.now) {
    if (!this.ctx || p.level <= 0) return;
    const t = Math.max(time, this.ctx.currentTime);
    switch (id) {
      case 'kick': return this.#kick(t, p);
      case 'snare': return this.#snare(t, p);
      case 'clap': return this.#clap(t, p);
      case 'closedHat': return this.#hat(t, p, false);
      case 'openHat': return this.#hat(t, p, true);
      case 'tom': return this.#tom(t, p);
    }
  }

  #kick(t, p) {
    const { ctx } = this;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.tune * p.punch, t);
    osc.frequency.exponentialRampToValueAtTime(p.tune, t + 0.06);
    envelope(gain.gain, t, p.level, p.decay);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + p.decay + 0.05);
  }

  #snare(t, p) {
    const { ctx } = this;

    // Tonaler Anteil (Fell)
    const osc = ctx.createOscillator();
    const toneGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(p.tune * 1.3, t);
    osc.frequency.exponentialRampToValueAtTime(p.tune, t + 0.03);
    const toneDecay = Math.min(0.12, p.decay);
    envelope(toneGain.gain, t, p.level * (1 - p.snappy * 0.6), toneDecay);
    osc.connect(toneGain).connect(this.master);
    osc.start(t);
    osc.stop(t + toneDecay + 0.05);

    // Rauschanteil (Snare-Teppich)
    const noise = this.#noise();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1500;
    const noiseGain = ctx.createGain();
    envelope(noiseGain.gain, t, p.level * p.snappy, p.decay);
    noise.connect(hp).connect(noiseGain).connect(this.master);
    startNoise(noise, t, p.decay);
  }

  #clap(t, p) {
    const { ctx } = this;
    const noise = this.#noise();
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = p.tone;
    bp.Q.value = 1.2;
    const gain = ctx.createGain();
    const g = gain.gain;

    // Drei kurze Impulse, dann die Fahne
    g.setValueAtTime(0, t);
    for (const offset of [0, 0.011, 0.022]) {
      g.setValueAtTime(p.level, t + offset);
      g.exponentialRampToValueAtTime(p.level * 0.15, t + offset + 0.009);
    }
    const tail = t + 0.033;
    g.setValueAtTime(p.level, tail);
    g.exponentialRampToValueAtTime(SILENT, tail + p.decay);

    noise.connect(bp).connect(gain).connect(this.master);
    startNoise(noise, t, 0.033 + p.decay);
  }

  #hat(t, p, open) {
    const { ctx } = this;

    // Jede Hi-Hat würgt eine noch klingende Open Hat ab (wie bei echten Drum-Machines)
    if (this.openHatGain) {
      this.openHatGain.gain.cancelScheduledValues(t);
      this.openHatGain.gain.setTargetAtTime(0, t, 0.005);
      this.openHatGain = null;
    }

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 10000;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = p.tone;
    const gain = ctx.createGain();
    envelope(gain.gain, t, p.level * 0.35, p.decay);
    bp.connect(hp).connect(gain).connect(this.master);

    for (const ratio of HAT_RATIOS) {
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = HAT_BASE_FREQ * ratio;
      osc.connect(bp);
      osc.start(t);
      osc.stop(t + p.decay + 0.05);
    }

    if (open) this.openHatGain = gain;
  }

  #tom(t, p) {
    const { ctx } = this;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.tune * 1.6, t);
    osc.frequency.exponentialRampToValueAtTime(p.tune, t + 0.08);
    envelope(gain.gain, t, p.level, p.decay);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + p.decay + 0.05);
  }

  #noise() {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    return src;
  }
}

function envelope(param, t, level, decay) {
  param.setValueAtTime(level, t);
  param.exponentialRampToValueAtTime(SILENT, t + decay);
}

function startNoise(src, t, duration) {
  // Zufälliger Startpunkt, damit nicht jeder Schlag exakt gleich klingt
  const maxOffset = Math.max(0, src.buffer.duration - duration - 0.1);
  src.start(t, Math.random() * maxOffset);
  src.stop(t + duration + 0.05);
}

function createNoiseBuffer(ctx, seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}
