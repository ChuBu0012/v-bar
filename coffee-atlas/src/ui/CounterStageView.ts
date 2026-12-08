import { ROAST_LEVELS_LIST } from '../data/beans';
import { DRINK_BY_ID, DRINKS_CATALOG } from '../data/drinks';
import { GROUP_LABELS, pickText, t } from '../data/i18n';
import {
  INGREDIENT_BY_ID,
  INGREDIENT_GROUPS_ORDER,
  INGREDIENTS_LIST,
} from '../data/ingredients';
import type {
  AppState,
  DrinkRecipe,
  IngredientGroup,
  IngredientId,
  IngredientSpec,
  Locale,
  MixerLayer,
  RoastLevelId,
} from '../data/schema';
import { computeAdjustedCaffeine, computeBeanProfile } from '../engine/beanSolver';
import { matchMixerRecipe } from '../engine/mixerEngine';
import { BeanHopperSvg } from '../svg/BeanHopperSvg';
import { getVesselCapacityMl, IllustratedCup } from '../svg/IllustratedCup';

export interface CounterStageCallbacks {
  onOpenBeanPopover: () => void;
  onSelectRoast: (roastId: RoastLevelId) => void;
  onPrevDrink: () => void;
  onNextDrink: () => void;
  onSelectTrayIndex: (idx: number) => void;
  onStartPour: (ingredientId: IngredientId) => void;
  onStopPour: () => void;
  onTapIngredient: (ingredientId: IngredientId) => void;
  onSelectFreeCategory: (group: IngredientGroup | 'all') => void;
  onChangeFreeSearch: (query: string) => void;
  onUndo: () => void;
  onFlipOrder: () => void;
  onReset: () => void;
  onServe: () => void;
  onSaveCustomRecipe: (name: string) => void;
}

export function getActiveMaxCapacityMl(state: AppState): number {
  if (state.mode === 'guided') {
    const recipe = DRINK_BY_ID[state.selectedDrinkId] ?? DRINKS_CATALOG[0]!;
    const recipeTotal = recipe.layers.reduce((sum, l) => sum + l.ml, 0);
    return Math.max(getVesselCapacityMl(recipe.vessel), recipeTotal);
  }
  const match = matchMixerRecipe(state.cupLayers, state.beanSelection);
  return Math.max(getVesselCapacityMl(match.suggestedVessel), 260);
}

export function getVisibleTrayIngredients(state: AppState): IngredientSpec[] {
  if (state.mode === 'guided') {
    const recipe = DRINK_BY_ID[state.selectedDrinkId] ?? DRINKS_CATALOG[0]!;
    const seen = new Set<IngredientId>();
    const list: IngredientSpec[] = [];
    for (const l of recipe.layers) {
      if (!seen.has(l.ingredientId)) {
        seen.add(l.ingredientId);
        list.push(INGREDIENT_BY_ID[l.ingredientId]);
      }
    }
    return list;
  }

  const q = state.freeSearchQuery.trim().toLowerCase();
  return INGREDIENTS_LIST.filter((ing) => {
    if (!q && state.freeCategory !== 'all' && ing.group !== state.freeCategory) {
      return false;
    }
    if (!q) return true;
    return (
      ing.label.th.toLowerCase().includes(q) ||
      ing.label.en.toLowerCase().includes(q)
    );
  });
}

export function computeLiveRatio(layers: readonly MixerLayer[]): string {
  if (layers.length === 0) return '—';
  const coffeeMl = layers
    .filter((l) => INGREDIENT_BY_ID[l.ingredientId].group === 'coffee')
    .reduce((sum, l) => sum + l.ml, 0);
  const milkMl = layers
    .filter((l) => INGREDIENT_BY_ID[l.ingredientId].group === 'milk')
    .reduce((sum, l) => sum + l.ml, 0);
  const waterMl = layers
    .filter((l) => INGREDIENT_BY_ID[l.ingredientId].group === 'water')
    .reduce((sum, l) => sum + l.ml, 0);

  if (coffeeMl > 0 && milkMl > 0) {
    return `1 : ${(milkMl / coffeeMl).toFixed(1)}`;
  }
  if (coffeeMl > 0 && waterMl > 0) {
    return `1 : ${(waterMl / coffeeMl).toFixed(1)}`;
  }
  const syrupMl = layers
    .filter((l) => INGREDIENT_BY_ID[l.ingredientId].group === 'syrup')
    .reduce((sum, l) => sum + l.ml, 0);
  if (coffeeMl > 0 && syrupMl > 0) {
    return `1 : ${(syrupMl / coffeeMl).toFixed(2)}`;
  }
  return '—';
}

export class CounterStageView {
  public readonly el: HTMLElement;
  private readonly cup: IllustratedCup;
  private readonly hopperSvg: BeanHopperSvg;

  private readonly prevBtnEl: HTMLButtonElement;
  private readonly nextBtnEl: HTMLButtonElement;
  private readonly contextTitleEl: HTMLHeadingElement;
  private readonly contextSubEl: HTMLDivElement;
  private readonly timelineEl: HTMLDivElement;

