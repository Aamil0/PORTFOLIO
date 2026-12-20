export type SoundName =
  | 'click'
  | 'hover'
  | 'navOpen'
  | 'navClose'
  | 'projectHover'
  | 'projectSelect'
  | 'projectOpen'
  | 'projectClose'
  | 'theme'
  | 'toggleOn'
  | 'toggleOff'
  | 'success'
  | 'error'
  | 'intro'
  | 'unlock'
  | 'section';

type ToneOptions = {
  freq: number;
  endFreq?: number;
  type?: OscillatorType;
  delay?: number;
  duration?: number;
  gain?: number;
  attack?: number;
  filter?: number;
  q?: number;
};

type NoiseOptions = {
  delay?: number;
  duration?: number;
  gain?: number;
  filter?: number;
  filterType?: BiquadFilterType;
};

type AmbientHandle = {
  stop: () => void;
};

type AudioWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

/**
 * A small, dependency-free Web Audio synthesizer.
 * Every sound is generated in the browser. No audio files or copyrighted
 * samples are used.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambient: AmbientHandle | null = null;

  private ensure(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;

    try {
      const Ctor = window.AudioContext || (window as AudioWindow).webkitAudioContext;
      if (!Ctor) return null;

      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = 0.4;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -20;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.25;

      master.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.master = master;
      return ctx;
    } catch {
      return null;
    }
  }

  /** Call from a user gesture before scheduling audio. */
  unlock(): void {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      try {
        void ctx.resume().catch(() => undefined);
      } catch {
        // Ignore blocked audio.
      }
    }
  }

  private tone(options: ToneOptions): void {
    const ctx = this.ensure();
    const master = this.master;
    if (!ctx || !master) return;

    try {
      const {
        freq,
        endFreq,
        type = 'sine',
        delay = 0,
        duration = 0.2,
        gain = 0.05,
        attack = 0.008,
        filter,
        q = 0.8,
      } = options;

      const start = ctx.currentTime + delay;
      const end = start + duration;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), start);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), end);
      }

      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + Math.min(attack, duration * 0.4));
      amp.gain.exponentialRampToValueAtTime(0.0001, end);

      if (filter) {
        const biquad = ctx.createBiquadFilter();
        biquad.type = 'lowpass';
        biquad.frequency.setValueAtTime(filter, start);
        biquad.Q.setValueAtTime(q, start);
        osc.connect(biquad);
        biquad.connect(amp);
      } else {
        osc.connect(amp);
      }

      amp.connect(master);
      osc.start(start);
      osc.stop(end + 0.06);
    } catch {
      // Audio is an enhancement. Fail silently if the browser blocks it.
    }
  }

  private noise(options: NoiseOptions): void {
    const ctx = this.ensure();
    const master = this.master;
    if (!ctx || !master) return;

    try {
      const { delay = 0, duration = 0.08, gain = 0.02, filter = 1800, filterType = 'highpass' } = options;
      const start = ctx.currentTime + delay;
      const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frames; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / frames, 1.6);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const biquad = ctx.createBiquadFilter();
      biquad.type = filterType;
      biquad.frequency.value = filter;
      const amp = ctx.createGain();
      amp.gain.setValueAtTime(gain, start);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      source.connect(biquad);
      biquad.connect(amp);
      amp.connect(master);
      source.start(start);
    } catch {
      // Ignore audio failures.
    }
  }

  play(name: SoundName): void {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state !== 'running') {
      this.unlock();
      return;
    }

    switch (name) {
      case 'click':
        this.tone({ freq: 720, endFreq: 980, type: 'sine', duration: 0.085, gain: 0.05 });
        this.noise({ duration: 0.028, gain: 0.012, filter: 3200 });
        break;
      case 'hover':
        this.tone({ freq: 1120, endFreq: 1320, type: 'sine', duration: 0.06, gain: 0.016 });
        break;
      case 'navOpen':
        this.tone({ freq: 293.66, type: 'sine', duration: 0.34, gain: 0.03 });
        this.tone({ freq: 440, type: 'sine', delay: 0.055, duration: 0.4, gain: 0.026 });
        this.tone({ freq: 880, type: 'sine', delay: 0.09, duration: 0.25, gain: 0.011 });
        this.noise({ duration: 0.22, gain: 0.012, filter: 1400 });
        break;
      case 'navClose':
        this.tone({ freq: 440, endFreq: 392, type: 'sine', duration: 0.24, gain: 0.026 });
        this.tone({ freq: 293.66, type: 'sine', delay: 0.055, duration: 0.3, gain: 0.024 });
        this.noise({ duration: 0.16, gain: 0.009, filter: 1000 });
        break;
      case 'projectHover':
        this.tone({ freq: 620, endFreq: 760, type: 'triangle', duration: 0.065, gain: 0.018, filter: 1800 });
        break;
      case 'projectSelect':
        this.tone({ freq: 150, endFreq: 92, type: 'sine', duration: 0.24, gain: 0.065 });
        this.tone({ freq: 880, type: 'sine', delay: 0.035, duration: 0.13, gain: 0.018 });
        this.noise({ duration: 0.06, gain: 0.018, filter: 900, filterType: 'lowpass' });
        break;
      case 'projectOpen':
        this.tone({ freq: 150, endFreq: 520, type: 'sawtooth', duration: 0.42, gain: 0.03, filter: 900, q: 2 });
        this.tone({ freq: 587.33, type: 'sine', delay: 0.1, duration: 0.42, gain: 0.028 });
        this.tone({ freq: 880, type: 'sine', delay: 0.2, duration: 0.46, gain: 0.02 });
        this.noise({ duration: 0.32, gain: 0.012, filter: 2200 });
        break;
      case 'projectClose':
        this.tone({ freq: 520, endFreq: 140, type: 'sawtooth', duration: 0.36, gain: 0.028, filter: 800, q: 1.8 });
        this.tone({ freq: 329.63, type: 'sine', delay: 0.08, duration: 0.3, gain: 0.024 });
        this.noise({ duration: 0.2, gain: 0.008, filter: 1100 });
        break;
      case 'theme':
        this.tone({ freq: 739.99, type: 'sine', duration: 0.24, gain: 0.028 });
        this.tone({ freq: 1108.73, type: 'sine', delay: 0.06, duration: 0.32, gain: 0.022 });
        this.noise({ duration: 0.18, gain: 0.008, filter: 3600 });
        break;
      case 'toggleOn':
        this.tone({ freq: 523.25, endFreq: 783.99, type: 'triangle', delay: 0, duration: 0.15, gain: 0.032, filter: 2200 });
        this.tone({ freq: 1046.5, type: 'sine', delay: 0.085, duration: 0.22, gain: 0.02 });
        break;
      case 'toggleOff':
        this.tone({ freq: 659.25, endFreq: 329.63, type: 'triangle', duration: 0.17, gain: 0.028, filter: 1800 });
        break;
      case 'success':
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          this.tone({
            freq,
            type: 'sine',
            delay: index * 0.09,
            duration: 0.55,
            gain: index === 3 ? 0.026 : 0.032,
          });
        });
        this.tone({ freq: 261.63, type: 'sine', duration: 0.65, gain: 0.026 });
        break;
      case 'error':
        this.tone({ freq: 246.94, type: 'triangle', duration: 0.28, gain: 0.038, filter: 900 });
        this.tone({ freq: 185, type: 'triangle', delay: 0.11, duration: 0.36, gain: 0.034, filter: 800 });
        break;
      case 'unlock':
        this.tone({ freq: 140, endFreq: 320, type: 'triangle', duration: 0.42, gain: 0.045, filter: 1400 });
        this.tone({ freq: 90, endFreq: 55, type: 'sine', delay: 0.05, duration: 0.22, gain: 0.05 });
        this.noise({ duration: 0.06, gain: 0.02, filter: 2600 });
        this.tone({ freq: 659.25, type: 'sine', delay: 0.18, duration: 0.32, gain: 0.028 });
        this.tone({ freq: 880, type: 'sine', delay: 0.32, duration: 0.4, gain: 0.024 });
        break;
      case 'intro':
        this.tone({ freq: 110, type: 'sine', delay: 0, duration: 1.2, gain: 0.045 });
        this.tone({ freq: 329.63, type: 'sine', delay: 0.25, duration: 1.2, gain: 0.03 });
        this.tone({ freq: 659.25, type: 'sine', delay: 0.5, duration: 1.1, gain: 0.026 });
        this.noise({ delay: 0.1, duration: 0.9, gain: 0.009, filter: 1800 });
        break;
      case 'section':
        this.tone({ freq: 196, type: 'sine', duration: 0.55, gain: 0.016 });
        this.tone({ freq: 293.66, type: 'sine', delay: 0.055, duration: 0.55, gain: 0.012 });
        break;
      default:
        break;
    }
  }

  setAmbient(on: boolean): void {
    if (on) {
      if (this.ambient) return;
      const ctx = this.ensure();
      const master = this.master;
      if (!ctx || !master) return;

      try {
        const now = ctx.currentTime;
        const bus = ctx.createGain();
        bus.gain.setValueAtTime(0.0001, now);
        bus.gain.exponentialRampToValueAtTime(0.055, now + 2.4);
        bus.connect(master);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        filter.Q.value = 0.7;
        filter.connect(bus);

        const voices = [
          { freq: 55, gain: 0.55, type: 'triangle' as OscillatorType },
          { freq: 82.41, gain: 0.26, type: 'sine' as OscillatorType },
          { freq: 110, gain: 0.16, type: 'sine' as OscillatorType },
          { freq: 164.81, gain: 0.07, type: 'sine' as OscillatorType },
        ];

        const oscillators: OscillatorNode[] = voices.map((voice, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = voice.type;
          osc.frequency.value = voice.freq;
          osc.detune.value = index % 2 === 0 ? -4 : 4;
          gain.gain.value = voice.gain;
          osc.connect(gain);
          gain.connect(filter);
          osc.start();
          return osc;
        });

        const lfo = ctx.createOscillator();
        const lfoDepth = ctx.createGain();
        lfo.frequency.value = 0.055;
        lfoDepth.gain.value = 150;
        lfo.connect(lfoDepth);
        lfoDepth.connect(filter.frequency);
        lfo.start();
        oscillators.push(lfo);

        const air = ctx.createOscillator();
        const airGain = ctx.createGain();
        air.type = 'sine';
        air.frequency.value = 329.63;
        air.detune.value = 7;
        airGain.gain.value = 0.025;
        air.connect(airGain);
        airGain.connect(filter);
        air.start();
        oscillators.push(air);

        this.ambient = {
          stop: () => {
            try {
              const t = ctx.currentTime;
              bus.gain.cancelScheduledValues(t);
              bus.gain.setTargetAtTime(0.0001, t, 0.35);
              oscillators.forEach((osc) => {
                try {
                  osc.stop(t + 2);
                } catch {
                  // Already stopped.
                }
              });
              window.setTimeout(
                () => {
                  try {
                    bus.disconnect();
                    filter.disconnect();
                  } catch {
                    // Already disconnected.
                  }
                },
                2300,
              );
            } catch {
              // Ignore ambient stop failures.
            }
          },
        };
      } catch {
        this.ambient = null;
      }
    } else if (this.ambient) {
      this.ambient.stop();
      this.ambient = null;
    }
  }

  dispose(): void {
    if (this.ambient) {
      this.ambient.stop();
      this.ambient = null;
    }
    const ctx = this.ctx;
    this.ctx = null;
    this.master = null;
    if (ctx) {
      void ctx.close().catch(() => undefined);
    }
  }
}
