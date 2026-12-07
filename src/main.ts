/// <reference types="vite/client" />
import './styles/tokens.css';
import './styles/layout.css';

import gsap from 'gsap';
import type {
  BrewingState,
  EquipmentId,
  ExtractionMetrics,
  Locale,
} from './data/schema';
import { getEquipmentConfig, getStepIndexForProgress } from './data/equipment';
import { t } from './data/i18n';
import { CrossSectionSVG } from './stage2d/CrossSectionSVG';
import { HeaderBar } from './ui/HeaderBar';
import { FloatingDock } from './ui/FloatingDock';

const VALID_EQUIPMENT: ReadonlySet<EquipmentId> = new Set([
  'moka-pot',
  'french-press',
  'v60-drip',
]);

const BASE_PLAY_DURATION_SEC = 18;

const DEFAULT_METRICS: ExtractionMetrics = {
  extractionYieldPct: 20,
  strengthLevel: 'medium',
  strengthLabel: 'Medium',
  strengthLabelKey: 'strength.medium',
  flavorBalance: 'balanced',
  liquidColorHex: '#8C4A22',
  flowRate: 1.0,
  cremaIntensity: 0.72,
  summaryKey: 'solver.summary.balanced',
  tipKey: 'solver.tip.balanced',
  waterGram: 150,
  coffeeGram: 18,
};

