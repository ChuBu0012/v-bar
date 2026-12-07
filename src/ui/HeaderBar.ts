import type { BrewingState, EquipmentId } from '../data/schema';
import { EQUIPMENT_LIST } from '../data/equipment';
import { t } from '../data/i18n';

export interface HeaderBarCallbacks {
  onSelectEquipment: (id: EquipmentId) => void;
  onToggleLocale: () => void;
}

const MOKA_LOGO_SVG = `
  <svg width="20" height="20" viewBox="0 0 36 36" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g transform="translate(18 18) rotate(26) translate(-18 -18)">
      <path d="M12 27h12l-1.5-8h-9z"/>
      <path d="M13.5 19l-2-8h13l1.5 1.5-1.5 1.5-1 5z"/>
      <path d="M11.5 11l6.5-3.2L24.5 11"/>
      <circle cx="18" cy="6.4" r="1.2" fill="#ffffff"/>
      <path d="M11.5 12.2c-3 0-3.2 5.2 0 5.2"/>
    </g>
  </svg>
`;

export class HeaderBar {
  public readonly el: HTMLElement;
  private readonly brandTextEl: HTMLSpanElement;
  private readonly equipButtons = new Map<EquipmentId, HTMLButtonElement>();
  private readonly localeBtn: HTMLButtonElement;
  private readonly listeners: Array<() => void> = [];

  constructor(callbacks: HeaderBarCallbacks) {
    const header = document.createElement('header');
    header.className = 'vbar-header';
    header.setAttribute('role', 'banner');

    // Left: V bar + Tilted White Line-Art Moka Pot Icon
    const brand = document.createElement('div');
    brand.className = 'vbar-brand';

    const badge = document.createElement('div');
    badge.className = 'vbar-brand-badge';
    badge.innerHTML = MOKA_LOGO_SVG;

    const brandText = document.createElement('span');
    brandText.className = 'vbar-brand-text';
    brandText.textContent = 'V bar';
    brand.append(badge, brandText);
    this.brandTextEl = brandText;

    // Center: Equipment Segmented Pill Control
    const switcher = document.createElement('nav');
    switcher.className = 'vbar-equip-switcher';
    switcher.setAttribute('aria-label', 'Brewing methods');

    for (const equip of EQUIPMENT_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vbar-equip-pill';
      btn.dataset.equipment = equip.id;
      btn.textContent = t(equip.nameKey, 'th');
      const onClick = () => callbacks.onSelectEquipment(equip.id);
      btn.addEventListener('click', onClick);
      this.listeners.push(() => btn.removeEventListener('click', onClick));
      this.equipButtons.set(equip.id, btn);
      switcher.appendChild(btn);
    }

    // Right: Language Toggle
    const actions = document.createElement('div');
    actions.className = 'vbar-header-actions';

    const localeBtn = document.createElement('button');
    localeBtn.type = 'button';
    localeBtn.className = 'vbar-icon-pill';
    const onLocaleClick = () => callbacks.onToggleLocale();
    localeBtn.addEventListener('click', onLocaleClick);
    this.listeners.push(() => localeBtn.removeEventListener('click', onLocaleClick));
    this.localeBtn = localeBtn;

    actions.appendChild(localeBtn);
    header.append(brand, switcher, actions);
    this.el = header;
  }

  public update(state: BrewingState): void {
    const { locale, equipmentId } = state;

    this.brandTextEl.textContent = t('app.title', locale);

    for (const equip of EQUIPMENT_LIST) {
      const btn = this.equipButtons.get(equip.id);
      if (!btn) continue;
      const isActive = equip.id === equipmentId;
      btn.textContent = t(equip.nameKey, locale);
      btn.setAttribute('aria-pressed', String(isActive));
      btn.classList.toggle('is-active', isActive);
    }

    this.localeBtn.textContent = locale === 'th' ? 'EN' : 'TH';
    this.localeBtn.setAttribute('aria-label', t('app.lang.toggle', locale));
    this.localeBtn.title = t('app.lang.toggle', locale);
  }

  public dispose(): void {
    this.listeners.forEach((off) => off());
    this.listeners.length = 0;
    this.el.remove();
  }
}