  private readonly hopperBtnEl: HTMLButtonElement;
  private readonly hopperChipEl: HTMLSpanElement;
  private readonly quickRoastRowEl: HTMLDivElement;
  private readonly shotSwatchEl: HTMLSpanElement;
  private readonly cremaSwatchEl: HTMLSpanElement;
  private readonly acidLabelEl: HTMLSpanElement;
  private readonly acidBarEl: HTMLDivElement;
  private readonly acidValEl: HTMLSpanElement;
  private readonly intLabelEl: HTMLSpanElement;
  private readonly intBarEl: HTMLDivElement;
  private readonly intValEl: HTMLSpanElement;

  private readonly hudVolEl: HTMLSpanElement;
  private readonly hudRatioEl: HTMLSpanElement;
  private readonly hudAccEl: HTMLSpanElement;
  private readonly toastEl: HTMLDivElement;

  private readonly undoBtnEl: HTMLButtonElement;
  private readonly flipBtnEl: HTMLButtonElement;
  private readonly resetBtnEl: HTMLButtonElement;
  private readonly serveBtnEl: HTMLButtonElement;

  private readonly barCardEl: HTMLDivElement;
  private readonly barCardTitleEl: HTMLDivElement;
  private readonly barCardSubEl: HTMLDivElement;
  private readonly barCardRowsEl: HTMLDivElement;
  private readonly barCardFootLeftEl: HTMLSpanElement;
  private readonly barCardFootRightEl: HTMLSpanElement;

  private readonly serveCardEl: HTMLDivElement;
  private readonly serveStarsEl: HTMLDivElement;
  private readonly serveHeadingEl: HTMLHeadingElement;
  private readonly serveMetaEl: HTMLDivElement;
  private readonly serveTipEl: HTMLParagraphElement;
  private readonly saveRecipeRowEl: HTMLDivElement;
  private readonly saveRecipeInputEl: HTMLInputElement;
  private readonly saveRecipeBtnEl: HTMLButtonElement;
  private readonly brewAgainBtnEl: HTMLButtonElement;
  private readonly nextDrinkBtnEl: HTMLButtonElement;

  private readonly freeToolsRowEl: HTMLDivElement;
  private readonly freeSearchInputEl: HTMLInputElement;
  private readonly trayGroupsEl: HTMLDivElement;
  private readonly trayTilesEl: HTMLDivElement;
  private readonly kbHintEl: HTMLDivElement;

  private readonly callbacks: CounterStageCallbacks;
  private readonly cleanups: Array<() => void> = [];
  private activeHoldId: IngredientId | null = null;
  private freeCategoryChoice: IngredientGroup | 'all' = 'all';

