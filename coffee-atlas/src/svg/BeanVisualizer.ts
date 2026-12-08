import gsap from 'gsap';
import type { BeanShapeKind, ComputedBeanProfile } from '../data/schema';

const SVG_NS = 'http://www.w3.org/2000/svg';

function getBeanBodyPath(shape: BeanShapeKind): string {
  switch (shape) {
    case 'oval-elongated':
      return 'M 0 -52 C 30 -52, 40 -22, 40 0 C 40 24, 30 52, 0 52 C -30 52, -40 24, -40 0 C -40 -22, -30 -52, 0 -52 Z';
    case 'round-compact':
      return 'M 0 -42 C 29 -42, 40 -20, 40 0 C 40 21, 29 42, 0 42 C -29 42, -40 21, -40 0 C -40 -20, -29 -42, 0 -42 Z';
    case 'almond-asymmetrical':
      return 'M 2 -60 C 31 -56, 44 -26, 40 4 C 37 32, 22 57, -2 59 C -26 57, -41 28, -40 -2 C -39 -34, -21 -62, 2 -60 Z';
    case 'teardrop-irregular':
      return 'M 0 -48 C 25 -46, 36 -20, 37 4 C 38 28, 23 47, 0 47 C -23 47, -37 28, -36 4 C -35 -20, -24 -47, 0 -48 Z';
  }
}

export class BeanVisualizer {
  public readonly el: HTMLElement;
  private readonly svg: SVGSVGElement;
  private readonly beanGroup: SVGGElement;
  private readonly bodyPath: SVGPathElement;
  private readonly innerRimPath: SVGPathElement;
  private readonly creasePath: SVGPathElement;
  private readonly oilSheen: SVGEllipseElement;
  private readonly gradStopStart: SVGStopElement;
  private readonly gradStopEnd: SVGStopElement;
  private readonly shadowEllipse: SVGEllipseElement;
  private readonly ringText: SVGTextElement;
  private readonly reducedMotionQuery: MediaQueryList;
  private activeTween: gsap.core.Tween | null = null;

