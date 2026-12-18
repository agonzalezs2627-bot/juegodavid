class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCrit() {
    this.tone(520, 0.09, 'sawtooth', 0.07, 0);
    this.tone(880, 0.14, 'triangle', 0.09, 0.05);
  }

  public playVictory() {
    this.tone(523.25, 0.14, 'triangle', 0.08, 0);
    this.tone(659.25, 0.14, 'triangle', 0.08, 0.1);
    this.tone(783.99, 0.18, 'triangle', 0.09, 0.2);
    this.tone(1046.5, 0.35, 'sine', 0.1, 0.32);
  }

  public playDefeat() {
    this.tone(330, 0.18, 'sawtooth', 0.06, 0);
    this.tone(246.94, 0.24, 'sawtooth', 0.06, 0.15);
    this.tone(185, 0.38, 'triangle', 0.07, 0.32);
  }

  public playAfkWarning() {
    this.tone(440, 0.12, 'square', 0.06, 0);
    this.tone(349.23, 0.18, 'square', 0.06, 0.13);
  }

  public playPurchase() {
    this.tone(659.25, 0.1, 'sine', 0.08, 0);
    this.tone(987.77, 0.2, 'sine', 0.09, 0.08);
  }

  public playMatchFound() {
    this.tone(440, 0.1, 'triangle', 0.07, 0);
    this.tone(660, 0.18, 'triangle', 0.09, 0.08);
  }
}

export const soundEngine = new SoundEngine();
