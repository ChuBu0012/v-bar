import { INGREDIENT_BY_ID } from '../data/ingredients';
import type {
  BeanSelection,
  IngredientId,
  Locale,
  MixerLayer,
  VesselType,
} from '../data/schema';
import { computeBeanProfile } from '../engine/beanSolver';

const SVG_NS = 'http://www.w3.org/2000/svg';

interface VesselShape {
  readonly kind: VesselType;
  readonly material: 'glass' | 'ceramic' | 'stoneware';
  readonly interiorPath: string;
  readonly bodyPath: string;
  readonly rimEllipse: { readonly cx: number; readonly cy: number; readonly rx: number; readonly ry: number };
  readonly handlePath?: string;
  readonly footPath?: string;
  readonly saucerPath?: string;
  readonly baseThicknessPath?: string;
  readonly leftX: number;
  readonly rightX: number;
  readonly topY: number;
  readonly bottomY: number;
  readonly capacityMl: number;
  readonly sheenPath: string;
}

const VESSEL_SHAPES: Record<VesselType, VesselShape> = {
  'shot-glass': {
    kind: 'shot-glass',
    material: 'glass',
    interiorPath: 'M 114 148 L 206 148 L 194 232 Q 160 238 126 232 Z',
    bodyPath: 'M 110 144 Q 160 154 210 144 L 196 244 Q 160 252 124 244 Z',
    rimEllipse: { cx: 160, cy: 144, rx: 50, ry: 7.5 },
    handlePath: 'M 205 164 C 234 164, 234 218, 200 220',
    baseThicknessPath: 'M 125 232 Q 160 238 195 232 L 196 244 Q 160 252 124 244 Z',
    leftX: 114,
    rightX: 206,
    topY: 148,
    bottomY: 232,
    capacityMl: 100,
    sheenPath: 'M 122 156 L 132 226',
  },
  'cappuccino-cup': {
    kind: 'cappuccino-cup',
    material: 'ceramic',
    interiorPath: 'M 94 128 L 226 128 C 226 202, 200 242, 160 242 C 120 242, 94 202, 94 128 Z',
    bodyPath: 'M 90 124 Q 160 137 230 124 C 230 206, 202 248, 160 248 C 118 248, 90 206, 90 124 Z',
    rimEllipse: { cx: 160, cy: 124, rx: 70, ry: 10.5 },
    handlePath: 'M 227 146 C 260 146, 260 208, 217 212',
    saucerPath: 'M 82 252 Q 160 264 238 252',
    leftX: 94,
    rightX: 226,
    topY: 128,
    bottomY: 242,
    capacityMl: 210,
    sheenPath: 'M 104 142 C 106 184, 118 214, 134 232',
  },
  'ceramic-mug': {
    kind: 'ceramic-mug',
    material: 'stoneware',
    interiorPath: 'M 104 106 L 216 106 L 212 238 Q 160 246 108 238 Z',
    bodyPath: 'M 100 102 Q 160 113 220 102 L 215 242 Q 160 252 105 242 Z',
    rimEllipse: { cx: 160, cy: 102, rx: 60, ry: 8.5 },
    handlePath: 'M 218 128 C 254 128, 254 214, 216 214',
    leftX: 104,
    rightX: 216,
    topY: 106,
    bottomY: 238,
    capacityMl: 260,
    sheenPath: 'M 114 118 L 118 230',
  },
  'tall-latte-glass': {
    kind: 'tall-latte-glass',
    material: 'glass',
    interiorPath: 'M 106 62 L 214 62 L 198 220 Q 160 226 122 220 Z',
    bodyPath: 'M 102 58 Q 160 69 218 58 L 200 226 Q 160 232 120 226 Z',
    rimEllipse: { cx: 160, cy: 58, rx: 58, ry: 8.5 },
    handlePath: 'M 212 94 C 248 94, 248 182, 206 182',
    footPath: 'M 148 228 L 172 228 L 190 248 Q 160 254 130 248 Z',
    baseThicknessPath: 'M 122 220 Q 160 226 198 220 L 200 228 Q 160 234 120 228 Z',
    leftX: 106,
    rightX: 214,
    topY: 62,
    bottomY: 220,
    capacityMl: 300,
    sheenPath: 'M 114 76 L 126 212',
  },
  'turkish-cup': {
    kind: 'turkish-cup',
    material: 'ceramic',
    interiorPath: 'M 116 146 L 204 146 C 202 204, 184 238, 160 238 C 136 238, 118 204, 116 146 Z',
    bodyPath: 'M 112 142 Q 160 152 208 142 C 206 208, 186 244, 160 244 C 134 244, 114 208, 112 142 Z',
    rimEllipse: { cx: 160, cy: 142, rx: 48, ry: 7.5 },
    handlePath: 'M 205 158 C 228 158, 228 198, 201 200',
    saucerPath: 'M 98 250 Q 160 262 222 250',
    leftX: 116,
    rightX: 204,
    topY: 146,
    bottomY: 238,
    capacityMl: 95,
    sheenPath: 'M 124 158 C 126 190, 134 214, 144 228',
  },
  'dessert-glass': {
    kind: 'dessert-glass',
    material: 'glass',
    interiorPath: 'M 94 114 L 226 114 C 220 174, 194 208, 160 210 C 126 208, 100 174, 94 114 Z',
    bodyPath: 'M 90 110 Q 160 123 230 110 C 224 178, 196 214, 160 216 C 124 214, 96 178, 90 110 Z',
    rimEllipse: { cx: 160, cy: 110, rx: 70, ry: 10.5 },
    footPath: 'M 152 216 L 168 216 L 170 238 L 194 248 Q 160 254 126 248 L 150 238 Z',
    leftX: 94,
    rightX: 226,
    topY: 114,
    bottomY: 210,
    capacityMl: 160,
    sheenPath: 'M 104 128 C 108 160, 122 184, 138 198',
  },
};