  constructor(callbacks: CounterStageCallbacks) {
    this.callbacks = callbacks;
    this.cup = new IllustratedCup();
    this.hopperSvg = new BeanHopperSvg();

    const root = document.createElement('section');
    root.className = 'counter-viewport';
    root.setAttribute('aria-label', 'Barista Counter');

    // Top Context Strip + Step Timeline
    const contextBar = document.createElement('div');
    contextBar.className = 'counter-context-bar';

    const titleRow = document.createElement('div');
    titleRow.className = 'context-title-row';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'icon-circle-btn';
    prevBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`;
    const onPrev = () => callbacks.onPrevDrink();
    prevBtn.addEventListener('click', onPrev);
    this.cleanups.push(() => prevBtn.removeEventListener('click', onPrev));

    const titleBlock = document.createElement('div');
    titleBlock.className = 'context-title-block';
    const contextTitle = document.createElement('h1');
    contextTitle.className = 'context-title';
    const contextSub = document.createElement('div');
    contextSub.className = 'context-sub';
    titleBlock.append(contextTitle, contextSub);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'icon-circle-btn';
    nextBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
    const onNext = () => callbacks.onNextDrink();
    nextBtn.addEventListener('click', onNext);
    this.cleanups.push(() => nextBtn.removeEventListener('click', onNext));

    titleRow.append(prevBtn, titleBlock, nextBtn);

    const timeline = document.createElement('div');
    timeline.className = 'step-timeline';

    contextBar.append(titleRow, timeline);

    // Main Wooden Counter Arena
    const arena = document.createElement('div');
    arena.className = 'counter-arena';

    const counterLedge = document.createElement('div');
    counterLedge.className = 'wooden-counter-ledge';
    counterLedge.setAttribute('aria-hidden', 'true');

    // Left: Bean Hopper + Inline Quick Controls (Req #3)
    const beanCol = document.createElement('div');
    beanCol.className = 'bean-counter-col';

    const hopperBtn = document.createElement('button');
    hopperBtn.type = 'button';
    hopperBtn.className = 'hopper-station-btn';
    const onHopper = () => callbacks.onOpenBeanPopover();
    hopperBtn.addEventListener('click', onHopper);
    this.cleanups.push(() => hopperBtn.removeEventListener('click', onHopper));
    const hopperChip = document.createElement('span');
    hopperChip.className = 'hopper-chip';
    hopperBtn.append(this.hopperSvg.el, hopperChip);

    const quickBeanCard = document.createElement('div');
    quickBeanCard.className = 'bean-quick-card';

    const quickRoastRow = document.createElement('div');
    quickRoastRow.className = 'quick-roast-row';
    for (const r of ROAST_LEVELS_LIST) {
      const rb = document.createElement('button');
      rb.type = 'button';
      rb.className = 'quick-roast-btn';
      rb.dataset.roast = r.id;
      const onR = () => callbacks.onSelectRoast(r.id);
      rb.addEventListener('click', onR);
      this.cleanups.push(() => rb.removeEventListener('click', onR));
      quickRoastRow.appendChild(rb);
    }

    const shotSwatches = document.createElement('div');
    shotSwatches.className = 'shot-swatch-row';
    const shotSwatch = document.createElement('span');
    shotSwatch.className = 'shot-pill-swatch';
    const cremaSwatch = document.createElement('span');
    cremaSwatch.className = 'shot-pill-swatch';
    shotSwatches.append(shotSwatch, cremaSwatch);

    const acidRow = document.createElement('div');
    acidRow.className = 'mini-meter-row';
    const acidLabel = document.createElement('span');
    const acidTrack = document.createElement('div');
    acidTrack.className = 'mini-meter-track';
    const acidBar = document.createElement('div');
    acidBar.className = 'mini-meter-fill is-gold';
    acidTrack.appendChild(acidBar);
    const acidVal = document.createElement('span');
    acidVal.className = 'mini-meter-val';
    acidRow.append(acidLabel, acidTrack, acidVal);

    const intRow = document.createElement('div');
    intRow.className = 'mini-meter-row';
    const intLabel = document.createElement('span');
    const intTrack = document.createElement('div');
    intTrack.className = 'mini-meter-track';
    const intBar = document.createElement('div');
    intBar.className = 'mini-meter-fill is-cocoa';
    intTrack.appendChild(intBar);
    const intVal = document.createElement('span');
    intVal.className = 'mini-meter-val';
    intRow.append(intLabel, intTrack, intVal);

    quickBeanCard.append(quickRoastRow, shotSwatches, acidRow, intRow);
    beanCol.append(hopperBtn, quickBeanCard);

    // Center: Cup + Live HUD + Floating Micro-Toast
    const cupZone = document.createElement('div');
    cupZone.className = 'cup-zone';

    const hudRow = document.createElement('div');
    hudRow.className = 'cup-hud-row';
    const hudVol = document.createElement('span');
    hudVol.className = 'hud-pill';
    const hudRatio = document.createElement('span');
    hudRatio.className = 'hud-pill';
    const hudAcc = document.createElement('span');
    hudAcc.className = 'hud-pill is-accent';
    hudAcc.hidden = true;
    hudRow.append(hudVol, hudRatio, hudAcc);

    const toast = document.createElement('div');
    toast.className = 'layer-micro-toast';
    toast.hidden = true;

    cupZone.append(hudRow, this.cup.el, toast);

    // Right: Bar Stack / Receipt + Actions + Serve Celebration
    const rightCol = document.createElement('div');
    rightCol.className = 'counter-utility-col';

    const barCard = document.createElement('div');
    barCard.className = 'bar-receipt-card';
    const barCardHead = document.createElement('div');
    barCardHead.className = 'receipt-head';
    const barCardTitle = document.createElement('div');
    barCardTitle.className = 'receipt-title';
    const barCardSub = document.createElement('div');
    barCardSub.className = 'receipt-sub';
    barCardHead.append(barCardTitle, barCardSub);
    const barCardRows = document.createElement('div');
    barCardRows.className = 'receipt-rows';
    const barCardFoot = document.createElement('div');
    barCardFoot.className = 'receipt-foot';
    const barCardFootLeft = document.createElement('span');
    const barCardFootRight = document.createElement('span');
    barCardFoot.append(barCardFootLeft, barCardFootRight);
    barCard.append(barCardHead, barCardRows, barCardFoot);

    const utilityRow = document.createElement('div');
    utilityRow.className = 'utility-btn-stack';

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'btn-secondary';
    const onUndo = () => callbacks.onUndo();
    undoBtn.addEventListener('click', onUndo);

    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'btn-secondary';
    const onFlip = () => callbacks.onFlipOrder();
    flipBtn.addEventListener('click', onFlip);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-secondary';
    const onReset = () => callbacks.onReset();
    resetBtn.addEventListener('click', onReset);

    const serveBtn = document.createElement('button');
    serveBtn.type = 'button';
    serveBtn.className = 'btn-primary serve-cta-btn';
    const onServe = () => callbacks.onServe();
    serveBtn.addEventListener('click', onServe);

    this.cleanups.push(
      () => undoBtn.removeEventListener('click', onUndo),
      () => flipBtn.removeEventListener('click', onFlip),
      () => resetBtn.removeEventListener('click', onReset),
      () => serveBtn.removeEventListener('click', onServe)
    );
    utilityRow.append(serveBtn, undoBtn, flipBtn, resetBtn);

    const serveCard = document.createElement('div');
    serveCard.className = 'serve-result-card';
    serveCard.hidden = true;
    const serveStars = document.createElement('div');
    serveStars.className = 'serve-stars';
    const serveHeading = document.createElement('h2');
    serveHeading.className = 'serve-heading';
    const serveMeta = document.createElement('div');
    serveMeta.className = 'serve-meta';
    const serveTip = document.createElement('p');
    serveTip.className = 'serve-tip';

    const saveRecipeRow = document.createElement('div');
    saveRecipeRow.className = 'save-recipe-row';
    saveRecipeRow.hidden = true;
    const saveRecipeInput = document.createElement('input');
    saveRecipeInput.type = 'text';
    saveRecipeInput.className = 'save-recipe-input';
    saveRecipeInput.maxLength = 40;
    const saveRecipeBtn = document.createElement('button');
    saveRecipeBtn.type = 'button';
    saveRecipeBtn.className = 'btn-primary';
    const onSaveRecipe = () => {
      callbacks.onSaveCustomRecipe(saveRecipeInput.value.trim());
    };
    saveRecipeBtn.addEventListener('click', onSaveRecipe);
    this.cleanups.push(() => saveRecipeBtn.removeEventListener('click', onSaveRecipe));
    saveRecipeRow.append(saveRecipeInput, saveRecipeBtn);

    const serveActions = document.createElement('div');
    serveActions.className = 'serve-actions';

    const brewAgainBtn = document.createElement('button');
    brewAgainBtn.type = 'button';
    brewAgainBtn.className = 'btn-secondary';
    brewAgainBtn.addEventListener('click', onReset);

    const nextDrinkBtn = document.createElement('button');
    nextDrinkBtn.type = 'button';
    nextDrinkBtn.className = 'btn-primary';
    nextDrinkBtn.addEventListener('click', onNext);

    serveActions.append(brewAgainBtn, nextDrinkBtn);
    serveCard.append(serveStars, serveHeading, serveMeta, serveTip, saveRecipeRow, serveActions);

    rightCol.append(barCard, utilityRow, serveCard);
    arena.append(counterLedge, beanCol, cupZone, rightCol);

    // Bottom Smart Ingredient Tray
    const trayDock = document.createElement('div');
    trayDock.className = 'ingredient-tray-dock';

    const freeToolsRow = document.createElement('div');
    freeToolsRow.className = 'free-tools-row';

    const freeSearch = document.createElement('input');
    freeSearch.type = 'search';
    freeSearch.className = 'free-search-input';
    const onFreeSearch = () => callbacks.onChangeFreeSearch(freeSearch.value);
    freeSearch.addEventListener('input', onFreeSearch);
    this.cleanups.push(() => freeSearch.removeEventListener('input', onFreeSearch));

    const trayGroups = document.createElement('div');
    trayGroups.className = 'tray-group-pills';

    freeToolsRow.append(freeSearch, trayGroups);

    const trayTiles = document.createElement('div');
    trayTiles.className = 'tray-tiles-row';

    const kbHint = document.createElement('div');
    kbHint.className = 'tray-kb-hint';

    trayDock.append(freeToolsRow, trayTiles, kbHint);
    root.append(contextBar, arena, trayDock);

    const releaseHold = () => {
      if (this.activeHoldId !== null) {
        this.activeHoldId = null;
        this.callbacks.onStopPour();
      }
    };
    window.addEventListener('pointerup', releaseHold);
    window.addEventListener('pointercancel', releaseHold);
    this.cleanups.push(
      () => window.removeEventListener('pointerup', releaseHold),
      () => window.removeEventListener('pointercancel', releaseHold)
    );

    this.el = root;
    this.prevBtnEl = prevBtn;
    this.nextBtnEl = nextBtn;
    this.contextTitleEl = contextTitle;
    this.contextSubEl = contextSub;
    this.timelineEl = timeline;
    this.hopperBtnEl = hopperBtn;
    this.hopperChipEl = hopperChip;
    this.quickRoastRowEl = quickRoastRow;
    this.shotSwatchEl = shotSwatch;
    this.cremaSwatchEl = cremaSwatch;
    this.acidLabelEl = acidLabel;
    this.acidBarEl = acidBar;
    this.acidValEl = acidVal;
    this.intLabelEl = intLabel;
    this.intBarEl = intBar;
    this.intValEl = intVal;
    this.hudVolEl = hudVol;
    this.hudRatioEl = hudRatio;
    this.hudAccEl = hudAcc;
    this.toastEl = toast;
    this.undoBtnEl = undoBtn;
    this.flipBtnEl = flipBtn;
    this.resetBtnEl = resetBtn;
    this.serveBtnEl = serveBtn;
    this.barCardEl = barCard;
    this.barCardTitleEl = barCardTitle;
    this.barCardSubEl = barCardSub;
    this.barCardRowsEl = barCardRows;
    this.barCardFootLeftEl = barCardFootLeft;
    this.barCardFootRightEl = barCardFootRight;
    this.serveCardEl = serveCard;
    this.serveStarsEl = serveStars;
    this.serveHeadingEl = serveHeading;
    this.serveMetaEl = serveMeta;
    this.serveTipEl = serveTip;
    this.saveRecipeRowEl = saveRecipeRow;
    this.saveRecipeInputEl = saveRecipeInput;
    this.saveRecipeBtnEl = saveRecipeBtn;
    this.brewAgainBtnEl = brewAgainBtn;
    this.nextDrinkBtnEl = nextDrinkBtn;
    this.freeToolsRowEl = freeToolsRow;
    this.freeSearchInputEl = freeSearch;
    this.trayGroupsEl = trayGroups;
    this.trayTilesEl = trayTiles;
    this.kbHintEl = kbHint;
  }

  private getGuidedStepInfo(recipe: DrinkRecipe, state: AppState) {
    let currentIndex = 0;
    for (let i = 0; i < recipe.layers.length; i++) {
      const target = recipe.layers[i]!;
      const actual = state.cupLayers[i];
      if (!actual || actual.ingredientId !== target.ingredientId) {
        currentIndex = i;
        break;
      }
      const spec = INGREDIENT_BY_ID[target.ingredientId];
      const minThreshold = spec.pourMode === 'tap' ? target.ml * 0.9 : target.ml * 0.85;
      if (actual.ml < minThreshold && i === state.cupLayers.length - 1) {
        currentIndex = i;
        break;
      }
      currentIndex = Math.min(recipe.layers.length - 1, i + 1);
    }

    const allDone =
      state.cupLayers.length >= recipe.layers.length &&
      recipe.layers.every((target, i) => {
        const actual = state.cupLayers[i];
        return actual && actual.ingredientId === target.ingredientId && actual.ml >= target.ml * 0.75;
      });

    const targetStep = recipe.layers[currentIndex]!;
    const cumulativeTargetMl = recipe.layers
      .slice(0, currentIndex + 1)
      .reduce((sum, l) => sum + l.ml, 0);
    const totalRecipeMl = recipe.layers.reduce((sum, l) => sum + l.ml, 0);
    const currentTotalMl = state.cupLayers.reduce((sum, l) => sum + l.ml, 0);
    const inSweetSpot =
      !allDone &&
      Math.abs(currentTotalMl - cumulativeTargetMl) <= Math.max(8, targetStep.ml * 0.18);

    // Live accuracy for current layer
    const curActual = state.cupLayers[currentIndex];
    let liveAccuracy: number | null = null;
    if (curActual && curActual.ingredientId === targetStep.ingredientId) {
      const relErr = Math.abs(curActual.ml - targetStep.ml) / Math.max(10, targetStep.ml);
      liveAccuracy = Math.max(0, Math.min(100, Math.round((1 - relErr) * 100)));
    }

    return {
      currentIndex,
      allDone,
      targetStep,
      cumulativeTargetMl,
      totalRecipeMl,
      inSweetSpot,
      liveAccuracy,
    };
  }

  public update(state: AppState): void {
    const {
      locale,
      mode,
      beanSelection,
      selectedDrinkId,
      cupLayers,
      activePourId,
      lastTapEffect,
      serveResult,
    } = state;
    const beanProfile = computeBeanProfile(beanSelection);
    const recipe = DRINK_BY_ID[selectedDrinkId] ?? DRINKS_CATALOG[0]!;

    // Left: Hopper & Inline Bean Controls
    this.hopperSvg.update(beanProfile);
    this.hopperChipEl.textContent = `${pickText(beanProfile.species.name, locale)} · ${pickText(
      beanProfile.roast.name,
      locale
    )}`;
    this.hopperBtnEl.setAttribute('aria-label', t('bean.hopperLabel', locale));

    const roastBtns = this.quickRoastRowEl.querySelectorAll<HTMLButtonElement>('.quick-roast-btn');
    roastBtns.forEach((btn) => {
      const rId = btn.dataset.roast as RoastLevelId;
      const spec = ROAST_LEVELS_LIST.find((r) => r.id === rId);
      if (!spec) return;
      btn.textContent = pickText(spec.name, locale).replace('คั่ว', '');
      btn.classList.toggle('is-active', rId === beanSelection.roastId);
    });
    this.shotSwatchEl.style.backgroundColor = beanProfile.liquidColorHex;
    this.cremaSwatchEl.style.backgroundColor = beanProfile.cremaColorHex;
    this.acidLabelEl.textContent = t('counter.acidity', locale);
    this.acidBarEl.style.width = `${beanProfile.sensory.acidity}%`;
    this.acidValEl.textContent = String(beanProfile.sensory.acidity);
    this.intLabelEl.textContent = t('counter.intensity', locale);
    this.intBarEl.style.width = `${beanProfile.sensory.bitterness}%`;
    this.intValEl.textContent = String(beanProfile.sensory.bitterness);

    const isGuided = mode === 'guided';
    this.prevBtnEl.hidden = !isGuided;
    this.nextBtnEl.hidden = !isGuided;
    this.timelineEl.hidden = !isGuided;
    this.prevBtnEl.setAttribute('aria-label', t('counter.prevDrink', locale));
    this.nextBtnEl.setAttribute('aria-label', t('counter.nextDrink', locale));

    const maxCapMl = getActiveMaxCapacityMl(state);
    const currentTotalMl = cupLayers.reduce((sum, l) => sum + l.ml, 0);
    const isCupFull = currentTotalMl >= maxCapMl - 0.1;

    let vessel = recipe.vessel;
    let targetLineMl: number | null = null;
    let targetMaxMl = maxCapMl;
    let targetInSweetSpot = false;
    let showSteam = !recipe.isIced;

    if (isGuided) {
      const info = this.getGuidedStepInfo(recipe, state);
      targetMaxMl = maxCapMl;
      targetLineMl = info.allDone ? null : info.cumulativeTargetMl;
      targetInSweetSpot = info.inSweetSpot;

      this.contextTitleEl.textContent = pickText(recipe.name, locale);
      this.contextSubEl.textContent = `${pickText(recipe.origin, locale)} · ${pickText(
        recipe.tagline,
        locale
      )}`;

      // Step Timeline: show ingredient names ONLY (no ml numbers per user feedback)
      this.timelineEl.replaceChildren();
      recipe.layers.forEach((layer, idx) => {
        const spec = INGREDIENT_BY_ID[layer.ingredientId];
        const actual = cupLayers[idx];
        const done =
          Boolean(actual) &&
          actual!.ingredientId === layer.ingredientId &&
          actual!.ml >= layer.ml * 0.75;

        const node = document.createElement('div');
        node.className = 'tl-step';
        node.classList.toggle('is-done', done);
        node.classList.toggle('is-current', !info.allDone && idx === info.currentIndex);

        const badge = document.createElement('span');
        badge.className = 'tl-node';
        badge.textContent = String(idx + 1);

        const lbl = document.createElement('span');
        lbl.className = 'tl-label';
        lbl.textContent = pickText(spec.label, locale);

        node.append(badge, lbl);
        this.timelineEl.appendChild(node);

        if (idx < recipe.layers.length - 1) {
          const line = document.createElement('span');
          line.className = 'tl-line';
          line.classList.toggle('is-done', done);
          this.timelineEl.appendChild(line);
        }
      });

      if (info.liveAccuracy !== null && !serveResult) {
        this.hudAccEl.textContent = `${t('counter.accuracy', locale)} ${info.liveAccuracy}%`;
        this.hudAccEl.classList.toggle('is-sweet', info.inSweetSpot || info.liveAccuracy >= 85);
        this.hudAccEl.hidden = false;
      } else {
        this.hudAccEl.hidden = true;
      }

      this.serveBtnEl.textContent = t('counter.serve', locale);
      this.serveBtnEl.hidden = serveResult !== null || cupLayers.length === 0;
      this.serveBtnEl.classList.toggle('is-ready', info.allDone);
      this.undoBtnEl.hidden = true;
      this.flipBtnEl.hidden = true;
    } else {
      const match = matchMixerRecipe(cupLayers, beanSelection);
      vessel = match.suggestedVessel;
      targetMaxMl = maxCapMl;
      showSteam = match.matchedDrink
        ? !match.matchedDrink.isIced
        : !cupLayers.some((l) => l.ingredientId === 'ice');

      if (cupLayers.length === 0) {
        this.contextTitleEl.textContent = t('nav.free', locale);
        this.contextSubEl.textContent = t('counter.freeEmpty', locale);
      } else if (match.matchedDrink) {
        this.contextTitleEl.textContent = pickText(match.matchedDrink.name, locale);
        this.contextSubEl.textContent = match.note
          ? pickText(match.note, locale)
          : `${t('counter.freeMatch', locale)} · ${match.totalMl} ml · ${match.caffeineMg} mg`;
      } else {
        this.contextTitleEl.textContent = t('counter.freeCustom', locale);
        this.contextSubEl.textContent = `${
          match.closestReason ? `${pickText(match.closestReason, locale)} · ` : ''
        }${match.totalMl} ml · ${match.caffeineMg} mg`;
      }

      this.hudAccEl.hidden = true;
      // Free-Pour allows serving to save custom recipe
      this.serveBtnEl.textContent = t('counter.serve', locale);
      this.serveBtnEl.hidden = serveResult !== null || cupLayers.length === 0;
      this.serveBtnEl.classList.toggle('is-ready', cupLayers.length > 0);
      this.undoBtnEl.hidden = false;
      this.undoBtnEl.disabled = cupLayers.length === 0 || serveResult !== null;
      this.flipBtnEl.hidden = false;
      this.flipBtnEl.disabled = cupLayers.length < 2 || serveResult !== null;
    }

    // HUD Volume + Full-Cup Lock + Ratio
    this.hudVolEl.textContent = isCupFull
      ? t('counter.cupFull', locale)
      : `${t('counter.volumeLabel', locale)} ${Math.round(currentTotalMl)} / ${maxCapMl} ml`;
    this.hudVolEl.classList.toggle('is-full', isCupFull);
    this.hudRatioEl.textContent = `${t('counter.ratio', locale)} ${computeLiveRatio(cupLayers)}`;

    this.cup.render({
      vessel,
      layers: cupLayers,
      beanSelection,
      locale,
      activePourId,
      lastTapEffect,
      targetLineMl,
      targetMaxMl,
      targetInSweetSpot,
      showSteam: showSteam && (serveResult !== null || cupLayers.length > 0),
    });

    // Right: Completed Stack (Guided) or Bar Receipt (Free Pour)
    const showBarCard = serveResult === null && (cupLayers.length > 0 || !isGuided);
    this.barCardEl.hidden = !showBarCard;
    if (showBarCard) {
      this.barCardEl.classList.toggle('is-receipt', !isGuided);
      this.barCardTitleEl.textContent = isGuided
        ? t('counter.stackTitle', locale)
        : t('counter.receiptTitle', locale);

      const rawCaf = cupLayers.reduce((sum, l) => {
        const spec = INGREDIENT_BY_ID[l.ingredientId];
        const ratio = spec.defaultMl > 0 ? l.ml / spec.defaultMl : 1;
        return sum + spec.caffeinePerPour * ratio;
      }, 0);
      const cafMg = computeAdjustedCaffeine(rawCaf, beanSelection);

      if (!isGuided) {
        const match = matchMixerRecipe(cupLayers, beanSelection);
        const matchName = match.matchedDrink
          ? pickText(match.matchedDrink.name, locale)
          : t('counter.freeCustom', locale);
        this.barCardSubEl.textContent = `${matchName} · ${pickText(
          beanProfile.species.name,
          locale
        )} ${pickText(beanProfile.roast.name, locale)}`;
      } else {
        this.barCardSubEl.textContent = `${pickText(beanProfile.species.name, locale)} · ${pickText(
          beanProfile.roast.name,
          locale
        )}`;
      }

      this.barCardRowsEl.replaceChildren();
      if (cupLayers.length === 0) {
        const emptyRow = document.createElement('div');
        emptyRow.className = 'receipt-empty';
        emptyRow.textContent = t('counter.freeEmpty', locale);
        this.barCardRowsEl.appendChild(emptyRow);
      } else {
        for (const layer of cupLayers) {
          const spec = INGREDIENT_BY_ID[layer.ingredientId];
          const row = document.createElement('div');
          row.className = 'receipt-row';
          const left = document.createElement('span');
          left.className = 'receipt-row-left';
          const dot = document.createElement('span');
          dot.className = 'receipt-dot';
          dot.style.backgroundColor = spec.isRoastTinted
            ? beanProfile.liquidColorHex
            : spec.fillHex;
          const lbl = document.createElement('span');
          lbl.textContent = pickText(spec.label, locale);
          left.append(dot, lbl);

          const ml = document.createElement('span');
          ml.textContent = `${Math.round(layer.ml)} ml`;
          row.append(left, ml);
          this.barCardRowsEl.appendChild(row);
        }
      }

      this.barCardFootLeftEl.textContent = `${t('counter.volumeLabel', locale)} ${Math.round(
        currentTotalMl
      )} ml · ${t('counter.caffeineLabel', locale)} ${cafMg} mg`;
      this.barCardFootRightEl.textContent = `${t('counter.ratio', locale)} ${computeLiveRatio(
        cupLayers
      )}`;
    }

    // Micro-Toast
    if (state.toastText && !serveResult) {
      this.toastEl.textContent = pickText(state.toastText, locale);
      this.toastEl.hidden = false;
    } else {
      this.toastEl.hidden = true;
    }

    // Utility Labels
    this.undoBtnEl.textContent = t('counter.undo', locale);
    this.flipBtnEl.textContent = t('counter.flip', locale);
    this.resetBtnEl.textContent = t('counter.reset', locale);
    this.resetBtnEl.disabled = cupLayers.length === 0 && !serveResult;

    // Serve Celebration / Save Custom Recipe Card
    if (serveResult) {
      this.serveCardEl.hidden = false;
      if (isGuided) {
        this.serveStarsEl.hidden = false;
        this.serveStarsEl.textContent =
          '★'.repeat(serveResult.stars) + '☆'.repeat(3 - serveResult.stars);
        const starSummary =
          serveResult.stars === 3
            ? t('serve.stars3', locale)
            : serveResult.stars === 2
            ? t('serve.stars2', locale)
            : t('serve.stars1', locale);
        this.serveMetaEl.textContent = `${starSummary} · ${serveResult.accuracyPercent}% · ${t(
          'counter.volumeLabel',
          locale
        )} ${serveResult.totalMl} ml · ${t('counter.caffeineLabel', locale)} ${serveResult.caffeineMg} mg`;
        this.saveRecipeRowEl.hidden = true;
        this.nextDrinkBtnEl.hidden = false;
      } else {
        this.serveStarsEl.hidden = true;
        this.serveMetaEl.textContent = `${t('counter.volumeLabel', locale)} ${
          serveResult.totalMl
        } ml · ${t('counter.caffeineLabel', locale)} ${serveResult.caffeineMg} mg · ${t(
          'counter.ratio',
          locale
        )} ${computeLiveRatio(cupLayers)}`;
        this.saveRecipeRowEl.hidden = false;
        this.saveRecipeInputEl.placeholder = t('custom.namePlaceholder', locale);
        if (!this.saveRecipeInputEl.value && state.customRecipeSavedId === null) {
          this.saveRecipeInputEl.value = pickText(serveResult.title, locale);
        }
        const isSaved = state.customRecipeSavedId !== null;
        this.saveRecipeBtnEl.textContent = isSaved
          ? t('custom.saved', locale)
          : t('custom.saveBtn', locale);
        this.saveRecipeBtnEl.disabled = isSaved;
        this.nextDrinkBtnEl.hidden = true;
      }
      this.serveHeadingEl.textContent = pickText(serveResult.title, locale);
      this.serveTipEl.textContent = pickText(serveResult.tip, locale);
      this.brewAgainBtnEl.textContent = t('counter.brewAgain', locale);
      this.nextDrinkBtnEl.textContent = t('counter.nextDrink', locale);
    } else {
      this.serveCardEl.hidden = true;
      this.saveRecipeInputEl.value = '';
    }

    this.renderTray(state, recipe, locale, isCupFull);
  }

  private renderTray(
    state: AppState,
    recipe: DrinkRecipe,
    locale: Locale,
    isCupFull: boolean
  ): void {
    const beanProfile = computeBeanProfile(state.beanSelection);
    const visibleSpecs = getVisibleTrayIngredients(state);

    this.kbHintEl.textContent = t('counter.kbHint', locale);

    if (state.mode === 'guided') {
      this.freeToolsRowEl.hidden = true;
      const info = this.getGuidedStepInfo(recipe, state);

      this.trayTilesEl.replaceChildren();
      visibleSpecs.forEach((spec, idx) => {
        const isCurrentTarget =
          !info.allDone && info.targetStep.ingredientId === spec.id;
        const recipeLayer = recipe.layers.find((l) => l.ingredientId === spec.id);
        const targetMl = recipeLayer ? recipeLayer.ml : spec.defaultMl;
        const actualLayer = state.cupLayers.find((l) => l.ingredientId === spec.id);
        const currentMl = actualLayer ? Math.round(actualLayer.ml) : 0;

        const tile = this.buildIngredientTile(
          spec,
          idx,
          locale,
          beanProfile.liquidColorHex,
          isCurrentTarget,
          idx === state.selectedTrayIndex,
          state.activePourId === spec.id,
          `${currentMl}/${targetMl} ml`,
          state.serveResult !== null || isCupFull
        );
        this.trayTilesEl.appendChild(tile);
      });
      return;
    }

    // Free Pour Mode: Search + All + 5 categories
    this.freeToolsRowEl.hidden = false;
    if (this.freeSearchInputEl.value !== state.freeSearchQuery) {
      this.freeSearchInputEl.value = state.freeSearchQuery;
    }
    this.freeSearchInputEl.placeholder = t('counter.freeSearchPlaceholder', locale);

    this.trayGroupsEl.replaceChildren();
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'cat-pill';
    allBtn.textContent = t('counter.allGroups', locale);
    allBtn.classList.toggle('is-active', this.freeCategoryChoice === 'all');
    allBtn.addEventListener('click', () => {
      this.freeCategoryChoice = 'all';
      this.callbacks.onSelectFreeCategory('all');
    });
    this.trayGroupsEl.appendChild(allBtn);

    for (const groupId of INGREDIENT_GROUPS_ORDER) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cat-pill';
      btn.textContent = pickText(GROUP_LABELS[groupId], locale);
      btn.classList.toggle('is-active', this.freeCategoryChoice === groupId);
      btn.addEventListener('click', () => {
        this.freeCategoryChoice = groupId;
        this.callbacks.onSelectFreeCategory(groupId);
      });
      this.trayGroupsEl.appendChild(btn);
    }

    this.trayTilesEl.replaceChildren();
    visibleSpecs.forEach((spec, idx) => {
      const isSelected = idx === state.selectedTrayIndex;
      const actionHint = !isSelected
        ? t('counter.selectFirst', locale)
        : spec.pourMode === 'hold'
        ? t('counter.holdToPour', locale)
        : `+${spec.defaultMl} ml`;
      const tile = this.buildIngredientTile(
        spec,
        idx,
        locale,
        beanProfile.liquidColorHex,
        false,
        isSelected,
        state.activePourId === spec.id,
        actionHint,
        isCupFull || state.serveResult !== null,
        true
      );
      this.trayTilesEl.appendChild(tile);
    });
  }

  private buildIngredientTile(
    spec: IngredientSpec,
    index: number,
    locale: Locale,
    roastHex: string,
    isRecommended: boolean,
    isSelected: boolean,
    isHolding: boolean,
    subLabel: string,
    disabled: boolean,
    selectFirstInFreeMode = false
  ): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tray-tile';
    btn.classList.toggle('is-recommended', isRecommended);
    btn.classList.toggle('is-kb-selected', isSelected);
    btn.classList.toggle('is-pouring', isHolding);
    btn.disabled = disabled;

    if (index < 9) {
      const keycap = document.createElement('span');
      keycap.className = 'tray-keycap';
      keycap.textContent = String(index + 1);
      btn.appendChild(keycap);
    }

    const swatch = document.createElement('span');
    swatch.className = 'tray-swatch';
    swatch.style.backgroundColor = spec.isRoastTinted ? roastHex : spec.fillHex;

    const textCol = document.createElement('span');
    textCol.className = 'tray-tile-text';
    const name = document.createElement('span');
    name.className = 'tray-tile-name';
    name.textContent = pickText(spec.label, locale);
    const sub = document.createElement('span');
    sub.className = 'tray-tile-sub';
    const actionCue =
      spec.pourMode === 'hold' ? t('counter.holdToPour', locale) : t('counter.tapToAdd', locale);
    sub.textContent = isRecommended ? `${actionCue} · ${subLabel}` : subLabel;
    textCol.append(name, sub);

    btn.append(swatch, textCol);

    if (spec.pourMode === 'hold') {
      const beginHold = (e: Event) => {
        e.preventDefault();
        if (disabled) return;
        // In Free-Pour mode, first click only selects/focuses without pouring
        if (selectFirstInFreeMode && !isSelected) {
          this.callbacks.onSelectTrayIndex(index);
          return;
        }
        this.callbacks.onSelectTrayIndex(index);
        this.activeHoldId = spec.id;
        this.callbacks.onStartPour(spec.id);
      };
      const endHold = () => {
        if (this.activeHoldId === spec.id) {
          this.activeHoldId = null;
          this.callbacks.onStopPour();
        }
      };
      btn.addEventListener('pointerdown', beginHold);
      btn.addEventListener('pointerleave', endHold);
    } else {
      btn.addEventListener('click', () => {
        if (disabled) return;
        if (selectFirstInFreeMode && !isSelected) {
          this.callbacks.onSelectTrayIndex(index);
          return;
        }
        this.callbacks.onSelectTrayIndex(index);
        this.callbacks.onTapIngredient(spec.id);
      });
    }

    return btn;
  }

  public dispose(): void {
    this.cup.dispose();
    this.hopperSvg.dispose();
    this.cleanups.forEach((off) => off());
    this.cleanups.length = 0;
    this.el.remove();
  }
}
