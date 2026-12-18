'use client';

/**
 * OPEK // SPATIAL MONOLITH — Procedural Luxury Web Audio Soundscape Engine
 * Zero external audio assets: pure Web Audio API synthesis for:
 *  - Warm obsidian sub-bass + champagne fifth ambient drone modulated by scroll velocity
 *  - Crystalline FM bell harmonic chimes on hover
 *  - Low-pass hydraulic chamber transition sweeps
 *  - Metallic precision UI clicks & CAD mode toggles
 */

class SpatialSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private droneRunning = false;

  // Ambient Drone & Velocity-Mapped Warp Air Rush Nodes
  private droneMaster: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneOscSub: OscillatorNode | null = null;
  private droneOscFifth: OscillatorNode | null = null;
  private droneOscShimmer: OscillatorNode | null = null;
  private warpNoiseSrc: AudioBufferSourceNode | null = null;
  private warpFilter: BiquadFilterNode | null = null;
  private warpGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private lastHoverAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Soft pink-ish noise profile
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 1.2;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private startDrone(ctx: AudioContext): void {
    if (this.droneRunning) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 175;
    filter.Q.value = 1.6;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.085, ctx.currentTime + 1.1);

    // Warm A1 (55 Hz) sub-obsidian fundamental
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = 55;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.72;

    // Champagne Fifth E2 (82.41 Hz) warm sawtooth
    const fifth = ctx.createOscillator();
    fifth.type = 'sawtooth';
    fifth.frequency.value = 82.41;
    const fifthGain = ctx.createGain();
    fifthGain.gain.value = 0.22;

    // Harmonic A2 (110.35 Hz slightly detuned) luxury resonance
    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = 110.35;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.16;

    sub.connect(subGain);
    subGain.connect(filter);
    fifth.connect(fifthGain);
    fifthGain.connect(filter);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(filter);

    filter.connect(master);
    master.connect(ctx.destination);

    sub.start();
    fifth.start();
    shimmer.start();

    // Velocity-mapped bandpass air rush channel for hyperspace streak traversal
    const warpSrc = ctx.createBufferSource();
    warpSrc.buffer = this.getNoiseBuffer(ctx);
    warpSrc.loop = true;

    const warpFilter = ctx.createBiquadFilter();
    warpFilter.type = 'bandpass';
    warpFilter.frequency.value = 320;
    warpFilter.Q.value = 1.9;

    const warpGain = ctx.createGain();
    warpGain.gain.value = 0.0001;

    warpSrc.connect(warpFilter);
    warpFilter.connect(warpGain);
    warpGain.connect(ctx.destination);
    warpSrc.start();

    this.droneFilter = filter;
    this.droneMaster = master;
    this.droneOscSub = sub;
    this.droneOscFifth = fifth;
    this.droneOscShimmer = shimmer;
    this.warpNoiseSrc = warpSrc;
    this.warpFilter = warpFilter;
    this.warpGain = warpGain;
    this.droneRunning = true;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    const ctx = this.ensureContext();
    if (!ctx) return this.enabled;

    const now = ctx.currentTime;
    if (next) {
      if (!this.droneRunning) {
        this.startDrone(ctx);
      } else if (this.droneMaster) {
        this.droneMaster.gain.cancelScheduledValues(now);
        this.droneMaster.gain.setTargetAtTime(0.085, now, 0.25);
      }
      this.playHoverChime(1.0);
    } else if (this.droneMaster) {
      this.droneMaster.gain.cancelScheduledValues(now);
      this.droneMaster.gain.setTargetAtTime(0.0001, now, 0.18);
      if (this.warpGain) {
        this.warpGain.gain.cancelScheduledValues(now);
        this.warpGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }

    return this.enabled;
  }

  /** Modulate ambient low-pass filter & hyperspace bandpass air rush smoothly with scroll velocity */
  public updateScrollModulation(scrollVelocity: number, scrollProgress: number): void {
    if (!this.enabled || !this.ctx || !this.droneFilter || !this.droneOscFifth) return;
    const speed = Math.min(1.2, Math.abs(scrollVelocity) * 1.45);
    const baseFreq = 145 + scrollProgress * 110;
    const targetCutoff = baseFreq + speed * 440;
    const now = this.ctx.currentTime;
    this.droneFilter.frequency.setTargetAtTime(targetCutoff, now, 0.07);
    this.droneOscFifth.frequency.setTargetAtTime(82.41 + scrollProgress * 3.5, now, 0.2);

    // Subtle velocity-mapped bandpass air rush while streaking through warp corridor
    if (this.warpFilter && this.warpGain) {
      const airStrength = Math.max(0, speed - 0.08);
      const targetAirGain = Math.min(0.085, airStrength * airStrength * 0.075);
      const targetAirFreq = 260 + airStrength * 1450;
      this.warpFilter.frequency.setTargetAtTime(targetAirFreq, now, 0.06);
      this.warpGain.gain.setTargetAtTime(Math.max(0.0001, targetAirGain), now, 0.08);
    }
  }

  /** Crystalline FM bell harmonic tick on hover */
  public playHoverChime(pitchMult = 1): void {
    if (!this.enabled) return;
    const perfNow = performance.now();
    if (perfNow - this.lastHoverAt < 65) return;
    this.lastHoverAt = perfNow;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const env = ctx.createGain();

    const baseFreq = 880 * pitchMult;
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(baseFreq, now);

    // Metallic bell FM ratio (2.756 produces luxury glass/titanium overtone)
    mod.type = 'sine';
    mod.frequency.setValueAtTime(baseFreq * 2.756, now);
    modGain.gain.setValueAtTime(baseFreq * 0.65, now);
    modGain.gain.exponentialRampToValueAtTime(1, now + 0.22);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.055, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);
    env.connect(ctx.destination);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 0.36);
    mod.stop(now + 0.36);
  }

  /** Low-pass hydraulic atmospheric sweep on chamber transition */
  public playChamberSweep(chamberIndex: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Filtered pink noise hydraulic whoosh
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(640 + chamberIndex * 90, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.62);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.68);

    // 2. Crisp resonant harmonic arrival chime (luxury glassy fifth + octave shimmer)
    const roots = [440, 493.88, 523.25, 587.33, 659.25];
    const root = roots[chamberIndex % roots.length];
    [1, 1.5, 2.0].forEach((ratio, idx) => {
      const tone = ctx.createOscillator();
      const tGain = ctx.createGain();
      const t = now + 0.05 + idx * 0.035;
      tone.type = idx === 0 ? 'triangle' : 'sine';
      tone.frequency.setValueAtTime(root * ratio, t);
      tGain.gain.setValueAtTime(0.0001, t);
      tGain.gain.linearRampToValueAtTime(0.042 / (idx + 1), t + 0.012);
      tGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58 - idx * 0.08);

      tone.connect(tGain);
      tGain.connect(ctx.destination);
      tone.start(t);
      tone.stop(t + 0.62);
    });
  }

  /** Precision obsidian-glass click for portal open / jump */
  public playClick(high = false): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(high ? 1320 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(high ? 520 : 180, now + 0.045);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Deep damped harmonic shockwave resonance when clicking the Optical Crystal Core */
  public playCoreShockwave(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sub-bass gravitational thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.45);
    subGain.gain.setValueAtTime(0.16, now);
    subGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.58);

    // Shimmering crystal harmonic overtones
    [523.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.028;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.038 / (idx + 1), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.88);
    });
  }

  /** Distinct Cartier-inspired harmonic resonance chord tailored to each of the 4 Project Alcoves */
  public playAlcoveChord(alcoveIdx: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const voicings: number[][] = [
      [293.66, 440.0, 554.37], // Alcove 01: Dmaj (Crater Teal)
      [261.63, 392.0, 493.88], // Alcove 02: Cmaj7 (Safety Orange)
      [329.63, 493.88, 659.25], // Alcove 03: E5/Oct (Champagne Gold)
      [246.94, 369.99, 440.0], // Alcove 04: Bm7 (Atmospheric Slate)
    ];
    const notes = voicings[alcoveIdx % voicings.length];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const t = now + idx * 0.032;

      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + 0.55);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.58);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.62);
    });
  }

  /** CAD wireframe mode confirmation dual-tone */
  public playWireframeToggle(wireframeOn: boolean): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = wireframeOn ? [523.25, 783.99] : [783.99, 523.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.05;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public dispose(): void {
    try {
      this.droneOscSub?.stop();
      this.droneOscFifth?.stop();
      this.droneOscShimmer?.stop();
      this.warpNoiseSrc?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.droneRunning = false;
    this.ctx = null;
  }
}

export const soundEngine = new SpatialSoundEngine();
