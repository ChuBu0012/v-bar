import type { IngredientId, LayerTextureKind } from '../data/schema';
import { INGREDIENT_BY_ID } from '../data/ingredients';

export class CafeAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;

  private pourGain: GainNode | null = null;
  private pourFilter: BiquadFilterNode | null = null;
  private pourSource: AudioBufferSourceNode | null = null;

  constructor(initialMuted = false) {
    this.isMuted = initialMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopPourSound();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  private ensureContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds = 1.5): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft pink-ish filtered noise for gentle liquid sound
      lastOut = (lastOut + 0.06 * white) / 1.06;
      data[i] = lastOut * 2.8;
    }
    return buffer;
  }

  public startPourSound(ingredientId: IngredientId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopPourSound();

    const spec = INGREDIENT_BY_ID[ingredientId];
    const source = ctx.createBufferSource();
    source.buffer = this.createNoiseBuffer(ctx, 2.0);
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      spec.texture === 'foam' ? 520 : spec.texture === 'sparkling' ? 1400 : 680,
      ctx.currentTime
    );
    filter.Q.setValueAtTime(1.8, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.08);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    this.pourSource = source;
    this.pourFilter = filter;
    this.pourGain = gain;
  }

  public updatePourPitch(fillRatio: number): void {
    if (!this.ctx || !this.pourFilter || this.isMuted) return;
    const clamped = Math.max(0, Math.min(1, fillRatio));
    const freq = 580 + clamped * 680;
    this.pourFilter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
  }

  public stopPourSound(): void {
    if (!this.ctx || !this.pourGain || !this.pourSource) return;
    const now = this.ctx.currentTime;
    try {
      this.pourGain.gain.cancelScheduledValues(now);
      this.pourGain.gain.setValueAtTime(Math.max(0.001, this.pourGain.gain.value), now);
      this.pourGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      const src = this.pourSource;
      setTimeout(() => {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore already stopped
        }
      }, 110);
    } catch {
      // ignore audio teardown errors
    }
    this.pourSource = null;
    this.pourFilter = null;
    this.pourGain = null;
  }

  public playTapSound(texture: LayerTextureKind): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (texture === 'ice') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1950, now);
      osc.frequency.exponentialRampToValueAtTime(1280, now + 0.07);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    } else if (texture === 'syrup') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(310, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.09);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playStepComplete(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playServeChime(stars: 1 | 2 | 3): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = stars === 3 ? [587.33, 739.99, 880, 1174.66] : stars === 2 ? [523.25, 659.25, 783.99] : [440, 554.37];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  public dispose(): void {
    this.stopPourSound();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
