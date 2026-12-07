export class FarmAudioEngine {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientIntervalId: number | null = null;
  private chordStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }

    if (!this.audioCtx) {
      const AudioContextCtor = window.AudioContext;
      if (!AudioContextCtor) {
        return null;
      }
      this.audioCtx = new AudioContextCtor();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.34;
      this.masterGain.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }

    return this.audioCtx;
  }

  public playHarvestChime(): void {
    try {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) {
        return;
      }

      const now = ctx.currentTime;
      const arpeggioNotes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];

      arpeggioNotes.forEach((frequency, noteIndex) => {
        const startAt = now + noteIndex * 0.065;
        const primaryOsc = ctx.createOscillator();
        const overtoneOsc = ctx.createOscillator();
        const envelope = ctx.createGain();
        const overtoneGain = ctx.createGain();

        primaryOsc.type = 'sine';
        primaryOsc.frequency.setValueAtTime(frequency, startAt);

        overtoneOsc.type = 'triangle';
        overtoneOsc.frequency.setValueAtTime(frequency * 2, startAt);
        overtoneGain.gain.value = 0.14;

        envelope.gain.setValueAtTime(0.0001, startAt);
        envelope.gain.linearRampToValueAtTime(0.16, startAt + 0.015);
        envelope.gain.exponentialRampToValueAtTime(0.0005, startAt + 0.95);

        primaryOsc.connect(envelope);
        overtoneOsc.connect(overtoneGain);
        overtoneGain.connect(envelope);
        envelope.connect(this.masterGain!);

        primaryOsc.start(startAt);
        overtoneOsc.start(startAt);
        primaryOsc.stop(startAt + 1.0);
        overtoneOsc.stop(startAt + 1.0);
      });
    } catch {
      return;
    }
  }

  public startAmbient(): void {
    try {
      const ctx = this.ensureContext();
      if (!ctx) {
        return;
      }
      this.stopAmbient();

      const chords = [
        {
          pad: [196.0, 246.94, 293.66, 369.99],
          plucks: [392.0, 493.88, 587.33, 783.99],
        },
        {
          pad: [164.81, 246.94, 293.66, 392.0],
          plucks: [440.0, 587.33, 659.25, 493.88],
        },
        {
          pad: [130.81, 196.0, 246.94, 329.63],
          plucks: [392.0, 493.88, 659.25, 587.33],
        },
        {
          pad: [146.83, 220.0, 293.66, 369.99],
          plucks: [440.0, 587.33, 739.99, 587.33],
        },
      ];

      const playBar = () => {
        if (!this.audioCtx || !this.masterGain) {
          return;
        }
        const now = this.audioCtx.currentTime;
        const chord = chords[this.chordStep % chords.length];
        if (!chord) {
          return;
        }
        this.chordStep += 1;

        chord.pad.forEach((frequency) => {
          if (!this.audioCtx || !this.masterGain) {
            return;
          }
          const osc = this.audioCtx.createOscillator();
          const lowpass = this.audioCtx.createBiquadFilter();
          const gain = this.audioCtx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(frequency, now);
          lowpass.type = 'lowpass';
          lowpass.frequency.value = 540;

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.045, now + 0.75);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.2);

          osc.connect(lowpass);
          lowpass.connect(gain);
          gain.connect(this.masterGain);

          osc.start(now);
          osc.stop(now + 3.3);
        });

        chord.plucks.forEach((frequency, pluckIndex) => {
          if (!this.audioCtx || !this.masterGain) {
            return;
          }
          const startAt = now + pluckIndex * 0.72;
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(frequency, startAt);

          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.linearRampToValueAtTime(0.075, startAt + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0006, startAt + 1.35);

          osc.connect(gain);
          gain.connect(this.masterGain);

          osc.start(startAt);
          osc.stop(startAt + 1.4);
        });
      };

      playBar();
      this.ambientIntervalId = window.setInterval(playBar, 3000);
    } catch {
      return;
    }
  }

  public stopAmbient(): void {
    if (this.ambientIntervalId !== null) {
      window.clearInterval(this.ambientIntervalId);
      this.ambientIntervalId = null;
    }
  }
}
