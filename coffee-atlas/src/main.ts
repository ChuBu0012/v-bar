import './styles/app.css';
import { BEAN_SPECIES_BY_ID, PROCESS_BY_ID, ROAST_BY_ID } from './data/beans';
import { DRINK_BY_ID, DRINKS_CATALOG } from './data/drinks';
import { INGREDIENT_BY_ID } from './data/ingredients';
import type {
  AppState,
  BeanSelection,
  BilingualText,
  CounterMode,
  CustomRecipe,
  IngredientId,
  Locale,
  MixerLayer,
  ServeResult,
} from './data/schema';
import { computeAdjustedCaffeine } from './engine/beanSolver';
import { CafeAudioEngine } from './engine/cafeAudio';
import { matchMixerRecipe } from './engine/mixerEngine';
import { evaluateGuidedServe, PourController } from './engine/pourController';
import { BeanRoastPopover } from './ui/BeanRoastPopover';
import {
  computeLiveRatio,
  CounterStageView,
  getActiveMaxCapacityMl,
  getVisibleTrayIngredients,
} from './ui/CounterStageView';
import { HeaderBar } from './ui/HeaderBar';
import { MenuBoardDrawer } from './ui/MenuBoardDrawer';

const STORAGE_LOCALE_KEY = 'coffee_atlas_locale';
const STORAGE_BEAN_KEY = 'coffee_atlas_bean';
const STORAGE_MUTED_KEY = 'coffee_atlas_muted';
const STORAGE_CUSTOM_RECIPES_KEY = 'coffee_atlas_custom_recipes';

let layerUidSeq = 0;
function nextLayerUid(): string {
  layerUidSeq += 1;
  return `cl-${layerUidSeq}`;
}

function loadLocale(): Locale {
  try {
    return localStorage.getItem(STORAGE_LOCALE_KEY) === 'en' ? 'en' : 'th';
  } catch {
    return 'th';
  }
}

function loadMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

