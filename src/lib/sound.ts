class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.048, 'triangle', 0.055, 0, 420);
  }

  playSwap() {
    this.playTone(392, 0.08, 'sine', 0.06, 0, 523.25);
    this.playTone(587.33, 0.09, 'triangle', 0.045, 0.045, 659.25);
  }

  playSuccess() {
    // Warm rising major triad chime
    this.playTone(523.25, 0.13, 'triangle', 0.075, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.075, 0.065);
    this.playTone(783.99, 0.24, 'sine', 0.085, 0.13);
  }

  playCombo(streak = 2) {
    const semitoneLift = Math.min(streak, 8);
    const root = 523.25 * Math.pow(2, semitoneLift / 12);
    this.playTone(root, 0.11, 'triangle', 0.07, 0);
    this.playTone(root * 1.25, 0.14, 'triangle', 0.08, 0.055);
    this.playTone(root * 1.5, 0.22, 'sine', 0.085, 0.11);
  }

  playError() {
    // Soft muted wooden thud — informative without harsh buzzing
    this.playTone(230, 0.12, 'triangle', 0.07, 0, 175);
    this.playTone(175, 0.16, 'sine', 0.065, 0.085, 145);
  }

  playBossHit() {
    // Tactile low impact + crisp brassy overtone
    this.playTone(150, 0.16, 'sawtooth', 0.075, 0, 72);
    this.playTone(440, 0.12, 'triangle', 0.065, 0.03, 660);
    this.playTone(880, 0.18, 'sine', 0.05, 0.07, 987.77);
  }

  playLevelUp() {
    // Celebratory Modern Atelier fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.36 : 0.14, 'triangle', 0.08, idx * 0.08);
    });
    this.playTone(1318.51, 0.38, 'sine', 0.055, 0.28);
  }
}

export const sound = new SoundEngine();
