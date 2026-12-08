import { DRINK_CATEGORIES_ORDER, DRINKS_CATALOG } from '../data/drinks';
import { CATEGORY_LABELS, pickText, t } from '../data/i18n';
import { INGREDIENT_BY_ID } from '../data/ingredients';
import type { AppState, DrinkCategoryId, DrinkRecipe } from '../data/schema';
import { computeAdjustedCaffeine, computeBeanProfile } from '../engine/beanSolver';

export interface MenuBoardCallbacks {
  onClose: () => void;
  onSelectCategory: (cat: DrinkCategoryId | 'all' | 'my-recipes') => void;
  onChangeSearch: (query: string) => void;
  onSelectDrink: (drinkId: string) => void;
  onSelectCustomRecipe: (recipeId: string) => void;
  onDeleteCustomRecipe: (recipeId: string) => void;
}

export class MenuBoardDrawer {
  public readonly el: HTMLElement;
  private readonly backdropEl: HTMLDivElement;
  private readonly titleEl: HTMLHeadingElement;
  private readonly closeBtn: HTMLButtonElement;
  private readonly searchInputEl: HTMLInputElement;
  private readonly clearBtnEl: HTMLButtonElement;
  private readonly categoryButtons = new Map<DrinkCategoryId | 'all' | 'my-recipes', HTMLButtonElement>();
  private readonly countEl: HTMLSpanElement;
  private readonly gridEl: HTMLDivElement;
  private readonly callbacks: MenuBoardCallbacks;
  private readonly cleanups: Array<() => void> = [];

  constructor(callbacks: MenuBoardCallbacks) {
    this.callbacks = callbacks;

    const root = document.createElement('div');
    root.className = 'drawer-root';
    root.hidden = true;

    const backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    const onBackdrop = () => callbacks.onClose();
    backdrop.addEventListener('click', onBackdrop);
    this.cleanups.push(() => backdrop.removeEventListener('click', onBackdrop));

    const panel = document.createElement('aside');
    panel.className = 'menu-drawer-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');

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