  constructor() {
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const container = document.createElement('div');
    container.className = 'bean-stage-canvas';

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 280 280');
    svg.setAttribute('class', 'bean-svg');
    svg.setAttribute('aria-hidden', 'true');

    const defs = document.createElementNS(SVG_NS, 'defs');

    const grad = document.createElementNS(SVG_NS, 'radialGradient');
    grad.id = 'beanBodyGradient';
    grad.setAttribute('cx', '35%');
    grad.setAttribute('cy', '30%');
    grad.setAttribute('r', '72%');

    const stopStart = document.createElementNS(SVG_NS, 'stop');
    stopStart.setAttribute('offset', '0%');
    stopStart.setAttribute('stop-color', '#C48B5B');

    const stopEnd = document.createElementNS(SVG_NS, 'stop');
    stopEnd.setAttribute('offset', '100%');
    stopEnd.setAttribute('stop-color', '#7A4624');

    grad.append(stopStart, stopEnd);

    const sheenGrad = document.createElementNS(SVG_NS, 'linearGradient');
    sheenGrad.id = 'beanOilSheenGrad';
    sheenGrad.setAttribute('x1', '0%');
    sheenGrad.setAttribute('y1', '0%');
    sheenGrad.setAttribute('x2', '100%');
    sheenGrad.setAttribute('y2', '100%');
    const s1 = document.createElementNS(SVG_NS, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#FFF9EE');
    s1.setAttribute('stop-opacity', '0.58');
    const s2 = document.createElementNS(SVG_NS, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#FFF9EE');
    s2.setAttribute('stop-opacity', '0');
    sheenGrad.append(s1, s2);

    defs.append(grad, sheenGrad);
    svg.appendChild(defs);

    // Minimalist meridian calibration rings
    const outerRing = document.createElementNS(SVG_NS, 'circle');
    outerRing.setAttribute('cx', '140');
    outerRing.setAttribute('cy', '140');
    outerRing.setAttribute('r', '106');
    outerRing.setAttribute('fill', 'none');
    outerRing.setAttribute('stroke', '#E3D5C3');
    outerRing.setAttribute('stroke-width', '1');
    outerRing.setAttribute('stroke-dasharray', '3 5');

    const innerRing = document.createElementNS(SVG_NS, 'circle');
    innerRing.setAttribute('cx', '140');
    innerRing.setAttribute('cy', '140');
    innerRing.setAttribute('r', '86');
    innerRing.setAttribute('fill', '#FFFDF9');
    innerRing.setAttribute('fill-opacity', '0.55');
    innerRing.setAttribute('stroke', '#EADFD1');
    innerRing.setAttribute('stroke-width', '1');

    const shadowEllipse = document.createElementNS(SVG_NS, 'ellipse');
    shadowEllipse.setAttribute('cx', '140');
    shadowEllipse.setAttribute('cy', '208');
    shadowEllipse.setAttribute('rx', '40');
    shadowEllipse.setAttribute('ry', '9');
    shadowEllipse.setAttribute('fill', '#2A1C13');
    shadowEllipse.setAttribute('fill-opacity', '0.09');

    const ringText = document.createElementNS(SVG_NS, 'text');
    ringText.setAttribute('x', '140');
    ringText.setAttribute('y', '264');
    ringText.setAttribute('text-anchor', 'middle');
    ringText.setAttribute('class', 'bean-stage-caption');

    const beanGroup = document.createElementNS(SVG_NS, 'g');
    beanGroup.setAttribute('transform', 'translate(140 136) rotate(-14) scale(1)');

    const bodyPath = document.createElementNS(SVG_NS, 'path');
    bodyPath.setAttribute('fill', 'url(#beanBodyGradient)');
    bodyPath.setAttribute('stroke', '#2A1C13');
    bodyPath.setAttribute('stroke-width', '2.2');
    bodyPath.setAttribute('stroke-linejoin', 'round');

    const innerRimPath = document.createElementNS(SVG_NS, 'path');
    innerRimPath.setAttribute('fill', 'none');
    innerRimPath.setAttribute('stroke', '#FFFDF9');
    innerRimPath.setAttribute('stroke-opacity', '0.16');
    innerRimPath.setAttribute('stroke-width', '1.5');
    innerRimPath.setAttribute('transform', 'scale(0.88)');

    const creasePath = document.createElementNS(SVG_NS, 'path');
    creasePath.setAttribute('fill', 'none');
    creasePath.setAttribute('stroke-width', '3.4');
    creasePath.setAttribute('stroke-linecap', 'round');

    const oilSheen = document.createElementNS(SVG_NS, 'ellipse');
    oilSheen.setAttribute('cx', '-14');
    oilSheen.setAttribute('cy', '-18');
    oilSheen.setAttribute('rx', '12');
    oilSheen.setAttribute('ry', '22');
    oilSheen.setAttribute('transform', 'rotate(12 -14 -18)');
    oilSheen.setAttribute('fill', 'url(#beanOilSheenGrad)');
    oilSheen.setAttribute('opacity', '0');

    beanGroup.append(bodyPath, innerRimPath, creasePath, oilSheen);
    svg.append(outerRing, innerRing, shadowEllipse, beanGroup, ringText);
    container.appendChild(svg);

    this.el = container;
    this.svg = svg;
    this.beanGroup = beanGroup;
    this.bodyPath = bodyPath;
    this.innerRimPath = innerRimPath;
    this.creasePath = creasePath;
    this.oilSheen = oilSheen;
    this.gradStopStart = stopStart;
    this.gradStopEnd = stopEnd;
    this.shadowEllipse = shadowEllipse;
    this.ringText = ringText;
  }

  public update(profile: ComputedBeanProfile): void {
    const { species, roast } = profile;
    const d = getBeanBodyPath(species.shape);

    this.bodyPath.setAttribute('d', d);
    this.innerRimPath.setAttribute('d', d);
    this.creasePath.setAttribute('d', species.centerCutPath);
    this.creasePath.setAttribute('stroke', roast.creaseHex);

    this.gradStopStart.setAttribute('stop-color', roast.beanHighlightHex);
    this.gradStopEnd.setAttribute('stop-color', roast.beanFillHex);
    this.oilSheen.setAttribute('opacity', String(roast.oilSheenOpacity));

    const totalScale = Number((species.aspectRatio.scale * roast.beanScaleBoost).toFixed(3));
    this.shadowEllipse.setAttribute('rx', String(Math.round(38 * totalScale)));
    this.ringText.textContent = `${species.scientificName} · ${roast.tempRangeC[0]}–${roast.tempRangeC[1]} °C`;

    this.activeTween?.kill();
    if (this.reducedMotionQuery.matches) {
      this.beanGroup.setAttribute('transform', `translate(140 136) rotate(-14) scale(${totalScale})`);
      return;
    }

    const fromScale = Math.max(0.86, totalScale * 0.94);
    gsap.set(this.beanGroup, {
      attr: { transform: `translate(140 136) rotate(-14) scale(${fromScale})` },
    });
    this.activeTween = gsap.to(this.beanGroup, {
      attr: { transform: `translate(140 136) rotate(-14) scale(${totalScale})` },
      duration: 0.42,
      ease: 'power3.out',
    });
  }

  public dispose(): void {
    this.activeTween?.kill();
    this.svg.remove();
    this.el.remove();
  }
}
