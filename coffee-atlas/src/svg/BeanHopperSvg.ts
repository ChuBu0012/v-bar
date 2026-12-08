import type { ComputedBeanProfile } from '../data/schema';

const SVG_NS = 'http://www.w3.org/2000/svg';

export class BeanHopperSvg {
  public readonly el: SVGSVGElement;
  private readonly beanEllipses: SVGEllipseElement[] = [];
  private readonly beanCreases: SVGPathElement[] = [];

  constructor() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 110 132');
    svg.setAttribute('class', 'hopper-svg');
    svg.setAttribute('aria-hidden', 'true');

    // Hopper pedestal & grinder collar
    const collar = document.createElementNS(SVG_NS, 'path');
    collar.setAttribute('d', 'M 34 94 L 76 94 L 82 116 L 28 116 Z');
    collar.setAttribute('fill', '#3B281C');
    collar.setAttribute('stroke', '#2A1C13');
    collar.setAttribute('stroke-width', '1.8');
    collar.setAttribute('stroke-linejoin', 'round');

    const basePlate = document.createElementNS(SVG_NS, 'rect');
    basePlate.setAttribute('x', '22');
    basePlate.setAttribute('y', '116');
    basePlate.setAttribute('width', '66');
    basePlate.setAttribute('height', '9');
    basePlate.setAttribute('rx', '4');
    basePlate.setAttribute('fill', '#2A1C13');

    // Clear acrylic funnel body
    const funnel = document.createElementNS(SVG_NS, 'path');
    funnel.setAttribute('d', 'M 14 22 L 96 22 L 76 94 L 34 94 Z');
    funnel.setAttribute('fill', 'rgba(255, 253, 249, 0.55)');
    funnel.setAttribute('stroke', '#3B281C');
    funnel.setAttribute('stroke-width', '2');
    funnel.setAttribute('stroke-linejoin', 'round');

    // Clustered beans inside hopper
    const beanPositions = [
      { cx: 40, cy: 76, rot: -24 },
      { cx: 56, cy: 78, rot: 18 },
      { cx: 68, cy: 74, rot: -10 },
      { cx: 34, cy: 62, rot: 22 },
      { cx: 48, cy: 60, rot: -18 },
      { cx: 64, cy: 61, rot: 28 },
      { cx: 74, cy: 58, rot: -32 },
      { cx: 41, cy: 46, rot: 12 },
      { cx: 57, cy: 46, rot: -26 },
      { cx: 70, cy: 45, rot: 16 },
    ];

    const beansGroup = document.createElementNS(SVG_NS, 'g');
    for (const pos of beanPositions) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('transform', `translate(${pos.cx} ${pos.cy}) rotate(${pos.rot})`);

      const body = document.createElementNS(SVG_NS, 'ellipse');
      body.setAttribute('cx', '0');
      body.setAttribute('cy', '0');
      body.setAttribute('rx', '8.5');
      body.setAttribute('ry', '11.5');
      body.setAttribute('stroke', '#2A1C13');
      body.setAttribute('stroke-width', '1.3');

      const crease = document.createElementNS(SVG_NS, 'path');
      crease.setAttribute('d', 'M 0 -9 C 2 -3, -2 3, 0 9');
      crease.setAttribute('fill', 'none');
      crease.setAttribute('stroke-width', '1.4');
      crease.setAttribute('stroke-linecap', 'round');

      g.append(body, crease);
      beansGroup.appendChild(g);
      this.beanEllipses.push(body);
      this.beanCreases.push(crease);
    }

    // Lid on top of hopper
    const lid = document.createElementNS(SVG_NS, 'rect');
    lid.setAttribute('x', '10');
    lid.setAttribute('y', '14');
    lid.setAttribute('width', '90');
    lid.setAttribute('height', '9');
    lid.setAttribute('rx', '4.5');
    lid.setAttribute('fill', '#2A1C13');

    const knob = document.createElementNS(SVG_NS, 'rect');
    knob.setAttribute('x', '46');
    knob.setAttribute('y', '7');
    knob.setAttribute('width', '18');
    knob.setAttribute('height', '7');
    knob.setAttribute('rx', '3');
    knob.setAttribute('fill', '#C26430');

    // Acrylic vertical sheen
    const sheen = document.createElementNS(SVG_NS, 'line');
    sheen.setAttribute('x1', '22');
    sheen.setAttribute('y1', '30');
    sheen.setAttribute('x2', '36');
    sheen.setAttribute('y2', '86');
    sheen.setAttribute('stroke', '#FFFFFF');
    sheen.setAttribute('stroke-width', '3');
    sheen.setAttribute('stroke-opacity', '0.5');
    sheen.setAttribute('stroke-linecap', 'round');

    svg.append(basePlate, collar, funnel, beansGroup, sheen, lid, knob);
    this.el = svg;
  }

  public update(profile: ComputedBeanProfile): void {
    const { roast } = profile;
    for (const el of this.beanEllipses) {
      el.setAttribute('fill', roast.beanFillHex);
    }
    for (const crease of this.beanCreases) {
      crease.setAttribute('stroke', roast.creaseHex);
    }
  }

  public dispose(): void {
    this.el.remove();
  }
}
