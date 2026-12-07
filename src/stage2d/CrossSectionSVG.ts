import type { BrewingState, EquipmentConfig, EquipmentId } from '../data/schema';
import { t } from '../data/i18n';

const SVG_NS = 'http://www.w3.org/2000/svg';

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function segment(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp((progress - start) / (end - start), 0, 1);
}

function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

/**
 * Interactive 2D "How It Works" Stage for V bar.
 * Features smooth Auto-Focus viewBox camera, manual pan/zoom,
 * and automatic Pointer Tooltips with leader lines.
 */
export class CrossSectionSVG {
  private readonly container: HTMLElement;
  private svg: SVGSVGElement | null = null;
  private readonly pointerCardEl: HTMLDivElement;
  private readonly pointerTitleEl: HTMLDivElement;
  private readonly pointerDescEl: HTMLDivElement;

  private currentEquipment: EquipmentId | null = null;
  private latestState: BrewingState | null = null;
  private latestConfig: EquipmentConfig | null = null;
  private hoverPartId: string | null = null;
  private readonly uid: string;

  // 2D Camera state (viewBox [x, y, w, h])
  private vb: [number, number, number, number] = [0, 0, 380, 270];
  private targetVB: [number, number, number, number] = [0, 0, 380, 270];
  private manualPan = false;
  private dragState: { x: number; y: number; vb: [number, number, number, number] } | null = null;
  private camRafId = 0;
  private lastCamTime = 0;

  private readonly onPointerMoveWin: (e: PointerEvent) => void;
  private readonly onPointerUpWin: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.uid = `vbar-svg-${Math.random().toString(36).slice(2, 8)}`;

    this.pointerCardEl = document.createElement('div');
    this.pointerCardEl.className = 'vbar-pointer-card';

    this.pointerTitleEl = document.createElement('div');
    this.pointerTitleEl.className = 'vbar-pointer-card__title';

    this.pointerDescEl = document.createElement('div');
    this.pointerDescEl.className = 'vbar-pointer-card__desc';

    this.pointerCardEl.append(this.pointerTitleEl, this.pointerDescEl);

    this.onPointerMoveWin = (e: PointerEvent) => {
      if (!this.dragState || !this.svg) return;
      this.manualPan = true;
      const rect = this.container.getBoundingClientRect();
      const scale = Math.min(rect.width / this.dragState.vb[2], rect.height / this.dragState.vb[3]);
      this.targetVB = [
        this.dragState.vb[0] - (e.clientX - this.dragState.x) / scale,
        this.dragState.vb[1] - (e.clientY - this.dragState.y) / scale,
        this.dragState.vb[2],
        this.dragState.vb[3],
      ];
      this.vb = [...this.targetVB];
      this.svg.setAttribute('viewBox', this.vb.join(' '));
      this.updatePointerTooltip();
    };

    this.onPointerUpWin = () => {
      this.dragState = null;
    };

    window.addEventListener('pointermove', this.onPointerMoveWin);
    window.addEventListener('pointerup', this.onPointerUpWin);

