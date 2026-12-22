class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'triangle', gain = 0.08, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playPop() {
    this.tone(520, 0.09, 'sine', 0.07);
    this.tone(760, 0.07, 'triangle', 0.04, 0.02);
  }

  playCardDraw() {
    this.tone(300, 0.08, 'triangle', 0.06);
    this.tone(480, 0.09, 'sine', 0.05, 0.03);
  }

  playCardFlip() {
    this.tone(620, 0.06, 'sine', 0.06);
    this.tone(920, 0.08, 'triangle', 0.04, 0.02);
  }

  playSwap() {
    this.tone(440, 0.09, 'triangle', 0.06);
    this.tone(660, 0.1, 'triangle', 0.06, 0.05);
  }

  playPower() {
    this.tone(523, 0.12, 'sine', 0.08, 0);
    this.tone(659, 0.12, 'sine', 0.08, 0.07);
    this.tone(784, 0.16, 'triangle', 0.08, 0.14);
    this.tone(1046, 0.24, 'sine', 0.07, 0.21);
  }

  playKabo() {
    this.tone(392, 0.18, 'sawtooth', 0.06, 0);
    this.tone(523, 0.18, 'sawtooth', 0.06, 0.08);
    this.tone(659, 0.26, 'sawtooth', 0.07, 0.16);
    this.tone(784, 0.42, 'triangle', 0.09, 0.24);
  }

  playWin() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.tone(n, 0.22, 'triangle', 0.08, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