function parseEquipmentFromHash(): EquipmentId {
  const raw = window.location.hash.replace(/^#/, '') as EquipmentId;
  return VALID_EQUIPMENT.has(raw) ? raw : 'moka-pot';
}

function bootstrap(): () => void {
  const root = document.getElementById('app');
  if (!root) {
    return () => {};
  }

  root.innerHTML = '';
  const appEl = document.createElement('div');
  appEl.className = 'vbar-app vbar-app--2d';

  // Fullscreen 2D How-It-Works Stage
  const stageEl = document.createElement('main');
  stageEl.className = 'vbar-stage';
  stageEl.setAttribute('aria-label', 'Interactive 2D how-it-works stage');

  const stage2dWrap = document.createElement('div');
  stage2dWrap.className = 'vbar-stage2d-wrap';

  const stageSvgBox = document.createElement('div');
  stageSvgBox.className = 'vbar-stage2d-svg';
  const mainCrossSection = new CrossSectionSVG(stageSvgBox);

  stage2dWrap.appendChild(stageSvgBox);
  stageEl.appendChild(stage2dWrap);
  appEl.appendChild(stageEl);
  root.appendChild(appEl);

  const initialEquipment = parseEquipmentFromHash();
  const initialConfig = getEquipmentConfig(initialEquipment);

  const state: BrewingState = {
    equipmentId: initialEquipment,
    locale: 'th',
    theme: 'light',
    progress: 0.04,
    activeStepIndex: 0,
    isPlaying: false,
    autoFocus: true,
    cutaway: true,
    exploded: false,
    showCallouts: false,
    selectedPartId: null,
    inspectorOpen: false,
    whatIf: { ...initialConfig.whatIfDefaults },
    metrics: DEFAULT_METRICS,
  };

  let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsapMM = gsap.matchMedia();
  gsapMM.add('(prefers-reduced-motion: reduce)', () => {
    reduceMotion = true;
    return () => {
      reduceMotion = false;
    };
  });

  let progressTween: gsap.core.Tween | null = null;
  let rafId = 0;
  let lastFrameTime = 0;

  const stopTween = () => {
    if (progressTween) {
      progressTween.kill();
      progressTween = null;
    }
  };

  // Top-left Camera Controls (Auto-Focus & Reset View)
  const camBarEl = document.createElement('div');
  camBarEl.className = 'vbar-cam-bar';

  const autoFocusBtn = document.createElement('button');
  autoFocusBtn.type = 'button';
  autoFocusBtn.className = 'vbar-cam-pill';
  autoFocusBtn.addEventListener('click', () => {
    state.autoFocus = !state.autoFocus;
    mainCrossSection.clearManualPan();
    syncAll();
  });

  const resetViewBtn = document.createElement('button');
  resetViewBtn.type = 'button';
  resetViewBtn.className = 'vbar-cam-pill';
  resetViewBtn.addEventListener('click', () => {
    mainCrossSection.resetView();
  });

  camBarEl.append(autoFocusBtn, resetViewBtn);
  appEl.appendChild(camBarEl);

  const syncAll = () => {
    const config = getEquipmentConfig(state.equipmentId);
    state.activeStepIndex = getStepIndexForProgress(config, state.progress);

    document.documentElement.lang = state.locale;

    autoFocusBtn.textContent = t('cam.autofocus', state.locale);
    autoFocusBtn.classList.toggle('is-active', state.autoFocus);
    autoFocusBtn.setAttribute('aria-pressed', String(state.autoFocus));
    resetViewBtn.textContent = t('cam.reset', state.locale);

    headerBar.update(state);
    floatingDock.update(state, config);
    mainCrossSection.render(state, config);
  };

  const selectEquipment = (id: EquipmentId, syncHash = true) => {
    if (!VALID_EQUIPMENT.has(id)) return;
    stopTween();
    state.isPlaying = false;
    state.equipmentId = id;

    const config = getEquipmentConfig(id);
    state.progress = config.steps[0] ? config.steps[0].progressRange[0] + 0.03 : 0;
    state.activeStepIndex = 0;

    if (syncHash && window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`);
    }

    mainCrossSection.clearManualPan();
    syncAll();
  };

  const jumpToStep = (stepIndex: number) => {
    const config = getEquipmentConfig(state.equipmentId);
    const clampedIndex = Math.min(config.steps.length - 1, Math.max(0, stepIndex));
    const step = config.steps[clampedIndex];
    if (!step) return;

    state.isPlaying = false;
    mainCrossSection.clearManualPan();
    stopTween();

    const targetProgress =
      step.progressRange[0] + (step.progressRange[1] - step.progressRange[0]) * 0.35;

    if (reduceMotion) {
      state.progress = targetProgress;
      syncAll();
      return;
    }

    const proxy = { p: state.progress };
    progressTween = gsap.to(proxy, {
      p: targetProgress,
      duration: 0.48,
      ease: 'power2.out',
      onUpdate: () => {
        state.progress = proxy.p;
        syncAll();
      },
      onComplete: () => {
        progressTween = null;
      },
    });
  };

  const headerBar = new HeaderBar({
    onSelectEquipment: (id) => selectEquipment(id, true),
    onToggleLocale: () => {
      const next: Locale = state.locale === 'th' ? 'en' : 'th';
      state.locale = next;
      syncAll();
    },
  });
  appEl.appendChild(headerBar.el);

  const floatingDock = new FloatingDock({
    onTogglePlay: () => {
      stopTween();
      mainCrossSection.clearManualPan();
      if (!state.isPlaying && state.progress >= 0.995) {
        state.progress = 0;
      }
      state.isPlaying = !state.isPlaying;
      lastFrameTime = performance.now();
      syncAll();
    },
    onScrub: (progress) => {
      stopTween();
      mainCrossSection.clearManualPan();
      state.isPlaying = false;
      state.progress = Math.min(1, Math.max(0, progress));
      syncAll();
    },
    onSelectStep: (idx) => jumpToStep(idx),
  });
  appEl.appendChild(floatingDock.el);

  const tick = (now: number) => {
    rafId = window.requestAnimationFrame(tick);
    if (!state.isPlaying) {
      lastFrameTime = now;
      return;
    }

    const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    state.progress = Math.min(1, state.progress + dtSec * (1 / BASE_PLAY_DURATION_SEC));

    if (state.progress >= 1) {
      state.progress = 1;
      state.isPlaying = false;
    }

    syncAll();
  };
  lastFrameTime = performance.now();
  rafId = window.requestAnimationFrame(tick);

  const onKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    const isInput =
      target !== null &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    if (isInput) return;

    if (e.code === 'Space') {
      e.preventDefault();
      stopTween();
      mainCrossSection.clearManualPan();
      if (!state.isPlaying && state.progress >= 0.995) {
        state.progress = 0;
      }
      state.isPlaying = !state.isPlaying;
      lastFrameTime = performance.now();
      syncAll();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToStep(state.activeStepIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToStep(state.activeStepIndex - 1);
    }
  };

  const onHashChange = () => {
    const next = parseEquipmentFromHash();
    if (next !== state.equipmentId) {
      selectEquipment(next, false);
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('hashchange', onHashChange);

  selectEquipment(initialEquipment, false);

  const dispose = () => {
    stopTween();
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('hashchange', onHashChange);
    gsapMM.revert();
    headerBar.dispose();
    floatingDock.dispose();
    mainCrossSection.dispose();
  };

  window.addEventListener('beforeunload', dispose, { once: true });
  return dispose;
}

const teardown = bootstrap();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    teardown();
  });
}
