// 16-Step-Sequencer mit Lookahead-Scheduling: Ein Timer plant die Noten
// knapp im Voraus auf der präzisen Uhr des AudioContext ein.

const STEPS = 16;
const LOOKAHEAD = 0.1; // Sekunden, die im Voraus geplant werden
const TICK_MS = 25;

class Sequencer {
  /**
   * @param {DrumEngine} engine
   * @param {object} options
   * @param {() => object} options.getState  liefert { bpm, swing, pattern, muted, params }
   * @param {(step: number) => void} options.onStep  wird synchron zum Hören aufgerufen (-1 = Stopp)
   * @param {string[]} options.voiceIds
   */
  constructor(engine, { getState, onStep, voiceIds }) {
    this.engine = engine;
    this.getState = getState;
    this.onStep = onStep;
    this.voiceIds = voiceIds;
    this.playing = false;
    this.timer = null;
    this.queue = [];
  }

  async start() {
    if (this.playing) return;
    await this.engine.start();
    this.playing = true;
    this.step = 0;
    this.nextTime = this.engine.now + 0.05;
    this.queue = [];
    this.timer = setInterval(() => this.#schedule(), TICK_MS);
    this.#schedule();
    requestAnimationFrame(() => this.#draw());
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    this.queue = [];
    this.onStep(-1);
  }

  toggle() {
    return this.playing ? this.stop() : this.start();
  }

  #schedule() {
    const state = this.getState();
    const stepDur = 60 / state.bpm / 4;
    while (this.nextTime < this.engine.now + LOOKAHEAD) {
      // Swing verzögert jeden zweiten 16tel-Schritt
      const time = this.nextTime + (this.step % 2 ? state.swing * stepDur : 0);
      for (const id of this.voiceIds) {
        if (state.pattern[id][this.step] && !state.muted[id]) {
          this.engine.trigger(id, state.params[id], time);
        }
      }
      this.queue.push({ step: this.step, time });
      this.nextTime += stepDur;
      this.step = (this.step + 1) % STEPS;
    }
  }

  #draw() {
    if (!this.playing) return;
    const now = this.engine.now;
    let current = null;
    while (this.queue.length && this.queue[0].time <= now) current = this.queue.shift().step;
    if (current !== null) this.onStep(current);
    requestAnimationFrame(() => this.#draw());
  }
}