let uidCounter = 0;

export function getVesselCapacityMl(vessel: VesselType): number {
  return VESSEL_SHAPES[vessel].capacityMl;
}

export interface CupRenderOptions {
  readonly vessel: VesselType;
  readonly layers: readonly MixerLayer[];
  readonly beanSelection: BeanSelection;
  readonly locale: Locale;
  readonly activePourId: IngredientId | null;
  readonly lastTapEffect: { readonly id: IngredientId; readonly seq: number } | null;
  readonly targetLineMl: number | null;
  readonly targetMaxMl: number;
  readonly targetInSweetSpot: boolean;
  readonly showSteam: boolean;
}

export class IllustratedCup {
  public readonly el: HTMLElement;
  private readonly svg: SVGSVGElement;
  private readonly clipId: string;
  private readonly clipPathEl: SVGPathElement;
  private readonly underShadow: SVGEllipseElement;
  private readonly vesselBackGroup: SVGGElement;
  private readonly layersGroup: SVGGElement;
  private readonly streamGroup: SVGGElement;
  private readonly decorGroup: SVGGElement;
  private readonly vesselFrontGroup: SVGGElement;
  private readonly targetGroup: SVGGElement;
  private readonly steamGroup: SVGGElement;
  private readonly calloutEl: HTMLDivElement;

