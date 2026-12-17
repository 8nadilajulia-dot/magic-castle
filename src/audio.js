// Retro 8-bit Chiptune Sound & Music Synthesizer for MAGIC CASTLE
(function () {
  const SETTINGS_KEY = 'magicCastle_settings';

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.soundEnabled = true;
      this.musicEnabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isMusicPlaying = false;
      this.loadSettings();
    }

    loadSettings() {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof parsed.soundEnabled === 'boolean') this.soundEnabled = parsed.soundEnabled;
          if (typeof parsed.musicEnabled === 'boolean') this.musicEnabled = parsed.musicEnabled;
        }
      } catch (e) {
        // Ignore storage errors
      }
    }

    saveSettings() {
      try {
        localStorage.setItem(
          SETTINGS_KEY,
          JSON.stringify({
            soundEnabled: this.soundEnabled,
            musicEnabled: this.musicEnabled
          })
        );
      } catch (e) {
        // Ignore storage errors
      }
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setSound(enabled) {
      this.soundEnabled = Boolean(enabled);
      this.saveSettings();
    }

    setMusic(enabled) {
      this.musicEnabled = Boolean(enabled);
      this.saveSettings();
      if (this.musicEnabled) {
        this.startMusic();
      } else {
        this.stopMusic();
      }
    }

    playTone(freq, duration, type = 'square', volume = 0.12, slideTo = null, delay = 0) {
      if (!this.soundEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playClick() {
      this.playTone(660, 0.06, 'square', 0.09, 880);
    }

    playJump() {
      this.playTone(260, 0.16, 'square', 0.11, 620);
    }

    playCoin() {
      this.playTone(987.77, 0.07, 'square', 0.1);
      this.playTone(1318.51, 0.18, 'square', 0.1, null, 0.07);
    }

    playCrystal() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.11, 'triangle', 0.14, null, idx * 0.055);
      });
    }

    playKey() {
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.12, 'square', 0.11, null, idx * 0.06);
      });
    }

    playHeart() {
      this.playTone(523.25, 0.1, 'triangle', 0.14);
      this.playTone(659.25, 0.1, 'triangle', 0.14, null, 0.09);
      this.playTone(783.99, 0.2, 'triangle', 0.15, null, 0.18);
    }

    playStar() {
      const notes = [659.25, 783.99, 987.77, 1318.51, 1567.98];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.1, 'square', 0.1, null, idx * 0.05);
      });
    }

    playStomp() {
      this.playTone(220, 0.09, 'sawtooth', 0.12, 95);
      this.playTone(440, 0.07, 'square', 0.08, 660, 0.04);
    }

    playHurt() {
      this.playTone(320, 0.14, 'sawtooth', 0.14, 110);
      this.playTone(180, 0.22, 'square', 0.12, 70, 0.1);
    }

    playUnlock() {
      this.playTone(440, 0.09, 'square', 0.1);
      this.playTone(554.37, 0.09, 'square', 0.1, null, 0.09);
      this.playTone(659.25, 0.22, 'square', 0.12, null, 0.18);
    }

    playLevelComplete() {
      const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const times = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
      melody.forEach((n, i) => {
        this.playTone(n, i === melody.length - 1 ? 0.36 : 0.11, 'square', 0.11, null, times[i]);
      });
    }

    playGameOver() {
      const notes = [392.0, 349.23, 329.63, 261.63];
      notes.forEach((n, i) => {
        this.playTone(n, i === notes.length - 1 ? 0.42 : 0.18, 'sawtooth', 0.11, null, i * 0.2);
      });
    }

    playWin() {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 880, 1046.5, 1318.51, 1567.98];
      fanfare.forEach((n, i) => {
        this.playTone(n, i === fanfare.length - 1 ? 0.45 : 0.13, 'square', 0.11, null, i * 0.11);
      });
    }

    // Upbeat 8-bit fantasy loop
    startMusic() {
      if (!this.musicEnabled || this.isMusicPlaying) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      this.isMusicPlaying = true;
      // Cheerful retro adventure melody (frequencies in Hz, 0 = rest)
      const lead = [
        523.25, 0, 659.25, 783.99, 659.25, 0, 523.25, 587.33,
        659.25, 0, 783.99, 880.0, 783.99, 659.25, 587.33, 0,
        523.25, 0, 659.25, 783.99, 1046.5, 0, 880.0, 783.99,
        659.25, 587.33, 523.25, 587.33, 659.25, 0, 523.25, 0
      ];
      const bass = [
        130.81, 0, 196.0, 0, 130.81, 0, 196.0, 0,
        164.81, 0, 246.94, 0, 196.0, 0, 146.83, 0,
        130.81, 0, 196.0, 0, 174.61, 0, 220.0, 0,
        196.0, 0, 146.83, 0, 130.81, 0, 196.0, 0
      ];

      const stepMs = 190;
      const tick = () => {
        if (!this.musicEnabled || !this.isMusicPlaying) return;
        const c = this.ensureContext();
        if (!c || c.state !== 'running') return;

        const idx = this.musicStep % lead.length;
        const lFreq = lead[idx];
        const bFreq = bass[idx];

        if (lFreq > 0) {
          this.playMusicNote(lFreq, 0.14, 'square', 0.045);
        }
        if (bFreq > 0) {
          this.playMusicNote(bFreq, 0.15, 'triangle', 0.055);
        }
        this.musicStep++;
      };

      this.musicTimer = setInterval(tick, stepMs);
    }

    playMusicNote(freq, duration, type, volume) {
      if (!this.musicEnabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    stopMusic() {
      this.isMusicPlaying = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  window.SoundFX = new SoundManager();
})();