    this.container.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('button')) return;
      this.dragState = { x: e.clientX, y: e.clientY, vb: [...this.vb] };
    });

    this.container.addEventListener(
      'wheel',
      (e) => {
        if (!this.svg) return;
        e.preventDefault();
        this.manualPan = true;
        const factor = e.deltaY > 0 ? 1.08 : 0.92;
        const [vx, vy, vw, vh] = this.vb;
        const nw = clamp(vw * factor, 110, 540);
        const nh = clamp(vh * factor, 80, 390);
        this.targetVB = [vx + (vw - nw) / 2, vy + (vh - nh) / 2, nw, nh];
        this.vb = [...this.targetVB];
        this.svg.setAttribute('viewBox', this.vb.join(' '));
        this.updatePointerTooltip();
      },
      { passive: false },
    );

    this.lastCamTime = performance.now();
    const camTick = (now: number) => {
      this.camRafId = window.requestAnimationFrame(camTick);
      const dt = Math.min(0.05, Math.max(0, (now - this.lastCamTime) / 1000));
      this.lastCamTime = now;

      let moved = false;
      for (let i = 0; i < 4; i++) {
        const diff = this.targetVB[i]! - this.vb[i]!;
        if (Math.abs(diff) > 0.08) {
          this.vb[i] = this.vb[i]! + diff * (1 - Math.exp(-7.5 * dt));
          moved = true;
        } else {
          this.vb[i] = this.targetVB[i]!;
        }
      }
      if (moved && this.svg) {
        this.svg.setAttribute('viewBox', this.vb.join(' '));
        this.updatePointerTooltip();
      }
      if (this.latestState?.equipmentId === 'v60-drip' && this.svg) {
        this.updateV60Swirl(now / 1000);
      }
    };
    this.camRafId = window.requestAnimationFrame(camTick);
  }

  public resetView(): void {
    this.manualPan = false;
    if (this.latestConfig && this.latestState) {
      const step = this.latestConfig.steps[this.latestState.activeStepIndex] ?? this.latestConfig.steps[0];
      const next = this.latestState.autoFocus && step ? step.viewBox2D : this.latestConfig.defaultViewBox;
      this.targetVB = [next[0], next[1], next[2], next[3]];
    }
  }

  public clearManualPan(): void {
    this.manualPan = false;
  }

  public render(state: BrewingState, config: EquipmentConfig): void {
    this.latestState = state;
    this.latestConfig = config;

    if (this.currentEquipment !== state.equipmentId || !this.svg) {
      this.manualPan = false;
      this.hoverPartId = null;
      this.vb = [...config.defaultViewBox];
      this.targetVB = [...config.defaultViewBox];
      this.mountEquipment(state.equipmentId);
    }

    const activeStep = config.steps[state.activeStepIndex] ?? config.steps[0];
    if (!this.manualPan && activeStep) {
      const next = state.autoFocus ? activeStep.viewBox2D : config.defaultViewBox;
      this.targetVB = [next[0], next[1], next[2], next[3]];
    }

    const highlightId = this.hoverPartId ?? activeStep?.highlightPart ?? null;

    switch (state.equipmentId) {
      case 'moka-pot':
        this.updateMokaPot(state, highlightId);
        break;
      case 'french-press':
        this.updateFrenchPress(state, highlightId);
        break;
      case 'v60-drip':
        this.updateV60Drip(state, highlightId);
        break;
    }

    this.updatePointerTooltip();
  }

  public dispose(): void {
    if (this.camRafId) {
      window.cancelAnimationFrame(this.camRafId);
      this.camRafId = 0;
    }
    window.removeEventListener('pointermove', this.onPointerMoveWin);
    window.removeEventListener('pointerup', this.onPointerUpWin);
    this.container.innerHTML = '';
    this.svg = null;
    this.currentEquipment = null;
  }

  private mountEquipment(equipmentId: EquipmentId): void {
    this.currentEquipment = equipmentId;
    this.container.innerHTML = '';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', this.vb.join(' '));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${equipmentId} how it works`);
    svg.style.overflow = 'visible';

    const leaderMarkup = `
      <g data-el="leader-group" pointer-events="none">
        <line data-el="leader-line" x1="0" y1="0" x2="0" y2="0" stroke="var(--color-primary)" stroke-width="1.6" stroke-dasharray="3 3" />
        <circle data-el="leader-dot" cx="0" cy="0" r="4.2" fill="var(--color-primary)" stroke="var(--color-canvas)" stroke-width="1.6" />
      </g>
    `;

    if (equipmentId === 'moka-pot') {
      svg.innerHTML = this.mokaMarkup() + leaderMarkup;
    } else if (equipmentId === 'french-press') {
      svg.innerHTML = this.frenchPressMarkup() + leaderMarkup;
    } else {
      svg.innerHTML = this.v60Markup() + leaderMarkup;
    }

    svg.querySelectorAll<SVGElement>('[data-part]').forEach((node) => {
      node.addEventListener('pointerenter', () => {
        this.hoverPartId = node.getAttribute('data-part');
        if (this.latestState && this.latestConfig) {
          this.render(this.latestState, this.latestConfig);
        }
      });
      node.addEventListener('pointerleave', () => {
        this.hoverPartId = null;
        if (this.latestState && this.latestConfig) {
          this.render(this.latestState, this.latestConfig);
        }
      });
    });

    this.container.append(svg, this.pointerCardEl);
    this.svg = svg;
  }

  private updatePointerTooltip(): void {
    if (!this.svg || !this.latestState || !this.latestConfig) return;
    const state = this.latestState;
    const config = this.latestConfig;
    const step = config.steps[state.activeStepIndex] ?? config.steps[0];
    if (!step) return;

    const hoverPart = this.hoverPartId
      ? config.parts.find((p) => p.id === this.hoverPartId)
      : null;

    if (hoverPart) {
      this.pointerTitleEl.textContent = t(hoverPart.labelKey, state.locale);
      this.pointerDescEl.textContent = t(hoverPart.descKey, state.locale);
    } else {
      this.pointerTitleEl.textContent = t(step.titleKey, state.locale);
      this.pointerDescEl.textContent = t(step.descKey, state.locale);
    }

    const isTimelineFinished = state.progress >= 0.99 && !this.hoverPartId;
    const dot = this.query<SVGCircleElement>('[data-el="leader-dot"]');
    const line = this.query<SVGLineElement>('[data-el="leader-line"]');
    const leaderGroup = this.query<SVGGElement>('[data-el="leader-group"]');

    if (isTimelineFinished) {
      this.pointerCardEl.classList.add('is-hidden');
      if (leaderGroup) leaderGroup.setAttribute('opacity', '0');
      return;
    }

    this.pointerCardEl.classList.remove('is-hidden');
    if (leaderGroup) leaderGroup.setAttribute('opacity', '1');

    const [ax, ay] = step.pointerAnchor;
    const boxRect = this.container.getBoundingClientRect();
    if (boxRect.width <= 0 || boxRect.height <= 0) return;

    const [vx, vy, vw, vh] = this.vb;
    const scale = Math.min(boxRect.width / vw, boxRect.height / vh);
    const ox = (boxRect.width - vw * scale) / 2;
    const oy = (boxRect.height - vh * scale) / 2;

    const px = ox + (ax - vx) * scale;
    const py = oy + (ay - vy) * scale;
    const cardW = 248;
    const offset = 110;
    const cardX =
      step.cardSide === 'right'
        ? Math.min(boxRect.width - cardW - 16, px + offset)
        : Math.max(16, px - cardW - offset);
    const cardY = clamp(py - 46, 16, Math.max(16, boxRect.height - 120));

    this.pointerCardEl.style.left = `${cardX}px`;
    this.pointerCardEl.style.top = `${cardY}px`;

    const edgePxX = cardX + (step.cardSide === 'right' ? 0 : cardW);
    const edgePxY = cardY + 32;
    const edgeSvgX = vx + (edgePxX - ox) / scale;
    const edgeSvgY = vy + (edgePxY - oy) / scale;

    if (dot && line) {
      dot.setAttribute('cx', ax.toFixed(1));
      dot.setAttribute('cy', ay.toFixed(1));
      line.setAttribute('x1', ax.toFixed(1));
      line.setAttribute('y1', ay.toFixed(1));
      line.setAttribute('x2', edgeSvgX.toFixed(1));
      line.setAttribute('y2', edgeSvgY.toFixed(1));
    }
  }

  private query<T extends Element>(selector: string): T | null {
    return this.svg?.querySelector<T>(selector) ?? null;
  }

  private applyPartHighlights(highlightId: string | null): void {
    if (!this.svg) return;
    const parts = this.svg.querySelectorAll<SVGElement>('[data-part]');
    parts.forEach((el) => {
      const partId = el.getAttribute('data-part');
      const isHighlighted = highlightId !== null && partId === highlightId;
      el.setAttribute('data-highlighted', isHighlighted ? 'true' : 'false');

      const targets =
        el.tagName.toLowerCase() === 'g'
          ? el.querySelectorAll<SVGElement>('path, rect, circle, polygon, line, polyline')
          : [el];

      targets.forEach((shape) => {
        if (shape.tagName.toLowerCase() === 'text') return;
        shape.style.stroke = isHighlighted ? 'var(--color-primary)' : '';
        shape.style.strokeWidth = isHighlighted ? '2.2' : '';
      });
    });
  }

  private tastingCupMarkup(prefix: string): string {
    const cupClip = `${this.uid}-${prefix}-cup-clip`;
    return `
      <defs>
        <clipPath id="${cupClip}">
          <path d="M292,208 L334,208 L328,238 Q326,243 313,243 Q300,243 298,238 Z" />
        </clipPath>
      </defs>
      <path data-el="${prefix}-cup-stream" class="vbar-anim-flow" d="M236,120 Q282,132 308,216" fill="none" stroke="#8C4A22" stroke-width="3.2" stroke-linecap="round" opacity="0" />
      <g clip-path="url(#${cupClip})">
        <rect data-el="${prefix}-cup-coffee" x="290" y="243" width="46" height="0" fill="#8C4A22" />
        <rect data-el="${prefix}-cup-crema" x="290" y="243" width="46" height="3.5" fill="#C98A52" opacity="0" />
      </g>
      <g>
        <path d="M286,245 Q313,250 340,245" fill="none" stroke="var(--color-muted)" stroke-width="1.6" stroke-linecap="round" />
        <path d="M292,208 L334,208 L328,238 Q326,243 313,243 Q300,243 298,238 Z" fill="none" stroke="var(--color-ink)" stroke-width="1.6" stroke-linejoin="round" />
        <path d="M333,213 C344,213 344,230 331,230" fill="none" stroke="var(--color-ink)" stroke-width="1.6" stroke-linecap="round" />
      </g>
    `;
  }

  private updateTastingCup(prefix: string, pourT: number, liquidHex: string, cremaIntensity: number): void {
    const stream = this.query<SVGPathElement>(`[data-el="${prefix}-cup-stream"]`);
    const coffee = this.query<SVGRectElement>(`[data-el="${prefix}-cup-coffee"]`);
    const crema = this.query<SVGRectElement>(`[data-el="${prefix}-cup-crema"]`);
    if (stream) {
      const active = pourT > 0.05 && pourT < 0.98;
      stream.setAttribute('stroke', liquidHex);
      stream.setAttribute('opacity', active ? '0.92' : '0');
    }
    if (coffee && crema) {
      const fillH = 26 * clamp((pourT - 0.12) / 0.85, 0, 1);
      const y = 243 - fillH;
      coffee.setAttribute('y', y.toFixed(1));
      coffee.setAttribute('height', fillH.toFixed(1));
      coffee.setAttribute('fill', liquidHex);
      crema.setAttribute('y', (y - 2.5).toFixed(1));
      crema.setAttribute('opacity', fillH > 4 ? (0.45 + cremaIntensity * 0.5).toFixed(2) : '0');
    }
  }

  // ===========================================================================
  // 1. MOKA POT
  // ===========================================================================

  private mokaMarkup(): string {
    const boilerClip = `${this.uid}-moka-boiler-clip`;
    const upperClip = `${this.uid}-moka-upper-clip`;

    return `
      <defs>
        <clipPath id="${boilerClip}">
          <polygon points="104,244 216,244 202,172 118,172" />
        </clipPath>
        <clipPath id="${upperClip}">
          <polygon points="116,154 204,154 216,80 104,80" />
        </clipPath>
      </defs>

      <line x1="48" y1="248" x2="348" y2="248" stroke="var(--color-muted)" stroke-opacity="0.35" stroke-width="1" />

      <g data-el="moka-tilt-group">
        <g clip-path="url(#${boilerClip})">
          <rect data-el="moka-boiler-water" x="98" y="244" width="124" height="0" fill="#4EA6D8" fill-opacity="0.48" />
          <line data-el="moka-water-surface" x1="100" y1="244" x2="220" y2="244" stroke="#4EA6D8" stroke-width="2" stroke-opacity="0.92" />
        </g>

        <g data-el="moka-steam-group" opacity="0" stroke="var(--color-primary)" stroke-width="1.6" stroke-linecap="round" fill="none">
          <path d="M130,196 L130,182 M126,186 L130,182 L134,186" />
          <path d="M190,196 L190,182 M186,186 L190,182 L194,186" />
          <path d="M144,204 L152,196" stroke-dasharray="2 3" />
          <path d="M176,204 L168,196" stroke-dasharray="2 3" />
        </g>

        <g clip-path="url(#${upperClip})">
          <rect data-el="moka-upper-coffee" x="100" y="154" width="120" height="0" fill="#8C4A22" />
          <rect data-el="moka-crema" x="100" y="154" width="120" height="4.5" fill="#C98A52" opacity="0" />
        </g>

        <g data-el="moka-chimney-flow" opacity="0">
          <rect data-el="moka-chimney-liquid" x="156" y="154" width="8" height="0" fill="#8C4A22" />
          <path data-el="moka-spout-left" d="M156,96 Q146,94 143,116" fill="none" stroke="#8C4A22" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="28" />
          <path data-el="moka-spout-right" d="M164,96 Q174,94 177,116" fill="none" stroke="#8C4A22" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="28" stroke-dashoffset="28" />
        </g>

        <rect data-el="moka-tube-water" x="157" y="236" width="6" height="0" fill="#4EA6D8" fill-opacity="0.82" />
        <rect data-el="moka-grounds-fill" x="128" y="166" width="64" height="0" rx="2" fill="#8D5632" />

        <polygon data-part="boiler" points="104,244 216,244 202,172 118,172" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />

        <g data-part="valve">
          <circle cx="209" cy="194" r="4.5" fill="var(--color-primary)" stroke="var(--color-ink)" stroke-width="1.3" />
          <line x1="216" y1="194" x2="234" y2="194" stroke="var(--color-muted)" stroke-width="1.2" stroke-dasharray="2 2" />
          <text x="238" y="197" fill="var(--color-muted)" font-size="9.5" font-weight="600" font-family="var(--font-mono)">MAX</text>
        </g>

        <path data-part="funnel" d="M125,172 L125,156 L195,156 L195,172 M156,172 L156,236 M164,172 L164,236" fill="none" stroke="var(--color-ink)" stroke-width="1.6" stroke-linejoin="round" />
        <rect data-part="grounds" x="127" y="158" width="66" height="13" rx="1.5" fill="none" stroke="var(--color-muted)" stroke-width="1.1" stroke-dasharray="3 2" />
        <rect data-part="gasket" x="115" y="152" width="90" height="4.5" rx="2" fill="var(--color-surface-raised)" stroke="var(--color-ink)" stroke-width="1.3" />
        <path data-part="upper" d="M116,154 L104,80 L216,80 L224,86 L215,94 L204,154 Z M154,154 L154,94 L166,94 L166,154" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
        <path data-part="handle" d="M107,88 C74,88 72,144 112,142" fill="none" stroke="var(--color-ink)" stroke-width="5" stroke-linecap="round" />
        <path data-part="lid" d="M102,80 L160,60 L218,80 Z" fill="var(--color-surface-raised)" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
        <rect x="154" y="51" width="12" height="9" rx="3" fill="var(--color-ink)" />
      </g>

      ${this.tastingCupMarkup('moka')}
    `;
  }

  private updateMokaPot(state: BrewingState, highlightId: string | null): void {
    const p = clamp(state.progress, 0, 1);
    const { liquidColorHex, cremaIntensity } = state.metrics;

    const fillT = segment(p, 0.0, 0.25);
    const drainT = segment(p, 0.5, 0.86);
    const waterLevel = fillT * (1 - drainT * 0.78);
    const maxWaterH = 48;
    const waterH = maxWaterH * waterLevel;
    const waterY = 244 - waterH;

    const boilerWater = this.query<SVGRectElement>('[data-el="moka-boiler-water"]');
    const waterSurface = this.query<SVGLineElement>('[data-el="moka-water-surface"]');
    if (boilerWater && waterSurface) {
      boilerWater.setAttribute('y', waterY.toFixed(1));
      boilerWater.setAttribute('height', waterH.toFixed(1));
      waterSurface.setAttribute('y1', waterY.toFixed(1));
      waterSurface.setAttribute('y2', waterY.toFixed(1));
      waterSurface.setAttribute('opacity', waterLevel > 0.02 ? '0.9' : '0');
    }

    const groundsT = segment(p, 0.22, 0.45);
    const groundsH = 12 * groundsT;
    const groundsFill = this.query<SVGRectElement>('[data-el="moka-grounds-fill"]');
    if (groundsFill) {
      groundsFill.setAttribute('y', (171 - groundsH).toFixed(1));
      groundsFill.setAttribute('height', groundsH.toFixed(1));
    }

    const steamIn = segment(p, 0.48, 0.62);
    const steamOut = 1 - segment(p, 0.84, 0.92);
    const steamGroup = this.query<SVGGElement>('[data-el="moka-steam-group"]');
    if (steamGroup) {
      steamGroup.setAttribute('opacity', (steamIn * steamOut * 0.9).toFixed(2));
    }

    const tubeRiseT = segment(p, 0.5, 0.74);
    const tubeH = 64 * tubeRiseT;
    const tubeWater = this.query<SVGRectElement>('[data-el="moka-tube-water"]');
    if (tubeWater) {
      tubeWater.setAttribute('y', (236 - tubeH).toFixed(1));
      tubeWater.setAttribute('height', tubeH.toFixed(1));
    }

    const extractT = segment(p, 0.7, 0.86);
    const pourT = easeInOut(segment(p, 0.86, 1.0));
    const chimneyFlow = this.query<SVGGElement>('[data-el="moka-chimney-flow"]');
    const chimneyLiquid = this.query<SVGRectElement>('[data-el="moka-chimney-liquid"]');
    const spoutL = this.query<SVGPathElement>('[data-el="moka-spout-left"]');
    const spoutR = this.query<SVGPathElement>('[data-el="moka-spout-right"]');
    const upperCoffee = this.query<SVGRectElement>('[data-el="moka-upper-coffee"]');
    const crema = this.query<SVGRectElement>('[data-el="moka-crema"]');

    if (chimneyFlow && chimneyLiquid && spoutL && spoutR) {
      const flowOpacity = extractT > 0.02 ? clamp(extractT * 3, 0, 1) * (1 - pourT) : 0;
      chimneyFlow.setAttribute('opacity', flowOpacity.toFixed(2));
      const chH = 60 * clamp(extractT * 2.2, 0, 1);
      chimneyLiquid.setAttribute('y', (154 - chH).toFixed(1));
      chimneyLiquid.setAttribute('height', chH.toFixed(1));
      chimneyLiquid.setAttribute('fill', liquidColorHex);
      spoutL.setAttribute('stroke', liquidColorHex);
      spoutR.setAttribute('stroke', liquidColorHex);

      const arcProgress = easeInOut(segment(extractT, 0.2, 0.75));
      const dashOffset = (28 * (1 - arcProgress)).toFixed(1);
      spoutL.setAttribute('stroke-dashoffset', dashOffset);
      spoutR.setAttribute('stroke-dashoffset', dashOffset);
    }

    if (upperCoffee && crema) {
      const coffeeFillT = segment(p, 0.72, 0.86) * (1 - pourT * 0.45);
      const coffeeH = 44 * coffeeFillT;
      const coffeeY = 154 - coffeeH;
      upperCoffee.setAttribute('y', coffeeY.toFixed(1));
      upperCoffee.setAttribute('height', coffeeH.toFixed(1));
      upperCoffee.setAttribute('fill', liquidColorHex);

      const cremaH = lerp(2.5, 6.0, cremaIntensity);
      crema.setAttribute('y', Math.max(96, coffeeY - cremaH + 1).toFixed(1));
      crema.setAttribute('height', cremaH.toFixed(1));
      crema.setAttribute('opacity', coffeeFillT > 0.08 ? (0.45 + cremaIntensity * 0.5).toFixed(2) : '0');
    }

    const tiltGroup = this.query<SVGGElement>('[data-el="moka-tilt-group"]');
    if (tiltGroup) {
      const angle = pourT * 22;
      const tx = pourT * 14;
      const ty = pourT * -18;
      tiltGroup.setAttribute('transform', `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${angle.toFixed(1)}, 205, 160)`);
    }
    this.updateTastingCup('moka', pourT, liquidColorHex, cremaIntensity);
    this.applyPartHighlights(highlightId);
  }

  // ===========================================================================
  // 2. FRENCH PRESS
  // ===========================================================================

  private frenchPressMarkup(): string {
    const carafeClip = `${this.uid}-fp-carafe-clip`;
    const fpGrad = `${this.uid}-fp-cloudy-grad`;

    return `
      <defs>
        <clipPath id="${carafeClip}">
          <rect x="110" y="64" width="100" height="174" rx="4" />
        </clipPath>
        <linearGradient id="${fpGrad}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#A86B3E" stop-opacity="0.92" />
          <stop offset="48%" stop-color="#7F4420" stop-opacity="0.96" />
          <stop offset="100%" stop-color="#56280F" stop-opacity="0.99" />
        </linearGradient>
      </defs>

      <line x1="48" y1="248" x2="348" y2="248" stroke="var(--color-muted)" stroke-opacity="0.35" stroke-width="1" />

      <g data-el="fp-tilt-group">
        <g clip-path="url(#${carafeClip})">
          <rect data-el="fp-liquid" x="108" y="238" width="104" height="0" fill="url(#${fpGrad})" fill-opacity="0.94" />
          <!-- Cloudy suspended coffee grounds during steeping -->
          <g data-el="fp-cloudy-silt" opacity="0">
            <ellipse cx="145" cy="145" rx="34" ry="12" fill="#B67A4B" fill-opacity="0.22" />
            <ellipse cx="172" cy="182" rx="30" ry="11" fill="#4A2410" fill-opacity="0.24" />
            <circle cx="124" cy="128" r="1.9" fill="#D49A6A" fill-opacity="0.8" />
            <circle cx="152" cy="136" r="2.2" fill="#4A2410" fill-opacity="0.75" />
            <circle cx="186" cy="130" r="1.8" fill="#D49A6A" fill-opacity="0.8" />
            <circle cx="136" cy="158" r="2.1" fill="#4A2410" fill-opacity="0.78" />
            <circle cx="168" cy="152" r="2.3" fill="#C4824E" fill-opacity="0.75" />
            <circle cx="195" cy="166" r="1.7" fill="#4A2410" fill-opacity="0.75" />
            <circle cx="128" cy="186" r="2.0" fill="#C4824E" fill-opacity="0.78" />
            <circle cx="158" cy="194" r="2.4" fill="#4A2410" fill-opacity="0.82" />
            <circle cx="184" cy="198" r="1.9" fill="#C4824E" fill-opacity="0.75" />
            <circle cx="142" cy="208" r="2.1" fill="#4A2410" fill-opacity="0.85" />
          </g>
          <g data-el="fp-bloom-group" class="vbar-anim-bubbles" opacity="0">
            <rect data-el="fp-crust" x="108" y="96" width="104" height="12" fill="#C98A52" fill-opacity="0.88" />
            <circle cx="132" cy="95" r="2.4" fill="#E9C298" />
            <circle cx="154" cy="93" r="3.0" fill="#E9C298" />
            <circle cx="178" cy="95" r="2.2" fill="#E9C298" />
            <circle cx="192" cy="96" r="2.0" fill="#E9C298" />
          </g>
          <rect data-el="fp-grounds-bed" x="108" y="238" width="104" height="0" fill="#5A2E14" />
          <g data-el="fp-grounds-particles" fill="#C4824E" opacity="0">
            <circle cx="126" cy="226" r="2" />
            <circle cx="144" cy="230" r="2.2" />
            <circle cx="162" cy="224" r="1.9" />
            <circle cx="180" cy="229" r="2.1" />
            <circle cx="194" cy="225" r="1.8" />
          </g>
        </g>

        <g data-el="fp-plunger-assembly" data-part="plunger">
          <line x1="160" y1="22" x2="160" y2="96" stroke="var(--color-ink)" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="160" cy="20" r="6" fill="var(--color-surface-raised)" stroke="var(--color-ink)" stroke-width="1.6" />
          <rect x="113" y="94" width="94" height="5" rx="2.5" fill="var(--color-surface-raised)" stroke="var(--color-ink)" stroke-width="1.5" />
          <line x1="118" y1="96.5" x2="202" y2="96.5" stroke="var(--color-muted)" stroke-width="1" stroke-dasharray="2 2" />
        </g>

        <path data-part="lid" d="M106,64 L214,64 L210,54 L110,54 Z" fill="var(--color-surface-raised)" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
        <path data-part="carafe" d="M110,64 L110,234 Q110,238 116,238 L204,238 Q210,238 210,234 L210,74 L220,66 L210,64" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
        <path data-part="frame" d="M106,216 L106,242 L214,242 L214,216 M106,242 L100,248 L220,248 L214,242" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
        <path data-part="handle" d="M106,86 L82,86 Q74,86 74,96 L74,202 Q74,212 82,212 L106,212" fill="none" stroke="var(--color-ink)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
        <rect data-part="grounds" x="113" y="218" width="94" height="18" rx="2" fill="none" stroke="transparent" stroke-width="1.5" />
      </g>

      ${this.tastingCupMarkup('fp')}
    `;
  }

  private updateFrenchPress(state: BrewingState, highlightId: string | null): void {
    const p = clamp(state.progress, 0, 1);
    const { liquidColorHex, cremaIntensity } = state.metrics;

    const doseT = segment(p, 0.0, 0.22);
    const plungeT = easeInOut(segment(p, 0.55, 0.82));
    const pourT = easeInOut(segment(p, 0.84, 1.0));

    const groundsH = doseT * lerp(24, 18, plungeT);
    const groundsBed = this.query<SVGRectElement>('[data-el="fp-grounds-bed"]');
    const particles = this.query<SVGGElement>('[data-el="fp-grounds-particles"]');
    if (groundsBed && particles) {
      groundsBed.setAttribute('y', (238 - groundsH).toFixed(1));
      groundsBed.setAttribute('height', groundsH.toFixed(1));
      particles.setAttribute('opacity', doseT > 0.3 ? '0.85' : '0');
    }

    const fillT = segment(p, 0.22, 0.42);
    const steepT = segment(p, 0.22, 0.6);
    const liquidH = 140 * fillT * (1 - pourT * 0.35);
    const liquidY = 238 - liquidH;
    const liquid = this.query<SVGRectElement>('[data-el="fp-liquid"]');
    if (liquid) {
      liquid.setAttribute('y', liquidY.toFixed(1));
      liquid.setAttribute('height', liquidH.toFixed(1));
      liquid.setAttribute('fill-opacity', lerp(0.68, 0.96, steepT).toFixed(2));
    }

    // Suspended cloudy silt visible during steeping, settles down as plunger presses
    const silt = this.query<SVGGElement>('[data-el="fp-cloudy-silt"]');
    if (silt) {
      const siltIn = segment(p, 0.24, 0.36);
      const siltSettle = 1 - segment(p, 0.60, 0.84) * 0.72;
      silt.setAttribute('opacity', (siltIn * siltSettle).toFixed(2));
      silt.setAttribute('transform', `translate(0, ${(plungeT * 28).toFixed(1)})`);
    }

    const bloomIn = segment(p, 0.28, 0.44);
    const bloomOut = 1 - segment(p, 0.56, 0.72);
    const bloomGroup = this.query<SVGGElement>('[data-el="fp-bloom-group"]');
    if (bloomGroup) {
      const bloomOpacity = bloomIn * bloomOut * (0.55 + cremaIntensity * 0.45);
      bloomGroup.setAttribute('opacity', bloomOpacity.toFixed(2));
      bloomGroup.setAttribute('transform', `translate(0, ${(liquidY - 98).toFixed(1)})`);
    }

    const plungerAssembly = this.query<SVGGElement>('[data-el="fp-plunger-assembly"]');
    if (plungerAssembly) {
      const offsetY = lerp(0, 120, plungeT);
      plungerAssembly.setAttribute('transform', `translate(0, ${offsetY.toFixed(1)})`);
    }

    const tiltGroup = this.query<SVGGElement>('[data-el="fp-tilt-group"]');
    if (tiltGroup) {
      const angle = pourT * 20;
      const tx = pourT * 16;
      const ty = pourT * -16;
      tiltGroup.setAttribute('transform', `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${angle.toFixed(1)}, 205, 160)`);
    }
    this.updateTastingCup('fp', pourT, liquidColorHex, cremaIntensity);
    this.applyPartHighlights(highlightId);
  }

  // ===========================================================================
  // 3. V60 DRIP
  // ===========================================================================

  private v60Markup(): string {
    const coneClip = `${this.uid}-v60-cone-clip`;
    const serverClip = `${this.uid}-v60-server-clip`;

    return `
      <defs>
        <clipPath id="${coneClip}">
          <polygon points="96,66 204,66 160,148 140,148" />
        </clipPath>
        <clipPath id="${serverClip}">
          <path d="M118,154 L182,154 L202,234 Q204,244 192,244 L108,244 Q96,244 98,234 Z" />
        </clipPath>
      </defs>

      <line x1="40" y1="248" x2="348" y2="248" stroke="var(--color-muted)" stroke-opacity="0.35" stroke-width="1" />

      <g data-el="v60-server-tilt-group">
        <g clip-path="url(#${serverClip})">
          <rect data-el="v60-server-liquid" x="92" y="244" width="116" height="0" fill="#8C4A22" fill-opacity="0.88" />
          <line data-el="v60-server-surface" x1="94" y1="244" x2="206" y2="244" stroke="var(--color-ink)" stroke-opacity="0.3" stroke-width="1" />
        </g>

        <g data-part="server">
          <path d="M118,154 L182,154 L202,234 Q204,244 192,244 L108,244 Q96,244 98,234 Z" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" />
          <path d="M114,166 L84,166 Q76,166 76,178 L76,216 Q76,226 86,226 L100,226" fill="none" stroke="var(--color-ink)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="182" y1="186" x2="190" y2="186" stroke="var(--color-muted)" stroke-width="1" />
          <line x1="186" y1="206" x2="195" y2="206" stroke="var(--color-muted)" stroke-width="1" />
          <line x1="190" y1="226" x2="199" y2="226" stroke="var(--color-muted)" stroke-width="1" />
        </g>
      </g>

      <g data-el="v60-upper-group">
        <g data-el="v60-drip-stream" opacity="0">
          <line data-el="v60-drip-line" class="vbar-anim-drip" x1="150" y1="148" x2="150" y2="236" stroke="#8C4A22" stroke-width="2.2" stroke-linecap="round" />
        </g>

        <g clip-path="url(#${coneClip})">
          <rect data-el="v60-cone-water" x="94" y="148" width="112" height="0" fill="#9A5B2C" fill-opacity="0.55" />
          <path data-el="v60-grounds-bed" d="M124,124 Q150,124 176,124 L162,148 L138,148 Z" fill="#8C532B" opacity="0" />
          <g data-el="v60-bloom-bubbles" class="vbar-anim-bubbles" opacity="0" fill="#E3B587">
            <circle cx="138" cy="117" r="2.2" />
            <circle cx="150" cy="113" r="2.8" />
            <circle cx="162" cy="117" r="2.0" />
            <circle cx="145" cy="107" r="1.5" />
            <circle cx="156" cy="108" r="1.7" />
          </g>
        </g>

        <g data-el="v60-spiral-indicator" opacity="0" fill="none" stroke="var(--color-primary)" stroke-width="1.4">
          <ellipse cx="150" cy="78" rx="28" ry="6" stroke-dasharray="4 3" />
          <ellipse cx="150" cy="78" rx="14" ry="3" />
          <circle data-el="v60-swirl-dot" cx="150" cy="78" r="3.2" fill="var(--color-primary)" stroke="none" />
        </g>

        <path data-el="v60-pour-stream" class="vbar-anim-flow" d="M216,42 Q184,44 152,96" fill="none" stroke="#4EA6D8" stroke-width="2.4" stroke-linecap="round" opacity="0" />

        <g data-part="kettle" data-el="v60-kettle-group">
          <path d="M274,26 L274,74 L242,74 L242,58 C232,58 228,40 216,42" fill="none" stroke="var(--color-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M242,26 L274,26" stroke="var(--color-ink)" stroke-width="2" stroke-linecap="round" />
        </g>

        <polygon data-part="filter" points="100,60 200,60 150,148" fill="none" stroke="var(--color-muted)" stroke-width="1.3" stroke-dasharray="4 2" />

        <g data-part="dripper">
          <path d="M94,66 L138,148 L162,148 L206,66 M106,148 L194,148" fill="none" stroke="var(--color-ink)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" />
          <path d="M112,72 Q134,104 142,140" fill="none" stroke="var(--color-muted)" stroke-width="1.2" stroke-opacity="0.75" />
          <path d="M188,72 Q166,104 158,140" fill="none" stroke="var(--color-muted)" stroke-width="1.2" stroke-opacity="0.75" />
        </g>

        <line data-part="grounds" x1="126" y1="124" x2="174" y2="124" stroke="transparent" stroke-width="2" />
      </g>

      ${this.tastingCupMarkup('v60')}
    `;
  }

  private updateV60Drip(state: BrewingState, highlightId: string | null): void {
    const p = clamp(state.progress, 0, 1);
    const { liquidColorHex, cremaIntensity } = state.metrics;

    const isRinse = p < 0.16;
    const isBloom = p >= 0.16 && p < 0.34;
    const isSpiral = p >= 0.34 && p < 0.58;
    const isPulse = p >= 0.58 && p < 0.82;
    const pourT = easeInOut(segment(p, 0.88, 1.0));

    const pourStream = this.query<SVGPathElement>('[data-el="v60-pour-stream"]');
    const kettleGroup = this.query<SVGGElement>('[data-el="v60-kettle-group"]');
    let pourOpacity = 0;
    if (isRinse) pourOpacity = 0.78;
    else if (isBloom) pourOpacity = p < 0.24 ? 0.78 : 0;
    else if (isSpiral) pourOpacity = 0.92;
    else if (isPulse) pourOpacity = Math.sin(((p - 0.58) / 0.24) * Math.PI * 2) > -0.2 ? 0.88 : 0.18;

    if (pourStream) {
      pourStream.setAttribute('opacity', pourOpacity.toFixed(2));
    }
    if (kettleGroup) {
      kettleGroup.classList.remove('vbar-anim-kettle-pour');
    }

    const spiral = this.query<SVGGElement>('[data-el="v60-spiral-indicator"]');
    if (spiral) {
      spiral.setAttribute('opacity', isSpiral ? '0.88' : '0');
    }

    const groundsBed = this.query<SVGPathElement>('[data-el="v60-grounds-bed"]');
    const bloomBubbles = this.query<SVGGElement>('[data-el="v60-bloom-bubbles"]');
    if (groundsBed && bloomBubbles) {
      if (p < 0.15) {
        groundsBed.setAttribute('opacity', '0');
        bloomBubbles.setAttribute('opacity', '0');
      } else {
        groundsBed.setAttribute('opacity', '1');
        const bloomDome = isBloom ? Math.sin(segment(p, 0.16, 0.34) * Math.PI) * 9 : 0;
        const domeY = 123 - bloomDome;
        groundsBed.setAttribute('d', `M124,124 Q150,${domeY.toFixed(1)} 176,124 L162,148 L138,148 Z`);
        const bubbleOp = isBloom ? 0.4 + cremaIntensity * 0.55 : 0;
        bloomBubbles.setAttribute('opacity', bubbleOp.toFixed(2));
      }
    }

    const coneWater = this.query<SVGRectElement>('[data-el="v60-cone-water"]');
    if (coneWater) {
      let coneLevel = 0;
      if (isRinse) coneLevel = 0.28 * Math.sin(segment(p, 0, 0.16) * Math.PI);
      else if (isBloom) coneLevel = lerp(0.12, 0.32, segment(p, 0.16, 0.26)) * (1 - segment(p, 0.26, 0.34) * 0.4);
      else if (isSpiral) coneLevel = lerp(0.24, 0.72, segment(p, 0.34, 0.58));
      else if (isPulse) coneLevel = 0.68 + Math.sin(segment(p, 0.58, 0.82) * Math.PI * 2) * 0.12;
      else coneLevel = lerp(0.62, 0.0, segment(p, 0.82, 0.9));

      const h = 74 * clamp(coneLevel, 0, 1);
      coneWater.setAttribute('y', (148 - h).toFixed(1));
      coneWater.setAttribute('height', h.toFixed(1));
      coneWater.setAttribute('fill', isRinse ? '#4EA6D8' : liquidColorHex);
      coneWater.setAttribute('fill-opacity', isRinse ? '0.32' : '0.55');
    }

    const dripStream = this.query<SVGGElement>('[data-el="v60-drip-stream"]');
    const dripLine = this.query<SVGLineElement>('[data-el="v60-drip-line"]');
    if (dripStream && dripLine) {
      const dripping = (isRinse && p > 0.05) || (p > 0.26 && p < 0.87);
      dripStream.setAttribute('opacity', dripping ? '0.88' : '0');
      dripLine.setAttribute('stroke', isRinse ? '#4EA6D8' : liquidColorHex);
    }

    const serverLiquid = this.query<SVGRectElement>('[data-el="v60-server-liquid"]');
    const serverSurface = this.query<SVGLineElement>('[data-el="v60-server-surface"]');
    if (serverLiquid && serverSurface) {
      let serverFill = 0;
      if (isRinse) serverFill = 0.12 * segment(p, 0.04, 0.15);
      else serverFill = segment(p, 0.28, 0.88) * 0.74 * (1 - pourT * 0.35);

      const h = 84 * serverFill;
      const y = 244 - h;
      serverLiquid.setAttribute('y', y.toFixed(1));
      serverLiquid.setAttribute('height', h.toFixed(1));
      serverLiquid.setAttribute('fill', isRinse ? '#4EA6D8' : liquidColorHex);
      serverLiquid.setAttribute('fill-opacity', isRinse ? '0.25' : '0.88');
      serverSurface.setAttribute('y1', y.toFixed(1));
      serverSurface.setAttribute('y2', y.toFixed(1));
      serverSurface.setAttribute('opacity', serverFill > 0.02 ? '0.45' : '0');
    }

    const upperGroup = this.query<SVGGElement>('[data-el="v60-upper-group"]');
    if (upperGroup) {
      upperGroup.setAttribute('opacity', (1 - pourT * 0.85).toFixed(2));
    }
    const serverTiltGroup = this.query<SVGGElement>('[data-el="v60-server-tilt-group"]');
    if (serverTiltGroup) {
      const angle = pourT * 22;
      const tx = pourT * 20;
      const ty = pourT * -14;
      serverTiltGroup.setAttribute('transform', `translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${angle.toFixed(1)}, 195, 165)`);
    }
    this.updateTastingCup('v60', pourT, liquidColorHex, cremaIntensity);
    this.applyPartHighlights(highlightId);
  }

  private updateV60Swirl(timeSec: number): void {
    const state = this.latestState;
    if (!state) return;
    const p = clamp(state.progress, 0, 1);
    const isSpiral = p >= 0.34 && p < 0.58;
    const isPulse = p >= 0.58 && p < 0.82;
    const isRinse = p < 0.16;

    const pourStream = this.query<SVGPathElement>('[data-el="v60-pour-stream"]');
    const kettleGroup = this.query<SVGGElement>('[data-el="v60-kettle-group"]');
    const swirlDot = this.query<SVGCircleElement>('[data-el="v60-swirl-dot"]');
    if (!pourStream || !kettleGroup) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || (!isSpiral && !isPulse && !isRinse)) {
      kettleGroup.setAttribute('transform', '');
      pourStream.setAttribute('d', 'M216,42 Q184,44 152,96');
      return;
    }

    const theta = timeSec * (isSpiral ? 3.4 : 2.5);
    const radius = isRinse ? 26 : isSpiral ? 14 + 12 * (0.5 + 0.5 * Math.sin(theta * 0.45)) : 15;
    const dx = Math.cos(theta) * radius;
    const dy = Math.sin(theta) * 4.5;

    const spoutX = 216 + dx * 0.55;
    const spoutY = 42 + dy * 0.4;
    const targetX = 150 + dx;
    const targetY = 94 + dy;
    const ctrlX = (spoutX + targetX) * 0.5 - 6;
    const ctrlY = spoutY + 4;

    kettleGroup.setAttribute('transform', `translate(${(dx * 0.55).toFixed(1)}, ${(dy * 0.4).toFixed(1)})`);
    pourStream.setAttribute('d', `M${spoutX.toFixed(1)},${spoutY.toFixed(1)} Q${ctrlX.toFixed(1)},${ctrlY.toFixed(1)} ${targetX.toFixed(1)},${targetY.toFixed(1)}`);

    if (swirlDot) {
      swirlDot.setAttribute('cx', (150 + dx).toFixed(1));
      swirlDot.setAttribute('cy', (78 + dy).toFixed(1));
    }
  }
}
