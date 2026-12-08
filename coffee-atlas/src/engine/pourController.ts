import { INGREDIENT_BY_ID } from '../data/ingredients';
import type {
  BeanSelection,
  DrinkRecipe,
  IngredientId,
  MixerLayer,
  ServeResult,
} from '../data/schema';
import { computeAdjustedCaffeine } from './beanSolver';

export interface PourTickCallback {
  onPourDelta: (ingredientId: IngredientId, deltaMl: number) => void;
  onPourEnd: () => void;
}

export class PourController {
  private rafId: number | null = null;
  private activeId: IngredientId | null = null;
  private lastTs = 0;
  private readonly callbacks: PourTickCallback;

  constructor(callbacks: PourTickCallback) {
    this.callbacks = callbacks;
  }

  public isPouring(): boolean {
    return this.activeId !== null;
  }

  public getActiveIngredientId(): IngredientId | null {
    return this.activeId;
  }

  public startPour(ingredientId: IngredientId): void {
    if (this.activeId === ingredientId) return;
    this.stopPour();
    this.activeId = ingredientId;
    this.lastTs = performance.now();

    const step = (now: number) => {
      if (!this.activeId) return;
      const dt = Math.min(0.08, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      const spec = INGREDIENT_BY_ID[this.activeId];
      const deltaMl = spec.pourRateMlPerSec * dt;
      this.callbacks.onPourDelta(this.activeId, deltaMl);
      this.rafId = requestAnimationFrame(step);
    };

    this.rafId = requestAnimationFrame(step);
  }

  public stopPour(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.activeId !== null) {
      this.activeId = null;
      this.callbacks.onPourEnd();
    }
  }

  public dispose(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.activeId = null;
  }
}

export function evaluateGuidedServe(
  recipe: DrinkRecipe,
  cupLayers: readonly MixerLayer[],
  beanSelection: BeanSelection
): ServeResult {
  const totalMl = Math.round(cupLayers.reduce((sum, l) => sum + l.ml, 0));
  const rawCaf = cupLayers.reduce((sum, l) => {
    const spec = INGREDIENT_BY_ID[l.ingredientId];
    const ratio = spec.defaultMl > 0 ? l.ml / spec.defaultMl : 1;
    return sum + spec.caffeinePerPour * ratio;
  }, 0);
  const caffeineMg = computeAdjustedCaffeine(rawCaf, beanSelection);

  if (cupLayers.length === 0) {
    return {
      stars: 1,
      accuracyPercent: 0,
      orderMatched: false,
      title: recipe.name,
      origin: recipe.origin,
      tip: recipe.baristaTip,
      totalMl: 0,
      caffeineMg: 0,
      matchedDrinkId: recipe.id,
    };
  }

  const targetCount = recipe.layers.length;
  let errorSum = 0;
  let orderMatched = cupLayers.length === targetCount;

  for (let i = 0; i < targetCount; i++) {
    const target = recipe.layers[i]!;
    const actual = cupLayers[i];
    if (!actual || actual.ingredientId !== target.ingredientId) {
      orderMatched = false;
      errorSum += 0.55;
      continue;
    }
    const relError = Math.abs(actual.ml - target.ml) / Math.max(10, target.ml);
    errorSum += Math.min(1, relError);
  }

  // Penalize extra unintended layers
  if (cupLayers.length > targetCount) {
    orderMatched = false;
    errorSum += (cupLayers.length - targetCount) * 0.25;
  }

  const avgError = errorSum / Math.max(1, targetCount);
  const accuracyPercent = Math.max(20, Math.min(100, Math.round((1 - avgError) * 100)));

  let stars: 1 | 2 | 3 = 1;
  if (orderMatched && avgError <= 0.18) {
    stars = 3;
  } else if (avgError <= 0.36) {
    stars = 2;
  }

  return {
    stars,
    accuracyPercent,
    orderMatched,
    title: recipe.name,
    origin: recipe.origin,
    tip: recipe.baristaTip,
    totalMl,
    caffeineMg,
    matchedDrinkId: recipe.id,
  };
}
