// Simple Web Audio API sound synthesizer for arcade feedback

class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, startDelay = 0, gainLevel = 0.1) {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startDelay);

      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime + startDelay);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startDelay + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(this.ctx.currentTime + startDelay);
      osc.stop(this.ctx.currentTime + startDelay + duration);
    } catch {
      // Audio might fail if autoplay is prevented or not permitted
    }
  }

  playMove() {
    this.playTone(320, 'sine', 0.05, 0, 0.04);
  }

  playRotate() {
    this.playTone(480, 'triangle', 0.08, 0, 0.06);
  }

  playDrop() {
    this.playTone(200, 'square', 0.06, 0, 0.05);
  }

  playLock() {
    this.playTone(160, 'triangle', 0.1, 0, 0.08);
  }

  playClear(linesCount: number) {
    const baseFreqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    for (let i = 0; i < linesCount; i++) {
      this.playTone(baseFreqs[i % baseFreqs.length], 'square', 0.15, i * 0.08, 0.08);
    }
  }

  playGameOver() {
    this.playTone(260, 'sawtooth', 0.2, 0, 0.09);
    this.playTone(220, 'sawtooth', 0.25, 0.15, 0.09);
    this.playTone(180, 'sawtooth', 0.4, 0.35, 0.09);
  }
}

export const sounds = new SoundManager();
