import { BEAN_SPECIES_LIST, PROCESS_METHODS_LIST, ROAST_LEVELS_LIST } from '../data/beans';
import { pickText, t } from '../data/i18n';
import type {
  AppState,
  BeanSelection,
  BeanSpeciesId,
  ProcessMethodId,
  RoastLevelId,
  SensoryProfile,
} from '../data/schema';
import { computeBeanProfile } from '../engine/beanSolver';
import { BeanVisualizer } from '../svg/BeanVisualizer';

export interface BeanRoastPopoverCallbacks {
  onClose: () => void;
  onChangeBean: (next: Partial<BeanSelection>) => void;
}

const AXES: readonly {
  key: keyof SensoryProfile;
  labelKey: 'axis.acidity' | 'axis.sweetness' | 'axis.body' | 'axis.bitterness';
  variant: string;
}[] = [
  { key: 'acidity', labelKey: 'axis.acidity', variant: 'is-gold' },
  { key: 'sweetness', labelKey: 'axis.sweetness', variant: '' },
  { key: 'body', labelKey: 'axis.body', variant: 'is-cocoa' },
  { key: 'bitterness', labelKey: 'axis.bitterness', variant: 'is-cocoa' },
];

export class BeanRoastPopover {
  public readonly el: HTMLElement;
  private readonly beanVisualizer: BeanVisualizer;
  private readonly titleEl: HTMLHeadingElement;
  private readonly summaryEl: HTMLParagraphElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly speciesHeadingEl: HTMLHeadingElement;
  private readonly processHeadingEl: HTMLHeadingElement;
  private readonly roastHeadingEl: HTMLHeadingElement;
  private readonly roastSliderEl: HTMLInputElement;
  private readonly roastCueEl: HTMLDivElement;
  private readonly sensoryHeadingEl: HTMLHeadingElement;
  private readonly metersEl: HTMLDivElement;
  private readonly notesRowEl: HTMLDivElement;

  private readonly speciesBtns = new Map<BeanSpeciesId, HTMLButtonElement>();
  private readonly processBtns = new Map<ProcessMethodId, HTMLButtonElement>();
  private readonly cleanups: Array<() => void> = [];

  constructor(callbacks: BeanRoastPopoverCallbacks) {
    this.beanVisualizer = new BeanVisualizer();

    const root = document.createElement('div');
    root.className = 'popover-root';
    root.hidden = true;

    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    const onBackdrop = () => callbacks.onClose();
    backdrop.addEventListener('click', onBackdrop);
    this.cleanups.push(() => backdrop.removeEventListener('click', onBackdrop));

    const dialog = document.createElement('section');
    dialog.className = 'bean-popover-panel';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const head = document.createElement('div');
    head.className = 'drawer-head';
    const title = document.createElement('h2');
    title.className = 'drawer-title';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'icon-circle-btn';
    closeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
    const onClose = () => callbacks.onClose();
    closeBtn.addEventListener('click', onClose);
    this.cleanups.push(() => closeBtn.removeEventListener('click', onClose));
    head.append(title, closeBtn);

    const previewRow = document.createElement('div');
    previewRow.className = 'bean-pop-preview';
    const summary = document.createElement('p');
    summary.className = 'bean-pop-summary';
    previewRow.append(this.beanVisualizer.el, summary);

    // Species
    const speciesHeading = document.createElement('h3');
    speciesHeading.className = 'section-heading';
    const speciesGrid = document.createElement('div');
    speciesGrid.className = 'option-grid-4';
    for (const sp of BEAN_SPECIES_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-tile';
      const onClick = () => callbacks.onChangeBean({ speciesId: sp.id });
      btn.addEventListener('click', onClick);
      this.cleanups.push(() => btn.removeEventListener('click', onClick));
      this.speciesBtns.set(sp.id, btn);
      speciesGrid.appendChild(btn);
    }

    // Process
    const processHeading = document.createElement('h3');
    processHeading.className = 'section-heading';
    processHeading.style.marginTop = '16px';
    const processGrid = document.createElement('div');
    processGrid.className = 'option-grid-4';
    for (const proc of PROCESS_METHODS_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-tile';
      const onClick = () => callbacks.onChangeBean({ processId: proc.id });
      btn.addEventListener('click', onClick);
      this.cleanups.push(() => btn.removeEventListener('click', onClick));
      this.processBtns.set(proc.id, btn);
      processGrid.appendChild(btn);
    }

    // Roast Interactive Slider
    const roastHeading = document.createElement('h3');
    roastHeading.className = 'section-heading';
    roastHeading.style.marginTop = '16px';

    const roastSlider = document.createElement('input');
    roastSlider.type = 'range';
    roastSlider.min = '0';
    roastSlider.max = '3';
    roastSlider.step = '1';
    roastSlider.className = 'roast-slider';
    const onSlide = () => {
      const idx = Number(roastSlider.value);
      const target = ROAST_LEVELS_LIST[idx];
      if (target) callbacks.onChangeBean({ roastId: target.id });
    };
    roastSlider.addEventListener('input', onSlide);
    this.cleanups.push(() => roastSlider.removeEventListener('input', onSlide));

    const roastTicks = document.createElement('div');
    roastTicks.className = 'roast-ticks';
    ROAST_LEVELS_LIST.forEach((roast) => {
      const tickBtn = document.createElement('button');
      tickBtn.type = 'button';
      tickBtn.className = 'roast-tick-btn';
      tickBtn.dataset.roast = roast.id;
      const onTick = () => callbacks.onChangeBean({ roastId: roast.id });
      tickBtn.addEventListener('click', onTick);
      this.cleanups.push(() => tickBtn.removeEventListener('click', onTick));
      roastTicks.appendChild(tickBtn);
    });

    const roastCue = document.createElement('div');
    roastCue.className = 'process-detail-box';

    // Sensory
    const sensoryHeading = document.createElement('h3');
    sensoryHeading.className = 'section-heading';
    sensoryHeading.style.marginTop = '16px';
    const meters = document.createElement('div');
    meters.className = 'meter-list';

    const notesRow = document.createElement('div');
    notesRow.className = 'notes-row';
    notesRow.style.marginTop = '12px';

    dialog.append(
      head,
      previewRow,
      speciesHeading,
      speciesGrid,
      processHeading,
      processGrid,
      roastHeading,
      roastSlider,
      roastTicks,
      roastCue,
      sensoryHeading,
      meters,
      notesRow
    );

    root.append(backdrop, dialog);

    this.el = root;
    this.titleEl = title;
    this.summaryEl = summary;
    this.closeBtn = closeBtn;
    this.speciesHeadingEl = speciesHeading;
    this.processHeadingEl = processHeading;
    this.roastHeadingEl = roastHeading;
    this.roastSliderEl = roastSlider;
    this.roastCueEl = roastCue;
    this.sensoryHeadingEl = sensoryHeading;
    this.metersEl = meters;
    this.notesRowEl = notesRow;
  }