  constructor() {
    uidCounter += 1;
    this.clipId = `icup-clip-${uidCounter}`;

    const wrap = document.createElement('div');
    wrap.className = 'icup-stage';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 320 276');
    svg.setAttribute('class', 'icup-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Interactive coffee vessel');

    const defs = document.createElementNS(SVG_NS, 'defs');

    const clipPath = document.createElementNS(SVG_NS, 'clipPath');
    clipPath.id = this.clipId;
    const clipPathEl = document.createElementNS(SVG_NS, 'path');
    clipPath.appendChild(clipPathEl);

    // Ceramic white 3D shading gradient
    const ceramicGrad = this.makeLinearGrad('icup-ceramic-grad', [
      { offset: '0%', color: '#FFFFFF' },
      { offset: '45%', color: '#F7F2EA' },
      { offset: '100%', color: '#E2D6C5' },
    ]);

    // Stoneware mug warm clay gradient
    const stonewareGrad = this.makeLinearGrad('icup-stoneware-grad', [
      { offset: '0%', color: '#EDE0CE' },
      { offset: '55%', color: '#DCC7AC' },
      { offset: '100%', color: '#BFA484' },
    ]);

    // Glass wall tint gradient
    const glassGrad = this.makeLinearGrad('icup-glass-grad', [
      { offset: '0%', color: '#FFFFFF', opacity: '0.45' },
      { offset: '30%', color: '#F9F4EB', opacity: '0.12' },
      { offset: '85%', color: '#E8DAC8', opacity: '0.28' },
      { offset: '100%', color: '#FFFFFF', opacity: '0.42' },
    ]);

    defs.append(clipPath, ceramicGrad, stonewareGrad, glassGrad);
    svg.appendChild(defs);

    const underShadow = document.createElementNS(SVG_NS, 'ellipse');
    underShadow.setAttribute('cx', '160');
    underShadow.setAttribute('cy', '254');
    underShadow.setAttribute('rx', '62');
    underShadow.setAttribute('ry', '10');
    underShadow.setAttribute('fill', '#2A1C13');
    underShadow.setAttribute('fill-opacity', '0.22');

    const vesselBackGroup = document.createElementNS(SVG_NS, 'g');
    const layersGroup = document.createElementNS(SVG_NS, 'g');
    layersGroup.setAttribute('clip-path', `url(#${this.clipId})`);
    const decorGroup = document.createElementNS(SVG_NS, 'g');
    const vesselFrontGroup = document.createElementNS(SVG_NS, 'g');
    const streamGroup = document.createElementNS(SVG_NS, 'g');
    const targetGroup = document.createElementNS(SVG_NS, 'g');
    const steamGroup = document.createElementNS(SVG_NS, 'g');

    svg.append(
      underShadow,
      vesselBackGroup,
      layersGroup,
      decorGroup,
      vesselFrontGroup,
      streamGroup,
      targetGroup,
      steamGroup
    );

    const callout = document.createElement('div');
    callout.className = 'icup-callout';
    callout.hidden = true;

    wrap.append(svg, callout);

    this.el = wrap;
    this.svg = svg;
    this.clipPathEl = clipPathEl;
    this.underShadow = underShadow;
    this.vesselBackGroup = vesselBackGroup;
    this.layersGroup = layersGroup;
    this.decorGroup = decorGroup;
    this.vesselFrontGroup = vesselFrontGroup;
    this.streamGroup = streamGroup;
    this.targetGroup = targetGroup;
    this.steamGroup = steamGroup;
    this.calloutEl = callout;
  }