    const searchWrap = document.createElement('div');
    searchWrap.className = 'search-field';
    searchWrap.style.maxWidth = '100%';
    searchWrap.innerHTML = `<svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'search-input';
    const onInput = () => callbacks.onChangeSearch(searchInput.value);
    searchInput.addEventListener('input', onInput);
    this.cleanups.push(() => searchInput.removeEventListener('input', onInput));

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'search-clear-btn';
    clearBtn.hidden = true;
    clearBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
    const onClear = () => callbacks.onChangeSearch('');
    clearBtn.addEventListener('click', onClear);
    this.cleanups.push(() => clearBtn.removeEventListener('click', onClear));
    searchWrap.append(searchInput, clearBtn);

    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'category-pills';
    const allCats: Array<DrinkCategoryId | 'all' | 'my-recipes'> = [
      'all',
      'my-recipes',
      ...DRINK_CATEGORIES_ORDER,
    ];
    for (const cat of allCats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill';
      const onCat = () => callbacks.onSelectCategory(cat);
      btn.addEventListener('click', onCat);
      this.cleanups.push(() => btn.removeEventListener('click', onCat));
      this.categoryButtons.set(cat, btn);
      pillsWrap.appendChild(btn);
    }
    const countEl = document.createElement('span');
    countEl.className = 'atlas-count-pill';
    pillsWrap.appendChild(countEl);

    const grid = document.createElement('div');
    grid.className = 'drawer-drink-grid';

    panel.append(head, searchWrap, pillsWrap, grid);
    root.append(backdrop, panel);

    this.el = root;
    this.backdropEl = backdrop;
    this.titleEl = title;
    this.closeBtn = closeBtn;
    this.searchInputEl = searchInput;
    this.clearBtnEl = clearBtn;
    this.countEl = countEl;
    this.gridEl = grid;
    void this.backdropEl;
  }

  private filterDrinks(state: AppState): DrinkRecipe[] {
    const q = state.searchQuery.trim().toLowerCase();
    return DRINKS_CATALOG.filter((drink) => {
      if (state.selectedCategory !== 'all' && drink.category !== state.selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        drink.name.th,
        drink.name.en,
        drink.origin.th,
        drink.origin.en,
        drink.tagline.th,
        drink.tagline.en,
        ...drink.layers.map((l) => `${l.label.th} ${l.label.en}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  public update(state: AppState): void {
    const { isMenuOpen, locale, selectedCategory, searchQuery, selectedDrinkId, beanSelection } =
      state;

    this.el.hidden = !isMenuOpen;
    if (!isMenuOpen) return;

    const beanProfile = computeBeanProfile(beanSelection);
    this.titleEl.textContent = t('menu.title', locale);
    this.closeBtn.setAttribute('aria-label', t('menu.close', locale));

    if (this.searchInputEl.value !== searchQuery) {
      this.searchInputEl.value = searchQuery;
    }
    this.searchInputEl.placeholder = t('menu.search.placeholder', locale);
    this.clearBtnEl.hidden = searchQuery.length === 0;
    this.clearBtnEl.setAttribute('aria-label', t('menu.search.clear', locale));

    for (const [cat, btn] of this.categoryButtons.entries()) {
      const active = cat === selectedCategory;
      if (cat === 'my-recipes') {
        btn.textContent = `${t('custom.myRecipes', locale)} (${state.customRecipes.length})`;
      } else {
        btn.textContent = pickText(CATEGORY_LABELS[cat], locale);
      }
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }

    if (selectedCategory === 'my-recipes') {
      const q = searchQuery.trim().toLowerCase();
      const customList = state.customRecipes.filter((r) =>
        !q || r.name.toLowerCase().includes(q)
      );
      this.countEl.textContent = `${customList.length} ${t('menu.count', locale)}`;
      this.gridEl.replaceChildren();
      if (customList.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state-box';
        empty.style.gridColumn = '1 / -1';
        empty.textContent = t('custom.empty', locale);
        this.gridEl.appendChild(empty);
        return;
      }

      for (const rec of customList) {
        const cardWrap = document.createElement('div');
        cardWrap.className = 'drink-card custom-recipe-card';

        const selectBtn = document.createElement('button');
        selectBtn.type = 'button';
        selectBtn.className = 'custom-card-main';
        selectBtn.addEventListener('click', () => this.callbacks.onSelectCustomRecipe(rec.id));

        const miniStack = document.createElement('div');
        miniStack.className = 'drink-mini-stack';
        const total = Math.max(1, rec.totalMl);
        for (const layer of rec.layers) {
          const spec = INGREDIENT_BY_ID[layer.ingredientId];
          const seg = document.createElement('div');
          seg.className = 'drink-mini-seg';
          seg.style.height = `${Math.max(14, (layer.ml / total) * 100)}%`;
          seg.style.backgroundColor = spec.isRoastTinted
            ? beanProfile.liquidColorHex
            : spec.fillHex;
          miniStack.appendChild(seg);
        }

        const body = document.createElement('div');
        body.className = 'drink-card-body';
        const title = document.createElement('h3');
        title.className = 'drink-card-title';
        title.textContent = rec.name;
        const sub = document.createElement('div');
        sub.className = 'drink-card-sub';
        sub.textContent = `${t('counter.ratio', locale)} ${rec.ratioText}`;
        const meta = document.createElement('div');
        meta.className = 'drink-card-meta';
        meta.textContent = `${rec.totalMl} ml · ${rec.caffeineMg} mg`;
        body.append(title, sub, meta);

        selectBtn.append(miniStack, body);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'custom-del-btn';
        delBtn.setAttribute('aria-label', t('custom.delete', locale));
        delBtn.title = t('custom.delete', locale);
        delBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
        delBtn.addEventListener('click', () => this.callbacks.onDeleteCustomRecipe(rec.id));

        cardWrap.append(selectBtn, delBtn);
        this.gridEl.appendChild(cardWrap);
      }
      return;
    }

    const filtered = this.filterDrinks(state);
    this.countEl.textContent = `${filtered.length} ${t('menu.count', locale)}`;

    this.gridEl.replaceChildren();
    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state-box';
      empty.style.gridColumn = '1 / -1';
      empty.textContent = t('menu.empty', locale);
      this.gridEl.appendChild(empty);
      return;
    }

    for (const drink of filtered) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'drink-card';
      card.classList.toggle('is-selected', drink.id === selectedDrinkId);
      card.addEventListener('click', () => this.callbacks.onSelectDrink(drink.id));

      const miniStack = document.createElement('div');
      miniStack.className = 'drink-mini-stack';
      const totalMl = drink.layers.reduce((sum, l) => sum + l.ml, 0);
      for (const layer of drink.layers) {
        const spec = INGREDIENT_BY_ID[layer.ingredientId];
        const seg = document.createElement('div');
        seg.className = 'drink-mini-seg';
        seg.style.height = `${Math.max(14, (layer.ml / totalMl) * 100)}%`;
        seg.style.backgroundColor = spec.isRoastTinted
          ? beanProfile.liquidColorHex
          : spec.fillHex;
        miniStack.appendChild(seg);
      }

      const body = document.createElement('div');
      body.className = 'drink-card-body';

      const title = document.createElement('h3');
      title.className = 'drink-card-title';
      title.textContent = pickText(drink.name, locale);

      const sub = document.createElement('div');
      sub.className = 'drink-card-sub';
      sub.textContent = pickText(drink.origin, locale);

      const meta = document.createElement('div');
      meta.className = 'drink-card-meta';
      const adjCaf = computeAdjustedCaffeine(drink.caffeineMg, beanSelection);
      meta.textContent = `${totalMl} ml · ${adjCaf} mg`;

      body.append(title, sub, meta);
      card.append(miniStack, body);
      this.gridEl.appendChild(card);
    }
  }

  public dispose(): void {
    this.cleanups.forEach((off) => off());
    this.cleanups.length = 0;
    this.el.remove();
  }
}