function loadBeanSelection(): BeanSelection {
  const fallback: BeanSelection = {
    speciesId: 'arabica',
    processId: 'washed',
    roastId: 'medium',
  };
  try {
    const raw = localStorage.getItem(STORAGE_BEAN_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BeanSelection>;
    if (
      parsed.speciesId &&
      parsed.speciesId in BEAN_SPECIES_BY_ID &&
      parsed.processId &&
      parsed.processId in PROCESS_BY_ID &&
      parsed.roastId &&
      parsed.roastId in ROAST_BY_ID
    ) {
      return {
        speciesId: parsed.speciesId,
        processId: parsed.processId,
        roastId: parsed.roastId,
      };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function loadCustomRecipes(): CustomRecipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_RECIPES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomRecipe[]) : [];
  } catch {
    return [];
  }
}

function saveCustomRecipes(list: readonly CustomRecipe[]): void {
  try {
    localStorage.setItem(STORAGE_CUSTOM_RECIPES_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function parseHash(): { mode?: CounterMode; drinkId?: string } {
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw) return {};
  if (raw === 'free') return { mode: 'free' };
  const parts = raw.split('/');
  if (parts[0] === 'drink' && parts[1] && parts[1] in DRINK_BY_ID) {
    return { mode: 'guided', drinkId: parts[1] };
  }
  return {};
}

function writeHash(mode: CounterMode, drinkId: string): void {
  const nextHash = mode === 'free' ? '#free' : `#drink/${drinkId}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(null, '', nextHash);
  }
}

function bootstrap(): () => void {
  const root = document.getElementById('app');
  if (!root) return () => {};

  const hashInit = parseHash();
  const initialDrink = hashInit.drinkId ?? 'caramel-macchiato';

  const state: AppState = {
    locale: loadLocale(),
    mode: hashInit.mode ?? 'guided',
    beanSelection: loadBeanSelection(),
    selectedCategory: 'all',
    searchQuery: '',
    selectedDrinkId: initialDrink in DRINK_BY_ID ? initialDrink : DRINKS_CATALOG[0]!.id,
    freeCategory: 'all',
    freeSearchQuery: '',
    cupLayers: [],
    activePourId: null,
    lastTapEffect: null,
    selectedTrayIndex: 0,
    isMenuOpen: false,
    isBeanPopoverOpen: false,
    isMuted: loadMuted(),
    toastText: null,
    serveResult: null,
    customRecipes: loadCustomRecipes(),
    customRecipeSavedId: null,
  };

  const audio = new CafeAudioEngine(state.isMuted);
  let stepChimePlayedForIdx = -1;
  let tapSeq = 0;
  let tapClearTimer: number | null = null;

  function persistBean(): void {
    try {
      localStorage.setItem(STORAGE_BEAN_KEY, JSON.stringify(state.beanSelection));
    } catch {
      // ignore
    }
  }

  function resolveLayerToast(ingredientId: IngredientId, layerIndex: number): BilingualText | null {
    if (state.mode === 'guided') {
      const recipe = DRINK_BY_ID[state.selectedDrinkId];
      if (!recipe) return null;
      const matchedLayer =
        recipe.layers[layerIndex] ?? recipe.layers.find((l) => l.ingredientId === ingredientId);
      if (matchedLayer?.layerNote) return matchedLayer.layerNote;
      if (matchedLayer) return matchedLayer.label;
      return null;
    }
    const match = matchMixerRecipe(state.cupLayers, state.beanSelection);
    return match.note;
  }

  function getTotalMl(): number {
    return state.cupLayers.reduce((sum, l) => sum + l.ml, 0);
  }

  function advanceGuidedFocusIfPassed(): void {
    if (state.mode !== 'guided') return;
    const recipe = DRINK_BY_ID[state.selectedDrinkId];
    if (!recipe) return;

    const visible = getVisibleTrayIngredients(state);
    if (visible.length === 0) return;

    // Find first recipe step whose target isn't yet met (>= 85%)
    let nextTargetId: IngredientId | null = null;
    for (let i = 0; i < recipe.layers.length; i++) {
      const target = recipe.layers[i]!;
      const actual = state.cupLayers[i];
      if (!actual || actual.ingredientId !== target.ingredientId || actual.ml < target.ml * 0.85) {
        nextTargetId = target.ingredientId;
        break;
      }
    }

    if (nextTargetId) {
      const nextIdx = visible.findIndex((s) => s.id === nextTargetId);
      if (nextIdx >= 0) {
        state.selectedTrayIndex = nextIdx;
      }
    }
  }

  function startHoldPour(ingredientId: IngredientId): void {
    if (state.serveResult !== null) return;
    const maxCap = getActiveMaxCapacityMl(state);
    if (getTotalMl() >= maxCap - 0.1) return;

    const last = state.cupLayers[state.cupLayers.length - 1];
    if (!last || last.ingredientId !== ingredientId) {
      state.cupLayers = [...state.cupLayers, { uid: nextLayerUid(), ingredientId, ml: 1 }];
    }
    state.activePourId = ingredientId;
    state.lastTapEffect = null;
    state.customRecipeSavedId = null;
    state.toastText = resolveLayerToast(ingredientId, state.cupLayers.length - 1);
    audio.startPourSound(ingredientId);
    pourController.startPour(ingredientId);
    render();
  }

  function addTapIngredient(ingredientId: IngredientId): void {
    if (state.serveResult !== null) return;
    const maxCap = getActiveMaxCapacityMl(state);
    const remaining = maxCap - getTotalMl();
    if (remaining <= 0.1) return;

    const spec = INGREDIENT_BY_ID[ingredientId];
    const addMl = Math.min(spec.defaultMl, remaining);
    const last = state.cupLayers[state.cupLayers.length - 1];
    if (last && last.ingredientId === ingredientId) {
      const merged: MixerLayer = { ...last, ml: last.ml + addMl };
      state.cupLayers = [...state.cupLayers.slice(0, -1), merged];
    } else {
      state.cupLayers = [
        ...state.cupLayers,
        { uid: nextLayerUid(), ingredientId, ml: addMl },
      ];
    }

    tapSeq += 1;
    state.lastTapEffect = { id: ingredientId, seq: tapSeq };
    if (tapClearTimer !== null) window.clearTimeout(tapClearTimer);
    tapClearTimer = window.setTimeout(() => {
      state.lastTapEffect = null;
      render();
    }, 360);

    state.customRecipeSavedId = null;
    state.toastText = resolveLayerToast(ingredientId, state.cupLayers.length - 1);
    audio.playTapSound(spec.texture);
    advanceGuidedFocusIfPassed();
    render();
  }

  function switchDrinkByOffset(delta: number): void {
    const idx = DRINKS_CATALOG.findIndex((d) => d.id === state.selectedDrinkId);
    const nextIdx = (idx + delta + DRINKS_CATALOG.length) % DRINKS_CATALOG.length;
    state.selectedDrinkId = DRINKS_CATALOG[nextIdx]!.id;
    state.cupLayers = [];
    state.serveResult = null;
    state.toastText = null;
    state.lastTapEffect = null;
    state.selectedTrayIndex = 0;
    state.customRecipeSavedId = null;
    stepChimePlayedForIdx = -1;
    writeHash(state.mode, state.selectedDrinkId);
    render();
  }

  function resetCup(): void {
    pourController.stopPour();
    state.cupLayers = [];
    state.serveResult = null;
    state.toastText = null;
    state.lastTapEffect = null;
    state.selectedTrayIndex = 0;
    state.customRecipeSavedId = null;
    stepChimePlayedForIdx = -1;
    render();
  }

  function serveDrink(): void {
    pourController.stopPour();
    if (state.cupLayers.length === 0 || state.serveResult !== null) return;

    let result: ServeResult;
    if (state.mode === 'guided') {
      const recipe = DRINK_BY_ID[state.selectedDrinkId] ?? DRINKS_CATALOG[0]!;
      result = evaluateGuidedServe(recipe, state.cupLayers, state.beanSelection);
    } else {
      const match = matchMixerRecipe(state.cupLayers, state.beanSelection);
      result = {
        stars: 3,
        accuracyPercent: 100,
        orderMatched: Boolean(match.matchedDrink),
        title: match.matchedDrink
          ? match.matchedDrink.name
          : { th: 'สูตรเฉพาะของฉัน', en: 'My Custom Recipe' },
        origin: match.matchedDrink ? match.matchedDrink.origin : null,
        tip: match.matchedDrink
          ? match.matchedDrink.baristaTip
          : match.closestReason ?? {
              th: 'ตั้งชื่อและบันทึกไว้ในสูตรของฉัน เพื่อเปิดกลับมาชงซ้ำได้ทุกเมื่อ',
              en: 'Name and save this mix to My Recipes to revisit anytime.',
            },
        totalMl: match.totalMl,
        caffeineMg: match.caffeineMg,
        matchedDrinkId: match.matchedDrink?.id ?? null,
      };
    }

    state.serveResult = result;
    audio.playServeChime(result.stars);
    render();
  }

  const pourController = new PourController({
    onPourDelta: (ingredientId, deltaMl) => {
      const maxCap = getActiveMaxCapacityMl(state);
      const remaining = maxCap - getTotalMl();
      if (remaining <= 0.05) {
        pourController.stopPour();
        return;
      }

      const last = state.cupLayers[state.cupLayers.length - 1];
      if (!last || last.ingredientId !== ingredientId) return;

      const appliedDelta = Math.min(deltaMl, remaining);
      const updated: MixerLayer = { ...last, ml: last.ml + appliedDelta };
      state.cupLayers = [...state.cupLayers.slice(0, -1), updated];

      const totalMl = getTotalMl();
      audio.updatePourPitch(Math.min(1, totalMl / maxCap));

      if (state.mode === 'guided') {
        const recipe = DRINK_BY_ID[state.selectedDrinkId];
        const idx = state.cupLayers.length - 1;
        const target = recipe?.layers[idx];
        if (target && target.ingredientId === ingredientId && updated.ml >= target.ml * 0.9) {
          if (stepChimePlayedForIdx !== idx) {
            stepChimePlayedForIdx = idx;
            audio.playStepComplete();
          }
        }
      }

      if (totalMl >= maxCap - 0.05) {
        pourController.stopPour();
        return;
      }

      render();
    },
    onPourEnd: () => {
      state.activePourId = null;
      audio.stopPourSound();
      advanceGuidedFocusIfPassed();
      render();
    },
  });

  const shell = document.createElement('div');
  shell.className = 'atlas-shell';

  const header = new HeaderBar({
    onSelectMode: (mode) => {
      pourController.stopPour();
      state.mode = mode;
      state.cupLayers = [];
      state.serveResult = null;
      state.toastText = null;
      state.lastTapEffect = null;
      state.selectedTrayIndex = 0;
      state.customRecipeSavedId = null;
      stepChimePlayedForIdx = -1;
      writeHash(state.mode, state.selectedDrinkId);
      render();
    },
    onToggleMenu: () => {
      state.isMenuOpen = !state.isMenuOpen;
      state.isBeanPopoverOpen = false;
      render();
    },
    onToggleMute: () => {
      state.isMuted = !state.isMuted;
      audio.setMuted(state.isMuted);
      try {
        localStorage.setItem(STORAGE_MUTED_KEY, state.isMuted ? '1' : '0');
      } catch {
        // ignore
      }
      render();
    },
    onToggleLocale: () => {
      state.locale = state.locale === 'th' ? 'en' : 'th';
      document.documentElement.lang = state.locale;
      try {
        localStorage.setItem(STORAGE_LOCALE_KEY, state.locale);
      } catch {
        // ignore
      }
      render();
    },
  });

  const counterStage = new CounterStageView({
    onOpenBeanPopover: () => {
      state.isBeanPopoverOpen = true;
      state.isMenuOpen = false;
      render();
    },
    onSelectRoast: (roastId) => {
      state.beanSelection = { ...state.beanSelection, roastId };
      persistBean();
      render();
    },
    onPrevDrink: () => switchDrinkByOffset(-1),
    onNextDrink: () => switchDrinkByOffset(1),
    onSelectTrayIndex: (idx) => {
      state.selectedTrayIndex = idx;
      render();
    },
    onStartPour: startHoldPour,
    onStopPour: () => pourController.stopPour(),
    onTapIngredient: addTapIngredient,
    onSelectFreeCategory: (group) => {
      state.freeCategory = group;
      state.selectedTrayIndex = 0;
      render();
    },
    onChangeFreeSearch: (query) => {
      state.freeSearchQuery = query;
      state.selectedTrayIndex = 0;
      render();
    },
    onUndo: () => {
      if (state.cupLayers.length === 0) return;
      state.cupLayers = state.cupLayers.slice(0, -1);
      state.serveResult = null;
      state.toastText = null;
      state.customRecipeSavedId = null;
      render();
    },
    onFlipOrder: () => {
      if (state.cupLayers.length < 2) return;
      state.cupLayers = [...state.cupLayers].reverse();
      state.serveResult = null;
      state.customRecipeSavedId = null;
      const match = matchMixerRecipe(state.cupLayers, state.beanSelection);
      state.toastText = match.note;
      render();
    },
    onReset: resetCup,
    onServe: serveDrink,
    onSaveCustomRecipe: (rawName) => {
      if (state.cupLayers.length === 0) return;
      const fallbackName =
        state.locale === 'th'
          ? `สูตรของฉัน #${state.customRecipes.length + 1}`
          : `My Recipe #${state.customRecipes.length + 1}`;
      const name = rawName || fallbackName;
      const totalMl = Math.round(getTotalMl());
      const rawCaf = state.cupLayers.reduce((sum, l) => {
        const spec = INGREDIENT_BY_ID[l.ingredientId];
        const ratio = spec.defaultMl > 0 ? l.ml / spec.defaultMl : 1;
        return sum + spec.caffeinePerPour * ratio;
      }, 0);
      const caffeineMg = computeAdjustedCaffeine(rawCaf, state.beanSelection);

      const id = `custom-${Date.now()}`;
      const saved: CustomRecipe = {
        id,
        name,
        layers: state.cupLayers.map((l) => ({ ...l, ml: Math.round(l.ml) })),
        beanSelection: { ...state.beanSelection },
        totalMl,
        caffeineMg,
        ratioText: computeLiveRatio(state.cupLayers),
        createdAt: Date.now(),
      };
      state.customRecipes = [saved, ...state.customRecipes];
      state.customRecipeSavedId = id;
      saveCustomRecipes(state.customRecipes);
      render();
    },
  });

  const menuDrawer = new MenuBoardDrawer({
    onClose: () => {
      state.isMenuOpen = false;
      render();
    },
    onSelectCategory: (cat) => {
      state.selectedCategory = cat;
      render();
    },
    onChangeSearch: (q) => {
      state.searchQuery = q;
      render();
    },
    onSelectDrink: (drinkId) => {
      pourController.stopPour();
      state.selectedDrinkId = drinkId;
      state.mode = 'guided';
      state.cupLayers = [];
      state.serveResult = null;
      state.toastText = null;
      state.lastTapEffect = null;
      state.selectedTrayIndex = 0;
      state.isMenuOpen = false;
      state.customRecipeSavedId = null;
      stepChimePlayedForIdx = -1;
      writeHash(state.mode, state.selectedDrinkId);
      render();
    },
    onSelectCustomRecipe: (recipeId) => {
      const found = state.customRecipes.find((r) => r.id === recipeId);
      if (!found) return;
      pourController.stopPour();
      state.mode = 'free';
      state.beanSelection = { ...found.beanSelection };
      persistBean();
      state.cupLayers = found.layers.map((l) => ({ ...l, uid: nextLayerUid() }));
      state.serveResult = null;
      state.toastText = { th: found.name, en: found.name };
      state.lastTapEffect = null;
      state.isMenuOpen = false;
      state.customRecipeSavedId = null;
      writeHash(state.mode, state.selectedDrinkId);
      render();
    },
    onDeleteCustomRecipe: (recipeId) => {
      state.customRecipes = state.customRecipes.filter((r) => r.id !== recipeId);
      saveCustomRecipes(state.customRecipes);
      render();
    },
  });

  const beanPopover = new BeanRoastPopover({
    onClose: () => {
      state.isBeanPopoverOpen = false;
      render();
    },
    onChangeBean: (next) => {
      state.beanSelection = { ...state.beanSelection, ...next };
      persistBean();
      render();
    },
  });

  shell.append(header.el, counterStage.el, menuDrawer.el, beanPopover.el);
  root.replaceChildren(shell);
  document.documentElement.lang = state.locale;

  function render(): void {
    const visibleSpecs = getVisibleTrayIngredients(state);
    if (state.selectedTrayIndex >= visibleSpecs.length) {
      state.selectedTrayIndex = Math.max(0, visibleSpecs.length - 1);
    }
    header.update(state);
    counterStage.update(state);
    menuDrawer.update(state);
    beanPopover.update(state);
  }

  const onHashChange = () => {
    const parsed = parseHash();
    if (parsed.mode) state.mode = parsed.mode;
    if (parsed.drinkId) state.selectedDrinkId = parsed.drinkId;
    state.cupLayers = [];
    state.serveResult = null;
    state.toastText = null;
    state.lastTapEffect = null;
    state.selectedTrayIndex = 0;
    state.customRecipeSavedId = null;
    render();
  };
  window.addEventListener('hashchange', onHashChange);

  let keyboardPourActive = false;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (state.isMenuOpen || state.isBeanPopoverOpen) {
        state.isMenuOpen = false;
        state.isBeanPopoverOpen = false;
        render();
        return;
      }
      if (state.cupLayers.length > 0 || state.serveResult !== null) {
        e.preventDefault();
        resetCup();
      }
      return;
    }

    if (state.isMenuOpen || state.isBeanPopoverOpen) return;
    const tag = (document.activeElement?.tagName ?? '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const visible = getVisibleTrayIngredients(state);

    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      if (idx < visible.length) {
        e.preventDefault();
        state.selectedTrayIndex = idx;
        render();
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (state.mode === 'guided') {
        switchDrinkByOffset(1);
      } else if (visible.length > 0) {
        state.selectedTrayIndex = (state.selectedTrayIndex + 1) % visible.length;
        render();
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (state.mode === 'guided') {
        switchDrinkByOffset(-1);
      } else if (visible.length > 0) {
        state.selectedTrayIndex = (state.selectedTrayIndex - 1 + visible.length) % visible.length;
        render();
      }
      return;
    }

    if (e.key === '[' && state.mode === 'guided') {
      e.preventDefault();
      switchDrinkByOffset(-1);
      return;
    }

    if (e.key === ']' && state.mode === 'guided') {
      e.preventDefault();
      switchDrinkByOffset(1);
      return;
    }

    if (e.key === 'Enter' && !e.repeat) {
      if (state.cupLayers.length > 0 && state.serveResult === null) {
        e.preventDefault();
        serveDrink();
      }
      return;
    }

    if (e.key === ' ' && !e.repeat) {
      const targetSpec = visible[state.selectedTrayIndex];
      if (!targetSpec) return;
      e.preventDefault();
      if (targetSpec.pourMode === 'hold') {
        keyboardPourActive = true;
        startHoldPour(targetSpec.id);
      } else {
        addTapIngredient(targetSpec.id);
      }
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' && keyboardPourActive) {
      keyboardPourActive = false;
      pourController.stopPour();
    }
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  render();

  return () => {
    if (tapClearTimer !== null) window.clearTimeout(tapClearTimer);
    window.removeEventListener('hashchange', onHashChange);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    pourController.dispose();
    audio.dispose();
    header.dispose();
    counterStage.dispose();
    menuDrawer.dispose();
    beanPopover.dispose();
    shell.remove();
  };
}

bootstrap();