  private makeLinearGrad(
    id: string,
    stops: Array<{ offset: string; color: string; opacity?: string }>
  ): SVGLinearGradientElement {
    const grad = document.createElementNS(SVG_NS, 'linearGradient');
    grad.id = id;
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '0%');
    for (const s of stops) {
      const stop = document.createElementNS(SVG_NS, 'stop');
      stop.setAttribute('offset', s.offset);
      stop.setAttribute('stop-color', s.color);
      if (s.opacity !== undefined) stop.setAttribute('stop-opacity', s.opacity);
      grad.appendChild(stop);
    }
    return grad;
  }

  public render(opts: CupRenderOptions): void {
    const shape = VESSEL_SHAPES[opts.vessel];
    this.clipPathEl.setAttribute('d', shape.interiorPath);

    this.vesselBackGroup.replaceChildren();
    this.layersGroup.replaceChildren();
    this.decorGroup.replaceChildren();
    this.vesselFrontGroup.replaceChildren();
    this.streamGroup.replaceChildren();
    this.targetGroup.replaceChildren();
    this.steamGroup.replaceChildren();
    this.calloutEl.hidden = true;

    const beanProfile = computeBeanProfile(opts.beanSelection);
    this.renderVesselBack(shape);

    const totalMl = opts.layers.reduce((acc, l) => acc + l.ml, 0);
    const scaleCapacity = Math.max(shape.capacityMl, opts.targetMaxMl, totalMl, 60);
    const interiorH = shape.bottomY - shape.topY;
    const width = shape.rightX - shape.leftX + 12;
    const x = shape.leftX - 6;

    let cursorY = shape.bottomY;

    opts.layers.forEach((layer) => {
      const spec = INGREDIENT_BY_ID[layer.ingredientId];
      const rawRatio = layer.ml / scaleCapacity;
      const layerHeight = Math.max(4, rawRatio * interiorH * 0.88);
      const topY = Math.max(shape.topY, cursorY - layerHeight);
      const actualH = cursorY - topY;
      const fillHex = spec.isRoastTinted ? beanProfile.liquidColorHex : spec.fillHex;

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'icup-layer');
      g.setAttribute('tabindex', '0');

      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(topY));
      rect.setAttribute('width', String(width));
      rect.setAttribute('height', String(actualH + 1));
      rect.setAttribute('fill', fillHex);
      if (spec.texture === 'water' || spec.texture === 'sparkling') {
        rect.setAttribute('fill-opacity', '0.72');
      }
      g.appendChild(rect);

      // Meniscus ellipse at top of layer for depth
      if (actualH >= 4) {
        const rx = (shape.rightX - shape.leftX) * 0.52;
        const meniscus = document.createElementNS(SVG_NS, 'ellipse');
        meniscus.setAttribute('cx', '160');
        meniscus.setAttribute('cy', String(topY));
        meniscus.setAttribute('rx', String(rx));
        meniscus.setAttribute('ry', '4.2');
        meniscus.setAttribute('fill', spec.highlightHex);
        meniscus.setAttribute('fill-opacity', '0.45');
        g.appendChild(meniscus);
      }

      this.appendLayerTextures(
        g,
        spec.id,
        spec.texture,
        x,
        topY,
        width,
        actualH,
        beanProfile.cremaColorHex
      );

      // Hover / focus callout
      const show = () => {
        const yPct = ((topY + actualH * 0.5) / 276) * 100;
        this.calloutEl.textContent = `${spec.label[opts.locale]} · ${Math.round(layer.ml)} ml`;
        this.calloutEl.style.top = `${Math.max(12, Math.min(82, yPct))}%`;
        this.calloutEl.hidden = false;
      };
      const hide = () => {
        this.calloutEl.hidden = true;
      };
      g.addEventListener('mouseenter', show);
      g.addEventListener('mouseleave', hide);
      g.addEventListener('focus', show);
      g.addEventListener('blur', hide);

      this.layersGroup.appendChild(g);
      cursorY = topY;
    });

    this.renderVesselFront(shape);

    // Live pouring vessel + stream while holding
    if (opts.activePourId) {
      const pourSpec = INGREDIENT_BY_ID[opts.activePourId];
      const streamColor = pourSpec.isRoastTinted
        ? beanProfile.liquidColorHex
        : pourSpec.fillHex;
      this.renderPourVesselAndStream(
        opts.activePourId,
        streamColor,
        pourSpec.highlightHex,
        Math.min(cursorY, shape.bottomY - 4)
      );
    } else if (opts.lastTapEffect) {
      this.renderTapDropEffect(
        opts.lastTapEffect.id,
        Math.min(cursorY, shape.bottomY - 6)
      );
    }

    // Target gauge line (Guided mode)
    if (opts.targetLineMl !== null && opts.targetLineMl > 0) {
      const targetRatio = Math.min(0.92, (opts.targetLineMl / scaleCapacity) * 0.88);
      const targetY = Math.max(shape.topY + 4, shape.bottomY - targetRatio * interiorH);
      this.renderTargetLine(shape.rightX + 8, targetY, opts.targetInSweetSpot);
    }

    // Gentle rising steam for hot drinks
    if (opts.showSteam && opts.layers.length > 0) {
      this.renderSteam(shape.topY);
    }
  }

  private renderVesselBack(shape: VesselShape): void {
    this.underShadow.setAttribute('rx', shape.kind === 'shot-glass' ? '44' : '64');

    if (shape.saucerPath) {
      const saucer = document.createElementNS(SVG_NS, 'path');
      saucer.setAttribute('d', shape.saucerPath);
      saucer.setAttribute('fill', 'none');
      saucer.setAttribute('stroke', '#D6C6B4');
      saucer.setAttribute('stroke-width', '5');
      saucer.setAttribute('stroke-linecap', 'round');
      this.vesselBackGroup.appendChild(saucer);
    }

    if (shape.footPath) {
      const foot = document.createElementNS(SVG_NS, 'path');
      foot.setAttribute('d', shape.footPath);
      foot.setAttribute('fill', 'url(#icup-glass-grad)');
      foot.setAttribute('stroke', '#3C2A1E');
      foot.setAttribute('stroke-opacity', '0.5');
      foot.setAttribute('stroke-width', '1.8');
      foot.setAttribute('stroke-linejoin', 'round');
      this.vesselBackGroup.appendChild(foot);
    }

    if (shape.handlePath) {
      const handleOuter = document.createElementNS(SVG_NS, 'path');
      handleOuter.setAttribute('d', shape.handlePath);
      handleOuter.setAttribute('fill', 'none');
      handleOuter.setAttribute(
        'stroke',
        shape.material === 'glass'
          ? 'rgba(60, 42, 30, 0.45)'
          : shape.material === 'stoneware'
          ? '#C8B093'
          : '#EAE0D2'
      );
      handleOuter.setAttribute('stroke-width', shape.material === 'glass' ? '7' : '11');
      handleOuter.setAttribute('stroke-linecap', 'round');

      const handleHighlight = document.createElementNS(SVG_NS, 'path');
      handleHighlight.setAttribute('d', shape.handlePath);
      handleHighlight.setAttribute('fill', 'none');
      handleHighlight.setAttribute('stroke', '#FFFFFF');
      handleHighlight.setAttribute('stroke-opacity', shape.material === 'glass' ? '0.55' : '0.65');
      handleHighlight.setAttribute('stroke-width', '3');
      handleHighlight.setAttribute('stroke-linecap', 'round');

      this.vesselBackGroup.append(handleOuter, handleHighlight);
    }

    // Back body fill
    const backBody = document.createElementNS(SVG_NS, 'path');
    backBody.setAttribute('d', shape.bodyPath);
    backBody.setAttribute(
      'fill',
      shape.material === 'ceramic'
        ? 'url(#icup-ceramic-grad)'
        : shape.material === 'stoneware'
        ? 'url(#icup-stoneware-grad)'
        : 'url(#icup-glass-grad)'
    );
    this.vesselBackGroup.appendChild(backBody);

    // Stoneware subtle speckles
    if (shape.material === 'stoneware') {
      for (let i = 0; i < 16; i++) {
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', String(112 + ((i * 29) % 94)));
        dot.setAttribute('cy', String(122 + ((i * 37) % 110)));
        dot.setAttribute('r', i % 3 === 0 ? '1.3' : '0.8');
        dot.setAttribute('fill', '#6F5541');
        dot.setAttribute('fill-opacity', '0.28');
        this.vesselBackGroup.appendChild(dot);
      }
    }

    // Inner cup opening rim ellipse (gives 3D top depth)
    const rimBack = document.createElementNS(SVG_NS, 'ellipse');
    rimBack.setAttribute('cx', String(shape.rimEllipse.cx));
    rimBack.setAttribute('cy', String(shape.rimEllipse.cy));
    rimBack.setAttribute('rx', String(shape.rimEllipse.rx));
    rimBack.setAttribute('ry', String(shape.rimEllipse.ry));
    rimBack.setAttribute(
      'fill',
      shape.material === 'ceramic'
        ? '#EDE4D7'
        : shape.material === 'stoneware'
        ? '#B89E7E'
        : 'rgba(255, 253, 249, 0.35)'
    );
    this.vesselBackGroup.appendChild(rimBack);
  }

  private renderVesselFront(shape: VesselShape): void {
    // Translucent glass wall glaze over liquids for glass vessels
    if (shape.material === 'glass') {
      const glassOverlay = document.createElementNS(SVG_NS, 'path');
      glassOverlay.setAttribute('d', shape.bodyPath);
      glassOverlay.setAttribute('fill', 'url(#icup-glass-grad)');
      glassOverlay.setAttribute('pointer-events', 'none');
      this.vesselFrontGroup.appendChild(glassOverlay);

      if (shape.baseThicknessPath) {
        const baseGlass = document.createElementNS(SVG_NS, 'path');
        baseGlass.setAttribute('d', shape.baseThicknessPath);
        baseGlass.setAttribute('fill', '#FFFFFF');
        baseGlass.setAttribute('fill-opacity', '0.45');
        baseGlass.setAttribute('pointer-events', 'none');
        this.vesselFrontGroup.appendChild(baseGlass);
      }
    } else {
      // Ceramic / stoneware rim lip on top of liquid stack for opaque mugs/cups
      const rimFront = document.createElementNS(SVG_NS, 'ellipse');
      rimFront.setAttribute('cx', String(shape.rimEllipse.cx));
      rimFront.setAttribute('cy', String(shape.rimEllipse.cy));
      rimFront.setAttribute('rx', String(shape.rimEllipse.rx));
      rimFront.setAttribute('ry', String(shape.rimEllipse.ry));
      rimFront.setAttribute('fill', 'none');
      rimFront.setAttribute(
        'stroke',
        shape.kind === 'turkish-cup' ? '#C4914B' : shape.material === 'stoneware' ? '#8E6D50' : '#DFD4C5'
      );
      rimFront.setAttribute('stroke-width', '3');
      rimFront.setAttribute('pointer-events', 'none');
      this.vesselFrontGroup.appendChild(rimFront);
    }

    // Crisp outer silhouette stroke
    const outline = document.createElementNS(SVG_NS, 'path');
    outline.setAttribute('d', shape.bodyPath);
    outline.setAttribute('fill', 'none');
    outline.setAttribute('stroke', shape.material === 'glass' ? 'rgba(42, 28, 19, 0.55)' : '#3B281C');
    outline.setAttribute('stroke-width', '2');
    outline.setAttribute('stroke-linejoin', 'round');
    outline.setAttribute('pointer-events', 'none');
    this.vesselFrontGroup.appendChild(outline);

    // Specular highlight reflection
    const sheen = document.createElementNS(SVG_NS, 'path');
    sheen.setAttribute('d', shape.sheenPath);
    sheen.setAttribute('fill', 'none');
    sheen.setAttribute('stroke', '#FFFFFF');
    sheen.setAttribute('stroke-width', shape.material === 'glass' ? '4.5' : '5');
    sheen.setAttribute('stroke-opacity', shape.material === 'glass' ? '0.48' : '0.35');
    sheen.setAttribute('stroke-linecap', 'round');
    sheen.setAttribute('pointer-events', 'none');
    this.vesselFrontGroup.appendChild(sheen);
  }

  private renderPourVesselAndStream(
    id: IngredientId,
    fillHex: string,
    highlightHex: string,
    surfaceY: number
  ): void {
    const spec = INGREDIENT_BY_ID[id];
    const vesselGroup = document.createElementNS(SVG_NS, 'g');
    vesselGroup.setAttribute('class', 'icup-pour-vessel');

    if (id === 'espresso' || id === 'ristretto' || id === 'lungo') {
      // Portafilter head + handle pouring into cup
      vesselGroup.setAttribute('transform', 'translate(132 4)');
      vesselGroup.innerHTML = `
        <rect x="4" y="6" width="48" height="15" rx="4" fill="#3B281C" stroke="#2A1C13" stroke-width="1.6"/>
        <rect x="52" y="10" width="54" height="7" rx="3.5" fill="#2A1C13"/>
        <path d="M 22 21 L 34 21 L 31 30 L 25 30 Z" fill="#826958"/>
      `;
    } else if (spec.group === 'milk') {
      // Tilted stainless steel milk pitcher
      vesselGroup.setAttribute('transform', 'translate(178 2) rotate(-32)');
      vesselGroup.innerHTML = `
        <path d="M 0 10 L 34 6 L 40 42 L 6 42 Z" fill="#EAE4DC" stroke="#3B281C" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M 0 14 L -13 10 L -2 22" fill="#EAE4DC" stroke="#3B281C" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M 38 14 C 50 14, 50 32, 39 34" fill="none" stroke="#3B281C" stroke-width="2.2" stroke-linecap="round"/>
      `;
    } else if (spec.group === 'syrup') {
      // Squeeze/syrup bottle tilted
      vesselGroup.setAttribute('transform', 'translate(172 2) rotate(-26)');
      vesselGroup.innerHTML = `
        <rect x="0" y="14" width="22" height="34" rx="5" fill="${fillHex}" stroke="#3B281C" stroke-width="1.8"/>
        <path d="M 7 14 L 15 14 L 13 3 L 9 3 Z" fill="#2A1C13"/>
      `;
    } else {
      // Gooseneck pouring kettle
      vesselGroup.setAttribute('transform', 'translate(182 4) rotate(-26)');
      vesselGroup.innerHTML = `
        <path d="M 0 14 L 36 14 L 40 42 L 4 42 Z" fill="#4A3527" stroke="#2A1C13" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M 0 24 Q -18 18 -24 8" fill="none" stroke="#2A1C13" stroke-width="3" stroke-linecap="round"/>
        <rect x="8" y="9" width="20" height="5" rx="2.5" fill="#2A1C13"/>
      `;
    }

    const stream = document.createElementNS(SVG_NS, 'path');
    stream.setAttribute('d', `M 160 32 Q 158 65 160 ${Math.max(36, surfaceY)}`);
    stream.setAttribute('fill', 'none');
    stream.setAttribute('stroke', fillHex);
    stream.setAttribute('stroke-width', '7');
    stream.setAttribute('stroke-linecap', 'round');
    stream.setAttribute('class', 'icup-stream-flow');

    const streamInner = document.createElementNS(SVG_NS, 'path');
    streamInner.setAttribute('d', `M 160 32 Q 159 65 160 ${Math.max(36, surfaceY)}`);
    streamInner.setAttribute('fill', 'none');
    streamInner.setAttribute('stroke', highlightHex);
    streamInner.setAttribute('stroke-opacity', '0.55');
    streamInner.setAttribute('stroke-width', '2');
    streamInner.setAttribute('stroke-linecap', 'round');

    const ripple = document.createElementNS(SVG_NS, 'ellipse');
    ripple.setAttribute('cx', '160');
    ripple.setAttribute('cy', String(surfaceY));
    ripple.setAttribute('rx', '18');
    ripple.setAttribute('ry', '4');
    ripple.setAttribute('fill', 'none');
    ripple.setAttribute('stroke', highlightHex);
    ripple.setAttribute('stroke-width', '1.8');
    ripple.setAttribute('class', 'icup-ripple');

    this.streamGroup.append(vesselGroup, stream, streamInner, ripple);
  }

  private renderTapDropEffect(id: IngredientId, surfaceY: number): void {
    const spec = INGREDIENT_BY_ID[id];
    const dropGroup = document.createElementNS(SVG_NS, 'g');
    dropGroup.setAttribute('class', 'icup-tap-drop');

    if (spec.texture === 'ice') {
      dropGroup.innerHTML = `
        <rect x="148" y="${Math.max(24, surfaceY - 26)}" width="22" height="19" rx="4" fill="#F4FAFD" stroke="#9ECAE0" stroke-width="1.5" transform="rotate(-14 159 ${Math.max(33, surfaceY - 16)})"/>
        <ellipse cx="160" cy="${surfaceY}" rx="20" ry="4.5" fill="none" stroke="#B8D8E8" stroke-width="1.8"/>
      `;
    } else {
      dropGroup.innerHTML = `
        <circle cx="160" cy="${Math.max(28, surfaceY - 16)}" r="8" fill="${spec.fillHex}" stroke="${spec.highlightHex}" stroke-width="1.5"/>
        <ellipse cx="160" cy="${surfaceY}" rx="18" ry="4" fill="none" stroke="${spec.highlightHex}" stroke-width="1.8"/>
      `;
    }

    this.streamGroup.appendChild(dropGroup);
  }

  private renderTargetLine(anchorX: number, targetY: number, inSweetSpot: boolean): void {
    const color = inSweetSpot ? '#4C7A57' : '#C26430';

    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', String(anchorX - 14));
    line.setAttribute('y1', String(targetY));
    line.setAttribute('x2', String(anchorX + 28));
    line.setAttribute('y2', String(targetY));
    line.setAttribute('stroke', color);
    line.setAttribute('stroke-width', inSweetSpot ? '2.4' : '1.8');
    line.setAttribute('stroke-dasharray', inSweetSpot ? 'none' : '4 3');

    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', String(anchorX + 28));
    dot.setAttribute('cy', String(targetY));
    dot.setAttribute('r', inSweetSpot ? '5' : '4');
    dot.setAttribute('fill', color);

    this.targetGroup.append(line, dot);
  }

  private renderSteam(topY: number): void {
    const startY = Math.max(38, topY - 10);
    const paths = [
      `M 142 ${startY} C 136 ${startY - 14}, 148 ${startY - 26}, 142 ${startY - 40}`,
      `M 160 ${startY - 4} C 166 ${startY - 18}, 154 ${startY - 30}, 160 ${startY - 46}`,
      `M 178 ${startY} C 172 ${startY - 14}, 184 ${startY - 24}, 178 ${startY - 38}`,
    ];
    paths.forEach((d, idx) => {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', '#826958');
      p.setAttribute('stroke-width', '1.8');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('class', `icup-steam icup-steam-${idx + 1}`);
      this.steamGroup.appendChild(p);
    });
  }

  private appendLayerTextures(
    group: SVGGElement,
    id: IngredientId,
    texture: string,
    x: number,
    topY: number,
    width: number,
    height: number,
    cremaColorHex: string
  ): void {
    if (texture === 'espresso') {
      const cremaH = Math.min(6, Math.max(2.5, height * 0.16));
      const crema = document.createElementNS(SVG_NS, 'rect');
      crema.setAttribute('x', String(x));
      crema.setAttribute('y', String(topY));
      crema.setAttribute('width', String(width));
      crema.setAttribute('height', String(cremaH));
      crema.setAttribute('fill', cremaColorHex);
      group.appendChild(crema);
      return;
    }

    if (texture === 'ice') {
      const count = Math.max(2, Math.min(5, Math.floor(height / 13)));
      for (let i = 0; i < count; i++) {
        const cx = x + 16 + ((i * 25) % Math.max(24, width - 44));
        const cy = topY + 4 + ((i * 11) % Math.max(6, height - 18));
        const cube = document.createElementNS(SVG_NS, 'rect');
        cube.setAttribute('x', String(cx));
        cube.setAttribute('y', String(cy));
        cube.setAttribute('width', '18');
        cube.setAttribute('height', '15');
        cube.setAttribute('rx', '4');
        cube.setAttribute('fill', '#F4FAFD');
        cube.setAttribute('fill-opacity', '0.8');
        cube.setAttribute('stroke', '#B8D8E8');
        cube.setAttribute('stroke-width', '1.2');
        cube.setAttribute('transform', `rotate(${(i % 2 === 0 ? 1 : -1) * 10} ${cx + 9} ${cy + 7})`);
        group.appendChild(cube);
      }
      return;
    }

    if (texture === 'sparkling') {
      for (let i = 0; i < 9; i++) {
        const b = document.createElementNS(SVG_NS, 'circle');
        b.setAttribute('cx', String(x + 18 + ((i * 19) % Math.max(20, width - 32))));
        b.setAttribute('cy', String(topY + 6 + ((i * 13) % Math.max(8, height - 10))));
        b.setAttribute('r', String(1.5 + (i % 2)));
        b.setAttribute('fill', '#FFFFFF');
        b.setAttribute('fill-opacity', '0.82');
        group.appendChild(b);
      }
      return;
    }

    if (texture === 'whipped') {
      const midX = 160;
      const domeHalfW = Math.min(width * 0.34, 38);
      const dome = document.createElementNS(SVG_NS, 'path');
      dome.setAttribute(
        'd',
        `M ${midX - domeHalfW} ${topY + 2} Q ${midX - domeHalfW * 0.55} ${topY - 15} ${midX} ${topY - 22} Q ${midX + domeHalfW * 0.55} ${topY - 14} ${midX + domeHalfW} ${topY + 2} Z`
      );
      dome.setAttribute('fill', '#FFFDF8');
      dome.setAttribute('stroke', '#DDD0C0');
      dome.setAttribute('stroke-width', '1.4');
      this.decorGroup.appendChild(dome);
      return;
    }

    if (texture === 'gelato') {
      const scoop = document.createElementNS(SVG_NS, 'circle');
      scoop.setAttribute('cx', '160');
      scoop.setAttribute('cy', String(topY + Math.min(20, height * 0.45)));
      scoop.setAttribute('r', String(Math.min(22, height * 0.5)));
      scoop.setAttribute('fill', '#FFF6DF');
      scoop.setAttribute('stroke', '#E3D5C3');
      scoop.setAttribute('stroke-width', '1.3');
      group.appendChild(scoop);
      return;
    }

    if (texture === 'sediment') {
      for (let i = 0; i < 12; i++) {
        const grain = document.createElementNS(SVG_NS, 'circle');
        grain.setAttribute('cx', String(x + 14 + ((i * 19) % Math.max(20, width - 26))));
        grain.setAttribute('cy', String(topY + 3 + ((i * 5) % Math.max(4, height - 5))));
        grain.setAttribute('r', '1.1');
        grain.setAttribute('fill', '#3D2216');
        group.appendChild(grain);
      }
      return;
    }

    if (id === 'caramel-drizzle') {
      const wave = document.createElementNS(SVG_NS, 'path');
      wave.setAttribute(
        'd',
        `M ${x + 16} ${topY + height * 0.5} Q 140 ${topY - 3} 160 ${topY + height * 0.5} T ${x + width - 16} ${topY + height * 0.45}`
      );
      wave.setAttribute('fill', 'none');
      wave.setAttribute('stroke', '#B8621B');
      wave.setAttribute('stroke-width', '3.2');
      wave.setAttribute('stroke-linecap', 'round');
      group.appendChild(wave);
    }
  }

  public dispose(): void {
    this.svg.remove();
    this.el.remove();
  }
}