  public update(state: AppState): void {
    const { isBeanPopoverOpen, beanSelection, locale } = state;
    this.el.hidden = !isBeanPopoverOpen;
    if (!isBeanPopoverOpen) return;

    const profile = computeBeanProfile(beanSelection);
    const { species, process, roast, sensory } = profile;

    this.beanVisualizer.update(profile);
    this.titleEl.textContent = `${pickText(species.name, locale)} · ${pickText(roast.name, locale)}`;
    this.summaryEl.textContent = pickText(species.summary, locale);
    this.closeBtn.setAttribute('aria-label', t('bean.close', locale));

    this.speciesHeadingEl.textContent = t('bean.species', locale);
    for (const sp of BEAN_SPECIES_LIST) {
      const btn = this.speciesBtns.get(sp.id);
      if (!btn) continue;
      const active = sp.id === beanSelection.speciesId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = '';
      const tEl = document.createElement('div');
      tEl.className = 'choice-tile-title';
      tEl.textContent = pickText(sp.name, locale);
      const sEl = document.createElement('div');
      sEl.className = 'choice-tile-sub';
      sEl.textContent = `${sp.caffeinePercentRange[0]}–${sp.caffeinePercentRange[1]}%`;
      btn.append(tEl, sEl);
    }

    this.processHeadingEl.textContent = t('bean.process', locale);
    for (const proc of PROCESS_METHODS_LIST) {
      const btn = this.processBtns.get(proc.id);
      if (!btn) continue;
      const active = proc.id === beanSelection.processId;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      btn.innerHTML = '';
      const tEl = document.createElement('div');
      tEl.className = 'choice-tile-title';
      tEl.textContent = pickText(proc.shortName, locale);
      const sEl = document.createElement('div');
      sEl.className = 'choice-tile-sub';
      sEl.textContent = pickText(proc.name, locale);
      btn.append(tEl, sEl);
    }

    this.roastHeadingEl.textContent = `${t('bean.roast', locale)} · ${roast.tempRangeC[0]}–${roast.tempRangeC[1]} °C`;
    const roastIdx = ROAST_LEVELS_LIST.findIndex((r) => r.id === beanSelection.roastId);
    this.roastSliderEl.value = String(Math.max(0, roastIdx));

    const tickButtons = this.el.querySelectorAll<HTMLButtonElement>('.roast-tick-btn');
    tickButtons.forEach((btn) => {
      const rId = btn.dataset.roast as RoastLevelId;
      const rSpec = ROAST_LEVELS_LIST.find((r) => r.id === rId);
      if (!rSpec) return;
      btn.textContent = pickText(rSpec.name, locale);
      btn.classList.toggle('is-active', rId === beanSelection.roastId);
    });
    this.roastCueEl.textContent = `${pickText(process.description, locale)} (${pickText(
      roast.crackCue,
      locale
    )})`;

    this.sensoryHeadingEl.textContent = t('bean.sensory', locale);
    this.metersEl.replaceChildren();
    for (const ax of AXES) {
      const val = sensory[ax.key];
      const row = document.createElement('div');
      row.className = 'meter-row';
      const lbl = document.createElement('span');
      lbl.className = 'meter-label';
      lbl.textContent = t(ax.labelKey, locale);
      const track = document.createElement('div');
      track.className = 'meter-track';
      const fill = document.createElement('div');
      fill.className = `meter-fill ${ax.variant}`.trim();
      fill.style.width = `${val}%`;
      track.appendChild(fill);
      const num = document.createElement('span');
      num.className = 'meter-num';
      num.textContent = String(val);
      row.append(lbl, track, num);
      this.metersEl.appendChild(row);
    }

    this.notesRowEl.replaceChildren();
    const notes = [...species.flavorNotes[locale].slice(0, 4), ...process.aromaNotes[locale].slice(0, 2)];
    for (const note of notes) {
      const tag = document.createElement('span');
      tag.className = 'note-tag';
      tag.textContent = note;
      this.notesRowEl.appendChild(tag);
    }
  }

  public dispose(): void {
    this.beanVisualizer.dispose();
    this.cleanups.forEach((off) => off());
    this.cleanups.length = 0;
    this.el.remove();
  }
}
