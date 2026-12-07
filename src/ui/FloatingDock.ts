import type { BrewingState, EquipmentConfig, EquipmentId } from '../data/schema';
import { t } from '../data/i18n';

export interface FloatingDockCallbacks {
  onTogglePlay: () => void;
  onScrub: (progress: number) => void;
  onSelectStep: (stepIndex: number) => void;
}

const PLAY_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>`;
const PAUSE_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;

export class FloatingDock {
  public readonly el: HTMLElement;
  private readonly playBtn: HTMLButtonElement;
  private readonly stepLabelEl: HTMLSpanElement;
  private readonly stepCounterEl: HTMLSpanElement;
  private readonly scrubberInput: HTMLInputElement;
  private readonly scrubberDotsEl: HTMLDivElement;

  private readonly callbacks: FloatingDockCallbacks;
  private readonly listeners: Array<() => void> = [];
  private stepListeners: Array<() => void> = [];
  private renderedEquipment: EquipmentId | null = null;
  private checkpoints: Array<{ dot: HTMLButtonElement; tip: HTMLSpanElement }> = [];

  constructor(callbacks: FloatingDockCallbacks) {
    this.callbacks = callbacks;

    const wrap = document.createElement('div');
    wrap.className = 'vbar-dock-wrap';

    const dock = document.createElement('div');
    dock.className = 'vbar-dock';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'Playback controls');

    const topRow = document.createElement('div');
    topRow.className = 'vbar-dock-row';

    const playback = document.createElement('div');
    playback.className = 'vbar-dock-playback';

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'vbar-play-btn';
    playBtn.innerHTML = PLAY_ICON;
    const onPlayClick = () => callbacks.onTogglePlay();
    playBtn.addEventListener('click', onPlayClick);
    this.listeners.push(() => playBtn.removeEventListener('click', onPlayClick));
    this.playBtn = playBtn;

    const scrubberWrap = document.createElement('div');
    scrubberWrap.className = 'vbar-scrubber-wrap';

    const scrubberMeta = document.createElement('div');
    scrubberMeta.className = 'vbar-scrubber-meta';

    const stepLabel = document.createElement('span');
    stepLabel.className = 'vbar-scrubber-step-label';
    this.stepLabelEl = stepLabel;

    const stepCounter = document.createElement('span');
    stepCounter.className = 'vbar-scrubber-counter tnum';
    this.stepCounterEl = stepCounter;

    scrubberMeta.append(stepLabel, stepCounter);

    const scrubberTrack = document.createElement('div');
    scrubberTrack.className = 'vbar-scrubber-track';

    const scrubberInput = document.createElement('input');
    scrubberInput.type = 'range';
    scrubberInput.className = 'vbar-scrubber';
    scrubberInput.min = '0';
    scrubberInput.max = '1000';
    scrubberInput.step = '1';
    scrubberInput.value = '0';
    const onScrubInput = () => {
      const value = Number(scrubberInput.value) / 1000;
      callbacks.onScrub(value);
    };
    scrubberInput.addEventListener('input', onScrubInput);
    this.listeners.push(() => scrubberInput.removeEventListener('input', onScrubInput));
    this.scrubberInput = scrubberInput;

    const scrubberDots = document.createElement('div');
    scrubberDots.className = 'vbar-scrubber-dots';
    this.scrubberDotsEl = scrubberDots;

    scrubberTrack.append(scrubberInput, scrubberDots);
    scrubberWrap.append(scrubberMeta, scrubberTrack);
    playback.append(playBtn, scrubberWrap);

    topRow.append(playback);
    dock.append(topRow);
    wrap.appendChild(dock);
    this.el = wrap;
  }

  private rebuildSteps(config: EquipmentConfig): void {
    this.stepListeners.forEach((off) => off());
    this.stepListeners = [];
    this.scrubberDotsEl.innerHTML = '';
    this.checkpoints = [];
    this.renderedEquipment = config.id;

    config.steps.forEach((step, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'vbar-scrubber-dot';
      const leftPct = Math.round(step.progressRange[0] * 100);
      dot.style.left = `${leftPct}%`;

      const tip = document.createElement('span');
      tip.className = 'vbar-checkpoint-tip';
      tip.setAttribute('role', 'tooltip');
      dot.appendChild(tip);

      const onDotClick = () => this.callbacks.onSelectStep(idx);
      dot.addEventListener('click', onDotClick);
      this.stepListeners.push(() => dot.removeEventListener('click', onDotClick));

      this.scrubberDotsEl.appendChild(dot);
      this.checkpoints.push({ dot, tip });
    });
  }

  public update(state: BrewingState, config: EquipmentConfig): void {
    if (this.renderedEquipment !== config.id) {
      this.rebuildSteps(config);
    }

    const { locale, isPlaying, progress, activeStepIndex } = state;

    const playLabel = t(isPlaying ? 'controls.pause' : 'controls.play', locale);
    this.playBtn.innerHTML = isPlaying ? PAUSE_ICON : PLAY_ICON;
    this.playBtn.setAttribute('aria-label', playLabel);
    this.playBtn.title = playLabel;

    const activeStep = config.steps[activeStepIndex] ?? config.steps[0];
    if (activeStep) {
      this.stepLabelEl.textContent = t(activeStep.titleKey, locale);
    }
    this.stepCounterEl.textContent = `${activeStepIndex + 1} / ${config.steps.length}`;
    this.scrubberInput.setAttribute('aria-label', t('controls.scrubber', locale));

    const targetSliderVal = String(Math.round(progress * 1000));
    if (this.scrubberInput.value !== targetSliderVal) {
      this.scrubberInput.value = targetSliderVal;
    }

    config.steps.forEach((step, idx) => {
      const title = t(step.titleKey, locale);
      const cp = this.checkpoints[idx];
      if (!cp) return;
      const fullLabel = `${t('controls.step', locale)} ${idx + 1} · ${title}`;
      cp.dot.setAttribute('aria-label', fullLabel);
      cp.tip.textContent = fullLabel;
      cp.dot.classList.toggle('is-reached', progress >= step.progressRange[0] - 0.005);
      cp.dot.classList.toggle('is-active', idx === activeStepIndex);
    });
  }

  public dispose(): void {
    this.listeners.forEach((off) => off());
    this.listeners.length = 0;
    this.stepListeners.forEach((off) => off());
    this.stepListeners.length = 0;
    this.el.remove();
  }
}
