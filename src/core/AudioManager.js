export class AudioManager {
  constructor(baseFn, config) {
    this.base = baseFn;
    this.config = config;
    this.ambient = null;
    this.playing = false;
    this.muted = false;
    this.volume = 0.35;
    this.pausedByViewer = false;
    this.audioCtx = null;
    this.lastError = null;
    this.onStateChange = null;
  }

  _ensureAmbient() {
    if (this.ambient) return this.ambient;
    const src = this.base(this.config.ambient);
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = this.volume;
    audio.muted = this.muted;
    audio.addEventListener('error', () => {
      this.lastError = `No se pudo cargar el audio: ${src}`;
      this.playing = false;
      this.onStateChange?.(this.getState());
    });
    audio.addEventListener('play', () => {
      this.playing = true;
      this.onStateChange?.(this.getState());
    });
    audio.addEventListener('pause', () => {
      this.playing = false;
      this.onStateChange?.(this.getState());
    });
    this.ambient = audio;
    return audio;
  }

  async startAmbient() {
    const audio = this._ensureAmbient();
    audio.volume = this.volume;
    audio.muted = this.muted;
    try {
      await audio.play();
      this.playing = true;
      this.lastError = null;
    } catch (err) {
      this.playing = false;
      this.lastError = err?.message || 'Reproducción bloqueada por el navegador';
    }
    this.onStateChange?.(this.getState());
    return this.playing;
  }

  async togglePlay() {
    const audio = this._ensureAmbient();
    if (!this.playing) {
      this.muted = false;
      audio.muted = false;
      return this.startAmbient();
    }
    audio.pause();
    this.playing = false;
    this.onStateChange?.(this.getState());
    return false;
  }

  toggleMute() {
    if (!this.ambient) {
      this.muted = false;
      return this.startAmbient();
    }
    this.muted = !this.muted;
    this.ambient.muted = this.muted;
    if (!this.muted && !this.playing) {
      this.startAmbient();
    }
    this.onStateChange?.(this.getState());
    return !this.muted;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    if (this.ambient) {
      this.ambient.volume = this.volume;
    }
    this.onStateChange?.(this.getState());
  }

  pauseForViewer() {
    if (this.ambient && this.playing) {
      this.pausedByViewer = true;
      this.ambient.pause();
    }
  }

  resumeFromViewer() {
    if (this.pausedByViewer) {
      this.pausedByViewer = false;
      if (!this.muted) {
        this.startAmbient();
      }
    }
  }

  /**
   * Efecto sutil sintetizado con Web Audio API para apertura/cierre de puertas.
   */
  playDoorSound(opening = true, locked = false) {
    if (this.muted || this.volume <= 0.01) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) this.audioCtx = new Ctx();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = locked ? 'triangle' : 'sine';
      if (locked) {
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
      } else {
        osc.frequency.setValueAtTime(opening ? 190 : 250, now);
        osc.frequency.exponentialRampToValueAtTime(opening ? 280 : 145, now + 0.14);
      }
      gain.gain.setValueAtTime(0.06 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Silencioso si Web Audio no está disponible
    }
  }

  getState() {
    return {
      playing: this.playing,
      muted: this.muted,
      volume: this.volume,
      lastError: this.lastError
    };
  }
}
