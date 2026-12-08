import { BEAN_SPECIES_BY_ID, PROCESS_BY_ID, ROAST_BY_ID } from '../data/beans';
import type {
  BeanSelection,
  ComputedBeanProfile,
  DrinkFlavorProfile,
  DrinkRecipe,
  SensoryProfile,
} from '../data/schema';

export function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeBeanProfile(selection: BeanSelection): ComputedBeanProfile {
  const species = BEAN_SPECIES_BY_ID[selection.speciesId];
  const process = PROCESS_BY_ID[selection.processId];
  const roast = ROAST_BY_ID[selection.roastId];

  const sensory: SensoryProfile = {
    acidity: clampScore(
      species.baseSensory.acidity + process.sensoryDelta.acidity + roast.sensoryDelta.acidity
    ),
    sweetness: clampScore(
      species.baseSensory.sweetness + process.sensoryDelta.sweetness + roast.sensoryDelta.sweetness
    ),
    body: clampScore(
      species.baseSensory.body + process.sensoryDelta.body + roast.sensoryDelta.body
    ),
    bitterness: clampScore(
      species.baseSensory.bitterness +
        process.sensoryDelta.bitterness +
        roast.sensoryDelta.bitterness
    ),
    caffeine: clampScore(species.baseSensory.caffeine + roast.sensoryDelta.caffeine),
    clarity: clampScore(species.baseSensory.clarity + process.sensoryDelta.clarity),
  };

  // Scale caffeine multiplier realistically around 1.0x (Arabica medium)
  const caffeineFactor = Number((0.68 + (sensory.caffeine / 100) * 0.72).toFixed(2));

  return {
    selection,
    species,
    process,
    roast,
    sensory,
    mergedNotes: [],
    liquidColorHex: roast.liquidColorHex,
    cremaColorHex: roast.cremaColorHex,
    caffeineFactor,
  };
}

export function computeAdjustedDrinkFlavor(
  drink: DrinkRecipe,
  selection: BeanSelection
): DrinkFlavorProfile {
  const bean = computeBeanProfile(selection);

  // Subtle, meaningful shift from bean choice while preserving the drink's identity
  const milkRatio = drink.baseFlavor.milkiness / 100;
  const roastBoldShift = (bean.sensory.bitterness - 50) * 0.22 * (1 - milkRatio * 0.45);
  const sweetShift = (bean.sensory.sweetness - 60) * 0.18;
  const bodyShift = (bean.sensory.body - 60) * 0.24 * (1 - milkRatio * 0.35);

  return {
    intensity: clampScore(drink.baseFlavor.intensity + roastBoldShift),
    sweetness: clampScore(drink.baseFlavor.sweetness + sweetShift),
    milkiness: drink.baseFlavor.milkiness,
    body: clampScore(drink.baseFlavor.body + bodyShift),
  };
}

export function computeAdjustedCaffeine(baseCaffeineMg: number, selection: BeanSelection): number {
  if (baseCaffeineMg <= 0) return 0;
  const { caffeineFactor } = computeBeanProfile(selection);
  return Math.round(baseCaffeineMg * caffeineFactor);
}
