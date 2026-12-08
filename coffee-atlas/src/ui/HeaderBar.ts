import { t } from '../data/i18n';
import type { AppState, CounterMode } from '../data/schema';

export interface HeaderBarCallbacks {
  onSelectMode: (mode: CounterMode) => void;
  onToggleMenu: () => void;
  onToggleMute: () => void;
  onToggleLocale: () => void;
}

const COFFEE_ATLAS_LOGO_SVG = `
  <svg width="20" height="20" viewBox="0 0 36 36" fill="none" stroke="#fbf7f0" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="18" cy="18" r="11.2" stroke-opacity="0.9"/>
    <ellipse cx="18" cy="18" rx="4.4" ry="11.2" stroke-opacity="0.38"/>
    <path d="M6.8 18h22.4" stroke-opacity="0.32"/>
    <ellipse cx="18" cy="18" rx="4.7" ry="7.2" transform="rotate(-22 18 18)" fill="#2a1c13" stroke="#fbf7f0" stroke-width="1.75"/>
    <path d="M16.1 11.6c1.5 2.4-.7 4.4.8 6.4 1.4 1.9.6 4.1-.4 6.2" transform="rotate(-22 18 18)" stroke="#d4954b" stroke-width="1.55"/>
  </svg>
`;

const SOUND_ON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
const SOUND_OFF_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;

export class HeaderBar {
  public readonly el: HTMLElement;
  private readonly brandNameEl: HTMLSpanElement;
  private readonly menuBtn: HTMLButtonElement;
  private readonly guidedBtn: HTMLButtonElement;
  private readonly freeBtn: HTMLButtonElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly langBtn: HTMLButtonElement;
  private readonly cleanups: Array<() => void> = [];

  constructor(callbacks: HeaderBarCallbacks) {
    const header = document.createElement('header');
    header.className = 'counter-header';
    header.setAttribute('role', 'banner');

    // Left: Brand + Menu Board Trigger
    const leftGroup = document.createElement('div');
    leftGroup.className = 'header-left';

    const brand = document.createElement('div');
    brand.className = 'atlas-brand';
    const badge = document.createElement('div');
    badge.className = 'atlas-brand-badge';
    badge.innerHTML = COFFEE_ATLAS_LOGO_SVG;
    const brandName = document.createElement('span');
    brandName.className = 'atlas-brand-name';
    brandName.textContent = 'Coffee Atlas';
    brand.append(badge, brandName);

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'menu-trigger-btn';
    const onMenu = () => callbacks.onToggleMenu();
    menuBtn.addEventListener('click', onMenu);
    this.cleanups.push(() => menuBtn.removeEventListener('click', onMenu));

    leftGroup.append(brand, menuBtn);

    // Center: Mode Toggle (Guided / Free)
    const modeSwitch = document.createElement('nav');
    modeSwitch.className = 'atlas-tabs';
    modeSwitch.setAttribute('aria-label', 'Counter mode');

    const guidedBtn = document.createElement('button');
    guidedBtn.type = 'button';
    guidedBtn.className = 'atlas-tab-btn';
    const onGuided = () => callbacks.onSelectMode('guided');
    guidedBtn.addEventListener('click', onGuided);
    this.cleanups.push(() => guidedBtn.removeEventListener('click', onGuided));

    const freeBtn = document.createElement('button');
    freeBtn.type = 'button';
    freeBtn.className = 'atlas-tab-btn';
    const onFree = () => callbacks.onSelectMode('free');
    freeBtn.addEventListener('click', onFree);
    this.cleanups.push(() => freeBtn.removeEventListener('click', onFree));

    modeSwitch.append(guidedBtn, freeBtn);

    // Right: Sound + TH/EN
    const actions = document.createElement('div');
    actions.className = 'atlas-header-actions';

    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'icon-circle-btn';
    const onMute = () => callbacks.onToggleMute();
    muteBtn.addEventListener('click', onMute);
    this.cleanups.push(() => muteBtn.removeEventListener('click', onMute));

    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'lang-pill-btn';
    const onLang = () => callbacks.onToggleLocale();
    langBtn.addEventListener('click', onLang);
    this.cleanups.push(() => langBtn.removeEventListener('click', onLang));

    actions.append(muteBtn, langBtn);
    header.append(leftGroup, modeSwitch, actions);

    this.el = header;
    this.brandNameEl = brandName;
    this.menuBtn = menuBtn;
    this.guidedBtn = guidedBtn;
    this.freeBtn = freeBtn;
    this.muteBtn = muteBtn;
    this.langBtn = langBtn;
  }

  public update(state: AppState): void {
    const { locale, mode, isMenuOpen, isMuted } = state;

    this.brandNameEl.textContent = t('app.title', locale);
    this.menuBtn.textContent = t('nav.menu', locale);
    this.menuBtn.setAttribute('aria-expanded', String(isMenuOpen));

    this.guidedBtn.textContent = t('nav.guided', locale);
    this.guidedBtn.classList.toggle('is-active', mode === 'guided');
    this.guidedBtn.setAttribute('aria-pressed', String(mode === 'guided'));

    this.freeBtn.textContent = t('nav.free', locale);
    this.freeBtn.classList.toggle('is-active', mode === 'free');
    this.freeBtn.setAttribute('aria-pressed', String(mode === 'free'));

    this.muteBtn.innerHTML = isMuted ? SOUND_OFF_SVG : SOUND_ON_SVG;
    const muteLabel = isMuted ? t('nav.soundOff', locale) : t('nav.soundOn', locale);
    this.muteBtn.setAttribute('aria-label', muteLabel);
    this.muteBtn.title = muteLabel;

    this.langBtn.textContent = locale === 'th' ? 'EN' : 'TH';
    this.langBtn.setAttribute('aria-label', t('app.lang.toggle', locale));
    this.langBtn.title = t('app.lang.toggle', locale);
  }

  public dispose(): void {
    this.cleanups.forEach((off) => off());
    this.cleanups.length = 0;
    this.el.remove();
  }
}
